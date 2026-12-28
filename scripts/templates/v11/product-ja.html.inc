<!doctype html>
<html lang="ja" data-ims-chrome="v6" data-v7-shared-nav>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0a261a">
<script>
  if (new URLSearchParams(location.search).get('entrance') === 'water') {
    const theme = document.querySelector('meta[name="theme-color"]');
    theme.dataset.productColor = theme.content;
    theme.content = matchMedia('(max-width: 600px) and (orientation: portrait)').matches ? '#223c60' : '#111c29';
    document.documentElement.classList.add('water-preparing');
    const sheet = document.createElement('link');
    sheet.rel = 'stylesheet';
    sheet.href = '../water/entrance.css?v=23';
    document.head.append(sheet);
    // Only the lake route needs these. Start its dependency chain alongside the page.
    function preload(file, as) {
      const link = document.createElement('link');
      link.rel = as ? 'preload' : 'modulepreload';
      if (as) link.as = as;
      if (as === 'image') link.crossOrigin = 'anonymous';
      link.href = '../water/' + file;
      document.head.append(link);
    }
    preload('willow-river.jpg', 'image');
    preload('vendor/three.core.min.js');
    preload('vendor/three.module.min.js');
    preload('entrance.js?v=23');
    preload('closeup.js?v=23');
    import('../water/dv01-asset.js?v=21').catch(() => {});
    preload('world.js?v=23');
    preload('vendor/gsap.min.js', 'script');
  }
</script>
<style>html{background-color:#0a261a}html:is(.water-preparing,.water-projecting){background:#111c29;color-scheme:dark}html.water-preparing body{visibility:hidden}html.water-preparing #water-gate{visibility:visible}
@media (max-width: 600px) and (orientation: portrait) {
  html:is(.water-preparing,.water-projecting) {
    --river-sky: #223c60;
    --river-water: #071420;
    background: linear-gradient(var(--river-sky) 40%,var(--river-water) 65%) fixed var(--river-sky);
  }
  html.water-preparing body.na5 {
    visibility: visible;
    background: var(--river-water) !important;
  }
  html.water-preparing body > :not(#water-gate) { visibility: hidden; }
}
</style>

<title>在庫管理ソフト IMS｜飲食店の入庫・残数確認と自社開発の費用比較 | Baked Kale</title>
<meta name="description" content="小さな飲食店で入庫と残数確認を簡単にしたい方へ。Windows向け在庫管理アプリIMSの操作を3画面で紹介し、Excelの継続、自作、IMSを使った自社開発の費用と手間を比較します。月額版は{{licenseRate}}の予定。{{launchDate}}の発売を目標に開発中で、購入・試用はできません。">
<meta name="robots" content="index,follow,max-image-preview:large">
  <link rel="canonical" href="https://kale1205.github.io/fde-site/ja/ims.html">
  <link rel="alternate" hreflang="en" href="https://kale1205.github.io/fde-site/ims.html">
  <link rel="alternate" hreflang="ja" href="https://kale1205.github.io/fde-site/ja/ims.html">
  <link rel="alternate" hreflang="zh-CN" href="https://kale1205.github.io/fde-site/zh/ims.html">
  <link rel="alternate" hreflang="x-default" href="https://kale1205.github.io/fde-site/ims.html">





<meta property="og:type" content="website">
<meta property="og:site_name" content="Baked Kale FDE">
<meta property="og:title" content="在庫管理ソフト IMS｜飲食店の入庫・残数確認と自社開発の費用比較 | Baked Kale">
<meta property="og:description" content="小さな飲食店で入庫と残数確認を簡単にしたい方へ。Windows向け在庫管理アプリIMSの操作を3画面で紹介し、Excelの継続、自作、IMSを使った自社開発の費用と手間を比較します。月額版は{{licenseRate}}の予定。{{launchDate}}の発売を目標に開発中で、購入・試用はできません。">
<meta property="og:url" content="https://kale1205.github.io/fde-site/ja/ims.html">


<link rel="icon" type="image/svg+xml" sizes="any" href="../assets/bakedkale-character.svg?v=tab-v1">
<link rel="icon" type="image/png" sizes="32x32" href="../assets/bakedkale-tab-v1-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="../assets/bakedkale-tab-v1-16.png">
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://kale1205.github.io/fde-site/#organization",
      "name": "Baked Kale",
      "alternateName": "Baked Kale",
      "url": "https://kale1205.github.io/fde-site/",
      "logo": {
        "@type": "ImageObject",
        "url": "https://kale1205.github.io/fde-site/assets/baked-kale-logo.svg"
      }
    },
    {
      "@type": "WebSite",
      "@id": "https://kale1205.github.io/fde-site/#website",
      "name": "Baked Kale | IMS",
      "url": "https://kale1205.github.io/fde-site/",
      "publisher": {
        "@id": "https://kale1205.github.io/fde-site/#organization"
      }
    },
    {
      "@type": "WebPage",
      "@id": "https://kale1205.github.io/fde-site/ja/ims.html#webpage",
      "name": "在庫管理ソフト IMS｜飲食店の入庫・残数確認と自社開発の費用比較 | Baked Kale",
      "url": "https://kale1205.github.io/fde-site/ja/ims.html",
      "inLanguage": "ja",
      "isPartOf": {
        "@id": "https://kale1205.github.io/fde-site/#website"
      },
      "about": {
        "@id": "https://kale1205.github.io/fde-site/#fde-ims"
      }
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://kale1205.github.io/fde-site/#fde-ims",
      "name": "IMS",
      "url": "https://kale1205.github.io/fde-site/ja/ims.html",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Windows",
      "applicationSubCategory": "在庫管理ソフト",
      "creativeWorkStatus": "開発中",
      "description": "小さな飲食店で入庫と残数確認を簡単にしたい方へ。Windows向け在庫管理アプリIMSの操作を3画面で紹介し、Excelの継続、自作、IMSを使った自社開発の費用と手間を比較します。月額版は{{licenseRate}}の予定。{{launchDate}}の発売を目標に開発中で、購入・試用はできません。",
      "featureList": [
        "在庫一覧と検索",
        "入庫記録",
        "出庫記録",
        "在庫不足の表示"
      ],
      "audience": {
        "@type": "BusinessAudience",
        "audienceType": "飲食店などの小規模事業者や、在庫管理システムの自社開発を検討する事業者"
      },
      "provider": {
        "@id": "https://kale1205.github.io/fde-site/#organization"
      }
    }
  ]
}
</script>

