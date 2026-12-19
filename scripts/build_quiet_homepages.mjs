import {JPY_CAMPAIGN, USD_CAMPAIGN, money, subscriptionCopy} from '../price-policy.js';
import {productIntro, productPlans} from './ims_product_choices.mjs';
import {withV14Presentation} from './v14_presentation.mjs';
// Canonical brand entrance (index.html) and the independent IMS catalog (ims.html).
// Every input comes from editable, checked-in source; neither generator reads its target.
import {existsSync,realpathSync} from 'node:fs';
import {readFile, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {withPublicPresentation} from './public_presentation.mjs';
import {withSharedImage} from './social_share_metadata.mjs';
import {launchMonthJa, releaseCopy} from './release_notice_policy.mjs';
import {developmentNotice,renderQuietPreview} from './build_quiet_form_preview.mjs';
import {approvedHeadPrefix} from './approved_head_prefix.mjs';
import {withSiteTabIcon} from './site_tab_icon.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
const template = name => readFile(new URL('./templates/v8/' + name, import.meta.url), 'utf8');
const site = 'https://kale1205.github.io/fde-site/';
const locales = {en:{dir:'', lang:'en', label:'English'}, ja:{dir:'ja/',lang:'ja',label:'日本語'}, zh:{dir:'zh/',lang:'zh-CN',label:'简体中文'}};
const build = async () => (await readFile(path.join(root, 'build-version.txt'),'utf8')).trim();
const html = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function settings(locale) { if (!Object.hasOwn(locales, locale)) throw new Error('Unsupported locale'); return locales[locale]; }
function graphOf(head) { return JSON.parse(head.match(/<script type="application\/ld\+json">\s*([\s\S]*?)<\/script>/)[1]); }
const scriptJSON = object => JSON.stringify(object,null,2).replaceAll('<','\\u003c');
// Search snippets and the visible FAQ use the same Japanese price book as the plan cards.
function japaneseTerms(source) {
  const {license,plus}=JPY_CAMPAIGN;
  const yen=amount=>money(amount,'ja',{word:true});
  const sub=subscriptionCopy.ja;
  return source.replaceAll('{{launchMonth}}',launchMonthJa)
    .replaceAll('{{licenseRate}}',`${sub.free}、${sub.from}月額${yen(license.monthly)}（税込）`)
    .replaceAll('{{plusRate}}',`発売から${plus.durationMonths}か月間は${yen(plus.launch)}、その後は${yen(plus.standard)}（いずれも税込）`);
}
async function renderJapaneseProduct() {
  const source = await readFile(new URL('./templates/v11/product-ja.html.inc', import.meta.url), 'utf8');
  // The template footer also feeds other pages. Only the IMS product gets
  // this second destination alongside its existing LP entry.
  const product = source.replace(/<footer\b[\s\S]*?<\/footer>/, footer =>
    footer.replace('<a href="lp/" data-lp-destination>広告・LP制作</a>',
      '$&<a href="lp/service.html#lp-production">LP制作の予定料金と流れ</a>'));
  return withSharedImage(japaneseTerms(product).replaceAll('{{build}}', await build())
    .replace('{{releaseTarget}}',releaseCopy.ja.date)
    .replace('{{productIntro}}', productIntro('ja'))
    .replace('{{productPlans}}', productPlans('ja')));
}
export async function renderBrandEntrance(locale) {
  const {dir,lang}=settings(locale), prefix=dir?'../':'';
  const entry = locale === 'ja'
    ? readFile(new URL('./templates/v11/entry-ja.html.inc', import.meta.url), 'utf8')
    : template('entry.html.inc');
  const [markup, languageCopy, metadata, version] = await Promise.all([
    entry, template('entry-locales.json'), template(`ims-${locale}.head.inc`), build(),
  ]);
  const copy=JSON.parse(languageCopy)[locale], canonical=site+dir;
  if(locale==='ja')copy.description=japaneseTerms(copy.description);
  const graph=graphOf(metadata);
  graph['@graph']=graph['@graph'].filter(node=>['Organization','WebSite','WebPage'].includes(node['@type']));
  const page=graph['@graph'].find(node=>node['@type']==='WebPage');
  Object.assign(page,{'@id':canonical+'#webpage',name:copy.title,url:canonical,inLanguage:lang});
  const tokens=Object.fromEntries(Object.entries(copy).map(([key,value])=>[key,html(value)]));
  Object.assign(tokens,{lang,build:version,prefix,canonical,graph:scriptJSON(graph),
    languageLinks:Object.entries(locales).filter(([key])=>key!==locale).map(([,to])=>`      <a href="${prefix+to.dir}" hreflang="${to.lang}" lang="${to.lang}">${to.label}</a>`).join('\n')});
  return withSharedImage(markup.replace(/\{\{(\w+)\}\}/g,(_,key)=>{if(!Object.hasOwn(tokens,key))throw Error('Unknown entrance token '+key);return tokens[key]}));
}
export async function renderImsProduct(locale) {
  if (locale === 'ja') return renderJapaneseProduct();
  // Keep the shared header and release notice. There is no interactive trial.
  // Use the same motion controller as the Japanese catalog. Other pages
  // that reuse the classic template retain their own illustration slots.
  const prefix = locale === 'en' ? '' : '../';
  const page = (await renderClassicImsProduct(locale))
    .replace('src="' + prefix + 'sculpture-motion.js?', 'src="' + prefix + 'ims-v9/sculpture-motion.js?');
  const start = page.indexOf('<h1 id="hero-title">');
  const plans = page.indexOf('<section class="quiet-plans ', start);
  const title = page.indexOf('<h2 class="quiet-heading" id="plan-title">', plans);
  const end = page.indexOf('</section>', title);
  if (start < 0 || plans <= start || title <= plans || end <= title) throw Error('Missing IMS catalog sections');
  const catalog = page.slice(0,start) + productIntro(locale) + '\n</div>\n</section>\n' +
    page.slice(plans,title) + productPlans(locale) + '\n' + developmentNotice(locale) + '\n' + page.slice(end);
  const result = withV14Presentation(settings(locale).dir+'ims.html', catalog);
  if (locale === 'zh') {
    const [version, receiving, afterPlans, viewer] = await Promise.all([
      build(),
      ...['receiving', 'after-plans', 'viewer'].map(part =>
        readFile(new URL(`./templates/v11/${part}-zh.html.inc`, import.meta.url), 'utf8'))
    ]);
    const {license, plus} = USD_CAMPAIGN;
    const answers = afterPlans
      .replace('{{monthly}}', String(license.monthly))
      .replace('{{duration}}', String(plus.durationMonths))
      .replace('{{launch}}', plus.launch.toLocaleString('en-US'))
      .replace('{{standard}}', plus.standard.toLocaleString('en-US'))
      .replace('{{targetMonth}}', releaseCopy.zh.date.split('：')[1].replace('年', ' 年 ').replace('月', ' 月'));
    const assets = `<link rel="stylesheet" href="../ims-guides.css?v=${version}">
<link rel="stylesheet" href="../ims-cm-embed-v9.css?v=${version}">
<link rel="stylesheet" href="ims-zh.css?v=${version}">
<script defer src="../ims-cm-v9.js?v=${version}"></script>
<script defer src="ims-zh.js?v=${version}"></script>
`;
    return result
      .replace('</head>', () => assets + '</head>')
      .replace('<section class="quiet-plans ', match => receiving + match)
      .replace('</main>', () => answers + '</main>')
      .replace('</body>', () => viewer + '</body>');
  }
  if (locale !== 'en') return result;

  const [version, receiving, afterPlans] = await Promise.all([
    build(),
    readFile(new URL('./templates/v11/receiving-en.html.inc', import.meta.url), 'utf8'),
    readFile(new URL('./templates/v11/after-plans-en.html.inc', import.meta.url), 'utf8')
  ]);
  const {license, plus} = USD_CAMPAIGN;
  const answers = afterPlans.trimEnd()
    .replace('{{monthly}}', money(license.monthly, 'en'))
    .replace('{{launch}}', money(plus.launch, 'en'))
    .replace('{{standard}}', money(plus.standard, 'en'))
    .replace('{{duration}}', String(plus.durationMonths))
    .replace('{{targetMonth}}', releaseCopy.en.date.replace(/^Target launch: /, ''));
  const assets = `<link rel="stylesheet" href="ims-guides.css?v=${version}">
<link rel="stylesheet" href="ims-cm-embed-v9.css?v=${version}">
<link rel="stylesheet" href="ims-product-en.css?v=${version}">
<script defer src="ims-cm-v9.js?v=${version}"></script>
<script defer src="ims-product-en.js?v=${version}"></script>`;
  return result.replace('</head>', () => assets + '\n</head>')
    .replace('<section class="quiet-plans ', match => receiving + match)
    .replace('</main>', () => answers);
}

// The order and customer generators share the original catalog's header and pricing table.
export async function renderClassicImsProduct(locale) {
  const {dir}=settings(locale),prefix=dir?'../':'';
  const authoredHead=await template(`ims-${locale}.head.inc`);
  const checked=approvedHeadPrefix(authoredHead+'<link rel="stylesheet"></head>',{jsonLd:true});
  if(checked!==authoredHead)throw Error('Unexpected assets in IMS metadata prefix');
  let head=withSiteTabIcon(checked,prefix);
  const version=await build();
  head += `<link rel="stylesheet" href="${prefix}gallery-ui.css?v=${version}">\n`;
  head += `<link rel="stylesheet" href="${prefix}quiet-form.css?v=${version}">\n`;
  head += `<link rel="stylesheet" href="${prefix}sculpture-motion.css?v=${version}">\n`;
  head += `<script type="module" src="${prefix}sculpture-motion.js?v=${version}"></script>\n`;
  head += `<script defer src="${prefix}gallery-ui.js?v=${version}"></script>\n`;
  const preview=await renderQuietPreview(locale,{productPage:true});
  const body=preview.slice(preview.indexOf('<body '))
    .replace(/(<a class="locale-button" data-locale-link href=")([^"]*)quiet-form\.html(" hreflang=)/g,'$1$2ims.html$3')
    .replaceAll('href="quiet-form.html"','href="./"');
  return withSharedImage(withPublicPresentation(dir+'ims.html',`${head}</head>\n${body}\n`));
}
// Compatibility name for callers of the original Quiet Form product composer.
// New code must name its destination explicitly. This is NOT the v8 brand entrance.
export const renderQuietHomepage=renderImsProduct;
if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1])===fileURLToPath(import.meta.url)) {
  let stale=false;
  for (const [locale,{dir}] of Object.entries(locales)) {
    for (const [file,render] of [['index.html',renderBrandEntrance],['ims.html',renderImsProduct]]) {
      const output=await render(locale), target=path.join(root,dir,file);
      if(process.argv.includes('--check')){
        const current=await readFile(target,'utf8').catch(error=>{if(error.code==='ENOENT')return null;throw error;});
        if(current!==output){console.error(`${dir}${file} is stale; run node scripts/build_quiet_homepages.mjs`);stale=true;}
      } else { await writeFile(target,output); }
    }
  }
  if(stale)process.exitCode=1;
}
