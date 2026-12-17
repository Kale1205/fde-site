// Run against `npm run dev`, with Playwright installed locally or PLAYWRIGHT_MODULE set.
// CHROMIUM_EXECUTABLE can select a system Chromium; otherwise use Playwright's browser.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE_URL||'http://127.0.0.1:4197/';
const out=process.env.QA_OUTPUT||'/tmp/lp-detail-controls-qa';mkdirSync(out,{recursive:true});
const browser=await chromium.launch(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{});
const results=[],errors=[];
const pass=(name,details)=>{results.push({name,details});console.log('PASS',name);};
async function legacyMediaIsStill(){
 // Historical campaign media cannot repopulate the public Archive.
 const poster=readFileSync(new URL('../ja/lp/assets/bakedkale-character.png',import.meta.url));
 const videoPath='assets/cases/01/'+'a'.repeat(64)+'.mp4';
 const posterPath='assets/cases/01/'+createHash('sha256').update(poster).digest('hex')+'.png';
 const manifest={version:1,cases:{'01':{title:'旧動画を持つ制作例',description:'保存済みの表紙を検証',alt:'変換前の表紙',video:videoPath,poster:posterPath}}};
 const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();
 page.on('pageerror',error=>errors.push(error.message));
 let clipRequests=0,posterRequests=0;
 try{
  await page.route('**/ja/lp/media-manifest.json',route=>route.fulfill({json:manifest}));
  await page.route('**/ja/lp/'+videoPath,route=>{clipRequests++;return route.abort();});
  await page.route('**/ja/lp/'+posterPath,route=>{posterRequests++;return route.fulfill({contentType:'image/png',body:poster});});
  await page.goto(base+'ja/lp/#archive');
  await page.locator('.archive-empty').waitFor();
  assert.equal(await page.locator('#plane .material-print,#archive video,#inspect video').count(),0);
  assert.equal(await page.locator('#inspect a[href]').count(),0);
  await page.locator('.view-switch a[href="#works"]').click();
  await page.locator('#works .lp-feature').first().waitFor();
  assert.equal(await page.locator('#works .lp-feature').count(),2);
  assert.equal(await page.getByText('旧動画を持つ制作例').count(),0);
  assert.equal(clipRequests+posterRequests,0);
  pass('historical CMS video and cover are absent even with an empty Archive',{clipRequests,posterRequests});
 }finally{await context.close();}
}
async function liveArchiveOnlyClip(){
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),page=await context.newPage();
 page.on('pageerror',error=>errors.push(error.message));
 try{
  const {archive}=JSON.parse(readFileSync(new URL('../ja/lp/media-manifest.json',import.meta.url)));
  const clip=archive?.['07'];
  assert.equal(clip?.caseId,null);
  assert.equal(clip.video,'assets/archive/07/03e1310cb9276d9a0b4ba1008f5574022ee568b37ffc80a32330e78b31a9fe14.mp4');
  await page.goto(base+'ja/lp/#archive');
  await page.waitForFunction(()=>document.querySelector('#plane .material-print')&&!document.documentElement.classList.contains('fde-loading'));
  assert.equal(await page.locator('.field-tools [data-lp-motion]').isVisible(),true);
  const button=page.locator('.material-access [data-slot="07"]');
  assert.equal(await button.count(),1);
  await button.focus();assert.equal(await button.evaluate(el=>document.activeElement===el),true);
  await page.keyboard.press('Enter');
  await page.locator('#inspect').waitFor({state:'visible'});
  assert.equal(await page.locator('#inspect-title').textContent(),clip.title);
  assert.equal(await page.locator('#inspect a[href]').count(),0);
  assert.equal(await page.locator('#inspect [data-lp-motion]').isVisible(),true);
  await page.waitForFunction(()=>document.querySelector('#inspect video')?.currentTime>.1);
  const video=page.locator('#inspect video');
  assert.deepEqual(await video.evaluate(v=>[v.videoWidth,v.videoHeight,v.muted,v.playsInline,v.loop,v.controls]),[720,1280,true,true,true,false]);
  assert.ok((await video.getAttribute('src')).endsWith('/'+clip.video));
  await page.locator('#inspect [data-lp-motion]').click();
  await video.waitFor({state:'detached'});
  assert.ok((await page.locator('#inspect .archive-only-photo img').getAttribute('src')).endsWith('/'+clip.poster));
  // Native close() may restore focus before the asynchronous close event.
  // Wait for the app's close listener before moving focus to another item.
  await page.locator('#inspect').evaluate(dialog=>dialog.addEventListener('close',()=>{
   dialog.dataset.qaCloseHandled='true';
  },{once:true}));
  await page.locator('.close-inspect').click();
  await page.waitForFunction(()=>{
   const inspector=document.querySelector('#inspect');
   return inspector.dataset.qaCloseHandled==='true'&&!inspector.open&&document.activeElement===document.querySelector('.material-access [data-slot="07"]');
  });
  for(const slot of ['13','18','19']){
   const photo=page.locator('.material-access [data-slot="'+slot+'"]');
   await photo.focus();await page.keyboard.press('Enter');
   await page.locator('#inspect[open]').waitFor();
   assert.equal(await page.locator('#inspect-title').textContent(),archive[slot].title);
   assert.ok((await page.locator('#inspect .archive-only-photo img').getAttribute('src')).endsWith('/'+archive[slot].photo));
   assert.equal(await page.locator('#inspect [data-lp-motion]').isVisible(),false);
   assert.equal(await page.locator('#inspect a[href],#inspect video').count(),0);
   await page.keyboard.press('Escape');
   await page.waitForFunction(id=>document.activeElement?.dataset.slot===id,slot);
  }
  // Force a keyboard selection into the gap between native focus restore
  // and the queued close event. Waiting for close first would hide the race.
  await page.locator('.material-access [data-slot="18"]').press('Enter');
  await page.locator('#inspect[open]').waitFor();
  const selected=await page.locator('#inspect').evaluate(async dialog=>{
   const closed=new Promise(resolve=>dialog.addEventListener('close',resolve,{once:true}));
   dialog.close();
   document.querySelector('.material-access [data-slot="19"]').focus();
   await closed;
   return document.activeElement?.dataset.slot;
  });
  assert.equal(selected,'19','a stale close event must not undo the new selection');
  await page.keyboard.press('Enter');
  await page.locator('#inspect[open]').waitFor();
  assert.equal(await page.locator('#inspect-title').textContent(),archive['19'].title);
  assert.ok((await page.locator('#inspect .archive-only-photo img').getAttribute('src')).endsWith('/'+archive['19'].photo));
  await page.keyboard.press('Escape');
  await page.locator('#inspect').waitFor({state:'hidden'});
  pass('rapid keyboard selection stays on the next photo after a queued close event');
  pass('published Archive clip plays inline and all three photos remain independent of Stories');
 }finally{await context.close();}
}
try{
 const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();
 page.on('pageerror',error=>errors.push(error.message));
 const source=JSON.parse(readFileSync(new URL('../ja/lp/media-manifest.json',import.meta.url)));
 const archive=Object.fromEntries(Object.entries(source.archive).filter(([,record])=>record.photo&&!record.video));
 await page.route('**/ja/lp/media-manifest.json',route=>route.fulfill({json:{version:1,cases:{},archive}}));
 for(let index=1;index<=10;index++){
  const response=await page.request.get(base+'ja/lp/cases/'+String(index).padStart(2,'0')+'.html');
  assert.equal(response.status(),404);
 }
 pass('all ten retired campaign routes return 404');
 await page.goto(base+'ja/lp/#archive');
 await page.waitForFunction(()=>document.querySelector('#plane .material-print')&&!document.documentElement.classList.contains('fde-loading'));
 assert.equal(await page.locator('.material-access button').count(),3);
 assert.equal(await page.locator('html').getAttribute('data-lp-theme'),'dark');
 await page.locator('button.theme').press('Enter');
 assert.equal(await page.locator('html').getAttribute('data-lp-theme'),'light');
 await page.keyboard.press('Enter');
 assert.equal(await page.locator('html').getAttribute('data-lp-theme'),'dark');
 assert.equal(await page.locator('.field-tools [data-lp-motion]').isVisible(),false);
 const trigger=page.locator('.material-access [data-slot="13"]');await trigger.focus();await trigger.click();
 assert.ok(await page.locator('#inspect').isVisible());
 assert.equal(await page.locator('#inspect [data-lp-motion]').isVisible(),false);
 await page.locator('#inspect [data-lp-theme]').click();
 assert.equal(await page.locator('html').getAttribute('data-lp-theme'),'light');
 await page.locator('.close-inspect').click();
 assert.equal(await trigger.evaluate(element=>document.activeElement===element),true);
 await trigger.click();
 await page.keyboard.press('Escape');
 assert.ok(!await page.locator('#inspect').isVisible());
 assert.ok(await trigger.evaluate(element=>document.activeElement===element));
 pass('static native preview has no pause button; Close and Escape restore focus');

 await page.locator('.view-switch a[href="#works"]').click();
 await page.waitForFunction(()=>!document.querySelector('.gather-layer'));
 await page.locator('button.theme').press('Enter');
 assert.equal(await page.locator('html').getAttribute('data-lp-theme'),'dark');
 await page.goBack();await page.waitForSelector('#archive:visible');
 assert.equal(await page.locator('html').getAttribute('data-lp-theme'),'dark');
 await page.goForward();await page.waitForSelector('#works:visible');
 assert.equal(await page.locator('html').getAttribute('data-lp-theme'),'dark');
 assert.equal(await page.locator('#works .lp-feature').count(),2);
 pass('Back/Forward retain shared theme across Archive and Stories');
 await page.locator('.view-switch a[href="#archive"]').click();
 await page.waitForFunction(()=>!document.querySelector('.gather-layer'));
 await trigger.focus();await page.keyboard.press('Enter');
 await page.locator('#inspect[open]').waitFor();
 await page.locator('#inspect .inspect-sheet').evaluate(node=>Promise.all(node.getAnimations().map(a=>a.finished)));
 for(const width of [320,390,850,1440]){
  await page.setViewportSize({width,height:900});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  const controls=await page.locator('#inspect .lp-display-button:visible,#inspect .close-inspect:visible').evaluateAll(buttons=>buttons.map(button=>{const r=button.getBoundingClientRect();return {width:r.width,height:r.height,x:r.x,right:r.right};}));
  assert.equal(controls.length,2);assert.ok(controls.every(r=>r.width>=44&&r.height>=44&&r.x>=0&&r.right<=width),JSON.stringify({width,controls}));
  if([390,1440].includes(width))await page.screenshot({path:join(out,'detail-'+width+'.png'),fullPage:true});
 }
 pass('320–1440px controls have 44px targets without horizontal overflow');
 await legacyMediaIsStill();
 await liveArchiveOnlyClip();
 assert.deepEqual(errors,[]);
 writeFileSync(join(out,'results.json'),JSON.stringify({results,errors},null,2));
 console.log(results.length+' LP detail checks passed');
}finally{await browser.close();}
