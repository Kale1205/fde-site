import { createSilverTitle } from './silver.js?v=12';
import { prepareCloseup } from './closeup.js?v=23';

const WAVE_TIME=1.70, PULL_TIME=2.55, PAGE_HOLD=.68, QUICK_BUILD=.58;
const motionQuery='(prefers-reduced-motion: reduce)';

function loadGSAP() {
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src=new URL('./vendor/gsap.min.js',import.meta.url).href;
    script.onload=()=>resolve(window.gsap);
    script.onerror=reject;
    document.head.append(script);
  });
}

export async function start(gate) {
  const stage=gate.querySelector('.water-stage'), word=gate.querySelector('.water-word');
  const enter=gate.querySelector('.water-enter'), skip=gate.querySelector('.water-skip');
  const title=createSilverTitle(), motion=matchMedia(motionQuery);
  const controller=new AbortController(), listeners={signal:controller.signal};
  const mark=name=>{
    performance.mark('water:'+name);
    if(name==='ready' || name==='still') document.dispatchEvent(new Event('water-frame-ready'));
  };
  let closeup=motion.matches?null:prepareCloseup(stage,mark);
  let world,script,sequence,frame=0, clock=0, previous=null, lastPaint=-1;
  let phase='loading', completeAt=null, flightStart=0, cross={x:0,y:0}, staticMode=false;
  let started=false, projectionTime=0, cameraPath, accelerated=null;
  let firstGlyphSeen=false, pullStarted=false, paneIsPage=false, crossed=false;
  let stillTimer=0, stillSince=null, stillLeft=5000;
  const state={drop:.57,roll:.61,pitch:-.56,yaw:.42,lamp:0,shaft:0,age:-5,wave:-1};
  function controls(visible) {
    gate.classList.remove('water-preroll');
    word.hidden=enter.hidden=!visible;
  }
  function releaseShot(){
    if(!closeup)return;
    closeup.dispose();
    closeup=null;
    world?.compose();
  }
  function finish() {
    if(phase==='product')return;
    phase='product'; mark('product');
    cancelAnimationFrame(frame);clearTimeout(stillTimer);controller.abort();sequence?.kill();
    releaseShot();gate.close();gate.remove();world?.dispose();
    document.documentElement.classList.remove('water-preparing','water-projecting');
    const theme=document.querySelector('meta[name=theme-color]');
    if(theme?.dataset.productColor)theme.content=theme.dataset.productColor;
    document.body.style.removeProperty('--water-page-transform');
    document.body.style.removeProperty('--water-page-width');
    const url=new URL(location.href);url.searchParams.delete('entrance');
    history.replaceState(history.state,'',url);
    const heading=document.getElementById('hero-title') || document.querySelector('main');
    if(heading){
      heading.tabIndex=-1;
      // Reduced-motion styles can keep inherited visibility hidden until the
      // next paint. Never reclaim focus if the visitor has already tabbed on.
      function focusProduct(attempts){
        if(document.activeElement!==document.body || !heading.isConnected)return;
        if(getComputedStyle(heading).visibility==='visible')heading.focus({preventScroll:true});
        else if(attempts>0)requestAnimationFrame(()=>focusProduct(attempts-1));
      }
      focusProduct(3);
    }
  }
  function openPassage() {
    phase='passing';
    cross=title.crossing(title.completion);
    flightStart=clock;
    controls(false);
    gate.focus({preventScroll:true});
    document.documentElement.classList.replace('water-preparing','water-projecting');
    mark('enter'); mark('wave'); mark('page-reveal');
  }
  function begin(event) {
    event?.preventDefault();
    if(phase==='passing' || phase==='assembling' || phase==='product')return;
    if(event?.currentTarget===enter || event?.currentTarget===skip || staticMode){ mark('enter'); finish();return; }
    if(phase==='holding'){releaseShot();openPassage();return;}
    if(phase!=='projecting')return;
    // A tap on the forming title gathers its remaining particles before the wave.
    if(!closeup?.hurry()){
      accelerated={start:Math.max(clock,sequence.labels.project), from:Math.max(0,projectionTime)};
    }
    phase='assembling'; controls(false); gate.focus({preventScroll:true});
    mark('early-tap');
  }
  enter.addEventListener('click',begin,listeners);word.addEventListener('click',begin,listeners);
  skip.addEventListener('click',begin,listeners);

  function scheduleStill() {
    clearTimeout(stillTimer);
    if(stillSince!==null)stillLeft-=performance.now()-stillSince;
    stillSince=null;
    if(!document.hidden){
      stillSince=performance.now();
      stillTimer=setTimeout(()=>begin(),Math.max(0,stillLeft));
    }
  }
  document.addEventListener('visibilitychange',()=>{if(staticMode)scheduleStill();},listeners);
  function calm() {
    if(phase==='product')return;
    if(phase==='passing' || phase==='assembling'){ finish();return; }
    releaseShot();
    staticMode=true;phase='still';cancelAnimationFrame(frame);sequence?.pause();
    projectionTime=title.completion;
    title.draw(projectionTime);world?.updateTitle();
    Object.assign(state,{drop:0,roll:0,pitch:0,yaw:0,lamp:.7,shaft:.79,age:14});
    if(world){
      world.render(13,state,0,cross);world.layoutControls();
    }else{
      stage.style.removeProperty('background');
      gate.classList.add('water-fallback');stage.replaceChildren(title.canvas);
      gate.removeAttribute('style');
    }
    controls(true);mark('still');scheduleStill();
  }
  function resize() {
    if(!world)return;
    closeup?.resize();
    world.resize();
    if(staticMode)world.render(13,state,0,cross);
    world.layoutControls();
  }
  function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(tick);}
  function tick(now) {
    if(staticMode || phase==='product' || document.hidden)return;
    const frameNow=Math.max(now, previous ?? performance.now());
    const delta=previous===null?0:(frameNow-previous)/1000;
    // Keep the drop visible even on a cold GPU after shader compilation.
    const next=clock+(clock<sequence.labels.cut?Math.min(delta,.12):delta);
    previous=frameNow;
    const shot=closeup?.advance(next,sequence.labels.cut,world);
    if(shot?.done){
      closeup=null;
      world.layoutControls();
    }
    clock=Math.max(clock,shot?.time??next);
    if(phase==='priming'&&clock>=sequence.labels.cut&&enter.hidden){
      gate.classList.add('water-preroll');enter.hidden=false;
    }
    sequence.time(clock,false);
    state.age=clock-sequence.labels.contact;
    projectionTime=clock-sequence.labels.project;
    if(accelerated && clock>=accelerated.start){
      const elapsed=clock-accelerated.start, fraction=Math.min(1,elapsed/QUICK_BUILD);
      projectionTime=accelerated.from+(title.completion-accelerated.from)*fraction+Math.max(0,elapsed-QUICK_BUILD);
    }
    const firstGlyph=!firstGlyphSeen && projectionTime>=title.firstOnset;
    const completed=completeAt===null && projectionTime>=title.completion;
    // After the wave the projection (including its reflection) is fully covered.
    if(!shot?.covered && !paneIsPage && projectionTime>=title.firstOnset && (firstGlyph || completed || clock-lastPaint>=1/30)){
      title.draw(projectionTime);world.updateTitle();lastPaint=clock;
    }
    if(firstGlyph){
      firstGlyphSeen=true; mark('first-glyph');
      if(phase==='priming'){phase='projecting';world.layoutControls();controls(true);}
    }
    if(completed){
      completeAt=clock;mark('last-glyph');
      if(phase==='projecting')phase='holding';
    }
    // The decoded image covers the whole lake before the camera reaches the LCD.
    if(shot?.covered){frame=requestAnimationFrame(tick);return;}
    if(phase==='holding' && clock-completeAt>=5)openPassage();
    if(phase==='assembling' && completeAt!==null && clock-completeAt>=.14)openPassage();

    let flight=0;
    if(phase==='passing'){
      const elapsed=clock-flightStart;
      state.wave=Math.min(1,elapsed/WAVE_TIME);
      if(state.wave===1 && !paneIsPage){paneIsPage=true;mark('pane-complete');}
      const sincePull=elapsed-WAVE_TIME-PAGE_HOLD;
      if(sincePull>=0 && !pullStarted){pullStarted=true;mark('pull');}
      flight=cameraPath(Math.max(0,Math.min(1,sincePull/PULL_TIME)));
    }
    const inside=world.render(clock,state,flight,cross);
    if(inside && !crossed){crossed=true;mark('crossing');}
    if(flight===1){finish();return;}
    frame=requestAnimationFrame(tick);
  }
  try {
    const [gsap,module]=await Promise.all([loadGSAP(),import('./world.js?v=23')]);
    script=gsap;
    world=await module.createWorld(stage,title);
  } catch {
    world?.dispose();world=null;calm();return;
  }
  if(phase==='product'){world.dispose();return;}
  stage.style.background='transparent';
  const canvas=stage.querySelector('canvas');
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    if(phase==='product'||!world)return;
    const lost=world;world=null;lost?.dispose();calm();
  },listeners);
  window.addEventListener('resize',resize,listeners);
  motion.addEventListener('change',()=>{if(motion.matches)calm();},listeners);
  document.addEventListener('visibilitychange',()=>{
    previous=null;
    if(document.hidden)cancelAnimationFrame(frame);
    else if(started && !staticMode)schedule();
  },listeners);
  if(motion.matches){calm();return;}
  cameraPath=script.parseEase('sine.inOut');
  sequence=script.timeline({paused:true})
    .addLabel('drop',.72)
    .to(state,{drop:0,roll:-.13,pitch:.09,yaw:-.085,duration:.88,ease:'power1.in'},'drop')
    .addLabel('contact','>')
    .addLabel('cut','contact+=.15')
    .call(()=>mark('contact'),null,'contact')
    .to(state,{roll:.096,pitch:-.175,yaw:.031,duration:.143,ease:'power1.out'},'contact')
    .to(state,{roll:-.038,pitch:.035,yaw:-.023,duration:.29,ease:'sine.inOut'},'>')
    .to(state,{roll:.015,pitch:-.014,yaw:.009,duration:.32,ease:'sine.inOut'},'>')
    .to(state,{roll:0,pitch:0,yaw:0,duration:.43,ease:'sine.inOut'},'>')
    .addLabel('ignite','contact+=1.08')
    .call(()=>mark('ignite'),null,'ignite')
    .to(state,{lamp:.54,duration:.065,ease:'power2.out'},'ignite')
    .to(state,{lamp:.015,duration:.095},'>')
    .to(state,{lamp:.92,duration:.055,ease:'power2.out'},'>+=.19')
    .to(state,{lamp:.025,duration:.105},'>')
    .to(state,{lamp:.40,duration:.07,ease:'power2.out'},'>+=.27')
    .to(state,{lamp:.06,duration:.09},'>')
    .to(state,{lamp:.96,duration:.35,ease:'sine.inOut'},'>+=.20')
    .to(state,{shaft:1,duration:.34,ease:'sine.out'},'>')
    .addLabel('project','>')
    .call(()=>mark('project'),null,'project');
  phase='priming';started=true;
  world.render(0,state,0,cross);mark('ready');schedule();
}
