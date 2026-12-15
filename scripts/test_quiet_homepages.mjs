import {beforeV8Text,beforeV8Module} from './v8_historical_fixture.mjs';
import {withJapaneseImsSearchPresentation} from "./jp_search_presentation.mjs";
import {priceBook,money} from '../price-policy.js';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {execApprovedNamingBaseline as execFileSync} from './approved_product_naming.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import test from 'node:test';
const { renderQuietHomepage }=await beforeV8Module('scripts/build_quiet_homepages.mjs');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const baseline = 'e13457ad75068fa753b3f6dc6705d1aa1de2a61c';
for (const [locale, directory] of Object.entries({en:'', ja:'ja/', zh:'zh/'})) {
  test(`${locale}: normal homepage matches the approved layout and preserves SEO`, async () => {
    const name = `${directory}index.html`;
    const html = beforeV8Text(name);
    const preview = withJapaneseImsSearchPresentation(name, beforeV8Text(directory + 'quiet-form.html'));
    const approvedBody = preview.slice(preview.indexOf('<body ')).replaceAll('quiet-form.html','index.html').replace(/href="([^"]*)index\.html"/g,(_,dir)=>`href="${dir||'./'}"`).trim();
    assert.equal(html.slice(html.indexOf('<body ')).replace(/<!-- FDE loading panel -->\n[\s\S]*?<!-- End FDE loading panel -->\n/g,'').trim(), approvedBody);
    assert.equal(html, await renderQuietHomepage(locale), 'generation is idempotent');
    assert.doesNotMatch(html, /noindex|quiet-form\.html|source-home|night-lab/);
    const original = withJapaneseImsSearchPresentation(name,execFileSync('git', ['show', `${baseline}:${name}`], {cwd:root,encoding:'utf8'}));
    for (const pattern of [/<title>[\s\S]*?<\/title>/, /<meta name="description"[^>]+>/, /<meta name="robots"[^>]+>/, /<link rel="canonical"[^>]+>/]) assert.equal(html.match(pattern)?.[0], original.match(pattern)?.[0]);
    assert.deepEqual([...html.matchAll(/<link rel="alternate"[^>]+>/g)].map(m=>m[0]), [...original.matchAll(/<link rel="alternate"[^>]+>/g)].map(m=>m[0]));
    const graph = value => JSON.parse(value.match(/<script type="application\/ld\+json">\s*([\s\S]*?)<\/script>/)[1])['@graph'];
    assert.deepEqual(graph(html),graph(original).filter(n=>n['@type']!=='FAQPage'));
    assert.equal((html.match(/<h1\b/g)||[]).length,1);
    assert.match(html,/quiet-form\.css\?v=/);
    assert.match(html,/demo-v1\.js\?v=/);
    assert.match(html,/quiet-form\.js\?v=/);
    for(const value of [...(locale==='ja'?(locale==='ja'?['¥49,800','¥99,800','¥4,900']:['$349','$699','$31','$62']):['$349','$699','$31','$62']),'2026']) assert(html.includes(value));
    for(const page of ['license','goals','news','contact']) assert(html.includes(`${page}.html`));
    const liveProduct=await readFile(path.join(root,directory,'ims.html'),'utf8');
    assert.match(liveProduct,/id="plans"/);
    assert.equal(liveProduct.match(/<article class="ims-choice">/g)?.length,2);
    assert.equal(liveProduct.match(/<article class="ims-plan" id="(?:license|license-plus)">/g)?.length,2);
    assert.match(liveProduct,locale === 'ja' ? /<ims-pc-demo\b/ : /href="goals\.html#layered-desk"/);
    assert.doesNotMatch(liveProduct,/<form[^>]+stripe|data-buy/);
    assert.doesNotMatch(html,/demo\.html|buy-button|stripe|checkout\.html|data-buy/);
  });
}

test('IMS keeps both product links available together on narrow screens', async () => {
  const [css, script] = await Promise.all(['campaign-prices.css', 'campaign-prices.js']
    .map(file => readFile(path.join(root, file), 'utf8')));
  assert.doesNotMatch(script, /ims-picker|\.inert\s*=|enableProductPicker/);
  assert.doesNotMatch(css, /\.ims-picker|scroll-snap-type/);
  for (const dir of ['ja', '', 'zh']) {
    const html = await readFile(path.join(root, dir, 'ims.html'), 'utf8');
    const lineup = html.split('<div class="ims-choices">')[1].split('<p class="ims-availability">')[0];
    assert.doesNotMatch(lineup, /<button|\s(?:inert|hidden)(?=[\s=>])/);
    assert.deepEqual([...lineup.matchAll(/class="ims-jump" href="([^"]+)"/g)].map(m => m[1]),
      ['#license', '#license-plus']);
  }
});

