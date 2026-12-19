import {returnMenu} from './lp_navigation.mjs';
import {serviceBody} from './lp_service.mjs';
import {withAtrium} from './lp_atrium.mjs';
import {withV14Presentation} from './v14_presentation.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {loadingHead,loadingBody} from './page_loading_template.mjs';
import {withSharedImage} from './social_share_metadata.mjs';
import {siteTabIcon} from './site_tab_icon.mjs';
import {showcaseBody} from './lp_showcase.mjs';
import {LP_RECEPTION_NOTICE} from '../ja/lp/lp-policy.js';
const root=new URL('../',import.meta.url),read=file=>readFileSync(new URL(file,root),'utf8');
const pages=JSON.parse(read('content/lp-pages.json'));
const metadata={
 index:{title:'写真・映像のポートフォリオとLP制作 | Baked Kale',description:'写真・映像の作品と架空のLP制作例をご紹介します。イベント・広告用LPの基本制作は税込77,000円の予定です。設置と広告素材はオプション。現在は受付準備中です。',robots:'index,follow'},
 examples:{title:'架空の企画によるLP制作例一覧 | Baked Kale LP制作',description:'福もち堂の新春餅つき大会とORVÉLUNEのバレンタイン企画。どちらも架空のイベントをもとにした自主制作のLPです。',robots:'noindex,follow'},
 service:{title:'イベント・広告用LP制作｜予定料金と概算見積もり | Baked Kale',description:'イベント・広告用LPの予定料金は税込で基本77,000円、既存HPへの設置・公開込み99,000円、3D開封付き165,000円（設置別）。チラシ・SNS広告素材は別料金。制作例と概算見積もりをご覧いただけます。現在は受付準備中です。',robots:'index,follow'},
 diagnosis:{title:'12問のLP参考診断 | Baked Kale',description:'12問でLPの方向性を整理できます。概算は料金ページで選択してご確認ください。回答は外部へ送信・永続保存しません。',robots:'noindex,nofollow,noarchive'},
};
// LP-only presentation options; never alter the shared loader generated elsewhere.
const lpLoadingHead=(prefix,version)=>loadingHead(prefix,version).replace('const remaining=2000-', 'const remaining=1000-');
const lpLoadingBody=local=>loadingBody('ja/index.html')
 .replace('../assets/instagram-bakedkale-profile-20261110.jpg',local+'assets/bakedkale-character.png')
 .replace('<span data-page-loading-count></span>','<span data-page-loading-count hidden></span>');
