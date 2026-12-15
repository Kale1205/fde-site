import * as T from './vendor/three.module.min.js';

// At normal viewing size an IMS illustration spans 6–15 pixels. Read the
// product's existing SVG image layers and poses into one tiny texture, only
// while the page is on the flip-out screen. No layout reads or second timeline.
const side=96;
function paintIcon(ctx,slot){
  const svg=slot.querySelector('svg');
  if(!svg){
    const still=slot.querySelector('img');
    if(still?.naturalWidth)ctx.drawImage(still,140,140,960,960);
    return;
  }
  // Both V20 illustrations use a 1240-unit square with a 140-unit margin.
  ctx.translate(140,140);
  for(const image of svg.querySelectorAll('image:not([filter])')){
    const part=image.parentElement;
    const alpha=Number(part.getAttribute('opacity')??1)*Number(part.parentElement.getAttribute('opacity')??1);
    if(!alpha)continue;
    ctx.save();
    ctx.globalAlpha=alpha;
    const transforms=part.transform.baseVal;
    for(let i=0;i<transforms.numberOfItems;i++){
      const {a,b,c,d,e,f}=transforms.getItem(i).matrix;
      ctx.transform(a,b,c,d,e,f);
    }
    try {
      ctx.drawImage(image,image.x.baseVal.value,image.y.baseVal.value,image.width.baseVal.value,image.height.baseVal.value);
    } finally { ctx.restore(); }
  }
}

export function finderPage(){
  const strip=document.createElement('canvas');
  strip.width=2*side;strip.height=side;
  const ctx=strip.getContext('2d');
  const icons=new T.CanvasTexture(strip);
  const loaded={value:0};
  // V20 portal captures, excluding the two live illustrations. Never delay
  // the entrance on this image. A green field remains if it is unavailable.
  const plate=new T.TextureLoader().load(
    new URL('./ims-v20.webp',import.meta.url).href,()=>{loaded.value=1;}
  );
  const slots=[...document.querySelectorAll('.ims-choices .ims-choice')].slice(0,2);
  let previous=-1;
  function sample(t){
    if(t-previous<1/24)return;
    previous=t;
    ctx.clearRect(0,0,strip.width,strip.height);
    slots.forEach((slot,i)=>{
      ctx.save();
      ctx.translate(i*side,0);
      ctx.beginPath();ctx.rect(0,0,side,side);ctx.clip();
      ctx.scale(side/1240,side/1240);
      try { paintIcon(ctx,slot); } catch {
        // A missing SVG layer must never block entry to the actual page.
      } finally { ctx.restore(); }
    });
    icons.needsUpdate=true;
  }
  return {
    uniforms:{lcdPlate:{value:plate},lcdLoaded:loaded,lcdIcons:{value:icons}},
    sample,
    dispose(){plate.dispose();icons.dispose();}
  };
}

export const productFeed=`
  uniform sampler2D lcdPlate, lcdIcons;
  uniform float lcdFormat, lcdLoaded;
  vec3 imsFeed(vec2 uv){
    // Positions measured from the actual v20 portal at 1440, 390 and 1600 CSS px.
    vec3 framing=lcdFormat<.5 ? vec3(.30,.411,.344) :
      (lcdFormat<1.5 ? vec3(.26,.325,.447) : vec3(.3195,.470,.31));
    float side=step(.5,uv.x);
    vec2 local=(uv-vec2(mix(framing.x,1.-framing.x,side),framing.y))*vec2(16./9.,1.)/framing.z+.5;
    vec2 colorUV=vec2(uv.x,(uv.y+2.-lcdFormat)/3.);
    vec3 page=mix(vec3(.07,.23,.15),texture2D(lcdPlate,colorUV).rgb,lcdLoaded);
    vec4 icon=texture2D(lcdIcons,vec2((clamp(local.x,.015,.985)+side)*.5,clamp(local.y,.015,.985)));
    return mix(page,icon.rgb,icon.a);
  }
`;
