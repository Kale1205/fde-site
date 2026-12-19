import {LP_RECEPTION_NOTICE} from '../ja/lp/lp-policy.js';
export function showcaseDisplayTools({motion=false}={}){return `<div class="lp-display-tools" role="group" aria-label="表示と動き"><button class="lp-display-button" type="button" data-lp-theme aria-label="夜の表示に切り替え" aria-pressed="false"><span data-lp-theme-icon aria-hidden="true">☾</span></button>${motion?'<button class="lp-display-button" type="button" hidden data-lp-motion aria-label="動きを一時停止" aria-pressed="false"><span data-lp-motion-icon aria-hidden="true">Ⅱ</span></button>':''}</div>`;}
export function showcaseBody(base='./'){
const p=base||'./';
return `<a class="skip skip-link" href="#main-content">作品へスキップ</a>
<header class="parallel-head">
<div class="left-tools"><a class="identity" href="${p}index.html"><img src="${p}assets/bakedkale-character.png" width="28" height="28" alt=""><b>Baked Kale</b></a><a href="${p}service.html">制作の流れ <span aria-hidden="true">↗</span></a><a class="fde-link" href="${p === './' ? '' : p}../ims.html">FDE製品 <span aria-hidden="true">↗</span></a></div>
<nav class="view-switch" aria-label="表示切替"><a class="archive-current" aria-current="page" tabindex="-1">Archive</a><a href="${p}index.html#portfolio">Portfolio</a><a class="stories-current" aria-current="page" tabindex="-1">Stories</a></nav>
<button class="theme" type="button" data-lp-theme aria-label="夜の表示に切り替え" aria-pressed="false"><span data-lp-theme-icon aria-hidden="true">☾</span></button>
</header>
<main id="main-content" tabindex="-1">
<section id="archive" aria-labelledby="archive-title"><h1 class="sr-only" id="archive-title">Baked Kale</h1><div id="field" tabindex="0" role="region" aria-label="繰り返し表示する素材。ドラッグまたは矢印キーで移動" aria-describedby="archive-help"><div id="plane"></div></div><p class="sr-only" id="archive-help">矢印キーで移動、プラス・マイナスで60〜100%に拡大・縮小、ホームキーでリセット。素材の一覧を下に用意しています。</p><span class="sr-only" data-lp-reception>${LP_RECEPTION_NOTICE}</span>
<div class="field-tools" aria-label="拡大・表示位置"><button type="button" data-do="minus" aria-label="縮小">−</button><output id="zoom-value">100%</output><button type="button" data-do="plus" aria-label="拡大">+</button><button class="reset" type="button" data-do="reset" aria-label="表示をリセット">↺</button><button class="archive-motion-control" type="button" hidden data-lp-motion aria-label="動きを一時停止" aria-pressed="false"><span data-lp-motion-icon aria-hidden="true">Ⅱ</span></button></div>
<div class="material-access"><p>写真・映像を選択</p></div>
</section>
<section id="works" class="stories" aria-labelledby="stories-title">
<div class="portfolio-heading">
  <h1 id="stories-title">LP制作例一覧</h1>
  <p>架空の企画をもとに自主制作したLPです。<span>実際の受注実績ではありません。</span></p>
</div>
<a class="lp-feature" href="${p}cases/mochitsuki/index.html" aria-label="福もち堂 新春餅つき大会のLPを見る（架空の企画）">
  <span class="feature-art"><img class="photo" src="${p}cases/mochitsuki/images/wide.jpg" width="1660" height="940" loading="lazy" alt="富士山と初日の出の前で羊がお餅をつく新春餅つき大会"></span>
  <div>
    <p class="category">食品・イベント　／　架空の企画</p>
    <h2>福もち堂<small>新春 餅つき大会</small></h2>
    <p class="intro">杵にくっついたお餅が、びよーん。画面をタップすると、5頭の羊が駆け寄ります。三色のお餅の持ち帰り予約のデモも体験できます。</p>
    <span class="open-lp">LPを見る<svg viewBox="0 0 36 12" fill="none" stroke="currentColor" aria-hidden="true"><path d="M0 6h34l-7-5m7 5-7 5"/></svg></span>
  </div>
</a>
<a class="lp-feature" href="${p}cases/valentine/index.html" aria-label="ORVÉLUNE バレンタイン限定ショップのLPを見る（架空の企画）">
  <span class="feature-art"><img class="photo" src="${p}cases/valentine/orvelune-cover.webp" width="1660" height="940" loading="lazy" alt="赤いハートのショコラを主役にしたLPのPC版とスマートフォン版"></span>
  <div>
    <p class="category">食品・イベント　／　架空の企画</p>
    <h2><span lang="fr">ORVÉLUNE</span><small>バレンタイン限定ショップ</small></h2>
    <p class="intro">ショコラ専門店の限定ギフトを紹介するLPです。箱の中の気になる一粒をタップすると、味の説明が開きます。</p>
    <span class="open-lp">LPを見る<svg viewBox="0 0 36 12" fill="none" stroke="currentColor" aria-hidden="true"><path d="M0 6h34l-7-5m7 5-7 5"/></svg></span>
  </div>
</a>
</section>
</main>
<dialog id="inspect" aria-labelledby="inspect-title"><div class="inspect-sheet"><div class="lp-inspect-tools">${showcaseDisplayTools({motion:true})}<button class="close-inspect" type="button" aria-label="閉じる">×</button></div><div class="inspect-image" data-lp-motion-scope></div><div class="inspect-caption"><h2 id="inspect-title"></h2></div></div></dialog>
<noscript><style>
#archive,.view-switch,.theme,.paint-field{display:none}
html:not([data-lp-examples]):not(:has(#works:target)) :is(.site-shell,.bk-room-tools,.bk-feed-nav){display:none}
html:not([data-lp-examples]):not(:has(#works:target)) :is(#bk-library,#bk-library>.bk-studio){display:block}
</style></noscript>
`;
}
