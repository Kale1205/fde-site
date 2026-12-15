import {readdirSync,readFileSync,existsSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url);
const get=p=>readFileSync(new URL(p,root),'utf8');
const exists=p=>existsSync(new URL(p,root));
const groups=[['','en'],['ja/','ja'],['zh/','zh-CN']];
const site='https://kale1205.github.io/fde-site/';
const profiles=['https://www.instagram.com/bakedkale/','https://www.instagram.com/kale1999_/','https://www.linkedin.com/in/okumoto-kakeru-326a49429/'];
for(const [prefix,locale] of groups){
 test(locale+' canonical entrance links to the localized product and one unchanged LP',()=>{
  const source=get(prefix+'index.html');
  assert.ok(source.includes(`<html lang="${locale}">`));
  assert.ok(source.includes(`rel="canonical" href="${site+prefix}"`));
  assert.ok(source.includes('href="./ims.html"'));
  assert.match(source,/href="(?:\.\/|\.\.\/)?(?:ja\/)?lp\/"/);
  if (locale === 'ja') {
    assert.ok(source.includes("location.replace('./ims.html?entrance=water')"));
    const product = get('ja/ims.html');
    assert.ok(product.includes("import('../water/entrance.js?v=21')"));
    assert.ok(product.includes("preload('entrance.js?v=21')"));
    assert.ok(product.includes("import('../water/dv01-asset.js?v=21')"));
    assert.ok(get('water/entrance.js').includes("import('./world.js?v=21')"));
    for (const part of ['dv01','finder']) {
      assert.ok(get('water/world.js').includes("from './"+part+".js?v=21'"));
    }
    for (const asset of ['dv01.glb.gz','dv01.glb','ims-v20.webp']) assert.ok(exists('water/'+asset));
    assert.match(product, /class="water-enter"[^>]*>skip<\/button>/);
  } else {
    assert.match(source,/<video class="top-demo-video" controls playsinline preload="none"[^>]*src="(?:\.\.\/)?assets\/ims-v1-operation-en\.mp4"/);
    assert.doesNotMatch(source,/<iframe|top-preview-mode|ims-operations\.html|interactive (?:demo|preview)|交互(?:演示|预览)|<video[^>]*\b(?:hidden|autoplay)\b/i);
  }
  assert.doesNotMatch(source,/http-equiv="refresh"|id="plans"|<form\b|stripe\.com|ims-hand-motion/);
  const product=get(prefix+'ims.html');
  assert.ok(product.includes(`rel="canonical" href="${site+prefix}ims.html"`));
  assert.ok(product.includes('id="plans"'));
  const frame=get(prefix+'ims-operations.html');
  assert.ok(frame.includes(`lang="${locale}"`));
  assert.match(frame,/content="noindex,follow"/);
  const version=locale==='ja'?'ja':'en';
  assert.ok(frame.includes('src="'+(prefix?'../':'')+'assets/ims-v1-operation-'+version+'.mp4"'));
  assert.ok(frame.includes('href="goals.html#layered-desk"'));
  assert.doesNotMatch(frame,/<form\b|stripe\.com|<iframe|<input|<button|data-room-|ims-room(?:-motion)?\.js|autoplay/);
 });
 test(locale+' News endpoints and links stay retired and the three SNS links end About content',()=>{
  assert.equal(exists(prefix+'news.html'),false);
  assert.equal(exists(prefix+'demo.html'),false);
  for(const name of readdirSync(new URL(prefix,root)).filter(p=>p.endsWith('.html'))){
   const source=get(prefix+name);
   assert.doesNotMatch(source,/<a\b[^>]*\bhref=["'](?:[^"'>]*\/)?news\.html(?:[?#][^"'>]*)?["']/i,prefix+name);
  }
  const source=get(prefix+'goals.html');
  const m=source.match(/<section\b[^>]*class="about-social\b[^>]*>[\s\S]*?<\/section>\s*<\/main>/);
  assert.ok(m,'SNS cards must be the last section of About');
  const rows=Array.from(m[0].matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*target="_blank"[^>]*rel="noopener noreferrer"/g),x=>x[1]);
  assert.deepEqual(rows,profiles);
 });
}
test('retired News is absent from both sitemap and public data; mock operations stay local',()=>{
 const content=JSON.parse(get('content/site-content.json'));
 assert.deepEqual(content.news,[]);
 assert.equal(content.latestStrip.enabled,false);
 assert.doesNotMatch(get('sitemap.xml'),/\/news\.html[<"']/);
 const code=['assets/ims-room.js','assets/ims-room-motion.js','bakedkale-top-v7.css'].map(get).join('\n');
 assert.doesNotMatch(code,/ims-hand-motion|phoneAction|\b(?:fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage)\b/);
 assert.match(get('bakedkale-top-v7.css'),/\.top-demo-video/);
 assert.doesNotMatch(get('bakedkale-top-v7.js'),/film-app|ims-playback|interactive preview/);
});
