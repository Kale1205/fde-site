import * as T from './vendor/three.module.min.js';
import { buildCamcorder } from './camcorder.js';
import { makeLake } from './lake.js';
import { createScreenFrame } from './screen-frame.js';

const smooth = T.MathUtils.smoothstep;
const eyeHeight = .085, startZ = 1.4, signZ = -.38;
const vec = (x,y,z) => new T.Vector3(x,y,z);

export async function createWorld(stage,title) {
  const night = await new T.TextureLoader().loadAsync(new URL('./moon-coast.jpg',import.meta.url).href);
  const renderer = new T.WebGLRenderer({ alpha:true, antialias:true, powerPreference:'high-performance' });
  renderer.setClearColor(0x000000,0);
  renderer.autoClear=false;
  stage.append(renderer.domElement);
  const view = new T.PerspectiveCamera(41.5,1,.003,240);
  const scene = new T.Scene();
  const texture = new T.CanvasTexture(title.canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.generateMipmaps=true;
  texture.minFilter=T.LinearMipmapLinearFilter;

  const cameraRig=buildCamcorder();
  const { body,lens,emitter }=cameraRig;
  scene.add(body);
  scene.add(new T.HemisphereLight(0x9aaabe,0x1d252c,.60));
  const rim=new T.DirectionalLight(0xc4daeb,1.78);
  rim.position.set(-2,3,-4); scene.add(rim);
  const fill=new T.DirectionalLight(0xb1c3d7,.35);
  fill.position.set(1,2,3); scene.add(fill);

  const sign=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map:texture,transparent:true,depthWrite:false,toneMapped:false
  }));
  sign.renderOrder=4; sign.layers.set(1); scene.add(sign);
  view.layers.enable(1);
  const screenFrame=createScreenFrame(), pane=screenFrame.pane;
  const passageOrigin=new T.Vector2();
  const lensPosition=vec(0,0,0), target=vec(0,0,0), contact=new T.Vector2();
  const size=new T.Vector2();
  const uniforms={
    uSky:{value:night}, uMoonSlope:{value:new T.Vector2()}, uInverse:{value:view.projectionMatrixInverse}, uWorldOpacity:{value:1},
    uTime:{value:0}, uSinceImpact:{value:-100}, uContact:{value:contact},
    uWaveOrigin:{value:passageOrigin}, uWave:{value:-1}, uPaneCenter:{value:pane.position}, uPaneSize:{value:pane.scale},
    uWord:{value:texture}, uSign:{value:sign.position}, uSignSize:{value:size},
    uLens:{value:lensPosition}, uLamp:{value:0}, uShaft:{value:0}, uSpread:{value:1}
  };
  // Render only the camcorder into a small mirror buffer. The lake distorts that
  // image with the same world-space normals as the reflection of the letters.
  const mirror=new T.Scene(), reflection=new T.WebGLRenderTarget(1,1,{depthBuffer:true});
  const inverted=new T.Group(); inverted.scale.y=-1; mirror.add(inverted);
  const reflectedBody=body.clone(true); inverted.add(reflectedBody);
  for(const light of scene.children.filter(item=>item.isLight))mirror.add(light.clone());
  uniforms.uBodyReflection={value:reflection.texture};
  uniforms.uBufferSize={value:new T.Vector2()};
  const {skyScene,water}=makeLake(uniforms); scene.add(water);

  // A soft, narrow shaft with a brighter optical core. Its first vertex follows the physical lens.
  const beamGeometry=new T.BufferGeometry();
  const shaftVertices=new Float32Array(12);
  beamGeometry.setAttribute('position',new T.BufferAttribute(shaftVertices,3));
  beamGeometry.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));
  beamGeometry.setIndex([0,1,2,2,1,3]);
  const beam=new T.Mesh(beamGeometry,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 vUv;uniform float uShaft,uWorldOpacity;void main(){
      float r=abs(vUv.x*2.-1.);
      float density=.22*exp(-r*r*5.)+.21*exp(-r*r*240.);
      float tip=1.-smoothstep(.82,1.,vUv.y);
      gl_FragColor=vec4(.64,.77,.91,uShaft*uWorldOpacity*tip*density*exp(-vUv.y*1.7));}`
  }));
  beam.renderOrder=2; beam.frustumCulled=false; scene.add(beam);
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

  // Deterministic ballistic drops in metres, measured from contact rather than page load.
  const drops=[];
  for(let i=0;i<46;i++){
    const a=i*2.39996, speed=.12+.21*(.5+.5*Math.sin(i*17.31)), lift=.17+.43*(.5+.5*Math.cos(i*13.75));
    drops.push({vx:Math.cos(a)*speed,vz:Math.sin(a)*speed,lift,r:.00065+.0010*(.5+.5*Math.sin(i*7.71))});
  }
  const spray=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshStandardMaterial({
    color:0xafc4cf,metalness:.3,roughness:.23
  }),drops.length);
  spray.frustumCulled=false;scene.add(spray);
  const dummy=new T.Object3D(),side=vec(0,0,0),dir=vec(0,0,0),toEye=vec(0,0,0);
  const restingWord=new T.Vector2();
  const paneZ=signZ-.0015;
  let width,height,scale,basePitch,baseYaw;
  let lastPageTransform;

  function resize() {
    width=stage.clientWidth; height=stage.clientHeight;
    const aspect=width/Math.max(1,height);
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,Math.sqrt(1600000/(width*height))));
    renderer.setSize(width,height,false);
    renderer.getDrawingBufferSize(uniforms.uBufferSize.value);
    reflection.setSize(Math.max(1,Math.round(width*.45)),Math.max(1,Math.round(height*.45)));
    view.aspect=aspect;
    // Off-axis framing leaves the eye parallel to the lake with a slightly low horizon.
    view.setViewOffset(width,height,0,-height*.035,width,height);
    view.updateProjectionMatrix();
    const vSpan=2*Math.tan(T.MathUtils.degToRad(view.fov/2));
    uniforms.uSpread.value=vSpan*.56*aspect;
    const portrait=smooth(aspect,.5,1.42);
    const fy=height/vSpan;
    const paneWidth=Math.min(width*T.MathUtils.lerp(.755,.462,portrait),height*1.36);
    const paneHeight=paneWidth*9/16;
    const rightInset=width*T.MathUtils.lerp(.045,.055,portrait);
    const midX=width-rightInset-paneWidth/2;
    const midY=Math.min(height*.395,height*.55-paneHeight/2);
    const horizon=height*.535;
    const metresPerPixel=(startZ-paneZ)/fy;
    pane.scale.set(paneWidth*metresPerPixel,paneHeight*metresPerPixel,1);
    pane.position.set((midX-width/2)*metresPerPixel,
      eyeHeight+(horizon-midY)*metresPerPixel,paneZ);
    screenFrame.resize(paneWidth,paneHeight);
    const wordY=midY-10-.035*paneHeight;
    restingWord.set(midX,wordY);
    const titleScale=(startZ-signZ)/fy;
    size.x=paneWidth*.846*titleScale;
    size.y=size.x/title.aspect;
    sign.scale.set(size.x,size.y,1);
    sign.position.set((midX-width/2)*titleScale,eyeHeight+(horizon-wordY)*titleScale,signZ);
    uniforms.uMoonSlope.value.set(-vSpan*aspect*T.MathUtils.lerp(.397,.255,portrait),.169);
    const distance=T.MathUtils.lerp(.71,.65,portrait);
    scale=T.MathUtils.lerp(.086,.123,portrait);
    body.scale.setScalar(scale);
    contact.set(-distance*vSpan*aspect*T.MathUtils.lerp(.185,.188,portrait),startZ-distance);
    target.copy(sign.position);
    baseYaw=-Math.atan2(target.x-contact.x,contact.y-target.z);
    basePitch=Math.atan2(target.y-.327*scale,Math.hypot(target.x-contact.x,contact.y-target.z));
    glow.scale.setScalar(scale*.64);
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
  }

  function render(t,state,flight,where) {
    const u=uniforms;
    u.uWave.value=state.wave; u.uTime.value=t; u.uSinceImpact.value=state.age;
    u.uWorldOpacity.value=1; u.uLamp.value=state.lamp; u.uShaft.value=state.shaft;
    view.position.set(0,eyeHeight,startZ);
    const aimX=sign.position.x+size.x*where.x, aimY=sign.position.y+size.x*where.y;
    passageOrigin.set(.5+(aimX-pane.position.x)/pane.scale.x,.5+(aimY-pane.position.y)/pane.scale.y);
    const startDistance=startZ-paneZ;
    const distanceTravelled=startDistance*1.18*flight;
    const approach=Math.min(1,distanceTravelled/startDistance);
    view.position.z-=distanceTravelled;
    view.position.x=aimX*(1-(1-approach)**1.75);
    view.position.y+=(aimY-eyeHeight)*smooth(approach,.24,.98);
    // Continue the optical film just in front of the eye once inside the water.
    // At this distance all four physical edges are already outside the view.
    pane.position.z=Math.min(paneZ,view.position.z-.035);
    view.updateMatrixWorld();
    const bob=state.age>=0?.0016*Math.sin(state.age*2.1)*(1-Math.exp(-state.age)):0;
    body.position.set(contact.x,-.012+state.drop+bob,contact.y);
    body.rotation.order='YXZ';
    body.rotation.set(basePitch+state.pitch,baseYaw+state.yaw,state.roll,'YXZ');
    body.updateMatrixWorld(); lens.getWorldPosition(lensPosition);
    emitter.color.setRGB(.002+state.lamp*.79,.003+state.lamp*.88,.004+state.lamp);
    glow.visible=state.lamp>.001;
    beam.visible=state.shaft>.001;
    glow.position.copy(lensPosition);glow.material.opacity=state.lamp*.91;
    if(beam.visible){
      dir.subVectors(target,lensPosition);toEye.subVectors(view.position,lensPosition);
      side.crossVectors(dir,toEye).normalize();
      for(let i=0;i<4;i++){
        const end=i>1, s=(i%2?1:-1)*(end?size.x*.042:scale*.048),p=end?target:lensPosition;
        shaftVertices[i*3]=p.x+side.x*s;shaftVertices[i*3+1]=p.y+side.y*s;shaftVertices[i*3+2]=p.z+side.z*s;
      }
      beamGeometry.attributes.position.needsUpdate=true;

    }
    spray.visible=state.age>=0 && state.age<.74;
    if(spray.visible){
      drops.forEach((d,i)=>{
        const a=state.age, y=d.lift*a-.92*a*a;
        dummy.position.set(contact.x+d.vx*(a+.12),y,contact.y+d.vz*(a+.12));
        const r=y>0?d.r:0;
        dummy.scale.set(r,r*(1+Math.abs(d.lift-1.84*a)*1.8),r);
        dummy.updateMatrix();spray.setMatrixAt(i,dummy.matrix);
      });
      spray.instanceMatrix.needsUpdate=true;
    }
    sign.material.opacity=(1-smooth(flight,.66,.845))*(1-.22*Math.max(0,state.wave));
    body.visible=view.position.z>contact.y-scale*.9;
    reflectedBody.position.copy(body.position);reflectedBody.quaternion.copy(body.quaternion);
    reflectedBody.scale.copy(body.scale);reflectedBody.visible=body.visible;
    renderer.setRenderTarget(reflection);renderer.setClearAlpha(0);renderer.clear();
    if(body.visible)renderer.render(mirror,view);
    renderer.setRenderTarget(null);
    view.layers.set(0);
    // Opaque night outside the frame keeps the page visible only behind the ripple.
    renderer.setClearAlpha(1);
    renderer.clear(); renderer.render(skyScene,view); renderer.render(scene,view);
    view.layers.set(1);
    renderer.render(scene,view);
    view.layers.set(0);
    // The wave sweeps over the projected letters as well as the night sky.
    if(state.wave>=0)placeProduct(approach);
    screenFrame.render(renderer,view,u.uBufferSize.value,passageOrigin,state.frameLight,t,state.wave);
    view.layers.enable(1);
    return distanceTravelled>=startDistance;
  }
  function dispose(){
    const mats=new Set(),geometries=new Set(),textures=new Set([night,texture]);
    for(const root of [scene,skyScene])root.traverse(o=>{
      if(o.geometry)geometries.add(o.geometry);
      if(o.material) {mats.add(o.material);if(o.material.map)textures.add(o.material.map);}
    });
    geometries.forEach(g=>g.dispose()); mats.forEach(m=>m.dispose()); textures.forEach(t=>t.dispose());
    screenFrame.dispose();reflection.dispose();spray.dispose(); renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
  }
  resize();
  return {render,layoutControls,resize,dispose,updateTitle:()=>{texture.needsUpdate=true;}};
}
