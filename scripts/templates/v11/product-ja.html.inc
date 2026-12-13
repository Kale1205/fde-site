<!doctype html>
<html lang="ja" data-ims-chrome="v6" data-v7-shared-nav>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#073e2c">
<script>
  if (new URLSearchParams(location.search).get('entrance') === 'water') {
    const theme = document.querySelector('meta[name="theme-color"]');
    theme.dataset.productColor = theme.content;
    theme.content = matchMedia('(max-width: 600px) and (orientation: portrait)').matches ? '#223c60' : '#111c29';
    document.documentElement.classList.add('water-preparing');
    const sheet = document.createElement('link');
    sheet.rel = 'stylesheet';
    sheet.href = '../water/entrance.css?v=15';
    document.head.append(sheet);
  }
</script>
<style>html:is(.water-preparing,.water-projecting){background:#111c29;color-scheme:dark}html.water-preparing body{visibility:hidden}html.water-preparing #water-gate{visibility:visible}
@media (max-width: 600px) and (orientation: portrait) {
  html:is(.water-preparing,.water-projecting) {
    --river-sky: #223c60;
    --river-water: #071420;
    background-color: var(--river-sky);
  }
  html.water-preparing body.na5 {
    visibility: visible;
    background: var(--river-water) !important;
  }
  html.water-preparing body > :not(#water-gate) { visibility: hidden; }
}
</style>

<title>IMS｜小規模事業者向け・買い切りの在庫管理ソフト | Baked Kale</title>
<meta name="description" content="IMSは小規模事業者向けに開発中の買い切り型在庫管理ソフトです。初回はWindows向けを予定。在庫一覧・検索、入出庫記録、在庫不足の確認、2つのライセンスを紹介します。">
<meta name="robots" content="index,follow,max-image-preview:large">
  <link rel="canonical" href="https://kale1205.github.io/fde-site/ja/ims.html">
  <link rel="alternate" hreflang="en" href="https://kale1205.github.io/fde-site/ims.html">
  <link rel="alternate" hreflang="ja" href="https://kale1205.github.io/fde-site/ja/ims.html">
  <link rel="alternate" hreflang="zh-CN" href="https://kale1205.github.io/fde-site/zh/ims.html">
  <link rel="alternate" hreflang="x-default" href="https://kale1205.github.io/fde-site/ims.html">





<meta property="og:type" content="website">
<meta property="og:site_name" content="Baked Kale FDE">
<meta property="og:title" content="IMS｜小規模事業者向け・買い切りの在庫管理ソフト | Baked Kale">
<meta property="og:description" content="IMSは小規模事業者向けに開発中の買い切り型在庫管理ソフトです。初回はWindows向けを予定。在庫一覧・検索、入出庫記録、在庫不足の確認、2つのライセンスを紹介します。">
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
      "name": "IMS｜小規模事業者向け・買い切りの在庫管理ソフト | Baked Kale",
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
      "url": "https://kale1205.github.io/fde-site/",
      "applicationCategory": "BusinessApplication",
      "applicationSubCategory": "在庫管理ソフト",
      "creativeWorkStatus": "開発中",
      "description": "IMSは小規模事業者向けに開発中の買い切り型在庫管理ソフトです。初回はWindows向けを予定。在庫一覧・検索、入出庫記録、在庫不足の確認、2つのライセンスを紹介します。",
      "featureList": [
        "在庫一覧と検索",
        "入庫記録",
        "出庫記録",
        "在庫不足の表示"
      ],
      "audience": {
        "@type": "BusinessAudience",
        "audienceType": "小規模企業"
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
    import('../water/entrance.js?v=13').then(module => module.start(gate)).catch(() => {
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
<p class="release-line" data-release-notice><span aria-hidden="true">—</span><span>発売目標：2027年1月1日<span class="release-availability">現在は購入できません。</span></span></p>
<div class="na6-hero-heading"><h1 id="hero-title"><span>小規模事業者向け、</span><span>買い切りの<wbr><span class="na6-keep">在庫管理ソフトIMS</span></span></h1><div class="sculpture-pair">
<figure><img class="sculpture" src="../assets/ims-license-update.webp" alt="" width="960" height="960" fetchpriority="high"><figcaption><h2><span>IMS</span> <span>License</span></h2><p>Updatesで、最新版へ。</p></figcaption></figure>
<figure><img class="sculpture" src="../assets/ims-license-plus-customize.webp" alt="" width="960" height="960" fetchpriority="high"><figcaption><h2><span>IMS</span> <span>License Plus</span></h2><p>自分で変えて、自社だけのアプリへ。</p></figcaption></figure>
</div></div><p class="quiet-lead">IMS（Inventory Management System）は、紙やExcelでの在庫管理を見直したい小規模事業者向けです。在庫一覧・検索、入庫・出庫記録、在庫不足の確認をひとつにまとめた、開発中のソフトです。初回はWindows向けを予定しています。</p><p class="quiet-lead">自社開発は、 ゼロからじゃなくていい。</p>
<div class="quiet-actions"><a class="button" href="#license-plus">ソースコード付きプランを見る <span aria-hidden="true">→</span></a></div>
<section class="ims-cm-v9 ims-cm-v9-product" aria-labelledby="own-title"><h2 id="own-title">自社開発は、ゼロからじゃなくていい。</h2><figure><ims-pc-demo class="ims-cm-v9-embed" aria-hidden="true"></ims-pc-demo><figcaption>IMS 紹介CM（画面イメージ）。 据え置きPCでホーム、購買・在庫分析、在庫マップ、編集を紹介。架空データです。</figcaption></figure></section>

</div>
</section>
<section class="quiet-plans section-frame" id="plans" aria-labelledby="plan-title">
<h2 class="quiet-heading" id="plan-title">出発点は2つ</h2>
<table class="quiet-comparison"><caption class="visually-hidden">製品の比較</caption>
<thead><tr><th scope="col"><div class="plan-top"><img class="comparison-sculpture" src="../assets/ims-license-update.webp" alt="" width="960" height="960" loading="lazy"><h3><span>IMS</span> <span>License</span></h3><p>はじめる、整える、使い続ける。</p><!-- Campaign price license -->
<div class="handdrawn-price hp-combined" data-campaign-product="license"><div class="hp-annotation" aria-hidden="true"><span>発売記念</span><strong>約33% OFF</strong><svg class="hp-arrow" viewBox="0 0 92 80" preserveAspectRatio="none" aria-hidden="true"><path d="M80 4C100 44 76 73 12 68M12 68l10-8M12 68l12 6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div class="hp-was"><span>通常予定価格</span><s>¥74,800</s></div><div class="hp-current"><span class="hp-number"><svg class="hp-swash" viewBox="0 0 280 30" preserveAspectRatio="none" aria-hidden="true"><path d="M3 13Q43 8 83 11T164 10T274 7L277 23Q230 24 186 25T102 24T5 28Z" fill="currentColor"/><path d="M7 10Q75 6 130 9T270 4L272 20Q204 21 157 20T10 24Z" fill="currentColor" opacity=".42"/></svg><strong class="plan-price">¥49,800</strong></span><small>税込</small></div><span class="hp-duration">発売から6か月間・キャンペーン予定価格</span></div>
<!-- End campaign price license --><a href="license.html#comparison">条件を確認 <span aria-hidden="true">→</span></a></div></th>
<th scope="col" id="license-plus"><div class="plan-top"><img class="comparison-sculpture" src="../assets/ims-license-plus-customize.webp" alt="" width="960" height="960" loading="lazy"><h3><span>IMS</span> <span>License Plus</span></h3><p>見える、変えられる、育てていける。</p><!-- Campaign price plus -->
<div class="handdrawn-price hp-combined" data-campaign-product="plus"><div class="hp-annotation" aria-hidden="true"><span>発売記念</span><strong>約33% OFF</strong><svg class="hp-arrow" viewBox="0 0 92 80" preserveAspectRatio="none" aria-hidden="true"><path d="M80 4C100 44 76 73 12 68M12 68l10-8M12 68l12 6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div class="hp-was"><span>通常予定価格</span><s>¥149,800</s></div><div class="hp-current"><span class="hp-number"><svg class="hp-swash" viewBox="0 0 280 30" preserveAspectRatio="none" aria-hidden="true"><path d="M3 13Q43 8 83 11T164 10T274 7L277 23Q230 24 186 25T102 24T5 28Z" fill="currentColor"/><path d="M7 10Q75 6 130 9T270 4L272 20Q204 21 157 20T10 24Z" fill="currentColor" opacity=".42"/></svg><strong class="plan-price">¥99,800</strong></span><small>税込</small></div><span class="hp-duration">発売から6か月間・キャンペーン予定価格</span></div>
<!-- End campaign price plus --><a href="license.html#comparison">条件を確認 <span aria-hidden="true">→</span></a></div></th></tr></thead>
<tbody><tr><td><span aria-hidden="true">✓</span>買い切り</td><td><span aria-hidden="true">✓</span>買い切り</td></tr>
<tr><td><span aria-hidden="true">—</span>ソースコードなし</td><td><span aria-hidden="true">✓</span>ソースコード一式</td></tr>
<tr><td><span aria-hidden="true">—</span>社内向け改変なし</td><td><span aria-hidden="true">✓</span>社内向け改変</td></tr>
<tr><td><span aria-hidden="true">✓</span>当社Updates<br>任意の月額契約</td><td><span aria-hidden="true">—</span>当社Updates対象外<br>購入者が更新・管理</td></tr></tbody></table>
<!-- Planned campaign terms -->
<p class="campaign-terms" data-campaign-terms>日本向けの日本円・税込の予定価格です。キャンペーン予定価格は実際の発売から6か月間に適用します。通常予定価格はキャンペーン終了後の予定価格で、過去の販売価格ではありません。実際の発売日・開始日・終了日は未確定です。販売開始前のため、購入受付はまだ行っていません。LicenseのUpdatesは購入後3か月分を含みます。4か月目以降、希望して継続する場合は一律月額4,900円（税込）です。</p>
<!-- End planned campaign terms -->
<div class="updates-strip"><strong>License Updates</strong><span>購入後3か月は含む</span><span>4か月目以降 <strong>¥4,900/月（税込）</strong></span></div>
<p class="updates-note">Updatesは任意契約です。未契約でも購入時のバージョンを利用でき、有料契約へ自動移行しません。</p>
</section>
<section class="section-frame" id="ims-faq" aria-labelledby="ims-faq-title">
<h2 id="ims-faq-title">IMSのよくある質問</h2><div class="na4-faq"><details><summary>IMSはどんな事業者向けですか？</summary><p>紙やExcelなどで管理している在庫を見直したい、小規模事業者向けです。在庫一覧・検索、入庫・出庫の記録、在庫不足の確認をひとつのソフトにまとめる予定です。</p></details><details><summary>どの端末で使えますか？</summary><p>初回はWindows向けのインストール型アプリを予定しています。対応するWindowsのバージョンと動作要件は、販売開始前にご案内します。</p></details><details><summary>買い切りと毎月のUpdatesはどう違いますか？</summary><p>LicenseとLicense Plusは買い切りです。LicenseのUpdatesは最初の3か月込みで、以降は任意です。License Plusにはソースコードが含まれ、更新・管理は購入者が行います。詳しくは<a href="license.html">ライセンスと利用条件</a>をご確認ください。</p></details><details><summary>今すぐ購入や試用はできますか？</summary><p>正式版は開発中で、購入受付はありません。</p></details></div></section>
</main>
<footer class="site-footer section-frame"><a class="v6-footer-brand" href="./" aria-label="Baked Kale ホーム"><img src="../assets/bakedkale-character-intact.png" width="48" height="48" alt=""><span aria-hidden="true">Baked Kale</span></a><nav class="footer-nav" aria-label="フッターナビゲーション"><a href="./">トップ</a><a href="ims.html" data-ims-destination aria-current="page">IMS・FDE製品</a><a href="lp/" data-lp-destination>広告・LP制作</a><a href="goals.html">概要</a><a href="contact.html">お問い合わせ</a></nav><small>© 2026 Baked Kale FDE</small></footer>
</div>
</body></html>
