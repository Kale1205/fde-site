import {beforeV8Text,beforeV8Module} from './v8_historical_fixture.mjs';
import {withStandaloneDemoRetired as retired} from "./standalone_demo_retirement_test_helpers.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {modulo,MAX_BOOKS,MAX_TOP_NEWS,partitionNews,INSTAGRAM_ACCOUNTS,newsImagePath,validInstagramFeed,shuffled} from '../news-books.js';
const {renderQuietNews}=await beforeV8Module('scripts/build_quiet_news.mjs');
import {NEWS_UI,localNews,renderNewsPage} from '../news-renderer.js';
import {withoutW05CmsBridge} from './w05_book_news_test_helpers.mjs';
import {normalizeAssetBuildKeys as normalize} from './asset_build_test_helpers.mjs';
const {execApprovedNamingBaseline}=await beforeV8Module('scripts/approved_product_naming.mjs');
const root=new URL('../',import.meta.url),read=file=>/(?:^|\/)news\.html$/.test(file)?beforeV8Text(file):readFileSync(new URL(file,root),'utf8');
const cms=JSON.parse(beforeV8Text('content/site-content.json'));
const baseline=file=>execApprovedNamingBaseline('git',['show',`79c017fe45c6316c402f28db5560c152597963d7:${file}`],{cwd:root,encoding:'utf8'});
const entities={'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'"};
const decode=s=>s.replace(/&(?:amp|lt|gt|quot|#39);/g,x=>entities[x]);
for(const [prefix,locale] of [['','en'],['ja/','ja'],['zh/','zh-CN']]){
 test(`${locale}: approved bookshelf is deterministic and full articles survive without JS`,()=>{
  const html=read(prefix+'news.html');assert.equal(renderQuietNews(html),html);assert.equal(normalize(renderQuietNews(baseline(prefix+'news.html'))),normalize(html));
  const data=JSON.parse(html.match(/id="book-news-data">([\s\S]*?)<\/script>/)[1]);
  assert.equal(data.items.length,cms.news.length);
  for(const item of cms.news){const seed=data.items.find(x=>x.id===item.id);assert.equal(seed.body,item.body[locale]);assert.equal(seed.title,item.title[locale]);assert.equal(seed.date,item.date);
   const fallback=html.match(new RegExp(`<article data-static-news-id="${item.id}">([\\s\\S]*?)</article>`))[1];assert(fallback.includes(item.title[locale]));for(const p of item.body[locale].split(/\n\n+/))assert(decode(fallback).includes(p.replaceAll('\n','<br>')));
  }
  assert.equal((html.match(/class="news-book"/g)||[]).length,3);assert.equal((html.match(/class="book-read"/g)||[]).length,0);
  assert.doesNotMatch(html,/id="cmsNewsLead"|id="cmsLatestList"|id="cmsNewsWire"|class="news-archive"/);
 });
 test(`${locale}: SEO, navigation, footer and commerce boundaries unchanged`,()=>{
  const html=read(prefix+'news.html'),old=baseline(prefix+'news.html');
  const head=s=>normalize(s.match(/<head>[\s\S]*?<\/head>/)[0].replace(/^  <(?:link rel="stylesheet" href="(?:\.\.\/)?news-books\.css[^\n]*|script type="module" src="(?:\.\.\/)?news-books\.js[^\n]*)\n/gm,''));assert.equal(head(html),head(old));
  for(const tag of ['header','footer'])assert.equal(html.match(new RegExp(`<${tag}[^>]*>[\\s\\S]*?</${tag}>`))[0],old.match(new RegExp(`<${tag}[^>]*>[\\s\\S]*?</${tag}>`))[0]);
  assert.doesNotMatch(html,/<form\b|stripe|data-buy|instagram\.com\/.*utm_/i);
  assert.match(html,/href="https:\/\/www\.instagram\.com\/kale1999_\/"/);
  assert.match(html,/href="https:\/\/www\.instagram\.com\/bakedkale\/"/);
  assert.match(html,/href="https:\/\/www\.linkedin\.com\/in\/okumoto-kakeru-326a49429\/"/);
 });
}
const newsFixture=(number,featured=true)=>Array.from({length:number},(_,i)=>({id:`fixture-${String(i).padStart(2,'0')}`,date:`2026-10-${String(i+1).padStart(2,'0')}`,category:['Product','Development','Social'][i%3],featured,title:{ja:`合成テスト ${i}`,en:`Synthetic story ${i}`,'zh-CN':`合成测试 ${i}`},body:{ja:`合成本文 ${i}`,en:`Synthetic body ${i}`,'zh-CN':`合成正文 ${i}`},image:'',link:'news.html'}));
const ids=items=>items.map(item=>item.id);
for(const count of [0,1,10,11])test(`${count} Top News: at most ten selected articles; every remainder survives once`,()=>{
 const original=newsFixture(count),before=JSON.stringify(original),{top,archive}=partitionNews(original);
 assert.equal(top.length,Math.min(count,MAX_TOP_NEWS));assert.equal(archive.length,Math.max(0,count-MAX_TOP_NEWS));
 assert.equal(JSON.stringify(original),before,'partition does not mutate stored articles');
 assert.deepEqual([...ids(top),...ids(archive)],ids([...original].reverse()));
 assert.equal(new Set([...ids(top),...ids(archive)]).size,count);
});
test('an entirely empty public feed renders a recoverable empty state in all three locales',()=>{
 for(const file of ['news.html','ja/news.html','zh/news.html']){
  const html=renderNewsPage(read(file),{news:[]},'20261016-180132');
  assert.match(html,/class="book-stage" hidden/);assert.match(html,/class="book-selection" hidden/);
  assert.doesNotMatch(html,/data-story-id=|data-static-news-id=/);assert.doesNotMatch(html,/undefined|NaN/);
  assert.match(html,/data-top-news-empty>/);assert.match(html,/data-news-list-empty>/);
 }
});
test('Top News mixing, date order and same-day ID tie-break preserve every article',()=>{
 const original=newsFixture(11),ordinary=newsFixture(3,false).map((item,i)=>({...item,id:`ordinary-${i}`,date:i===0?'2099-01-01':'2026-01-01'}));
 original[0].date=original[1].date='2026-09-01';
 const input=[...original.reverse(),...ordinary.reverse()],before=JSON.stringify(input),{top,archive}=partitionNews(input);
 assert.equal(top.length,10);assert(top.every(item=>item.featured===true));
 assert.deepEqual(ids(archive),['ordinary-0','fixture-01','ordinary-1','ordinary-2']);
 assert.deepEqual(ids(top).slice(-1),['fixture-00'],'same-day ID ascending decides the tenth slot');
 assert.equal(new Set([...ids(top),...ids(archive)]).size,input.length);assert.equal(JSON.stringify(input),before);
 for(const group of [top,archive])for(let i=1;i<group.length;i++)assert(group[i-1].date>=group[i].date);
 const future={...ordinary[0],featured:true,status:'unrelated-existing-field'};
 assert.equal(partitionNews([future]).top[0],future,'no new future-date or status publishing rule');
});
for(const [prefix,locale] of [['','en'],['ja/','ja'],['zh/','zh']])for(const count of [0,1,10,11])test(`${locale}: Top News links to a separate all-story view for ${count} selected stories`,()=>{
 const news=[...newsFixture(count),...newsFixture(2,false).map((item,i)=>({...item,id:`ordinary-${i}`}))],content={news},source=read(prefix+'news.html'),html=renderNewsPage(source,content,'20261016-180132');
 const seed=JSON.parse(html.match(/id="book-news-data">([\s\S]*?)<\/script>/)[1]),localized=localNews(content,locale),{top}=partitionNews(seed.items);
 assert.deepEqual(seed.items,localized,'seed retains every localized article and source metadata');
 assert.equal(top.length,Math.min(count,10));
 const overview=html.match(/<section\b[^>]*\bdata-news-overview\b[^>]*>([\s\S]*?)<\/section>/),index=html.match(/<section\b[^>]*\bdata-news-index\b[^>]*>([\s\S]*?)<\/section>/);
 assert(overview,'normal view keeps the approved Top News section');assert(index,'all-story view is saved in the same generated HTML');
 assert.doesNotMatch(overview[0].split('>')[0],/\shidden(?:\s|$)/);assert.match(index[0].split('>')[0],/\shidden(?:\s|$)/);
 const allLink=html.match(/<a\b[^>]*\bdata-news-view-all\b[^>]*>/),backLink=html.match(/<a\b[^>]*\bdata-news-back\b[^>]*>/);
 assert(allLink);assert(backLink);assert.match(allLink[0],/\bhref="news\.html\?view=all"/);assert.match(backLink[0],/\bhref="news\.html"/);
 assert.doesNotMatch(overview[1],/data-story-id=/,'normal Top News section does not contain an inline article list');
 const ordered=[...news].sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id)),listIds=[...index[1].matchAll(/data-story-id="([^"]+)"/g)].map(match=>match[1]);
 assert.deepEqual(listIds,ids(ordered),'the separate list includes Top News and ordinary stories by date descending, then ID ascending');
 assert.equal(new Set(listIds).size,news.length,'every stored article appears exactly once in the all-story list');
 assert.deepEqual([...html.matchAll(/data-story-id="([^"]+)"/g)].map(match=>match[1]),listIds,'there is only one all-story list');
 const visibleBooks=[...html.matchAll(/data-book-id="([^"]*)"[^>]*aria-hidden="false"/g)].map(match=>match[1]);
 assert.deepEqual(visibleBooks,ids(top.slice(0,3)),'visible static cards never duplicate a selected article');
 assert.equal(/class="book-stage" hidden/.test(html),count===0);
 for(const item of news)assert.equal((html.match(new RegExp(`data-static-news-id="${item.id}"`,'g'))||[]).length,1,'one no-JS full article per record');
 for(const item of news)assert(index[1].includes(`<div class="wire-type">${item.category}</div>`));
 for(const category of ['Product','Development','Social'])assert.equal(NEWS_UI[locale].category[category],category);
 assert.equal(renderNewsPage(html,content,'20261016-180132'),html,'static regeneration remains idempotent');
});
test('circular indices never hit an endpoint or grow the bounded render pool',()=>{assert.equal(MAX_BOOKS,5);for(let i=-10000;i<10000;i++){assert(modulo(i,3)>=0&&modulo(i,3)<3);assert.equal(modulo(i+3,3),modulo(i,3));}});
test('CMS image references allow only this project public asset paths',()=>{const fallback='../assets/news-fallback-user.svg';for(const image of ['javascript:alert(1)',' javascript:alert(1)','data:image/svg+xml,x','https://attacker.test/a.png','assets/../x.png','assets/a.png?payload=<x>','assets/a%22.png','//attacker.test/a.svg'])assert.equal(newsImagePath({image},'../'),fallback,image);assert.equal(newsImagePath({image:'assets/uploads/real-image.png'},'../'),'../assets/uploads/real-image.png');assert.equal(newsImagePath({image:'https://raw.githubusercontent.com/Kale1205/fde-site/main/assets/uploads/real-image.webp'}),'assets/uploads/real-image.webp');assert.equal(decode('&amp;lt;'),'&lt;');});
test('Instagram not connected means no invented or placeholder posts',()=>{const feed=JSON.parse(read('content/instagram-feed.json'));assert.equal(feed.connectionStatus,'not-connected');assert.deepEqual(feed.posts,[]);assert.deepEqual(validInstagramFeed(feed),[]);});
const sample={id:'test-only',author:'kale1999_',source:'instagram',caption:'TEST FIXTURE — never published',publishedAt:'2026-10-15T00:00:00Z',permalink:'https://www.instagram.com/p/test/'};
const feed=posts=>({schemaVersion:1,accounts:INSTAGRAM_ACCOUNTS.map(username=>({username,profileUrl:`https://www.instagram.com/${username}/`,connectionStatus:'connected'})),connectionStatus:'connected',posts});
test('feed accepts only the two approved connected accounts and authentic-source Instagram permalinks',()=>{assert.equal(validInstagramFeed(feed([sample,{...sample,id:'b',author:'bakedkale'}])).length,2);for(const change of [{author:'other'},{source:'linkedin'},{caption:''},{caption:'x'.repeat(2201)},{permalink:'javascript:alert(1)'},{permalink:'https://attacker.test/p/test/'},{publishedAt:''}])assert.deepEqual(validInstagramFeed(feed([{...sample,...change}])),[]);assert.deepEqual(validInstagramFeed({...feed([sample]),accounts:[]}),[]);assert.deepEqual(validInstagramFeed({...feed([sample]),accounts:[{username:'kale1999_',profileUrl:'https://www.instagram.com/other/',connectionStatus:'connected'}]}),[]);assert.equal(validInstagramFeed(feed(Array(100).fill(sample))).length,24);});
test('a disconnected account cannot inject posts alongside the other connected account',()=>{const data=feed([sample,{...sample,id:'b',author:'bakedkale'}]);data.accounts[1].connectionStatus='not-connected';assert.deepEqual(validInstagramFeed(data).map(x=>x.author),['kale1999_']);const shipped=JSON.parse(read('content/instagram-feed.json'));assert.deepEqual(shipped.accounts.map(a=>[a.username,a.accountType,a.connectionStatus]),[['kale1999_','CREATOR','not-connected'],['bakedkale','BUSINESS','not-connected']]);});
test('randomization preserves actual posts and never mutates their captions',()=>{const data=[sample,{...sample,id:'b'},{...sample,id:'c'}],copy=JSON.stringify(data);assert.deepEqual(shuffled(data,()=>0).map(x=>x.id),['b','c','test-only']);assert.equal(JSON.stringify(data),copy);});
test('native dialog, bounded recycling and accessible motion policies are explicit',()=>{const html=read('ja/news.html'),js=read('news-books.js'),css=read('news-books.css');assert.match(html,/<dialog class="book-reader" aria-labelledby="book-article-title"/);assert.match(js,/reader.showModal\(\)/);assert.match(js,/addEventListener\('cancel'/);assert.match(js,/lastTrigger.focus/);assert.match(js,/MAX_BOOKS/);assert.match(js,/queued=Math.max\(-2,Math.min\(2,delta\)\)/);assert.match(js,/IntersectionObserver/);assert.match(js,/document.hidden/);assert.match(js,/reduce.matches/);assert.match(css,/prefers-reduced-motion:reduce/);assert.match(css,/focus-visible/);assert.doesNotMatch(js,/innerHTML|insertAdjacentHTML|localStorage|sendBeacon|setInterval|graph\.instagram|api\.linkedin|access_token/i);});
test('privacy, translations and current release conditions are unchanged outside approved release scope; editable news is covered by CMS tests',()=>{for(const file of ['content/zh-translations.json','robots.txt','worker/src/index-v14.js'])file.endsWith('.json')?assert.deepEqual(JSON.parse(beforeV8Text(file)),JSON.parse(retired(file,baseline(file)))):assert.equal(read(file),baseline(file));});
test('focused panel moves to the new active panel before outgoing panels become aria-hidden',()=>{const js=read('news-books.js');const start=js.indexOf('const focusedPanel=slots.includes(document.activeElement)');assert(start>0);assert(js.indexOf('if(focusedPanel)document.activeElement.blur()',start)<js.indexOf('for(const node of slots)position(node,Number(node.dataset.offset)-delta)',start));assert.match(js,/if\(focusedPanel\)stage.querySelector\('\[data-offset="0"\]'\).focus\(\{preventScroll:true\}\)/);});
test('shared CMS change is only a News-scoped handoff; all existing fetch/auth behavior stays exact',()=>{for(const file of ['cms-content.js','cms-content-ja.js'])assert.equal(withoutW05CmsBridge(read(file)),baseline(file));});
test('generated book surfaces and real app icons have a bounded transfer budget',()=>{let sum=0;for(const file of ['news-book-forest.webp','news-book-ivory.webp','news-book-open.webp','news-book-spine-left.webp','news-book-spine-right.webp','instagram-app.webp','linkedin-app.webp','news-demo-cover.webp','news-site-cover.webp']){const n=statSync(new URL('../assets/'+file,import.meta.url)).size;assert(n<150000,file);sum+=n;}assert(sum<350000,`asset bytes: ${sum}`);});
