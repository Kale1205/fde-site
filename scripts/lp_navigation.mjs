// The only approved change to existing Japanese navigation destinations.
export const pendingLpDestination='<span class="nav-destination-pending" data-lp-destination aria-disabled="true" aria-label="LP制作（準備中）">LP制作 <span class="nav-destination-status">準備中</span></span>';
export const liveLpDestination='<a href="lp/" data-lp-destination>LP制作</a>';
const pages=new Set(['index','ims','quiet-form','license','goals','news','demo','contact','customer','order'].map(name=>'ja/'+name+'.html'));
export function withLpDestination(file,source){
 return pages.has(file)?source.replaceAll(pendingLpDestination,liveLpDestination):source;
}

// Keep these routes distinct from the LP entrance and the optional water film.
export function returnLinks({base='./',showcase=false}={}){
  const root=(base==='./'?'':base)+'../';
  const arrow=showcase?' <span aria-hidden="true">↗</span>':'';
  return `<a href="${root}">サイトトップ${arrow}</a><a ${showcase?'class="fde-link" ':''}href="${root}ims.html">FDE製品${arrow}</a>`;
}

export function returnMenu(options={}){
  const studio=options.showcase?'':'<a href="index.html#studio">制作例</a>';
  return `<details class="lp-site-nav">
  <summary aria-label="メニュー"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 7h18M2 15h18"/></svg></summary>
  <div class="lp-site-links">${studio}${returnLinks(options)}</div>
</details>`;
}
