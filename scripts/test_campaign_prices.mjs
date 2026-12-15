import {licenseeLabels,withLicenseeCopy} from './faq_content_test_helpers.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {beforeV8Bytes,beforeV8Module} from './v8_historical_fixture.mjs';
import {withStandaloneDemoRetired as retired} from './standalone_demo_retirement_test_helpers.mjs';
import {JPY_CAMPAIGN,USD_CAMPAIGN,priceBook,money,campaignCopy,subscriptionCopy} from '../price-policy.js';
import {renderStaticFaq} from './multilingual_content_copy.mjs';
const root=new URL('../',import.meta.url), read=f=>readFileSync(new URL(f,root),'utf8');
const before=f=>execFileSync('git',['show',`a52d75361a28381a4196eb798ee360c443444bb6:${f}`],{cwd:root});
const lastRelease=f=>execFileSync('git',['show',`46ab275a03658448ffa221dec91699274266da9c:${f}`],{cwd:root,encoding:'utf8'});
const obsolete=/(?<![\d,])(?:49|74),?800(?!\d)|\$(?:521|349|62)\b|(?:349|62)\s*美元|任意契約|購入後3か月|継続利用権|three months of Updates|optional Updates|continuing-use rights|前三个月|持续使用权|可选月度订阅/i;

