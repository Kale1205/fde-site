import {shareImage} from './social_share_metadata.mjs';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(path.join(root, p), 'utf8');
for (const prefix of ['', 'ja/']) {
  const home = read(prefix + 'ims.html');
  assert.match(home, /class="ims-jump" href="#license-plus"/);

  assert.doesNotMatch(home, /href="#preview-panel"/);
  assert.doesNotMatch(home, /gallery-pages\.css\?v=/);
  assert.equal((home.match(/data-brand-character/g)||[]).length,1);
  assert.match(home, /quiet-form\.css\?v=/);
  if (prefix === 'ja/') {
    assert.match(home, /<ims-pc-demo\b/);
    assert.match(home, /ims-cm-embed-v9\.js/);
    assert.match(home, /class="v6-footer-brand"/);
  } else {
    assert.match(home, /class="ims-jump" href="#receiving"/);
    assert.match(home, /id="receiving"/);
    assert.match(home, /href="goals\.html#layered-desk"/);
    assert.match(home, /href="assets\/ims-v1-operation-en\.mp4"/);
    assert.equal(home.match(/class="v6-footer-brand"/g)?.length, 1);
    assert.doesNotMatch(home, /imsDemoRoot|demoOperationForm|motion-demo|demo-v1\.js|quiet-form\.js/);
    assert.match(home, /No trial version is planned/);
  }
  assert.doesNotMatch(home, /Explore freely|触って確認|Real interface/);
  for (const name of ['ims.html', 'goals.html', 'license.html', 'contact.html']) {
    const html = read(prefix + name);
    assert.match(html, /gallery-ui\.css\?v=/);
    assert.ok(html.includes(prefix ? '概要' : 'Our Goals'));
  }
  const why = read(prefix + 'why.html');
  assert.match(why, /noindex,follow/);
  assert.match(why, /goals\.html#fde/);
  const goals = read(prefix + 'goals.html');
  assert.match(goals, /class="mission-chapter\b/);
  assert.match(goals, /class="mission-code"/);
  assert.match(goals, /ims-v1-operation-(?:en|ja)\.mp4/);
  assert.ok(goals.includes(`<meta property="og:image" content="${shareImage.imageUrl}">`));
  assert.ok(goals.includes('License Plus'));

  const license = read(prefix + 'license.html');
  assert.match(license, /class="license-document"/);
  assert.match(license, /class="license-matrix"/);
  assert.match(license, /data-license-plan="license"/);
  assert.match(license, /data-license-plan="plus"/);
  assert.match(license, /data-selected-plan="plus"/);
  assert.match(license, /class="matrix-symbol positive" aria-hidden="true">✓</);
  assert.match(license, /class="matrix-symbol" aria-hidden="true">—</);
  assert.match(license, /data-license-summary/);
  assert.doesNotMatch(license, /Decision guides|判断ガイド|#guides|license-guide/);
}
assert.ok(statSync(path.join(root, 'assets/night-lab-20260915.webp')).size < 70000);
assert.ok(read('ims.html').includes('Build your own app'));
assert.ok(read('ja/ims.html').includes('自社開発は、'));
assert.ok(read('ja/ims.html').includes('ゼロからじゃなくていい。'));
assert.match(read('gallery-ui.css'), /prefers-reduced-motion:\s*reduce/);
assert.match(read('gallery-ui.js'), /reducedMotion\.addEventListener\("change", \(\) =>/);
assert.match(read('gallery-ui.js'), /updateRow|stockButtons/);
assert.match(read('gallery-ui.js'), /mobile-nav-shortcuts/);
assert.match(read('gallery-ui.js'), /mobile-nav-backdrop/);
assert.match(read('gallery-ui.js'), /document\.body\.append\(backdrop, mobileNav\)/);
assert.match(read('gallery-ui.js'), /setTimeout\(\(\) => \{ if \(active === expected && run === focusRun\) setPanel\("", \{ instant: true \}\); \}, 0\)/);
assert.match(read('gallery-ui.js'), /data-license-plan/);
assert.match(read('gallery-ui.js'), /document\.body\.dataset\.selectedPlan = key/);
assert.match(read('gallery-ui.css'), /\.mobile-sheet/);
assert.match(read('gallery-ui.css'), /\.mobile-nav-backdrop\s*\{[\s\S]*?z-index:\s*1000/);
assert.match(read('gallery-ui.css'), /\.mobile-nav\.mobile-sheet\s*\{[\s\S]*?z-index:\s*1010/);
assert.match(read('license.css'), /\.license-plan-switcher/);
assert.match(read('license.css'), /\.license-plan-switcher\s*\{[^}]*display:\s*grid/);
assert.doesNotMatch(read('license.css'), /\.license-plan-switcher\s*\{[^}]*position:\s*sticky/);
const localizedPages = [
  'index.html', 'ims.html', 'license.html', 'goals.html', 'contact.html', 'order.html',
];
for (const prefix of ['', 'ja/', 'zh/']) {
  for (const name of [
    'one-time-purchase-inventory-software.html',
    'inventory-software-with-source-code.html',
    'self-hosted-inventory-management-software.html',
    'small-business-inventory-management-software.html',
  ]) assert.equal(existsSync(path.join(root, prefix + name)), false, `${prefix + name} must stay removed`);
}
const comparisonExpectations = [
  ['ims.html', 'Excel, SaaS, or a system you can shape?', 'Typical cloud inventory SaaS'],
  ['ja/ims.html', 'Excel・SaaS・IMSの違い', '一般的なクラウド型在庫管理SaaS'],
  ['zh/ims.html', 'Excel、SaaS，还是可以自行调整的系统？', '一般的云端库存管理 SaaS'],
];
for (const [name, heading, cloudLabel] of comparisonExpectations) {
  const html = read(name);
  const fit = name === 'ja/ims.html' ? ',viewport-fit=cover' : '';
  assert.match(html, new RegExp('<meta name="viewport" content="width=device-width,\\s*initial-scale=1' + fit + '">'));
  if (/<body\b[^>]*class="gallery-page quiet-home(?:\s|")/.test(html)) {
    const comparison = html.split('id="plans"')[1].split('</section>')[0];
    assert.equal(comparison.match(/<article class="ims-plan"/g)?.length,2);
    assert.equal(comparison.match(/class="ims-action"/g)?.length,2);
    assert.match(comparison, /href="contact\.html#contactForm"/);
    assert.match(comparison, /href="license\.html\?plan=license#comparison"/);
    assert.match(comparison, /href="license\.html#comparison"/);
    assert.match(html,/class="updates-strip"/);
    assert.doesNotMatch(html,/class="workflow-band|class="research-sheet|class="comparison-guides|class="source-guides/);
    continue;
  }
  const storyStart = html.indexOf('<section class="story-section');
  const comparisonStart = html.indexOf('<section class="operating-comparison');
  const plansStart = html.indexOf('<section class="offers');
  assert.ok(comparisonStart > storyStart, `${name}: comparison must follow the starting-point story`);
  assert.ok(comparisonStart < plansStart, `${name}: comparison must replace the development-notes position before plans`);
  const story = html.slice(storyStart, comparisonStart);
  const comparison = html.slice(comparisonStart, plansStart);
  assert.ok(comparison.includes(heading));
  assert.ok(comparison.includes(cloudLabel));
  assert.doesNotMatch(story, /class="text-link"|inventory-software-with-source-code\.html/);
  assert.doesNotMatch(html, /class="workflow-band|class="research-sheet|class="comparison-guides|class="source-guides/);
  assert.doesNotMatch(comparison, /class="comparison-legend|class="comparison-notes/);
  assert.match(comparison, /<table class="comparison-table">[\s\S]*?<caption>[^<]+<\/caption>[\s\S]*?<thead>[\s\S]*?<tbody>/);
  assert.equal(comparison.match(/<th scope="col"/g)?.length, 4);
  assert.equal(comparison.match(/<th scope="row"/g)?.length, 6);
  assert.equal(comparison.match(/class="comparison-symbol/g)?.length, 18);
  assert.equal(comparison.match(/class="fde-column"><span class="comparison-symbol positive"/g)?.length, 6);
  assert.match(comparison, /role="region" aria-labelledby="operating-model-title" tabindex="0"/);
  for (const href of [
    'one-time-purchase-inventory-software.html',
    'inventory-software-with-source-code.html',
    'self-hosted-inventory-management-software.html',
    'small-business-inventory-management-software.html',
  ]) assert.doesNotMatch(html, new RegExp(`href="${href}"`));
}
const comparisonCss = read('gallery-ui.css');
assert.match(comparisonCss, /\.comparison-table-scroll\s*\{[^}]*overflow-x:\s*auto/);
assert.match(comparisonCss, /@media \(max-width:\s*980px\)[\s\S]*?\.comparison-table thead th:first-child\s*\{[^}]*position:\s*sticky/);
assert.match(comparisonCss, /@media \(max-width:\s*980px\)[\s\S]*?\.comparison-table tbody th\s*\{[^}]*position:\s*sticky/);
assert.match(comparisonCss, /@media \(max-width:\s*760px\)[\s\S]*?\.comparison-table\s*\{[^}]*min-width:\s*760px/);
assert.doesNotMatch(comparisonCss, /comparison-legend|comparison-notes|source-guides/);
for (const name of localizedPages) {
  const html = read(`zh/${name}`);
  assert.match(html, /<html lang="zh-CN"(?: data-ims-chrome="v6" data-v7-shared-nav)?>/);
  assert.match(html, /hreflang="en"/);
  assert.match(html, /hreflang="ja"/);
  assert.match(html, /hreflang="zh-CN"/);
}
const zhLicense = read('zh/license.html');
assert.match(zhLicense, /<html lang="zh-CN"(?: data-ims-chrome="v6" data-v7-shared-nav)?>/);
assert.ok(zhLicense.includes('您想从哪一种方案开始？'));
assert.ok(zhLicense.includes('用于签约方自身业务的许可'));
assert.ok(zhLicense.includes('本产品仅供签约方用于自身业务。'));
assert.ok(zhLicense.includes('个人（包括个体工商户）和法人'));
assert.doesNotMatch(zhLicense, /选择指南|#guides|license-guide/);
assert.match(zhLicense, /hreflang="en"/);
assert.match(zhLicense, /hreflang="ja"/);
assert.match(zhLicense, /hreflang="zh-CN"/);
assert.doesNotMatch(read('gallery-ui.js'), /localStorage|fetch\(/);
console.log('Source-led redesign copy, static preview, locale and motion contracts passed.');
