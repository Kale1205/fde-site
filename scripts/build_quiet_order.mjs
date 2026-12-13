import {withV14Presentation} from './v14_presentation.mjs';
import {renderClassicImsProduct} from './build_quiet_homepages.mjs';
import {priceBook,money} from '../price-policy.js';
import {withPublicPresentation,pathFor} from './public_presentation.mjs';
export function renderQuietOrder(source,home){return withPublicPresentation(pathFor(source,'order.html'),renderApprovedQuietOrder(source,home));}
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {releaseCopy} from './release_notice_policy.mjs';
import {approvedHeadPrefix} from './approved_head_prefix.mjs';
import {applyApprovedInitialReleaseScope} from './initial_release_copy.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const copy={
  ja:{eyebrow:'販売前の購入プレビュー',intro:'2つの買い切り商品と、販売開始後の購入手続きをご案内します。',unavailable:'現在は購入できません。',notice:'このページから注文・決済はできません。',products:'2つの商品',facts:[['買い切り・永続利用','ソースコードなし','当社Updatesは任意の月額契約'],['買い切り・永続利用','ソースコード一式・社内向け改変','購入者が更新・管理。当社Updates対象外']],updates:['購入後3か月は含む','4か月目以降'],month:'/月（税込）',cancel:'Updatesは任意契約です。未契約でも購入時のバージョンを利用でき、有料契約へ自動移行しません。',flow:'販売開始後の流れ',flowText:'購入者情報と対象商品を確認し、License Agreement / EULAに同意いただいた後、注文を確定します。',steps:['購入者情報','対象商品','License Agreement / EULA'],terms:'ライセンス条件を見る',back:'製品ページへ戻る',contact:'お問い合わせ',skip:'本文へ移動'},
  en:{eyebrow:'PRE-RELEASE PURCHASE PREVIEW',intro:'Explore two one-time purchase products and the purchase process once sales open.',unavailable:'Not yet available for purchase.',notice:'Orders cannot be completed yet. This page does not accept orders or payments.',products:'Two products',facts:[['One-time purchase · perpetual internal use','No source code','Optional monthly subscription to our Updates'],['One-time purchase · perpetual internal use','Complete source code · internal modification','Purchaser updates and manages. Not eligible for our Updates.']],updates:['First 3 months included','Months 4–6','Month 7 onward'],month:'/mo',cancel:'Updates is optional. You can use the version purchased without a subscription. Paid Updates never starts automatically.',flow:'The purchase process after launch',flowText:'Confirm the purchasing legal entity and selected product, then accept the License Agreement / EULA before completing the order.',steps:['Purchasing legal entity','Selected product','License Agreement / EULA'],terms:'Review product terms',back:'Back to Products',contact:'Contact us',skip:'Skip to content'},
  zh:{eyebrow:'销售前购买流程预览',intro:'了解两种一次性购买产品，以及销售开始后的购买流程。',unavailable:'目前尚不可购买。',notice:'本页不接受订单或付款。',products:'两种产品',facts:[['一次性购买 · 法人内部永久使用','不含源代码','官方 Updates 为可选月度订阅'],['一次性购买 · 法人内部永久使用','完整源代码 · 允许内部修改','由购买方更新和管理，不适用官方 Updates。']],updates:['含最初3个月','第4–6个月','第7个月起'],month:'/月',cancel:'Updates 为可选订阅。未订阅时仍可使用购买时的版本，不会自动转为付费订阅。',flow:'销售开始后的购买流程',flowText:'确认购买法人和所选产品，并同意 License Agreement / EULA 后，即可确认订单。',steps:['购买法人信息','所选产品','License Agreement / EULA'],terms:'查看产品条件',back:'返回产品页',contact:'联系我们',skip:'跳转到正文'}
};

