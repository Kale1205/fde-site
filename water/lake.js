import * as T from './vendor/three.module.min.js';

import { waveFront } from './passage.js';

// Register the supplied 1280 × 720 river photograph to the parallel view.
// Below the distant waterline, foreshorten the banks for an eye at 4.8 cm.
const scenery = `
  uniform sampler2D uScenery;
  uniform float uPhotoCentre, uPhotoFocal;
  vec2 photoPixel(vec3 direction) {
    vec2 slope=direction.xy/max(.10,-direction.z);
    float vertical=slope.y*uPhotoFocal;
    return vec2(uPhotoCentre+slope.x*uPhotoFocal,405.-vertical*(vertical<0.?2.65:1.));
  }
  vec3 landscape(vec2 pixel) {
    vec2 uv=clamp(pixel/vec2(1280.,720.),vec2(.0008),vec2(.9992));
    vec3 photo=texture2D(uScenery,vec2(uv.x,1.-uv.y)).rgb;
    return pow(photo,vec3(1.08))*vec3(.72,.76,.82);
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
  uniform float uTime, uSinceImpact;
  uniform vec2 uContact;
  float ripple(vec2 p) {
    float d=length(p-uContact), age=uSinceImpact;
    float trail=d-age*.32;
    float envelope=exp(-abs(trail)*10.)*exp(-max(age,0.)*.49)*smoothstep(-.31,-.06,trail);
    return step(0.,age)*.009*sin(trail*121.)*envelope;
  }
  float swell(vec2 p) {
    float t=uTime;
    return .0029*sin(dot(p,vec2(1.4,8.3))+t*.73+1.1*sin(p.x*2.1+p.y*.9))
         + .0017*sin(dot(p,vec2(-4.2,14.3))-t*.79+.72*sin(p.x*6.2+p.y))
         + .0009*sin(dot(p,vec2(7.4,24.5))+t*.82)
         + ripple(p);
  }
`;

