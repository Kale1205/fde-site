import {beforeV8Text,beforeV8Module} from './v8_historical_fixture.mjs';
import {withStandaloneDemoRetired as retired} from "./standalone_demo_retirement_test_helpers.mjs";
import {withJapaneseImsSearchPresentation} from "./jp_search_presentation.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {execFileSync}=await beforeV8Module('scripts/reviewed_snapshot_test_helpers.mjs');
import {normalizeHistoricalPresentation as normalize} from './approved_motion_test_helpers.mjs';
import {applyReviewedZhSearchMetadata} from './zh_search_metadata_test_helpers.mjs';
const {renderNewsPage}=await beforeV8Module('news-renderer.js');
const {renderCurrentFaqFixture}=await beforeV8Module('scripts/faq_content_test_helpers.mjs');
import {applyApprovedContinuingUsePolicy} from './updates_continuing_use_copy.mjs';
import {applyApprovedInitialReleaseScope} from './initial_release_copy.mjs';
const root=new URL('../',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');
// Keep the approved shared News images/CMS removal from merged PR #97.
// This PR must only change the three reviewed Chinese metadata values.
const baseline=file=>execFileSync('git',['show',`8e66ae7baece27e7ad75678ee3b8416a27ffae3c:${file}`],{cwd:root,encoding:'utf8'});
const descriptions={
 'zh/index.html':'比较两款开发中的产品。IMS License 适合餐饮店等企业直接使用，按月订阅并包含更新。IMS License Plus 计划提供源代码，方便企业按业务流程开发自用应用。首个版本面向 Windows。',
 'zh/license.html':'比较开发中的 IMS License 与 License Plus：了解使用权、源代码范围、维护责任、使用限制及价格状态。'
};
for(const [file,copy] of Object.entries(descriptions)){
 test(`${file}: search and sharing accurately describe the inventory product`,()=>{
  const html=read(file.replace('/index.html','/ims.html'));
  for(const attribute of ['name="description"','property="og:description"'])assert(html.includes(`<meta ${attribute} content="${copy}">`));
  assert.doesNotMatch(copy,/工作清单|Plus码|发展之中/);
 });
}
test('all visible page content, price, commerce, metadata links and schema stay exact',()=>{
 const strip=html=>normalize(html).replace(/^.*<meta (?:name="description"|property="og:description"|property="og:locale(?::alternate)?")[^>]+>\s*\n/gm,'');
 for(const file of ['zh/index.html','zh/license.html'])assert.equal(strip(beforeV8Text(file)),strip(retired(file,applyApprovedContinuingUsePolicy(file,applyApprovedInitialReleaseScope(file,baseline(file))))),file);
 for(const file of ['index.html','license.html','ja/index.html','ja/license.html','zh/contact.html','zh/order.html','zh/customer.html','robots.txt'])assert.equal(normalize(beforeV8Text(file)),normalize(retired(file,withJapaneseImsSearchPresentation(file,applyApprovedContinuingUsePolicy(file,renderCurrentFaqFixture(file,applyApprovedInitialReleaseScope(file,baseline(file))))))),file);
 assert.equal(normalize(beforeV8Text('zh/news.html')),normalize(renderNewsPage(baseline('zh/news.html'),JSON.parse(beforeV8Text('content/site-content.json')),read('build-version.txt').trim())),'Chinese News keeps its layout/SEO and renders current reviewed content');
});
test('translation dictionary changes only the three reviewed metadata values',()=>{
 const current=JSON.parse(beforeV8Text('content/zh-translations.json'));
 const expected=JSON.parse(applyApprovedInitialReleaseScope('content/zh-translations.json',applyReviewedZhSearchMetadata('content/zh-translations.json',baseline('content/zh-translations.json'))));
 assert.deepEqual(current,JSON.parse(retired('content/zh-translations.json',JSON.stringify(expected,null,2)+'\n')));
});
test('historical fixture accommodation accepts exactly the same reviewed metadata changes',()=>{
 for(const file of ['zh/index.html','zh/license.html','content/zh-translations.json']){
  const expected=retired(file,applyApprovedContinuingUsePolicy(file,applyApprovedInitialReleaseScope(file,applyReviewedZhSearchMetadata(file,baseline(file)))));
  if(file.endsWith('.json'))assert.deepEqual(JSON.parse(beforeV8Text(file)),JSON.parse(expected),file);
  else assert.equal(normalize(expected),normalize(beforeV8Text(file)),file);
  assert.equal(applyReviewedZhSearchMetadata(file,beforeV8Text(file)),beforeV8Text(file),'idempotent');
 }
});
test('fixture accommodation cannot hide unrelated copy, routes, schema or unknown metadata',()=>{
 for(const file of ['zh/index.html','zh/license.html','index.html','content/zh-translations.json']){
  const changed=read(file)+'\n<!-- unrelated content must remain detectable -->';
  assert.equal(applyReviewedZhSearchMetadata(file,changed),changed);
 }
 const unknown='<meta name="description" content="Unreviewed change"><link rel="canonical" href="https://example.invalid/"><script type="application/ld+json">{"name":"Different"}</script>';
 for(const file of ['zh/index.html','zh/license.html'])assert.equal(applyReviewedZhSearchMetadata(file,unknown),unknown);
});