for (const [dir, locale, daily, custom, audience, scope] of [
  ['ja/', 'ja', 'そのまま使う', '自社向けに作る', '飲食店', '業務フロー'],
  ['', 'en', 'Use IMS as it comes', 'Build your own app', 'restaurants', 'workflows'],
  ['zh/', 'zh-CN', '直接使用', '开发企业自用应用', '餐饮店', '业务流程']
]) {
  test(`${locale}: catalog separates monthly use and customization, preserves URLs and keeps checkout closed`, async () => {
    const source = await readFile(path.join(root,dir,'ims.html'),'utf8');
    const canonical = 'https://kale1205.github.io/fde-site/' + dir + 'ims.html';
    assert.ok(source.includes(`<link rel="canonical" href="${canonical}">`));
    assert.ok(source.includes(`<meta property="og:url" content="${canonical}">`));
    for (const [lang,prefix] of [['ja','ja/'],['en',''],['zh-CN','zh/'],['x-default','']]) {
      assert.ok(source.includes(`hreflang="${lang}" href="https://kale1205.github.io/fde-site/${prefix}ims.html"`));
    }
    const graph=JSON.parse(source.match(/application\/ld\+json">\s*([\s\S]*?)<\/script>/)[1])['@graph'];
    const app=graph.find(x=>x['@type']==='SoftwareApplication');
    assert.equal(app.url,canonical);
    assert.equal(app.description,source.match(/name="description" content="([^"]+)"/)[1]);
    assert.ok(source.includes(`property="og:description" content="${app.description}"`));
    assert.doesNotMatch(app.audience.audienceType,/^(?:Small businesses|小規模企業|小型企业)$/i);
    const cards=source.split('<article class="ims-choice">').slice(1).map(s=>s.split('</article>')[0]);
    for (const term of [daily,audience,'Updates','href="#license"']) assert.ok(cards[0].includes(term),term);
    for (const term of [custom,scope,'License Plus','href="#license-plus"']) assert.ok(cards[1].includes(term),term);
    const plus=source.split('class="ims-plan" id="license-plus">')[1].split('</article>')[0];
    assert.match(plus,/href="contact\.html#contactForm"/);
    assert.match(plus,/Baked Kale.*(?:未定|undecided|尚未确定)/);
    assert.match(plus,/href="license\.html#comparison"/);
    assert.doesNotMatch(source,/href="(?:[^"]*stripe\.com|order\.html)|data-buy|href="checkout/);
    const contact=await readFile(path.join(root,dir,'contact.html'),'utf8');
    assert.match(contact,/<form id="contactForm"/);
    for(const id of ['license-external-developer','no-redistribution','license-security-responsibility','updates-managed']){
      const answer=contact.split(`id="faq-answer-${id}">`)[1].split('</div>')[0];
      assert.match(answer,/未定|undecided|尚未确定/,id);
    }
    assert.ok(contact.includes(audience));
    assert.match(contact.split('id="faq-answer-license-customization">')[1].split('</div>')[0], /Baked Kale/);
  });
}

test('Japanese IMS guides use real receiving frames, standalone canonical URLs and the existing import FAQ', async () => {
  const readPage = file => readFile(path.join(root, file), 'utf8');
  const product = await readPage('ja/ims.html');
  const sitemap = await readPage('sitemap.xml');
  assert.ok(product.includes('id="receiving"'));
  assert.equal(product.match(/class="bk-shot /g)?.length, 3);
  for (const step of ['select', 'receive', 'history']) {
    const file = 'assets/ims-stock-' + step + '.png';
    assert.ok(product.includes('src="../' + file + '"'));
    await readFile(path.join(root, file));
  }
  assert.ok(product.includes('href="../assets/ims-v1-operation-ja.mp4"'));
  assert.ok(product.includes('<details id="csv-import">'));
  for (const [page, target] of [['inventory-basics', 'receiving'], ['excel-inventory', 'csv-import']]) {
    const file = 'guide/' + page + '.html';
    const guide = await readPage('ja/' + file);
    const url = 'https://kale1205.github.io/fde-site/ja/' + file;
    assert.ok(product.includes('href="' + file + '"'));
    assert.ok(guide.includes('href="../ims.html#' + target + '"'));
    assert.ok(guide.includes('<link rel="canonical" href="' + url + '">'));
    assert.ok(guide.includes('content="index,follow,max-image-preview:large"'));
    assert.ok(sitemap.includes('<loc>' + url + '</loc>'));
    assert.doesNotMatch(guide, /noindex|<link rel="alternate"|data-buy|stripe\.com|<form\b/);
    assert.equal(guide.match(/<h1\b/g)?.length, 1);
    const article = JSON.parse(guide.match(/application\/ld\+json">\s*([\s\S]*?)<\/script>/)[1]);
    assert.equal(article['@type'], 'Article');
    assert.equal(article.url, url);
    assert.equal(article.inLanguage, 'ja');
  }
});
