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
    assert.equal(form(html),form(before),'Fields, validation, options and button copy are preserved');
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
