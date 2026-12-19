import {readdirSync,readFileSync,existsSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {glassFrame} from '../water/closeup.js';
import {wide,tall} from '../water/glass-track.js?v=23';
const root=new URL('../',import.meta.url);
const get=p=>readFileSync(new URL(p,root),'utf8');
const exists=p=>existsSync(new URL(p,root));
const groups=[['','en',[]],['ja/','ja',['./lp/','./lp/#portfolio','./lp/#studio']],['zh/','zh-CN',[]]];
const site='https://kale1205.github.io/fde-site/';
const profiles=['https://www.instagram.com/bakedkale/','https://www.instagram.com/kale1999_/','https://www.linkedin.com/in/okumoto-kakeru-326a49429/'];
for(const [prefix,locale,expectedLpLinks] of groups){
 test(locale+' canonical entrance has the expected product and LP links',()=>{
  const source=get(prefix+'index.html');
  assert.ok(source.includes(`<html lang="${locale}">`));
  assert.ok(source.includes(`rel="canonical" href="${site+prefix}"`));
  assert.ok(source.includes('href="./ims.html"'));
  const lpLinks=Array.from(source.matchAll(/<a\b[^>]*\bhref=["']((?:[^"']*\/)?lp(?:[/?#][^"']*)?)["']/gi),m=>m[1]);
  assert.deepEqual([...new Set(lpLinks)].sort(),expectedLpLinks);
  if (locale !== 'ja') assert.doesNotMatch(source,/landing pages?|广告|落地页|data-lp-destination/i);
  if (locale === 'ja') {
    // The primary links work without scripting. Cinematic routes are opt-in.
    assert.doesNotMatch(source, /<noscript\b|location\s*(?:[.](?:href|assign|replace)\b|=)|data-water-entry|noindex/i);
    const main = source.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
    assert.ok(main);
    const links = cls => Array.from(main.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*class="([^"]+)"[^>]*>/g))
      .filter(m=>m[2].split(' ').includes(cls)).map(m=>m[1]);
    assert.deepEqual(links('k-panel-link'),['./ims.html','./lp/#studio']);
    assert.deepEqual(links('k-watch'),['./ims.html?entrance=water','./lp/']);
    assert.doesNotMatch(get('ja/entrance.js'), /location\s*(?:[.](?:href|assign|replace)\b|=)|window\.open\(/);
    assert.doesNotMatch(source, /<video\b|<iframe\b|<canvas\b|water\/(?:entrance|world)\.js|\.mp4\b/i);
    const product = get('ja/ims.html');
    assert.ok(product.includes("import('../water/entrance.js?v=23')"));
    assert.ok(product.includes("preload('entrance.js?v=23')"));
    assert.ok(product.includes("import('../water/dv01-asset.js?v=21')"));
    assert.ok(get('water/entrance.js').includes("import('./world.js?v=23')"));
    assert.ok(product.includes("preload('closeup.js?v=23')"));
    assert.ok(get('water/entrance.js').includes("from './closeup.js?v=23'"));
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

test('the tracked LCD takes over the viewport without a jump, also after rotation',()=>{
  for(const [w,h] of [[320,568],[390,715],[390,844],[430,932],[768,1024],[1024,768],[1440,900],[1920,1080],[844,390]]){
    for(const track of [wide,tall]){
      let last=0;
      for(let f=74;f<=148;f++){
        const {quad,transform,blend,aspect}=glassFrame(track,f,w,h);
        const m=transform.slice('matrix3d('.length,-1).split(',').map(Number);
        assert.equal(m.length,16);
        assert.ok(m.every(Number.isFinite) && aspect>0 && Number.isFinite(aspect));
        assert.ok(last<=blend && blend<=1);
        last=blend;
        for(const [i,[x,y]] of [[0,0],[w,0],[w,h],[0,h]].entries()){
          const scale=m[3]*x+m[7]*y+m[15];
          assert.ok(scale>0);
          assert.ok(Math.abs((m[0]*x+m[4]*y+m[12])/scale-quad[i*2])<1e-5);
          assert.ok(Math.abs((m[1]*x+m[5]*y+m[13])/scale-quad[i*2+1])<1e-5);
        }
        if(f===148){
          assert.deepEqual(quad,[0,0,w,0,w,h,0,h]);
          assert.equal(blend,1);
          assert.ok(Math.abs(aspect-w/h)<1e-8);
        }
      }
    }
  }
});

test('both inline edits use the same 96 close-up and 52 push-in frames at 24 fps',()=>{
  for(const orientation of ['wide','tall']){
    const media=readFileSync(new URL('water/dv01-through-'+orientation+'.mp4',root));
    const meta=media.indexOf('moov'),data=media.indexOf('mdat');
    assert.ok(meta>0 && data>meta,'metadata must precede playback');
    const header=media.subarray(meta,data);
    assert.ok(header.includes('avc1') && !header.includes('soun'));
    const size=header.indexOf('stsz'),clock=header.indexOf('mdhd');
    assert.ok(size>0 && clock>0);
    assert.equal(header.readUInt32BE(size+12),96+52);
    assert.equal(header.readUInt32BE(clock+20)*24,header.readUInt32BE(clock+16)*148);
  }
});