<!-- Shared site chrome -->
<link rel="stylesheet" href="../site-chrome.css?v={{build}}">
<script type="module" src="../ims-v9/site-chrome.js?v={{build}}"></script>
<!-- End shared site chrome -->
<link rel="stylesheet" href="../gallery-ui.css?v={{build}}">
<link rel="stylesheet" href="../quiet-form.css?v={{build}}">
<link rel="stylesheet" href="../sculpture-motion.css?v={{build}}">
<script type="module" src="../ims-v9/sculpture-motion.js?v={{build}}"></script>
<script defer src="../ims-v9/gallery-ui.js?v={{build}}"></script>


<!-- Campaign assets -->
<link rel="stylesheet" href="../campaign-prices.css?v={{build}}">
<script defer src="../campaign-prices.js?v={{build}}"></script>
<!-- End campaign assets -->
<link rel="stylesheet" href="../v5r.css?v={{build}}">
<link rel="stylesheet" href="../na5-paint.css?v={{build}}"><link rel="stylesheet" href="../na5-home.css?v={{build}}">
<link rel="stylesheet" href="../na6-art.css?v={{build}}">
<link rel="stylesheet" href="../ims-v6-chrome.css?v={{build}}">
<link rel="stylesheet" href="../ims-device-showcase.css?v={{build}}">
<link rel="stylesheet" href="../ims-cm-embed-v9.css?v={{build}}">
<script defer src="../ims-cm-embed-v9.js?v={{build}}"></script>
<script defer src="../na5-paint.js?v={{build}}"></script>
<script defer src="../ims-cm-v9.js?v={{build}}"></script>
<link rel="stylesheet" href="../ims-guides.css?v={{build}}">
<script defer src="../ims-guides.js?v={{build}}"></script>
<style>
/* Japanese IMS only. The two primary links explain the work before the price. */
#product .ims-intro > p {font-size:clamp(1rem,1.5vw,1.25rem);line-height:1.72;word-break:keep-all;overflow-wrap:anywhere;text-wrap:balance}
#product .ims-choices {max-width:1024px;row-gap:clamp(9px,1.5vh,15px)}
#product .ims-choice .ims-name {font-size:clamp(.9375rem,1.25vw,1.125rem);letter-spacing:.015em;color:var(--na5-lime);line-height:1.35}
#product .ims-choice h2 {font-size:clamp(1.125rem,2.25vw,2rem);line-height:1.3;margin-top:.25rem;letter-spacing:-.035em}
#product .ims-choice > p:not(.ims-label) {font-size:clamp(1rem,1.24vw,1.125rem);line-height:1.68;max-width:18em;word-break:keep-all;overflow-wrap:anywhere}
#product .ims-choice > .ims-label {font-size:.875rem;line-height:1.6;word-break:normal}
#product .ims-path {align-self:end;display:flex;flex-direction:column;align-items:center;gap:8px}
#product .ims-path a,#product .ims-follow a {display:inline-flex;align-items:center;justify-content:center;min-height:44px;font-size:.9375rem;font-weight:600;line-height:1.5;text-underline-offset:.3em}
#product .ims-path .ims-step,#product .ims-follow a:first-child {padding:.65rem 1.4rem;border-radius:2rem;color:#0c3325;background:#d3efb0;text-decoration:none}
#product :is(.ims-path .ims-step,.ims-follow a:first-child):hover {background:#ebfdd3}
#product .ims-path .ims-jump,#product .ims-follow a+a {text-decoration:underline;text-decoration-thickness:1px}
#product .ims-path .ims-jump:hover,#product .ims-follow a+a:hover {color:#fff}
#product .ims-availability {margin-top:1rem;font-size:.875rem}
#product .ims-availability a {padding-inline:.2rem;text-decoration:underline}
#product #receiving,#product #build-options {max-width:1080px;margin-inline:auto;text-align:center;padding-block:clamp(32px,3.8vw,58px)}
#product #receiving {margin-top:clamp(24px,3.6vw,54px)}
#product :is(#receiving,#build-options) .bk-overline {font-size:.875rem;line-height:1.6;letter-spacing:.055em;color:var(--na5-lime);font-weight:650;margin:0}
#product :is(#receiving,#build-options) h2,#ims-faq > h2 {font-size:clamp(1.5rem,3vw,2.625rem);line-height:1.4;text-align:center;letter-spacing:-.04em;word-break:keep-all;overflow-wrap:anywhere;text-wrap:balance;margin:.75rem auto 0}
#product :is(#receiving,#build-options) .bk-deck {font-size:clamp(1rem,1.28vw,1.125rem);line-height:1.9;margin:1rem auto 2rem;text-wrap:balance}
#receiving .bk-frames p,#ims-faq details p {font-size:1rem;line-height:1.85}
#product .ims-takeaway {display:flex;align-items:center;gap:1rem clamp(24px,4vw,64px);background:#09271f99;border-inline-start:3px solid var(--na5-lime);text-align:left;margin-top:2rem;padding:clamp(18px,2.5vw,34px)}
#product .ims-takeaway p {font-size:1rem;line-height:1.85;margin:0}
#product .ims-takeaway strong {display:block;margin-bottom:.5rem;font-size:1.125rem;color:var(--na5-pale);line-height:1.55;text-wrap:pretty}
#product .ims-follow {display:flex;flex-direction:column;align-items:center;flex-shrink:0;gap:8px}
#build-options table {border-collapse:collapse;width:100%;table-layout:fixed;font-size:1rem;color:var(--na5-body);line-height:1.7;text-align:left}
#build-options :is(th,td) {padding:1.1rem clamp(10px,1.5vw,24px);vertical-align:top;border-bottom:1px solid var(--na5-seam);text-wrap:pretty;overflow-wrap:anywhere}
#build-options th {font-weight:650;color:var(--na5-pale)}
#build-options :is(th,td):first-child {width:21%;padding-left:0}
#build-options :is(th,td):last-child {padding-right:0}
#build-options thead th {font-size:.9375rem;color:var(--na5-lime);padding-block:.75rem}
#build-options td span {display:none}
#product #build-options {border-block-end:1px solid var(--na5-seam)}
#product .ims-cm-v9-product {margin-bottom:0}
.na5-index #ims-faq {scroll-margin-top:8px}
#ims-faq > h2 {margin-bottom:1.2rem}
#ims-faq .na4-faq {margin-inline:auto}
#ims-faq .na4-faq summary {line-height:1.6;text-wrap:balance}
#product #build-options .bk-deck {text-wrap:balance}
#ims-faq .na4-faq p a {display:inline-flex;align-items:center;min-height:44px;text-decoration:underline}
@media(min-width:761px) {
 #product .ims-intro {margin-block:clamp(16px,3vh,36px) clamp(18px,3.2vh,36px)}
 #product .ims-choice > .ims-art {width:clamp(134px,min(16vw,21vh),206px)}
 #product .ims-choice:first-child {border-inline-end:1px solid var(--na5-seam);margin-right:calc(-1 * clamp(9px,1.1vw,18px));padding-right:calc(clamp(0px,5vw - 32px,46px) + clamp(9px,1.1vw,18px))}
}
@media(min-width:761px) and (max-height:800px) {
 .quiet-home #product.quiet-hero {padding-top:1.125rem}
 #product .ims-intro {margin-block:.875rem}
 #product .ims-choice > .ims-art {width:clamp(120px,18.5vh,148px)}
 #product .ims-choice .ims-name {font-size:.9375rem}
 #product .ims-choice h2 {font-size:1.5rem}
 #product .ims-choices {row-gap:.5rem}
}
@media(max-width:760px) {
 #product .ims-choices {column-gap:clamp(10px,3.5vw,20px);row-gap:.65rem}
 #product .ims-choice {padding-inline:0}
 #product .ims-choice .ims-name {font-size:clamp(.875rem,3.75vw,1rem);letter-spacing:0}
 #product .ims-choice > p:not(.ims-label) {font-size:1rem;line-height:1.6;line-break:strict}
 #product .ims-path .ims-step {padding:.5rem .2rem;width:100%;font-size:clamp(.875rem,3.8vw,1rem)}
 #product .ims-path .ims-jump {font-size:.875rem}
 #product .ims-choice > .ims-art {width:clamp(100px,31vw,160px)}
 #product .ims-availability {text-align:center;margin-top:.625rem}
 #product .ims-availability a {display:flex;width:max-content;margin:4px auto 0}
 #product #receiving,#product #build-options,#product :is(#receiving,#build-options) h2,#ims-faq > h2 {text-align:left}
 #product :is(#receiving,#build-options) .bk-deck {margin-block:1rem 1.5rem;text-wrap:pretty}
 #product .ims-takeaway {align-items:stretch;flex-direction:column}
 #product .ims-follow {flex-direction:row;justify-content:space-evenly;gap:8px 1rem;flex-wrap:wrap}
 #product .ims-follow a:first-child {padding-inline:.875rem}
 #build-options table,#build-options tbody {display:block}
 #build-options thead {position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}
 #build-options tbody tr {display:block;border-top:1px solid var(--na5-seam);padding-block:1.1rem}
 #build-options tbody :is(th,td) {border:0;padding:0}
 #build-options tbody th:first-child {display:block;width:100%;font-size:1.125rem}
 #build-options tbody td {display:grid;grid-template-columns:4.5em minmax(0,1fr);gap:.5rem;margin-top:.6rem}
 #build-options td span {display:block;font-size:.9375rem;color:var(--na5-lime);font-weight:600}
 #build-options .ims-takeaway {margin-top:.5rem}
 #plans #license-plus .ims-action-label {max-width:9em;word-break:normal;line-break:strict;text-wrap:wrap}
 #ims-faq .na4-faq p {margin-right:0}
}
@media(max-width:370px) {
 #product .ims-choice > .ims-art {width:min(100%,104px)}
 #product .ims-path .ims-step {letter-spacing:-.045em}
 #product .ims-choices {row-gap:.5rem}
 #product .ims-intro {margin-block:.875rem}
}
</style>
</head>
<body class="gallery-page quiet-home na5 na5-index ims-v9-paint">
<script>
  if (document.documentElement.classList.contains('water-preparing')) {
    const gate = document.createElement('dialog');
    gate.id = 'water-gate';
    gate.tabIndex = -1;
    gate.setAttribute('aria-label', 'Baked Kale 商品サイト入口');
    gate.innerHTML = '<div class="water-stage" aria-hidden="true"></div><button class="water-word" aria-label="Baked Kale の文字を通って商品サイトへ" hidden></button><button class="water-enter" type="button" aria-label="skip（演出をスキップして商品ページへ）" hidden>skip</button><a class="water-skip" href="ims.html">演出をスキップして商品サイトへ</a>';
    gate.insertAdjacentHTML('beforeend',
      '<div class="water-edge-top" aria-hidden="true"></div>' +
      '<div class="water-edge-bottom" aria-hidden="true"></div>');
    document.body.append(gate);
    gate.showModal();
    const portrait = matchMedia('(max-width: 600px) and (orientation: portrait)');
    const syncEntranceColor = () => {
      if (gate.open) document.querySelector('meta[name="theme-color"]').content = portrait.matches ? '#223c60' : '#111c29';
    };
    syncEntranceColor();
    portrait.addEventListener('change', syncEntranceColor);
    gate.addEventListener('close', () => portrait.removeEventListener('change', syncEntranceColor), {once:true});
    gate.focus({preventScroll:true});
    gate.addEventListener('cancel', event => {
      event.preventDefault();
      location.replace('ims.html');
    });
    import('../water/entrance.js?v=23').then(module => module.start(gate)).catch(() => {
      gate.classList.add('water-fallback');
      const title = document.createElement('span');
      title.textContent = 'Baked Kale';
      gate.querySelector('.water-stage').replaceChildren(title);
      const button = gate.querySelector('.water-enter');
      button.hidden = false;
      button.onclick = () => location.replace('ims.html');
    });
  }
