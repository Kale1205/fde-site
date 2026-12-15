import {readFileSync} from 'node:fs';
import {priceBook, money, campaignCopy, subscriptionCopy} from '../price-policy.js';
const arrow='<svg class="hp-arrow" viewBox="0 0 92 80" preserveAspectRatio="none" aria-hidden="true"><path d="M80 4C100 44 76 73 12 68M12 68l10-8M12 68l12 6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const marker='<svg class="hp-swash" viewBox="0 0 280 30" preserveAspectRatio="none" aria-hidden="true"><path d="M3 13Q43 8 83 11T164 10T274 7L277 23Q230 24 186 25T102 24T5 28Z" fill="currentColor"/><path d="M7 10Q75 6 130 9T270 4L272 20Q204 21 157 20T10 24Z" fill="currentColor" opacity=".42"/></svg>';
const localeOf=file=>file.startsWith('ja/')?'ja':file.startsWith('zh/')?'zh':'en';

function comparisonUnit(locale, key) {
  const tax = campaignCopy[locale].tax;
  if (locale === 'ja') return (key === 'license' ? '月額' : '買い切り') + '（' + tax + '）';
  if (key === 'license') return locale === 'en' ? 'Monthly' : '按月订阅';
  return (locale === 'en' ? 'One-time purchase' : '一次性购买') + ' · ' + tax;
}

export function pricePanel(key, locale, context) {
  const c = campaignCopy[locale], sub = subscriptionCopy[locale], book = priceBook(locale);
  const monthly = key === 'license', order = context === 'order', live = context === 'license';
  const amount = money(monthly ? book.license.monthly : book.plus.launch, locale, {word:live});
  const attr = live ? 'data-license-price' : `class="${order ? 'order-product-price' : 'plan-price'}"`;
  const price = `<strong ${attr}>${amount}${order && !monthly ? `<small> ${book.currency}</small>` : ''}</strong>`;
  const label = monthly
    ? `<div class="hp-was hp-free">${sub.free}</div>`
    : `<div class="hp-annotation" aria-hidden="true"><span>${c.launch}</span><strong>${c.off}</strong>${arrow}</div><div class="hp-was"><span>${c.standard}</span><s>${money(book.plus.standard,locale,{word:live})}</s></div>`;
  // The IMS comparison places the billing type on its own line below each amount.
  const unit = context === 'ims' ? comparisonUnit(locale, key) : monthly ? sub.unit : c.tax;
  const detail = monthly ? `${sub.from} · ${{ja:'Updates込み',en:'Updates included',zh:'包含 Updates'}[locale]}` : c.duration;
  const duration = context === 'ims' ? detail.replace('・', '・<wbr>') : detail;
  return `<!-- Plan price ${key} -->\n<div class="handdrawn-price hp-combined" data-plan-price="${key}"${live && monthly ? ' hidden' : ''}>${label}<div class="hp-current"><span class="hp-number">${marker}${price}</span><small>${unit}</small></div><span class="hp-duration">${duration}</span></div>\n<!-- End plan price ${key} -->`;
}

export function planTerms(locale) {
  return `<!-- Planned campaign terms -->\n<p class="campaign-terms" data-campaign-terms>${campaignCopy[locale].terms}</p>\n<!-- End planned campaign terms -->`;
}
export function updatesDetails(locale) {
  const sub = subscriptionCopy[locale];
  return `<div class="updates-strip"><strong>License Updates</strong><span>${sub.free}</span><span>${sub.from} <strong>${sub.rate}</strong></span></div>\n<p class="updates-note">${sub.access}</p>`;
}

