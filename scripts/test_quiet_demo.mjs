import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {assertStandaloneDemoRetired,retiredDemoRoutes} from './build_quiet_demo.mjs';
import {withStandaloneDemoRetired} from './standalone_demo_retirement_test_helpers.mjs';

test('the three dedicated demo routes and all navigation or sitemap references are gone',()=>{
  assert.deepEqual(retiredDemoRoutes,['demo.html','ja/demo.html','zh/demo.html']);
  assert.doesNotThrow(assertStandaloneDemoRetired);
});

test('public catalogs link to existing footage without exposing an interactive inventory',()=>{
  for(const prefix of ['','ja/','zh/']){
    const read=name=>readFileSync(new URL('../'+prefix+name+'.html',import.meta.url),'utf8');
    const product=read('ims');
    assert.match(product,/href="goals\.html#layered-desk"/);
    assert.match(read('goals'),/id="layered-desk"[\s\S]*?<figure class="mission-recording"><video controls/);
    if(prefix==='ja/') {
      for(const token of ['<ims-pc-demo','ims-cm-embed-v9.js','ims-cm-v9.js','架空データ'])assert.ok(product.includes(token));
    } else {
      assert.match(product,prefix==='zh/'?/暂无提供试用版的计划/:/No trial version is planned/);
      assert.match(product,/Windows.*iOS.*iPadOS.*macOS/);
    }
    for(const page of ['index','ims','contact','quiet-form','license','order','customer']){
      assert.doesNotMatch(read(page),/id="imsDemoRoot"|demoOperationForm|motion-demo|demo-v1\.js|quiet-form\.js|公开演示|公開デモ|Public demo|(?:href|src)="[^"]*demo\.html/i,prefix+page);
    }
  }
});

test('the historical fixture adapter cannot hide another route or control change',()=>{
  const other='<a href="license.html#comparison">Terms</a><button disabled>Preserve</button><a href="/demo.html-other">Other route</a>';
  assert.equal(withStandaloneDemoRetired('index.html','<a href="demo.html">Demo</a>'+other),other);
  assert.equal(withStandaloneDemoRetired('contact.html','<a href="demo.html">Demo</a>'),'<a href="demo.html">Demo</a>');
});
