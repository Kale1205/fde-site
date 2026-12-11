import {beforeV8Text,beforeV8Bytes} from './v8_historical_fixture.mjs';
import {withStandaloneDemoRetired as retired} from "./standalone_demo_retirement_test_helpers.mjs";
import {priorJapaneseUpdatesFaqItem,priorJapaneseUpdatesHtml} from "./jpy_updates_test_helpers.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {JPY_CAMPAIGN,USD_CAMPAIGN,priceBook,money,campaignCopy,approveFaqDocument} from '../price-policy.js';
import {applyReviewedCampaign} from './campaign_prices.mjs';
const root=new URL('../',import.meta.url),read=f=>readFileSync(new URL(f,root),'utf8');
const before=f=>execFileSync('git',['show',`a52d75361a28381a4196eb798ee360c443444bb6:${f}`],{cwd:root});
test('approved JPY and USD planned books distinguish unknown tax and actual dates',()=>{
 assert.deepEqual(JPY_CAMPAIGN.license,{standard:74800,launch:49800});assert.deepEqual(JPY_CAMPAIGN.plus,{standard:149800,launch:99800});
 assert.deepEqual(USD_CAMPAIGN.license,{standard:521,launch:349});assert.deepEqual(USD_CAMPAIGN.plus,{standard:1043,launch:699});
 assert.deepEqual(USD_CAMPAIGN.updates,[31,62]);assert.deepEqual(JPY_CAMPAIGN.updates,[4900]);assert.equal(USD_CAMPAIGN.taxIncluded,null);assert.equal(JPY_CAMPAIGN.taxIncluded,true);
 for(const book of [JPY_CAMPAIGN,USD_CAMPAIGN]){assert.equal(book.durationMonths,6);for(const key of ['actualLaunchDate','startDate','endDate'])assert.equal(book[key],null);for(const key of ['license','plus'])assert.equal(Math.round((book[key].standard-book[key].launch)/book[key].standard*100),33);}
 for(const copy of Object.values(campaignCopy))assert(!/\b20\d\d[-/年]/.test(copy.terms));
});
test('every active pricing surface uses the owner-approved locale book and relative campaign conditions',()=>{
 for(const [prefix,locale]of [['','en'],['ja/','ja'],['zh/','zh']])for(const name of ['ims','quiet-form','order','license']){
  const html=read(prefix+name+'.html'),book=priceBook(locale);
  for(const price of [book.license.standard,book.license.launch,book.plus.standard,book.plus.launch])assert(html.includes(money(price,locale))||locale==='ja'&&html.includes(money(price,locale,{word:true})),prefix+name+price);
  assert.equal((html.match(/data-campaign-terms/g)||[]).length,1);assert(html.includes(campaignCopy[locale].terms));
  if(locale!=='ja'){assert(!/[¥￥]|\d[\d,]*円/.test(html));assert(!/tax incl\.|日本円|含税/.test(html));assert(!/unapproved|未批准|候选/.test(html),'current planned-price copy must not retain an unapproved-candidate label');}
 }
});
test('JPY Updates markup, historical article data, existing images and unrelated interaction engines remain exact',()=>{
 const strip = /<div class="updates-strip">[\s\S]*?<\/section>/;
 const order = /<section class="order-updates"[\s\S]*?<\/section>/;
 assert.equal(read('ja/ims.html').match(strip)[0],read('ja/quiet-form.html').match(strip)[0]);
 assert.equal(priorJapaneseUpdatesHtml(read('ja/order.html')).match(order)[0],before('ja/order.html').toString().match(order)[0]);
 for(const f of ['assets/instagram-bakedkale-profile-20261110.jpg','assets/social/baked-kale-instagram-share-36bd831a4bf1.png','content/site-content.json','content/instagram-feed.json','gallery-ui.js','quiet-form.js','sculpture-motion.js','motion-preferences.js','goals02-scene.js','demo-v1.js','quiet-pages.css','quiet-form.css','news-books.css'])assert.deepEqual(f==='content/site-content.json'?beforeV8Bytes(f):readFileSync(new URL(f,root)),retired(f,before(f)),f);
});
test('current FAQs keep Japanese answers and IDs while disclosing approved USD and unknown tax',()=>{
 for(const f of ['content/faq-content.json','content/faq-policy-additions.json']){
  const source=read(f),data=JSON.parse(source),old=JSON.parse(before(f));assert.equal(approveFaqDocument(f,source),source);assert.deepEqual(data.faq.map(x=>x.id),old.faq.map(x=>x.id));
  for(const item of data.faq){const prior=old.faq.find(x=>x.id===item.id);assert.equal(priorJapaneseUpdatesFaqItem(item).answer.ja,prior.answer.ja);for(const locale of ['en','zh-CN'])if(/\$|美元/.test(item.answer[locale])){assert(!/unapproved|未批准|候选/.test(item.answer[locale]));assert(/tax treatment|税务处理/i.test(item.answer[locale]));}}
 }
});
test('historical adaptation cannot approve an unknown amount or conceal a changed destination',()=>{
 const original=before('index.html').toString(),unknown=original.replace('class="plan-price">¥49,800','class="plan-price">¥50,000');assert.equal(applyReviewedCampaign('index.html',unknown),unknown);
 const route=original.replace('href="license.html#comparison"','href="changed.html"');assert(applyReviewedCampaign('index.html',route).includes('href="changed.html"'));assert.equal(applyReviewedCampaign('unrelated.html',original),original);
});

test('current JPY Updates is included for three months and one tax-inclusive monthly rate thereafter',()=>{
 const latest='4,900円（税込）',notCurrent=/(?<![\d,])(?:¥9,800|9,800円)|半額の3か月/;
 for(const file of ['ja/ims.html','ja/quiet-form.html','ja/order.html','ja/license.html']){
  const body=read(file);assert.match(body,/購入後3か月/);assert.match(body,/4か月目以降/);
  assert(!notCurrent.test(body),file);assert(body.includes('¥4,900/月（税込）')||body.includes(latest),file);
 }
 for(const f of ['content/faq-content.json','content/faq-policy-additions.json']){
  const live=JSON.parse(read(f)).faq;
  for(const record of live){assert(!notCurrent.test(JSON.stringify({answer:record.answer.ja,keywords:record.keywords.ja})),record.id);}
  for(const item of live.filter(r=>['updates-price','license-updates-entitlement','license-security-responsibility'].includes(r.id)))assert(item.answer.ja.includes(latest));
  for(const item of live.filter(r=>['updates-term','license-updates-entitlement','cancel-updates-after-license','cancel-updates-only'].includes(r.id)))assert.match(item.answer.ja,/購入後12か月、18か月、24か月/);
 }
 const news=beforeV8Text('ja/news.html'),note=news.match(/<p class="news-current-prices"[^>]*>(.*?)<\/p>/)?.[1]??'';
 assert(note.includes(latest));assert(!notCurrent.test(note));
 assert(!notCurrent.test(read('ja/contact.html')));
});
