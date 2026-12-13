import {beforeV8Text,beforeV8Module} from './v8_historical_fixture.mjs';
import {withStandaloneDemoRetired as retired} from "./standalone_demo_retirement_test_helpers.mjs";
import {priorJapaneseUpdatesHtml} from "./jpy_updates_test_helpers.mjs";
import {withoutW05BookCoverEditor} from "./w05_cover_editor_test_helpers.mjs";
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const {execApprovedNamingBaseline:execFileSync}=await beforeV8Module('scripts/approved_product_naming.mjs');
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import test from 'node:test';
const { renderQuietLicense }=await beforeV8Module('scripts/build_quiet_license.mjs');
const { renderQuietGoals }=await beforeV8Module('scripts/build_quiet_goals.mjs');
const { renderQuietNews }=await beforeV8Module('scripts/build_quiet_news.mjs');
const { renderQuietContact }=await beforeV8Module('scripts/build_quiet_contact.mjs');
const { renderQuietOrder }=await beforeV8Module('scripts/build_quiet_order.mjs');
const { renderQuietCustomer }=await beforeV8Module('scripts/build_quiet_customer.mjs');
import {applyApprovedContinuingUsePolicy} from './updates_continuing_use_copy.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pages = ['', 'ja/', 'zh/'].flatMap(locale =>
  ['license', 'goals', 'news', 'contact', 'order', 'customer'].map(name => `${locale}${name}.html`)
); // Intentional CMS workflow/copy changes are tested in the CMS suites.
// Baseline for this design-only renewal; overridable for future approved copy updates.
const baseline = process.env.QUIET_PAGES_BASE || 'e13457ad75068fa753b3f6dc6705d1aa1de2a61c';
const original = name => execFileSync('git', ['show', `${baseline}:${name}`], { cwd: root, encoding: 'utf8' });

for (const name of pages) {
  test(`${name}: content, scripts, links, conditions and SEO are unchanged`, () => {
    const html = withoutW05BookCoverEditor(name,beforeV8Text(name));
    let stripped = html
      .replace(/^  <link rel="stylesheet" href="(?:\.\.\/)?quiet-pages\.css\?v=[0-9A-Za-z._-]+">\n/m, '')
      .replace(/^  <script defer src="(?:\.\.\/)?quiet-contact\.js\?v=[0-9A-Za-z._-]+"><\/script>\n/m, '')
      .replace('class="quiet-page ', 'class="')
      .replace('<body class="quiet-page">', '<body>');
    if (name === 'zh/goals.html') stripped = stripped.replace('poster="../assets/', 'poster="assets/');
    if (name === 'customer.html') stripped = stripped.replace('href="index.html" aria-label="Baked Kale FDE"', 'href="index.html"');
    // Only the approved A01 class and presentation adapter differ from its original HTML.
    if (name === 'cms-admin.html') stripped = stripped
      .replace('<body class="admin-renewal">','<body>')
      .replace(',"cms-admin-view.js"','');
    const normalizeBuildKeys = source => source.replace(/([?&]v=)[0-9A-Za-z._-]+/g, '$1BUILD');
    const expected = name.endsWith('license.html')
      ? renderQuietLicense(original(name), name.includes('/') ? '../' : '')
        : name.endsWith('goals.html') ? renderQuietGoals(original(name))
        : name.endsWith('news.html') ? renderQuietNews(original(name))
        : name.endsWith('contact.html') ? renderQuietContact(original(name))
        : name.endsWith('order.html') ? renderQuietOrder(original(name),beforeV8Text(name.replace('order.html','index.html'))).replace(/^  <link rel="stylesheet" href="(?:\.\.\/)?quiet-pages\.css\?v=[0-9A-Za-z._-]+">\n/m,'').replace('class="quiet-page ','class="')
        : name.endsWith('customer.html') ? renderQuietCustomer(name.startsWith('ja/')?'ja':name.startsWith('zh/')?'zh':'en',beforeV8Text(name.replace('customer.html','index.html'))).replace(/^  <link rel="stylesheet" href="(?:\.\.\/)?quiet-pages\.css\?v=[0-9A-Za-z._-]+">\n/m,'').replace('class="quiet-page ','class="') : original(name);
    assert.equal(normalizeBuildKeys(name === "ja/license.html" ? priorJapaneseUpdatesHtml(stripped) : stripped), normalizeBuildKeys(retired(name,applyApprovedContinuingUsePolicy(name,expected))));
    assert.equal((html.match(/quiet-pages\.css/g) || []).length, 1);
  });
}

test('SEO configuration and route inventory are unchanged', () => {
  for (const name of ['robots.txt', 'content/zh-translations.json']) {
    assert.equal(name.endsWith('.json') ? beforeV8Text(name) : readFileSync(path.join(root, name), 'utf8'), retired(name,original(name)), name);
  }
  // The repository requires commit-derived lastmods for modified HTML.
  const withoutDates = xml => xml.replace(/<lastmod>[^<]+<\/lastmod>/g, '<lastmod></lastmod>');
  const current = beforeV8Text('sitemap.xml');
  const lp = /  <url>\n    <loc>https:\/\/kale1205\.github\.io\/fde-site\/ja\/lp\/(?:service\.html)?<\/loc>\n    <lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>\n    <changefreq>(?:weekly|monthly)<\/changefreq>\n    <priority>0\.[89]<\/priority>\n  <\/url>\n/g;
  const admitted = [...current.matchAll(lp)].map(m => m[0].match(/<loc>([^<]+)<\/loc>/)[1]);
  assert.deepEqual(admitted, ['https://kale1205.github.io/fde-site/ja/lp/', 'https://kale1205.github.io/fde-site/ja/lp/service.html']);
  assert.equal(withoutDates(current.replace(lp,'')), withoutDates(retired('sitemap.xml',original('sitemap.xml'))));
});

test('shared theme stays scoped and keeps selection stationary', () => {
  const css = readFileSync(path.join(root, 'quiet-pages.css'), 'utf8');
  assert.match(css, /\.quiet-page \.license-plan-switcher \{ position: static/);
  assert.match(css, /\.quiet-page \.license-decision \{ position: static/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /data-selected-plan=plus\] \.license-matrix tr > :nth-child\(2\)/);
  assert.match(css, /data-selected-plan=license\] \.license-matrix tr > :nth-child\(3\)/);
  assert.doesNotMatch(css, /url\(['"]?https?:/);
});

test('language picker accessible name contains its visible language', () => {
  const runtime = readFileSync(path.join(root, 'gallery-ui.js'), 'utf8');
  assert(runtime.includes('languageButton.setAttribute("aria-label", `${text.chooseLanguage}: ${localeNames[localeKey]}`)'));
});

test('mobile shortcuts never select a language alternate as the local contact destination', () => {
  const runtime = readFileSync(path.join(root, 'gallery-ui.js'), 'utf8');
  const definition = runtime.match(/const byHref = ([^\n]+);/)[1];
  for (const locale of ['en', 'ja', 'zh']) {
    const link = (href, alternate = false) => ({ getAttribute: name => name === 'href' ? href : null, hasAttribute: name => name === 'hreflang' && alternate });
    const localContact = link('contact.html');
    const originalLinks = [link('index.html'), link('../contact.html', true), link('../zh/contact.html', true), localContact];
    const find = Function('originalLinks', `return ${definition}`)(originalLinks);
    assert.equal(find('contact.html'), localContact, locale);
  }
});
