/* Reklama u „Trenucima“ (pozadinski vodopad je u vodopad.js). Učitava se kad se sekcija približi, a pušta samo dok je vidljiva. */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function load(v) {
  if (v.dataset.src && !v.src) { v.src = v.dataset.src; v.load(); }
}
const play = (v) => { load(v); const p = v.play(); if (p) p.catch(() => {}); };

export function initMedia() {
  document.querySelectorAll('.mom-video').forEach((v) => {
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { load(v); near.disconnect(); } }, { rootMargin: '400px 0px' });
    near.observe(v);
    if (reduce) return;
    new IntersectionObserver(([e]) => (e.isIntersecting ? play(v) : v.pause()), { threshold: 0.4 }).observe(v);
  });
}
