import {loadMedia} from './media-runtime.js';
import {createPortfolio} from './portfolio.js';
import {lantern} from './lantern.js';

const root=document.documentElement;
const library=document.getElementById('bk-library');
const q=selector=>library.querySelector(selector);
const introTitle=document.title;
const menu=q('#bk-menu'), film=q('.bk-film-plane'), skip=q('[data-skip]'), replay=q('[data-replay]');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const portrait=matchMedia('(max-aspect-ratio: 11/10)');
const portfolio=createPortfolio(q('#portfolio'),reduce);
const room=()=>root.dataset.bkRoom;
const toRoom=()=>{
  const id=location.hash.slice(1);
  if(id==='works'||id==='archive')return 'legacy';
  return id==='portfolio'||id==='studio'?id:'hall';
};
const tones={hall:'#110e0b',portfolio:'#f1ebde',studio:'#fcfaf6'};
const titles={portfolio:'写真と映像',studio:'LP制作のご案内'};
const still=()=>reduce.matches||window.BakedKaleDisplay?.motionPaused||root.dataset.pageLoadingMotion==='still';
const hall=q('#hall');
const lamp=lantern(hall,{portrait,still,menu});
const hasModifier=e=>e.ctrlKey||e.metaKey||e.shiftKey||e.altKey;
let activeTake=null, manifest=null, lastFrame=null, currentFade=null;
let mounted=false, headerFocus=null, saveScroll=0;

