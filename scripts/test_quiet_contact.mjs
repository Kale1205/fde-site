import {withV12Subpage} from './v12_subpage_fixture.mjs';
import {beforeV8Text} from './v8_historical_fixture.mjs';
import test from 'node:test';
import {applyCmsMemoryKey} from './cms_config_test_helpers.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execApprovedNamingBaseline as execFileSync} from './approved_product_naming.mjs';
import {normalizeAssetBuildKeys} from './asset_build_test_helpers.mjs';
import {renderQuietContact} from './build_quiet_contact.mjs';
import {applyReleaseNoticePolicy} from './release_notice_policy.mjs';
import {renderCurrentFaqFixture} from './faq_content_test_helpers.mjs';

const root=new URL('../',import.meta.url);
const read=name=>normalizeAssetBuildKeys(readFileSync(new URL(name,root),'utf8'));
const companyLabels={
  "ja/contact.html": ["会社名・法人名", "法人名・屋号（ない方は「個人」と入力）"],
  "contact.html": ["Company / Legal entity", "Company or trade name (enter “Individual” if none)"],
  "zh/contact.html": ["公司 / 法人名称", "法人名称或商号（如无，请填写“个人”）"],
};
const original=name=>withV12Subpage(name,normalizeAssetBuildKeys(beforeV8Text(name)));
for(const prefix of ['', 'ja/', 'zh/']){
  test(`${prefix}contact: approved FAQ-first composition preserves content and functionality`,()=>{
    const name=`${prefix}contact.html`,before=original(name),html=read(name);
    assert.equal(renderQuietContact(before),renderCurrentFaqFixture(name,before));
    assert.equal(renderQuietContact(html),html);
    assert.ok(html.indexOf('contact-faq-section')<html.indexOf('contact-form-section'));
    assert.match(html,/<p>01 \/ FAQ<\/p>/);
    assert.match(html,/<p>02 \/ (?:CONTACT FORM|お問い合わせフォーム|咨询表单)<\/p>/);
    assert.match(html,/contact-hero-mark[^>]+baked-kale-mark\.svg[^>]+alt="" aria-hidden="true"/);
    for(const id of ['contactForm','inquiryConfirm','inquiryComplete','confirmSummary','confirmBack','confirmSend','faqSearch','cmsFaqList','faqEmpty']){
      assert.equal((html.match(new RegExp(`id="${id}"`,'g'))||[]).length,1,id);
    }
    const form=s=>s.match(/<form id="contactForm"[\s\S]*?<\/form>/)[0];
    const [priorLabel, label]=companyLabels[name];
    const expectedForm=form(before).replace('for="company">'+priorLabel+'<','for="company">'+label+'<');
    assert.equal(form(html),expectedForm,'Only the company field label changes');
    assert.ok(form(html).includes('for="company">'+label+'<'));
    assert.equal((form(html).match(/ required/g)||[]).length,6);
    const approvedCopy=renderCurrentFaqFixture(name,before);
    for(const article of approvedCopy.match(/<article class="faq-item"[\s\S]*?<\/article>/g))assert.ok(html.includes(article),'Other static localized FAQs are unchanged');
    for(const state of before.match(/<section id="inquiry(?:Confirm|Complete)"[\s\S]*?<\/section>/g))assert.ok(html.includes(state),'Confirm/complete contract is unchanged');
    const head=s=>s.match(/<head>[\s\S]*?<\/head>/)[0];
    assert.equal(head(html),head(before),'SEO and existing scripts are unchanged');
    const withoutNews=nav=>nav.replace(/<a\b[^>]*\bhref="news\.html"[^>]*>[^<]*<\/a>/g,'');
    const header=value=>value.match(/<header\b[\s\S]*?<\/header>/)[0];
    const footer=value=>value.match(/<footer\b[\s\S]*?<\/footer>/)[0];
    assert.equal(header(html),withoutNews(header(before)));
    assert.equal(footer(html),withoutNews(footer(before)));
  });
}
test('Contact interaction shim has no external requests, persistence or copy replacement',()=>{
  const js=read('quiet-contact.js');
  assert.match(js,/classList.contains\('contact-renewal'\)/);
  assert.match(js,/aria-controls/);
  const shared=read('faq-cms.js');
  assert.match(shared,/language.startsWith\('zh'\)/);
  assert.match(shared,/aria-expanded/);
  assert.match(shared,/empty.hidden=count>0/);
  assert.doesNotMatch(js,/fetch\(|localStorage|sessionStorage|innerHTML|\.textContent\s*=/);
  assert.equal(read('contact-direct.js'),original('contact-direct.js'));
  assert.equal(read('contact-config.js'),original('contact-config.js'));
});
test('Contact materials are scoped and reuse supplied logo and library icon',()=>{
  const css=read('quiet-pages.css');
  assert.match(css,/contact-renewal.contact-page \.contact-form \{ grid-template-columns: 1fr/);
  assert.match(css,/contact-renewal \.contact-hero-mark[^}]+opacity: \.065/);
  assert.match(css,/:focus-visible/);
  assert.match(css,/prefers-reduced-motion: reduce/);
  assert.match(read('assets/phosphor-icons-LICENSE.txt'),/Copyright \(c\) 2023 Phosphor Icons/);
});

const importFAQ=JSON.parse(read('content/faq-content.json')).faq.find(i=>i.id==='inventory-adoption-migration-fit');
const importCopy=[
  {locale:'ja',prefix:'ja/',plan:/初回版.*予定/,scope:/商品情報と現在の在庫数/,conversion:/Excelの在庫表はCSV形式で保存/,history:/過去の入出庫履歴は対象外/,policy:/移行支援や代行は行いません/,guide:/アプリの操作手順書に沿って、ご自身で移行/,obsolete:/移行を相談|移行について相談|取り込める項目は未定|移せるかは未定|支援をご希望/},
  {locale:'en',prefix:'',plan:/plan to support CSV imports.*first release/,scope:/product details and current stock levels/,conversion:/Save Excel spreadsheets as CSV files/,history:/exclude stock movement history/,policy:/do not provide migration assistance/,guide:/app’s user guide to import your data yourself/,obsolete:/Migration Questions|help with migration|not yet confirmed|moving to IMS/},
  {locale:'zh-CN',prefix:'zh/',plan:/首个版本计划支持/,scope:/商品信息和当前库存数量/,conversion:/Excel，请先将库存表另存为 CSV/,history:/不支持导入历史出入库记录/,policy:/不提供数据迁移协助或代办服务/,guide:/操作手册自行迁移数据/,obsolete:/迁移咨询|迁移至 IMS|字段尚未确定|如需迁移/}
];

test('The first IMS release plans CSV import of product details and current stock only',()=>{
  for(const {locale,prefix,plan,scope,conversion,history,obsolete} of importCopy) {
    const html=read(prefix+'contact.html');
    const snippets=[
      html.match(/<meta name="description" content="([^"]+)"/)[1],
      html.match(/<meta property="og:description" content="([^"]+)"/)[1],
      html.match(/<\/h1><span>([^<]+)<\/span>/)[1],
      importFAQ.answer[locale]
    ];
    for(const text of snippets) {
      for(const marker of [plan,scope,conversion,/CSV/]) assert.match(text,marker);
    }
    assert.match(importFAQ.answer[locale],history);
    assert.ok(importFAQ.keywords[locale].includes('CSV'));
    assert.ok(html.includes('id="faq-answer-'+importFAQ.id+'">'+importFAQ.answer[locale]+'</div>'));
    assert.doesNotMatch(html.match(/<head>[\s\S]*?<\/head>/)[0]+html.match(/<h1>.*?<\/span>/)[0]+importFAQ.answer[locale],obsolete);
  }
  const product=read('ja/ims.html').split('id="ims-faq"')[1].split('</section>')[0];
  const entry=product.split('<details id="csv-import">')[1];
  assert.ok(entry?.startsWith('<summary>'+importFAQ.question.ja+'</summary>'));
  const answer=entry.split('</details>')[0];
  assert.ok(answer.replaceAll('<br>','').includes(importFAQ.answer.ja));
  assert.match(answer,/<a href="contact\.html">製品について問い合わせる<\/a>/);
  assert.doesNotMatch(answer,importCopy[0].obsolete);
});