test('only perpetual Plus has a six-month launch offer',()=>{
  assert.deepEqual(JPY_CAMPAIGN.license,{monthly:4900,freeMonths:1});
  assert.deepEqual(USD_CAMPAIGN.license,{monthly:31,freeMonths:1});
  assert.equal(JPY_CAMPAIGN.taxIncluded,true);
  assert.equal(USD_CAMPAIGN.taxIncluded,null);
  for (const [book,standard,launch] of [[JPY_CAMPAIGN,149800,99800],[USD_CAMPAIGN,1043,699]]) {
    assert.deepEqual(book.plus,{standard,launch,durationMonths:6,actualLaunchDate:null,startDate:null,endDate:null});
    assert.equal(Math.round((standard-launch)/standard*100),33);
  }
});
for(const [prefix,locale,free,from] of [['','en','First month free','From month 2'],['ja/','ja','初月無料','2か月目から'],['zh/','zh','首月免费','第2个月起']]){
  test(locale+' has monthly License and one-time Plus on every pricing surface',()=>{
    const {license,plus}=priceBook(locale);
    for(const name of ['ims','quiet-form','order','license']){
      const file=prefix+name+'.html',html=read(file);
      const panel=key=>html.split('<!-- Plan price '+key+' -->')[1].split('<!-- End plan price '+key+' -->')[0];
      const monthly=panel('license'),once=panel('plus');
      const format=amount=>money(amount,locale,{word:name==='license'});
      const billing = {
        ja:['月額（税込）','買い切り（税込）'],
        en:['Monthly','One-time purchase · tax status pending'],
        zh:['按月订阅','一次性购买 · 税务处理未定']
      }[locale];
      const unit = name === 'ims' ? billing[0] : subscriptionCopy[locale].unit;
      if (name === 'ims') {
        assert.ok(monthly.includes('<small>'+unit+'</small>'),file);
        assert.ok(once.includes('<small>'+billing[1]+'</small>'),file);
        const cards = html.split('<article class="ims-plan"').slice(1).map(s=>s.split('</article>')[0]);
        assert.equal(cards.length,2);
        for (const [i, key] of ['license','plus'].entries()) {
          const card = cards[i];
          const price = card.indexOf('data-plan-price="'+key+'"');
          const action = card.indexOf('class="ims-action"');
          assert.ok(price > card.indexOf('data-ims-icon="plans-'+key+'"') && price < action, file);
          assert.ok(action < card.indexOf('class="ims-scope"'), file);
        }
      }
      for(const text of [free,from,format(license.monthly),unit,'Updates'])assert.ok(monthly.includes(text),file+' '+text);
      assert.doesNotMatch(monthly,/<s>|33%|hp-annotation/);
      assert.ok(once.includes('<s>'+format(plus.standard)+'</s>') && once.includes(format(plus.launch)) && once.includes('33%'));
      assert.ok(!once.includes(free) && !once.includes(format(license.monthly)));
      assert.equal((html.match(/data-campaign-terms/g)||[]).length,1);
      assert.ok(html.includes(campaignCopy[locale].terms) && html.includes(subscriptionCopy[locale].access));
      assert.doesNotMatch(html,obsolete,file);
      assert.doesNotMatch(html,locale==='ja'?/\$\d/:/[¥￥]|\d[\d,]*円|tax incl\.|含税|未批准|候选|unapproved/);
      if(name==='license'){
        assert.match(monthly,/data-plan-price="license" hidden/);
        const row=html.match(/<tr><th scope="row">[^<]+<\/th><td><span class="campaign-matrix-price">.*?<\/tr>/)[0];
        assert.ok(row.includes(free) && row.includes(from) && row.includes(subscriptionCopy[locale].rate));
        assert.equal((row.match(/<s>/g)||[]).length,1);
      }
      if(name==='ims'||name==='quiet-form') assert.match(html,/href="license\.html\?plan=license#comparison"/);
    }
  });
  test(locale+' searchable FAQ and static fallback agree with the monthly plan',()=>{
    const html=read(prefix+'contact.html');
    assert.equal(renderStaticFaq(html),html);
    assert.doesNotMatch(html,obsolete);
    const answer=id=>html.split('id="faq-answer-'+id+'">')[1].split('</div>')[0];
    for(const id of ['license-price','updates-price','license-updates-entitlement']){
      const value=answer(id);
      assert.match(value,/初月無料|first month is free|首月免费/i);
      assert.match(value,/2か月目|month two|第2个月/);
      assert.match(value,locale==='ja'?/4,900円（税込）/:/\$31\b/);
    }
    assert.match(answer('license-perpetual'),/License Plus/);
    assert.match(answer('updates-term'),/契約期間が終了|subscription expires|订阅期满/);
    assert.match(answer('license-plus-price'),locale==='ja'?/99,800円.*149,800円/:/699.*1,043/);
  });
}
test('price updates preserve FAQ ids, taxonomy, unrelated answers, and USD tax disclosures',()=>{
  const changed=new Set(['license-updates-difference','license-price','license-plus-price','license-perpetual','license-source-code','license-group-company','license-security-responsibility','updates-price','updates-term','formal-order-flow','license-updates-entitlement','cancel-updates-after-license','cancel-updates-only']);
  // The CSV migration FAQ has its own three-language checks in test_quiet_contact.
  changed.add('inventory-adoption-migration-fit');
  changed.add('demo-not-product-version'); // Covered by the localized recording / trial policy test.
  // Covered by the product purpose and unconfirmed terms checks.
  for (const id of ['ims-purpose','license-customization','license-external-developer','no-redistribution','license-security-responsibility','updates-managed']) changed.add(id);
  for(const f of ['content/faq-content.json','content/faq-policy-additions.json']){
    const data=JSON.parse(read(f)),old=JSON.parse(lastRelease(f));
    if (f==='content/faq-content.json') {
      old.subcategories.entity.label=licenseeLabels;
      old.faq.push({id:'license-eligibility', highFrequency:true, category:'license', subcategory:'entity', translationStatus:'seeded'});
      changed.add('license-eligibility'); // Localized questions and answers are checked in test_quiet_contact.
    }
    const structure=doc=>({...doc,faq:doc.faq.map(({answer,question,keywords,synonyms,...rest})=>rest)});
    assert.deepEqual(structure(data),structure(old));
    for(const [index,item] of data.faq.entries()){
      if (!changed.has(item.id)) {
        const prior=JSON.stringify(old.faq[index]).replaceAll('購入した1法人','契約した1法人').replaceAll('購入した法人','契約した法人').replaceAll('購入法人','契約法人').replaceAll('購入企業','契約企業').replaceAll('購入したIMS','利用中のIMS').replaceAll('购买法人','签约法人').replaceAll('购买企业','签约企业').replaceAll('purchasing legal entity','licensed legal entity').replaceAll('purchasing entity','licensed entity').replaceAll('purchasing company','licensed company');
        const expected=JSON.parse(prior);
        for (const locale of Object.keys(expected.answer)) expected.answer[locale]=withLicenseeCopy(item.id,expected.answer[locale]);
        assert.deepEqual(item,expected);
      }
      for(const locale of ['en','zh-CN']) if(/\$|美元/.test(item.answer[locale]))assert.match(item.answer[locale],/tax treatment|税务处理/i);
    }
  }
  for(const f of ['price-policy.js','content/faq-content.json','content/faq-policy-additions.json','content/zh-translations.json','gallery-ui.js','ims-v9/gallery-ui.js']) assert.doesNotMatch(read(f),obsolete,f);
});
test('the plan switcher only changes the selected price panel and License facts',()=>{
  for(const file of ['gallery-ui.js','ims-v9/gallery-ui.js']){
    const expected=lastRelease(file)
      .replace(/price: "(?:[0-9,]+円|\$[0-9]+)", points:/g,'points:')
      .replace('更新：3か月含む・以降は任意','月額制・Updates込み')
      .replace('包含 3 个月更新，之后可选购','按月订阅，包含 Updates')
      .replace('Updates: 3 months included, then optional','Monthly subscription with Updates')
      .replace('planSummary.querySelector("[data-license-price]").textContent = plan.price;',`planSummary.querySelectorAll("[data-plan-price]").forEach((price) => {
        price.hidden = price.dataset.planPrice !== key;
      });`);
    assert.equal(read(file),expected);
  }
});
test('historical article data, images and unrelated interaction engines remain exact',()=>{
  for(const f of ['assets/instagram-bakedkale-profile-20261110.jpg','assets/social/baked-kale-instagram-share-36bd831a4bf1.png','content/site-content.json','content/instagram-feed.json','quiet-form.js','sculpture-motion.js','motion-preferences.js','goals02-scene.js','demo-v1.js','quiet-pages.css','quiet-form.css','news-books.css'])assert.deepEqual(f==='content/site-content.json'?beforeV8Bytes(f):readFileSync(new URL(f,root)),retired(f,before(f)),f);
});
test('historical adaptation cannot approve an unknown amount or conceal a changed destination',async()=>{
 const {applyReviewedCampaign}=await beforeV8Module('scripts/campaign_prices.mjs');
 const original=before('index.html').toString(),unknown=original.replace('class="plan-price">¥49,800','class="plan-price">¥50,000');assert.equal(applyReviewedCampaign('index.html',unknown),unknown);
 const route=original.replace('href="license.html#comparison"','href="changed.html"');assert(applyReviewedCampaign('index.html',route).includes('href="changed.html"'));assert.equal(applyReviewedCampaign('unrelated.html',original),original);
});

