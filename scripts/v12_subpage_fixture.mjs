import {withV14Presentation} from './v14_presentation.mjs';
import {readFileSync} from 'node:fs';

// The Japanese subpages share the approved product chrome. Historical form,
// FAQ, SEO and editorial assertions still compare against their previous copy.
// Pin the title and descriptions for product inquiries, including the self-service import scope.
const contactHead = {
  "ja/contact.html": [
    "在庫管理ソフトの導入相談 | IMS",
    "IMSの初回版では、商品情報と現在の在庫数をCSVから取り込める予定です。Excelの在庫表はCSV形式で保存してから取り込みます。データ移行はアプリの操作手順書に沿ってご自身で行います。",
    "IMSの初回版では、商品情報と現在の在庫数をCSVから取り込める予定です。Excelの在庫表はCSV形式で保存してから取り込みます。"
  ],
  "contact.html": [
    "Inventory Software Adoption Questions | IMS",
    "We plan to support CSV imports of product details and current stock levels in the first release of IMS. Save Excel spreadsheets as CSV files before importing them. Use the app’s user guide to import your own data.",
    "We plan to support CSV imports of product details and current stock levels in the first release of IMS. Save Excel spreadsheets as CSV files before importing them."
  ],
  "zh/contact.html": [
    "IMS 库存管理软件使用咨询",
    "IMS 首个版本计划支持从 CSV 文件导入商品信息和当前库存数量。如使用 Excel，请先将库存表另存为 CSV 文件再导入。请参照应用程序的操作手册自行迁移数据。",
    "IMS 首个版本计划支持从 CSV 文件导入商品信息和当前库存数量。如使用 Excel，请先将库存表另存为 CSV 文件再导入。"
  ]
};
export function withV12Subpage(file, source) {
  if (Object.hasOwn(contactHead,file)) {
    const [title,description,ogDescription] = contactHead[file];
    source = source.replace(/<title>[^<]+<\/title>/, '<title>'+title+'</title>')
      .replace(/(<meta property="og:title" content=")[^"]+"/, '$1'+title+'"')
      .replace(/(<meta name="description" content=")[^"]+"/, '$1'+description+'"')
      .replace(/(<meta property="og:description" content=")[^"]+"/, '$1'+ogDescription+'"');
  }
  // The shared IMS footer now addresses both product audiences.
  source = source.replace('IMS inventory software for small operations.', 'IMS inventory software for daily use or in-house customization.')
    .replace('面向小型运营团队的 IMS 库存管理软件。', 'IMS 库存管理软件，可直接使用或在企业内部定制。')
    .replace('小規模な現場のためのIMS在庫管理ソフト。', 'そのまま使う、自社向けに作る。IMS在庫管理ソフト。');
  if (/^(?:(?:ja|zh)\/)?license\.html$|^(?:zh\/)?(?:contact|goals)\.html$/.test(file)) return withV14Presentation(file,source);
  if (!['ja/contact.html','ja/goals.html'].includes(file)) return source;
  const name = file.slice(3);
  const goals = name === 'goals.html';
  const template = readFileSync(new URL('./templates/v11/product-ja.html.inc',import.meta.url),'utf8');
  const css = ['na5-paint.css', ...(goals ? ['na6-art.css'] : []), 'ims-v6-chrome.css', 'ims-subpages-na3.css'];
  const styles = css.map(sheet => `<link rel="stylesheet" href="../${sheet}?v=BUILD">`).join('\n');
  source = source.replace('<html lang="ja">','<html lang="ja" data-ims-chrome="v6" data-v7-shared-nav>')
    .replace(/src="\.\.\/(site-chrome|gallery-ui|sculpture-motion)\.js/g,'src="../ims-v9/$1.js')
    .replace('</head>',styles+'\n<script defer src="../na5-paint.js?v=BUILD"></script>\n</head>');
  if (!goals) source = source.replace('  <meta name="viewport"', '  <meta name="theme-color" content="#073e2c">\n  <meta name="viewport"')
    .replace('href="index.html">製品ページへ戻る','href="ims.html">製品ページへ戻る');
  for (const [tag,cls] of [['header','site-header'],['footer','site-footer']]) {
    const block = new RegExp('<'+tag+' class="'+cls+'\\b[\\s\\S]*?</'+tag+'>');
    const chrome = template.match(block)[0].replaceAll(' aria-current="page"','')
      .replaceAll('href="'+name+'"','href="'+name+'" aria-current="page"')
      .replaceAll('../ims.html','../'+name).replaceAll('../zh/ims.html','../zh/'+name);
    source = source.replace(block,()=>chrome);
  }
  return source;
}
