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
    assert.match(liveProduct,/<caption\b/);
    assert.match(liveProduct,/<th scope="col"/);
    assert.match(liveProduct,locale === 'ja' ? /<ims-pc-demo\b/ : /id="imsDemoRoot"/);
    assert.doesNotMatch(liveProduct,/<form[^>]+stripe|data-buy/);
    assert.doesNotMatch(html,/demo\.html|buy-button|stripe|checkout\.html|data-buy/);
  });
}
