/*
 * Vodopad — stalna pozadina cijelog sajta.
 * Jedan fiksni sloj iza sadržaja: sekcije se listaju preko njega, a voda teče dok je stranica otvorena.
 *
 *   video    snimak iz Aqua Bianca spota, u petlji bez reza (uspravan kadar za telefon, položen za računar)
 *   kadrovi  isti vodopad iz niza slika, kad telefon ne dozvoli automatsko puštanje videa (npr. štednja baterije)
 *   slika    mirna fotografija: „smanji pokrete“ na uređaju ili kad posjetilac zaustavi vodu
 *
 * Na računaru main.js preko videa crta talase koji prate kursor.
 */
import { t, onLang } from './i18n.js';

const DIR = 'assets/video-web/';
const KEY = 'ab-voda';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const portrait = matchMedia('(max-aspect-ratio: 5/8)');
const tall = matchMedia('(max-aspect-ratio: 1/1)');

const remember = {
  get() { try { return localStorage.getItem(KEY); } catch { return null; } },
  set(v) { try { localStorage.setItem(KEY, v); } catch { /* privatni prozor */ } },
};

/* ------------------------------------------------------------------ */
/*  Rezerva: 38 kadrova u jednoj slici, sa blagim pretapanjem           */
/* ------------------------------------------------------------------ */
function makeFrames(box) {
  const COUNT = 38, COLS = 8, W = 400, H = 640, FPS = 15;
  const canvas = document.createElement('canvas');
  canvas.className = 'falls-frames';
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const sheet = new Image();
  let raf = 0, clock = 0, last = 0;
  const cell = (i) => ctx.drawImage(sheet, (i % COLS) * W, Math.floor(i / COLS) * H, W, H, 0, 0, W, H);
  const draw = (now) => {
    clock += Math.min(0.1, (now - last) / 1000 || 0); last = now;
    const f = (clock * FPS) % COUNT, i = Math.floor(f);
    ctx.globalAlpha = 1; cell(i);
    ctx.globalAlpha = f - i; cell((i + 1) % COUNT);
    raf = requestAnimationFrame(draw);
  };
  const ready = (async () => {
    sheet.src = `${DIR}vodopad-kadrovi.webp`;
    await sheet.decode();
    cell(0); box.querySelector('.falls-veil').before(canvas);
  })();
  return {
    ready,
    play() { ready.then(() => { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(draw); }, () => {}); },
    pause() { cancelAnimationFrame(raf); },
  };
}

/* ------------------------------------------------------------------ */
export function initVodopad() {
  const box = document.getElementById('vodopad');
  const video = document.getElementById('vodopadVideo');
  if (!box || !video) return;
  const buttons = [...document.querySelectorAll('[data-voda]')];
  const saved = remember.get();
  let on = saved ? saved === 'on' : !reduce;
  let frames = null;

  const file = () => `${DIR}${portrait.matches ? 'vodopad-m' : 'vodopad'}.mp4`;
  const setSource = () => { if (video.getAttribute('src') !== file()) video.src = file(); };

  // telefon ne da video → niz kadrova; na širokom ekranu bi kadrovi bili premutni, pa čekamo prvi klik (ispod)
  const useFrames = () => {
    if (frames || !tall.matches) return;
    frames = makeFrames(box);
    video.pause();
    frames.ready.then(() => { box.dataset.mode = 'kadrovi'; }, () => { frames = null; });
    if (on) frames.play();
  };

  const play = () => {
    if (frames) { frames.play(); return; }
    setSource();
    const p = video.play();
    if (p) p.catch((e) => { if (e.name === 'NotAllowedError') useFrames(); });
  };
  const pause = () => { frames?.pause(); video.pause(); };

  video.addEventListener('playing', () => { box.dataset.mode = 'video'; });
  video.addEventListener('error', useFrames);
  // neki ugrađeni pregledači otvaraju video preko cijelog ekrana: vrati ga i pređi na kadrove
  video.addEventListener('webkitbeginfullscreen', () => { video.webkitExitFullscreen?.(); useFrames(); });

  portrait.addEventListener('change', () => {
    if (document.activeElement?.matches('input, textarea, select')) return; // tastatura na telefonu, nije okretanje ekrana
    if (!frames && on) play();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else if (on) play(); });
  addEventListener('pageshow', (e) => { if (e.persisted && on) play(); });
  ['click', 'keydown'].forEach((type) => addEventListener(type, () => {
    if (on && !frames && video.paused) play();
  }, { passive: true }));

  /* ---- dugme „Zaustavi vodu“ ---- */
  const label = () => {
    box.classList.toggle('mirno', !on);
    const text = t(on ? 'Zaustavi vodu' : 'Pusti vodu');
    buttons.forEach((b) => {
      b.classList.toggle('mirno', !on);
      const span = b.querySelector('span');
      if (span) span.textContent = text; else b.setAttribute('aria-label', text);
    });
  };
  buttons.forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    on = !on; remember.set(on ? 'on' : 'off');
    if (on) play(); else pause();
    label();
  }));
  onLang(label); label();

  /* ---- koliko je voda prigušena ispod sekcije koja je na sredini ekrana (data-veil) ---- */
  const veil = document.getElementById('vodopadVeil');
  const bands = [...document.querySelectorAll('[data-veil]')];
  let queued = false;
  const dim = () => {
    queued = false;
    const line = innerHeight * 0.55;
    const band = bands.find((el) => { const r = el.getBoundingClientRect(); return r.top <= line && r.bottom > line; });
    if (band && veil.style.opacity !== band.dataset.veil) veil.style.opacity = band.dataset.veil;
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(dim); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); dim();

  if (on) play();
}
