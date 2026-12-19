import {priceBook,money} from '../price-policy.js';
import test from 'node:test';
import {renderQuietPreview} from './build_quiet_form_preview.mjs';
import {withV14Presentation} from './v14_presentation.mjs';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

for (const locale of ['', 'ja/', 'zh/']) {
  test(`${locale || 'en/'} standalone preview is absent and its internal template stays unindexed`, async () => {
    await assert.rejects(stat(path.join(root,locale,'quiet-form.html')), {code:'ENOENT'});
    const product = await readFile(path.join(root,locale,'ims.html'),'utf8');
    assert.doesNotMatch(product,/quiet-form\.html/i);
    const html = withV14Presentation(locale+'quiet-form.html',await renderQuietPreview(locale.slice(0,2)||'en'));
    assert.match(html, /name="robots" content="noindex,nofollow"/);
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    assert.equal((html.match(/class="quiet-comparison"/g) || []).length, 1);
    assert.equal((html.match(/<th scope="col"><div class="plan-top"/g) || []).length, 1);
    assert.match(html, /<th scope="col" id="license-plus"/);
    for(const amount of (locale==='ja/'?['初月無料','¥99,800','¥4,900']:['$699','$31']))assert(html.includes(amount));
    assert.match(html, /2026/);
    assert.doesNotMatch(html, /demo-v1\.js|quiet-form\.js|motion-demo/);
    assert.equal((html.match(/<link rel="alternate" hreflang=/g) || []).length, 3);
    assert.equal((html.match(/<a class="locale-button" data-locale-link/g) || []).length, 2);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(ids.length, new Set(ids).size, 'IDs must be unique');
    for (const id of ['imsDemoRoot', 'demoQuantity', 'demoReset', 'demoOperationForm', 'inventoryBody', 'demoHistoryBody']) assert(!ids.includes(id));
    assert.ok(html.includes('href="goals.html#layered-desk"'));
    for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = match[1];
      assert(!/^https?:/.test(url), 'no third-party links or image requests in this preview');
      const [resource, fragment] = url.split('#');
      const file = resource.split('?')[0];
      if (!file) { assert(ids.includes(fragment), `Missing local anchor ${fragment}`); continue; }
      let target = path.resolve(root, locale, file);
      assert((file === './' && target === root) || target.startsWith(root + path.sep));
      if (path.basename(target)==='quiet-form.html') {
        assert([root, path.join(root,'ja'), path.join(root,'zh')].includes(path.dirname(target)));
        await assert.rejects(stat(target), {code:'ENOENT'});
        continue;
      }
      if ((await stat(target)).isDirectory()) target = path.join(target, 'index.html');
      const contents = await readFile(target);
      if (fragment) assert.match(contents.toString(), new RegExp(`id="${fragment}"`));
    }
  });
}
test('the unused legacy demo assets remain inert and isolated', async () => {
  const script = await readFile(path.join(root, 'quiet-form.js'), 'utf8');
  assert.match(script, /function updateMobile/);assert.match(script, /reset.addEventListener\('click'/);
  assert.doesNotMatch(script, /requestSubmit|IntersectionObserver|function tick|function start|motion-toggle|setInterval\(|localStorage|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/);
  for(const prefix of['','ja/','zh/'])for(const file of['index.html','ims.html'])assert.doesNotMatch(await readFile(path.join(root,prefix,file),'utf8'),/motion-toggle|motion-announcement/);
});
