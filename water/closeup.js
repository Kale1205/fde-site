import {wide, tall} from './glass-track.js?v=23';

// The 24 fps edit cuts on the splash. Frames 1–96 are the four-second
// close-up. Frames 97–148 move the 72 mm lens through the hinged monitor.
// The monitor's frame 49 contains frame 82 of the interactive lake.
const FPS=24, CLOSEUP_FRAMES=96, FRAMES=148, FEED_START=(82-48)/FPS;
const ease=(lo,hi,t)=>{
  const x=Math.max(0,Math.min(1,(t-lo)/(hi-lo)));
  return x*x*(3-2*x);
};
const mix=(a,b,k)=>a+(b-a)*k;

// Project the live canvas onto the physical LCD. CSS homogeneous coordinates
// keep both vanishing points in the same place as in the Blender shot.
function projection([x0,y0,x1,y1,x2,y2,x3,y3],w,h){
  const ax=x1-x2,ay=y1-y2,bx=x3-x2,by=y3-y2;
  const rx=x0-x1+x2-x3,ry=y0-y1+y2-y3,det=ax*by-bx*ay;
  const g=(rx*by-ry*bx)/det,k=(ax*ry-ay*rx)/det;
  return 'matrix3d('+[
    (x1*(1+g)-x0)/w,(y1*(1+g)-y0)/w,0,g/w,
    (x3*(1+k)-x0)/h,(y3*(1+k)-y0)/h,0,k/h,
    0,0,1,0,x0,y0,0,1
  ].join(',')+')';
}

export function glassFrame(track,f,w,h){
  const portrait=track===tall;
  const sensor=portrait?9/16:16/9;
  const vw=Math.max(w,h*sensor),vh=vw/sensor;
  // Keep the hinge in view on narrow phones and square windows.
  const pan=.5+(portrait?.35:.39)*ease(5,65,f)*(1-ease(98,128,f));
  const left=(w-vw)*pan,top=(h-vh)*.5;
  const index=Math.max(0,Math.min(track.length-1,(f-74)/2));
  const a=track[Math.floor(index)],b=track[Math.ceil(index)];
  const p=a.map((v,i)=>{
    const u=mix(v,b[i],index%1)/10000;
    return i%2?top+u*vh:left+u*vw;
  });
  // Only crop the portion already beyond the viewport. The lake's virtual
  // camera changes aspect as the bezel exits, without resizing the GPU buffers.
  const [x0,y0,x1,y1,x2,y2,x3,y3]=p;
  const l=Math.max(0,Math.min(-x0/(x1-x0),-x3/(x2-x3))-.003);
  const r=Math.max(0,Math.min((x1-w)/(x1-x0),(x2-w)/(x2-x3))-.003);
  const t=Math.max(0,Math.min(-y0/(y3-y0),-y1/(y2-y1))-.003);
  const btm=Math.max(0,Math.min((y3-h)/(y3-y0),(y2-h)/(y2-y1))-.003);
  const point=(x,y)=>[
    mix(mix(x0,x1,x),mix(x3,x2,x),y),
    mix(mix(y0,y1,x),mix(y3,y2,x),y)
  ];
  const exit=ease(142,148,f);
  const rect=[0,0,w,0,w,h,0,h];
  const quad=[...point(l,t),...point(1-r,t),...point(1-r,1-btm),...point(l,1-btm)]
    .map((v,i)=>mix(v,rect[i],exit));
  const aspect=mix(16/9*(1-l-r)/(1-t-btm),w/h,exit);
  const blend=portrait?ease(113,124,f):ease(126,140,f);
  return {pan,quad,aspect,blend,transform:projection(quad,w,h)};
}

