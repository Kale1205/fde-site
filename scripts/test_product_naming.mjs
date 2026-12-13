import {beforeV8Text,beforeV8Module} from './v8_historical_fixture.mjs';
import {withStandaloneDemoRetired as retired} from "./standalone_demo_retirement_test_helpers.mjs";
import {withJapaneseImsSearchPresentation} from "./jp_search_presentation.mjs";
import {applyCmsMemoryKey} from './cms_config_test_helpers.mjs';
import {applyReviewedUiChanges} from './focus_test_helpers.mjs';
import {applyReviewedZhSearchMetadata} from './zh_search_metadata_test_helpers.mjs';
import {withoutW05BookCoverEditor} from "./w05_cover_editor_test_helpers.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {execFileSync}=await beforeV8Module('scripts/reviewed_snapshot_test_helpers.mjs');
import {applyApprovedProductNaming} from './approved_product_naming.mjs';
import {applyApprovedOptionalUpdates} from './optional_updates_copy.mjs';
import {normalizeHistoricalPresentation as normalizeAssetBuildKeys} from './approved_motion_test_helpers.mjs';
import {applyApprovedInitialReleaseScope} from './initial_release_copy.mjs';
const {applyApprovedMultilingualContent}=await beforeV8Module('scripts/multilingual_content_copy.mjs');
import {readFaqMigrationFixture} from './faq_content_test_helpers.mjs';
import {applyApprovedContinuingUsePolicy} from './updates_continuing_use_copy.mjs';
import {applyW02PurchaseCta} from './w02_purchase_cta.mjs';
import {applyW04LayeredMotion} from './w04_layered_motion.mjs';
const {applyW05BookNews}=await beforeV8Module('scripts/w05_book_news_test_helpers.mjs');

const root = new URL('../', import.meta.url);
const read = file => withoutW05BookCoverEditor(file,readFileSync(new URL(file,root),'utf8'));
const baseline = 'e1ebe999d2acbbf7edc211688a51894eaf7b60a6';
const previous = file => { const old=applyW02PurchaseCta(file,execFileSync('git', ['show', `${baseline}:${file}`], {cwd:root, encoding:'utf8'})); return applyReviewedZhSearchMetadata(file,/^(?:ja\/|zh\/)?goals\.html$/.test(file)?applyW04LayeredMotion(old):applyW05BookNews(file,old)); };
const pages = ['', 'ja/', 'zh/'].flatMap(prefix =>
  ['index', 'license', 'goals', 'news', 'contact', 'order', 'customer', 'quiet-form'].map(page => `${prefix}${page}.html`)
).concat(['overview.html', 'products.html']); // CMS has its own draft/PR behavior suite.

for (const file of pages) {
  test(`${file}: only approved product/operator naming and first-use expansion change`, () => {
    const html = withoutW05BookCoverEditor(file,beforeV8Text(file));
    assert.equal(normalizeAssetBuildKeys(html.trimEnd()), normalizeAssetBuildKeys(retired(file,withJapaneseImsSearchPresentation(file,applyApprovedContinuingUsePolicy(file,applyReviewedZhSearchMetadata(file,applyApprovedMultilingualContent(file,applyApprovedInitialReleaseScope(file, applyApprovedOptionalUpdates(file, applyApprovedProductNaming(previous(file))))))))).trimEnd()));
    assert.doesNotMatch(html, /FDE IMS/);
    assert.equal(applyApprovedProductNaming(html), html);
  });
}

for (const prefix of ['', 'ja/', 'zh/']) {
  test(`${prefix || 'en/'}: distinguish the operator, product names and abbreviation`, () => {
    const home = read(prefix + 'ims.html');
    const lead = home.match(/<p class="quiet-lead">([^<]+)<\/p>/)[1];
    assert.match(lead, /IMS[（ (]+Inventory Management System[）)]/);
    assert.equal((home.slice(home.indexOf('<body')).match(/Inventory Management System/g) || []).length, 1);
    assert.ok(home.indexOf(lead) < home.indexOf(prefix === 'ja/' ? '<section class="quiet-plans' : '<span>IMS</span>'));
    for (const plan of ['License', 'License Plus']) {
      assert.ok(home.includes(`<h2><span>IMS</span> <span>${plan}</span></h2>`));
      assert.match(read(prefix + 'order.html'), new RegExp(`<h2 id="order-product-[01]">IMS ${plan}</h2>`));
      assert.ok(read(prefix + 'contact.html').includes(`value="IMS ${plan}">IMS ${plan}</option>`));
    }
    const profile = read(prefix + 'contact.html').match(/<section class="business-profile">[\s\S]*?<\/section>/)[0];
    assert.match(profile, /class="business-profile-title">Baked Kale<\/h2>/);
    assert.equal((profile.match(/class="business-profile-item"/g) || []).length, 3);
    assert.match(profile, /FDE/); // The occupation is not a product name.
    assert.doesNotMatch(profile, /IMS|Planned products|提供予定商品|计划产品/);
    const graph = html => JSON.parse(html.match(/application\/ld\+json">\s*([\s\S]*?)<\/script>/)[1])['@graph'];
    assert.equal(graph(home).find(node => node['@type'] === 'Organization').name, 'Baked Kale');
    assert.equal(graph(home).find(node => node['@type'] === 'SoftwareApplication').name, 'IMS');
    assert.equal(graph(home).find(node=>node['@type']==='WebPage').url, 'https://kale1205.github.io/fde-site/'+prefix+'ims.html');
    const goals = read(prefix + 'goals.html');
    assert.ok(goals.includes('Forward Deployed Engineer'), 'Keep the existing FDE occupation explanation');
  });
}

test('CMS hydration and Chinese dictionary contain the same approved names', () => {
  for (const file of ['content/faq-content.json', 'content/zh-translations.json']) {
    const fixture=file==='content/faq-content.json'
      ? applyApprovedMultilingualContent(file,applyApprovedInitialReleaseScope(file,readFaqMigrationFixture(file)))
      : beforeV8Text(file);
    assert.deepEqual(JSON.parse(fixture), JSON.parse(retired(file,applyReviewedZhSearchMetadata(file,applyApprovedMultilingualContent(file,applyApprovedInitialReleaseScope(file, applyApprovedOptionalUpdates(file, applyApprovedProductNaming(previous(file)))))))));
    assert.doesNotMatch(read(file), /FDE IMS/);
    JSON.parse(read(file));
  }
});

test('naming does not change routing, privacy, commerce keys or operation code', () => {
  for (const file of ['robots.txt', 'contact-direct.js', 'contact-config.js',  'demo-v1.js', 'quiet-form.js', 'worker/src/index-v14.js']) {
    assert.equal(normalizeAssetBuildKeys(read(file)), normalizeAssetBuildKeys(applyReviewedUiChanges(file,file==='contact-config.js'?applyCmsMemoryKey(previous(file)):previous(file))), file);
  }
});
