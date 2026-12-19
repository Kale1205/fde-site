import {archiveWorks} from './archive-works.js';
// One moving instance of each print plus its wrap-around neighbour.
// A track owns its pointer only once it has positively detected a drag.
const mod = (n,size) => ((n % size) + size) % size;
const order = ['04','13','07','18','06','19','21','10'];
// Tie thumbnails to the exact photo files. Any later replacement in the
// archive automatically uses its original without requesting a stale print.
const proofKeys = new Set([
  '6de25020d69e5e0c', 'b8199293280195f8', '64d7cd72555849e3', 'ff45b69420aa9377',
  '9187e0f65b282277', '1de3f465b01a7e8c', '066da3768cd3344a', 'f1176a9db7583272'
]);
const ranks = slot => order.includes(slot) ? order.indexOf(slot) : 100 + Number(slot);
const label = item => (item.title || item.alt || '作品').replace(/（動画）$/, '');
const playingMark = '<svg class="bk-ico bk-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l13 8-13 8z"/></svg>';
const number = i => String(i).padStart(2,'0');

export function createPortfolio(panel, reduced) {
  const q = selector => panel.querySelector(selector);
  const wall = q('.bk-tracks'), total = q('[data-print-total]');
  const mode = q('[data-gallery-mode]'), pause = q('[data-gallery-pause]');
  const viewer = q('#bk-viewer'), frame = q('.bk-frame'), name = q('#bk-image-title');
  const preference = () => reduced.matches || !!window.BakedKaleDisplay?.motionPaused;
  // Pausing the wall must not silently disable the next trip through the atrium.
  let wallPaused=false;
  let active=false, grid=false, items=[], rows=[], previous=0, raf=0, selected=0;
  let dismissFocus=null, activeTouch=null, frozen=false, viewerTouch;
  let resizeObserver;
  const isPaused = () => wallPaused || preference() || document.hidden || viewer.open || frozen || !active || grid;

  function finishVideo() {
    const video=frame.querySelector('video');
    if(video){video.pause();video.removeAttribute('src');video.load();}
    frame.replaceChildren();
  }
  function display(index, play=null) {
    selected=mod(index,items.length);
    const item=items[selected];
    finishVideo();
    const useMovie=!!item.video && (play ?? !item.photo);
    const asset=document.createElement(useMovie?'video':'img');
    if (useMovie) {
      asset.controls=true;asset.playsInline=true;asset.muted=true;
      asset.poster=item.poster;asset.setAttribute('aria-label',item.alt);
      asset.preload='metadata';asset.src=item.video;
    } else {
      asset.draggable=false;asset.src=item.photo||item.poster;asset.alt=item.alt;
    }
    asset.addEventListener('error',()=>{
      if(!frame.contains(asset))return;
      if(useMovie&&item.poster)display(selected,false);
      else frame.textContent='作品を表示できません。';
    },{once:true});
    frame.append(asset);
    if(useMovie&&(!preference()||play===true))asset.play().catch(()=>{});
    q('.bk-shot-count').textContent=number(selected+1)+' / '+number(items.length);
    const title=document.createElement('strong');
    title.textContent=label(item);name.replaceChildren(title);
    if(item.video&&item.photo){
      const change=document.createElement('button');change.type='button';
      change.className='bk-change';change.textContent=useMovie?'写真を見る':'映像を再生';
      change.onclick=()=>{display(selected,!useMovie);q('.bk-change')?.focus({preventScroll:true});};
      name.append(change);
    }
  }
  function openPrint(index, target){
    dismissFocus=target;viewer.showModal();sync();display(index);
  }
  viewer.addEventListener('close',()=>{
    finishVideo();sync();
    if (active && dismissFocus?.isConnected) dismissFocus.focus({preventScroll:true});
    dismissFocus=null;
  });
  viewer.addEventListener('keydown',e=>{
    if(e.target.tagName==='VIDEO')return;
    if(['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault();display(selected+(e.key==='ArrowLeft'?-1:1));
    }
  });
  for(const btn of viewer.querySelectorAll('[data-step]')){
    btn.onclick=()=>display(selected+Number(btn.dataset.step));
  }
  frame.addEventListener('pointerdown',e=>{
    if(e.isPrimary&&e.target.tagName!=='VIDEO')viewerTouch={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  frame.addEventListener('pointerup',e=>{
    if(viewerTouch?.id!==e.pointerId)return;
    const dx=e.clientX-viewerTouch.x,dy=e.clientY-viewerTouch.y;viewerTouch=null;
    if(Math.abs(dx)>Math.max(Math.abs(dy)*1.5,40))display(selected+(dx<0?1:-1));
  });
  frame.addEventListener('pointercancel',()=>{viewerTouch=null;});

  // Proofs are only used while walking on a constrained connection. Let
  // the mounted print stay in place until its original is fully decoded.
  function refine(img){
    if(!active||!img.complete||!img.dataset.master)return;
    const original=new Image();
    original.decoding='async';original.draggable=false;original.alt='';
    original.fetchPriority='low';original.src=img.dataset.master;
    delete img.dataset.master;
    original.decode().then(()=>img.replaceWith(original)).catch(()=>{
      img.dataset.master=original.getAttribute('src');
    });
  }
  function print(item,index,duplicate) {
    const btn=document.createElement('button');
    btn.className='bk-print';btn.type='button';btn.dataset.index=String(index);btn.setAttribute('aria-haspopup','dialog');
    btn.setAttribute('aria-label',label(item)+(item.video?'　映像あり':'')+'を開く');
    if(duplicate){btn.tabIndex=-1;btn.setAttribute('aria-hidden','true');btn.dataset.copy='';}
    const mount=document.createElement('span');mount.className='bk-mount';
    const img=new Image();img.decoding='async';img.draggable=false;img.alt='';
    const master=item.photo||item.poster;
    if(item.proof){
      img.dataset.master=master;
      img.addEventListener('load',()=>refine(img),{once:true});
    }
    img.onerror=()=>{
      if(img.dataset.master){delete img.dataset.master;img.src=master;}
      else img.alt=label(item);
    };
    img.src=item.proof||master;
    mount.append(img);
    if(item.video)mount.insertAdjacentHTML('beforeend',playingMark);
    const name=document.createElement('span');name.className='bk-print-name';name.textContent=label(item);
    btn.append(mount,name);
    btn.style.setProperty('--scale',[.97,.89,1,.94,.91,1,.92,.99][index%8]);
    btn.style.setProperty('--tilt',[.85,-.95,-.28,1.3,-.6,.52,-1.25,1.24][index%8]+'deg');
    return btn;
  }

  function render(row){
    if(grid||!row.width)return;
    const count=row.nodes.length;
    for(let i=0;i<count;i++){
      const print=row.nodes[i];
      const left=(mod(i+.5+row.offset+1,count)-1)*row.unit;
      const visible=left>=-row.unit*.62 && left<row.width+row.unit*.62;
      print.style.visibility=visible?'':'hidden';
      if(!visible)continue;
      const pos=left/row.width-.5;
      const angle=reduced.matches?0:-pos*12+Math.sin((row.offset+i*.25)*Math.PI*2)*1.4*row.direction;
      const depth=reduced.matches?0:6-16*pos*pos;
      print.style.transform=`translate3d(calc(${left.toFixed(2)}px - 50%), -50%, ${depth.toFixed(2)}px) rotateY(${angle.toFixed(2)}deg)`;
    }
    // Keep one accessible copy per work. When the visible instance wraps,
    // hand its place in the tab order to the copy nearest the centre.
    for(const pair of row.groups){
      let best=pair[0],distance=Infinity;
      for(const i of pair){
        const x=(mod(i+.5+row.offset+1,count)-1)*row.unit;
        const score=Math.abs(x-row.width/2);
        if(score<distance){distance=score;best=i;}
      }
      for(const i of pair){
        const btn=row.nodes[i],on=i===best;
        if((btn.tabIndex===0)!==on){
          btn.tabIndex=on?0:-1;
          if(on)btn.removeAttribute('aria-hidden');else btn.setAttribute('aria-hidden','true');
        }
      }
    }
  }
  function size(){
    if(!active||grid)return;
    for(const row of rows){
      row.width=row.el.clientWidth;
      row.unit=parseFloat(getComputedStyle(row.el,'::before').width)||row.width/4;
      render(row);
    }
  }
  function advance(now){
    raf=0;
    if(isPaused())return;
    const delta=previous?Math.min(40,Math.max(0,now-previous)):0;
    previous=now;
    for(const row of rows) {
      if(row.hover||row.focus||activeTouch?.row===row||!row.width)continue;
      const rate= Math.max(11,Math.min(23,row.width*.014));
      const auto=rate*row.direction*.001*(row.direction>0?.91:1);
      row.offset=mod(row.offset+(auto+row.velocity)*delta/row.unit,row.nodes.length);
      row.velocity*=Math.exp(-delta/215);
      if(Math.abs(row.velocity)<.001)row.velocity=0;
      render(row);
    }
    raf=requestAnimationFrame(advance);
  }
  function sync(){
    cancelAnimationFrame(raf);raf=previous=0;
    const stopped=wallPaused||preference();
    pause.disabled=reduced.matches;pause.setAttribute('aria-pressed',String(stopped));
    pause.title=reduced.matches?'端末の設定で静止表示中':stopped?'展示の動きを再開':'展示の動きを一時停止';
    pause.setAttribute('aria-label',pause.title);
    if(active&&!grid)size();
    if(!isPaused()&&rows.length)raf=requestAnimationFrame(advance);
  }
  function release(e){
    if(!activeTouch||e&&activeTouch.id!==e.pointerId)return;
    const {row,drag,id,v}=activeTouch;
    activeTouch=null;delete row.el.dataset.dragging;
    if(drag) {
      row.noClickUntil=performance.now()+360;
      row.velocity=(!isPaused()&&e?.type==='pointerup')?v:0;
    }
    if(row.el.hasPointerCapture(id))row.el.releasePointerCapture(id);
  }
  function hover(row,on){
    if(!!row.hover===on)return;
    row.hover=on;row.el.toggleAttribute('data-pointing',on);
  }
  function track(indices,direction){
    const el=document.createElement('div');
    el.className='bk-track';el.setAttribute('role','group');
    el.setAttribute('aria-label',direction<0?'上段の作品':'下段の作品');
    const row={el,nodes:[],groups:indices.map(()=>[]),unit:1,width:0,direction,velocity:0,noClickUntil:0,offset:direction<0?-.16:.14};
    // Ensure that the whole window plus a soft edge exists even when
    // the collection is temporarily smaller during a CMS update.
    const repeat=Math.max(2,Math.ceil(7/indices.length));
    for(let n=0;n<repeat;n++){
      indices.forEach((index,i)=>{
        const btn=print(items[index],index,n!==0);
        row.groups[i].push(row.nodes.length);row.nodes.push(btn);el.append(btn);
      });
    }
    el.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&!e.relatedTarget?.closest?.('.bk-print'))hover(row,false);});
    el.addEventListener('focusin',e=>{
      if(grid||!e.target.matches(':focus-visible'))return;
      row.focus=true;
      const i=row.nodes.indexOf(e.target);if(i<0)return;
      const x=(mod(i+.5+row.offset+1,row.nodes.length)-1)*row.unit;
      if(x<row.unit*.36||x>row.width-row.unit*.36){row.offset+=(row.width*.5-x)/row.unit;render(row);}
    });
    el.addEventListener('focusout',()=>{row.focus=false;});
    el.addEventListener('keydown',e=>{
      if(grid||!row.width||e.metaKey||e.altKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
      const i=row.nodes.indexOf(e.target);if(i<0)return;
      e.preventDefault();
      // Shift by exactly one print. Wrap onto a visible copy before focusing it.
      const step=e.key==='ArrowLeft'?-1:1;
      row.offset=mod(row.offset-step,row.nodes.length);row.velocity=0;
      render(row);
      row.nodes[mod(i+step,row.nodes.length)].focus({preventScroll:true});
    });
    el.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||activeTouch)return;
      row.noClickUntil=0;
      if(grid)return;
      row.velocity=0;
      activeTouch={id:e.pointerId,row,x:e.clientX,prev:e.clientX,y:e.clientY,time:e.timeStamp,v:0,drag:false};
    });
    el.addEventListener('pointermove',e=>{
      // A moving print can cross a stationary cursor without a gesture.
      // Only hold a row when the visitor physically points at a photograph.
      if(!grid&&!activeTouch&&e.pointerType==='mouse'&&(e.movementX||e.movementY)){
        hover(row,!!e.target.closest('.bk-print'));
      }
      const g=activeTouch;
      if(g?.id!==e.pointerId||g.row!==row)return;
      const x=e.clientX,travel=x-g.x;
      if(!g.drag){
        if(Math.abs(e.clientY-g.y)>Math.abs(travel)+6){release(e);return;}
        if(Math.abs(travel)<6)return;
        g.drag=true;el.setPointerCapture(e.pointerId);el.dataset.dragging='';hover(row,false);
      }
      const dx=x-g.prev;
      row.offset=mod(row.offset+dx/row.unit,row.nodes.length);
      g.v=.45*g.v+.55*Math.max(-1.15,Math.min(1.15,dx/Math.max(9,e.timeStamp-g.time)));
      g.time=e.timeStamp;g.prev=x;
      render(row);
    });
    el.addEventListener('lostpointercapture',e=>{if(e.target===el)release(e);});
    el.addEventListener('click',e=>{
      const target=e.target.closest('.bk-print');
      if(!target||e.detail&&row.noClickUntil>performance.now())return;
      openPrint(Number(target.dataset.index),target);
    });
    return row;
  }
  function changeGrid(on) {
    release();grid=on;
    panel.toggleAttribute('data-grid',on);
    mode.setAttribute('aria-pressed',String(on));
    mode.title=on?'左右に流れる展示に戻る':'一覧で見る';mode.setAttribute('aria-label',mode.title);
    for(const row of rows){
      hover(row,false);row.focus=false;row.velocity=0;row.noClickUntil=0;
      for(const node of row.nodes){
        node.hidden=on&&node.hasAttribute('data-copy');
        if(on){
          node.style.visibility='';node.removeAttribute('aria-hidden');node.tabIndex=node.hidden?-1:0;
        }
      }
    }
    sync();
  }
  function install(manifest,proofs=false) {
    if(items.length)return;
    items=Object.entries(archiveWorks(manifest))
      .sort(([a],[b])=>ranks(a)-ranks(b))
      .map(([,entry])=>{
        if(!proofs)return entry;
        const file=(entry.photo||entry.poster).split('/').pop();
        if(!proofKeys.has(file.slice(0,16)))return entry;
        const proof=new URL('./assets/atrium/print-'+file.slice(0,16)+'.webp',import.meta.url).href;
        return {...entry,proof};
      });
    wall.setAttribute('aria-busy','false');
    if(!items.length){
      wall.innerHTML='<p class="bk-loading">写真を読み込めませんでした。<br><a href="#hall" data-room="hall">美術館入口に戻る</a></p>';
      mode.disabled=pause.disabled=true;return;
    }
    total.textContent=items.length+'点';
    const ids=items.map((_,i)=>i),mid=Math.ceil(ids.length/2);
    rows=[track(ids.slice(0,mid),-1)];
    if(mid<ids.length)rows.push(track(ids.slice(mid),1));
    wall.replaceChildren(...rows.map(r=>r.el));
    resizeObserver=new ResizeObserver(size);
    rows.forEach(row=>resizeObserver.observe(row.el));
    changeGrid(grid||reduced.matches||items.length<4);
  }
  mode.addEventListener('click',()=>changeGrid(!grid));
  pause.addEventListener('click',()=>{
    if(reduced.matches)return;
    if(preference()){
      wallPaused=false;
      window.BakedKaleDisplay?.setPaused(false);
    }else wallPaused=!wallPaused;
    if(wallPaused)for(const row of rows)row.velocity=0;
    sync();
  });
  for(const event of ['pointerup','pointercancel'])window.addEventListener(event,release,true);
  window.addEventListener('blur',()=>release());
  document.addEventListener('lp:motionchange',sync);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){release();frame.querySelector('video')?.pause();}
    sync();
  });
  reduced.addEventListener('change',()=>{if(active&&reduced.matches)changeGrid(true);else sync();});
  return {
    install,
    activate(next){
      active=next;
      if(active)wall.querySelectorAll('img[data-master]').forEach(refine);
      if(!active){
        release();if(viewer.open)viewer.close();
        for(const row of rows){hover(row,false);row.focus=false;row.velocity=0;row.noClickUntil=0;}
      }
      sync();
    },
    freeze(next){frozen=next;sync();}
  };
}
