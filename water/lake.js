import * as T from './vendor/three.module.min.js';

import { waveFront } from './passage.js?v=21';

// Register the supplied 1280 × 720 river photograph to the parallel view.
// Below the distant waterline, foreshorten the banks for an eye at 4.8 cm.
const scenery = `
  uniform sampler2D uScenery;
  uniform float uPhotoCentre, uPhotoFocal, uAdvance;
  vec2 photoPixel(vec3 direction) {
    vec2 slope=direction.xy/max(.10,-direction.z);
    float vertical=slope.y*uPhotoFocal;
    vec2 pixel=vec2(uPhotoCentre+slope.x*uPhotoFocal,405.-vertical*(vertical<0.?2.65:1.));
    // The near willow moves across the far shore as the viewer accelerates.
    float foreground=smoothstep(603.,1124.,pixel.x)*(1.-smoothstep(480.,593.,pixel.y));
    pixel+=uAdvance*vec2(12.+57.*foreground,-18.*foreground);
    return pixel;
  }
  vec3 landscape(vec2 pixel) {
    vec2 uv=clamp(pixel/vec2(1280.,720.),vec2(.0008),vec2(.9992));
    vec3 photo=texture2D(uScenery,vec2(uv.x,1.-uv.y)).rgb;
    // Keep a little of the warm horizon inside the blue hour.
    vec3 color=pow(photo,vec3(1.15))*vec3(.71,.78,.86);
    float dusk=exp(-dot((pixel-vec2(355.,366.))/vec2(233.,29.),
                        (pixel-vec2(355.,366.))/vec2(233.,29.)));
    return color+dusk*vec3(.094,.044,.016);
  }
  // Lower edge of the two near banks in source pixels. The remaining thin
  // reed silhouettes stay in the photograph; only open water refracts.
  float bankEdge(float x) {
    float left=548.-61.*smoothstep(0.,380.,x)-25.*smoothstep(365.,530.,x)
                   -53.*smoothstep(520.,554.,x);
    float right=410.+29.*smoothstep(432.,875.,x)+64.*smoothstep(1028.,1140.,x)
                    +12.*smoothstep(1145.,1265.,x);
    return max(left,right);
  }
`;
const waves = `
  uniform float uTime, uSinceImpact, uScale;
  uniform vec2 uContact, uHeading;
  vec2 localXZ(vec2 p) {
    vec2 r=p-uContact;
    return vec2(dot(r,vec2(uHeading.x,-uHeading.y)),dot(r,uHeading.yx));
  }
  float hullDistance(vec2 p) {
    vec2 corner=abs(localXZ(p))-vec2(.21,.445)*uScale;
    return length(max(corner,0.))+min(max(corner.x,corner.y),0.)-.119*uScale;
  }
  float ripple(vec2 p) {
    float age=uSinceImpact;
    if(age<0. || age>7.)return 0.;
    float d=length(p-uContact)-.36*uScale;
    float k=d-.49*age;
    float tail=d-.295*age;
    // Long waves outrun the short capillary wake. The second, lower pulse
    // comes from the casing rebounding, slightly later than the first.
    float packet=exp(-abs(k)*17.)*sin(82.*k);
    packet+=.46*exp(-abs(tail)*13.)*sin(139.*tail+.8);
    return .0067*packet*exp(-age*.84)*smoothstep(0.,.07,age);
  }
  float swell(vec2 p) {
    float t=uTime;
    float chop=.0022*sin(dot(p,vec2(2.7,13.3))+t*1.21+1.38*sin(p.x*4.1+p.y*2.))
         +.00134*sin(dot(p,vec2(-6.2,21.3))-t*1.37+.81*sin(p.x*8.2+p.y*6.))
         +.00074*sin(dot(p,vec2(10.4,36.5))+t*1.81+sin(p.x*12.-p.y*4.));
    float bow=smoothstep(-.06,.08,uSinceImpact)*exp(-abs(hullDistance(p))*128.);
    return chop+ripple(p)+bow*.0027;
  }
`;

