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

<title>在庫管理ソフト IMS｜月額利用と自社向け開発 | Baked Kale</title>
<meta name="description" content="飲食店などで使えるWindows向け在庫管理ソフトIMSは{{launchMonth}}の発売が目標です。IMS Licenseは{{licenseRate}}の予定。ソースコード付きのIMS License Plusは買い切りです。体験版の提供予定はありません。">
<meta name="robots" content="index,follow,max-image-preview:large">
  <link rel="canonical" href="https://kale1205.github.io/fde-site/ja/ims.html">
  <link rel="alternate" hreflang="en" href="https://kale1205.github.io/fde-site/ims.html">
  <link rel="alternate" hreflang="ja" href="https://kale1205.github.io/fde-site/ja/ims.html">
  <link rel="alternate" hreflang="zh-CN" href="https://kale1205.github.io/fde-site/zh/ims.html">
  <link rel="alternate" hreflang="x-default" href="https://kale1205.github.io/fde-site/ims.html">





<meta property="og:type" content="website">
<meta property="og:site_name" content="Baked Kale FDE">
<meta property="og:title" content="在庫管理ソフト IMS｜月額利用と自社向け開発 | Baked Kale">
<meta property="og:description" content="飲食店などで使えるWindows向け在庫管理ソフトIMSは{{launchMonth}}の発売が目標です。IMS Licenseは{{licenseRate}}の予定。ソースコード付きのIMS License Plusは買い切りです。体験版の提供予定はありません。">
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
      "name": "在庫管理ソフト IMS｜月額利用と自社向け開発 | Baked Kale",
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
      "applicationSubCategory": "在庫管理ソフト",
      "creativeWorkStatus": "開発中",
      "description": "飲食店などで使えるWindows向け在庫管理ソフトIMSは{{launchMonth}}の発売が目標です。IMS Licenseは{{licenseRate}}の予定。ソースコード付きのIMS License Plusは買い切りです。体験版の提供予定はありません。",
      "featureList": [
        "在庫一覧と検索",
        "入庫記録",
        "出庫記録",
        "在庫不足の表示"
      ],
      "audience": {
        "@type": "BusinessAudience",
        "audienceType": "在庫管理ソフトの利用または自社向け開発を検討する事業者"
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
  <p class="bk-overline">IMS 開発版　/　操作例</p>
  <h2 id="receiving-title">入庫を記録する、3つの場面</h2>
  <p class="bk-deck">ボールペンの在庫は2本。<wbr>そこに18本届きました。<wbr>在庫が20本に変わるまでを、開発版の画面で追います。</p>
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
  <a class="bk-next" href="#reading">在庫管理の入門・Excelとの比較を読む<span aria-hidden="true"> ↓</span></a></div>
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
<h2 id="ims-faq-title">IMSのよくある質問</h2><div class="na4-faq"><details><summary>どちらの商品を選べばいいですか？</summary><p>飲食店などで完成した在庫管理ソフトをそのまま使いたい方にはIMS License、ソースコードをもとに自社向けのアプリを開発したい方にはIMS License Plusが向いています。どちらにもアプリの操作手順書を提供する予定です。</p></details><details id="license-eligibility"><summary>個人事業主でもIMSを契約できますか？</summary><p>はい。発売後は、法人・個人を問わず、IMS LicenseとIMS License Plusのどちらも契約できる予定です。個人事業主の方も対象です。</p></details><details id="csv-import"><summary>Excelの在庫表を直接取り込めますか？</summary><p>IMSの初回版では、商品情報と現在の在庫数をCSVから取り込める予定です。Excelの在庫表はCSV形式で保存してから取り込みます。過去の入出庫履歴は対象外です。<br>移行支援や代行は行いません。<br>アプリの操作手順書に沿って、ご自身で移行してください。<br><a href="contact.html">製品について問い合わせる</a></p></details><details><summary>どの端末で使えますか？</summary><p>初回はWindows向けのインストール型アプリを予定しています。対応するWindowsのバージョンと動作要件は、販売開始前にご案内します。</p></details><details><summary>自社の業務に合わせて改修できますか？</summary><p>IMS License Plusでは、社内向けに画面や入力項目、入出庫の流れを変更できる予定です。Baked Kaleによる受託改修や保守の提供範囲は未定です。</p></details><details><summary>IMSの月額料金と買い切り価格はいくらですか？</summary><p>IMS Licenseは{{licenseRate}}の予定です。月額料金にはIMSの利用料とUpdatesが含まれます。ソースコード付きのIMS License Plusは買い切りで、{{plusRate}}の予定です。更新・管理は購入者が行います。詳しくは<a href="license.html">ライセンスと利用条件</a>をご確認ください。</p></details><details><summary>今すぐ購入や試用はできますか？</summary><p>現在、IMSの購入や試用はできません。{{launchMonth}}の発売を目標に開発中です。発売日は未定で、体験版の提供予定はありません。月額制のIMS Licenseは、発売後の契約初月を無料とする予定です。開発版の操作映像は<a href="goals.html#layered-desk">概要ページ</a>でご覧いただけます。</p></details></div></section>
</main>
<footer class="site-footer section-frame"><a class="v6-footer-brand" href="./" aria-label="Baked Kale ホーム"><img src="../assets/bakedkale-character-intact.png" width="48" height="48" alt=""><span aria-hidden="true">Baked Kale</span></a><nav class="footer-nav" aria-label="フッターナビゲーション"><a href="./">トップ</a><a href="ims.html" data-ims-destination aria-current="page">IMS・FDE製品</a><a href="lp/" data-lp-destination>広告・LP制作</a><a href="goals.html">概要</a><a href="contact.html">お問い合わせ</a></nav><small>© 2026 Baked Kale FDE</small></footer>
</div>
</body></html>
