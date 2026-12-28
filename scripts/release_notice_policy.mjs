// Build-time copy policy. Never controls checkout or changes product terms.
import {applyApprovedInitialReleaseScope} from './initial_release_copy.mjs';
// A display target only. Keep the same calendar day in every build time zone.
// Historical v8 migration fixtures in initial_release_copy.mjs retain their original dates.
const target = new Date('2027-03-01T00:00:00Z');
const format = locale => new Intl.DateTimeFormat(locale, {dateStyle:'long', timeZone:'UTC'}).format(target);
export const launchDate = {en:format('en-US'), ja:format('ja-JP'), zh:format('zh-CN')};
export const releaseCopy = {
  en: {date: `Target launch: ${launchDate.en}`, unavailable: 'Not yet available for purchase.'},
  ja: {date: `発売目標：${launchDate.ja}`, unavailable: '現在は購入できません。'},
  zh: {date: `目标发布日期：${launchDate.zh}`, unavailable: '目前尚不可购买。'},
};

export function removePurchaseStatusCopy(text) {
  return text
    .replaceAll('IMSは正式販売前です。', '')
    .replaceAll('IMSは正式販売前のため、現時点では予定価格です。', '')
    .replaceAll('IMS is not yet formally on sale, and all USD figures', 'All USD figures')
    .replaceAll('IMS 尚未正式销售，所有美元金额', '所有美元金额')
    .replaceAll('まだ正式販売前のため、現在は購入対象の製品バージョンはありません。', '')
    .replaceAll(' Because the product is not yet formally on sale, there is no current purchase-version number.', '')
    .replaceAll(' Formal sales are not open.', '')
    .replaceAll('正式販売は開始していません。', '')
    .replaceAll(' 正式销售不公开。', '');
}

export function applyReleaseNoticePolicy(source, page) {
  const key=source.includes('<html lang="ja"')?'ja':source.includes('<html lang="zh-CN"')?'zh':'en';
  const t=releaseCopy[key];
  source=applyApprovedInitialReleaseScope(`${key==='en'?'':key+'/'}${page}.html`,source);
  if(page==='license') {
    const notice = `<strong>${t.date}${key === 'en' ? '.' : '。'} ${t.unavailable}</strong>`;
    if (source.includes('data-release-notice')) {
      return source.replace(/(<p class="license-note" data-release-notice>)<strong>[^<]+<\/strong>/, '$1' + notice);
    }
    return source.replace('<p class="license-note">', `<p class="license-note" data-release-notice>${notice}<br>`);
  }
  if(page==='contact'||page==='news') {
    let html=source.replace(/\s*<article class="faq-item" data-faq-id="ims-sale-status">[\s\S]*?<\/article>/g, '');
    html=html.replace(/(<footer\b[\s\S]*?<\/footer>)/, footer=>footer.replace(/(?:^[ \t]*)?<small>(?!©)[\s\S]*?<\/small>/m, ''));
    // These replacements are restricted to visible body copy; SEO stays intact.
    const start=html.indexOf('<body');
    return html.slice(0,start)+removePurchaseStatusCopy(html.slice(start));
  }
  return source;
}
