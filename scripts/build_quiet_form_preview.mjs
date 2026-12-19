import {initialReleaseCopy} from './initial_release_copy.mjs';
import {updatesDetails} from './campaign_prices.mjs';
import {priceBook,money} from '../price-policy.js';
import {withPublicPresentation,pathFor} from './public_presentation.mjs';
export async function renderQuietPreview(locale, {productPage=false}={}){return withPublicPresentation(`${locale==='en'?'':locale+'/'}quiet-form.html`,await renderQuietPreviewContent(locale,productPage));}
import {withSharedImage} from './social_share_metadata.mjs';
// The internal catalog template is still shared by product, order and customer renderers.
import {existsSync,readFileSync} from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { releaseCopy } from './release_notice_policy.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const copy = {
  ja: {
    language: 'ja', title: 'Quiet Form — IMS デザインプレビュー',
    product: 'FDE製品', goals: '概要', news: 'お知らせ', contact: 'お問い合わせ', skip: '本文へ移動', menu: 'メニューを開く',
    release: releaseCopy.ja.date, hero: '自社開発は、<br>ゼロからじゃなくていい。',
    lead: '在庫管理システムIMS（Inventory Management System）とソースコードを、自社の業務に合う仕組みの出発点に。',
    primary: 'ソースコード付きプランを見る', secondary: '開発版の操作映像を見る',
    license: '月額制で、更新もおまかせ。', plus: '自分で変えて、自社だけのアプリへ。',
    comparison: '出発点は2つ', licenseIntro: 'はじめる、整える、使い続ける。', plusIntro: '見える、変えられる、育てていける。',
    terms: '条件を確認', features: '製品の比較',
    rows: [['月額制', '買い切り'], ['ソースコードなし', 'ソースコード一式'], ['社内向け改変なし', '社内向け改変'], ['Updates込み<br>当社が更新・管理', '当社Updates対象外<br>購入者が更新・管理']],
    newsTitle: 'Baked Kaleの現在地。', newsBody: 'Baked Kaleの開発について、<br>お知らせをご覧いただけます。', newsLink: 'お知らせを見る',
  },
  en: {
    language: 'en', title: 'Quiet Form — IMS design preview',
    product: 'Products', goals: 'Our Goals', news: 'News', contact: 'Contact', skip: 'Skip to content', menu: 'Open menu',
    release: releaseCopy.en.date, hero: 'Your own system.<br>Not from scratch.',
    lead: 'IMS (Inventory Management System) and its source code. A starting point for the way your company works.',
    primary: 'Explore the source-code plan', secondary: 'Watch the development recording',
    license: 'Monthly access with Updates included.', plus: 'Make it yours. Make it your company’s app.',
    comparison: 'Two starting points.', licenseIntro: 'Start. Organize. Keep working.', plusIntro: 'See it. Change it. Build on it.',
    terms: 'Review terms', features: 'Compare products',
    rows: [['Monthly subscription', 'One-time purchase'], ['No source code', 'Complete source code'], ['No internal modification', 'Internal modification'], ['Updates included<br>Managed by FDE', 'Not eligible for our Updates<br>Purchaser updates and manages']],
    newsTitle: 'Where Baked Kale is now.', newsBody: 'Follow the development of Baked Kale<br>in our latest news.', newsLink: 'Read the news',
  },
  zh: {
    language: 'zh-CN', title: 'Quiet Form — IMS 设计预览',
    product: '产品', goals: '概览', news: '动态', contact: '联系我们', skip: '跳至正文', menu: '打开菜单',
    release: releaseCopy.zh.date, hero: '开发自己的系统，<br>不必从零开始。',
    lead: '以库存管理系统 IMS（Inventory Management System）及其源代码为起点，打造适合自己业务的工作方式。',
    primary: '查看含源代码的方案', secondary: '观看开发版操作视频',
    license: '按月订阅，包含 Updates。', plus: '亲手改造，成为自己公司的应用。',
    comparison: '两种起点。', licenseIntro: '开始使用，理顺流程，持续运作。', plusIntro: '看得见，改得了，用着不断完善。',
    terms: '查看条件', features: '产品对比',
    rows: [['按月订阅', '一次性购买'], ['不含源代码', '完整源代码'], ['不允许内部修改', '允许内部修改'], ['包含 Updates<br>由 FDE 更新和管理', '不适用官方 Updates<br>由购买方更新和管理']],
    newsTitle: 'Baked Kale 的此刻。', newsBody: '在最新动态中，<br>了解 Baked Kale 的开发进展。', newsLink: '查看动态',
  },
};