</script>
<div class="paint-field" aria-hidden="true"><canvas id="spectrumGl"></canvas></div>

<a class="skip-link" href="#main-content">本文へ移動</a>
<div class="site-shell language-ja">
<header class="site-header">
<a class="brand" href="./" aria-label="Baked Kale FDE"><img data-brand-character src="../assets/bakedkale-character-intact.png" width="48" height="45" alt=""><span class="brand-wordmark" aria-hidden="true">Baked Kale<small>FDE / IT Engineering</small></span></a>
<nav class="desktop-nav" aria-label="メインナビゲーション"><a href="./">トップ</a><a href="ims.html" data-ims-destination aria-current="page">IMS・FDE製品</a><a href="lp/" data-lp-destination>広告・LP制作</a><a href="goals.html">概要</a><a href="contact.html">お問い合わせ</a></nav>
<div class="header-actions"><a class="locale-button" data-locale-link href="../ims.html" hreflang="en" lang="en">English</a><a class="locale-button" data-locale-link href="../zh/ims.html" hreflang="zh-CN" lang="zh-CN">简体中文</a><button class="menu-button" type="button" aria-label="メニューを開く" aria-expanded="false" aria-controls="mobile-nav"><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M224 128a8 8 0 0 1-8 8H40a8 8 0 0 1 0-16h176a8 8 0 0 1 8 8ZM40 72h176a8 8 0 0 0 0-16H40a8 8 0 0 0 0 16Zm176 112H40a8 8 0 0 0 0 16h176a8 8 0 0 0 0-16Z"/></svg></button></div>
<nav class="mobile-nav" id="mobile-nav" aria-label="メニューを開く" hidden><a href="./">トップ</a><a href="ims.html" data-ims-destination aria-current="page">IMS・FDE製品</a><a href="lp/" data-lp-destination>広告・LP制作</a><a href="goals.html">概要</a><a href="contact.html">お問い合わせ</a></nav>
</header>
<main id="main-content">
<section class="quiet-hero" id="product" aria-labelledby="hero-title">
<div class="section-frame">
<p class="release-line" data-release-notice><span aria-hidden="true">—</span><span>{{releaseTarget}}<span class="release-availability">現在は購入・試用できません。</span></span></p>
{{productIntro}}
<section id="receiving" class="bk-walk" aria-labelledby="receiving-title">
  <p class="bk-overline">そのまま使う　／　IMS License</p>
  <h2 id="receiving-title">入庫から残数確認までの<wbr>3ステップ</h2>
  <p class="bk-deck">牛乳の在庫は2本。<wbr>カフェに18本届いたら、<wbr>数量欄には「18」と入力します。<br>画面ではボールペンを例に、<wbr>在庫が20本になるまでを追います。</p>
  <ol class="bk-frames">
    <li>
      <a class="bk-shot bk-select" href="../assets/ims-stock-select.png" aria-label="1枚目、入庫前の在庫を拡大">
        <img src="../assets/ims-stock-select.png" width="900" height="700" loading="lazy" alt="商品一覧のデモ用ボールペン DEMO-011 は在庫2本で「在庫少」と表示。">
        <span class="bk-ring" aria-hidden="true"></span>
      </a>
      <h3><b>01</b> 商品を探す</h3>
      <p>「DEMO-011」で検索し、デモ用のボールペンを選びます。商品名の右にある「2」が、入庫前の在庫数です。</p>
    </li>
    <li>
      <a class="bk-shot bk-receive" href="../assets/ims-stock-receive.png" aria-label="2枚目、数量の入力欄を拡大">
        <img src="../assets/ims-stock-receive.png" width="900" height="700" loading="lazy" alt="在庫操作は「入荷」。数量／実棚数の欄に18と入力し、在庫変更を確定する画面。">
        <span class="bk-ring" aria-hidden="true"></span>
      </a>
      <h3><b>02</b> 届いた数を入力する</h3>
      <p>在庫操作で「入荷」を選びます。数量欄には今回届いた「18」を入力し、「在庫変更を確定」を押します。</p>
    </li>
    <li>
      <a class="bk-shot bk-history" href="../assets/ims-stock-history.png" aria-label="3枚目、更新後の在庫と移動履歴を拡大">
        <img src="../assets/ims-stock-history.png" width="900" height="700" loading="lazy" alt="商品行は20本で「正常」と表示。最近の在庫移動履歴の入荷行にはプラス18と記録。">
        <span class="bk-ring" aria-hidden="true"></span>
      </a>
      <h3><b>03</b> 在庫と履歴を確かめる</h3>
      <p>在庫は「20」に変わりました。「最近の在庫移動履歴」には、今回増えた数が「+18」と残っています。</p>
    </li>
  </ol>
  <p class="bk-hint">各画像を選ぶと全体を拡大できます。開発版のサンプルデータを使用しています。</p>
  <div class="bk-clip"><a href="../assets/ims-v1-operation-ja.mp4" class="bk-play"><svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M3 2Q3 1 4 1.5L14 7.5Q15 8 14 8.5L4 14.5Q3 15 3 14Z" fill="currentColor"/></svg>操作映像を見る<span>12秒</span></a>
  <a class="bk-next" href="#reading">在庫管理の入門・Excelとの比較を読む</a></div>
  <div class="ims-takeaway">
    <p><strong>お店のWindowsパソコンで使う場合</strong>月額制のIMS Licenseは{{licenseRate}}の予定です。契約期間中は本体の利用料と更新料が含まれます。現在、購入・試用はできません。</p>
    <div class="ims-follow"><a href="#license">月額の利用条件を見る</a><a href="#ims-faq">よくある質問</a></div>
  </div>
