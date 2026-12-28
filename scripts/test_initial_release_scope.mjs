import {licenseeLabels,withLicenseeCopy} from './faq_content_test_helpers.mjs';
import {beforeV8Text,beforeV8Module} from './v8_historical_fixture.mjs';
import {withStandaloneDemoRetired as retired} from "./standalone_demo_retirement_test_helpers.mjs";
import {priorJapaneseUpdatesFaq,priorJapaneseUpdatesHtml} from "./jpy_updates_test_helpers.mjs";
const {approveFaqDocument,approveUsdCopy}=await beforeV8Module('price-policy.js');
import {applyCmsMemoryKey} from './cms_config_test_helpers.mjs';
import {applyReviewedUiChanges} from './focus_test_helpers.mjs';
import {applyReviewedZhSearchMetadata} from './zh_search_metadata_test_helpers.mjs';
import {withoutW05BookCoverEditor} from "./w05_cover_editor_test_helpers.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {execFileSync}=await beforeV8Module('scripts/reviewed_snapshot_test_helpers.mjs');
import {releaseCopy} from './release_notice_policy.mjs';
import {applyApprovedInitialReleaseScope, initialReleaseCopy, initialScopeFaqAnswers} from './initial_release_copy.mjs';
import {normalizeHistoricalPresentation as normalizeAssetBuildKeys} from './approved_motion_test_helpers.mjs';
const {applyApprovedMultilingualContent}=await beforeV8Module('scripts/multilingual_content_copy.mjs');
import {applyW02PurchaseCta} from './w02_purchase_cta.mjs';
import {applyW01ProductCta} from './w01_product_cta_test_helpers.mjs';
import {applyW04LayeredMotion} from './w04_layered_motion.mjs';
const {applyW05BookNews}=await beforeV8Module('scripts/w05_book_news_test_helpers.mjs');
import {applyApprovedContinuingUsePolicy} from './updates_continuing_use_copy.mjs';

const root = new URL('../', import.meta.url);
const baseline = 'd6ab9132810381668d72c9eff7664a87db0a9be1';
const read = file => priorJapaneseUpdatesFaq(file,withoutW05BookCoverEditor(file,readFileSync(new URL(file,root),'utf8')));
const before = file => { const old=applyW02PurchaseCta(file,execFileSync('git', ['show', baseline + ':' + file], {cwd:root, encoding:'utf8'})); return file==='contact-config.js'?applyCmsMemoryKey(old):applyReviewedZhSearchMetadata(file,/^(?:ja\/|zh\/)?goals\.html$/.test(file)?applyW04LayeredMotion(old):applyW05BookNews(file,old)); };
const normalize = source => normalizeAssetBuildKeys(source.trimEnd());
const pages = ['', 'ja/', 'zh/'].flatMap(prefix =>
  ['index','quiet-form','license','order','goals','news','contact','customer'].map(page => prefix + page + '.html')
).concat(['overview.html','products.html']); // CMS has its own draft/PR behavior suite.
const prices = source => priorJapaneseUpdatesHtml(source).match(/(?:¥|\$)\s?\d[\d,.]*/g) || [];
const controls = source => [...source.matchAll(/<(?:a|button|input|select|textarea|form)\b[^>]*>/g)].map(m=>m[0]);
const outsideFaq = source => source.replace(/<div id="cmsFaqList">[\s\S]*?<\/div><div id="faqEmpty"/, '<div id="faqEmpty"');

for (const file of pages) {
  test(file + ': only scoped public copy changes; metadata, prices, links and controls stay intact', () => {
    const current = priorJapaneseUpdatesFaq(file,withoutW05BookCoverEditor(file,beforeV8Text(file))), previous = retired(file,before(file));
    assert.equal(normalize(current), normalize(applyApprovedContinuingUsePolicy(file,applyApprovedMultilingualContent(file,applyApprovedInitialReleaseScope(file, previous)))));
    assert.equal(applyApprovedInitialReleaseScope(file, current), current, 'idempotent migration');
    assert.equal(normalize(current.match(/<head>[\s\S]*?<\/head>/)?.[0] || ''),
      normalize(applyApprovedMultilingualContent(file,previous).match(/<head>[\s\S]*?<\/head>/)?.[0] || ''), 'metadata preserved; Chinese now uses the same FAQ script');
    assert.deepEqual(prices(outsideFaq(current)), prices(outsideFaq(previous)));
    assert.deepEqual(controls(outsideFaq(current)), controls(outsideFaq(previous)));
  });
}