test('Japanese entry, metadata and visible product answers agree with the planned price book',()=>{
  const {license,plus}=JPY_CAMPAIGN;
  const yen=number=>money(number,'ja',{word:true});
  const rate=`初月無料、2か月目から月額${yen(license.monthly)}（税込）`;
  const product=read('ja/ims.html');
  for (const file of ['ja/index.html','ja/ims.html']) {
    const html=read(file);
    const description=html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    assert.ok(description?.includes(rate) && description.includes('2027年1月'),file);
    assert.ok(html.includes(`<meta property="og:description" content="${description}">`));
    assert.doesNotMatch(html,/\{\{(?:launchMonth|licenseRate|plusRate)\}\}/);
    assert.doesNotMatch(html,obsolete);
    if (file==='ja/ims.html') {
      const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
      assert.ok(graph['@graph'].some(node=>node.description===description));
    }
  }
  const answer=product.match(/<summary>IMSの月額料金と買い切り価格はいくらですか？<\/summary><p>(.*?)<\/p>/)?.[1];
  assert.ok(answer?.includes('IMS Licenseは'+rate+'の予定'));
  assert.ok(answer.includes(`IMS License Plusは買い切りで、発売から${plus.durationMonths}か月間は${yen(plus.launch)}、その後は${yen(plus.standard)}`));
  const faq=JSON.parse(read('content/faq-content.json')).faq;
  assert.ok(faq.find(item=>item.id==='license-price').answer.ja.includes(rate));
  const plusInfo=faq.find(item=>item.id==='license-plus-price').answer.ja;
  for(const n of [plus.launch,plus.standard])assert.ok(plusInfo.includes(yen(n)));
});
