(() => {
  'use strict';
  const host=document.querySelector('ims-pc-demo');
  if(!host) return;
  const homeUrl=new URL('.',document.currentScript.src);
  const asset=path=>new URL('assets/'+path,homeUrl).href;
  const root=host.attachShadow({mode:'open'});
  const frame=document.createElement('div');
  frame.className='film';frame.dataset.scene='0';frame.hidden=true;
  frame.innerHTML=`<div class="device mac"><img alt="" width="1120" height="630"><div class="screen"></div></div>`;
  root.append(frame);
  const image=frame.querySelector('.mac img');
  const preparing=()=>document.documentElement.classList.contains('water-preparing');
  function loadDevice(){
    image.src=asset('top-v74-imac.png');
  }
  // Keep the same device PNG and reserved aspect ratio. It is below the fold
  // and must not compete with the first lake frame. Handle skip and fallback too.
  if(preparing() && !performance.getEntriesByName('water:ready').length && !performance.getEntriesByName('water:still').length){
    const onReady=()=>{
      observer.disconnect();
      document.removeEventListener('water-frame-ready',onReady);
      loadDevice();
    };
    const observer=new MutationObserver(()=>{if(!preparing())onReady();});
    observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    document.addEventListener('water-frame-ready',onReady);
  }else loadDevice();
  const styles=['ims-cm-v9.css','ims-cm-v9-na2.css'].map(name=>new Promise((resolve,reject)=>{
    const el=document.createElement('link');el.rel='stylesheet';el.href=new URL(name+'?v=9-4',homeUrl).href;
    el.onload=resolve;el.onerror=reject;root.append(el);
  }));
  const packs={
    ja:{s:['ホーム','購買・在庫分析','在庫マップ','在庫を編集'],warehouse:'東京倉庫',loc:['棚 A-01','棚 B-02','棚 C-01'],groups:['梱包資材','書類・文具','消耗品'],items:['紙コップ','クラフト箱','梱包テープ','ラベル紙','コピー用紙','詰め替え袋','シール','保護材'],metrics:['在庫商品','在庫適正','要補充','操作待ち'],activity:'最近の操作',work:'在庫の状態',sub:'東京倉庫の在庫、購買、最近の操作を確認',modes:['在庫一覧','入庫','出庫','棚卸','在庫調整'],status:['適正','低在庫','要チェック'],cost:'購買金額',trend:'在庫推移',balance:'カテゴリ別増減',product:'紙コップを編集',count:'在庫数',place:'格納場所',alert:'在庫アラート',edit:['−5 個','+5 個','保存'],today:'本日',info:'架空データ • 画面イメージ'},
    en:{s:['Home','Purchasing & stock trends','Inventory map','Edit stock'],warehouse:'Tokyo warehouse',loc:['Aisle A-01','Aisle B-02','Aisle C-01'],groups:['Packaging','Office supplies','Consumables'],items:['Paper cups','Kraft boxes','Packing tape','Label paper','Copy paper','Refill bags','Stickers','Cushion wrap'],metrics:['Products','In range','Low stock','Pending'],activity:'Recent activity',work:'Inventory controls',sub:'View warehouse stock, purchases and recent operations.',modes:['Inventory','Receive','Dispatch','Count','Adjust'],status:['In range','Low stock','Review'],cost:'Purchasing spend',trend:'Stock levels',balance:'Category changes',product:'Edit paper cups',count:'Quantity',place:'Storage',alert:'Stock alerts',edit:['−5 units','+5 units','Save'],today:'Today',info:'Sample data • Concept footage'},
    zh:{s:['首页','采购与库存分析','库存地图','编辑库存'],warehouse:'东京仓库',loc:['货架 A-01','货架 B-02','货架 C-01'],groups:['包装材料','办公用品','耗材'],items:['纸杯','牛皮纸盒','封箱胶带','标签纸','复印纸','补充袋','贴纸','缓冲材料'],metrics:['库存商品','库存正常','库存不足','待处理'],activity:'最近操作',work:'库存状态',sub:'查看仓库库存、采购及最近操作',modes:['库存列表','入库','出库','盘点','调整'],status:['正常','库存不足','待检查'],cost:'采购金额',trend:'库存趋势',balance:'分类增减',product:'编辑纸杯',count:'库存数量',place:'存放位置',alert:'库存提醒',edit:['−5 件','+5 件','保存'],today:'今日',info:'示例数据 • 概念画面'}
  };
  const lang=document.documentElement.lang.split('-')[0];
  const t=packs[lang]||packs.ja;
  const counts=[104,48,24,80,36,62,28,40];
  const ctxs=[];
  const path=(seed,n)=>Array.from({length:n},(_,i)=>((Math.sin(i*.42+seed)*.22+Math.sin(i*2.27+seed)*.075+i*.004)+.31));
  const glyph=(i)=>['⌂','▦','◫','◉','⌁','◈','⌕','⚙'][i%8];
  function chart(title,seed,style='line'){
    return `<section class="chart ${style}"><div>${title} <small>ⓘ</small></div><canvas data-chart="${seed}" data-kind="${style}" width="680" height="260"></canvas></section>`;
  }
  const words={
    ja:['在庫管理','在庫サマリー','現在の在庫','在庫を検索','分析','履歴','品目登録','在庫操作','照会','入庫','出庫','棚卸し','在庫一覧','購買・在庫分析','操作履歴','今日の件数','累計件数','登録済み','直近の記録','点'],
    en:['Inventory','Stock summary','Stock on hand','Search stock','Analytics','History','Add product','Inventory actions','Look up','Receive','Dispatch','Stocktake','Inventory map','Purchasing & stock','Activity log','Today','Total','Ready','Latest activity','units'],
    zh:['库存管理','库存概况','当前库存','搜索库存','分析','记录','添加商品','库存操作','查询','入库','出库','盘点','库存列表','采购与库存','操作记录','今日次数','累计次数','已登记','最近操作','件']
  };
  const h=words[lang]||words.ja;
  const icon=(name)=>`<img alt="" src="${asset('ims-cm-ims2/'+name+'.svg')}">`;
  function home(){
    const syms=['package-import','package-export','clipboard-check','stack-2','chart-line','history'];
    return `<div class="home ims2-home"><aside class="ims2-rail"><b>${icon('package')}</b>${['layout-dashboard','chart-line','stack-2','history'].map((ico,i)=>`<div><span>${icon(ico)}</span><small>${[t.s[0],h[4],h[12],h[5]][i]}</small></div>`).join('')}</aside>
    <div class="ims2-main"><header><div><small>IMS / WORKSPACE</small><h1>${h[0]}</h1></div><div class="ims2-tools"><span>${icon('search')} ${h[3]}　 →</span><span>${icon('history')} ${h[5]}</span><span>${icon('chart-line')} ${h[4]}</span><b>＋ ${h[6]}</b></div></header>
    <div class="ims2-summary"><div><small>◉　${h[1]}</small><h2>${h[2]} <b>256</b> <sup>${h[19]}</sup></h2><div class="ims2-kpis">${['06','06','00','02'].map((n,i)=>`<div><small>${t.metrics[i]}</small><b>${n}</b></div>`).join('')}</div></div>
      ${[[h[7],h[9],h[10],h[11]],[h[8],h[12],h[13],h[14]]].map((list,i)=>`<div class="ims2-module"><p>${icon(i?'stack-2':'arrows-exchange')} ${list[0]}</p>${list.slice(1).map((m,j)=>`<span>${icon(syms[i*3+j])} ${m}</span>`).join('')}</div>`).join('')}</div>
    <div class="ims2-cards">${h.slice(9,15).map((m,i)=>`<article><div class="ims2-card-cap"><b>${icon(syms[i])}</b><small>● ${h[17]}</small></div><strong>${m}</strong><p class="ims2-card-sub">${[t.modes[1],t.modes[2],t.modes[3],t.warehouse,t.s[1],t.activity][i]}</p><div class="ims2-card-metrics"><span><b>${[1,1,0,6,26,2][i]}</b><small>${h[15]}</small></span><span><b>${[26,30,3,6,26,56][i]}</b><small>${h[16]}</small></span></div><p class="ims2-card-latest">${t.items[i]} · ${[104,48,24,80,36,62][i]}</p><div class="ims2-card-meter" style="--fill:${[50,50,0,100,100,4][i]}%"></div></article>`).join('')}</div></div></div>`;
  }
  function analysis(){
    return `<div class="analysis"><header><div><small>IMS / DATA STUDIO</small><h1>${t.s[1]}</h1></div><div class="tools">▥　∿　↗</div></header><div class="chart-grid">${chart(t.cost,1)}${chart(t.balance,8,'vertical')}${chart(t.trend,5,'light')}</div></div>`;
  }
  function inventory(edit){
    return `<div class="radial"><header><div><small>IMS / INVENTORY SYSTEM</small><h1>${t.s[2]}</h1></div><div class="map-stamp">042　/　03　/　${t.warehouse}</div></header><div class="map"><canvas class="map-lines" width="1100" height="580"></canvas><div class="inner-labels">${t.groups.map((m,i)=>`<div><b>${m}</b><small>${t.loc[i]}</small></div>`).join('')}</div><div class="items">${t.items.map((m,i)=>`<div class="item" style="--i:${i}" ${i===0?'data-selected':''}><span>${m}</span><b>${counts[i]}</b></div>`).join('')}</div></div><footer>${t.loc.map((x,i)=>`<div><small>GROUP 0${i+1}</small><b>${x}</b><span>${t.groups[i]}</span></div>`).join('')}</footer>
    ${edit?`<div class="cue"></div><div class="shade"></div><div class="editor"><h2>${t.product}</h2><p>${t.loc[0]} · SKU-0104</p><div class="slider"><i></i><b>${t.count}</b><strong class="amount">104</strong></div><div class="row"><span>⌖　${t.place}</span><strong>A-01</strong></div><div class="row"><span>◉　${t.alert}</span><i class="toggle"></i></div><div class="presets">${t.edit.map(x=>`<b>${x}</b>`).join('')}</div></div>`:''}</div>`;
  }
  function make(){
    for(const surface of frame.querySelectorAll('.screen')){
      surface.innerHTML=[home(),analysis(),inventory(false),inventory(true)].map((m,i)=>`<div class="shot" data-shot="${i}">${m}</div>`).join('');
    }
    for(const c of frame.querySelectorAll('canvas[data-chart]')){
      const x=c.getContext('2d'),{width:w,height:h}=c,seed=Number(c.dataset.chart),type=c.dataset.kind,dark=type!=='light',values=path(seed,60);
      x.strokeStyle=dark?'#ffffff22':'#0f1f1733';x.fillStyle=dark?'#c7cbb8':'#1e3a2e';x.font='17px monospace';x.lineWidth=1;
      for(let j=0;j<4;j++){const y=24+j*(h-58)/3;x.beginPath();x.moveTo(45,y);x.lineTo(w-10,y);x.stroke();x.fillText(String((3-j)*40),5,y+6);}
      for(let j=0;j<5;j++)x.fillText('1/'+(1+j*7),48+j*(w-108)/4,h-3);
      x.strokeStyle=dark?'#e2e7db':'#1e3a2e';x.lineWidth=3;x.lineJoin='round';
      if(type==='bars'||type==='vertical'){
        values.filter((_,i)=>i%3===0).forEach((v,i)=>{const dx=45+i*(w-68)/20;const dy=(v-.39)*(h-63);x.fillStyle=i%4===0?'#6b7f67':dark?'#e5e8df':'#34533f';const base=type==='vertical'?h*.57:h-32;x.fillRect(dx,dy<0&&type==='vertical'?base:base-Math.abs(dy)-7,Math.max(4,(w-80)/30),Math.abs(dy)+7);});
      }else{
        x.beginPath();values.forEach((v,i)=>{const dx=47+i*(w-62)/(values.length-1),dy=h-30-v*(h-52);i?x.lineTo(dx,dy):x.moveTo(dx,dy);});x.stroke();
      }
    }
    for(const c of frame.querySelectorAll('.map-lines')){
      ctxs.push([c.getContext('2d'),c.width,c.height]);
    }
  }
  function maps(tick){
    for(const [x,w,h] of ctxs){
      x.clearRect(0,0,w,h);x.save();x.translate(w*.46,h*.52);let s=0;
      const r=h*.40;
      for(let k=0;k<10;k++){x.beginPath();x.arc(0,0,r*(.58+k*.045),0,Math.PI*2);x.strokeStyle=k===9?'#c7cbb87b':'#c7cbb832';x.stroke();}
      for(let i=0;i<376;i++){
        const a=i*Math.PI/188,sa=Math.sin(a),co=Math.cos(a),dynamic=.5+.5*Math.sin(i*.29+tick);
        x.beginPath();x.moveTo(co*r*(.88+((i%13)/130)),sa*r*(.88+((i%13)/130)));
        const e=r*(1.06+.55*dynamic);x.lineTo(co*e,sa*e);x.strokeStyle=i%19===0?'#e1ead6a8':'#c7cbb82e';x.stroke();
        if(i%3===0){const b=(i*1.7)%6.28;x.beginPath();x.moveTo(co*r*.79,sa*r*.79);x.lineTo(Math.cos(b)*r*.45,Math.sin(b)*r*.45);x.strokeStyle='#c7cbb819';x.stroke();}
        if(i%7===0){x.fillStyle='#a6ba9e70';x.fillRect(co*r*1.03,sa*r*1.03,2+dynamic*4,1.2);}
      }x.restore();
    }
  }
  function start(){
  frame.hidden=false;
  make();
  const mac = frame.querySelector('.mac');
  const sizeMac=()=>mac.style.setProperty('--mac-scale',mac.clientWidth/1120);
  sizeMac();
  new ResizeObserver(sizeMac).observe(mac);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'); let spent=0, last=0, previous=-1, previousStep=-1, visible=!('IntersectionObserver' in window), raf=0;
  function show(total){
    const shot=Math.floor(total/3000)%4,n=shot;
    const q=total%3000;
    if(shot!==previous){
      frame.dataset.scene=n;
      previous=shot;
    }
    const step=q>=2050?2:q>=800?1:0;
    if(step!==previousStep||q<35){frame.dataset.step=step;frame.querySelectorAll('.amount').forEach(el=>el.textContent=step===2?'109':'104');previousStep=step;}
    if(n>=2) maps(total/620);
  }
  function next(now){
    if(last)spent=(spent+Math.min(now-last,70))%12000;
    last=now;
    show(spent);
    raf=requestAnimationFrame(next);
  }
  function sync(){
    if(visible && !document.hidden && !reduce.matches){
      if(!raf)raf=requestAnimationFrame(next);
    }else{
      cancelAnimationFrame(raf);raf=last=0;
      if(reduce.matches)show(0);
    }
  }
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();}).observe(host);
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',sync);
  show(0);sync();
  }
  Promise.all(styles).then(start).catch(()=>{host.dataset.unavailable='true';});
})();
