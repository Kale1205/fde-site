import {withV12Subpage} from './v12_subpage_fixture.mjs';
import {beforeV8Text} from './v8_historical_fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execApprovedNamingBaseline as execFileSync} from './approved_product_naming.mjs';
import {normalizeAssetBuildKeys} from './asset_build_test_helpers.mjs';
import {renderQuietGoals} from './build_quiet_goals.mjs';
import {applyW04LayeredMotion} from './w04_layered_motion.mjs';

// The old branch-only a5f31f4 is no longer in Git main history.
const head=source=>source.match(/<head>[\s\S]*?<\/head>/)[0];
const prose=source=>[...source.matchAll(/<(?:p|h[1-3]|small|summary|li)\b[^>]*>([\s\S]*?)<\/(?:p|h[1-3]|small|summary|li)>/g)]
  .map(m=>{
    let text=m[1],previous;
    do {
      previous=text;
      text=text.replace(/<[^>]*>/g,'');
    } while(text!==previous);
    return text.replace(/\s+/g,' ').trim();
  }).sort();
test('copy extraction retains nested inline text without markup',()=>{
  assert.deepEqual(prose('<p>before <span><strong>after</strong></span></p>'),['before after']);
});
for(const folder of ['', 'ja/', 'zh/']) {
  const name=folder+'goals.html';
  const current=normalizeAssetBuildKeys(readFileSync(name,'utf8'));
  const zh = folder === 'zh/';
  const ids = ['ims','fde','approach','partnership'];
  const intro = current.match(/<section id="ims"[^>]*>[\s\S]*?<\/section>/)?.[0];
  const previous=withV12Subpage(name,normalizeAssetBuildKeys(beforeV8Text(name)));
  test(`${name}: approved structure is composed and idempotent`,()=>{
    assert.equal(normalizeAssetBuildKeys(renderQuietGoals(previous)),previous);
    assert.equal(renderQuietGoals(current),current);
    assert.equal((current.match(/class="mission-hero-band"/g)||[]).length,1);
    assert.equal((current.match(/class="mission-chapter-heading"/g)||[]).length,ids.length);
    const index = current.match(/<nav class="mission-index"[^>]*>([\s\S]*?)<\/nav>/)[1];
    assert.deepEqual([...index.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]), ids);
    assert.deepEqual([...current.matchAll(/<section id="([^"]+)" class="mission-chapter\b/g)].map(m=>m[1]), ids);
    if (zh) {
      assert.ok(index.includes('<a href="#ims">00 什么是 IMS？</a>'));
      assert.equal(intro,readFileSync(new URL('./templates/w04-zh-ims.html.inc',import.meta.url),'utf8').trim());
      assert.match(intro,/00 \/ 什么是 IMS？/);
      assert.match(intro,/Inventory Management System.*正在开发的库存管理软件/);
      assert.match(intro,/入库.*出库.*库存不足/);
      assert.doesNotMatch(current,/\bLP\b|落地页|着陆页|广告制作|landing pages?|data-lp-destination/i);
    } else if (folder==='ja/') {
      assert.ok(index.includes('<a href="#ims">00 IMSとは</a>'));
      assert.match(intro,/00 \/ IMSとは/);
      assert.match(intro,/IMS（Inventory Management System）.*在庫管理ソフト/);
      assert.match(intro,/href="ims.html#receiving"/);
    } else {
      assert.ok(index.includes('<a href="#ims">00 What is IMS?</a>'));
      assert.match(intro,/00 \/ What is IMS\?/);
      assert.match(intro,/Inventory Management System/);
      assert.match(intro,/development build/);
      assert.doesNotMatch(current,/\bLP\b|landing pages?|data-lp-destination/i);
    }
    assert.ok(current.includes('goals-journey'));
    assert.equal((current.match(/class="mission-step" aria-hidden="true"/g)||[]).length,ids.length);
    assert.equal((current.match(/class="mission-text mission-visual"/g)||[]).length,ids.length);
    for(const asset of ['goals-understand-work','goals-open-system','goals-partner-dialogue']) {
      assert.ok(current.includes(`src="${folder?'../':''}assets/${asset}.png" width="1536" height="1024" alt="" loading="lazy" decoding="async"`));
    }
    assert.match(current,/<div class="mission-proof mission-layered" data-goals-motion data-desk-layout="01">[\s\S]*?<figure class="mission-code">[\s\S]*?<figure class="mission-recording">/);
  });
  test(`${name}: preserve existing copy and metadata outside the localized IMS introduction`,()=>{
    assert.match(head(current),/^<link rel="stylesheet" href="(?:\.\.\/)?about-social\.css\?v=BUILD">$/m);
    const expectedHead = zh ? head(previous).replaceAll(
      '了解 FDE 的含义、Baked Kale 为何提供包含源代码的系统，以及我们持续成为您软件合作伙伴的目标。',
      '以咖啡店的出入库记录为例，了解 Baked Kale 正在开发的库存管理软件 IMS、FDE 的含义以及 IMS License Plus 的源代码提供计划。'
    ) : folder==='ja/' ? head(previous)
      .replaceAll('概要 | Baked Kale FDE','在庫管理ソフトIMSとは？ FDEの考え方と事業概要 | Baked Kale')
      .replaceAll('FDEの考え方から、ソースコード付きシステムという取り組み、あなたのシステム屋であり続けるというBaked Kaleの目標まで。',
        'Baked Kaleが開発中の在庫管理ソフトIMSを、入庫と在庫履歴の例で紹介します。現場の仕事から考えるFDE、ソースコード付きシステムへの取り組み、私たちが目指す関係もお伝えします。')
      : head(previous);
    const meta = folder==='ja/' ? head(current).replace(/<style>\n  #ims \{[^<]+<\/style>\n/,'') : head(current);
    assert.equal(meta.replace(/^<link rel="stylesheet" href="(?:\.\.\/)?about-social\.css\?v=BUILD">\n/m,''),expectedHead);
    // W04 may only recompose the proof, mark sample code, and add motion controls.
    const outsideProof=s=>s.replace(/<div class="mission-proof(?: mission-layered)?"[\s\S]*?(?=<details class="mission-transcript"(?: hidden)?>)/,'').replace(/<figure class="mission-code">[\s\S]*?<figure class="mission-recording">[\s\S]*?<\/figure>/,'');
    const withoutSns=value=>value.replace(/<section class="about-social[\s\S]*?<\/section>/,'');
    assert.deepEqual(prose(outsideProof(withoutSns(current.replace(intro,'')))),prose(outsideProof(previous)));
    const closing=current.match(/<section id="partnership"[\s\S]*?<\/section>/)[0];
    assert.doesNotMatch(closing,/<a\b|mission-actions|mission-plan-link/);
    assert.ok(current.includes('href="contact.html"'));
    assert.ok(current.includes(folder === 'ja/' ? 'href="ims.html" data-ims-destination' : 'href="license.html"'));
    assert.equal(current.match(/<video[^>]+>/)[0],previous.match(/<video[^>]+>/)[0]);
    assert.equal(current.match(/<source[^>]+>/)[0],previous.match(/<source[^>]+>/)[0]);
    assert.equal(current.match(/<details class="mission-transcript" hidden>[\s\S]*?<\/details>/)[0].replace(' hidden>','>'),previous.match(/<details class="mission-transcript" hidden>[\s\S]*?<\/details>/)[0].replace(' hidden>','>'));
  });
}
test('scoped responsive media retains readable code on keyboard focus',()=>{
  const css=readFileSync('quiet-pages.css','utf8');
  assert.match(css,/\.quiet-page\.goals-renewal \.mission-hero-band \.mission-hero \{[^}]*background: transparent/);
  assert.match(css,/\.quiet-page\.goals-renewal \.mission-hero :is\(h1,\.accent-line,\.eyebrow,\.mission-lead\) \{ color: #fff/);
  assert.match(css,/\.mission-proof:focus-within \.mission-recording \{ margin-left: 0/);
  assert.match(css,/\.mission-recording video \{[^}]*aspect-ratio: 9 \/ 7/);
  assert.match(css,/\.mission-partnership \.accent-line \{ color: inherit/);
  assert.doesNotMatch(css.match(/\/\* W04:[\s\S]*?(?=@media \(max-width: 1100px\) and)/)[0],/animation:/);
});

test('approved artwork has reserved intrinsic dimensions and a real alpha channel',()=>{
  for(const name of ['understand-work','open-system','partner-dialogue']) {
    const png=readFileSync(`assets/goals-${name}.png`);
    assert.equal(png.subarray(1,4).toString(),'PNG');
    assert.equal(png.readUInt32BE(16),1536);
    assert.equal(png.readUInt32BE(20),1024);
    assert.equal(png[25],6,'RGBA artwork, not a solid-background placeholder');
  }
});

test('chapter rail and shallow overlap stay scoped to the selected journey',()=>{
  const css=readFileSync('quiet-pages.css','utf8');
  assert.match(css,/\.goals-journey \.mission-chapter:not\(:last-of-type\)::after/);
  assert.match(css,/\.goals-journey \.mission-recording \{ margin-left: -24px/);
  assert.match(css,/\.goals-journey \.mission-recording \{ margin: -18px 0 0 12px/);
  assert.match(css,/\.goals-journey \.mission-partnership h2 \{[^}]*text-align: left/);
  assert.doesNotMatch(css.match(/\/\* W04 approved visual journey:[\s\S]*?(?=@media \(max-width: 1100px\) and)/)[0],/animation:/);
});
