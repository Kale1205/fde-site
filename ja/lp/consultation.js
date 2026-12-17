import {decode,estimate,draft} from './estimate.js';

// A read-only preview next to the general inquiry form. Do not populate any
// of its fields or carry selections into its submit/confirmation handlers.
export function consultationPreview(){
  const host=document.querySelector('.contact-surface');
  if(!host)return;
  const link='#lp-consult-';
  const chosen=location.hash.startsWith(link)?decode(location.hash.slice(link.length)):null;
  document.getElementById('lp-draft')?.remove();
  if(!chosen){
    if(host.hasAttribute('data-lp-suspended')){
      host.removeAttribute('data-lp-suspended');
      host.hidden=false;host.inert=false;
      host.style.removeProperty('display');
    }
    return;
  }
  const quote=estimate(chosen);
  const section=document.createElement('section');
  section.id='lp-draft';
  section.setAttribute('aria-labelledby','lp-draft-heading');
  section.style.cssText='display:grid;gap:18px;min-width:0;width:100%;max-width:840px;margin-inline:auto;scroll-margin-top:26px;color:inherit';
  const heading=document.createElement('h2');
  heading.id='lp-draft-heading';
  heading.tabIndex=-1;
  heading.textContent='LP制作のご相談内容';
  heading.style.cssText='font-size:clamp(24px,4vw,38px);margin:0;line-height:1.4;text-decoration:none;outline:none';
  const status=document.createElement('p');
  status.textContent='正規見積の受付は準備中です。この下書きは送信されません。';
  status.style.margin='0';
  const label=document.createElement('label');
  label.htmlFor='lp-draft-text';
  label.textContent='選択内容と税込の概算';
  const copy=document.createElement('textarea');
  copy.id='lp-draft-text';
  copy.readOnly=true;
  copy.value=draft(quote);
  copy.style.cssText='display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;background:#0b2c20;color:#fffdf4;border:1px solid #9bad91;border-radius:10px;padding:16px;font:inherit;font-size:16px;line-height:1.7;resize:none;text-decoration:none';
  const edit=document.createElement('a');
  edit.href='lp/service.html#estimate-'+quote.code;
  edit.textContent='← 見積もりの選択を変更する';
  edit.style.cssText='display:inline-flex;align-items:center;min-height:48px;text-decoration:underline;text-underline-offset:.25em';
  section.append(heading,status,label,copy,edit);
  host.before(section);
  host.setAttribute('data-lp-suspended','');
  host.hidden=true;host.inert=true;host.style.display='none';
  const resize=()=>{
    copy.style.height='auto';
    copy.style.height=(copy.scrollHeight+3)+'px';
  };
  resize();
  const anchor=()=>{
    if(!section.isConnected)return;
    resize();
    heading.focus({preventScroll:true});
    section.scrollIntoView({block:'start',behavior:'instant'});
  };
  if(document.readyState==='complete')requestAnimationFrame(anchor);
  else window.addEventListener('load',anchor,{once:true});
  if(window.ResizeObserver){
    let width;
    const observer=new ResizeObserver(()=>{
      if(!section.isConnected)return observer.disconnect();
      if(width!==copy.clientWidth){width=copy.clientWidth;resize()}
    });
    observer.observe(copy);
  }
}
