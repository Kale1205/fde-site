import {renderQuietPreview} from './build_quiet_form_preview.mjs';
import {beforeV8Text,beforeV8Module} from './v8_historical_fixture.mjs';
import {withStandaloneDemoRetired as retired} from "./standalone_demo_retirement_test_helpers.mjs";
import {priorJapaneseUpdatesFaq,priorJapaneseUpdatesFaqItem,priorJapaneseUpdatesHtml} from "./jpy_updates_test_helpers.mjs";
const {approveFaqDocument,approveUsdCopy}=await beforeV8Module('price-policy.js');
import {applyCmsMemoryKey} from './cms_config_test_helpers.mjs';
import {applyReviewedUiChanges} from './focus_test_helpers.mjs';
import {applyReviewedZhSearchMetadata} from './zh_search_metadata_test_helpers.mjs';
import {withoutW05BookCoverEditor} from "./w05_cover_editor_test_helpers.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const {execFileSync}=await beforeV8Module('scripts/reviewed_snapshot_test_helpers.mjs');
import {runInNewContext} from 'node:vm';
const {applyApprovedMultilingualContent:apply}=await beforeV8Module('scripts/multilingual_content_copy.mjs');
import {mergedFaqData,demoLanguageNotes,redistributionAnswer,zhInventoryCopy} from './multilingual_content_copy.mjs';
import {normalizeHistoricalPresentation as normalizeAssetBuildKeys} from './approved_motion_test_helpers.mjs';
import {applyW02PurchaseCta} from './w02_purchase_cta.mjs';
import {applyW01ProductCta} from './w01_product_cta_test_helpers.mjs';
import {applyW04LayeredMotion} from './w04_layered_motion.mjs';
const {applyW05BookNews,withoutW05CmsBridge}=await beforeV8Module('scripts/w05_book_news_test_helpers.mjs');
import {readFaqMigrationFixture} from './faq_content_test_helpers.mjs';
import {applyApprovedContinuingUsePolicy,continuingUseFaqAnswers} from './updates_continuing_use_copy.mjs';
import {applyApprovedInitialReleaseScope,initialScopeFaqAnswers} from './initial_release_copy.mjs';

const root=new URL('../',import.meta.url);
const baseline='b714f3d7e3cf2444effb6ca6b0d303c3036857f4';
const read=file=>priorJapaneseUpdatesFaq(file,withoutW05BookCoverEditor(file,readFileSync(new URL(file,root),'utf8')));
const before=file=>{ const old=applyW02PurchaseCta(file,execFileSync('git',['show',baseline+':'+file],{cwd:root,encoding:'utf8'})); return file==='contact-config.js'?applyCmsMemoryKey(old):applyReviewedZhSearchMetadata(file,/^(?:ja\/|zh\/)?goals\.html$/.test(file)?applyW04LayeredMotion(old):applyW05BookNews(file,old)); };
const normalized=value=>normalizeAssetBuildKeys(value.trimEnd());
const prefixes=['','ja/','zh/'];
const names=['index','license','goals','news','contact','order','customer','quiet-form'];
const outsideFaq=value=>value.replace(/<div id="cmsFaqList">[\s\S]*?<\/div><div id="faqEmpty"/,'<div id="faqEmpty"');
const meta=value=>value.match(/<(?:meta|link)\b[^>]*>/g);

