// The three public catalogs share these two product paths. Keep the original
// preview table separate: the closed order preview still consumes its rows.
import {pricePanel, planTerms, updatesDetails} from './campaign_prices.mjs';

const copy = {
  ja: {
    title: '在庫管理ソフト IMS',
    intro: '入出庫を記録し、残数と履歴を確認。<wbr>Windows向けに開発中です。',
    plans: 'IMSの予定料金と利用条件',
    availability: 'IMS（Inventory Management System）は、どちらのプランにも操作手順書が付く予定です。 <a href="#ims-faq">よくある質問</a>',
    license: {
      purpose: 'そのまま使う',
      audience: '飲食店の入庫と<wbr>残数確認を<wbr>簡単にしたい。',
      label: '月額制・Updates込み', link: '月額料金を見る',
      guide: {href: '#receiving', text: '入庫の流れを見る'},
      heading: '入出庫と残数を<wbr>まとめて確認',
      body: 'Windowsのパソコンで<wbr>完成したIMSを<wbr>そのまま使うプランです。<wbr>商品ごとに<wbr>残数や不足、<wbr>入出庫の履歴を<wbr>確認できます。',
      scope: '契約期間中の<wbr>利用料と更新料を<wbr>含みます。<wbr>ソースコードの<wbr>提供はありません。',
      action: '利用条件を確認する',
    },
    plus: {
      purpose: '自社向けに作る',
      audience: '開発費を抑えて、<wbr>自社の<wbr>業務フローに<wbr>合わせたい。',
      label: '既存の機能を活用', link: 'Plusの料金を見る',
      guide: {href: '#build-options', text: '作り方と費用を比較'},
      heading: '自社の検品に合わせて<wbr>入庫画面を改修',
      body: 'ソースコードと<wbr>技術資料、<wbr>社内向けの改修権を<wbr>提供する予定です。<wbr>更新とセキュリティは<wbr>購入者が管理します。',
      scope: '月額版のUpdatesは<wbr>含まれません。<wbr>Baked Kaleによる<wbr>受託改修・保守の<wbr>提供範囲は未定です。',
      action: '導入・改修について相談する', terms: 'License Plusの<wbr>利用条件を見る',
    },
  },
  en: {
    title: 'IMS inventory software',
    intro: 'Record stock coming in and going out, check what’s on hand and spot items running low.',
    plans: 'Choose how you’ll use IMS',
    availability: 'IMS (Inventory Management System) is in development for Windows. We plan to include an app user guide with both products. No trial version is planned.',
    recording: 'See how to record a delivery', recordingHref: '#receiving',
    license: {
      purpose: 'Use IMS as it comes',
      audience: 'For restaurants and small businesses that want to check stock before closing each day.',
      label: 'Monthly subscription with Updates', link: 'See features and pricing',
      heading: 'Simplify daily stock checks',
      body: 'Find a product in the inventory list, record incoming and outgoing stock, and see which items are running low.',
      scope: 'Your subscription covers access to IMS and Updates. Source code is not included.',
      action: 'Review License terms',
    },
    plus: {
      purpose: 'Build your own app',
      audience: 'For teams that want to adapt the receiving screen and entry fields to their workflows.',
      label: 'Source code and internal modification rights planned', link: 'See customization and pricing',
      heading: 'Start with the IMS source code',
      body: 'Adapt the inventory screen and stock entry fields to match the way your team works. We plan to supply the source code and technical documentation.',
      scope: 'One-time purchase for internal customization. The scope of any custom development or maintenance by Baked Kale is still undecided.',
      action: 'Ask about adoption and customization', terms: 'Review License Plus terms',
    },
  },
  zh: {
    title: 'IMS 库存管理软件',
    intro: '用 IMS 记录入库和出库，随时查看剩余库存和库存不足的商品。',
    plans: '根据使用目的选择产品',
    availability: 'IMS（Inventory Management System）正在开发中，首个版本计划面向 Windows。两款产品均计划提供应用操作手册。暂无提供试用版的计划。<span class="ims-shortcuts"><a class="ims-jump" href="#receiving">查看入库示例<span aria-hidden="true"> ↓</span></a> <a class="ims-jump" href="#ims-faq">常见问题<span aria-hidden="true"> ↓</span></a></span>',
    license: {
      purpose: '直接使用',
      audience: '适合餐饮店和小型企业。使用现成的软件管理日常库存，记录入库和出库。',
      label: '按月订阅，包含 Updates', link: '查看功能与价格',
      heading: '让日常库存管理更简单',
      body: '在库存列表中搜索商品，记录入库和出库，并查看哪些商品库存不足。',
      scope: '订阅期内可使用 IMS 并获得 Updates 更新服务。不提供源代码。',
      action: '查看使用条款',
    },
    plus: {
      purpose: '开发企业自用应用',
      audience: '适合希望自行开发库存管理应用的企业。以 IMS 源代码为基础，按自己的业务流程进行修改。',
      label: '计划提供源代码和企业内部修改权', link: '了解企业内部开发',
      heading: '无需从零开始开发',
      body: '例如，可根据企业的业务流程调整库存列表界面和出入库的输入字段。计划提供源代码和技术文档。',
      scope: '一次性购买，供企业内部修改使用。Baked Kale 是否提供委托开发和维护服务及其服务范围尚未确定。',
      action: '咨询引入与定制开发', terms: '查看 License Plus 使用条款',
    },
  },
};

