// Run against a local preview with BASE_URL and PLAYWRIGHT_MODULE.
// Checks the real movies. It never submits a form, hits an API or opens Instagram.
import {strict as assert} from 'node:assert';
import {createRequire} from 'node:module';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';

const require=createRequire(import.meta.url);
const {chromium,webkit,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const engine=process.env.BROWSER||'chromium';
assert(['chromium','webkit'].includes(engine));
const browser=await (engine==='webkit'?webkit:chromium).launch(
  engine==='chromium'&&process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}
);
const url=new URL('ja/lp/',process.env.BASE_URL||'http://127.0.0.1:4197/').href;
const dir=process.env.QA_OUTPUT||'/tmp/lp-atrium-qa';
mkdirSync(dir,{recursive:true});
const results=[];
try {
  for(const mobile of [false,true]){
    const viewport=mobile?{width:390,height:844}:{width:1440,height:900};
    const gate=mobile?'tall':'wide';
    const context=await browser.newContext({...(mobile?devices['iPhone 13']:{}),viewport,locale:'ja-JP',deviceScaleFactor:1,reducedMotion:'no-preference'});
    const page=await context.newPage();
    const faults=[],loads=[];
    await page.route('**/*',route=>{
      const request=route.request();
      if(!['GET','HEAD'].includes(request.method())||!request.url().startsWith(new URL(url).origin+'/')){
        faults.push([request.method(),new URL(request.url()).pathname]);return route.abort();
      }
      return route.continue();
    });
    page.on('pageerror',error=>faults.push(error.message));
    page.on('request',request=>{
      if(request.url().includes('/assets/atrium/'))loads.push(new URL(request.url()).pathname.split('/').at(-1));
    });
    page.on('response',response=>{if(response.status()>=400)faults.push([response.status(),response.url()]);});
    await page.addInitScript(()=>{
      window.screenings=[];
      document.addEventListener('playing',e=>{
        const film=e.target;
        if(!film.closest('.bk-film-plane'))return;
        const clip={name:new URL(film.currentSrc).pathname.split('/').at(-1),duration:film.duration,time:0,muted:film.muted,inline:film.playsInline};
        window.screenings.push(clip);
        film.addEventListener('timeupdate',()=>{clip.time=Math.max(clip.time,film.currentTime);});
      },true);
    });
    const tap=async selector=>{const a=page.locator(selector);await(mobile?a.tap():a.click());};
    const ready=async name=>{
      await page.waitForFunction(room=>document.documentElement.dataset.bkRoom===room&&!document.documentElement.dataset.bkShot&&!document.querySelector('.bk-handoff'),name,{timeout:12500});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
    };
    const shot=async name=>page.screenshot({path:join(dir,engine+'-'+gate+'-'+name+'.jpg'),quality:92});
    await page.goto(url,{waitUntil:'domcontentloaded'});
    await ready('hall');
    const period=await page.evaluate(()=>document.documentElement.dataset.bkSky);
    assert.ok(['day','night','dawn','amber'].includes(period));
    const name=lane=>(period==='day'?'':period+'-')+lane+'-'+gate+'.mp4';
    assert.deepEqual([...new Set(loads.filter(x=>x.endsWith('.mp4')))], [name('in')]);
    await page.locator('.bk-rig[data-lit]').waitFor();
    if(!mobile){
      for(const side of ['left','right']){
        await page.mouse.move(viewport.width*(side==='left'?.23:.76),viewport.height*.52);
        await page.waitForFunction(side=>{
          const light=document.querySelector('.bk-washes img[data-beam="'+side+'"]');
          return document.querySelector('#hall').dataset.bkAim===side&&light?.naturalWidth&&Number(getComputedStyle(light).opacity)>.95;
        },side);
        await shot('aim-'+side);
      }
      await page.mouse.move(0,0);
      await page.locator('.bk-hall [data-replay]').hover();
      await page.waitForTimeout(610);
    }
    assert.equal(await page.locator('.bk-wing:visible').count(),2);
    assert.equal(await page.locator('#plane .material-print').count(),0);
    await shot('hall');
    const history=await page.evaluate(()=>window.history.length);
    await tap('.bk-wing[data-room="portfolio"]');
    await ready('portfolio');
    assert.equal(await page.evaluate(()=>window.history.length),history+1);
    await page.locator('.bk-print').first().waitFor({state:'attached'});
    assert.equal(await page.locator('.bk-print:not([data-copy])').count(),8);
    assert.ok(!loads.includes(name('right')));
    await page.mouse.move(0,0);
    const measure=()=>page.locator('.bk-track').evaluateAll(rows=>rows.map(row=>row.children[1].getBoundingClientRect().x));
    const before=await measure();await page.waitForTimeout(740);const after=await measure();
    assert.ok(after[0]<before[0]&&after[1]>before[1],JSON.stringify({before,after}));
    await tap('[data-gallery-pause]');
    const frozen=await measure();await page.waitForTimeout(180);assert.deepEqual(await measure(),frozen);
    await shot('portfolio');
    await tap('[data-gallery-pause]');await tap('[data-gallery-mode]');
    await tap('.bk-print:not([data-copy])[data-index="1"]');
    await page.locator('#bk-viewer[open] img').waitFor();
    await page.keyboard.press('Escape');await page.goBack();await ready('hall');
    await tap('.bk-wing[data-room="studio"]');await ready('studio');
    assert.equal(await page.locator('.bk-project[data-study]').count(),0);
    assert.equal(await page.locator('.bk-seasonal').count(),2);
    assert.deepEqual(await page.locator('.bk-project').evaluateAll(cards=>cards.map(a=>a.getAttribute('href'))),
      ['./cases/mochitsuki/index.html','./cases/valentine/index.html']);
    assert.match(await page.locator('.bk-availability').innerText(),/準備中/);
    await shot('studio');
    await tap('[data-highlight="1"]');
    assert.match(await page.locator('.bk-highlight:visible').innerText(),/77,000/);
    await tap('[data-slide="1"]');
    assert.match(await page.locator('.bk-highlight:visible').innerText(),/7〜14日/);
    await page.keyboard.press('Escape');
    const screenings=await page.evaluate(()=>window.screenings);
    assert.deepEqual(screenings.map(v=>v.name),['in','left','right'].map(name));
    for(const v of screenings)assert.ok(v.time>v.duration-.41&&v.inline&&v.muted,JSON.stringify(v));
    // Skip, cancellation and history must land in a single destination.
    await tap('.bk-studio .bk-home');await ready('hall');
    await tap('[data-replay]');await tap('[data-skip]');await ready('hall');
    if(!mobile) {
      await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');
    } else await tap('.bk-wing[data-room="studio"]');
    await tap('[data-skip]');await ready('studio');
    await page.goBack();await ready('hall');
    await page.emulateMedia({reducedMotion:'reduce'});
    const earlier=loads.length;
    await page.reload({waitUntil:'domcontentloaded'});await ready('hall');
    await tap('.bk-wing[data-room="portfolio"]');await ready('portfolio');
    await page.locator('.bk-gallery[data-grid]').waitFor();
    await tap('.bk-gallery .bk-home');await tap('.bk-wing[data-room="studio"]');await ready('studio');
    assert.equal(loads.slice(earlier).filter(x=>x.endsWith('.mp4')).length,0);
    assert.deepEqual(faults,[]);
    results.push({engine,gate,period,viewport,before,after,screenings,loads:[...new Set(loads)],faults});
    await context.close();
    console.log('PASS',engine,gate,'entrance, both branches, artwork, profile, skip, history, reduced motion');
  }
} finally {
  await browser.close();
  writeFileSync(join(dir,'atrium-'+engine+'.json'),JSON.stringify(results,null,2));
}
