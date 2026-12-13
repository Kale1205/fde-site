import {withV14Presentation} from './v14_presentation.mjs';
import {readFileSync} from 'node:fs';

// The Japanese subpages share the approved product chrome. Historical form,
// FAQ, SEO and editorial assertions still compare against their previous copy.
export function withV12Subpage(file, source) {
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
