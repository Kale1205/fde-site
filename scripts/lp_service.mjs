import {readFileSync} from 'node:fs';
import {base,openings,extras,presets,estimate,yen,disclosure} from '../ja/lp/estimate.js';

const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const cards = [
  ['basic','基本LP制作','公開用ファイルと手順書を納品します。ご自身や指定の制作会社で公開する方に。','基本LPのみ'],
  ['installed','既存HPへの設置・公開込み','ご指定のページに埋め込み、承認後に公開します。設置できる環境か事前に確認します。','基本LP ＋ 設置・公開 '+yen(extras.install.yen)],
  ['three','3D開封モーション付きLP','既存の開封映像をロゴと配色に合わせます。既存HPへの設置は別途選択できます。','基本LP ＋ 3D開封 '+yen(openings[2].yen)]
];

function example([key,title,note,parts],i) {
  const recommended=key==='installed';
  return `<article class="lp-example${recommended?' lp-recommended':''}" aria-labelledby="plan-${key}">
  <div class="lp-card-top"><span>0${i+1}</span>${recommended?'<strong>おすすめ</strong>':''}</div>
  <h3 id="plan-${key}">${title}</h3>
  <p class="lp-amount">${yen(estimate(presets[key]).total)}<small>税込</small></p>
  <p class="lp-equation">${parts}</p><p>${note}</p>
  <a class="lp-linkbutton" data-preset="${key}" href="#estimate" aria-label="この内容で見積もる（${title}）">この内容で見積もる<span aria-hidden="true">↓</span></a>
</article>`;
}
function option(item,key,i){
  const radio=key==='opening',id=radio?'open-'+i:key;
  const input=radio?`<input type="radio" name="opening" id="${id}" value="${i}"${i===0?' checked':''}>`:
    `<input type="checkbox" name="${key}" id="${id}" value="1"${key==='install'?' aria-describedby="lp-install-note"':''}>`;
  return `<label class="lp-option" for="${id}">${input}
  <span class="lp-option-title">${item.label}</span>
  <strong class="lp-fee">${item.yen?'＋'+yen(item.yen):'追加料金なし'}</strong>
  <span class="lp-help">${item.note}</span></label>`;
}
function quantity(key) {
  const item=extras[key];
  return `<div class="lp-quantity"><div><label for="${key}">${item.label}</label>
  <span class="lp-fee">＋${yen(item.yen)}／${item.unit}</span>
  <p class="lp-help" id="${key}-note">${item.note}</p></div>
  <select name="${key}" id="${key}" aria-describedby="${key}-note">
    ${[0,1,2,3].map(n=>`<option value="${n}">${n}${item.unit}</option>`).join('')}
  </select></div>`;
}
function combinations(){
  return [['基本LP',{}],['基本LP ＋ A4チラシ・SNS画像',{social:1,flyer:1}],['基本LP ＋ 3D開封',{opening:2}],['基本LP ＋ 3D開封・A4チラシ・SNS画像',{opening:2,social:1,flyer:1}]]
    .map(([name,s])=>`<tr><th scope="row">${name}</th><td>${yen(estimate(s).total)}</td><td>${yen(estimate({...s,install:1}).total)}</td></tr>`).join('\n');
}
// Keep the four spots tied to the supplied example's own photograph and flavor text.
function chocolate(){
  const html=read('ja/lp/cases/valentine/index.html').split('<article data-box="quatre">')[1].split('</article>')[0];
  const pieces=[...html.matchAll(/<li data-x="(\d+)" data-y="(\d+)"><b>([^<]+)<\/b>([^<]+)<\/li>/g)];
  if(pieces.length!==4) throw Error('Check ORVÉLUNE photograph and caption positions');
  return pieces.map(([,x,y,name,note])=>`<button hidden type="button" data-piece="${note}" aria-label="${name}" aria-controls="tasting-note" aria-pressed="false" style="left:${x}%;top:${y}%"><span aria-hidden="true"></span></button>`).join('\n');
}
export function serviceBody(path) {
  const q=estimate();
  const inserts={
    tasting:chocolate(), examples:cards.map(example).join('\n'),
    opening:openings.map((item,i)=>option(item,'opening',i)).join('\n'),
    ads:['social','flyer','vertical'].map(k=>option(extras[k],k)).join('\n'),
    copies:['products','revisions'].map(quantity).join('\n'),install:option(extras.install,'install'),
    base:yen(base),setup:yen(extras.install.yen),installTotal:yen(estimate(presets.installed).total),
    threeTotal:yen(estimate(presets.three).total),combinations:combinations(),disclosure,
    duration:q.duration,delivery:q.delivery
  };
  return read(path).trim().replace(/\{\{(\w+)\}\}/g,(_,key)=>{
    if(!Object.hasOwn(inserts,key))throw Error('Unknown service insert '+key);
    return inserts[key];
  });
}
