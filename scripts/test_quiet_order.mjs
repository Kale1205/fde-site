import {beforeV8Text,beforeV8Module} from './v8_historical_fixture.mjs';
import {priceBook,money} from '../price-policy.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {execApprovedNamingBaseline as execFileSync} from './approved_product_naming.mjs';
const {renderQuietOrder}=await beforeV8Module('scripts/build_quiet_order.mjs');
import {approvedHeadPrefix} from './approved_head_prefix.mjs';
const root=new URL('../',import.meta.url),read=n=>readFileSync(new URL(n,root),'utf8');
test('head recomposition removes uppercase and re-formed executable tags',()=>{
  const page=beforeV8Text('order.html'),home=beforeV8Text('index.html');
  const fixture=page.replace('</head>','<ScRiPt>UNEXPECTED_UPPERCASE</sCrIpT><scr<script>UNEXPECTED_INNER</script>ipt>UNEXPECTED_REFORMED</script></head>');
  const output=renderQuietOrder(fixture,home);
  assert.doesNotMatch(output,/UNEXPECTED_/);
  assert.equal((output.match(/<script\b/gi)||[]).length,3);
  assert(!output.includes('data-page-loading-bootstrap')&&!output.includes('page-loading.js')&&output.includes('campaign-prices.js'));
  assert.equal(output,page);
});
test('static metadata rejects executable scripts and missing asset boundaries',()=>{
  const page=read('order.html');
  for(const script of ['<SCRIPT>alert(1)</SCRIPT>', '<script>alert(1)</script >', '<script>alert(1)</script foo="bar">']) {
    assert.throws(()=>approvedHeadPrefix(page.replace('<title>',script+'<title>')),/Unexpected script/);
  }
  assert.throws(()=>approvedHeadPrefix('<head><title>No assets</title></head>'),/suffix missing/);
  const home=read('ims.html');
  assert.ok(approvedHeadPrefix(home,{jsonLd:true}).includes('application/ld+json'));
  assert.throws(()=>approvedHeadPrefix(home.replace('<title>','<script>unexpected</script><title>'),{jsonLd:true}),/Only the approved JSON-LD/);
  for(const closing of ['</script >','</script\\t\\n bar>','</SCRIPT>']) {
    assert.throws(()=>approvedHeadPrefix(home.replace('</script>',closing),{jsonLd:true}),/Only the approved JSON-LD/);
  }
});
for(const prefix of ['', 'ja/', 'zh/']){
  test(`${prefix}order matches selected W07 composition and approved homepage products`,()=>{
    const page=read(prefix+'order.html'),home=read(prefix+'ims.html');
    const approved=beforeV8Text(prefix+'order.html');
    assert.equal(renderQuietOrder(approved,beforeV8Text(prefix+'index.html')),approved);
    assert.match(page,/order-renewal/);assert.match(page,/order-hero-mark/);
    assert.equal((page.match(/class="order-product"/g)||[]).length,2);
    for(const file of ['ims-license-update.webp','ims-license-plus-customize.webp'])assert.ok(page.includes(file));
    for(const price of (prefix==='ja/'?['初月無料','¥99,800','¥4,900']:['$699','$31']))assert.ok(page.includes(price));
    for(const key of ['license','plus']) {
      const price=source=>source.split('<!-- Plan price '+key+' -->')[1].split('<!-- End plan price '+key+' -->')[0].match(/<strong class="(?:plan-price|order-product-price)">([^<]+)/)[1];
      assert.equal(price(home),price(page));
      const name=key==='license'?'IMS License':'IMS License Plus';
      assert.ok(home.includes('class="ims-name">'+name+'</p>') && page.includes('>'+name+'</h2>'));
    }
    assert.match(page, /(?:March 1, 2027|2027年3月1日)<\/p>/);
    assert.match(page,/<ol class="order-process-rail">/);assert.equal((page.match(/class="order-step-icon"/g)||[]).length,3);
    assert.match(page,/License Agreement \/ EULA/);
    assert.doesNotMatch(page,/<form|stripe\.com|order\.js|customer\.js|希望する場合|opt-in|追加オプション|候选价格/);
    for(const href of ['license.html','ims.html#plans','contact.html'])assert.ok(page.includes(`href="${href}"`));
    assert.doesNotMatch(page,/href="#plans"/);
    assert.match(page,/<meta name="robots" content="noindex,follow">/);
    const original=approved.replace('IMSの2つの買い切り商品と、正式販売後の購入手続き（予定）を確認できます。','月額制のIMS Licenseと買い切りのLicense Plusの料金、販売開始後のお申し込み手順を確認できます。');
    for(const tag of original.match(/<(?:link rel="(?:canonical|alternate)"|meta name="(?:description|robots)")[^>]+>/g))assert.ok(page.includes(tag),'Original SEO metadata preserved');
    for(const match of page.matchAll(/(?:src|href)="([^"#]+)"/g)){
      if(match[1].startsWith('https:'))continue;
      assert.ok(existsSync(new URL(prefix+match[1].split(/[?#]/)[0],root)),match[1]);
    }
  });
}
test('W07 responsive styles and icon provenance remain scoped, only approved shared runtimes',()=>{
  const css=read('quiet-pages.css');
  assert.match(css,/order-products \{ grid-template-columns: minmax\(0,1fr\)/);
  assert.match(css,/order-process-rail \{ grid-template-columns: minmax\(0,1fr\)/);
  assert.match(css,/order-step-arrow[^}]*transform: rotate\(90deg\)/);
  assert.match(read('assets/phosphor-icons-LICENSE.txt'),/Copyright \(c\) 2023 Phosphor Icons/);
  for(const prefix of ['', 'ja/', 'zh/']) {
    const order = read(prefix+'order.html');
    assert.equal((order.match(/<script/g)||[]).length,4);
    assert.ok(order.includes('<script defer src="'+(prefix?'../':'')+'na5-paint.js?v='));
  }
});