export function developmentNotice(locale) {
  const {nativeTitle,nativeScope}=initialReleaseCopy[locale];
  return `<div class="sample-note"><strong>${nativeTitle}</strong><p>${nativeScope}</p></div>`;
}

const locales = { en: '', ja: 'ja/', zh: 'zh/' };
async function renderQuietPreviewContent(locale, productPage) {
  const c = copy[locale];
  const productHref = locale === 'ja' && !productPage ? 'ims.html' : '#plans';
  const lpItem = locale === 'ja' ? '<span class="nav-destination-pending" data-lp-destination aria-disabled="true" aria-label="LP制作（準備中）">LP制作 <span class="nav-destination-status">準備中</span></span>' : '';
  const prefix = locale === 'en' ? '' : '../';
  const alternates = Object.entries(locales).map(([code, dir]) => `<link rel="alternate" hreflang="${code === 'zh' ? 'zh-CN' : code}" href="${prefix}${dir}quiet-form.html">`).join('\n');
  const languageLinks = Object.entries(locales).filter(([code]) => code !== locale).map(([code, dir]) => `<a class="locale-button" data-locale-link href="${prefix}${dir}quiet-form.html" hreflang="${code === 'zh' ? 'zh-CN' : code}" lang="${code === 'zh' ? 'zh-CN' : code}">${{en:'English',ja:'日本語',zh:'简体中文'}[code]}</a>`).join('');
  const productImage = (plus = false, hero = false) => `<img class="${hero ? 'sculpture' : 'comparison-sculpture'}" src="${prefix}assets/${plus ? 'ims-license-plus-customize' : 'ims-license-update'}.webp" alt="" width="960" height="960" ${hero ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
  const featureRows = c.rows.map((row, i) => `<tr><td><span aria-hidden="true">${[true, false, false, true][i] ? '✓' : '—'}</span>${row[0]}</td><td><span aria-hidden="true">${[true, true, true, false][i] ? '✓' : '—'}</span>${row[1]}</td></tr>`).join('\n');
  const html = `<!doctype html>
<html lang="${c.language}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${c.title}</title><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#073e2c">
${alternates}
<link rel="icon" type="image/svg+xml" href="${prefix}assets/baked-kale-mark.svg">
<link rel="stylesheet" href="${prefix}gallery-ui.css"><link rel="stylesheet" href="${prefix}quiet-form.css">
<script defer src="${prefix}gallery-ui.js"></script>
</head>
<body class="gallery-page quiet-home">
<a class="skip-link" href="#main-content">${c.skip}</a>
<div class="site-shell language-${locale}">
<header class="site-header">
<a class="brand" href="quiet-form.html" aria-label="Baked Kale FDE"><img src="${prefix}assets/baked-kale-logo.svg" alt="Baked Kale FDE" width="980" height="240"></a>
<nav class="desktop-nav" aria-label="${c.menu}"><a href="${productHref}">${c.product}</a>${lpItem}<a href="goals.html">${c.goals}</a><a href="contact.html">${c.contact}</a></nav>
<div class="header-actions">${languageLinks}<button class="menu-button" type="button" aria-label="${c.menu}" aria-expanded="false" aria-controls="mobile-nav"><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M224 128a8 8 0 0 1-8 8H40a8 8 0 0 1 0-16h176a8 8 0 0 1 8 8ZM40 72h176a8 8 0 0 0 0-16H40a8 8 0 0 0 0 16Zm176 112H40a8 8 0 0 0 0 16h176a8 8 0 0 0 0-16Z"/></svg></button></div>
<nav class="mobile-nav" id="mobile-nav" aria-label="${c.menu}" hidden><a href="${productHref}">${c.product}</a>${lpItem}<a href="goals.html">${c.goals}</a><a href="contact.html">${c.contact}</a></nav>
</header>
<main id="main-content">
<section class="quiet-hero" id="product" aria-labelledby="hero-title">
<div class="section-frame">
<p class="release-line" data-release-notice><span aria-hidden="true">—</span><span>${c.release}<span class="release-availability">${releaseCopy[locale].unavailable}</span></span></p>
<h1 id="hero-title">${c.hero.split('<br>').map(line => `<span>${line}</span>`).join('')}</h1><p class="quiet-lead">${c.lead}</p>
<div class="quiet-actions"><a class="button" href="#license-plus">${c.primary} <span aria-hidden="true">→</span></a><a class="quiet-text-link" href="goals.html#layered-desk">${c.secondary} <span aria-hidden="true">→</span></a></div>
<div class="sculpture-pair">
<figure>${productImage(false, true)}<figcaption><h2><span>IMS</span> <span>License</span></h2><p>${c.license}</p></figcaption></figure>
<figure>${productImage(true, true)}<figcaption><h2><span>IMS</span> <span>License Plus</span></h2><p>${c.plus}</p></figcaption></figure>
</div></div>
</section>
<section class="quiet-plans section-frame" id="plans" aria-labelledby="plan-title">
<h2 class="quiet-heading" id="plan-title">${c.comparison}</h2>
<table class="quiet-comparison"><caption class="visually-hidden">${c.features}</caption>
<thead><tr><th scope="col"><div class="plan-top">${productImage()}<h3><span>IMS</span> <span>License</span></h3><p>${c.licenseIntro}</p><strong class="plan-price">${money(priceBook(locale).license.monthly,locale)}</strong><a href="license.html?plan=license#comparison">${c.terms} <span aria-hidden="true">→</span></a></div></th>
<th scope="col" id="license-plus"><div class="plan-top">${productImage(true)}<h3><span>IMS</span> <span>License Plus</span></h3><p>${c.plusIntro}</p><strong class="plan-price">${money(priceBook(locale).plus.launch,locale)}</strong><a href="license.html#comparison">${c.terms} <span aria-hidden="true">→</span></a></div></th></tr></thead>
<tbody>${featureRows}</tbody></table>
${updatesDetails(locale)}
${developmentNotice(locale)}
</section>
${productPage?'':`<section class="quiet-news section-frame"><div><h2 class="quiet-heading">${c.newsTitle}</h2><p>${c.newsBody}</p></div></section>`}
</main>
<footer class="site-footer section-frame"><a href="quiet-form.html"><img src="${prefix}assets/baked-kale-logo.svg" alt="Baked Kale FDE" width="980" height="240"></a><nav class="footer-nav" aria-label="Footer"><a href="${productHref}">${c.product}</a>${lpItem}<a href="goals.html">${c.goals}</a><a href="contact.html">${c.contact}</a></nav><small>© 2026 Baked Kale FDE</small></footer>
</div>
</body></html>`;
  return withSharedImage(html);
}

// The three stand-alone mockups have been withdrawn. Render in memory only.
if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  for (const [locale,dir] of Object.entries(locales)) {
    const file = path.join(root,dir,'quiet-form.html');
    if (existsSync(file)) throw Error(`Retired route still present: ${dir}quiet-form.html`);
    const product = readFileSync(path.join(root,dir,'ims.html'),'utf8');
    if (/quiet-form\.html/i.test(product)) throw Error(`Retired link in ${dir}ims.html`);
    const preview = await renderQuietPreview(locale);
    if (!preview.includes('noindex,nofollow')) throw Error(`Invalid internal template: ${locale}`);
  }
}