test('Japanese IMS FAQ explains the launch target, trial availability and first month pricing together', () => {
  const html = read('ja/ims.html');
  const answer = html.match(/<summary>今すぐ購入や試用はできますか？<\/summary><p>(.*?)<\/p>/)?.[1];
  assert.ok(answer, 'purchase and trial FAQ must have an answer');
  assert.match(answer, /購入や試用はできません/);
  assert.match(answer, /2027年3月1日の発売を目標/);
  assert.match(answer, /発売日は確定しておらず、変更になる場合があります/);
  assert.match(answer, /体験版の提供予定はありません/);
  assert.match(answer, /href="goals\.html#layered-desk"/);
  assert.match(answer, /IMS License.*発売後の契約初月を無料/);
});

const expectedTarget = {
  en: 'Target launch: March 1, 2027',
  ja: '発売目標：2027年3月1日',
  zh: '目标发布日期：2027年3月1日',
};
const oldTarget = /November 1, 2026|2026年11月1日|January\s+(?:\d+,\s*)?2027|2027\s*年\s*0?1\s*月|2027-01-\d{2}/i;

test('Japanese entrance metadata and Excel guide stay aligned with the unconfirmed IMS target', () => {
  for (const file of ['ja/index.html', 'ja/guide/excel-inventory.html']) {
    const html = read(file);
    assert.match(html, /2027年3月1日の発売を目標に開発中/);
    assert.doesNotMatch(html, oldTarget);
  }
  assert.match(read('ja/guide/excel-inventory.html'), /現在は購入・試用できません/);
});

for (const [locale,prefix] of [['en',''],['ja','ja/'],['zh','zh/']]) {
  const copy = initialReleaseCopy[locale];
  test(locale + ': purchase surfaces show the same provisional target date', () => {
    const target = releaseCopy[locale].date;
    assert.equal(target, expectedTarget[locale]);
    for (const page of ['ims','license','order']) {
      const html = read(prefix + page + '.html');
      assert.equal(html.split(target).length, 2, page);
      assert.doesNotMatch(html, oldTarget);
      if (page === 'ims' && locale === 'en') assert.match(html, /aiming for March 1, 2027, but the launch date is unconfirmed/);
      if (page === 'ims' && locale === 'zh') assert.match(html, /目标是 2027 年 3 月 1 日发布，具体日期和优惠时间尚未确定/);
    }
    for (const page of ['index','goals','contact','customer']) {
      assert.ok(!read(prefix + page + '.html').includes(target), 'no extra release notices');
    }
  });
  test(locale + ': visible terms and order copy explain Windows-only launch support, later iOS/iPadOS plans, unsupported macOS and restore gate', () => {
    for (const page of ['license','order']) {
      const html = read(prefix + page + '.html');
      assert.ok(html.includes(`<span data-initial-release-scope>${copy.scope}</span>`));
      assert.ok(html.includes(`<span data-restore-release-gate>${copy.restore}</span>`));
      assert.equal((html.match(/data-initial-release-scope/g)||[]).length, 1);
      assert.equal((html.match(/data-restore-release-gate/g)||[]).length, 1);
      assert.match(copy.scope,/Windows/);
      assert.match(copy.scope,/iOS/);
      assert.match(copy.scope,/iPadOS/);
      assert.match(copy.scope,/macOS/);
      assert.doesNotMatch(html, /<form|data-buy|stripe\.com|order\.js/);
    }
  });
  test(locale + ': catalogs distinguish recordings from native app availability', () => {
    for (const page of ['ims']) {
      const html = read(prefix + page + '.html');
      if (prefix === 'ja/' && page === 'ims') {
        assert.match(html, /<ims-pc-demo\b/);
        assert.match(html, /紹介CM（画面イメージ）/);
        assert.match(html, /架空データです/);
        assert.match(html, /初回はWindows向け/);
      } else {
        assert.ok(html.includes(`<strong>${copy.nativeTitle}</strong>`));
        assert.ok(html.includes(`<p>${copy.nativeScope}</p>`));
        assert.ok(!html.includes(copy.preview));
        assert.match(html,/href="goals\.html#layered-desk"/);
        assert.doesNotMatch(html,/demoOperationForm|imsDemoRoot|motion-demo/);
      }
      assert.doesNotMatch(html, /Only available in the real product|実製品だけに含まれること|仅供实际产品使用|signed Local\/LAN|署名付きLocal\/LAN/);
    }
  });
}

