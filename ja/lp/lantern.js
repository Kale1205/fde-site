// Registration in metres relative to the pin at the bottom of the grip.
// The Cycles camera track, hand and light share a clock. A stalled decoder
// cannot leave the arm reaching for a wall the viewer hasn't arrived at.
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=(t,a,b)=>{const x=clamp((t-a)/(b-a));return x*x*x*(10-15*x+6*x*x);};
const daysky=window.bkSkylight;
const imagePath=name=>/-(wide|tall)$/.test(name)
  ?daysky.plate(name):new URL('./assets/atrium/'+name+'.webp',import.meta.url).href;
const root=document.documentElement;
const TAU=2*Math.PI;
// The same integral of smoothstep as the Cycles entry camera. The pose is
// sampled by distance along the 6.75 m walk, so pausing or buffering cannot
// advance the hand ahead of the nine steps shown in the movie.
const entrySeconds=138/24;
function coast(ramp,t){
  const f=clamp(t/ramp);
  return ramp*f*f*f*(1-.5*f)+Math.max(0,t-ramp);
}
function distanceAt(seconds){
  const t=seconds-.218,duration=5.60-.218;
  const a=.64,b=.86;
  return clamp((coast(a,t)-coast(b,t-duration+b))/(duration-(a+b)*.5));
}
const side=room=>room==='portfolio'?'left':'right';
const pointer=matchMedia('(any-hover:hover)');

