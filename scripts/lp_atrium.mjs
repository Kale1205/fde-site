import {returnLinks} from './lp_navigation.mjs';
// The library is the Japanese LP entrance. Archive/Stories and every
// existing detail URL remain addressable, including their no-script view.
import {readFileSync} from 'node:fs';
import {skylight} from './lp_sun.mjs';
const social = JSON.parse(readFileSync(new URL('../content/instagram-feed.json', import.meta.url),'utf8'));
const profile = social.accounts.find(a=>a.accountType==='BUSINESS' && a.username==='bakedkale');
const esc = s => String(s).replace(/[&<>"]/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const paths = {
  replay:'M3.5 10A8.5 8.5 0 1 1 5.4 17.4M3.5 4v6h6',
  menu:'M2 8h20M2 16h20',
  close:'M4 4l16 16M20 4L4 20',
  play:'M6 4l13 8-13 8z',
  pause:'M8 5v14M16 5v14',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  film:'M2.5 5h19v14h-19zM7 5v14M17 5v14',
  image:'M2 4h20v16H2zM2 17l5.5-5 4 3 4.5-6 6 7M9 8.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
  list:'M3 5h18M3 12h18M3 19h18',
  back:'M15 4l-8 8 8 8',next:'M9 4l8 8-8 8',
  aperture:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 4l6 10M3 11h11M8 20l6-9M16 20l-6-10M21 13H10M16 4l-6 9',
  instagram:'M8 3h8q5 0 5 5v8q0 5-5 5H8q-5 0-5-5V8q0-5 5-5zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 7h.2',
  returnHall:'M3 20V11a9 9 0 0 1 18 0v9M7.5 20V11a4.5 4.5 0 0 1 9 0v9M1 20h22'
};
const icon = id => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" class="bk-ico bk-${id}"><path d="${paths[id]}"/></svg>`;
const mark = `<svg viewBox="0 0 44 36" width="42" height="34" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
  <path d="M22 34C20 22 13 16 2 14v14q12 0 20 6q8-6 20-6V14C31 16 24 22 22 34ZM22 33C22 19 17 12 8 7v9m14 17c0-14 5-21 14-26v9M22 33V13M15 12V3q7 5 7 10 0-5 7-10v9M3 21q11 1 19 13 8-12 19-13"/>
</svg>`;
const brand=`<span class="bk-wordmark">${mark}Baked Kale</span>`;
const home=`<a href="#hall" data-room="hall" class="bk-brand" aria-label="Baked Kale　入口へ戻る">${brand}</a>`;
const menu=`<button type="button" class="bk-round" data-open-menu aria-haspopup="dialog" aria-controls="bk-menu" aria-label="メニュー">${icon('menu')}</button>`;
const title={portfolio:'Portfolio',studio:'LP Studio'};
const destination={portfolio:'写真と映像',studio:'LP制作のご案内'};
function hall(){
  return `<section id="hall" class="bk-hall" aria-label="入口">
    <div class="bk-lens" aria-hidden="true">
      <div class="bk-still"></div>
      <div class="bk-washes"></div>
      <div class="bk-film-plane"></div>
    </div>
    <div class="bk-rig" aria-hidden="true">
      <div class="bk-traveller">
        <div class="bk-grip"></div>
        <div class="bk-brass"><canvas width="316" height="480"></canvas></div>
      </div>
    </div>
    <header class="bk-hall-header">
      <h1 class="bk-logo" tabindex="-1">${brand}</h1>
      <div class="bk-hall-tools">
        <button type="button" class="bk-skip" data-skip>Skip</button>
        <button type="button" class="bk-round" data-replay aria-label="入館シーンをもう一度見る" title="入館シーンをもう一度見る">${icon('replay')}</button>
        ${menu}
      </div>
    </header>
    <nav class="bk-wings" aria-label="展示室を選択">
      ${Object.keys(title).map(id=>`<a class="bk-wing" href="#${id}" data-room="${id}">
        <span class="bk-sign"><span class="bk-title" lang="en">${title[id]}</span><span class="bk-caption">${destination[id]}</span></span>
      </a>`).join('')}
    </nav>
    <span class="bk-address" aria-live="polite" role="status"></span>
  </section>`;
}
function masthead(id) {
  return `<header class="bk-room-header">
    ${home}
    <nav class="bk-switch" aria-label="展示室">${Object.keys(title).map(key=>`<a lang="en" href="#${key}" data-room="${key}"${id===key?' aria-current="page"':''}>${title[key]}</a>`).join('')}</nav>
    <div class="bk-room-tools"><a class="bk-home" href="#hall" data-room="hall" aria-label="入口へ戻る">${icon('returnHall')}<span>入口</span></a>${menu}</div>
  </header>`;
}
function menuPanel(){
  return `<dialog class="bk-drawer" id="bk-menu" aria-label="メニュー">
    <div class="bk-drawer-head">${home}<button type="button" data-dismiss class="bk-round" aria-label="メニューを閉じる" autofocus>${icon('close')}</button></div>
    <nav aria-label="メインメニュー">
      <a href="#hall" data-room="hall"><span lang="en">Atrium</span><small>入口</small></a>
      <a href="#portfolio" data-room="portfolio"><span lang="en">Portfolio</span><small>写真と映像</small></a>
      <a href="#studio" data-room="studio"><span lang="en">LP Studio</span><small>LP制作</small></a>
    </nav>
    <div class="bk-directory">
      <a href="./service.html#lp-production">予定料金と制作の流れ</a>
      <a href="./service.html#estimate">オプションと概算見積もり</a>
      <a href="./diagnosis.html">12問の参考診断</a>
      <a href="#studio" data-room="studio">架空のLP制作例</a>
      <div class="lp-returns">${returnLinks()}</div>
    </div>
    <a class="bk-social" href="${esc(profile.profileUrl)}" target="_blank" rel="noopener noreferrer">${icon('instagram')} @${esc(profile.username)}</a>
  </dialog>`;
}
function portfolio(){
  return `<section id="portfolio" class="bk-gallery" aria-labelledby="bk-portfolio-title">
    ${masthead('portfolio')}
    <div class="bk-gallery-head">
      <div class="bk-shelf-title"><h1 id="bk-portfolio-title" tabindex="-1">写真と映像</h1><span data-print-total></span></div>
      <div class="bk-gallery-tools">
        <button type="button" data-gallery-pause class="bk-round" aria-label="展示の動きを一時停止" aria-pressed="false">${icon('pause')}${icon('play')}</button>
        <button type="button" data-gallery-mode class="bk-round" aria-label="一覧で見る" aria-pressed="false">${icon('grid')}${icon('film')}</button>
      </div>
    </div>
    <div class="bk-tracks" aria-busy="true"><span class="bk-loading" role="status">写真を読み込んでいます</span></div>
    <div class="bk-gallery-foot"><p class="bk-drag-hint"><span aria-hidden="true"></span>左右にドラッグ<span aria-hidden="true"></span></p><span>作品を選ぶと拡大します</span></div>
    <dialog class="bk-viewer" id="bk-viewer" aria-labelledby="bk-image-title">
      <div class="bk-lightbox">
        <div class="bk-viewer-head"><span class="bk-shot-count"></span><button type="button" data-dismiss aria-label="拡大表示を閉じる" class="bk-round" autofocus>${icon('close')}</button></div>
        <div class="bk-viewer-main">
          <button type="button" class="bk-round" data-step="-1" aria-label="前の作品">${icon('back')}</button>
          <div class="bk-frame"></div>
          <button type="button" class="bk-round" data-step="1" aria-label="次の作品">${icon('next')}</button>
        </div>
        <div id="bk-image-title" class="bk-titlebar" aria-live="polite"></div>
      </div>
    </dialog>
  </section>`;
}
// Studio uses only images belonging to the two active campaigns.
const highlightArt = {
  4:'mochitsuki/images/cover.jpg', 0:'valentine/images/coeur.webp',
  2:'mochitsuki/images/mochi.jpg', 7:'valentine/images/quatre.webp', 8:'valentine/images/duo.webp',
};
function print(i){
  return `<span class="bk-art" style="--highlight:url('./cases/${highlightArt[i]}')" aria-hidden="true"></span>`;
}
const highlights = [
  ['制作内容',4,'./service.html#services','写真をタップして詳しく読める、イベント・広告用の1ページ。写真と原稿はご支給ください。チラシと広告素材はオプションです。','動く制作例を見る'],
  ['予定料金',0,'./service.html#lp-production','基本LPは税込77,000円、設置込みは99,000円、3D開封付きは165,000円（設置別）の予定です。設置には事前確認が必要です。','予定料金を詳しく見る'],
  ['制作の流れ',2,'./service.html#schedule','素材がそろい制作を開始してから通常7〜14日、3D開封付きは14〜21日。設置は別途1〜3営業日です。お客様の確認期間は除きます。','納期と納品方法を見る'],
  ['よくある質問',7,'./service.html#lp-faq','全国からオンラインでご相談いただける予定です。現在は連絡先を入力せずに、選択した内容の税込概算を確認できます。','ほかの質問と回答を見る'],
  ['利用条件',8,'./service.html#terms','表示料金は税込の概算です。正規見積で内容と金額に合意してから受注し、お支払いの確認後に制作を始めます。','利用条件を見る']
];
function storyPanel(){
  return `<dialog id="bk-story" class="bk-story" aria-labelledby="bk-story-label">
    <div class="bk-story-shell">
      <div class="bk-progress" aria-hidden="true">${highlights.map(()=>'<span></span>').join('')}</div>
      <div class="bk-story-bar"><span id="bk-story-label">${brand}</span><button type="button" aria-label="ハイライトを閉じる" autofocus data-dismiss class="bk-round">${icon('close')}</button></div>
      <div class="bk-panels" aria-live="polite">
        ${highlights.map(([title,i,url,body,cta])=>`<section class="bk-highlight" hidden>${print(i)}
          <div class="bk-highlight-copy"><h2>${esc(title)}</h2><p>${esc(body)}</p>
          <a href="${url}">${esc(cta)}</a></div>
        </section>`).join('')}
      </div>
      <div class="bk-story-nav">
        <button type="button" class="bk-round" data-slide="-1" aria-label="前のハイライト">${icon('back')}</button>
        <button type="button" class="bk-round" data-slide="1" aria-label="次のハイライト">${icon('next')}</button>
      </div>
    </div>
  </dialog>`;
}
// Two standalone LPs with distinct sample-only actions.
const seasonal = [
  ['mochitsuki','福もち堂　新春餅つき大会','食品・イベント ／ 餅つきアニメーションと持ち帰り予約のデモ','images/cover.jpg'],
  ['valentine','ORVÉLUNE　バレンタイン限定ショップ','食品・イベント ／ 一粒ずつ選べるショコラの紹介','images/hero.webp']
];
function studio(){
  return `<section id="studio" class="bk-studio" aria-labelledby="bk-studio-title">
    ${masthead('studio')}
    <div class="bk-profile">
      <div class="bk-bio">
        <div class="bk-avatar"><img src="../../assets/instagram-bakedkale-profile-20261110.jpg" alt="" width="150" height="150" loading="lazy"></div>
        <div class="bk-handle">
          <h1 tabindex="-1" id="bk-studio-title"><a href="${esc(profile.profileUrl)}" aria-label="@${esc(profile.username)} のInstagramを開く" target="_blank" rel="noopener noreferrer">${esc(profile.username)} ${icon('instagram')}</a></h1>
        </div>
        <dl class="bk-stats">
         <div><dt>制作例</dt><dd>${seasonal.length}<small>件</small></dd></div>
         <div><dt>予定料金（税込）</dt><dd>77,000<small>円〜</small></dd></div>
         <div><dt>オンライン対応</dt><dd>全国</dd></div>
        </dl>
        <div class="bk-text">
          <h2>Baked Kale <span>｜</span> LP・広告制作</h2>
          <p>イベント・広告用のLPを制作します。<br>チラシやSNS広告素材はオプションです。</p>
          <p class="bk-availability">正規見積の受付は準備中です。</p>
        </div>
        <div class="bk-bio-ctas">
          <a href="./service.html#lp-production">料金と制作の流れ</a><a href="./service.html#estimate">概算を見積もる</a>
        </div>
      </div>
      <nav class="bk-highlights" aria-label="LP制作のご案内">
        ${highlights.map(([caption,i,url],j)=>`<a href="${url}" data-highlight="${j}" aria-label="${caption}" aria-haspopup="dialog"><span class="bk-bubble">${print(i)}</span><span>${caption==='よくある質問' ? 'FAQ' : caption}</span></a>`).join('')}
      </nav>
      <div class="bk-feed-nav" role="group" aria-label="制作例の表示切替">
        <button type="button" data-feed="grid" aria-pressed="true">${icon('grid')}制作例</button>
        <button type="button" data-feed="list" aria-pressed="false">${icon('list')}リスト</button>
      </div>
      <p class="bk-legend">架空のLP制作例です。実際の受注実績ではありません。</p>
      <ul class="bk-feed" data-layout="grid">
       ${seasonal.map(([slug,title,description,image])=>`<li><a class="bk-project bk-seasonal" href="./cases/${slug}/index.html" aria-label="${esc(title)}の制作例">
          <span class="bk-cover"><img src="./cases/${slug}/${image}" loading="lazy" alt="">${slug==='valentine'?'<span class="bk-project-type" lang="fr">ORVÉLUNE</span>':''}</span>
          <span class="bk-project-meta"><strong>${esc(title)}</strong><span>${esc(description)}</span></span>
         </a></li>`).join('')}
      </ul>
      <a class="bk-all" href="#portfolio" data-room="portfolio">写真と映像を見る</a>
    </div>
  </section>`;
}
function selectInitialRoom(skylight){
  const root=document.documentElement;
  const hash=location.hash.substring(1);
  const room=['archive','works'].includes(hash)?'legacy':['portfolio','studio'].includes(hash)?hash:'hall';
  root.dataset.bkRoom=room;

  // Select the physical lighting pass before the first paint. The review adapter
  // only exists in an owner-only build. It may override the time, never the URL.
  const read=()=>{
    const epoch=Date.now();
    const current=skylight(epoch);
    const preview=window.bkReviewMinute?.(current);
    return Number.isFinite(preview)?skylight(epoch,preview):current;
  };
  const prefix=period=>period==='day'?'':period+'-';
  // The rebuilt sets and nine-step camera have to load as one take.
  // Keep a returning viewer's cached three-second cut out of the new rig.
  const plate=(name,format='webp')=>'./assets/atrium/'+name+'.'+format+'?walk=9';
  // Safari accepts one solid tint. Use the same source of truth for the
  // canvas behind overscroll and the browser, before styles or modules load.
  const rim={dawn:'#0e0a08',day:'#100c09',amber:'#100b07',night:'#0c0907'};
  const meta=document.querySelector('meta[name="theme-color"]');
  const robots=document.querySelector('meta[name="robots"]');
  const publicRobots=robots.content;
  function tint(){
    const {bkRoom,bkSky,lpTheme}=root.dataset;
    const archive=bkRoom==='legacy'&&location.hash==='#archive';
    // Fragments share an HTTP document. Restore its original policy on exit.
    robots.content=bkRoom==='legacy'?'noindex,follow':publicRobots;
    const color=bkRoom==='hall'?rim[bkSky]:bkRoom==='portfolio'?'#f1ebde':
      bkRoom==='studio'?'#fcfaf6':archive?(lpTheme==='dark'?'#302b24':'#f1ebde'):
      lpTheme==='dark'?'#0a261a':'#f1ebde';
    root.style.backgroundColor=color;
    if(meta&&meta.content!==color)meta.content=color;
  }
  function apply({period,exposure}){
    if(root.dataset.bkSky!==period){
      for(const gate of ['wide','tall']){
        for(const key of ['entrance','hall']){
          root.style.setProperty('--bk-'+key+'-'+gate,
            'url("'+plate(prefix(period)+key+'-'+gate)+'")');
        }
      }
      root.dataset.bkSky=period;
      tint();
    }
    root.style.setProperty('--bk-shade',(1-exposure).toFixed(4));
  }
  // A first person entrance should start with the hand already visible, even
  // over a slow connection. Reuse these Image objects in the interactive rig.
  const carry=[];
  if(room==='hall'){
    for(const name of ['lantern-rest','left-hand']){
      const img=new Image();
      img.alt='';img.draggable=false;img.decoding='async';img.fetchPriority='high';
      img.src='./assets/atrium/'+name+'.webp';
      carry.push(img);
    }
  }
  window.bkSkylight=Object.freeze({read,apply,prefix,carry,plate,tint});
  apply(read());
  document.addEventListener('DOMContentLoaded',()=>{
    if(root.hasAttribute('data-bk-ready'))return;
    delete root.dataset.bkShot;
    // A missing gallery module must not expose Stories on public visits.
    // Fragment changes are same-document navigation, even in this fallback.
    function fallback(){
      const works=location.hash==='#works',archive=location.hash==='#archive';
      root.dataset.bkRoom=works||archive?'legacy':'studio';
      document.getElementById('works').hidden=!works;
      document.getElementById('archive').hidden=!archive;
      tint();
      if(works||archive)document.dispatchEvent(new Event('bk:legacy'));
    }
    window.addEventListener('hashchange',fallback,true);
    fallback();
  },{once:true});
  const back=performance.getEntriesByType?.('navigation')[0]?.type==='back_forward';
  let still=false;
  try{still=localStorage.getItem('fde:still-icons')==='1'||sessionStorage.getItem('bk-detail-motion')==='paused';}catch{}
  if(room==='hall'&&!hash&&!still&&!back&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData){
    root.dataset.bkShot='in';
  }
}
export function withAtrium(html,version){
  const boot=`<script>(${selectInitialRoom.toString()})(${skylight.toString()});</script>`;
  const links=`<link rel="stylesheet" href="./atrium.css?v=${version}">
<script type="module" src="./atrium.js?v=${version}"></script>`;
  const view=`<div class="bk-library" id="bk-library" role="main">
    ${hall()}
    ${portfolio()}
    ${studio()}
    ${storyPanel()}
    ${menuPanel()}
  </div>`;
  return html
    // The old loading panel and the Archive masthead share a large image.
    // It only needs to arrive when the visitor opens those surfaces.
    .replaceAll('<img src="./assets/bakedkale-character.png"', '<img loading="lazy" src="./assets/bakedkale-character.png"')
    .replace('<meta name="theme-color" content="#073e2c">','<meta name="theme-color" content="#0e0a08">\n'+boot)
    .replace('function pageLoadingBootstrap(){','function pageLoadingBootstrap(){\n if(document.documentElement.dataset.bkRoom!=="legacy")return;')
    .replace(/<script defer src="[^"]*na5-paint\.js[^"]*"><\/script>/,m=>`<template id="bk-paint">${m}</template>`)
    .replace('</head>',links+'\n</head>')
    .replace('<div class="site-shell">',()=>view+'\n<div class="site-shell">');
}