test('historical FAQ migration changes only three answers; keep legal permissions separate from technical support', () => {
  const previousSource=applyApprovedMultilingualContent('content/faq-content.json',before('content/faq-content.json'));
  const fixture=applyApprovedMultilingualContent('content/faq-content.json',applyApprovedInitialReleaseScope('content/faq-content.json', before('content/faq-content.json')));
  const current = JSON.parse(fixture), previous = JSON.parse(previousSource);
  assert.deepEqual({...current,faq:null},{...previous,faq:null});
  assert.deepEqual(current.faq.map(item=>item.id),previous.faq.map(item=>item.id));
  for (const item of current.faq) {
    const old = previous.faq.find(x=>x.id===item.id);
    if (initialScopeFaqAnswers[item.id]) {
      assert.deepEqual({...item,answer:null,keywords:null,synonyms:null},{...old,answer:null,keywords:null,synonyms:null});
      for(const [locale,answer] of Object.entries(initialScopeFaqAnswers[item.id]))assert.equal(item.answer[locale],answer);
    } else assert.deepEqual(item, old);
  }
  // These existing product-scope facts remain protected even as ordinary FAQ
  // records are added, edited or deleted through reviewed CMS pull requests.
  const live=JSON.parse(read('content/faq-content.json'));
  current.subcategories.entity.label=licenseeLabels;
  assert.deepEqual({...live,faq:null},{...current,faq:null},'FAQ editing does not change taxonomy or schema metadata');
  for(const [id,answers] of Object.entries(initialScopeFaqAnswers)){
    const item=live.faq.find(entry=>entry.id===id);
    assert.ok(item,`protected product-scope FAQ is missing: ${id}`);
    for(const [locale,answer] of Object.entries(answers))assert.equal(item.answer[locale],withLicenseeCopy(id,answer.replaceAll('購入した','契約した').replaceAll('購入法人','契約法人').replaceAll('purchasing','licensed').replaceAll('购买法人','签约法人')),`${id}/${locale}: product scope requires separate approval`);
  }
  assert.equal(priorJapaneseUpdatesFaq('content/faq-policy-additions.json',beforeV8Text('content/faq-policy-additions.json')),approveFaqDocument('content/faq-policy-additions.json',applyApprovedContinuingUsePolicy('content/faq-policy-additions.json',applyApprovedMultilingualContent('content/faq-policy-additions.json',before('content/faq-policy-additions.json')))));
});

test('Chinese dictionary translates the complete public scope and does not restore retired demo capability claims', () => {
  const dictionary = JSON.parse(beforeV8Text('content/zh-translations.json'));
  const expected=JSON.parse(retired('content/zh-translations.json',applyApprovedMultilingualContent('content/zh-translations.json',applyApprovedInitialReleaseScope('content/zh-translations.json', before('content/zh-translations.json')))));
  assert.deepEqual(dictionary,expected);
  for (const key of ['scope','restore','nativeTitle','nativeScope','preview']) assert.equal(dictionary[initialReleaseCopy.en[key]],initialReleaseCopy.zh[key]);
  assert.ok(!dictionary['Only available in the real product']);
});

test('retiring the standalone demo leaves no launcher, demand collection or tracking', () => {
  const source = read('site.js');
  assert.equal(source, retired('site.js',before('site.js')));
  assert.doesNotMatch(source,/demo\.html|addDemoDemandCallout|source=web-demo|navigator\.(?:userAgent|platform)|deviceMemory|fetch\(|localStorage|sessionStorage|WebSocket/);
});
test('visual styles except approved W01 CTA, demo operations, authentication, commerce gates, news and robots remain unchanged', () => {
  for (const file of ['gallery-pages.css','quiet-form.css','quiet-pages.css','license.css','styles.css','responsive.css',
    'demo-v1.js','quiet-form.js','contact-config.js','contact-direct.js','quiet-customer.js',
    'worker/src/index-v14.js','robots.txt']) {
    assert.equal(normalize(read(file)),normalize(applyReviewedUiChanges(file,applyW01ProductCta(file,before(file)))),file);
  }
});