</section>
<section id="build-options" aria-labelledby="build-title">
  <p class="bk-overline">自社向けに作る　／　IMS License Plus</p>
  <h2 id="build-title">在庫管理の自社開発で、<wbr>費用を抑えるには？</h2>
  <p class="bk-deck">入庫時に「検品者」を記録する例で、<wbr>初期費用と導入後の負担を比べます。</p>
  <table aria-labelledby="build-title">
    <thead><tr><th scope="col">選択肢</th><th scope="col">初期費用</th><th scope="col">作る手間</th><th scope="col">保守</th></tr></thead>
    <tbody>
      <tr>
        <th scope="row">Excelを続ける</th>
        <td><span aria-hidden="true">初期費用</span>既存の契約で足りれば、表を直す人件費が中心。</td>
        <td><span aria-hidden="true">作る手間</span>検品者の列を足し、入力ルールを決める。</td>
        <td><span aria-hidden="true">保守</span>担当者が数式と入力ミスを点検する。</td>
      </tr>
      <tr>
        <th scope="row">ゼロから自作する</th>
        <td><span aria-hidden="true">初期費用</span>設計・開発・テストの人件費と環境の準備費。</td>
        <td><span aria-hidden="true">作る手間</span>商品検索、在庫計算、履歴の保存から作る。</td>
        <td><span aria-hidden="true">保守</span>自社で不具合の修正や更新を続ける。</td>
      </tr>
      <tr>
        <th scope="row">IMSを土台にする</th>
        <td><span aria-hidden="true">初期費用</span>Plusの購入費に、改修とテストの人件費を加える。</td>
        <td><span aria-hidden="true">作る手間</span>既存の入庫画面に検品者欄を加え、履歴への保存を確認する。</td>
        <td><span aria-hidden="true">保守</span>購入者が更新とセキュリティを管理する。</td>
      </tr>
    </tbody>
  </table>
  <div class="ims-takeaway">
    <p><strong>商品検索や入出庫の仕組みを活かしたい場合</strong>IMS License Plusは、ソースコードと技術資料を使い、必要な箇所を自社で改修できる買い切りプランです。予定価格は{{plusRate}}です。検品者欄の追加は自社での改修を想定した例です。</p>
    <div class="ims-follow"><a href="#license-plus">Plusの予定料金を見る</a><a href="#ims-faq">よくある質問</a></div>
  </div>