for(const prefix of prefixes)for(const page of names){
  const file=prefix+page+'.html';
  test(file+': only reviewed translations and static FAQ change; pricing, metadata and routes stay intact',()=>{
    const current=priorJapaneseUpdatesFaq(file,withoutW05BookCoverEditor(file,beforeV8Text(file))),old=retired(file,before(file));
    assert.equal(normalized(current),normalized(applyApprovedContinuingUsePolicy(file,apply(file,applyApprovedInitialReleaseScope(file,old)))),file);
    assert.equal(apply(file,current),current,'idempotent');
    assert.deepEqual(meta(normalized(current)),meta(normalized(apply(file,old))),'only pinned Chinese demo descriptions and date-only asset keys change');
    assert.deepEqual(current.match(/<link rel="(?:canonical|alternate)"[^>]*>|<meta name="robots"[^>]*>/g),old.match(/<link rel="(?:canonical|alternate)"[^>]*>|<meta name="robots"[^>]*>/g),'canonical/hreflang/robots remain exact');
    assert.deepEqual(current.match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g),old.match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g));
    assert.deepEqual(outsideFaq(priorJapaneseUpdatesHtml(current)).match(/(?:¥|\$)\s?\d[\d,.]*/g),outsideFaq(old).match(/(?:¥|\$)\s?\d[\d,.]*/g));
    assert.deepEqual(current.match(/<a\b[^>]*>/g),old.match(/<a\b[^>]*>/g),'no new routes or links');
    assert.deepEqual(current.match(/<form\b[\s\S]*?<\/form>/g),apply(file,old).match(/<form\b[\s\S]*?<\/form>/g),'only pinned demo helper text changes within forms');
    const controls=value=>outsideFaq(value).match(/<(?:form|input|select|textarea|button|option)\b[^>]*>/g);
    assert.deepEqual(controls(current),controls(old),'control attributes, validation, disabled flags and option values unchanged');
  });
}
const data=mergedFaqData();
const archived=await beforeV8Module('scripts/multilingual_content_copy.mjs');
test('current FAQ IDs and counts follow both source files; all three locales complete',()=>{
  const current=[...JSON.parse(read('content/faq-content.json')).faq,...JSON.parse(read('content/faq-policy-additions.json')).faq];
  assert.equal(data.faq.length,current.length);assert.deepEqual(data.faq.map(x=>x.id),current.map(x=>x.id));
  assert.equal(new Set(data.faq.map(x=>x.id)).size,current.length);
  for(const item of data.faq)for(const locale of ['ja','en','zh-CN']){
    for(const field of ['question','answer'])assert.ok(typeof item[field][locale]==='string'&&item[field][locale].trim(),item.id+' '+locale+' '+field);
    for(const field of ['keywords','synonyms'])assert.ok(Array.isArray(item[field][locale])&&item[field][locale].every(value=>typeof value==='string'),item.id+' '+locale+' '+field);
  }
  assert.equal(archived.mergedFaqData().faq.find(item=>item.id==='no-redistribution')?.answer.en,redistributionAnswer,'archived redistribution policy remains protected');
  for(const [locale,note]of Object.entries(demoLanguageNotes))assert.ok(data.faq.find(item=>item.id==='demo-not-product-version')?.answer[locale]?.includes(note),'native-language scope remains protected');
});
test('current business-policy answers and historical migration pricing stay protected',()=>{
  const approved=new Map(['content/faq-content.json','content/faq-policy-additions.json'].flatMap(file=>JSON.parse(approveFaqDocument(file,readFaqMigrationFixture(file))).faq).map(item=>[item.id,item]));
  for(const id of ['no-redistribution','demo-not-product-version']){
    const item=archived.mergedFaqData().faq.find(entry=>entry.id===id);
    assert.ok(item,`protected policy FAQ is missing: ${id}`);
    for(const locale of ['ja','en','zh-CN'])assert.equal(item.answer[locale],approved.get(id).answer[locale],`${id}/${locale}: product policy requires separate approval`);
  }
  const prices=item=>JSON.stringify(item).match(/(?:[¥￥$]|JPY|USD)\s*\d[\d,.]*|\d[\d,.]*\s*(?:円|日元|美元|USD|JPY)/gi)||[];
  for(const item of archived.mergedFaqData().faq)if(approved.has(item.id))assert.deepEqual(prices(priorJapaneseUpdatesFaqItem(item)),prices(approved.get(item.id)),`${item.id}: existing prices require separate approval`);
});
for(const file of ['content/faq-content.json','content/faq-policy-additions.json'])test(file+': historical migration changes only Chinese translation, labels and two scoped answers',()=>{
  const approved=readFaqMigrationFixture(file);
  const fixture=apply(file,applyApprovedInitialReleaseScope(file,approved)),current=JSON.parse(fixture),old=JSON.parse(approved);
  assert.equal(priorJapaneseUpdatesFaq(file,beforeV8Text(file)),approveFaqDocument(file,applyApprovedContinuingUsePolicy(file,fixture)),'historical FAQ source receives only the separately approved continuing-use policy after the reviewed copy migrations');
  for(const item of current.faq){
    const original=old.faq.find(x=>x.id===item.id);
    assert.deepEqual({...item,question:null,answer:null,keywords:null,synonyms:null},{...original,question:null,answer:null,keywords:null,synonyms:null});
    for(const locale of ['ja','en'])for(const field of ['question','answer','keywords','synonyms']){
      let expected=original[field][locale];
      if(field==='answer'&&item.id==='no-redistribution'&&locale==='en')expected=redistributionAnswer;
      if(field==='answer'&&item.id==='demo-not-product-version'&&!expected.includes(demoLanguageNotes[locale]))expected+=demoLanguageNotes[locale];
      if(field==='answer'&&initialScopeFaqAnswers[item.id]?.[locale])expected=initialScopeFaqAnswers[item.id][locale];
      assert.deepEqual(item[field][locale],expected,item.id+' '+field+' '+locale);
    }
  }
});
for(const [locale,prefix] of [['en',''],['ja','ja/'],['zh-CN','zh/']])test(locale+': every FAQ lives in semantic HTML, with named controls and localized taxonomy',()=>{
  const html=read(prefix+'contact.html');
  assert.equal((html.match(/class="faq-item"/g)||[]).length,data.faq.length);
  for(const item of data.faq){
    assert.ok(html.includes('data-faq-id="'+item.id+'"'));
    const answerId='faq-answer-'+item.id;
    assert.ok(html.includes('aria-controls="'+answerId+'"'));assert.ok(html.includes('id="'+answerId+'"'));
    assert.ok(data.categories[item.category].label[locale]);assert.ok(data.subcategories[item.subcategory].label[locale]);
  }
  assert.match(html,/<noscript><style>\.faq-a\{display:block\}/);
  assert.match(html,/faq-cms\.js/);
  assert.doesNotMatch(html,/<span>product<\/span>|<span>adoption<\/span>/);
});
test('Chinese stock terms describe the native app and do not imply a running demo or backup support',async()=>{
  const dict=JSON.parse(beforeV8Text('content/zh-translations.json'));
  const expected=JSON.parse(retired('content/zh-translations.json',apply('content/zh-translations.json',applyApprovedInitialReleaseScope('content/zh-translations.json',before('content/zh-translations.json')))));
  assert.deepEqual(dict,expected);
  for(const [key,value] of Object.entries(zhInventoryCopy))assert.equal(dict[key],value);
  for (const html of [read('zh/ims.html'),await renderQuietPreview('zh')]) {
    assert.doesNotMatch(html,/船舶|飞船|股票|卫生和历史|备份\/备份/);
    assert.match(html,/原生应用仍在开发中/);
    assert.match(html,/当前开发版本尚不提供升级、还原与恢复功能/);
    assert.doesNotMatch(html,/公开演示|重置演示|合成示例数据|demoOperationForm/);
    assert.match(html,/href="goals\.html#layered-desk"/);
  }
  for(const id of ['updates-term','license-updates-entitlement','cancel-updates-after-license','cancel-updates-only']){
    assert.match(data.faq.find(x=>x.id===id).answer['zh-CN'],/订阅|月费|续订/);
  }
  assert.match(data.faq.find(x=>x.id==='license-devices').answer['zh-CN'],/仅支持 Windows.*iOS.*iPadOS.*macOS 不受支持/);
  assert.match(data.faq.find(x=>x.id==='demo-not-product-version').answer['zh-CN'],/不代表原生应用支持中文/);
});
for(const prefix of prefixes)test((prefix||'en/') + ': internal links resolve locally; deleted Decision Guides stay deleted',()=>{
  for(const page of [...names.filter(x=>x!=='quiet-form'&&x!=='news'),'ims']){
    const file=prefix+page+'.html',html=read(file);
    for(const [,href] of html.matchAll(/<a\b[^>]*href="([^"]+)"/g)){
      if(/^(?:[a-z][\w+.-]*:|\/\/|#)/i.test(href))continue;
      const target=new URL(href.replaceAll('&amp;','&'),new URL(file,root));target.search='';target.hash='';
      if(target.pathname.endsWith('/'))target.pathname+='index.html';
      assert.ok(existsSync(target),file+' → '+href);
      assert.doesNotMatch(href,/one-time-purchase-inventory-software|inventory-software-with-source-code|self-hosted-inventory-management-software|small-business-inventory-management-software/);
    }
  }
});
for(const [path,prefix] of [['/contact.html',''],['/ja/contact.html','../'],['/zh/contact.html','../']])test(path+': policy merge loads the locale-correct file and preserves duplicate precedence',async()=>{
  const calls=[],base={faq:[{id:'same',answer:'base'}]},extra={faq:[{id:'same',answer:'extra'},{id:'new'}]};
  const window={fetch:async url=>{calls.push(url);return new Response(JSON.stringify(calls.length===1?base:extra));}};
  runInNewContext(read('faq-policy-merge.js'),{window,location:{pathname:path},Response,JSON,Date,Set,console});
  const response=await window.fetch(prefix+'content/faq-content.json');
  assert.ok(calls[1].startsWith(prefix+'content/faq-policy-additions.json?'));
  assert.deepEqual((await response.json()).faq,[{id:'same',answer:'base'},{id:'new'}]);
});
test('shared FAQ renderer retains static content on fetch failure/incomplete Chinese translations; no new endpoint, tracking or persistence',()=>{
  const js=read('faq-cms.js');
  assert.match(js,/readPublishedContent\(\);renderCategories\(\);filter\(\)/);
  assert.match(js,/published content retained/);assert.match(js,/LANG==='zh-CN'&&next.faq.some/);
  assert.match(js,/if\(changed\)/);assert.match(js,/aria-pressed/);assert.match(js,/CSS.escape/);
  assert.doesNotMatch(js,/https?:\/\/|method:\s*['"]POST|navigator\.|localStorage|sessionStorage|sendBeacon|XMLHttpRequest/);
});
test('visual design except approved W01 CTA, native demo operations, CMS editing/auth, contact submission and commerce boundaries are byte-preserved',()=>{
  for(const file of ['gallery-pages.css','quiet-form.css','quiet-pages.css','license.css','faq-v38.css',
    'demo-v1.js','quiet-form.js','site.js','contact-direct.js','contact-config.js','quiet-customer.js',
    'cms-content.js','cms-content-ja.js',
    'worker/src/index-v14.js','robots.txt'])assert.equal(normalized(file.startsWith('cms-content')?withoutW05CmsBridge(read(file)):read(file)),normalized(retired(file,applyReviewedUiChanges(file,applyW01ProductCta(file,before(file))))),file);
});

test('the current FAQ explains the recording, rules out trials and retains all scope caveats',()=>{
  const item=data.faq.find(entry=>entry.id==='demo-not-product-version');
  assert.ok(item);
  assert.deepEqual([item.category,item.subcategory,item.highFrequency],['status','development',false]);
  const cases=[
    ['ja','ja/',/デモや体験版はありません。体験版の提供予定もありません。.*概要.*映像.*正式版の機能.*更新履歴.*セキュリティ対応実績.*提供実績/,/現在のIMSデモ|現在のデモは/],
    ['en','',/no interactive IMS demo or trial.*no plans to offer a trial.*Our Goals.*recording.*released product version.*update history.*security track record.*delivery record/i,/the current (?:IMS )?demo/i],
    ['zh-CN','zh/',/没有可操作的在线演示或试用版.*没有提供试用版的计划.*概览.*视频.*正式产品版本.*更新历史.*安全维护记录.*交付记录.*不代表原生应用支持中文/,/目前的(?: IMS )?演示/]
  ];
  for(const [lang,prefix,policy,stale] of cases) {
    const html=readFileSync(new URL(prefix+'contact.html',root),'utf8');
    assert.match(item.answer[lang],policy);
    assert.ok(html.includes(item.question[lang]) && html.includes(item.answer[lang]));
    assert.doesNotMatch(html,stale);
    assert.ok(item.keywords[lang].includes('IMS Starter Demo'));
  }
});
