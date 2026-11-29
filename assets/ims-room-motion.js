/* Original, device-local light particles. No network or synthetic input events. */
(() => {
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const ease=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10)};
  const layers=[];
  let animation=0,playing=false,seconds=0,previous=null;
  function makeField(root, count, seed){
    const node=root.ownerDocument.createElement('canvas');
    node.className='ims-particle-field';node.setAttribute('aria-hidden','true');node.dataset.visible='false';
    root.append(node);
    const c=node.getContext('2d',{alpha:true});
    if(!c)return;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const points=Array.from({length:count},(_,i)=>{
      const plane=i%3,x=random(),y=random(),a=random()*Math.PI*2;
      const speed=(.018+random()*.024)*(1+plane*.37);
      return {x,y,dx:Math.cos(a)*speed,dy:Math.sin(a)*speed*.72,w:.8+random()*1.3,phase:random()*12,plane,a:.24+random()*.5};
    });
    layers.push({node,c,points,root,isReceive:()=>root.dataset.scene==='0',ready:false});
  }
  function drawField(layer){
    const {node,c,points,isReceive}=layer;
    const enabled=playing&&isReceive()&&!reduced.matches;
    if(node.dataset.visible!==String(enabled))node.dataset.visible=String(enabled);
    if(!enabled)return;
    const w=node.clientWidth,h=node.clientHeight;
    if(!w||!h)return;
    if(node.width!==w||node.height!==h){node.width=w;node.height=h;}
    c.clearRect(0,0,w,h);
    const factor=Math.min(1,w/620)*.94+.14;
    for(const p of points){
      const wrap=n=>((n%1)+1)%1;
      const x=wrap(p.x+p.dx*seconds+.012*Math.sin(p.phase+seconds*.64));
      const y=wrap(p.y+p.dy*seconds+.016*Math.sin(p.phase+seconds*.43));
      const border=Math.min(x,y,1-x,1-y);
      const a=clamp(p.a*1.19)*(.58+.42*Math.sin(seconds*p.w+p.phase)**2)*ease(border/.075);
      const r=(1.12+p.plane*.93)*factor, px=x*w,py=y*h;
      c.globalAlpha=a*.40;
      const haze=c.createRadialGradient(px,py,0,px,py,r*4);
      haze.addColorStop(0,'#dfff92');haze.addColorStop(.38,'#82ed86');haze.addColorStop(1,'#75f59200');
      c.fillStyle=haze;c.beginPath();c.arc(px,py,r*4,0,Math.PI*2);c.fill();
      c.globalAlpha=a;
      c.fillStyle=p.plane===2?'#e2ffb3':p.plane===1?'#a9f2a0':'#78c998';
      c.beginPath();c.arc(px,py,r,0,Math.PI*2);c.fill();
    }
    c.globalAlpha=1;
  }
  function tick(now){
    animation=0;
    if(previous!==null)seconds+=Math.min(50,now-previous)/1000;
    previous=now;
    for(const field of layers)drawField(field);
    if(playing&&!reduced.matches&&layers.some(f=>f.isReceive()))animation=requestAnimationFrame(tick);
    else previous=null;
  }
  function wake(){if(!animation){previous=null;animation=requestAnimationFrame(tick);}}
  function sync(active){playing=active;wake();}
  reduced.addEventListener('change',()=>sync(playing));
  window.IMSRoomMotion={reduced,makeField,sync,wake};
})();
