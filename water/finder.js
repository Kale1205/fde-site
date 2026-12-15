import * as T from './vendor/three.module.min.js';
import { liquidSurface } from './passage.js?v=21';
import { finderPage,productFeed } from './finder-page.js?v=21';

// Printed once. The lake, particles, droplets and product all move under the OSD.
function indicators(){
  const c=document.createElement('canvas');c.width=512;c.height=288;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#ff3f30';
  ctx.beginPath();ctx.arc(27,26,10,0,2*Math.PI);ctx.fill();
  ctx.fillStyle='#f4faff';ctx.font='bold 23px Helvetica,Arial,sans-serif';
  ctx.fillText('REC',45,34);
  ctx.lineWidth=3;ctx.strokeStyle='#f4faff';
  ctx.strokeRect(451,18,37,16);ctx.fillRect(490,23,4,6);
  for(let i=0;i<3;i++)ctx.fillRect(455+9*i,22,7,8);
  ctx.strokeStyle='rgba(225,244,255,.72)';ctx.lineWidth=2.5;
  for(const x of [-1,1])for(const y of [-1,1]){
    ctx.beginPath();ctx.moveTo(256+x*202,144+y*80);
    ctx.lineTo(256+x*228,144+y*80);ctx.lineTo(256+x*228,144+y*60);ctx.stroke();
  }
  ctx.font='bold 19px monospace';ctx.fillStyle='#e2ecf6';ctx.fillText('16:9',18,270);
  return new T.CanvasTexture(c);
}

// One optical feed on the real hinged glass. Both the direct view and its
// mirror use this material. The emissions are converted to linear light before
// mixing with the scene's physical highlights on the cover glass.
const feed=`
  uniform sampler2D lcdPhoto,lcdWord;
  uniform float lcdTime,wave;
  uniform vec2 origin;
  const vec2 paneSize=vec2(16.,9.);
  ${productFeed}

  vec3 sampleLake(vec2 uv){
    // The camcorder looks along the river, with the willow at frame right.
    float water=1.-smoothstep(.25,.31,uv.y);
    float chop=sin(uv.y*112.+lcdTime*1.9+sin(uv.x*17.))*sin(uv.y*34.-lcdTime*.7);
    vec2 bank=vec2(.519,.609)+(uv-.5)*vec2(.755,.755);
    bank.y+=.011*chop*water;
    vec3 night=texture2D(lcdPhoto,bank).rgb*vec3(.64,.77,.93);
    vec2 glyph=(uv-vec2(.5,.54))/vec2(.976,.456)+.5;
    float ink=texture2D(lcdWord,clamp(glyph,0.,1.),-.40).a;
    float bloom=textureLod(lcdWord,clamp(glyph,0.,1.),6.25).a;
    float core=clamp(1.68*ink+.12*bloom,0.,1.);
    vec2 mirrored=vec2(glyph.x+.008*chop,1.-(uv.y+.04)*2.65+.07*chop);
    float reflection=texture2D(lcdWord,clamp(mirrored,0.,1.)).a;
    night+=vec3(.58,.78,1.)*(.25*bloom+.40*water*reflection*(.75+.25*chop));
    return mix(night,vec3(.94,.98,1.),core);
  }
  ${liquidSurface}

  vec3 viewfinder(vec2 uv){
    vec3 scene;
    if(wave>=1.)scene=imsFeed(uv);
    else{
      scene=sampleLake(uv);
      if(wave>0.){
        vec4 film=waveOnPane(uv,uv,scene,vec2(1.));
        scene=film.rgb+(1.-film.a)*imsFeed(uv);
      }
    }
    float vignette=1.-.32*dot(uv-.5,uv-.5);
    scene*=vignette*(1.+.026*sin(uv.y*452.39)*(1.-smoothstep(.002,.009,fwidth(uv.y))));
    vec4 osd=texture2D(emissiveMap,uv);
    // Once the page fills the frame keep the red tally, clear its two headers.
    float red=(1.-smoothstep(.072,.088,uv.x))*step(.83,uv.y);
    float guide=step(.18,uv.y)*(1.-step(.82,uv.y));
    float weight=mix(1.,.48*guide,smoothstep(.20,.82,wave));
    weight=mix(weight,.95+.05*sin(lcdTime*4.),red);
    return mix(scene,osd.rgb,osd.a*weight);
  }
`;

export function createFinder(photo,word){
  const page=finderPage();
  const uniforms={
    ...page.uniforms,lcdPhoto:{value:photo},lcdWord:{value:word},lcdTime:{value:0},
    wave:{value:-1},origin:{value:new T.Vector2(.5,.5)},lcdFormat:{value:0}
  };
  const material=new T.MeshStandardMaterial({
    color:0x030b12,roughness:.153,metalness:.15,
    emissive:0xecf6ff,emissiveIntensity:0,emissiveMap:indicators()
  });
  material.customProgramCacheKey=()=> 'dv01-viewfinder-v21';
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    shader.fragmentShader=shader.fragmentShader
      .replace('void main() {',feed+'\nvoid main() {')
      .replace('#include <emissivemap_fragment>',`
        if(emissive.r>0.){
          totalEmissiveRadiance*=sRGBTransferEOTF(vec4(viewfinder(vEmissiveMapUv),1.)).rgb;
        }
      `);
  };
  function update(t,wave,origin,width,height){
    uniforms.lcdTime.value=t;
    uniforms.wave.value=wave;
    uniforms.origin.value.copy(origin);
    const aspect=width/height;
    uniforms.lcdFormat.value=width<=760 || aspect<1 ? 1 : width>=1520 || aspect>=1.72 ? 2 : 0;
    if(wave>0)page.sample(t);
  }
  return {material,update,dispose:page.dispose};
}
