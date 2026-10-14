/* ============ ABOUT: CONTENTS NAV ============
   Sticky "Contents" list beside the About page (same behaviour as the
   14ers site): a progress line and percentage for the whole page, the
   current section highlighted, and an underline that fills as you read
   that section. Does nothing on pages without a .toc-container. */
(function () {
  const toc = document.querySelector(".toc-container");
  if (!toc) return;

  const items = Array.from(toc.querySelectorAll("a[href^='#']"))
    .map((link) => {
      const section = document.getElementById(link.getAttribute("href").slice(1));
      return section ? { link, li: link.closest("li"), section } : null;
    })
    .filter(Boolean);
  if (!items.length) return;

  const path = toc.querySelector(".toc-path");
  const pct = toc.querySelector(".toc-pct");
  let queued = false;

  function update() {
    queued = false;
    const doc = document.documentElement;
    const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, window.scrollY / scrollable));
    if (path) path.style.setProperty("--toc-progress", progress);
    if (pct) pct.textContent = Math.round(progress * 100) + "%";

    // the active section is the last one whose top has passed a third of the way down
    const line = window.innerHeight / 3;
    let active = 0;
    items.forEach((item, i) => {
      if (item.section.getBoundingClientRect().top <= line) active = i;
    });
    if (progress >= 0.999) active = items.length - 1;

    items.forEach((item, i) => {
      const r = item.section.getBoundingClientRect();
      let read = Math.min(1, Math.max(0, (line - r.top) / Math.max(1, r.height)));
      if (i === items.length - 1 && progress >= 0.999) read = 1;
      item.li.classList.toggle("is-active", i === active);
      item.li.classList.toggle("is-passed", i < active);
      item.li.style.setProperty("--toc-section", i === active ? read : i < active ? 1 : 0);
      if (i === active) item.link.setAttribute("aria-current", "true");
      else item.link.removeAttribute("aria-current");
    });
  }

  function queue() {
    if (!queued) {
      queued = true;
      window.requestAnimationFrame(update);
    }
  }

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  window.addEventListener("load", update);
  update();
})();
