import {archiveWorks} from '../ja/lp/archive-works.js';
import {beforeV8Text} from './v8_historical_fixture.mjs';
import {withStandaloneDemoRetired as retired} from "./standalone_demo_retirement_test_helpers.mjs";
import {withJapaneseImsSearchPresentation} from './jp_search_presentation.mjs';
import {applyReviewedJapaneseUpdatesHtml,applyReviewedJapaneseUpdatesPriceBook} from './jpy_updates_test_helpers.mjs';
import './test_cms_lp_media.mjs';
import './test_lp_cms_layout.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import {canAcceptLpRequests,LP_ACCEPTANCE_START,LP_FEATURES} from '../ja/lp/lp-policy.js';
import {withLpDestination,pendingLpDestination,liveLpDestination} from './lp_navigation.mjs';
import {decode,estimate,presets} from '../ja/lp/estimate.js';
import {renderLpPage} from './build_lp_pages.mjs';
import {legacySiteTabIcon,normalizeSiteTabIcon,siteTabIcon} from './site_tab_icon.mjs';
const root=new URL('../',import.meta.url),read=file=>readFileSync(new URL(file,root),'utf8');
const hash=data=>createHash('sha256').update(data).digest('hex');
const normalize=html=>html.replace(/(\.(?:css|js)\?v=)\d{8}-\d{6}/g,'$1BUILD');
const normalizeFde=html=>normalize(normalizeSiteTabIcon(html))
 .replace(/<!-- FDE page loading -->\n[\s\S]*?<!-- End FDE page loading -->\n/g,'')
 .replace(/<!-- FDE loading panel -->\n[\s\S]*?<!-- End FDE loading panel -->\n/g,'');
