(() => {
  "use strict";
  const productAnchors = new Set(["#product", "#hero-title", "#own-title", "#plans", "#plan-title", "#license-plus", "#ims-faq", "#ims-faq-title", "#intro", "#motion-demo", "#demo-title", "#imsDemoRoot", "#fde-entry-description", "#fde-entry-heading", "#inventoryBody", "#demoHistoryTitle"]);
  const legacyRoute = () => {
    if (!productAnchors.has(location.hash)) return false;
    location.replace(new URL("./ims.html" + location.search + location.hash, location.href));
    return true;
  };
  if (legacyRoute()) return;
  addEventListener("hashchange", legacyRoute);

  const l=document.documentElement.lang;
  const labels=l.startsWith("zh")?{
    back:"返回互动预览", recording:"IMS 实际操作录像", status:"IMS 实际操作（日语界面，示例数据）", details:"。演示库存搜索、入库和历史记录。"
  }:l==="en"?{
    back:"Back to the interactive preview", recording:"Actual IMS footage", status:"Actual IMS (Japanese interface, sample data)", details:". Examples of stock search, receiving and movement history."
  }:{
    back:"紹介CMに戻る", recording:"IMSの実画面", status:"実際のIMS（合成データ）", details:"。在庫の検索・入庫・履歴確認の操作例です。"
  };
  const demo = document.querySelector(".top-demo");
  if (!demo) return;
  const stage = demo.querySelector(".top-stage");
  const frame = demo.querySelector(".film-app");
  const video = demo.querySelector(".top-demo-video");
  const toggle = demo.querySelector(".top-preview-mode");
  const caption = demo.querySelector(".top-caption-copy");
  const description = demo.querySelector("#top-demo-caption .top-sr");
  const originalCopy = [caption.textContent, description.textContent];
  let visible = !("IntersectionObserver" in window);
  let pageActive = true;

  const rig = stage.querySelector(".film-rig");
  function fitDesktop() {
    stage.style.setProperty("--pc-scale", stage.clientWidth / rig.offsetWidth);
  }
  fitDesktop();
  new ResizeObserver(fitDesktop).observe(stage);

  function syncPlayback() {
    const onscreen = visible && pageActive && !document.hidden;
    const playing = onscreen && !frame.hidden && !navigator.connection?.saveData;
    demo.dataset.playing = String(playing);
    frame.contentWindow?.dispatchEvent(new Event("ims-playback"));
    if (!onscreen && !video.paused) video.pause();
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    }, {threshold: .1}).observe(stage);
  }
  frame.addEventListener("load", syncPlayback);
  document.addEventListener("visibilitychange", syncPlayback);
  addEventListener("pagehide", () => { pageActive = false; syncPlayback(); });
  addEventListener("pageshow", () => { pageActive = true; syncPlayback(); });
  navigator.connection?.addEventListener?.("change", syncPlayback);
  if (video.canPlayType("video/mp4")) {
    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      const proof = !frame.hidden;
      frame.hidden = proof;
      video.hidden = !proof;
      if (proof && !video.hasAttribute("src")) video.src = video.dataset.proof;
      if (!proof) video.pause();
      demo.dataset.view = proof ? "proof" : "device";
      toggle.textContent = proof ? labels.back : labels.recording;
      toggle.setAttribute("aria-pressed", String(proof));
      caption.textContent = proof ? labels.status : originalCopy[0];
      description.textContent = proof ? labels.details : originalCopy[1];
      syncPlayback();
    });
  }
  syncPlayback();
})();
