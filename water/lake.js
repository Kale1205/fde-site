import * as T from './vendor/three.module.min.js';

import { waveFront } from './passage.js';

const skySampling = `
  uniform sampler2D uSky;
  uniform vec2 uMoonSlope;
  vec3 skyColor(vec3 d) {
    // Register the photograph's moon (360,357) and horizon (row 611) to
    // directions in the scene. Water samples the very same sky with a reflected ray.
    vec2 slope=d.xy/max(-d.z,.08);
    float dx=(slope.x-uMoonSlope.x)*1500.;
    float edge=abs(dx);
    // Extend the peripheral clouds into the wide view without repeating the moon.
    float wrapped=edge<=358. ? edge : 358.-abs(mod(edge-358.+155.,310.)-155.);
    vec2 pixel=vec2(360.+sign(dx)*wrapped,clamp(611.-1500.*slope.y,1.,611.));
    vec3 photo=texture2D(uSky,vec2(pixel.x/720.,1.-pixel.y/1280.)).rgb;
    float light=max(max(photo.r,photo.g),photo.b);
    float luminance=dot(photo,vec3(.299,.587,.114));
    vec3 moonlight=mix(vec3(.59,.73,.90),vec3(.83,.90,.97),smoothstep(.08,.82,luminance));
    vec3 graded=luminance*moonlight*mix(.63,.93,smoothstep(.16,.83,light));
    float outskirts=smoothstep(282.,940.,edge);
    return mix(graded,vec3(.013,.020,.029)+graded*.21,outskirts);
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
      ${skySampling}
      void main(){
        vec3 ray=normalize((uInverse*vec4(vClip,1.,1.)).xyz);
        vec3 col=skyColor(ray);
        float vig=1.-.16*dot(vClip*.76,vClip*.76);
        // During the fly-through the product should show through the water;
        // the horizon row of the sky texture must never extend below the shore.
        float aboveWater=smoothstep(-.010,-.003,ray.y);
        gl_FragColor=vec4(col*vig,uWorldOpacity*aboveWater);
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
      ${skySampling}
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
        vec3 env=skyColor(normalize(vec3(reflected.x,abs(reflected.y),reflected.z)));
        float facing=clamp(dot(n,eye),0.,1.);
        vec3 water=mix(vec3(.011,.020,.029),env*vec3(.55,.63,.72),.29+.66*pow(1.-facing,3.));
        vec3 moon=normalize(vec3(uMoonSlope,-1.));
        float m=max(dot(reflected,moon),0.);
        float across=dot(normalize(vec2(moon.z,-moon.x)),normalize(-eye.xz));
        float spread=across/(.041+.063*facing);
        float lane=exp(-spread*spread);
        float facet=smoothstep(-.02,.118,dot(n.xz,normalize(moon.xz)));
        float chop=.64+.36*sin(dot(p,vec2(38.,113.))+2.*sin(p.x*19.+uTime*.36)-uTime*1.15);
        vec3 moonlight=vec3(.57,.73,.88);
        water+=moonlight*(.33*pow(m,1700.)+.085*pow(m,260.)+.29*lane*facet*chop);
        float shore=1.-exp(-dist*.047);
        water=mix(water,vec3(.039,.040,.045),shore*.54);
        vec2 screen=gl_FragCoord.xy/uBufferSize;
        vec4 bodyReflection=texture2D(uBodyReflection,screen+slope*.094);
        water=mix(water,bodyReflection.rgb*.65,bodyReflection.a*.54);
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
          water+=vec3(.63,.69,.78)*a*(.38+.24*sin(p.y*54.+slope.y*16.));
        }
        vec3 toLamp=uLens-vWorld;
        float local=dot(reflect(-normalize(toLamp),n),eye);
        float lampGlow=uLamp*exp(-length(toLamp)*4.)*(.10*pow(max(local,0.),9.)+.46*pow(max(local,0.),74.));
        water+=vec3(.73,.85,1.)*lampGlow*1.24;
        float shadow=exp(-length((p-uContact)*vec2(8.5,9.))*2.3);
        water*=1.-.59*shadow*step(0.,uSinceImpact);
        gl_FragColor=vec4(water,uWorldOpacity);
      }`
  }));
  water.frustumCulled=false; water.renderOrder=-4;
  return { skyScene,water };
}