function renderShowcase(name,version){
 const prefix='../../',local='./',meta=metadata[name];
 const canonical='https://kale1205.github.io/fde-site/ja/lp/'+(name==='index'?'':name+'.html');
 const content=showcaseBody();
 return withSharedImage(`<!doctype html>
<html lang="ja"${name==='examples'?' data-lp-examples':''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="${meta.robots}"><meta name="theme-color" content="#e8ede2">
<title>${meta.title}</title><meta name="description" content="${meta.description}">
<link rel="canonical" href="${canonical}"><meta property="og:type" content="website"><meta property="og:locale" content="ja_JP"><meta property="og:title" content="${meta.title}"><meta property="og:description" content="${meta.description}"><meta property="og:url" content="${canonical}">
${siteTabIcon(prefix)}
<script src="${local}lp-display.js?v=${version}"></script>
${name==='index'?lpLoadingHead(prefix,version):name==='examples'?`<script>try{if(localStorage.getItem('fde:still-icons')==='1')document.documentElement.dataset.pageLoadingMotion='still';}catch{}</script>`:''}
<link rel="stylesheet" href="${local}showcase.css?v=${version}">
<link rel="stylesheet" href="${local}parallel.css?v=${version}"><link rel="stylesheet" href="${local}seasonal.css?v=${version}"><script type="module" src="${local}parallel.js?v=${version}"></script>
<link rel="stylesheet" href="${local}archive.css?v=${version}">
</head><body class="parallel-page">
${name==='index'?lpLoadingBody(local):''}
<div class="site-shell">${content}</div>
</body></html>
`);
}
export function renderLpPage(name){
 const version=read('build-version.txt').trim();
 const html=withV14Presentation('ja/lp/'+name+'.html', composeLpContent(name))
   .replace('</head>',`<link rel="stylesheet" href="site-nav.css?v=${version}">\n<script defer src="site-nav.js?v=${version}"></script>\n</head>`)
   .replace('width=device-width,initial-scale=1','width=device-width,initial-scale=1,viewport-fit=cover');
 if(name==='index')return withAtrium(html,version);
 const tint=['service','examples'].includes(name)?'#f1ebde':'#0a261a';
 return html.replace('<meta name="theme-color" content="#073e2c">',`<meta name="theme-color" content="${tint}">`);
}
function composeLpContent(name){
 if(name==='index'||name==='examples')return renderShowcase(name,read('build-version.txt').trim());
 if(!Object.hasOwn(pages,name))throw Error('Unknown LP page');
 const page=pages[name],meta=metadata[name],version=read('build-version.txt').trim();
 const canonical='https://kale1205.github.io/fde-site/ja/lp/'+(name==='index'?'':name+'.html');
 const nav=`<a href="service.html#lp-production">予定料金</a><a href="service.html#estimate">概算見積もり</a>${returnMenu()}`;
 const scripts=['../../gallery-ui.js','lp-chrome.js'].map(path=>`<script defer src="${path}?v=${version}"></script>`).join('\n');
 const runtime=name==='service'?`<script type="module" src="estimate-ui.js?v=${version}"></script>`:`<script src="studies.js?v=${version}"></script>\n<script type="module" src="diagnosis.js?v=${version}"></script>`;
 const html=`<!doctype html>\n<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n<meta name="robots" content="${meta.robots}"><meta name="theme-color" content="#073e2c">\n<title>${meta.title}</title><meta name="description" content="${meta.description}">\n<link rel="canonical" href="${canonical}"><meta property="og:type" content="website"><meta property="og:locale" content="ja_JP"><meta property="og:title" content="${meta.title}"><meta property="og:description" content="${meta.description}"><meta property="og:url" content="${canonical}">\n${siteTabIcon('../../')}\n${['../../gallery-ui.css','../../gallery-pages.css','../../quiet-pages.css','lp.css'].map(path=>`<link rel="stylesheet" href="${path}?v=${version}">`).join('\n')}\n${scripts}${name==='service'?`\n<link rel="stylesheet" href="estimate.css?v=${version}">`:''}\n</head><body class="${page.bodyClass}">\n<a class="skip-link" href="#main-content">本文へスキップ</a>\n<div class="site-shell language-ja">\n<header class="editorial-header"><a href="index.html" class="editorial-brand"><img src="assets/bakedkale-character.png" width="42" height="42" alt=""><span class="brand-copy"><b>Baked Kale</b><em>${name==='service'?'広告とLPのデザイン。':'小さな事業に、ひとつのページを。'}</em></span></a><nav aria-label="LPメニュー">${nav}</nav></header>\n<p class="lp-reception-banner" data-lp-reception>${LP_RECEPTION_NOTICE}</p>\n${name==='service'?serviceBody(page.source):page.main}\n<footer class="editorial-footer"><a href="../ims.html">BAKEDKALE · FDE製品</a><span>イベント・広告用LP制作 / 受付準備中</span><a href="index.html#studio">LP Studioへ戻る ↑</a></footer>\n<div class="toast" role="status" aria-live="polite"></div>\n</div>\n${runtime}\n</body></html>\n`;
 return withSharedImage(html);
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 let stale=false;for(const name of Object.keys(pages)){const path=new URL(`ja/lp/${name}.html`,root),html=renderLpPage(name);if(process.argv.includes('--check')){if(readFileSync(path,'utf8')!==html){console.error('Stale LP page: '+name);stale=true;}}else {mkdirSync(new URL('.',path),{recursive:true});writeFileSync(path,html);}}
 if(stale)process.exit(1);console.log('LP pages are current.');
}
