import {readFileSync} from 'node:fs';

// Reuse the approved Japanese shell. Keep each locale's links and legal copy.
const template = readFileSync(new URL('./templates/v11/product-ja.html.inc',import.meta.url),'utf8');
const header = /<header class="site-header">[\s\S]*?<\/header>/;
const footer = /<footer class="site-footer\b[\s\S]*?<\/footer>/;
const locales = {
  en: ['', 'English', 'Home', 'IMS products', 'Our Goals', 'Contact', 'Main navigation', 'Open menu', 'home', 'Footer navigation'],
  ja: ['ja/', '日本語', 'トップ', 'IMS・FDE製品', '概要', 'お問い合わせ', 'メインナビゲーション', 'メニューを開く', 'ホーム', 'フッターナビゲーション'],
  'zh-CN': ['zh/', '简体中文', '首页', 'IMS 产品', '概览', '联系我们', '主导航', '打开菜单', '首页', '页脚导航']
};

function sharedNavigation(source, name, prefix) {
  const lang = source.match(/<html lang="([^"]+)"/)[1];
  const [, , home, product, goals, contact, nav, menu, homeText, foot] = locales[lang];
  const links = [['./',home], ['ims.html',product,' data-ims-destination']];
  if (lang === 'ja') links.push(['lp/', '広告・LP制作',' data-lp-destination']);
  links.push(['goals.html',goals], ['contact.html',contact]);
  const items = links.map(([href,title,attr='']) =>
    `<a href="${href}"${attr}${href===name?' aria-current="page"':''}>${title}</a>`).join('');
  const buttons = Object.entries(locales).filter(([code])=>code!==lang).map(([code,[dir,title]])=>
    `<a class="locale-button" data-locale-link href="${prefix}${dir}${name}" hreflang="${code}" lang="${code}">${title}</a>`).join('');
  const shell = template.replaceAll('../assets/',prefix+'assets/');
  const top = shell.match(header)[0].replaceAll('メインナビゲーション',nav).replaceAll('メニューを開く',menu)
    .replace(/(<nav .*?>).*?(<\/nav>)/g, '$1'+items+'$2')
    .replace(/(<div class="header-actions">).*?(<button )/,'$1'+buttons+'$2');
  const original = source.match(footer)[0];
  const license = (original.match(/<a [^>]*href="license.html".*?<\/a>/g)||[]).join('');
  const info = (original.match(/<(?:p|small)>[^<©]+<\/(?:p|small)>/g)||[]).join('');
  const bottom = shell.match(footer)[0].replace('ホーム',homeText).replace('フッターナビゲーション',foot)
    .replace(/(<nav .*?>).*?(<\/nav>)/,'$1'+items+license+'$2')
    .replace('</footer>', (info ? '<div class="footer-description">'+info+'</div>' : '')+'</footer>');
  return source.replace(header,()=>top).replace(footer,()=>bottom)
    .replace(/<html lang="([^"]+)">/,'<html lang="$1" data-ims-chrome="v6" data-v7-shared-nav>')
    .replace('src="'+prefix+'gallery-ui.js','src="'+prefix+'ims-v9/gallery-ui.js');
}

// Apply after composing content so legacy product and purchase templates
// can continue to share price tables without inheriting a second canvas.
export function withV14Presentation(file, source) {
  const name = file.split('/').pop(), prefix = '../'.repeat(file.split('/').length-1);
  const portfolio = file.startsWith('ja/lp/');
  const room = name === 'ims-operations.html';
  const styles = ['na5-paint.css'];
  let classes = 'na5 ims-extended';
  if (portfolio) classes += ' ims-portfolio';
  else if (room) classes += ' ims-room-page';
  else {
    classes += ' ims-na3';
    if (name==='goals.html') { classes += ' na5-goals'; styles.push('na6-art.css'); }
    if (name==='contact.html') classes += ' na5-contact';
    source = sharedNavigation(source, name, prefix);
    styles.push('ims-v6-chrome.css','ims-subpages-na3.css');
  }
  if (source.includes('id="spectrumGl"')) return source;
  styles.push('ims-pages.css');
  const version = source.match(/\.(?:css|js)\?v=([\w.-]+)"/)[1];
  if (name==='quiet-form.html') {
    source = source.replace(/((?:href|src)="[^"?:]*\.(?:js|css))"/g,`$1?v=${version}"`);
  }
  const tint = '<meta name="theme-color" content="#073e2c">';
  let assets = styles.map(css=>`<link rel="stylesheet" href="${prefix}${css}?v=${version}">\n`).join('');
  assets += `<script defer src="${prefix}na5-paint.js?v=${version}"></script>\n`;
  if (source.includes('<meta name="theme-color"')) source = source.replace(/<meta name="theme-color" content="[^"]+">/,tint);
  else assets = tint+'\n'+assets;
  return source.replace('</head>',assets+'</head>').replace(/<body\b[^>]*>/, body => {
    const tag = body.includes('class="') ? body.replace(/class="([^"]*)"/,'class="$1 '+classes+'"') : body.replace('<body','<body class="'+classes+'"');
    return tag+'\n<div class="paint-field" aria-hidden="true"><canvas id="spectrumGl"></canvas></div>\n';
  });
}
