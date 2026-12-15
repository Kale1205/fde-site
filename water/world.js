import * as T from './vendor/three.module.min.js';
import { loadCamera } from './dv01.js?v=21';
import { makeLake } from './lake.js?v=21';
import { createWavePane } from './wave-pane.js?v=21';
import { makeDust } from './dust.js?v=13';

import { createImpact } from './impact.js?v=13';
import { createFinder } from './finder.js?v=21';
import { riverLight } from './optics.js?v=21';

const smooth = T.MathUtils.smoothstep;
const eyeHeight = .048, startZ = 1.4, signZ = -.38;
const vec = (x,y,z) => new T.Vector3(x,y,z);

export async function createWorld(stage,title) {
  const [riverPhoto,buildCamcorder] = await Promise.all([new T.TextureLoader().loadAsync(new URL('./willow-river.jpg',import.meta.url).href),loadCamera()]);
  const renderer = new T.WebGLRenderer({ alpha:true, antialias:true, powerPreference:'high-performance' });
  renderer.setClearColor(0x000000,0);
  renderer.autoClear=false;
  stage.append(renderer.domElement);
  const view = new T.PerspectiveCamera(41.5,1,.003,240);
  const scene = new T.Scene();
  scene.environmentIntensity=.73;
  const texture = new T.CanvasTexture(title.canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.generateMipmaps=true;
  texture.minFilter=T.LinearMipmapLinearFilter;

  const lighting=riverLight(renderer);
  scene.environment=lighting.texture;
  const finder=createFinder(riverPhoto,texture);
  const {body,lens,emitter,drops,display}=buildCamcorder(finder.material);
  const dv=body.name==='DV-01';
  scene.add(body);
  renderer.domElement.dataset.model=body.name || 'v20';
  // A low-intensity bounce on the wet metal. Both lamps inherit the
  // original ignition curve. Their reflected positions follow the water plane.
  const spill=new T.PointLight(0xaccfff,0,0,2);
  if(dv)scene.add(spill);
  scene.add(new T.HemisphereLight(0xa4b6cf,0x354e6e,.26));
  const rim=new T.DirectionalLight(0xffefdc,dv ? .65 : 1.09);
  rim.position.set(-2,3,-4); scene.add(rim);
  const fill=new T.DirectionalLight(0xb1c3d7,dv ? .47 : .52);
  fill.position.set(1,2,3); scene.add(fill);

  const sign=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map:texture,transparent:true,depthWrite:false,toneMapped:false
  }));
  sign.renderOrder=4; sign.layers.set(1); scene.add(sign);
  // The projection scatters in air just around the strokes. Its mip levels
  // follow each live ASCII glyph, including the shimmer during the hold.
  const halation=new T.Mesh(sign.geometry,new T.ShaderMaterial({
    transparent:true, depthWrite:false, blending:T.AdditiveBlending,
    uniforms:{word:{value:texture}},
    vertexShader:`
      varying vec2 coord;
      void main(){
        coord=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 coord;
      uniform sampler2D word;
      void main(){
        vec2 edge=min(coord,1.-coord);
        float mask=smoothstep(.0,.052,min(edge.x,edge.y));
        float glow=.21*textureLod(word,coord,4.2).a+.36*textureLod(word,coord,6.1).a;
        gl_FragColor=vec4(.60,.77,1.,mask*glow);
      }`
  }));
  halation.layers.set(1);
  halation.renderOrder=3;
  sign.add(halation);
  view.layers.enable(1);
  const wavePane=createWavePane(), pane=wavePane.pane;
  const passageOrigin=new T.Vector2();
  const lensPosition=vec(0,0,0), target=vec(0,0,0), contact=new T.Vector2();
  const size=new T.Vector2();
  const uniforms={
    uScenery:{value:riverPhoto}, uPhotoCentre:{value:0}, uPhotoFocal:{value:0}, uInverse:{value:view.projectionMatrixInverse}, uWorldOpacity:{value:1}, uAdvance:{value:0},
    uTime:{value:0}, uSinceImpact:{value:-100}, uContact:{value:contact}, uScale:{value:0}, uHeading:{value:new T.Vector2()},
    uWaveOrigin:{value:passageOrigin}, uWave:{value:-1}, uPaneCenter:{value:pane.position}, uPaneSize:{value:pane.scale},
    uWord:{value:texture}, uSign:{value:sign.position}, uSignSize:{value:size},
    uLens:{value:lensPosition}, uLamp:{value:0}, uShaft:{value:0}, uSpread:{value:1}
  };
  // Render only the camcorder into a small mirror buffer. The lake distorts that
  // image with the same world-space normals as the reflection of the letters.
  const mirror=new T.Scene(), reflection=new T.WebGLRenderTarget(1,1,{depthBuffer:true});
  mirror.environment=lighting.texture;
  mirror.environmentIntensity=scene.environmentIntensity;
  const inverted=new T.Group(); inverted.scale.y=-1; mirror.add(inverted);
  const reflectedBody=body.clone(false);
  for(const part of body.children) {
    if(part!==drops)reflectedBody.add(part.clone(true));
  }
  inverted.add(reflectedBody);
  for(const light of scene.children.filter(item=>item.isLight))mirror.add(light.clone());
  const reflectedSpill=mirror.children.find(item=>item.isPointLight);
  uniforms.uBodyReflection={value:reflection.texture};
  uniforms.uBufferSize={value:new T.Vector2()};
  const {skyScene,water,grain}=makeLake(uniforms); scene.add(water);

  const source=vec(0,0,0);
  const dust=makeDust(source,target,size,uniforms);
  scene.add(dust);
  const glow=new T.Sprite(new T.SpriteMaterial({
    transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending, toneMapped:false
  }));
  const glowMap=document.createElement('canvas'); glowMap.width=glowMap.height=96;
  const ctx=glowMap.getContext('2d'), gradient=ctx.createRadialGradient(48,48,0,48,48,48);
  gradient.addColorStop(0,'rgba(237,246,255,1)');gradient.addColorStop(.085,'rgba(217,232,252,.94)');
  gradient.addColorStop(.24,'rgba(167,195,230,.27)');gradient.addColorStop(1,'rgba(120,160,200,0)');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96);
  glow.material.map=new T.CanvasTexture(glowMap);
  glow.material.map.colorSpace=T.SRGBColorSpace;
  glow.renderOrder=3; scene.add(glow);

  const splash=createImpact(uniforms);
  scene.add(splash.group);
  const restingWord=new T.Vector2();
  const paneZ=signZ-.0015;
  let width,height,scale,basePitch,baseYaw,dropScale;
  let lastPageTransform;

  function resize() {
    width=stage.clientWidth; height=stage.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,Math.sqrt(1600000/(width*height))));
    renderer.setSize(width,height,false);
    dust.material.uniforms.pixelRatio.value=renderer.getPixelRatio();
    renderer.getDrawingBufferSize(uniforms.uBufferSize.value);
    reflection.setSize(Math.max(1,Math.round(width*.68)),Math.max(1,Math.round(height*.68)));
    compose();
  }
  // Keep a single canvas and render target throughout the shot. The visible
  // part of the LCD changes aspect before it becomes the visitor's viewport.
  function compose(aspect=width/Math.max(1,height)) {
    const frameWidth=height*aspect;
    view.aspect=aspect;
    // Off-axis framing leaves the eye parallel to the lake with a slightly low horizon.
    view.setViewOffset(frameWidth,height,0,-height*.035,frameWidth,height);
    view.updateProjectionMatrix();
    const vSpan=2*Math.tan(T.MathUtils.degToRad(view.fov/2));
    uniforms.uSpread.value=vSpan*.56*aspect;
    const portrait=smooth(aspect,.5,1.42);
    const fy=height/vSpan;
    const paneWidth=Math.min(frameWidth*T.MathUtils.lerp(.755,.462,portrait),height*1.36);
    const paneHeight=paneWidth*9/16;
    const rightInset=frameWidth*T.MathUtils.lerp(.045,.055,portrait);
    const midX=frameWidth-rightInset-paneWidth/2;
    const midY=Math.min(height*.395,height*.55-paneHeight/2);
    const horizon=height*.535;
    const metresPerPixel=(startZ-paneZ)/fy;
    pane.scale.set(paneWidth*metresPerPixel,paneHeight*metresPerPixel,1);
    pane.position.set((midX-frameWidth/2)*metresPerPixel,
      eyeHeight+(horizon-midY)*metresPerPixel,paneZ);
    wavePane.resize(paneWidth,paneHeight,midX,midY,frameWidth,height,uniforms.uBufferSize.value);
    const wordY=midY-10-.035*paneHeight;
    restingWord.set(midX,wordY);
    const titleScale=(startZ-signZ)/fy;
    size.x=paneWidth*.846*titleScale;
    size.y=size.x/title.aspect;
    sign.scale.set(size.x,size.y,1);
    sign.position.set((midX-frameWidth/2)*titleScale,eyeHeight+(horizon-wordY)*titleScale,signZ);
    // The vanishing point stays on the far channel. A phone looks into the bend
    // with the willow hanging at the right; a wide display includes the trunk.
    uniforms.uPhotoCentre.value=T.MathUtils.lerp(550,640,portrait);
    uniforms.uPhotoFocal.value=Math.min(945,1210/(vSpan*aspect));
    // Project the contact point onto the near water in the lower-left quadrant.
    // Leave space for the open LCD on the right and the viewfinder on the left.
    const landingX=T.MathUtils.lerp(.207,.196,portrait);
    const landingY=T.MathUtils.lerp(.718,.742,portrait);
    const distance=eyeHeight*fy/(height*landingY-horizon);
    const relativeSize=Math.min(.204*aspect,T.MathUtils.lerp(.109,.169,portrait));
    scale=distance*relativeSize;
    dropScale=distance/T.MathUtils.lerp(.71,.65,portrait);
    uniforms.uScale.value=scale;
    body.scale.setScalar(scale);
    contact.set((landingX-.5)*frameWidth*distance/fy,startZ-distance);
    target.copy(sign.position);
    baseYaw=-Math.atan2(target.x-contact.x,contact.y-target.z);
    basePitch=.64*Math.atan2(target.y-.327*scale,Math.hypot(target.x-contact.x,contact.y-target.z));
    glow.scale.setScalar(scale*(dv?1.01:.90));
  }
  function layoutControls() {
    const b=title.bounds;
    const w=size.x/(startZ-signZ)*height/(2*Math.tan(T.MathUtils.degToRad(view.fov/2)));
    const h=w/title.aspect;
    const x=restingWord.x + ((b.left+b.right)/2-.5)*w;
    const y=restingWord.y + ((b.top+b.bottom)/2-.5)*h;
    const hitHeight=Math.max(48,(b.bottom-b.top)*h+10);
    const style=stage.parentElement.style;
    style.setProperty('--word-x',x+'px');
    style.setProperty('--word-y',y+'px');
    style.setProperty('--word-width',((b.right-b.left)*w+12)+'px');
    style.setProperty('--word-height',hitHeight+'px');
    style.setProperty('--word-bottom',(y+hitHeight/2)+'px');
  }

  function placeProduct(approach) {
    // The pane faces the camera. Project its four edges into CSS pixels, then
    // frame the live page in the visible part as the glass passes the viewport.
    const factor=height/(2*Math.tan(T.MathUtils.degToRad(view.fov/2))*(view.position.z-pane.position.z));
    const cx=width*.5+(pane.position.x-view.position.x)*factor;
    const cy=height*.535-(pane.position.y-view.position.y)*factor;
    const halfW=pane.scale.x*factor/2, halfH=pane.scale.y*factor/2;
    const left=Math.max(0,cx-halfW), right=Math.min(width,cx+halfW);
    const top=Math.max(0,cy-halfH), bottom=Math.min(height,cy+halfH);
    // Give the portrait preview room for the complete product name. Restore
    // the native layout while entering, when the aperture gains enough height.
    const compact=(1-smooth(width/height,.62,1.15))*(1-smooth(approach,.30,.86));
    const layoutWidth=Math.round(width+Math.max(0,760-width)*compact);
    const pageWidth=layoutWidth+'px';
    if(document.body.style.getPropertyValue('--water-page-width')!==pageWidth)
      document.body.style.setProperty('--water-page-width',pageWidth);
    const fit=Math.max((right-left)/layoutWidth,(bottom-top)/height);
    const x=(left+right-layoutWidth*fit)*.5;
    const transform=`translate3d(${x.toFixed(3)}px,${top.toFixed(3)}px,0) scale(${fit.toFixed(6)})`;
    if(transform!==lastPageTransform){
      document.body.style.setProperty('--water-page-transform',transform);
      lastPageTransform=transform;
    }
    // Keep a pixel of safety at antialiased edges.
    return cx-halfW < -1 && cy-halfH < -1 && cx+halfW > width+1 && cy+halfH > height+1;
  }

  function render(t,state,flight,where) {
    const u=uniforms;
    u.uWave.value=state.wave; u.uTime.value=t; u.uSinceImpact.value=state.age;
    const projectionPower=state.lamp*(1-smooth(state.wave,.38,1));
    u.uLamp.value=projectionPower;
    u.uShaft.value=state.shaft;
    view.position.set(0,eyeHeight,startZ);
    const aimX=sign.position.x+size.x*where.x, aimY=sign.position.y+size.x*where.y;
    passageOrigin.set(.5+(aimX-pane.position.x)/pane.scale.x,.5+(aimY-pane.position.y)/pane.scale.y);
    const startDistance=startZ-paneZ;
    const distanceTravelled=startDistance*1.18*flight;
    const approach=Math.min(1,distanceTravelled/startDistance);
    u.uAdvance.value=approach;
    view.position.z-=distanceTravelled;
    view.position.x=aimX*(1-(1-approach)**1.75);
    view.position.y+=(aimY-eyeHeight)*smooth(approach,.24,.98);
    // Continue the optical film just in front of the eye once inside the water.
    // At this distance all four physical edges are already outside the view.
    pane.position.z=Math.min(paneZ,view.position.z-.035);
    const covered=state.wave>=0 && placeProduct(approach);
    if(state.wave===1 && covered){
      // Only the real page is in view. Leave the canvas transparent until arrival.
      renderer.setClearAlpha(0);
      renderer.clear();
      return distanceTravelled>=startDistance;
    }
    view.updateMatrixWorld();
    const age=state.age;
    const elapsed=Math.max(0,age);
    const drift=smooth(age,.42,1.8);
    const damping=Math.exp(-elapsed*2.7);
    const heave=drift*(.00165*Math.sin(t*1.74)+.00086*Math.sin(t*2.85+.6));
    const rock=drift*(.012*Math.sin(t*2.05)+.009*Math.sin(t*3.03));
    const yaw=baseYaw+state.yaw+.018*drift*Math.sin(t*1.07);
    const pitch=basePitch+state.pitch+.07*damping*Math.sin(elapsed*13.)+rock;
    const launch=age<0 ? state.drop*dropScale : 0;
    const immersion=scale*(.152*Math.cos(elapsed*14.1)-.215*Math.sin(elapsed*14.1))*damping;
    body.position.set(contact.x,-.091*scale+launch+immersion+heave,contact.y);
    body.rotation.set(pitch,yaw,state.roll-.82*rock,'YXZ');
    body.updateMatrixWorld();
    lens.getWorldPosition(lensPosition);
    u.uHeading.value.set(Math.cos(yaw),Math.sin(yaw));
    drops.visible=age>=.075;
    display.emissiveIntensity=1.08*state.lamp;
    emitter.color.setRGB(.002+state.lamp*.79,.003+state.lamp*.88,.004+state.lamp);
    glow.visible=dust.visible=projectionPower>.001;
    // Viewed from behind, the glass is hidden. Only scattered light above
    // the far rim should spill into view, never a hotspot on the side panel.
    source.copy(lensPosition);
    source.y+=scale*(dv ? .262+.077*(1-smooth(view.aspect,.56,1.4)) : .201);
    source.x-=Math.sin(yaw)*scale*.111;
    source.z-=Math.cos(yaw)*scale*.111;
    if(dv){
      spill.position.copy(source);spill.position.y+=.093*scale;
      spill.distance=scale*1.14;
      spill.intensity=projectionPower*.072*scale*scale;
      reflectedSpill.position.copy(spill.position);
      reflectedSpill.position.y*=-1;
      reflectedSpill.distance=spill.distance;
      reflectedSpill.intensity=spill.intensity;
    }
    glow.position.copy(source);
    glow.material.opacity=projectionPower*.85;
    splash.update(contact,yaw,scale,age);
    sign.material.opacity=(1-smooth(flight,.66,.845))*(1-.22*Math.max(0,state.wave));
    body.visible=view.position.z>contact.y-scale*.9;
    if(body.visible)finder.update(t,state.wave,passageOrigin,width,height);
    reflectedBody.position.copy(body.position);reflectedBody.quaternion.copy(body.quaternion);
    reflectedBody.scale.copy(body.scale);reflectedBody.visible=body.visible;
    renderer.setRenderTarget(reflection);renderer.setClearAlpha(0);renderer.clear();
    if(body.visible)renderer.render(mirror,view);
    renderer.setRenderTarget(null);
    view.layers.set(0);
    // Opaque night outside the frame keeps the page visible only behind the ripple.
    renderer.setClearAlpha(1);
    renderer.clear(); renderer.render(skyScene,view); renderer.render(scene,view);
    if(state.wave<1){
      view.layers.set(1);
      renderer.render(scene,view);
      view.layers.set(0);
    }
    // The wave sweeps over the projected letters as well as the night sky.
    wavePane.render(renderer,view,passageOrigin,state.wave);
    view.layers.enable(1);
    return distanceTravelled>=startDistance;
  }
  function dispose(){
    const mats=new Set(),geometries=new Set(),textures=new Set([riverPhoto,texture,grain]);
    for(const root of [scene,skyScene])root.traverse(o=>{
      if(o.geometry)geometries.add(o.geometry);
      if(o.isInstancedMesh)o.dispose();
      if(o.material) {
        mats.add(o.material);
        if(o.material.map)textures.add(o.material.map);
        if(o.material.emissiveMap)textures.add(o.material.emissiveMap);
      }
    });
    geometries.forEach(g=>g.dispose()); mats.forEach(m=>m.dispose()); textures.forEach(t=>t.dispose());
    finder.dispose();wavePane.dispose();reflection.dispose();lighting.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
  }
  resize();
  wavePane.prime(renderer,view);
  return {render,layoutControls,resize,compose,dispose,updateTitle:()=>{texture.needsUpdate=true;}};
}
