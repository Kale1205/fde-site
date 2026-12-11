import {beforeV8Text} from './v8_historical_fixture.mjs';
import {withStandaloneDemoRetired as retired} from "./standalone_demo_retirement_test_helpers.mjs";
import {withJapaneseImsSearchPresentation} from './jp_search_presentation.mjs';
import {applyReviewedJapaneseUpdatesHtml,applyReviewedJapaneseUpdatesPriceBook} from './jpy_updates_test_helpers.mjs';
import './test_cms_lp_media.mjs';
import './test_lp_cms_layout.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import {canAcceptLpRequests,LP_ACCEPTANCE_START,LP_FEATURES} from '../ja/lp/lp-policy.js';
import {withLpDestination,pendingLpDestination,liveLpDestination} from './lp_navigation.mjs';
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
 for(const name of ['ims','quiet-form','license','goals','contact','customer','order']){const html=read('ja/'+name+'.html');assert.ok(html.includes(['ims','goals','contact'].includes(name) ? '<a href="lp/" data-lp-destination>広告・LP制作</a>' : liveLpDestination),name);assert(!html.includes(pendingLpDestination),name);}
 assert.match(read('ja/index.html'),/href="(?:\.\/)?lp\/"/);
 const changed=liveLpDestination.replace('href="lp/"','href="unknown/"');assert.equal(withLpDestination('ja/index.html',changed),changed);for(const file of ['index.html','zh/index.html','ja/unrelated.html'])assert.equal(withLpDestination(file,pendingLpDestination),pendingLpDestination);
});
test('approved LP pages have real canonical routes, current loader and unambiguous public status',()=>{
 for(const name of ['index','examples','service','diagnosis']){
  const html=read('ja/lp/'+name+'.html');assert.equal(renderLpPage(name),html);assert(!/<base\b|lp-preview\/|非公開確認版|本番への反映は、別途/.test(html));assert.equal((html.match(/data-lp-reception/g)||[]).length,1);assert(html.includes('正規見積の受付は準備中です。制作例と12問の参考診断をご覧いただけます。'));assert.doesNotMatch(html,/受付開始予定|2026年12月1日/);
  const entry=name==='index';assert(html.includes('assets/bakedkale-character.png'));assert.equal(html.includes('../../page-loading.js?v='),entry);assert.equal(html.includes('const remaining=1000-'),entry);assert.equal(html.includes('4000'),entry);assert(!html.includes('<button type="button" data-page-loading-skip'));assert.equal(html.includes('<span data-page-loading-count hidden>'),entry);const canonical=html.match(/<link rel="canonical" href="([^"]+)"/);assert(canonical);assert.equal(new URL(canonical[1]).href,'https://kale1205.github.io/fde-site/ja/lp/'+(name==='index'?'':name+'.html'));assert(!/<form\b|action=|href="mailto:|contact-direct\.js/.test(html));
 }
});
test('diagnostic controls describe a preview, never a completed quote or collected consent',()=>{
 const js=read('ja/lp/diagnosis.js');assert(js.includes('id="lp-submit" disabled'));assert(js.includes('日付だけで送信機能が有効になることはありません'));assert(!/送信完了|fetch\s*\(|sendBeacon|XMLHttpRequest|localStorage|sessionStorage|indexedDB|mailto:/.test(js));assert(/type="checkbox" id="statconsent">/.test(js));assert(!/id="statconsent"[^>]*checked/.test(js));assert(js.includes('同意せずに終了する'));assert(js.includes('強み・集客経路の回答は、今回の統計対象4項目には追加しません'));
});
test('the 12 approved question IDs stay in order and the ten layouts stay fictional',()=>{
 const js=read('ja/lp/diagnosis.js'),prefix=js.slice(js.indexOf('const q='),js.indexOf('const root='));const result=runInNewContext(read('ja/lp/studies.js')+'\n'+prefix+'\nJSON.stringify({q,selectedQuestionIds,studies});');const d=JSON.parse(result);
 assert.equal(hash(prefix),'fb905cd0e0ed02e8aeb072481c572f6eae0f1195bfd3f08a55178f750d1539d7');assert.equal(hash(read('ja/lp/studies.js')),'a8396b8357c0b782bdee58abed1d38613394ab42da08577deee2e84fde86179f');assert.equal(d.q.length,12);assert.deepEqual(d.selectedQuestionIds,[1,2,3,5,8,6,7,9,10,11,13,14]);assert.equal(d.studies.length,10);assert(d.q[1][1].includes('大阪府'));assert(d.q[1][1].includes('海外'));assert(d.q[4][1].includes('おまかせ'));assert.equal(d.q[10][0],'一番伝えたい強みは何ですか？');assert.equal(d.q[11][0],'LPにはどこから来てもらう予定ですか？');
 assert(read('ja/lp/archive.js').includes('完成したLPや受注実績ではありません'));assert(read('ja/lp/service.html').includes('架空のCSSレイアウト'));assert(!/\b(?:85000|130000)\b/.test(js));assert(js.includes('未確定の費用を0円として計算していません'));
});
test('approved showcase is a repeating material archive with ten separately navigable fictional Stories',()=>{
 const js=read('ja/lp/parallel.js'),css=read('ja/lp/parallel.css'),html=read('ja/lp/index.html');
 for(const token of ['prefers-reduced-motion','pointermove','if(!points.size)clickBlock=0','currentPhotos','viewPhotos','pushState','startGather','endGather','setPointerCapture','cancelAnimationFrame','wrap(x+originX,W*z)','showModal()','hashchange',"b.tabIndex=-1"])assert(js.includes(token),token);
 assert(js.includes("tile.setAttribute('aria-hidden','true')"));
 assert(!js.includes('mini-number'));assert.equal((html.match(/id="archive-title">Baked Kale/g)||[]).length,1);assert(js.includes("mark.className='archive-wordmark'"));assert(css.includes('.archive-wordmark'));assert(html.includes('>Archive</a>'));assert(html.includes('>Stories</a>'));assert.equal((html.match(/class="story-collage"/g)||[]).length,10);assert.equal((html.match(/class="collage-print /g)||[]).length,70);assert(html.includes('class="fde-link" href="../ims.html"'));assert(read('ja/ims.html').includes('water-preparing'));assert(!read('ja/ims.html').includes('data-page-loading-bootstrap'));assert(!read('ja/index.html').includes('data-page-loading-bootstrap'));assert(!read('ja/index.html').includes('>ページを表示</button>'));
 assert(css.includes('prefers-reduced-motion:reduce'));assert(css.includes('touch-action:none'));
 for(let i=1;i<=10;i++){const n=String(i).padStart(2,'0'),path='cases/'+n,detail=read('ja/lp/'+path+'.html');assert(html.includes(path+'.html'));assert.equal(renderLpPage(path),detail);assert(!detail.includes('data-page-loading-bootstrap'));assert(detail.includes('../diagnosis.html'));assert(!/mailto:|contact-direct\.js/.test(detail));}
});
test('LP source uses an isolated approved cutout without replacing existing images or services',()=>{
 const png=readFileSync(new URL('../ja/lp/assets/bakedkale-character.png',import.meta.url));assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(hash(png),'fb2c331387feb995604b940e7361ee5d72c61704f8bda323aa875afeff7ab497');
 for(const file of ['assets/bakedkale-character.svg','assets/instagram-bakedkale-profile-20261110.jpg','gallery-ui.js','gallery-ui.css','quiet-pages.css','page-loading.js','page-loading.css','site-chrome.js','site-chrome.css','price-policy.js','content/site-content.json','content/instagram-feed.json','contact-direct.js','contact-config.js','motion-preferences.js'])assert.equal(normalize(file==='content/site-content.json'?beforeV8Text(file):read(file)),normalize(retired(file,applyReviewedJapaneseUpdatesPriceBook(file,previous(file)))),file);
});

test('LP is the only offering and includes flyer and Web/SNS advertising production',()=>{
 const service=read('ja/lp/service.html'),overview=service.match(/<section class="section production-services"[^>]*>([\s\S]*?)<\/section>/)?.[1];
 assert(overview);
 assert.deepEqual([...overview.matchAll(/<h1[^>]*>([^<]+)<\/h1>/g)].map(m=>m[1]),['LP制作']);
 assert(overview.includes('チラシ、Web・SNS広告用の画像・動画の制作も含みます'));
 assert(overview.includes('問い合わせ・予約・購入'));
 assert(!/ポスター|広告・販促クリエイティブ制作|13,200|27,500/.test(service));
 assert(!/50,000|参考見積|diagnosis\.html/.test(overview));
 assert(overview.includes('href="#lp-production"'));
 assert.equal((service.match(/class="price"/g)||[]).length,1);
 assert(/class="price"><span>LP制作<\/span><strong>50,000<\/strong><span>円（税別）〜<\/span>/.test(service));
 assert(service.includes('55,000円（税込）〜'));
 assert.equal((service.match(/href="diagnosis\.html" target="_blank" rel="noopener">LP制作の参考見積をはじめる（12問）/g)||[]).length,2);
 assert(service.includes('id="schedule"'));
 for(const file of ['ja/lp/index.html','ja/lp/examples.html','ja/lp/diagnosis.html','ja/lp/service.html',...Array.from({length:10},(_,i)=>'ja/lp/cases/'+String(i+1).padStart(2,'0')+'.html')]){
  const html=read(file);assert(/href="(?:\.\.?\/)?service\.html"[^>]*>制作の流れ/.test(html),file);assert(!/service\.html#(?:schedule|flow)/.test(html),file);
 }
});

test('the diagnostic result distinguishes base price from additional fees and final total',()=>{
 const js=read('ja/lp/diagnosis.js');
 const render=runInNewContext(js.slice(js.indexOf('function estimateMarkup('),js.indexOf('function result('))+'\nestimateMarkup');
 for(const check of [[],['要確認']]){
  const html=render({check});
  assert(html.includes('<th>基本制作</th><td>50,000円（税別）〜／55,000円（税込）〜</td>'));
  assert(html.includes('<th>追加・要確認</th><td>'+(check.length?'内容確認後に算定':'現時点の選択なし')+'</td>'));
  assert(html.includes('<th>外部サービス費</th><td>未確定・別途確認</td>'));
  assert(html.includes('<th>支払総額</th><td>正規見積で確定</td>'));
  assert(html.includes('開始価格で、支払総額ではありません'));
 }
});
test('LP and IMS introduction publish only the approved character tab icons; other surfaces keep their icon',()=>{
 for(const [prefix,paths] of [
  ['', ['ims.html']], ['../',['ja/ims.html','zh/ims.html']],
  ['../../',['index','examples','service','diagnosis'].map(x=>'ja/lp/'+x+'.html')],
  ['../../../',Array.from({length:10},(_,i)=>'ja/lp/cases/'+String(i+1).padStart(2,'0')+'.html')],
 ])for(const name of paths){
  const html=read(name),head=html.slice(0,html.indexOf('</head>'));
  assert.deepEqual([...head.matchAll(/<link rel="icon"[^>]*>/g)].map(x=>x[0]),siteTabIcon(prefix).split('\n'),name);
  assert.equal(normalizeSiteTabIcon(head).replace(legacySiteTabIcon(prefix),'').includes('bakedkale-tab-v1-'),false,name);
 }
 for(const [prefix,files] of [['',['cms-admin.html','license.html']],['../',['ja/license.html','zh/license.html','ja/quiet-form.html']]]){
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