export function makeLake(uniforms) {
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
        float vignette=1.-.07*dot(vClip,vClip);
        vec3 topTint=vec3(17.,28.,41.)/255.;
        gl_FragColor=vec4(mix(col*vignette,topTint,smoothstep(.72,1.,vClip.y)),uWorldOpacity);
      }`
  }));
  sky.frustumCulled=false; skyScene.add(sky);
  // Logarithmically spaced rows keep the nearby centimetre-scale swell in silhouette.
  const grid=new T.PlaneGeometry(2,1,148,138);
  const water=new T.Mesh(grid,new T.ShaderMaterial({
    uniforms,transparent:true,side:T.DoubleSide,depthWrite:true,
    vertexShader:`
      varying vec3 vWorld;
      ${waves}
      uniform float uSpread;
      void main(){
        float z=.014*pow(15500.,position.y+.5);
        vec2 p=cameraPosition.xz+vec2(position.x*(z*uSpread+.04),-z);
        vWorld=vec3(p.x,swell(p)*exp(-z*.065),p.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
      }`,
    fragmentShader:`
      precision highp float;
      varying vec3 vWorld;
      uniform sampler2D uWord, uBodyReflection;
      uniform vec2 uBufferSize;
      uniform vec3 uSign,uLens;
      uniform vec2 uSignSize,uWaveOrigin;
      uniform vec3 uPaneCenter,uPaneSize;
      uniform float uWave;
      ${waveFront}
      uniform float uLamp,uWorldOpacity;
      ${scenery}
      ${waves}
      float capillary(vec2 p, float dist) {
        float t=uTime;
        return .00089*sin(dot(p,vec2(13.,49.))+2.3*sin(dot(p,vec2(3.,8.))-t*.47)+sin(p.x*9.-t*.35)+t*1.07)*exp(-dist*.23)
             + .00052*sin(dot(p,vec2(-21.,70.))+2.4*sin(dot(p,vec2(11.,3.))+t*.51)-t*1.37)*exp(-dist*.41)
             + .00023*sin(dot(p,vec2(48.,133.))+2.5*sin(p.y*24.+p.x*9.)+t*1.5)*exp(-dist*.9);
      }
      void main() {
        vec2 p=vWorld.xz;
        vec3 eye=normalize(cameraPosition-vWorld);
        float dist=distance(vWorld,cameraPosition);
        float e=.0018;
        float h=swell(p)+capillary(p,dist);
        vec2 slope=vec2(swell(p+vec2(e,0))+capillary(p+vec2(e,0),dist)-h,
                        swell(p+vec2(0,e))+capillary(p+vec2(0,e),dist)-h)/e;
        slope*=exp(-dist*.065);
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
        vec3 calmRay=mix(vec3(-eye.x,eye.y,-eye.z),reflected,.48);
        vec3 reflectedSky=landscape(photoPixel(vec3(calmRay.x,abs(calmRay.y),calmRay.z)));
        float facing=clamp(dot(n,eye),0.,1.);
        vec3 deep=vec3(.034,.066,.089);
        vec3 surface=mix(deep,reflectedSky*vec3(.78,.87,.94),.58+.35*pow(1.-facing,2.));
        float crest=clamp(dot(n.xz,vec2(-.42,-.90))*3.2,-.38,.52);
        // Extend the photographed open channel towards the eye without
        // pulling the land or reeds at the bottom of the image into the river.
        float depth=1.-exp(-max(pixel.y-405.,0.)/560.);
        vec2 channel=vec2(538.+pixel.x*.34,405.+238.*depth);
        vec3 current=landscape(channel+vec2(slope.x*12.,slope.y*16.));
        surface=mix(current*.93,surface,.42)+vec3(.024,.042,.063)*crest;
        vec3 water=mix(photo,mix(river,surface,nearWater),wet);
        vec2 screen=gl_FragCoord.xy/uBufferSize;
        vec4 bodyReflection=texture2D(uBodyReflection,screen+slope*.094);
        water=mix(water,bodyReflection.rgb*.65,bodyReflection.a*.54*wet);
        // The live title is mirrored in the water tangent plane and broken up by its local slope.
        vec3 ray=normalize(vec3(-eye.x,eye.y,-eye.z));
        float along=(uSign.z-vWorld.z)/min(-.0001,ray.z);
        vec3 hit=vWorld+ray*along;
        hit.xy-=vec2(slope.x*.34,slope.y*.39)*along;
        vec2 uv=(hit.xy-uSign.xy)/uSignSize+.5;
        if(along>0. && all(greaterThan(uv,vec2(0.))) && all(lessThan(uv,vec2(1.)))) {
          float a=texture2D(uWord,uv).a;
          if(uWave>=0.) {
            vec2 paneUV=(hit.xy-uPaneCenter.xy)/uPaneSize.xy+.5;
            vec3 front=locateFront(paneUV,uWaveOrigin,uPaneSize.x/uPaneSize.y,uWave);
            a*=remainingNight(front.z);
          }
          water+=vec3(.63,.69,.78)*a*wet*(.38+.24*sin(p.y*54.+slope.y*16.));
        }
        vec3 toLamp=uLens-vWorld;
        float local=dot(reflect(-normalize(toLamp),n),eye);
        float lampGlow=uLamp*exp(-length(toLamp)*4.)*(.10*pow(max(local,0.),9.)+.46*pow(max(local,0.),74.));
        water+=vec3(.73,.85,1.)*lampGlow*1.24*wet;
        float shadow=exp(-length((p-uContact)*vec2(8.5,9.))*2.3);
        water*=1.-.59*shadow*wet*step(0.,uSinceImpact);
        gl_FragColor=vec4(water,uWorldOpacity);
      }`
  }));
  water.frustumCulled=false; water.renderOrder=-4;
  return { skyScene,water };
}