export function lantern(hall,{portrait,still,menu}){
  const q=selector=>hall.querySelector(selector);
  const rig=q('.bk-rig'),arm=q('.bk-traveller'),grip=q('.bk-grip');
  const shade=q('.bk-brass'),canvas=q('.bk-brass canvas'),ctx=canvas.getContext('2d');
  const washes=q('.bk-washes'),wings=q('.bk-wings'),links=[...wings.children];
  const visible=()=>root.dataset.bkRoom==='hall'&&!document.hidden&&!menu.open;
  const gate=()=>portrait.matches?'tall':'wide';
  const sky=()=>root.dataset.bkSky;
  const filename=(lane,period=sky())=>daysky.prefix(period)+lane+'-'+gate();
  const dataSaver=()=>!!navigator.connection?.saveData;
  const quiet=()=>still()||dataSaver()&&!take;
  let take=null,aim='',timer=0,serial=0,pending=null,bathed='';
  let frame=0,standby=0,prior=0,alive=false,texture=null,loaded='',requesting='';
  let anglesReady=false,settled=0;
  let W=0,H=0,M=0,portraiture=0,signTop=0,signLeft=0;
  let x=0,y=0,vx=0,vy=0,wrist=0,theta=0,speed=0,yaw=0,lastYaw=NaN;
  let reset=true,rest=0,flame=null;
  const lampScale=1.18;
  rig.style.setProperty('--bk-lamp-scale',String(lampScale));
  const wicks=new Set();
  const image=(src,low=false)=>{
    const pic=new Image();
    pic.decoding='async';pic.draggable=false;pic.alt='';
    if(low)pic.fetchPriority='low';
    pic.src=imagePath(src);
    return pic;
  };

  // Acquire only this aspect ratio, this time of day, and stills for pointing.
  // A tap-only device receives the same light in the opening of the chosen film.
  function warmBeam(lane){
    if(!lane||!visible()||dataSaver())return;
    const token=filename('beam-'+lane);
    if(washes.querySelector('[data-beam="'+lane+'"]'))return;
    const img=image(token,aim!==lane);
    img.dataset.beam=lane;
    img.onerror=()=>img.remove();
    washes.append(img);
  }
  function setPlates(){
    const key=filename('hall');
    if(key!==bathed){
      washes.replaceChildren();bathed=key;
    }
    if(pointer.matches&&!take&&!root.dataset.bkShot){
      warmBeam('left');warmBeam('right');
    }else if(aim&&!take)warmBeam(aim);
  }
  function point(lane){
    if(aim===lane)return;
    aim=lane;
    if(lane)hall.dataset.bkAim=lane;
    else delete hall.dataset.bkAim;
    for(const link of links)link.toggleAttribute('data-lit',side(link.dataset.room)===lane);
    if(!take&&lane){warmBeam(lane);loadProp();}
    rest=0;wake();
  }
  for(const link of links){
    const follow=()=>{if(visible()&&!take)point(side(link.dataset.room));};
    link.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'&&e.isPrimary)follow();});
    link.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)follow();});
    link.addEventListener('focus',()=>{if(link.matches(':focus-visible'))follow();});
    link.addEventListener('blur',()=>{if(!take)point('');});
  }
  const release=()=>{if(!take)point('');};
  for(const event of ['pointerleave','pointercancel'])wings.addEventListener(event,release);
  window.addEventListener('blur',release);
  pointer.addEventListener('change',()=>{if(visible()){setPlates();loadProp();}});

  // Both layers rotate around the suspension eye at local coordinate (0,0).
  function size(){
    if(!visible()||!hall.clientWidth||!hall.clientHeight)return;
    W=hall.clientWidth;H=hall.clientHeight;
    portraiture=1-ease(W/H,.43,1.53);
    M=H*mix(.94,.599,portraiture);
    M=Math.min(M,W*1.48);
    const sign=q('.bk-title').getBoundingClientRect();
    signTop=sign.top;signLeft=sign.left;
    arm.style.width=M+'px';
    reset=true;wake();
  }
  const observer=new ResizeObserver(size);
  observer.observe(hall);
  if(document.fonts)document.fonts.ready.then(size);
  // A tap can arrive before the hall has even finished loading. On narrow
  // connections use the full-resolution head-on wick for that first beat.
  // Unpack the other fifteen angles when the reader stops to look around.
  function laterAngles(){
    if(anglesReady||!(navigator.connection?.downlink<7))return false;
    if(!take&&!settled){
      settled=setTimeout(()=>{
        settled=0;
        if(!take&&visible()){anglesReady=true;loadProp();}
      },2800);
    }
    return true;
  }
  function loadProp(){
    if(!ctx||requesting)return;
    // At the doors and on an idle phone the glass is front-facing. Nine
    // full-detail poses suffice here. Load the other angles only for a turn.
    if(texture){
      if(quiet())return;
      if(loaded==='lantern'){lightWick(false);return;}
      if(take?.lane==='in'||laterAngles()||(!pointer.matches&&!take&&!aim)){
        lightWick(true);return;
      }
    }
    const mode=texture?'lantern':'lantern-rest';
    requesting=mode;
    const [rest,hand]=daysky.carry.splice(0,2);
    const lamp=rest||image(mode,mode==='lantern'&&!take);
    const palm=grip.firstElementChild||hand||image('left-hand');
    Promise.all([lamp.decode(),palm.decode()]).then(()=>{
      loaded=mode;requesting='';
      texture=lamp;lastYaw=NaN;
      if(mode==='lantern')yaw=3;
      if(!grip.firstElementChild)grip.append(palm);
      if(visible()){
        if(!W)size();
        wake();
        loadProp();
      }
    },()=>{requesting='';});
  }
  function lightWick(front){
    // Nine actual combustion poses inside the transparent glass, for each
    // of the sixteen views. Update only the area behind the wire guard.
    if(wicks.has(front))return;
    wicks.add(front);
    const sheet=image(front?'lantern-ember':'lantern-fire',true);
    sheet.decode().then(()=>{
      if(!front||!flame){flame={sheet,front};wake();}
    },()=>wicks.delete(front));
  }
  function flicker(t,fixed){
    if(!flame||fixed||flame.front!==(loaded==='lantern-rest'))return;
    const breeze=.28*Math.sin(3.17*t)+.218*Math.sin(5.84*t+1.66)
      +.121*Math.sin(8.33*t)+.108*Math.sin(12.72*t)+.056*Math.sin(17.59*t);
    const phase=4+4*clamp(breeze-2.43*theta-.078*speed,-1,1);
    const a=Math.floor(lastYaw),b=Math.floor(phase),u=lastYaw-a,v=phase-b;
    // A second overlaid pane would double the optical density of the
    // transparent glass. Replace these pixels, preserving premultiplied alpha.
    const w=56,h=100,left=132,top=180;
    ctx.clearRect(left,top,w,h);
    ctx.globalCompositeOperation='lighter';
    function blend(i,j,weight){
      if(weight<.0001)return;
      ctx.globalAlpha=weight;
      ctx.drawImage(flame.sheet,w*i,h*j,w,h,left,top,w,h);
    }
    blend(a,b,(1-u)*(1-v));blend(a+1,b,u*(1-v));
    blend(a,b+1,(1-u)*v);blend(a+1,b+1,u*v);
    ctx.globalAlpha=1;
  }
  function brass(angle){
    // Blend adjacent perspective passes in premultiplied space, including
    // the small transparent parts between the handle, glass and brass.
    const index=loaded==='lantern-rest'?0:clamp((angle+15)/3,0,15);
    if(Math.abs(index-lastYaw)<.038)return;
    lastYaw=index;
    const id=Math.floor(index),fraction=index-id;
    const w=canvas.width,h=canvas.height;
    const draw=(cell,weight)=>{
      if(weight<.0001)return;
      ctx.globalAlpha=weight;
      ctx.drawImage(texture,cell%4*w,Math.floor(cell/4)*h,w,h,0,0,w,h);
    };
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation='source-over';draw(id,1-fraction);
    if(fraction>0){ctx.globalCompositeOperation='lighter';draw(id+1,fraction);}
    ctx.globalAlpha=1;
  }
  function target(seconds,stationary){
    const lane=take?.lane,enter=lane==='in',turning=take&&!enter;
    // Six held frames at 24 fps let the light arrive before a touch-led turn.
    const delay=turning?.25:0;
    const t=take?Math.max(0,take.video.currentTime-delay):0;
    const u=enter?distanceAt(Math.min(t,entrySeconds)):clamp(t*24/81);
    const turn=turning?ease(u,.036,.742):0;
    const walk=turning?ease(u,.17,.849):0;
    const reach=turning?ease(u,.53,.915):0;
    const weight=enter?ease(t,.218,.89)*(1-ease(t,4.65,5.60)):Math.sin(Math.PI*walk)**2;
    const foot=TAU*(enter?4.5*u+.082:2.16*u+.04);
    const left=aim==='left',right=aim==='right';
    const portrait=portraiture;
    // Keep the pin safely inside the gate and the cuff extending off frame.
    let X=mix(.094,.209,portrait),Y=mix(.582,.614,portrait);
    let gripAngle=0,spin=3;
    if(!stationary&&(left||right)){
      X=left?mix(.134,.164,portrait):mix(.211,.344,portrait);
      Y=left?mix(.458,.36,portrait):mix(.44,.442,portrait);
      gripAngle=left?.054:.153;
      spin=left?-13.4:27.8;
    }
    // Turn the shoulders, take two steps, then bring the flame up to the print.
    X=mix(X,mix(.104,.178,portrait),turn)+reach*mix(.062,-.032,portrait);
    Y=mix(Y,.665,turn)-reach*mix(.174,.143,portrait);
    spin=mix(spin,4.0+reach*6.8,turn);
    gripAngle=mix(gripAngle,-.035+.161*reach,turn);
    if(!take||enter){
      const under=X*W+.084*lampScale*M>signLeft-6;
      const limit=(signTop-.258*lampScale*M-12)/H;
      if(under&&signTop>0)Y=Math.min(Y,Math.max(.44,limit));
    }
    // Carry the grip beside the jamb while the wall plaque is in shot.
    // Settle back on the left when the jamb has passed. Portrait crops
    // clear both signs without a lateral lift.
    const threshold=enter?1-ease(u,.072,.55):0;
    const aspect=W/H,clearPlaque=threshold*ease(aspect,1.24,1.63);
    X=mix(X,.19,clearPlaque);
    gripAngle-=clearPlaque*(.09+.16*ease(aspect,1.7,2.2));
    const waist=clamp(.592+.127*aspect,.75,.834);
    const carryScale=clamp((.986-waist)/.241,.75,.94);
    const carryY=Math.min(.983-carryScale*.258*lampScale*M/H,waist);
    Y=mix(Y,mix(carryY,.653,portrait),threshold);
    const breath=stationary?0:Math.sin(seconds*1.75);
    const step=Math.sin(foot-.35)*weight;
    // The elbow absorbs most of the vertical step. The brass has its own
    // gravity-driven swing below the grip, as it does in the two side takes.
    const lift=enter?.010*weight*Math.cos(2*foot-.17):.013*weight*Math.sin(foot*2-.41);
    return {
      scale:1-(1-carryScale)*(1-portrait)*threshold,
      x:clamp(X*W/M,.092,.41)+.014*step+.0017*breath,
      y:Y*H/M+lift+.003*breath,
      wrist:gripAngle+.035*step+.004*breath,
      yaw:spin+3.35*step+.3*breath
    };
  }
  function hold(now){
    frame=0;
    if(!alive||!visible()||!W||!texture)return;
    const fixed=quiet();
    const dt=prior?clamp((now-prior)*.001,0,.061):.016;
    prior=now;
    const seconds=now*.001,pose=target(seconds,fixed);
    if(reset||fixed){
      x=pose.x;y=pose.y;wrist=pose.wrist;yaw=pose.yaw;
      vx=vy=theta=speed=0;
      reset=false;
    }else{
      // Integrate in <= 1/120s steps. Horizontal movement of the pivot
      // drives the 15 cm pendulum; gravity returns its centre of mass.
      const n=Math.max(1,Math.ceil(dt*120)),h=dt/n;
      for(let j=0;j<n;j++){
        const ax=clamp(310*(pose.x-x)-33*vx,-6.4,6.4);
        const ay=clamp(300*(pose.y-y)-32*vy,-6.2,6.2);
        vx+=h*ax;vy+=h*ay;x+=h*vx;y+=h*vy;
        const force=(ax*Math.cos(theta)-(9.81-ay)*Math.sin(theta))/.15;
        speed+=h*(force-5.42*speed);
        theta=clamp(theta+h*speed,-.236,.236);
        wrist+=(pose.wrist-wrist)*h*11;
        yaw+=(pose.yaw-yaw)*h*10;
      }
    }
    brass(yaw);flicker(seconds,fixed);
    arm.style.transform='translate3d('+(x*M).toFixed(2)+'px,'+(y*M).toFixed(2)+'px,0) scale('+pose.scale.toFixed(4)+')';
    grip.style.setProperty('--bk-wrist',wrist.toFixed(4)+'rad');
    shade.style.setProperty('--bk-swing',theta.toFixed(4)+'rad');
    const shimmer=.873+.039*Math.sin(seconds*5.91)+.032*Math.sin(seconds*9.61)+.016*Math.sin(seconds*17.21);
    shade.style.setProperty('--bk-fire',fixed?'.87':shimmer.toFixed(3));
    if(!rig.hasAttribute('data-lit'))rig.dataset.lit='';
    if(fixed)return;
    if(take||Math.abs(speed)>.05||Math.abs(vx)+Math.abs(vy)>.041)rest=0;
    else rest+=dt;
    if(rest<.55)frame=requestAnimationFrame(hold);
    else standby=setTimeout(wake,37);
  }
  function wake(){
    if(!alive||frame||!texture)return;
    clearTimeout(standby);standby=0;
    frame=requestAnimationFrame(hold);
  }
  function freeze(){
    clearTimeout(settled);settled=0;
    alive=false;reset=true;
    clearTimeout(standby);cancelAnimationFrame(frame);standby=frame=prior=0;
  }

  function cancelSun(){
    clearTimeout(timer);serial++;
    if(pending){pending.remove();pending=null;}
  }
  function solar(){
    cancelSun();
    if(!visible())return;
    const now=daysky.read();
    if(!take&&now.period!==sky()&&!quiet()&&bathed){
      // Even if the mouse rests over a wing, follow the sun. Prepare the
      // matching walls before blending in and keep pointer feedback live.
      const token=serial;
      const next=pending=document.createElement('div');
      next.className='bk-washes';
      const base=image(filename('hall',now.period));
      base.style.opacity='1';
      next.append(base);
      if(aim||pointer.matches){
        for(const side of ['left','right']){
          const beam=image(filename('beam-'+side,now.period),true);
          beam.dataset.beam=side;next.append(beam);
        }
      }
      next.style.opacity='0';
      washes.after(next);
      const fresh=()=>token===serial&&!take&&visible();
      Promise.all([...next.children].map(img=>img.decode())).then(async()=>{
        if(!fresh())return;
        await next.animate([{opacity:0},{opacity:1}],
          {duration:1850,fill:'both',easing:'ease-in-out'}).finished;
        if(fresh()){
          daysky.apply(now);
          bathed=filename('hall');
          washes.replaceChildren(...next.querySelectorAll('[data-beam]'));
          setPlates();
          await new Promise(resolve=>setTimeout(resolve,100));
        }
      }).catch(()=>{}).finally(()=>{
        if(pending===next){pending=null;next.remove();}
      });
    }else if(!take){
      daysky.apply(now);setPlates();
    }
    timer=setTimeout(solar,30000);
  }
  function sync(){
    const previous=alive;
    if(!visible()){
      cancelSun();freeze();
      if(!take)point('');
      return;
    }
    alive=true;
    if(!previous)size();
    hall.toggleAttribute('data-bk-paused',quiet());
    loadProp();
    if(!take)solar();
    wake();
  }
  function shot(task){
    clearTimeout(settled);settled=0;
    take=task;
    if(take?.lane==='in')reset=true;
    cancelSun();
    point(!task||task.lane==='in'?'':task.lane);
    rest=0;
    sync();
  }
  portrait.addEventListener('change',()=>{if(visible()){size();sync();}});
  return {sync,shot,filename,point};
}
