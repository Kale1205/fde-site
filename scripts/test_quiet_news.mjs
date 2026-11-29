import {beforeV8Text,beforeV8Module} from './v8_historical_fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execApprovedNamingBaseline as execFileSync} from './approved_product_naming.mjs';
import {normalizeAssetBuildKeys} from './asset_build_test_helpers.mjs';
const {renderQuietNews}=await beforeV8Module('scripts/build_quiet_news.mjs');
import {applyReleaseNoticePolicy} from './release_notice_policy.mjs';

const root=new URL('../',import.meta.url);
const read=name=>normalizeAssetBuildKeys(readFileSync(new URL(name,root),'utf8'));
// The former 95fc1e5 branch object is not reachable in production history.
for(const [prefix,heading] of [['','Click ↓'],['ja/','Click ↓'],['zh/','点击 ↓']]){
  test(`${prefix}news: selected composition is deterministic and idempotent`,()=>{
    const original=normalizeAssetBuildKeys(beforeV8Text(prefix+'news.html'));
    const html=original;
    assert.equal(html,normalizeAssetBuildKeys(renderQuietNews(original)));
    assert.equal(normalizeAssetBuildKeys(renderQuietNews(html)),html);
    assert.match(html,new RegExp(`id="news-updates-title"[^>]*>${heading}<`));
    for(const id of ['book-news-data','selected-story-title','cmsInstagram'])assert.equal((html.match(new RegExp(`id="${id}"`,'g'))||[]).length,1);
    for(const id of ['cmsNewsLead','cmsLatestList','cmsNewsWire'])assert.ok(!html.includes(`id="${id}"`));
    assert.match(html,/class="news-hero-mark"[^>]*alt="" aria-hidden="true"/);
    assert.equal(html.match(/<head>[\s\S]*?<\/head>/)[0],original.match(/<head>[\s\S]*?<\/head>/)[0]);
    for(const tag of applyReleaseNoticePolicy(original,'news').match(/<p>[\s\S]*?<\/p>|<time[^>]*>[\s\S]*?<\/time>/g)||[])assert.ok(html.includes(tag),'Other prose and dates remain');
    assert.ok(html.indexOf('news-library')<html.indexOf('news-social'));
    assert.ok(html.includes('<dialog class="book-reader"'));
  });
}
for(const script of ['cms-content.js','cms-content-ja.js']){
  test(`${script}: existing CMS/modal contract and scoped archive affordance`,()=>{
    const js=read(script);
    assert.match(js,/wire-read-more/);
    assert.match(js,/classList.contains\('news-renewal'\)/);
    assert.match(js,/shell.inert = true/);
    assert.match(js,/restoreNewsShell\?\.\(\)/);
    assert.match(js,/event.key === 'Tab'/);
    assert.match(js,/event.key === 'Escape'/);
    assert.match(js,/trigger.focus\(\)/);
    assert.match(js,/data-news-id/);
    assert.match(js,/CMS_URL.*site-content\.json/);
  });
}
test('News theme stays scoped, readable and uses supplied brand art',()=>{
  const css=read('quiet-pages.css');
  assert.match(css,/\.quiet-page.news-renewal \.page-hero.news-page-hero/);
  assert.match(css,/grid-template-columns: minmax\(0,1.7fr\) minmax\(0,1fr\)/);
  assert.match(css,/\.quiet-page.news-renewal \.news-desk \{ grid-template-columns: 1fr/);
  assert.match(css,/news-hero-mark.*opacity: \.065/);
  assert.match(css,/:focus-visible/);
  assert.match(css,/prefers-reduced-motion/);
  for(const prefix of ['','ja/','zh/'])assert.match(beforeV8Text(`${prefix}news.html`),/assets\/baked-kale-mark.svg/);
  assert.match(beforeV8Text('scripts/generate_zh_locale.mjs'),/news-updates-title.*更新信息/);
});
