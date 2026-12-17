import {beforeV8Text} from './v8_historical_fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {loadingPages,stripLoadingHead} from './page_loading_template.mjs';
import {withSiteChrome,stripSiteChromeAssets} from './site_chrome.mjs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('the single-character view embeds unchanged native JPEG pixels and no generated artwork',()=>{
 const svg=read('assets/bakedkale-character.svg'),bytes=Buffer.from(svg.match(/data:image\/jpeg;base64,([^"]+)/)[1],'base64');assert.deepEqual(bytes,readFileSync(new URL('../assets/instagram-bakedkale-profile-20261110.jpg',import.meta.url)));assert.equal(createHash('sha256').update(bytes).digest('hex'),'3b2ad8bff9a086767706118651a0c27758c624d0f454291bffffb640193d7ecf');assert(svg.includes('<clipPath'));assert(!svg.includes('<text'));
});
test('public fixed-row shells own one character header and complete stylesheet',()=>{
 for(const f of loadingPages){const html=read(f);if(f==='ja/index.html'||/<body\b[^>]*class="[^"]*\bbk-top\b/.test(html)){assert.doesNotMatch(html,/site-chrome\.css|data-brand-character/);continue;}assert.equal((html.match(/data-brand-character/g)||[]).length,1,f);assert.equal((html.match(/site-chrome\.css\?v=/g)||[]).length,1,f);assert.equal(withSiteChrome(f,html),html,f);assert.doesNotThrow(()=>stripSiteChromeAssets(stripLoadingHead(html)));}
 const css=read('site-chrome.css');assert(css.includes('position:fixed'));assert(css.includes('padding-top:var(--site-header-height)'));assert(css.includes('scroll-padding-top'));assert(css.includes('prefers-reduced-motion:reduce'));assert(css.includes('data-site-motion="still"'));
});
test('the header shares the existing footer preference and measures the true row height',()=>{
 const js=read('site-chrome.js');for(const token of ['motion-preferences.js','motionPreference.matches',"addEventListener('change'",'ResizeObserver','getBoundingClientRect().height'])assert(js.includes(token));assert(!js.includes('localStorage'));
});
test('owned metadata cannot hide unknown scripts or a changed character source',()=>{
 const html=read('ja/ims.html');assert.throws(()=>stripSiteChromeAssets(html.replace('site-chrome.js?v=','unexpected.js?v=')),/Unexpected script/);assert.throws(()=>withSiteChrome('ja/ims.html',html.replace('data-brand-character src="../assets/bakedkale-character-intact.png"','data-brand-character src="../assets/unknown.svg"')),/Unexpected brand/);
});
test('News cues and view navigation keep article controls without redundant read buttons',()=>{
 for(const p of ['', 'ja/','zh/']){const html=beforeV8Text(p+'news.html');assert(/id="news-updates-title">(?:Click ↓|点击 ↓)</.test(html));assert(!/class="(?:book-read|wire-read-more)"/.test(html));assert(/class="news-view-link" data-news-view-all/.test(html));assert(/class="news-view-link" data-news-back/.test(html));assert(html.includes('aria-haspopup="dialog"'));assert(html.includes('data-current-price-notice'));}
});

test('v14 shares one painted surface across the public catalog, help, forms and portfolio',()=>{
  const pages=[];
  for (const prefix of ['', 'ja/', 'zh/']) {
    for (const name of ['index','ims','ims-operations','license','contact','goals','customer','order','quiet-form']) {
      if (prefix==='ja/' && name==='index') continue; // Water entry redirects to ja/ims.html.
      pages.push(prefix+name+'.html');
    }
  }
  for (const name of ['index','examples','diagnosis','service']) pages.push('ja/lp/'+name+'.html');
  for (const name of ['mochitsuki','valentine']) {
    const html=read('ja/lp/cases/'+name+'/index.html');
    assert.match(html,/架空/);
    assert.match(html,/href="\.\.\/\.\.\/index\.html#studio"/);
    assert.doesNotMatch(html,/site-chrome\.css|id="spectrumGl"/, 'Campaigns have their own permitted artwork');
  }
  for (const file of pages) {
    const html=read(file), base='../'.repeat(file.split('/').length-1);
    assert.equal(html.split('id="spectrumGl"').length-1,1,file);
    for (const asset of ['na5-paint.css','na5-paint.js']) assert.equal(html.split('"'+base+asset+'?v=').length-1,1,file);
    if (html.includes('ims-extended')) assert.equal(html.split('"'+base+'ims-pages.css?v=').length-1,1,file);
    if (file.startsWith('ja/lp/') || /(?:index|ims-operations)\.html$/.test(file)) continue;
    assert.equal(html.split('href="ims.html" data-ims-destination').length-1,3,file);
    assert.equal(html.split('id="mobile-nav"').length-1,1,file);
    assert.equal(html.split('data-locale-link href=').length-1,2,file);
  }
});
