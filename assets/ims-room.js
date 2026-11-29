/* IMS Stock Control デモ — Web v8
   Felvra "Room Control" カードの操作モデルを IMS に置換した実装。
   モニター(iframe) と親ページの .film-phone に同じ状態を表示する。
   親フレームへアクセスできない環境 (file:// 等) ではモニターのみで動作する。 */
(() => {
  "use strict";

  const ICONS = {
    boxIn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v10"/><path d="m7.5 9.5 4.5 4 4.5-4"/><path d="M4 15.5V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-3.5"/><path d="M4 15.5h5l1.2 2h3.6l1.2-2h5"/></svg>',
    boxOut: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 13V3"/><path d="m7.5 6.5 4.5-4 4.5 4"/><path d="M4 15.5V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-3.5"/><path d="M4 15.5h5l1.2 2h3.6l1.2-2h5"/></svg>',
    level: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-8"/><path d="M22 20H2"/></svg>',
    shelf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.2 2.7a.6.6 0 0 1-.55.87H5.35a.6.6 0 0 1-.55-.87L6 16Z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 5 5.8v5.4c0 4.3 2.9 7.4 7 9.3 4.1-1.9 7-5 7-9.3V5.8L12 3Z"/><path d="m9 11.6 2.2 2.2 4-4.2"/></svg>'
  };

  const state = {
    scene: 0,
    stock: 104,        // 紙コップ
    total: 720,        // 総在庫
    slider: [5, 5, 72],
    toggles: { notify: true, confirm: true, diff: false },
    interacted: false,
    playing: true,
    lastChange: Date.now()
  };

  const locale = document.documentElement.lang;
  const backdrop=new URL("ims-room-backdrop.webp",document.currentScript.src).href;
  const copyText=locale.startsWith("zh")?{
    phone:"手机 IMS 库存管理演示",warehouse:"仓库",shelves:"货架 A-01 · A-02 · A-03",presets:"操作预设",caption:"库存 <em>管理</em>",slogan:"入库、出库与盘点",tagline:"轻触即可操作",label:"纸杯",stock:"库存总量",spot:"货架 A-01",kinds:"6 种商品",unit:" 件",on:"开",off:"关",
    labels:["入库","出库","盘点"],slider:["入库","出库","库存水平"],range:["入库数量","出库数量","库存水平"],toggles:["库存预警","出库确认","差异预警"],toggleAction:["切换库存预警","切换出库确认","切换差异预警"],
    change:(isIn,n,total)=>`${isIn?"已入库 +":"已出库 −"}${n} 件 · 纸杯 ${total} 件`
  }:locale==="en"?{
    phone:"Phone IMS stock control demo",warehouse:"Warehouse",shelves:"Shelf A-01 · A-02 · A-03",presets:"Operation presets",caption:"Stock <em>control</em>",slogan:"RECEIVING, SHIPPING, STOCKTAKING",tagline:"IN ONE TOUCH",label:"Paper cups",stock:"Total stock",spot:"Shelf A-01",kinds:"6 items",unit:" units",on:"On",off:"Off",
    labels:["Receive","Ship","Count"],slider:["Receiving","Shipping","Stock level"],range:["Receiving quantity","Shipping quantity","Stock level"],toggles:["Stock alerts","Confirm shipping","Variance alerts"],toggleAction:["Toggle stock alerts","Toggle shipping confirmation","Toggle variance alerts"],
    change:(isIn,n,total)=>`${isIn?"Received +":"Shipped −"}${n} units · Paper cups: ${total}`
  }:{
    phone:"iPhoneのIMS在庫コントロール画面",warehouse:"Warehouse",shelves:"棚 A-01 · 棚 A-02 · 棚 A-03",presets:"操作プリセット",caption:"Stock <em>control</em>",slogan:"RECEIVING, SHIPPING, STOCKTAKING",tagline:"IN ONE TOUCH",label:"紙コップ",stock:"総在庫",spot:"棚 A-01",kinds:"6 品目",unit:" 個",on:"On",off:"Off",
    labels:["入庫","出庫","棚卸"],slider:["入庫","出庫","在庫レベル"],range:["入庫数","出庫数","在庫レベル"],toggles:["在庫アラート","出庫確認","差異アラート"],toggleAction:["在庫アラートの切り替え","出庫確認の切り替え","差異アラートの切り替え"],
    change:(isIn,n,total)=>`${isIn?"入庫しました +":"出庫しました −"}${n} 個 → 紙コップ ${total} 個`
  };
  const SCENES=copyText.labels.map((name,i)=>({
    name, sliderIcon:["boxIn","boxOut","level"][i], sliderLabel:copyText.slider[i], max:i===2?100:14,
    unit:i===2?" %":copyText.unit,rangeLabel:copyText.range[i],
    row1Icon:i===2?"grid":"shelf",row1Label:i===2?copyText.stock:copyText.label,
    row1Value: view=>(i===2?view.total:view.stock)+copyText.unit,row1State:i===2?copyText.kinds:copyText.spot,
    row2Icon:i===1?"check":"bell",row2Label:copyText.toggles[i],toggleKey:["notify","confirm","diff"][i],toggleLabel:copyText.toggleAction[i]
  }));

  const $ = (sel, root) => (root || document).querySelector(sel);
  const motion = window.IMSRoomMotion;

  /* ---------- モニター側 ---------- */
  const ui = {
    root: $(".room-stage"),
    card: $("[data-room-card]"),
    body: $("[data-room-inner]"),
    index: $("[data-room-index]"),
    fill: $("[data-room-fill]"),
    thumb: $("[data-room-thumb]"),
    sliderIcon: $("[data-room-slider-icon]"),
    sliderLabel: $("[data-room-slider-label]"),
    sliderValue: $("[data-room-slider-value]"),
    range: $("[data-room-range]"),
    row1Icon: $("[data-room-row1-icon]"),
    row1Label: $("[data-room-row1-label]"),
    row1Value: $("[data-room-row1-value]"),
    row1State: $("[data-room-row1-state]"),
    row2Icon: $("[data-room-row2-icon]"),
    row2Label: $("[data-room-row2-label]"),
    row2State: $("[data-room-row2-state]"),
    toggle: $("[data-room-toggle]"),
    chips: [...document.querySelectorAll("[data-room-chip]")],
    toast: $("[data-room-toast]")
  };

  $(".room-title").textContent=copyText.warehouse;
  $(".room-sub").textContent=copyText.shelves;
  $(".room-chips").setAttribute("aria-label",copyText.presets);
  $(".room-caption").innerHTML=copyText.caption;
  $(".room-tagline").replaceChildren(copyText.slogan,document.createElement("br"),copyText.tagline);
  /* ---------- 電話側 (親ページ .film-phone) ---------- */
  const PHONE_CSS = `
.room-phone{position:absolute;inset:0;overflow:hidden;color:#fff;background:#0a2013;
  font-family:"AIA Mona Sans","Hiragino Sans",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.room-phone *{box-sizing:border-box}
.room-phone .rp-photo{position:absolute;inset:0;background:url("${backdrop}") center 60%/cover no-repeat}
.room-phone .rp-photo::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,20,10,.38),rgba(4,20,10,0) 30%,rgba(4,20,10,0) 55%,rgba(3,14,7,.62))}
.room-phone .rp-top{position:absolute;top:15px;left:16px;right:16px;display:flex;justify-content:space-between;align-items:baseline;z-index:2}
.room-phone .rp-brand{font-size:10px;font-weight:800;letter-spacing:.15em;text-shadow:0 1px 8px rgba(2,16,6,.5)}
.room-phone .rp-index{font-size:9px;letter-spacing:.18em;color:rgba(255,255,255,.8)}
.room-phone .rp-card{position:absolute;z-index:1;left:13px;right:13px;top:52px;padding:17px 16px 12px;border-radius:22px;
  background:linear-gradient(128deg,rgba(238,252,232,.34),rgba(224,246,210,.18) 52%,rgba(52,102,44,.22));
  -webkit-backdrop-filter:blur(16px) saturate(1.25);backdrop-filter:blur(16px) saturate(1.25);
  border:1px solid rgba(255,255,255,.4);box-shadow:0 16px 40px rgba(2,14,5,.55),inset 0 1px 0 rgba(255,255,255,.5);
  transition:opacity .16s ease}
.room-phone .rp-card.is-swap{opacity:0}
.room-phone .rp-title{margin:0;font-size:22px;font-weight:600;letter-spacing:-.02em;line-height:1.05}
.room-phone .rp-sub{margin:4px 0 0;font-size:10.5px;color:rgba(255,255,255,.85)}
.room-phone .rp-slider{position:relative;margin-top:14px;height:42px;border-radius:999px;background:rgba(8,30,14,.48);display:flex;align-items:center;box-shadow:inset 0 1px 0 rgba(255,255,255,.16)}
.room-phone .rp-fill{position:absolute;top:0;bottom:0;left:0;border-radius:999px;background:linear-gradient(90deg,#e4fb9c,#bfe95a)}
.room-phone .rp-thumb{position:absolute;top:50%;width:5px;height:26px;border-radius:3px;transform:translate(-50%,-50%);background:#fff;box-shadow:0 2px 6px rgba(4,26,8,.5)}
.room-phone .rp-slabel{position:relative;z-index:1;display:inline-flex;align-items:center;gap:6px;margin-left:13px;font-size:12.5px;font-weight:650;color:#1d2a08;pointer-events:none}
.room-phone .rp-slabel .rp-ico{width:14px;height:14px}
.room-phone .rp-svalue{position:relative;z-index:1;margin-left:auto;margin-right:14px;font-size:13px;font-weight:650;pointer-events:none;font-variant-numeric:tabular-nums}
.room-phone .rp-range{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;-webkit-appearance:none;appearance:none;background:transparent}
.room-phone .rp-row{margin-top:13px;display:flex;align-items:center;gap:7px;font-size:12.5px;line-height:1.2}
.room-phone .rp-ico{display:inline-flex;flex:none;width:15px;height:15px;color:#fff}
.room-phone .rp-ico svg{width:100%;height:100%;display:block}
.room-phone .rp-rlabel{font-weight:500}
.room-phone .rp-rvalue{font-weight:650;margin-left:8px;font-variant-numeric:tabular-nums}
.room-phone .rp-rstate{margin-left:auto;font-size:11px;color:rgba(255,255,255,.8);white-space:nowrap}
.room-phone[lang="en"] .rp-row{gap:4px;font-size:11px}
.room-phone[lang="en"] .rp-rvalue{margin-left:2px;white-space:nowrap}
.room-phone[lang="en"] .rp-rstate{font-size:9px}
.room-phone .rp-toggle{position:relative;flex:none;width:47px;height:27px;border-radius:999px;padding:0;border:0;cursor:pointer;background:rgba(8,30,14,.48);margin-left:8px}
.room-phone .rp-knob{position:absolute;top:3px;left:3px;width:21px;height:21px;border-radius:50%;background:#fff;box-shadow:0 2px 5px rgba(4,26,8,.45);transition:transform .18s ease}
.room-phone .rp-toggle[aria-pressed="true"]{background:linear-gradient(90deg,#e4fb9c,#bfe95a)}
.room-phone .rp-toggle[aria-pressed="true"] .rp-knob{transform:translateX(20px)}
.room-phone .rp-chips{margin-top:15px;display:flex;gap:6px}
.room-phone .rp-chip{flex:1;height:35px;border-radius:10px;font-size:11.5px;font-weight:500;color:#fff;border:1px solid rgba(255,255,255,.15);background:rgba(8,30,14,.4);cursor:pointer;padding:0}
.room-phone .rp-chip[aria-pressed="true"]{background:linear-gradient(180deg,#e4fb9c,#c3ec55);color:#1d2a08;font-weight:650}
.room-phone .rp-toast{margin:8px 1px 0;min-height:13px;font-size:9.5px;font-weight:550;color:#e6ffb0}
.room-phone .rp-bottom{position:absolute;left:16px;right:16px;bottom:14px;z-index:2}
.room-phone .rp-caption{margin:0;font-size:17px;font-weight:550;line-height:1}
.room-phone .rp-caption em{font-family:Georgia,"Times New Roman",serif;font-style:italic;font-weight:400;color:#d5f778}
.room-phone .rp-tagline{margin:5px 0 0;font-size:7.5px;letter-spacing:.2em;line-height:1.7;color:rgba(255,255,255,.85)}
.room-phone button{font:inherit;touch-action:manipulation}
.room-phone :focus-visible{outline:2px solid #d5f778;outline-offset:2px}
.room-phone .ims-particle-field{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
.room-phone .ims-particle-field[data-visible=false]{visibility:hidden}
.rp-card-copy{position:relative}
.room-phone .ims-glass-echo{position:absolute;inset:17px 16px 12px;pointer-events:none}
.room-phone[data-scene="0"] .rp-card{background:linear-gradient(130deg,#3a644fa6,#254a37b2 55%,#142b21c9);border-color:#b1dbadad;box-shadow:inset 0 1px 0 #d5eec56b,0 13px 30px #04120bac}
.room-phone[data-scene="0"] .rp-card::before{content:"";position:absolute;inset:5px -5px -5px 5px;z-index:-1;border:1px solid #b3d9b14d;border-radius:23px;pointer-events:none}
.room-phone[data-scene="0"] .rp-slabel{color:#fff;text-shadow:0 1px 4px #031309;background:#152b19dc;padding:3px 6px;border-radius:8px;margin-left:8px;white-space:nowrap}
/* The mock handset uses a left-hand reach zone; desktop is unchanged. */
.room-phone .rp-track{width:67%;position:absolute;inset:0 auto 0 0;border-right:1px solid #ddf3bc55;background:#1938234f;border-radius:999px 10px 10px 999px}
.room-phone .rp-range{z-index:3}
.room-phone .rp-toggle{order:-1;margin-left:0;margin-right:4px}
.room-phone .rp-row:has(.rp-toggle){gap:5px}
.room-phone .rp-row:has(.rp-toggle) .rp-ico{display:none}
.room-phone .rp-chips{width:80%;gap:5px}
.room-phone .rp-chip{white-space:nowrap}
.room-phone .rp-svalue{margin-right:10px}
.room-phone .rp-slider:focus-within{outline:2px solid #d5f778;outline-offset:2px}
.room-phone[data-scene="0"] .rp-chip[aria-pressed="true"]{background:linear-gradient(135deg,#e7ffac,#badf71);color:#14250b}
@media(prefers-reduced-motion:reduce){.room-phone .ims-particle-field,.room-phone .ims-glass-echo{display:none}.room-phone *{transition:none!important}}
`;

  const PHONE_HTML = `
  <div class="rp-photo" aria-hidden="true"></div>
  <div class="rp-top"><span class="rp-brand">BAKED KALE</span><span class="rp-index"><span data-rp-index>01</span> / 03</span></div>
  <div class="rp-card" data-rp-card><div class="rp-card-copy">
    <h3 class="rp-title">Warehouse</h3>
    <p class="rp-sub">棚 A-01 · 棚 A-02 · 棚 A-03</p>
    <div class="rp-slider">
      <div class="rp-track">
        <div class="rp-fill" data-rp-fill></div>
        <div class="rp-thumb" data-rp-thumb aria-hidden="true"></div>
        <input class="rp-range" type="range" min="0" max="14" step="1" value="5" data-rp-range aria-label="入庫数">
      </div>
      <span class="rp-slabel"><span class="rp-ico" data-rp-slider-icon></span><span data-rp-slider-label>入庫</span></span>
      <span class="rp-svalue" data-rp-slider-value>5 個</span>
    </div>
    <div class="rp-row">
      <span class="rp-ico" data-rp-row1-icon></span>
      <span class="rp-rlabel" data-rp-row1-label>紙コップ</span>
      <span class="rp-rvalue" data-rp-row1-value>104 個</span>
      <span class="rp-rstate" data-rp-row1-state>棚 A-01</span>
    </div>
    <div class="rp-row">
      <span class="rp-ico" data-rp-row2-icon></span>
      <span class="rp-rlabel" data-rp-row2-label>在庫アラート</span>
      <span class="rp-rstate" data-rp-row2-state>On</span>
      <button type="button" class="rp-toggle" data-rp-toggle aria-pressed="true" aria-label="在庫アラートの切り替え"><span class="rp-knob"></span></button>
    </div>
    <div class="rp-chips" role="group" aria-label="操作プリセット">
      <button type="button" class="rp-chip" data-rp-chip="0" aria-pressed="true">入庫</button>
      <button type="button" class="rp-chip" data-rp-chip="1" aria-pressed="false">出庫</button>
      <button type="button" class="rp-chip" data-rp-chip="2" aria-pressed="false">棚卸</button>
    </div>
    <p class="rp-toast" data-rp-toast role="status"></p>
  </div></div>
  <div class="rp-bottom">
    <p class="rp-caption">Stock <em>control</em></p>
    <p class="rp-tagline">RECEIVING, SHIPPING, STOCKTAKING — IN ONE TOUCH</p>
  </div>`;

  let phone = null;
  try {
    const host = parent.document.querySelector(".film-phone");
    if (host) {
      if (!parent.document.getElementById("ims-room-phone-style")) {
        const style = parent.document.createElement("style");
        style.id = "ims-room-phone-style";
        style.textContent = PHONE_CSS;
        parent.document.head.appendChild(style);
      }
      const root = parent.document.createElement("section");
      root.className = "room-phone";
      root.setAttribute("aria-label",copyText.phone);
      root.lang=locale;
      root.innerHTML = PHONE_HTML;
      $(".rp-title",root).textContent=copyText.warehouse;
      $(".rp-sub",root).textContent=copyText.shelves;
      $(".rp-chips",root).setAttribute("aria-label",copyText.presets);
      $(".rp-caption",root).innerHTML=copyText.caption;
      $(".rp-tagline",root).textContent=copyText.slogan+" · "+copyText.tagline;
      host.replaceChildren(root);
      phone = {
        root,
        card: $("[data-rp-card]", root),
        body: $(".rp-card-copy", root),
        index: $("[data-rp-index]", root),
        fill: $("[data-rp-fill]", root),
        thumb: $("[data-rp-thumb]", root),
        sliderIcon: $("[data-rp-slider-icon]", root),
        sliderLabel: $("[data-rp-slider-label]", root),
        sliderValue: $("[data-rp-slider-value]", root),
        range: $("[data-rp-range]", root),
        row1Icon: $("[data-rp-row1-icon]", root),
        row1Label: $("[data-rp-row1-label]", root),
        row1Value: $("[data-rp-row1-value]", root),
        row1State: $("[data-rp-row1-state]", root),
        row2Icon: $("[data-rp-row2-icon]", root),
        row2Label: $("[data-rp-row2-label]", root),
        row2State: $("[data-rp-row2-state]", root),
        toggle: $("[data-rp-toggle]", root),
        chips: [...root.querySelectorAll("[data-rp-chip]")],
        toast: $("[data-rp-toast]", root)
      };
    }
  } catch (e) {
    phone = null; /* 親フレーム連携が使えない環境ではモニターのみ */
  }

  /* A single model is updated once; visible surfaces are painted snapshots. */
  const copy = () => ({scene:state.scene,stock:state.stock,total:state.total,
    slider:[...state.slider],toggles:{...state.toggles},message:state.message||""});
  const animations = new WeakMap();
  let toastTimer = 0;
  function showToast(message) {
    state.message=message;
    clearTimeout(toastTimer);
    if(message)toastTimer=setTimeout(()=>{state.message="";render();},2800);
  }
  function outgoing(target) {
    const clone=target.body.cloneNode(true);
    clone.setAttribute("aria-hidden","true");clone.inert=true;
    for (const e of [clone,...clone.querySelectorAll("*")]) {
      for(const attr of Array.from(e.attributes))if(attr.name.startsWith("data-")||attr.name==="role"||attr.name==="id")e.removeAttribute(attr.name);
      if(e.matches("button,input,a"))e.tabIndex=-1;
    }
    clone.classList.add("ims-glass-echo");
    return clone;
  }
  function animatePaint(target, next, oldScene) {
    const prior=animations.get(target);
    const echo=outgoing(target);
    if(prior){prior.animation.cancel();prior.echo.remove();}
    const direction=(next.scene-oldScene+SCENES.length)%SCENES.length===1?1:-1;
    const pc=target===ui, move=pc?40:13;
    target.body.parentElement.append(echo);
    const common={duration:470,easing:"cubic-bezier(.18,.74,.23,1)",fill:"both"};
    const echoAnimation=echo.animate([
      {opacity:.97,transform:"translate3d(0,0,0) scale(1)"},
      {opacity:0,transform:`translate3d(${-direction*move}px,4px,0) scale(.98)`}
    ],common);
    const animation=target.body.animate([
      {opacity:0,transform:`translate3d(${direction*move}px,3px,0) scale(.985)`},
      {opacity:.82,offset:.55},
      {opacity:1,transform:"translate3d(0,0,0) scale(1)"}
    ],common);
    animations.set(target,{animation,echo});
    animation.onfinish=()=>{
      if(animations.get(target)?.animation===animation)animations.delete(target);
      echoAnimation.cancel();echo.remove();animation.cancel();
    };
  }
  function paint(target, view=copy(), animate=false) {
    if(!target)return;
    const scene=SCENES[view.scene], value=view.slider[view.scene], pct=value/scene.max*100;
    const old=Number(target.root.dataset.scene);
    if(animate && Number.isFinite(old)&&old!==view.scene&&!motion.reduced.matches)animatePaint(target,view,old);
    target.root.dataset.scene=String(view.scene);
    target.index.textContent=String(view.scene+1).padStart(2,"0");
    target.fill.style.width=pct+"%";target.thumb.style.left=pct+"%";
    target.sliderIcon.innerHTML=ICONS[scene.sliderIcon];
    target.sliderLabel.textContent=scene.sliderLabel;
    target.sliderValue.textContent=value+scene.unit;
    target.range.max=scene.max;target.range.value=value;
    target.range.setAttribute("aria-label",scene.rangeLabel);
    target.row1Icon.innerHTML=ICONS[scene.row1Icon];
    target.row1Label.textContent=scene.row1Label;
    target.row1Value.textContent=scene.row1Value(view);
    target.row1State.textContent=scene.row1State;
    target.row2Icon.innerHTML=ICONS[scene.row2Icon];
    target.row2Label.textContent=scene.row2Label;
    const on=view.toggles[scene.toggleKey];
    target.row2State.textContent=on?copyText.on:copyText.off;
    target.toggle.setAttribute("aria-pressed",String(on));
    target.toggle.setAttribute("aria-label",scene.toggleLabel);
    target.chips.forEach((chip,i)=>{chip.setAttribute("aria-pressed",String(i===view.scene));chip.textContent=SCENES[i].name;});
    if(target.toast.textContent!==view.message)target.toast.textContent=view.message;
  }
  function render(options={}) {
    const view=copy();
    paint(ui,view,options.animate);
    paint(phone,view,options.animate);
    motion.wake();
  }
  function setScene(next, options={}) {
    state.scene=next;state.lastChange=Date.now();
    if(state.message)showToast("");
    render({...options,animate:true});
  }
  function completeSlider(sceneIndex, value) {
    state.slider[sceneIndex]=value;
    if(value>0 && sceneIndex===0) {
      state.stock+=value;state.total+=value;
      showToast(copyText.change(true,value,state.stock));
    } else if(value>0 && sceneIndex===1) {
      const n=Math.min(value,state.stock);state.stock-=n;state.total-=n;
      showToast(copyText.change(false,n,state.stock));
    }
    render();
  }

  function wire(target) {
    if(!target)return;
    let tx=null;
    const valid=el=>el.closest?.("input[type=range],button[data-room-chip],button[data-rp-chip],button[data-room-toggle],button[data-rp-toggle]");
    target.root.addEventListener("pointerdown",e=>{
      if(!e.isTrusted||e.button!==0||!valid(e.target))return;
      state.interacted=true;
    },true);
    target.root.addEventListener("focusin",e=>{if(valid(e.target))state.interacted=true;},true);
    target.range.addEventListener("pointerdown",e=>{
      if(!e.isTrusted||e.button!==0)return;
      const old=tx;
      if(old?.released)finish(old);
      if(tx)cancelTx(tx);
      tx={id:e.pointerId,scene:state.scene,from:state.slider[state.scene],value:Number(target.range.value),
        changed:false,released:false,done:false};
    });
    function finish(g) {
      if(g.done)return;
      g.done=true;if(tx===g)tx=null;
      if(g.changed)completeSlider(g.scene,g.value);
    }
    function cancelTx(g) {
      g.done=true;if(tx===g)tx=null;
      state.slider[g.scene]=g.from;
      render();
    }
    const doc=target.root.ownerDocument;
    doc.addEventListener("pointerup",e=>{
      if(!tx||tx.id!==e.pointerId)return;
      const g=tx;g.released=true;
      setTimeout(()=>finish(g),0);
    },true);
    doc.addEventListener("pointercancel",e=>{if(tx?.id===e.pointerId)cancelTx(tx);},true);
    target.range.addEventListener("input",e=>{
      const value=Number(target.range.value);
      if(tx){tx.value=value;tx.changed=value!==tx.from;}
      state.slider[tx?.scene??state.scene]=value;
      render();
    });
    target.range.addEventListener("change",e=>{
      if(tx)return; // native pointer release owns the transaction, not a second change
      completeSlider(state.scene,Number(target.range.value));
    });
    target.toggle.addEventListener("click",e=>{
      state.interacted=true;
      const key=SCENES[state.scene].toggleKey;
      state.toggles[key]=!state.toggles[key];
      render();
    });
    target.chips.forEach((chip,index)=>chip.addEventListener("click",e=>{
      state.interacted=true;
      setScene(index);
    }));
  }
  wire(ui);wire(phone);
  motion.makeField(ui.root,47,29011);
  if(phone)motion.makeField(phone.root,23,12071);
  function readPlaying() {
    try {
      const screen=parent.document.querySelector(".top-demo");
      if(screen)state.playing=screen.getAttribute("data-playing")==="true";
    } catch {}
    motion.sync(state.playing&&!document.hidden);
  }
  addEventListener("ims-playback",readPlaying);
  document.addEventListener("visibilitychange",readPlaying);
  readPlaying();render();
  setInterval(()=>{
    if(!state.playing || state.interacted || motion.reduced.matches)return;
    if(Date.now()-state.lastChange>=3200) setScene((state.scene+1)%SCENES.length);
  },100);
})();