const story=q('#bk-story');
const panels=[...story.querySelectorAll('.bk-highlight')];
const segments=story.querySelectorAll('.bk-progress span');
let highlight=0, firstContact=null;
function showStory(index){
  highlight=(index+panels.length)%panels.length;
  panels.forEach((item,i)=>{
    item.hidden=i!==highlight;
    segments[i].toggleAttribute('data-current',i===highlight);
  });
  if(!story.open)story.showModal();
  panels[highlight].querySelector('.bk-highlight-copy').scrollTop=0;
}
story.addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();showStory(highlight+(e.key==='ArrowLeft'?-1:1));
  }
});
story.addEventListener('pointerdown',e=>{
  if(e.isPrimary&&!e.target.closest('button,a'))firstContact={id:e.pointerId,x:e.clientX,y:e.clientY};
});
story.addEventListener('pointerup',e=>{
  if(firstContact?.id!==e.pointerId)return;
  const x=e.clientX-firstContact.x,y=e.clientY-firstContact.y;firstContact=null;
  if(Math.abs(x)>Math.max(42,Math.abs(y)*1.4))showStory(highlight+(x<0?1:-1));
});
story.addEventListener('pointercancel',()=>{firstContact=null;});
story.addEventListener('click',e=>{
  if(e.target!==story)return;
  const box=story.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)story.close();
});
function tint(){
  const meta=document.querySelector('meta[name="theme-color"]');
  const legacy=root.dataset.lpTheme==='light'?'#e8ede2':'#073e2c';
  if(meta)meta.content=tones[room()]||legacy;
}
function prepare(destination,proofs=false){
  if(destination!=='portfolio')return;
  manifest??=loadMedia();
  manifest.then(data=>portfolio.install(data,proofs));
}
function enterLegacy(){
  const template=document.querySelector('#bk-paint');
  if(template){document.head.append(document.importNode(template.content,true));template.remove();}
  document.dispatchEvent(new Event('bk:legacy'));
}
function changeRoom(next,{push=false,focus=false}={}){
  if(menu.open)menu.close();
  if(story.open)story.close();
  const previous=room();
  if(previous==='studio'&&next!=='studio')saveScroll=window.scrollY;
  if(push&&next!==previous) history.pushState(null,'','#'+next);
  if(next==='hall'&&previous!=='hall')window.bkSkylight.apply(window.bkSkylight.read());
  root.dataset.bkRoom=next;
  document.title=titles[next]?titles[next]+' | Baked Kale':introTitle;
  if(next==='legacy')enterLegacy();
  else prepare(next);
  portfolio.activate(next==='portfolio');
  lamp.sync();
  tint();
  if(!mounted||previous!==next) {
    if(mounted&&next!=='legacy')window.scrollTo(0,!push&&next==='studio'?saveScroll:0);
    if(focus&&next!=='legacy')q('#'+next+' h1').focus({preventScroll:true});
  }
  mounted=true;
}
function staticHall(focus=false) {
  delete root.dataset.bkShot;
  q('.bk-still').removeAttribute('data-inside');
  q('.bk-wings').inert=false;
  q('.bk-address').textContent='';
  lamp.shot(null);
  if(focus&&room()==='hall')q('.bk-wing').focus({preventScroll:true});
}
function clearVideo(video){
  video.pause();video.removeAttribute('src');video.load();video.remove();
}
function cancelFade(){
  currentFade?.cancel();currentFade=null;
  if(lastFrame){clearVideo(lastFrame);lastFrame=null;}
  hall.classList.remove('bk-handoff');
  hall.inert=false;
}
// Preserve the actual last frame over the next room while its UI comes into focus.
function handoff(video,destination){
  if(!video.hasAttribute('data-ready')||still()||document.hidden){
    clearVideo(video);return;
  }
  cancelFade();
  video.pause();lastFrame=video;
  const intoHall=destination==='hall';
  if(!intoHall){
    // Keep the last projected artwork, sleeve, flame and vignette together.
    // Do not move the movie in the DOM: iOS would discard the decoded image.
    hall.inert=true;
    hall.classList.add('bk-handoff');
  }
  const fade=(intoHall?video:hall).animate([{opacity:1},{opacity:0}],
    {duration:intoHall?200:545,easing:'ease-in-out',fill:'both'});
  currentFade=fade;
  fade.finished.then(()=>{if(fade===currentFade)cancelFade();},()=>{});
}
function stopTake(){
  const task=activeTake;
  if(!task)return;
  activeTake=null;
  clearTimeout(task.timeout);task.abort.abort();
  clearVideo(task.video);
}
function finish(task,blend=true) {
  if(!task||task!==activeTake)return;
  activeTake=null;task.abort.abort();clearTimeout(task.timeout);
  const focus=document.activeElement===skip||task.keyboard;
  if(blend)handoff(task.video,task.destination);
  else clearVideo(task.video);
  staticHall(task.destination==='hall'&&focus);
  if(task.destination!=='hall')changeRoom(task.destination,{push:true,focus:true});
}
function watchTime(task) {
  if(task.cueing)return;
  clearTimeout(task.timeout);
  if(document.hidden||menu.open||activeTake!==task)return;
  // A suspended or unsupported video can never prevent navigation.
  task.timeout=setTimeout(()=>finish(task),task.video.currentTime>0?1600:2350);
}
function play(task) {
  if(task!==activeTake||document.hidden||menu.open)return;
  watchTime(task);
  try{
    task.video.play()?.catch(()=>{if(!menu.open&&!document.hidden)finish(task,false);});
  }catch{finish(task,false);}
}
// Hold the first frame on slow transfers, with the lantern still alive.
// canplaythrough sometimes arrives before even the first second has loaded.
// Leave fast loads alone and keep the hold bounded even if progress stops.
function prime(task,shown){
  const {video,abort:{signal}}=task;
  const rate=navigator.connection?.downlink;
  const elapsed=performance.now()-task.start;
  const goal=Number.isFinite(rate)?Math.min(.71,(5.25-rate)*.21):(elapsed>540 ? .45 : 0);
  const enough=()=>video.buffered.length&&video.buffered.end(0)>=goal*video.duration;
  if(activeTake!==task||elapsed<130||goal<=0||enough())return;
  try{video.playbackRate=0;}catch{return;}
  if(video.playbackRate!==0)return;
  clearTimeout(task.timeout);
  task.cueing=true;
  const release=()=>{
    if(!task.cueing||activeTake!==task)return;
    task.cueing=false;
    clearTimeout(limit);
    video.playbackRate=1;
    if(video.readyState>=video.HAVE_CURRENT_DATA)shown();
    if(video.paused)play(task);
    else watchTime(task);
  };
  const check=()=>{if(task.cueing&&enough())release();};
  const limit=setTimeout(release,3350);
  video.addEventListener('progress',check,{signal});
  video.addEventListener('canplaythrough',check,{once:true,signal});
  signal.addEventListener('abort',()=>clearTimeout(limit),{once:true});
}
// Read the selected works only after the turn has a safe lead. Otherwise
// eight originals plus the next clip compete with each other on a cold visit.
function stageRoom(task){
  const {video,destination,abort:{signal}}=task;
  if(destination!=='portfolio')return;
  manifest??=loadMedia();
  const prepareWhenReady=()=>{
    if(activeTake!==task||!video.buffered.length||!video.duration)return;
    const fraction=video.buffered.end(0)/video.duration;
    if(fraction<.86&&video.currentTime<1.46)return;
    const proofs=navigator.connection?.downlink<7||performance.now()-task.start>670;
    prepare(destination,proofs);
    for(const name of events)video.removeEventListener(name,prepareWhenReady);
  };
  const events=['progress','timeupdate','canplaythrough'];
  for(const name of events)video.addEventListener(name,prepareWhenReady,{signal});
}
function runTake(destination,keyboard=false,explicit=false){
  if(activeTake||room()!=='hall')return;
  cancelFade();
  const entry=destination==='hall';
  if(still()||navigator.connection?.saveData&&!explicit){
    staticHall(keyboard);
    if(!entry)changeRoom(destination,{push:true,focus:true});
    return;
  }
  const lane=entry?'in':destination==='portfolio'?'left':'right';
  const video=document.createElement('video');
  video.muted=true;video.defaultMuted=true;video.playsInline=true;video.setAttribute('playsinline','');
  video.preload='auto';video.setAttribute('aria-hidden','true');video.disablePictureInPicture=true;
  const task=activeTake={video,lane,destination,keyboard,abort:new AbortController(),timeout:0,start:performance.now(),cueing:false};
  const {signal}=task.abort;
  root.dataset.bkShot=lane;
  if(!entry)stageRoom(task);
  lamp.shot(task);
  q('.bk-wings').inert=true;
  q('.bk-address').textContent=entry?'入口を通っています':titles[destination]+'へ移動中';
  skip.setAttribute('aria-label',entry?'入館シーンをスキップ':'移動シーンをスキップ');
  if(keyboard)skip.focus({preventScroll:true});
  const shown=()=>{
    if(task.cueing||activeTake!==task)return;
    video.dataset.ready='';
    // Warm the actual background underneath the movie. A separate Image
    // would transfer the same poster twice on a no-store personal preview.
    if(entry)q('.bk-still').setAttribute('data-inside','');
  };
  video.addEventListener('loadedmetadata',()=>prime(task,shown),{once:true,signal});
  video.addEventListener('progress',()=>{
    if(!video.readyState&&performance.now()-task.start<1700)watchTime(task);
  },{signal});
  video.addEventListener('playing',shown,{once:true,signal});
  video.addEventListener('timeupdate',()=>{
    watchTime(task);
    if(video.currentTime>0&&video.duration-video.currentTime<.07)finish(task);
  },{signal});
  video.addEventListener('ended',()=>finish(task),{signal});
  video.addEventListener('error',()=>finish(task,false),{signal});
  video.src='./assets/atrium/'+lamp.filename(lane)+'.mp4';
  film.append(video);
  play(task);
}
function reconcilePlayback(){
  const task=activeTake;
  portfolio.freeze(menu.open);
  lamp.sync();
  if(!task)return;
  if(menu.open||document.hidden){clearTimeout(task.timeout);task.video.pause();}
  else if(still())finish(task,false);
  else play(task);
}
function restoreLocation(){
  const target=toRoom();
  if(target===room()&&mounted)return;
  stopTake();cancelFade();staticHall();changeRoom(target,{focus:true});
}
function refreshPreference(){
  replay.hidden=still();tint();lamp.sync();
  if(still()&&activeTake)finish(activeTake,false);
}
library.addEventListener('click',event=>{
  const button=event.target.closest('button,a');
  if(!button||event.defaultPrevented)return;
  if(button.matches('[data-dismiss]')){button.closest('dialog')?.close();return;}
  if(button.matches('[data-open-menu]')){
    headerFocus=button;
    menu.showModal();reconcilePlayback();return;
  }
  if(button===skip){finish(activeTake,false);return;}
  if(button===replay){runTake('hall',event.detail===0,true);return;}
  if(button.matches('[data-highlight]')&&!hasModifier(event)&&event.button===0){
    event.preventDefault();showStory(Number(button.dataset.highlight));return;
  }
  if(button.matches('[data-slide]')){
    showStory(highlight+Number(button.dataset.slide));return;
  }
  if(button.matches('[data-feed]')){
    q('.bk-feed').dataset.layout=button.dataset.feed;
    for(const tab of library.querySelectorAll('[data-feed]'))tab.setAttribute('aria-pressed',String(tab===button));
    return;
  }
  if(!button.matches('a')||hasModifier(event)||event.button!==0)return;
  if(menu.open)menu.close();
  if(story.open)story.close();
  const next=button.dataset.room;
  if(!next)return;
  event.preventDefault();
  if(room()==='hall'&&activeTake?.destination==='hall')finish(activeTake,false);
  if(activeTake||room()===next)return;
  if(room()==='hall') {
    runTake(next,event.detail===0);return;
  }
  changeRoom(next,{push:true,focus:true});
  if(!still())q('#'+next).animate([{opacity:.58},{opacity:1}],{duration:290,easing:'ease-out'});
});
menu.addEventListener('close',()=>{
  reconcilePlayback();
  if(headerFocus?.getClientRects().length&&document.activeElement===document.body)headerFocus.focus({preventScroll:true});
  headerFocus=null;
});
menu.addEventListener('click',event=>{
  if(event.target!==menu)return;
  const box=menu.getBoundingClientRect();
  if(event.clientX<box.left||event.clientX>box.right)menu.close();
});
document.addEventListener('keydown',event=>{
  if(room()!=='hall'||menu.open||hasModifier(event))return;
  if(event.key==='Escape'&&activeTake){event.preventDefault();finish(activeTake,false);return;}
  if(!activeTake&&['ArrowLeft','ArrowRight'].includes(event.key)){
    event.preventDefault();
    lamp.point(event.key==='ArrowLeft'?'left':'right');
    q(event.key==='ArrowLeft'?'.bk-wing[data-room="portfolio"]':'.bk-wing[data-room="studio"]').focus();
  }
});
window.addEventListener('popstate',restoreLocation,true);
window.addEventListener('hashchange',restoreLocation,true);
document.addEventListener('visibilitychange',reconcilePlayback);
document.addEventListener('lp:motionchange',refreshPreference);
reduce.addEventListener('change',refreshPreference);
portrait.addEventListener('change',()=>{if(activeTake)finish(activeTake,false);});
window.addEventListener('pageshow',event=>{tint();if(event.persisted){restoreLocation();reconcilePlayback();}});
window.addEventListener('pagehide',()=>{
  stopTake();cancelFade();staticHall();portfolio.freeze(true);lamp.sync();
  q('#bk-viewer video')?.pause();
});
changeRoom(room());
refreshPreference();
root.dataset.bkReady='';
if(root.dataset.bkShot==='in')runTake('hall');