</section>
<section class="ims-cm-v9 ims-cm-v9-product" aria-labelledby="own-title"><h2 id="own-title">自社開発は、ゼロからじゃなくていい。</h2><figure><ims-pc-demo class="ims-cm-v9-embed" aria-hidden="true"></ims-pc-demo><figcaption>IMS 紹介CM（画面イメージ）。 据え置きPCでホーム、購買・在庫分析、在庫マップ、編集を紹介。架空データです。</figcaption></figure></section>

</div>
</section>
<section class="quiet-plans section-frame" id="plans" aria-labelledby="plan-title">
{{productPlans}}
</section>
<section class="section-frame" id="reading" aria-labelledby="reading-title">
  <h2 id="reading-title">在庫管理の読みもの</h2>
  <div class="bk-reading">
    <a href="guide/inventory-basics.html"><img src="../assets/guide-coffee.svg" width="130" height="116" loading="lazy" alt=""><div><span>在庫管理の基本</span><h3>帳簿に14袋、棚に13袋。<wbr>残りの1袋はどこへ？</h3><span class="bk-next">カフェの一日を読む →</span></div></a>
    <a href="guide/excel-inventory.html"><img src="../assets/guide-ledger.svg" width="130" height="116" loading="lazy" alt=""><div><span>管理方法の選び方</span><h3>Excelのまま？<br>専用ソフトに移る？</h3><span class="bk-next">同じ入庫を比べる →</span></div></a>
  </div>