function licensePricing(html,locale) {
  const c = campaignCopy[locale], sub = subscriptionCopy[locale], {plus} = priceBook(locale);
  const format = n => money(n,locale,{word:true});
  const summary = ['license','plus'].map(key => pricePanel(key,locale,'license')).join('\n');
  const row = `<td><span class="campaign-matrix-price"><strong>${sub.free}</strong><small>${sub.from} ${sub.rate}</small></span></td><td><span class="campaign-matrix-price"><span>${c.standard} <s>${format(plus.standard)}</s></span><strong>${format(plus.launch)}</strong><small>${c.duration}</small></span></td>`;
  const label = {ja:'予定料金',en:'Planned price',zh:'计划价格'}[locale];
  const heading = {ja:'LicenseのUpdates',en:'License Updates',zh:'License 更新服务'}[locale];
  const billing = {
    ja:`初月は無料です。2か月目からは月額${format(priceBook(locale).license.monthly)}（税込）で、毎月利用期間を更新します。`,
    en:`The first month is free. From month two, your License renews monthly at ${sub.rate}.`,
    zh:`首月免费，第2个月起每月支付 ${format(priceBook(locale).license.monthly)} 续订 License。`,
  }[locale];
  const target = new RegExp(`<div><h2>${heading}</h2>.*?</div>`);
  if (!target.test(html)) throw Error(`Missing Updates section: ${locale}`);
  return html.replace(target,`<div><h2>${heading}</h2><p>${billing}</p><p>${sub.access}</p></div>`)
    .replace(/ data-campaign-standard="[^"]*"/g,'')
    .replace(/(<div class="license-decision-price">)[\s\S]*?(?=\n          <div class="license-decision-responsibility">)/,
      (_,open) => `${open}<p class="decision-label">${label}</p>${summary}</div>`)
    .replace(/(<tbody>\s*<tr><th scope="row">[^<]+<\/th>)<td>.*?<\/tr>/,(_,head) => head+row+'</tr>');
}

export function withCampaignPrices(file,source) {
  const page = file.split('/').pop().replace('.html','');
  if (!/^<!doctype html>/i.test(source) || !['ims','quiet-form','order','license'].includes(page)) return source;
  const locale = localeOf(file), prefix = locale === 'en' ? '' : '../';
  const version = source.includes('campaign-prices.css?v=BUILD') ? 'BUILD' : readFileSync(new URL('../build-version.txt',import.meta.url),'utf8').trim();
  let html = source.replace(/<!-- Campaign assets -->\n[\s\S]*?<!-- End campaign assets -->\n/g,'')
    .replace(/<!-- Planned campaign terms -->\n[\s\S]*?<!-- End planned campaign terms -->\n/g,'');
  if (page === 'license') {
    html = licensePricing(html,locale);
  } else {
    const tag = page === 'order' ? 'order-product-price' : 'plan-price';
    const panels = /<!-- Plan price (license|plus) -->[\s\S]*?<!-- End plan price \1 -->/g;
    html = html.replace(panels, block => block.match(/<strong class="(?:plan-price|order-product-price)">.*?<\/strong>/)[0]);
    let index = 0;
    html = html.replace(/<strong class="(plan-price|order-product-price)">.*?<\/strong>/g, (original,cls) => {
      const key = ['license','plus'][index++];
      const price = pricePanel(key,locale,page);
      if (cls !== tag || !key || !price.includes(original)) throw Error(`Unexpected price: ${file}/${key}`);
      return price;
    });
    if (index !== 2) throw Error(`Expected two prices: ${file}`);
  }
  const anchor = page === 'license' ? '        <div class="license-matrix-region"' : page === 'order' ? '    <section class="order-updates"' : '<div class="updates-strip">';
  if (!html.includes(anchor)) throw Error(`Missing terms boundary: ${file}`);
  html = html.replace(anchor,planTerms(locale)+'\n'+anchor);
  const assets = `<!-- Campaign assets -->\n<link rel="stylesheet" href="${prefix}campaign-prices.css?v=${version}">\n<script defer src="${prefix}campaign-prices.js?v=${version}"></script>\n<!-- End campaign assets -->\n`;
  const boundary = html.includes('ims-extended')
    ? html.match(/(?:<meta name="theme-color" content="#073e2c">\n)?<link rel="stylesheet" href="(?:\.\.\/)?na5-paint\.css/)[0]
    : '</head>';
  return html.replace(boundary,assets+boundary);
}
