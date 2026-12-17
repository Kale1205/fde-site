import {initial,presets,estimate,decode,yen} from './estimate.js';

const find=selector=>document.querySelector(selector);
const panel=find('#estimate');
const options=find('#lp-options');
const lines=find('#estimate-lines');
const summary=find('#summary');
const smallScreen=matchMedia('(max-width: 900px)');
const dock=find('.lp-mobile-bar');
const enquiry=find('#lp-inquiry-link');
const choices=Array.from(options.querySelectorAll('input,select'));
function state(){
  const value={...initial};
  for(const item of choices){
    if(item.type==='radio' && !item.checked) continue;
    value[item.name]=item.type==='checkbox'?Number(item.checked):Number(item.value);
  }
  return value;
}
function moneyLine([label,amount]){
  const row=document.createElement('div'),term=document.createElement('dt'),fee=document.createElement('dd');
  term.textContent=label;
  fee.textContent=yen(amount);
  row.append(term,fee);
  return row;
}
function refresh(announce=true){
  const quote=estimate(state());
  const amount=yen(quote.total);
  lines.replaceChildren(...quote.lines.map(moneyLine));
  find('#estimate-total').textContent=amount;
  find('#mobile-total').textContent=amount;
  find('#estimate-days').textContent=quote.duration;
  find('#estimate-delivery').textContent=quote.delivery;
  find('#lp-fallback').textContent=quote.fallback;
  find('#lp-fallback').hidden=!quote.fallback;
  enquiry.href='../contact.html#lp-consult-'+quote.code;
  if(announce) find('#estimate-status').textContent='概算合計（税込）'+amount+'。納期の目安 '+quote.duration+'。'+quote.delivery;
  updatePosition();
}
function choose(partial,announce=true){
  const value={...initial,...partial};
  for(const item of choices){
    if(item.type==='radio') item.checked=Number(item.value)===value[item.name];
    else if(item.type==='checkbox') item.checked=Boolean(value[item.name]);
    else item.value=String(value[item.name]);
  }
  refresh(announce);
}
function visit(section){
  section.focus({preventScroll:true});
  section.scrollIntoView({block:'start',behavior:'instant'});
}
function followFragment(){
  if(location.hash.startsWith('#estimate-v1-')){
    const selected=decode(location.hash.slice('#estimate-'.length));
    if(selected){
      choose(selected);
      history.replaceState(history.state,'',location.pathname+location.search+'#estimate');
      requestAnimationFrame(()=>visit(panel));
    }
  }else if(location.hash==='#terms'||location.hash==='#combinations'){
    const section=document.getElementById(location.hash.slice(1));
    section.open=true;
    requestAnimationFrame(()=>section.scrollIntoView({block:'start'}));
  }
}
let scheduled=false;
function updatePosition(){
  if(scheduled)return;
  scheduled=true;
  requestAnimationFrame(()=>{
    scheduled=false;
    const view=window.innerHeight;
    if(smallScreen.matches){
      const list=options.getBoundingClientRect();
      dock.hidden=list.top>view-76||list.bottom<view-72;
    }else{
      dock.hidden=true;
    }
  });
}
find('.lp-menu').classList.add('lp-enabled');
const fields=options.querySelectorAll('fieldset');
for(const field of fields)field.disabled=false;
find('.lp-summary-controls').hidden=false;
enquiry.hidden=false;
for(const link of document.querySelectorAll('[data-preset]')){
  link.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    choose(presets[link.dataset.preset]);
    if(location.hash!=='#estimate') history.pushState(null,'','#estimate');
    visit(panel);
  });
}
options.addEventListener('change',()=>refresh());
options.addEventListener('focusin',event=>{
  // A keyboard or an enlarged text setting can change the viewport after tabbing.
  const row=event.target.closest('.lp-option,.lp-quantity');
  requestAnimationFrame(()=>{
    const rect=row?.getBoundingClientRect();
    if(!rect)return;
    const lower=dock.hidden?innerHeight:dock.getBoundingClientRect().top;
    if(rect.bottom>lower-8||rect.top<find('[data-lp-reception]').getBoundingClientRect().bottom+8)
      row.scrollIntoView({block:'center',behavior:'instant'});
  });
});
find('#lp-reset').addEventListener('click',()=>choose(initial));
find('#lp-print').addEventListener('click',()=>window.print());
dock.querySelector('a').addEventListener('click',()=>{
  dock.hidden=true;
  requestAnimationFrame(()=>visit(summary));
});
window.addEventListener('resize',updatePosition,{passive:true});
window.addEventListener('scroll',updatePosition,{passive:true});
window.addEventListener('hashchange',followFragment);
window.addEventListener('pageshow',()=>refresh(false));
refresh(false);
followFragment();

const pieces=Array.from(document.querySelectorAll('[data-piece]'));
const note=find('#tasting-note');
const prompt=note.textContent;
for(const spot of pieces){
  spot.hidden=false;
  spot.addEventListener('click',()=>{
    const selected=spot.getAttribute('aria-pressed')==='false';
    for(const other of pieces)other.setAttribute('aria-pressed',String(other===spot&&selected));
    const title=document.createElement('b');
    title.textContent=spot.getAttribute('aria-label');
    if(selected) note.replaceChildren(title,spot.dataset.piece);
    else note.textContent=prompt;
  });
}