export function prepareCloseup(stage,mark){
  const video=document.createElement('video');
  if(!video.canPlayType('video/mp4; codecs="avc1.640029"'))return null;
  const gate=stage.parentElement;
  const track=stage.clientWidth<stage.clientHeight*1.16?tall:wide;
  video.muted=true;
  video.defaultMuted=true;
  video.playsInline=true;
  video.disablePictureInPicture=true;
  video.disableRemotePlayback=true;
  video.preload='auto';
  video.tabIndex=-1;
  video.className='water-closeup';
  video.setAttribute('aria-hidden','true');
  const abort=new AbortController(),options={signal:abort.signal};
  let started=false,failed=false,retired=false,active=false;
  let lastProgress=0,observed=0,presented=-1,callback=0,previous=-1,through=false;
  let w,h,canvas,warmed=false,heldTime=0;
  function resize(){
    w=stage.clientWidth;h=stage.clientHeight;
    previous=-1;
  }
  resize();
  // Keep the decoded image and the recorded glass transform on the same frame.
  function presentedFrame(now,info){
    if(retired)return;
    presented=info.mediaTime;
    callback=video.requestVideoFrameCallback(presentedFrame);
  }
  function play(){
    lastProgress=performance.now();
    try{
      const pending=video.play();
      pending?.catch(()=>{if(!document.hidden&&!retired&&video.paused)failed=true;});
    }catch{failed=true;}
  }
  video.addEventListener('error',()=>{failed=true;},options);
  document.addEventListener('visibilitychange',()=>{
    if(!started||retired)return;
    if(document.hidden)video.pause();
    else if(!video.ended)play();
  },options);
  stage.prepend(video);
  video.src=new URL(track===tall?'./dv01-through-tall.mp4':'./dv01-through-wide.mp4',import.meta.url).href;

  function dispose(){
    if(retired)return;
    retired=true;
    abort.abort();
    if(callback)video.cancelVideoFrameCallback(callback);
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
    if(canvas){canvas.style.removeProperty('opacity');canvas.style.removeProperty('transform');}
    gate.classList.remove('water-in-shot');
  }
  function advance(clock,cut,world){
    if(clock<cut&&!failed)return null;
    const now=performance.now();
    if(!started&&!failed){
      started=true;
      if(video.requestVideoFrameCallback)callback=video.requestVideoFrameCallback(presentedFrame);
      play();
    }
    if(video.currentTime>observed){observed=video.currentTime;lastProgress=now;}
    if(failed||video.ended||now-lastProgress>(active?1300:850)){
      const complete=video.ended&&active;
      mark(complete?'through-lcd':'closeup-fallback');
      dispose();
      world.compose();
      return {done:true,time:complete?FEED_START+FRAMES/FPS:clock};
    }
    // A decoded poster may be ready even when autoplay was refused. Leave the
    // lake visible until playback has really started, including in low power mode.
    if(video.readyState<2 || (!active && video.paused))return active?{time:heldTime,covered:true}:null;
    // Show the decoded first exposure on the cut, without waiting an extra
    // WebGL frame for the asynchronous play() notification.
    const time=presented>=0&&Math.abs(presented-observed)<.12?presented:observed;
    const f=Math.min(FRAMES,1+Math.floor(time*FPS+.001));
    if(!active){
      active=true;canvas=stage.querySelector('canvas');
      gate.classList.add('water-in-shot');
      mark('closeup');
    }
    const nowInLake=heldTime=Math.max(cut,FEED_START+time);
    if(f===previous)return {time:nowInLake,covered:true};
    previous=f;
    if(!through&&f>CLOSEUP_FRAMES){through=true;mark('lcd-push');}
    const {pan,quad,aspect,blend,transform}=glassFrame(track,f,w,h);
    video.style.objectPosition=(pan*100)+'% 50%';
    if(f>=74){
      // The glass itself is the tap target while the logo is small.
      const [x0,y0,x1,y1,x2,y2,x3,y3]=quad;
      const hit=gate.style;
      const x=(x0+x1+x2+x3)*.25,y=(y0+y1+y2+y3)*.25;
      const width=Math.max(48,Math.min(w,(x1+x2-x0-x3)*.5));
      const height=Math.max(48,Math.min(h,(y2+y3-y0-y1)*.5));
      hit.setProperty('--lcd-left',Math.max(0,Math.min(w-width,x-width/2))+'px');
      hit.setProperty('--lcd-top',Math.max(0,Math.min(h-height,y-height/2))+'px');
      hit.setProperty('--lcd-width',width+'px');
      hit.setProperty('--lcd-height',height+'px');
    }
    canvas.style.opacity=String(blend);
    if(blend>0){
      canvas.style.transform=transform;
      world.compose(aspect);
    }
    // Warm the first live letters once under opaque glass. No continuous
    // three-dimensional rendering competes with the four-second close-up.
    const warm=!warmed&&f>=83;
    if(warm)warmed=true;
    return {time:nowInLake,covered:blend===0&&!warm};
  }
  function hurry(){
    if(!active)return false;
    // WebKit can jump to a keyframe on a rate change and discard interframes
    // above 2x. Once the push starts, keep its motion and only skip the hold.
    if(!through && video.currentTime<CLOSEUP_FRAMES/FPS){
      try{video.playbackRate=2;}catch{ /* The normal push still reaches the lake. */ }
    }
    return true;
  }
  return {advance,resize,hurry,dispose};
}