const previous=file=>execFileSync('git',['show',`f92f7506bf67a8bd1cb3e209e67252dc54941117:${file}`],{cwd:root,encoding:'utf8'});
test('opening date and future clocks cannot enable an unconnected LP submission',()=>{
 assert.equal(LP_ACCEPTANCE_START,'2026-12-01T00:00:00+09:00');assert(Object.isFrozen(LP_FEATURES));assert.deepEqual(LP_FEATURES,{quoteSubmission:false,statistics:false,payments:false,formalEstimate:false});
 for(const date of ['2026-11-13T00:00:00+09:00','2026-11-30T23:59:59+09:00','2026-12-01T00:00:00+09:00','2030-01-01T00:00:00+09:00','invalid'])assert.equal(canAcceptLpRequests(date),false,date);
});
test('Japanese menus replace only the known pending LP destination and retain FDE content',()=>{
 for(const name of ['index','quiet-form','license','goals','news','contact','customer','order']){
  const file='ja/'+name+'.html',html=beforeV8Text(file);assert.equal(html.split(liveLpDestination).length-1,3,file);assert(!html.includes(pendingLpDestination));assert.equal(normalizeFde(html.replaceAll(liveLpDestination,pendingLpDestination)),normalizeFde(retired(file,withJapaneseImsSearchPresentation(file,applyReviewedJapaneseUpdatesHtml(file,previous(file))))),file);
 }
 for(const name of ['ims','license','goals','contact','customer','order']){const html=read('ja/'+name+'.html');assert.equal(html.split('<a href="lp/" data-lp-destination>広告・LP制作</a>').length-1,3,name);assert(!html.includes(pendingLpDestination),name);}
 assert.match(read('ja/index.html'),/href="(?:\.\/)?lp\/"/);
 const changed=liveLpDestination.replace('href="lp/"','href="unknown/"');assert.equal(withLpDestination('ja/index.html',changed),changed);for(const file of ['index.html','zh/index.html','ja/unrelated.html'])assert.equal(withLpDestination(file,pendingLpDestination),pendingLpDestination);
});
test('approved LP pages have real canonical routes, current loader and unambiguous public status',()=>{
 for(const name of ['index','examples','service','diagnosis']){
  const html=read('ja/lp/'+name+'.html');assert.equal(renderLpPage(name),html);assert(!/<base\b|lp-preview\/|非公開確認版|本番への反映は、別途/.test(html));assert.equal((html.match(/data-lp-reception/g)||[]).length,1);assert(html.includes('正規見積の受付は準備中です。表示は税込の予定料金です。'));assert.doesNotMatch(html,/受付開始予定|2026年12月1日/);
  const entry=name==='index';assert(html.includes('assets/bakedkale-character.png'));assert.equal(html.includes('../../page-loading.js?v='),entry);assert.equal(html.includes('const remaining=1000-'),entry);assert.equal(html.includes('4000'),entry);assert(!html.includes('<button type="button" data-page-loading-skip'));assert.equal(html.includes('<span data-page-loading-count hidden>'),entry);const canonical=html.match(/<link rel="canonical" href="([^"]+)"/);assert(canonical);assert.equal(new URL(canonical[1]).href,'https://kale1205.github.io/fde-site/ja/lp/'+(name==='index'?'':name+'.html'));assert(!/<form\b|action=|href="mailto:|contact-direct\.js/.test(html));
 }
});
test('diagnostic controls describe a preview, never a completed quote or collected consent',()=>{
 const js=read('ja/lp/diagnosis.js');assert(js.includes('id="lp-submit" disabled'));assert(js.includes('日付だけで送信機能が有効になることはありません'));assert(!/送信完了|fetch\s*\(|sendBeacon|XMLHttpRequest|localStorage|sessionStorage|indexedDB|mailto:/.test(js));assert(/type="checkbox" id="statconsent">/.test(js));assert(!/id="statconsent"[^>]*checked/.test(js));assert(js.includes('同意せずに終了する'));assert(js.includes('強み・集客経路の回答は、今回の統計対象4項目には追加しません'));
});
test('the 12 approved question IDs stay in order and the examples are exactly the two featured campaigns',()=>{
 const js=read('ja/lp/diagnosis.js'),prefix=js.slice(js.indexOf('const q='),js.indexOf('const root='));const result=runInNewContext(read('ja/lp/studies.js')+'\n'+prefix+'\nJSON.stringify({q,selectedQuestionIds,studies});');const d=JSON.parse(result);
 assert.equal(hash(prefix),'fb905cd0e0ed02e8aeb072481c572f6eae0f1195bfd3f08a55178f750d1539d7');assert.equal(hash(read('ja/lp/studies.js')),'2673c89ed142020e65fa6b4907fcca27dadf42274043a08c8c145bc24bb45d85');assert.equal(d.q.length,12);assert.deepEqual(d.selectedQuestionIds,[1,2,3,5,8,6,7,9,10,11,13,14]);assert.deepEqual(d.studies.map(s=>s.slug),['mochitsuki','valentine']);assert.deepEqual(d.q[4][1],[...d.studies.map(s=>s.title),'おまかせ','まだ迷っている']);assert(d.q[1][1].includes('大阪府'));assert(d.q[1][1].includes('海外'));assert(d.q[4][1].includes('おまかせ'));assert.equal(d.q[10][0],'一番伝えたい強みは何ですか？');assert.equal(d.q[11][0],'LPにはどこから来てもらう予定ですか？');
 assert(read('ja/lp/examples.html').includes('実際の受注実績ではありません'));assert(read('ja/lp/service.html').includes('実際の受注実績ではありません'));assert(!/\b(?:85000|130000)\b/.test(js));assert(js.includes('回答から料金は計算しません'));
});
test('the public example list is Studio, while the standalone Stories page stays unlisted',()=>{
 const list=renderLpPage('examples'),entry=renderLpPage('index');
 assert.match(list,/<meta name="robots" content="noindex,follow">/);
 assert.match(entry,/<meta name="robots" content="index,follow">/);
 assert.match(entry,/<a href="#studio" data-room="studio">架空のLP制作例<\/a>/);
 assert.match(renderLpPage('service'),/href="index.html#studio">ほかの制作例を見る/);
 for(const name of ['index','examples','service','diagnosis']){
  assert.doesNotMatch(renderLpPage(name),/<a\b[^>]*href="[^"]*(?:#works|examples\.html)/);
 }
 for(const path of ['sitemap.xml','sitemap-lastmod.json'])assert.doesNotMatch(read(path),/examples\.html|#works/);
 assert.equal(list.match(/class="lp-feature"/g).length,2);
});

test('approved showcase is a repeating material archive with two separately navigable seasonal campaigns',()=>{
 const js=read('ja/lp/parallel.js'),css=read('ja/lp/parallel.css'),html=read('ja/lp/index.html');
 for(const token of ['prefers-reduced-motion','pointermove','if(!points.size)clickBlock=0','currentPhotos','viewPhotos','startGather','endGather','setPointerCapture','cancelAnimationFrame','wrap(x+originX,W*z)','showModal()','hashchange',"b.tabIndex=-1"])assert(js.includes(token),token);
 assert(js.includes("tile.setAttribute('aria-hidden','true')"));
 assert(!js.includes('mini-number'));assert.equal((html.match(/id="archive-title">Baked Kale/g)||[]).length,1);assert(js.includes("mark.className='archive-wordmark'"));assert(css.includes('.archive-wordmark'));assert(html.includes('>Archive</a>'));assert(html.includes('>Stories</a>'));assert.equal((html.match(/class="lp-feature"/g)||[]).length,2);assert.equal((html.match(/class="bk-project bk-seasonal"/g)||[]).length,2);assert(html.includes('class="fde-link" href="../ims.html"'));assert(read('ja/ims.html').includes('water-preparing'));assert(!read('ja/ims.html').includes('data-page-loading-bootstrap'));assert(!read('ja/index.html').includes('data-page-loading-bootstrap'));assert(!read('ja/index.html').includes('>ページを表示</button>'));
 for(const page of [html,read('ja/lp/examples.html'),read('ja/lp/service.html'),read('ja/lp/diagnosis.html'),read('ja/lp/portfolio.js')]){
  assert.doesNotMatch(page,/<a [^>]*href=["'][^"']*(?:#archive|#works|examples\.html)["']/);
  if (page.includes('class="editorial-header"') && !page.includes('data-lp-examples')) {
    assert.match(page,/href="index\.html#studio">制作例<\/a>/);
  } else assert.match(page,/#portfolio|#hall/);
 }
 assert.match(read('ja/lp/examples.html'),/name="robots" content="noindex,follow"/);
 assert.doesNotMatch(read('sitemap.xml'),/examples\.html|#archive/);
 assert(css.includes('prefers-reduced-motion:reduce'));assert(css.includes('touch-action:none'));
 for(let i=1;i<=10;i++){
  const path='cases/'+String(i).padStart(2,'0');
  assert(!existsSync(new URL('ja/lp/'+path+'.html',root)));
  assert.throws(()=>renderLpPage(path),/Unknown LP page/);
  for (const file of ['index.html','examples.html','diagnosis.html','service.html','studies.js','diagnosis.js','parallel.js','atrium.js']){
   assert(!read('ja/lp/'+file).includes(path+'.html'),file);
  }
  assert(!read('sitemap.xml').includes(path+'.html'));
 }
 for(const slug of ['mochitsuki','valentine']){
  const detail=read('ja/lp/cases/'+slug+'/index.html');
  assert(html.includes('cases/'+slug+'/index.html'));assert(!detail.includes('data-page-loading-bootstrap'));
  assert(detail.includes('../../index.html#studio'));assert(detail.includes('架空'));
  assert(!/mailto:|contact-direct\.js|<form\b[^>]*\saction=/.test(detail));
 }
});
test('Archive and Portfolio share three verified photographs and five independent films with no campaign affiliation',()=>{
 const data=JSON.parse(read('ja/lp/media-manifest.json'));
 const works=archiveWorks(data),entries=Object.values(works);
 assert.deepEqual(Object.keys(works).filter(id=>works[id].photo).sort(),['13','18','19']);
 assert.deepEqual(Object.keys(works).filter(id=>works[id].video).sort(),['04','06','07','10','21']);
 for(const e of entries){
  assert.equal(e.caseId,null);
  assert.notEqual(Boolean(e.video),Boolean(e.photo));
  for (const path of [e.photo,e.video,e.poster].filter(Boolean)){
   assert.match(path,/^assets\/archive\//);
   assert.equal(hash(readFileSync(new URL('ja/lp/'+path,root))),path.split('/').at(-1).split('.')[0]);
  }
 }
 assert.deepEqual(archiveWorks(null),{});
 // A case ID, a substituted file, a poster by itself and a new upload
 // cannot silently give an image personal photography credit.
 for(const archive of [
  {'13':{...works['13'],caseId:'01'}},
  {'13':{...works['13'],photo:works['18'].photo}},
  {'07':{...works['07'],video:null}},
  {'02':{...works['13']}},
 ]){
  assert.deepEqual(archiveWorks({archive}),{});
 }
 for (const name of ['portfolio','parallel'])assert.match(read('ja/lp/'+name+'.js'),/archiveWorks\(/);
 assert.doesNotMatch(read('ja/lp/parallel.js'),/LP_ARCHIVE_CASES|galleryMedia\(|\.inspect-link/);
 for(const file of ['index.html','examples.html','atrium.css','showcase.css','lp.css','parallel.css'])assert.doesNotMatch(read('ja/lp/'+file),/concept-materials|studies\.webp|cases\/\d+\.html/);
});

test('LP source uses an isolated approved cutout without replacing existing images or services',()=>{
 const png=readFileSync(new URL('../ja/lp/assets/bakedkale-character.png',import.meta.url));assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(hash(png),'fb2c331387feb995604b940e7361ee5d72c61704f8bda323aa875afeff7ab497');
 for(const file of ['assets/bakedkale-character.svg','assets/instagram-bakedkale-profile-20261110.jpg','gallery-ui.js','gallery-ui.css','quiet-pages.css','page-loading.js','page-loading.css','site-chrome.js','site-chrome.css','price-policy.js','content/site-content.json','content/instagram-feed.json','contact-direct.js','contact-config.js','motion-preferences.js'])assert.equal(normalize(['content/site-content.json','gallery-ui.js','price-policy.js'].includes(file)?beforeV8Text(file):read(file)),normalize(retired(file,applyReviewedJapaneseUpdatesPriceBook(file,previous(file)))),file);
});

test('LP service renders the three inclusive price examples and a working fictional portfolio entry in the initial HTML',()=>{
 const service=read('ja/lp/service.html');
 const cards=[...service.matchAll(/<article class="lp-example[^>]*>([\s\S]*?)<\/article>/g)].map(m=>m[1]);
 assert.equal(cards.length,3);
 for(const [index,amount] of ['77,000円','99,000円','165,000円'].entries()){
  const card=cards[index];
  assert.match(card,new RegExp('class="lp-amount">'+amount));
  assert.equal(card.includes('おすすめ'),index===1);
  assert(card.includes('この内容で見積もる'));
 }
 for(const id of ['lp-production','schedule','estimate','lp-faq','terms','services','summary','scope','consultation']){
  assert.equal(service.split('id="'+id+'"').length-1,1,id);
 }
 for(const text of ['PC・スマホ','日本語1ページ','3件まで','画像の新規制作・撮影は基本料金に含まれません','全体で6点','スライド3枚','12か所','4件まで','2回まで','7〜14日','14〜21日','別途1〜3営業日','iframe','埋め込み料金22,000円はかかりません','オプション','架空の自主制作例','受付は準備中','ご支給','掲載内容・修正の追加','見積もりを印刷','見積もりを見る'])assert(service.includes(text),text);
 assert.match(service,/href="cases\/valentine\/index\.html"/);
 assert.equal(service.split('data-piece=').length-1,4);
 const sample=read('ja/lp/cases/valentine/index.html');
 assert.equal(sample.split('data-x=').length-1,12);
 assert.match(sample,/自主制作/);assert.match(sample,/架空/);
 assert(!/<form\b|href="mailto:|href="https?:/.test(sample));
 for(const name of ['index','examples','service','diagnosis','cases/mochitsuki/index','cases/valentine/index']){
   const page=read('ja/lp/'+name+'.html');
   assert.doesNotMatch(page,/55,000円|50,000円|広告素材込み|料金案|入金確認から14日間|チラシ、Web・SNS広告用の画像・動画の制作も含みます/);
   if(name.startsWith('cases/')){assert(page.includes('#studio'));assert.match(page,/noindex/);continue;}
   if(name!=='examples')assert(page.includes('#estimate'),name);
   for(const [property,original] of [['title',page.match(/<title>([^<]+)<\/title>/)[1]],['description',page.match(/name="description" content="([^"]*)"/)[1]]]){
     assert.equal(page.match(new RegExp('property="og:'+property+'" content="([^"]*)"'))[1],original);
   }
 }
 assert.match(read('ja/ims.html'),/href="lp\/service.html#lp-production"/);
 assert.match(read('ja/contact.html'),/href="license.html\?plan=license#comparison"/);
});
test('legacy diagnosis keeps the questions, uses no monetary result, and accepts no requests',()=>{
 const js=read('ja/lp/diagnosis.js');
 assert.match(js,/回答から料金は計算しません/);
 assert.match(js,/href="service.html#estimate"/);
 assert.doesNotMatch(js,/estimateMarkup|基本制作.*円|[0-9],\d{3}円|(?:50|55)000/);
 for (const name of ['archive-works','lp-policy','estimate','estimate-ui','consultation']) {
   const script=read('ja/lp/'+name+'.js');
   assert.doesNotMatch(script,/55,000円|50,000円|広告素材込み|fetch\s*\(|sendBeacon|XMLHttpRequest|mailto:|\.submit\(|requestSubmit\(/);
 }
 const preview=read('ja/lp/consultation.js');
 assert.match(preview,/readOnly=true/);
 assert.doesNotMatch(preview,/localStorage|sessionStorage|innerHTML|#message|#product/);
});
test('all 768 LP option combinations use one base price, one opening and no second tax',()=>{
 assert.equal(estimate(presets.basic).total,77000);
 assert.equal(estimate(presets.installed).total,99000);
 assert.equal(estimate(presets.three).total,165000);
 const ids=new Set();
 for(let opening=0;opening<=2;opening++)
 for(let social=0;social<=1;social++)
 for(let flyer=0;flyer<=1;flyer++)
 for(let vertical=0;vertical<=1;vertical++)
 for(let products=0;products<=3;products++)
 for(let revisions=0;revisions<=3;revisions++)
 for(let install=0;install<=1;install++){
   const state={opening,social,flyer,vertical,products,revisions,install};
   const result=estimate(state);
   const price=77000+[0,33000,88000][opening]+(social+products+revisions)*5500+flyer*16500+(vertical+install)*22000;
   assert.equal(result.total,price);
   assert.equal(result.lines.length,2+([social,flyer,vertical,products,revisions,install].filter(Boolean)).length);
   assert.equal(result.duration,(opening===2?'14〜21日':'7〜14日')+(install?' ＋ 設置1〜3営業日':''));
   assert.equal(result.delivery.includes('既存HP'),Boolean(install));
   assert.equal(result.fallback.includes((price-22000).toLocaleString('ja-JP')+'円'),Boolean(install));
   ids.add(result.code);
   assert.deepEqual(decode(result.code),state);
 }
 assert.equal(ids.size,768);
 for(const code of ['','v1-3000000','v1-0000002','v1-0000400','v1-21100010','v1-0000000#x','<script>','v2-0000000'])assert.equal(decode(code),null);
 for(const state of [{products:-1},{revisions:4},{opening:3},{vertical:0.5},{flyer:'1'},{install:2}])assert.throws(()=>estimate(state),RangeError);
});

test('LP and IMS introduction publish only the approved character tab icons; other surfaces keep their icon',()=>{
 for(const [prefix,paths] of [
  ['', ['ims.html']], ['../',['ja/ims.html','zh/ims.html']],
  ['../../',['index','examples','service','diagnosis'].map(x=>'ja/lp/'+x+'.html')],

 ])for(const name of paths){
  const html=read(name),head=html.slice(0,html.indexOf('</head>'));
  assert.deepEqual([...head.matchAll(/<link rel="icon"[^>]*>/g)].map(x=>x[0]),siteTabIcon(prefix).split('\n'),name);
  assert.equal(normalizeSiteTabIcon(head).replace(legacySiteTabIcon(prefix),'').includes('bakedkale-tab-v1-'),false,name);
 }
 for(const [prefix,files] of [['',['cms-admin.html','license.html']],['../',['ja/license.html','zh/license.html']]]){
  for(const file of files){const html=read(file);assert(html.includes(legacySiteTabIcon(prefix)),file);assert(!html.includes('bakedkale-tab-v1-'),file);}
 }
 const unrelated='<link rel="icon" href="/other.png">';
 assert.equal(normalizeSiteTabIcon(unrelated),unrelated);
 for(const n of [16,32]){
  const png=readFileSync(new URL('../assets/bakedkale-tab-v1-'+n+'.png',import.meta.url));
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16),n);assert.equal(png.readUInt32BE(20),n);
  assert.equal(png[25],6,'PNG retains alpha');
 }
});

test('Fukumochi opens from the portfolio and pricing pages and only simulates a reservation',()=>{
 const prefix='ja/lp/';
 for(const path of ['index.html','examples.html','service.html']){
  const page=read(prefix+path);
  for(const slug of ['mochitsuki','valentine']){
   assert(page.includes('cases/'+slug+'/index.html"'),path+' '+slug);
  }
 }
 const sample=read(prefix+'cases/mochitsuki/index.html');
 assert(sample.includes('href="../../index.html#studio"'));
 assert(sample.includes("form-action 'none'; connect-src 'none'"));
 assert.doesNotMatch(sample,/<form\b[^>]*\saction=|type="submit"|id="(?:motion|call)"/i);
 for(const kind of ['白','よもぎ','えび'])assert(sample.includes(kind+'を1袋増やす'));
 assert.match(sample,/予約デモ用のフォームです。<\/strong>実際の予約・送信・決済は行いません。/);
 assert.match(sample,/予約を体験する/);
});
