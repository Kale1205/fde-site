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

  const video = document.querySelector(".top-demo-video");
  if (!video) return;
  const pause = () => video.pause();
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pause();
    }).observe(video);
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  addEventListener("pagehide", pause);
})();