// W07 uses the exact approved homepage products/assets/JPY prices in all locales.
// It is still a static, noindex pre-release notice, never a checkout surface.
function renderApprovedQuietOrder(source,home){
  const locale=source.includes('<html lang="ja"')?'ja':source.includes('<html lang="zh-CN"')?'zh':'en';
  return applyApprovedInitialReleaseScope(`${locale==='en'?'':locale+'/'}order.html`,renderQuietOrderContent(source,home));
}
function renderQuietOrderContent(source,home){
  const locale=source.match(/<html lang="([^"]+)"/)[1];
  const key=locale==='ja'?'ja':locale==='zh-CN'?'zh':'en',t=copy[key],prefix=key==='en'?'':'../';
  const version=home.match(/gallery-ui\.css\?v=([^"\s]+)/)[1];
  const icon=(name,cls='')=>`<img class="${cls}" src="${prefix}assets/phosphor-${name}.svg" width="24" height="24" alt="" aria-hidden="true">`;
  let head=approvedHeadPrefix(source).replace(' data-ims-chrome="v6" data-v7-shared-nav','');
  // Legacy inputs placed the approved favicon after their stylesheet suffix.
  // Retain that single known metadata element without filtering arbitrary tags.
  const favicon=source.slice(0,source.indexOf('</head>')).match(/^[ \t]*<link rel="icon" type="image\/svg\+xml" href="(?:\.\.\/)?assets\/baked-kale-mark\.svg">/m)?.[0];
  if(favicon&&!head.includes(favicon.trim()))head=head.trimEnd()+'\n'+favicon+'\n';
  head=head.trimEnd()+`\n  <link rel="stylesheet" href="${prefix}gallery-ui.css?v=${version}">\n  <link rel="stylesheet" href="${prefix}quiet-pages.css?v=${version}">\n  <script defer src="${prefix}gallery-ui.js?v=${version}"></script>\n`;
  const header=home.match(/<header class="site-header">[\s\S]*?<\/header>/)[0]
    .replaceAll('href="#plans"','href="ims.html#plans"')
    .replace(/href="([^"]*?)(?:ims\.html)?" hreflang=/g,(_,directory)=>`href="${directory}order.html" hreflang=`);
  const footer=home.match(/<footer class="site-footer[\s\S]*?<\/footer>/)[0].replaceAll('href="#plans"','href="ims.html#plans"');
  const release=`<p class="release-line">${releaseCopy[key].date}</p>`;
  const plans=[...home.matchAll(/<div class="plan-top">([\s\S]*?)<\/th>/g)].slice(0,2);
  if(plans.length!==2)throw Error('Approved homepage product anchors missing');
  const products=plans.map((m,i)=>{
    const p=m[1],name=p.match(/<h3>([\s\S]*?)<\/h3>/)[1].replaceAll(/<\/?span>/g,''),tag=p.match(/<p>([\s\S]*?)<\/p>/)[1],price=p.match(/<strong class="plan-price">([^<]+)<\/strong>/)[1];
    const artwork=p.match(/src="([^"]+)"/)[1];
    return `<article class="order-product" aria-labelledby="order-product-${i}">\n        <img class="order-product-art" src="${artwork}" alt="" width="960" height="960" decoding="async">\n        <h2 id="order-product-${i}">${name}</h2><strong class="order-product-price">${price}<small> ${priceBook(key).currency}</small></strong><p class="order-product-tagline">${tag}</p>\n        <ul class="order-product-facts">${t.facts[i].map((fact,j)=>`<li>${icon(i===0&&j===1?'minus':'check','order-fact-icon')}<span>${fact}</span></li>`).join('')}</ul>\n      </article>`;
  }).join('\n');
  return `${head}</head>\n<body class="quiet-page gallery-page order-renewal">\n<a class="skip-link" href="#main-content">${t.skip}</a>\n<div class="site-shell language-${key}">\n${header}\n<main id="main-content">\n  <section class="order-hero section-frame" aria-labelledby="order-title">\n    <img class="order-hero-mark" src="${prefix}assets/baked-kale-mark.svg" width="280" height="280" alt="" aria-hidden="true">\n    <p class="eyebrow">${t.eyebrow}</p><h1 id="order-title">IMS</h1>${release}<p class="order-intro">${t.intro}</p>\n  </section>\n  <div class="order-document section-frame">\n    <aside class="order-notice" aria-labelledby="order-notice-title">${icon('warning-circle','order-notice-icon')}<div><strong id="order-notice-title">${t.unavailable}</strong><p>${t.notice}</p></div></aside>\n    <section class="order-products" aria-label="${t.products}">\n      ${products}\n    </section>\n    <section class="order-updates" aria-labelledby="order-updates-title">\n      <h2 id="order-updates-title">License Updates</h2><dl><div><dt>${t.updates[0]}</dt><dd class="sr-only">License Updates</dd></div>${t.updates.slice(1).map((label,i)=>`<div><dt>${label}</dt><dd>${money(priceBook(key).updates[i],key)}${t.month}</dd></div>`).join('')}</dl><p>${t.cancel}</p>\n    </section>\n    <section class="order-process" aria-labelledby="order-process-title">\n      <h2 id="order-process-title">${t.flow}</h2><p>${t.flowText}</p>\n      <ol class="order-process-rail">${t.steps.map((step,i)=>`<li><span class="order-step-icon">${icon(['user','package','file-text'][i])}</span><span>${step}</span>${i<2?icon('arrow-right','order-step-arrow'):''}</li>`).join('')}</ol>\n      <div class="order-process-actions"><a class="button button-primary" href="license.html">${t.terms}${icon('arrow-right')}</a><a class="order-text-link" href="ims.html#plans">${t.back}${icon('arrow-right')}</a><a class="order-text-link" href="contact.html">${t.contact}${icon('arrow-right')}</a></div>\n    </section>\n  </div>\n</main>\n${footer}\n</div>\n</body>\n</html>\n`;
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  for(const prefix of ['', 'ja/', 'zh/']){
    const file=path.join(root,prefix,'order.html'),source=readFileSync(file,'utf8'),home=await renderClassicImsProduct(prefix ? prefix.slice(0,-1) : 'en');
    const output=withV14Presentation(prefix+'order.html',renderQuietOrder(source,home));
    if(process.argv.includes('--check')){if(source!==output)throw Error(`${prefix}order.html is not composed`);}
    else if(source!==output)process.stdout.write(`*** Begin Patch\n*** Update File: ${file}\n@@\n${source.trimEnd().split('\n').map(x=>'-'+x).join('\n')}\n${output.trimEnd().split('\n').map(x=>'+'+x).join('\n')}\n*** End Patch\n`);
  }
  if(process.argv.includes('--check'))console.log('Quiet Form Order composition is current.');
}