const keys = ['license', 'plus'];
const name = key => key === 'license' ? 'IMS License' : 'IMS License Plus';
const target = key => key === 'license' ? 'license' : 'license-plus';
const link = (href, label, style) => `<a class="ims-${style}" href="${href}">${label}<span aria-hidden="true"> →</span></a>`;

// These keys identify the four approved scenes independently of layout or copy.
function productIcon(locale, key, position) {
  const prefix = locale === 'en' ? '' : '../';
  const file = key === 'license' ? 'ims-license-update' : 'ims-license-plus-customize';
  const loading = position === 'hero' ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<img class="ims-art" data-ims-icon="${position}-${key}" src="${prefix}assets/${file}.webp" alt="" width="960" height="960" ${loading}>`;
}

export function productIntro(locale) {
  const c = copy[locale];
  const cards = keys.map(key => {
    const item = c[key];
    const actions = item.guide
      ? `<div class="ims-path"><a class="ims-step" href="${item.guide.href}">${item.guide.text}</a><a class="ims-jump" href="#${target(key)}">${item.link}</a></div>`
      : link('#'+target(key),item.link,'jump');
    return `<article class="ims-choice">
${productIcon(locale, key, 'hero')}
<div class="ims-caption"><p class="ims-name">${name(key)}</p><h2>${item.purpose}</h2></div>
<p>${item.audience}</p><p class="ims-label">${item.label}</p>
${actions}
</article>`;
  });
  return `<div class="ims-intro"><h1 id="hero-title">${c.title}</h1><p>${c.intro}</p></div>
<div class="ims-choices">${cards.join('\n')}</div>
<p class="ims-availability">${c.availability}${c.recording ? ' '+link(c.recordingHref ?? 'goals.html#layered-desk',c.recording,'jump') : ''}</p>`;
}

export function productPlans(locale) {
  const c = copy[locale];
  const cards = keys.map(key => {
    const item = c[key], plus = key === 'plus';
    return `<article class="ims-plan" id="${target(key)}">
<header>${productIcon(locale, key, 'plans')}
<p class="ims-name">${name(key)}</p><h3>${item.heading}</h3></header>
${pricePanel(key,locale,'ims')}
${link(plus ? 'contact.html#contactForm' : 'license.html?plan=license#comparison','<span class="ims-action-label">'+item.action+'</span>','action')}
<p>${item.body}</p><p class="ims-scope">${item.scope}</p>
${plus ? link('license.html#comparison',item.terms,'terms') : ''}
</article>`;
  });
  return `<h2 class="quiet-heading" id="plan-title">${c.plans}</h2>
<div class="ims-options">${cards.join('\n')}</div>
${planTerms(locale)}
${updatesDetails(locale)}`;
}