// Filtered, periodic slope field for wind ripples. The lower frequencies move
// with the current while the short ripples run across them in a second direction.
function surfaceGrain() {
  const side=256;
  const data=new Uint8Array(side*side*4);
  const harmonics=Array.from({length:21},(_,i)=>{
    const heading=i*2.39996;
    const rate=4+i*i*.147;
    // Integer frequencies wrap after 256 samples in both directions.
    const sx=Math.round(rate*Math.sin(heading)*.49);
    const sz=Math.round(rate*(.65+.32*Math.cos(heading)));
    const weight=1/(1+.065*i), phase=i*3.61;
    const samples=new Float64Array(side);
    for(let k=0;k<side;k++)samples[k]=Math.cos(k*Math.PI*2/side+phase)*weight;
    return {sx,sz,dx:sx*Math.PI*2/side,dz:sz*Math.PI*2/side,samples};
  });
  for(let z=0;z<side;z++) for(let x=0;x<side;x++) {
    let dx=0,dz=0;
    for(const wave of harmonics){
      const c=wave.samples[(x*wave.sx+z*wave.sz)&(side-1)];
      dx+=wave.dx*c;
      dz+=wave.dz*c;
    }
    const index=4*(z*side+x);
    data[index]=T.MathUtils.clamp(128+75*dx,0,255);
    data[index+1]=T.MathUtils.clamp(128+57*dz,0,255);
    data[index+2]=0;
    data[index+3]=255;
  }
  const map=new T.DataTexture(data,side,side,T.RGBAFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return map;
}

export function makeLake(uniforms) {
  const grain=surfaceGrain();
  uniforms.uGrain={value:grain};
  const skyScene=new T.Scene();
  const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false, depthTest:false,
    vertexShader:`varying vec2 vClip; void main(){vClip=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`precision highp float;
      varying vec2 vClip;
      uniform mat4 uInverse;
      uniform float uWorldOpacity;
      ${scenery}
      void main(){
        vec3 ray=normalize((uInverse*vec4(vClip,1.,1.)).xyz);
        vec3 col=landscape(photoPixel(ray));
        float vignette=1.-.165*dot(vClip,vClip);
        float haze=exp(-abs(ray.y-.022)*41.);
        col+=vec3(.057,.074,.085)*haze;
        gl_FragColor=vec4(col*vignette,uWorldOpacity);
      }`
  }));
  sky.frustumCulled=false; skyScene.add(sky);
  // Logarithmically spaced rows keep the nearby centimetre-scale swell in silhouette.
  const grid=new T.PlaneGeometry(2,1,166,196);
  const water=new T.Mesh(grid,new T.ShaderMaterial({
    uniforms,transparent:true,side:T.DoubleSide,depthWrite:true,
    vertexShader:`
      varying vec3 vWorld;
      ${waves}
      uniform float uSpread;
      void main(){
        float z=.038*pow(920.,position.y+.5);
        vec2 p=cameraPosition.xz+vec2(position.x*(z*uSpread+.04),-z);
        vWorld=vec3(p.x,swell(p)*exp(-z*.065),p.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
      }`,
    fragmentShader:`
      precision highp float;
      varying vec3 vWorld;
      uniform sampler2D uWord, uBodyReflection, uGrain;
      uniform vec2 uBufferSize;
      uniform vec3 uSign,uLens;
      uniform vec2 uSignSize,uWaveOrigin;
      uniform vec3 uPaneCenter,uPaneSize;
      uniform float uWave;
      ${waveFront}
      uniform float uLamp,uWorldOpacity;
      ${scenery}
      ${waves}
      // Use analytic gradients for short waves. Suppress frequencies that
      // would alias beyond the near field at this very shallow viewing angle.
      vec2 capillaries(vec2 p, float dist) {
        float t=uTime;
        float eddy=sin(dot(p,vec2(12.,9.))+t*.55);
        float gust=.65+.35*sin(dot(p,vec2(9.,26.))+t*.63+eddy);
        vec2 a=vec2(17.,76.), b=vec2(-27.,113.), c=vec2(52.,195.), d=vec2(-75.,331.);
        vec2 slope=.00061*a*cos(dot(p,a)+2.6*eddy+t*2.04+sin(22.*p.x-t));
        slope+=.00035*b*cos(dot(p,b)-2.7*t+2.37*sin(18.*p.x+7.*p.y+t*.74));
        slope+=.00017*c*cos(dot(p,c)+t*3.23+2.1*sin(27.*p.x-17.*p.y-t))*exp(-dist*.8);
        slope+=.000083*d*cos(dot(p,d)+3.3*sin(44.*p.x+37.*p.y+t)+t*4.55)*exp(-dist*1.7);
        return slope*exp(-dist*.51)*gust;
      }
      void main() {
        vec2 p=vWorld.xz;
        vec3 eye=normalize(cameraPosition-vWorld);
        float dist=distance(vWorld,cameraPosition);
        float e=.0012;
        float h=swell(p);
        vec2 slope=vec2(swell(p+vec2(e,0))-h,swell(p+vec2(0,e))-h)/e;
        vec2 drift=vec2(.017,.055)*uTime;
        vec2 uv0=p*vec2(3.85,6.9)+drift;
        vec2 grain=texture2D(uGrain,uv0+slope*.085).rg-.5;
        vec2 shortWaves=texture2D(uGrain,uv0*2.7-1.5*drift+grain*.032).rg-.5;
        vec2 micro=(grain+shortWaves*.61)*vec2(.063,.139);
        slope=(slope+capillaries(p,dist)+micro)*exp(-dist*.165);
        vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
        vec3 reflected=reflect(-eye,n);
        vec2 pixel=photoPixel(-eye);
        float bank=bankEdge(pixel.x);
        float wet=smoothstep(bank,bank+10.,pixel.y);
        float nearWater=smoothstep(max(bank+8.,466.),max(bank+84.,570.),pixel.y);
        vec3 photo=landscape(pixel);
        vec3 river=landscape(pixel+wet*vec2(slope.x*57.,slope.y*34.));
        // A reflected ray sees the actual willow, mountains and last light.
        // Let the photograph carry the fine detail where the banks are distant.
        vec3 calmRay=mix(vec3(-eye.x,eye.y,-eye.z),reflected,.74);
        vec2 skyUV=photoPixel(vec3(calmRay.x,abs(calmRay.y),calmRay.z));
        vec3 reflectedSky=landscape(skyUV);
        float facing=clamp(dot(n,eye),0.,1.);
        float fresnel=.021+.979*pow(1.-facing,5.);
        vec3 deep=vec3(.014,.035,.055);
        float crest=clamp(dot(n.xz,vec2(-.42,-.90))*4.8,-.46,.61);
        vec3 surface=mix(deep,reflectedSky*vec3(.89,.94,.97),.23+.73*fresnel);
        // Scattered skylight peaks where microfacets face the bright gap in the trees.
        vec2 glintUV=(skyUV-vec2(355.,364.))/vec2(169.,18.);
        float glint=exp(-dot(glintUV,glintUV));
        surface+=vec3(.18,.114,.069)*glint*(.45+.55*fresnel);
        surface+=vec3(.064,.083,.11)*crest;
        float spark=pow(clamp(.39+dot(grain+.55*shortWaves,vec2(.54,1.18)),0.,1.),5.);
        surface+=spark*(vec3(.036,.057,.073)+glint*vec3(.27,.19,.15));
        vec3 water=mix(photo,mix(river,surface,nearWater),wet);
        vec2 screen=gl_FragCoord.xy/uBufferSize;
        float edge=abs(hullDistance(p));
        float impact=step(0.,uSinceImpact);
        float contact=impact*exp(-edge*82.);
        vec2 mirrorUV=screen+(slope+micro)*vec2(.097,.294)*(1.-.96*contact);
        vec4 bodyReflection=texture2D(uBodyReflection,mirrorUV);
        vec3 reflectedBody=pow(max(bodyReflection.rgb,vec3(0.)),vec3(.455))*.71;
        water=mix(water,reflectedBody,bodyReflection.a*(.28+.40*fresnel)*wet);
        // The underside masks the skylight in a narrow band. The curved
        // waterline catches a secondary reflection only on the exposed crests.
        float keelShadow=impact*exp(-edge*49.)*wet;
        water*=1.-.24*keelShadow;
        water+=vec3(.055,.086,.124)*contact*wet*smoothstep(.15,.57,crest);
        // The live title is mirrored in the water tangent plane and broken up by its local slope.
        vec3 ray=normalize(vec3(-eye.x,eye.y,-eye.z));
        float along=(uSign.z-vWorld.z)/min(-.0001,ray.z);
        vec3 hit=vWorld+ray*along;
        vec2 reflectionSlope=slope-.76*micro;
        hit.xy-=vec2(reflectionSlope.x*.42,reflectionSlope.y*.31)*along;
        vec2 uv=(hit.xy-uSign.xy)/uSignSize+.5;
        vec2 paneUV=(hit.xy-uPaneCenter.xy)/uPaneSize.xy+.5;
        if(along>0. && all(greaterThan(paneUV,vec2(0.))) && all(lessThan(paneUV,vec2(1.)))) {
          float night=1.;
          if(uWave>=0.) {
            vec3 front=locateFront(paneUV,uWaveOrigin,uPaneSize.x/uPaneSize.y,uWave);
            night=remainingNight(front.z);
            vec2 border=min(paneUV,1.-paneUV);
            float feather=smoothstep(.0,.09,min(border.x,border.y));
            water+=vec3(.027,.106,.049)*(1.-night)*wet*feather*(.67+crest);
          }
          float a=texture2D(uWord,clamp(uv,0.,1.),-1.35).a;
          water+=vec3(.71,.79,.91)*a*night*wet*(.54+.24*sin(p.y*121.+slope.y*16.));
        }
        vec3 toLamp=uLens-vWorld;
        float local=max(0.,dot(reflect(-normalize(toLamp),n),eye));
        float lampGlow=uLamp*exp(-length(toLamp)*3.8)*(.21*pow(local,13.)+.94*pow(local,157.));
        // A broken strip of light below the airborne dust is reflected by the ripples.
        float spread=.019+abs(p.y-uLens.z)*.26;
        float offset=(p.x-uLens.x+.17*(p.y-uLens.z))/spread;
        float pool=exp(-offset*offset-abs(p.y-uLens.z)*4.5);
        lampGlow+=uLamp*pool*(.043+.91*pow(clamp(.49+5.6*slope.y,0.,1.),7.));
        water+=vec3(.67,.82,1.)*lampGlow*wet;
        water*=1.-.48*exp(-edge*28.)*impact*wet;
        float lip=contact*pow(max(0.,.56+3.1*slope.y),2.);
        water+=vec3(.23,.34,.44)*min(lip,1.)*wet;
        float vignette=1.-.165*dot(screen*2.-1.,screen*2.-1.);
        gl_FragColor=vec4(water*vignette,uWorldOpacity);
      }`
  }));
  water.frustumCulled=false; water.renderOrder=-4;
  return { skyScene,water,grain };
}