test('Users follow the app guide themselves without migration assistance',()=>{
  for(const {locale,prefix,policy,guide} of importCopy) {
    const intro=read(prefix+'contact.html').match(/<\/h1><span>([^<]+)<\/span>/)[1];
    const conditions=read(prefix+'license.html').split('<details id="conditions">')[1].split('</details>')[0];
    for(const text of [intro,importFAQ.answer[locale],conditions]){
      assert.match(text,policy);
      assert.match(text,guide);
    }
    assert.doesNotMatch(conditions,/返金、移行|refunds, migration|退款、迁移/);
  }
});

test('both planned products accept individual and corporate contracts for business use',()=>{
  const {faq}=JSON.parse(read('content/faq-content.json'));
  const entries=faq.filter(item=>item.id==='license-eligibility');
  assert.equal(entries.length,1);
  const [entry]=entries;
  for(const [prefix,locale,scope,restriction] of [
    ['ja/','ja',/法人・個人.*予定.*個人事業主/,/法人契約は1契約につき1法人/],
    ['','en',/plan to offer.*individuals.*sole proprietors.*organizations/,/Each corporate agreement covers one legal entity/],
    ['zh/','zh-CN',/计划.*法人和个人.*个体工商户/,/法人签约时，每份合同仅适用于一个法人/]
  ]){
    const question=entry.question[locale],answer=entry.answer[locale];
    assert.match(answer,/IMS License.+IMS License Plus/);
    assert.match(answer,scope);
    const contact=read(prefix+'contact.html'),terms=read(prefix+'license.html');
    assert.ok(contact.includes(question) && contact.includes(answer));
    assert.match(terms,restriction);
    assert.match(faq.find(item=>item.id==='license-group-company').answer[locale],restriction);
    if(locale==='ja')assert.ok(read('ja/ims.html').includes('<details id="license-eligibility"><summary>'+question+'</summary><p>'+answer+'</p></details>'));
  }
});