</section>
<section class="section-frame" id="ims-faq" aria-labelledby="ims-faq-title">
<h2 id="ims-faq-title">IMSの選び方と<wbr>よくある質問</h2>
<div class="na4-faq">
<details id="small-shop"><summary>小さな飲食店で入庫と残数確認を簡単にするには？</summary><p>届いたときに商品を探し、届いた数を入力して、在庫と入庫履歴を確認します。使った分も出庫として記録しておくと、閉店時に残数とその日の動きを確認できます。Windowsでこの流れをそのまま使いたい方には、月額制のIMS Licenseが向いています。<a href="#receiving">開発版の3画面を見る</a></p></details>
<details id="in-house"><summary>在庫管理はゼロから自作した方が安いですか？</summary><p>自作が安く済むかは、作る範囲と保守にかかる時間で変わります。検品者の列を足すだけなら、今のExcelで足りる場合があります。既存の仕組みを使って内製するなら、IMS License Plusの購入費と改修費、導入後の更新費を見積もり、自作の設計・開発・保守費と比べてください。<a href="#build-options">3つの方法を比較する</a></p></details>
<details id="license-eligibility"><summary>個人事業主でもIMSを契約できますか？</summary><p>はい。発売後は、法人・個人を問わず、IMS LicenseとIMS License Plusのどちらも契約できる予定です。個人事業主の方も対象です。</p></details>
<details id="csv-import"><summary>Excelの在庫表を直接取り込めますか？</summary><p>IMSの初回版では、商品情報と現在の在庫数をCSVから取り込める予定です。Excelの在庫表はCSV形式で保存してから取り込みます。過去の入出庫履歴は対象外です。<br>移行支援や代行は行いません。<br>アプリの操作手順書に沿って、ご自身で移行してください。<br><a href="contact.html">製品について問い合わせる</a></p></details>
<details><summary>小さなお店にはどんな在庫管理アプリがおすすめですか？</summary><p>まずはお店の端末で使えて、入庫後に残数と履歴を一緒に見られるものを選びましょう。IMSの初回はWindows向けのインストール型アプリを予定しています。必要なWindowsのバージョンと動作要件は発売前にご案内します。iOS版とiPadOS版の提供時期は未定です。</p></details>
<details><summary>自社向けに改修する場合、保守は誰が担当しますか？</summary><p>IMS License Plusでは、購入者がソースコード、更新、セキュリティを管理します。月額版のUpdatesは含まれません。Baked Kaleによる受託改修や保守の提供範囲は未定です。</p></details>
<details><summary>IMSの月額料金と買い切り価格はいくらですか？</summary><p>IMS Licenseは{{licenseRate}}の予定です。月額料金にはIMSの利用料とUpdatesが含まれます。ソースコード付きのIMS License Plusは買い切りで、{{plusRate}}の予定です。更新・管理は購入者が行います。詳しくは<a href="license.html">ライセンスと利用条件</a>をご確認ください。</p></details>
<details><summary>今すぐ購入や試用はできますか？</summary><p>現在、IMSの購入や試用はできません。{{launchDate}}の発売を目標に開発中です。発売日は確定しておらず、変更になる場合があります。体験版の提供予定はありません。月額制のIMS Licenseは、発売後の契約初月を無料とする予定です。開発版の操作映像は<a href="goals.html#layered-desk">概要ページ</a>でご覧いただけます。</p></details>
</div></section>
</main>
<footer class="site-footer section-frame"><a class="v6-footer-brand" href="./" aria-label="Baked Kale ホーム"><img src="../assets/bakedkale-character-intact.png" width="48" height="48" alt=""><span aria-hidden="true">Baked Kale</span></a><nav class="footer-nav" aria-label="フッターナビゲーション"><a href="./">トップ</a><a href="ims.html" data-ims-destination aria-current="page">IMS・FDE製品</a><a href="lp/" data-lp-destination>広告・LP制作</a><a href="goals.html">概要</a><a href="contact.html">お問い合わせ</a></nav><small>© 2026 Baked Kale FDE</small></footer>
</div>
</body></html>
