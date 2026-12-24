/*
 * Asortiman — izbor proizvoda. Prava boca stoji na tamnom staklu ispred vodopada; nova se „napuni“ odozdo
 * talasastom ivicom (maske .fill / .drain u styles.css), a gazirana voda dobija mjehuriće u boci.
 */
import { t, num, onLang } from './i18n.js';
import { BUBBLE_ZONE, makeBubbles, drawBubbles } from './mjehurici.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);
const src = (p) => `assets/cutouts-web/${p.img}.webp`;

const DESC = {
  izvorska: 'Izvorska voda Aqua Bianca potiče iz netaknute prirode planinskog izvora između Nacionalnog parka Biogradska gora i rijeke Tare koja je pod zaštitom UNESCO-a. Jedinstveni balans minerala čini Aqua Biancu pravim izborom za cijelu porodicu i za svaku priliku.',
  kisjela: 'Gazirana prirodna mineralna voda Aqua Bianca potiče iz netaknute prirode planinskog izvora između Nacionalnog parka Biogradska gora i rijeke Tare. Jedinstveni ukus i balans minerala čini gaziranu Aqua Biancu pravim izborom za svaku priliku.',
};
const KIND = { izvorska: 'Prirodna izvorska voda', kisjela: 'Gazirana prirodna mineralna voda' };
// h: visina na ekranu u odnosu na scenu (manja pakovanja su niža, ali i dalje čitljiva)
const PRODUCTS = [
  { cat: 'izvorska', vol: '0,25 l', chip: 'Junior', pack: 'PET ambalaža · Junior', img: 'mirna_025_JUNIOR', h: .62 },
  { cat: 'izvorska', vol: '0,33 l', chip: 'PET', pack: 'PET ambalaža', img: 'mirna_033', h: .7, key: 'izvorska-pet' },
  { cat: 'izvorska', vol: '0,5 l', chip: 'PET', pack: 'PET ambalaža', img: 'mirna_05', h: .8 },
  { cat: 'izvorska', vol: '0,5 l', chip: 'Sport', pack: 'PET ambalaža · Sport čep', img: 'mirna_05_sport', h: .8 },
  { cat: 'izvorska', vol: '1,5 l', chip: 'PET', pack: 'PET ambalaža', img: 'mirna_15', h: .94 },
  { cat: 'izvorska', vol: '5 l', chip: 'PET', pack: 'PET ambalaža', img: 'mirna_5', h: .88 },
  { cat: 'izvorska', vol: '10 l', chip: 'Galon', pack: 'Galon · nepovratna ambalaža', img: 'mirna_10_istakac', h: .94 },
  { cat: 'izvorska', vol: '15/19 l', chip: 'Galon', pack: 'Galon · povratna ambalaža', img: 'mirna_15_19_povratna', h: .94 },
  { cat: 'izvorska', vol: '0,25 l', chip: 'Staklo', pack: 'Staklena ambalaža', img: 'mirna_025_2025', h: .66 },
  { cat: 'izvorska', vol: '0,75 l', chip: 'Staklo', pack: 'Staklena ambalaža', img: 'mirna_075_2025', h: .94, key: 'izvorska-staklo' },
  { cat: 'kisjela', vol: '0,33 l', chip: 'PET', pack: 'PET ambalaža', img: 'kisjela_033', h: .7, key: 'kisjela-pet', zone: 'pet' },
  { cat: 'kisjela', vol: '0,25 l', chip: 'Staklo', pack: 'Staklena ambalaža', img: 'Staklo_gazirana_025_2025', h: .66, zone: 'staklo025' },
  { cat: 'kisjela', vol: '0,75 l', chip: 'Staklo', pack: 'Staklena ambalaža', img: 'Staklo_gazirana_075_2025', h: .94, key: 'kisjela-staklo', zone: 'staklo075' },
];

let current = 1;
let token = 0;

function renderInfo(i) {
  const p = PRODUCTS[i];
  document.querySelectorAll('.sc-tabs button').forEach((b) => b.classList.toggle('active', b.dataset.cat === p.cat));
  const list = $('scList');
  list.innerHTML = '';
  PRODUCTS.forEach((q, j) => {
    if (q.cat !== p.cat) return;
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.textContent = `${num(q.vol)} · ${t(q.chip)}`;
    b.className = j === i ? 'active' : '';
    b.onclick = () => select(j);
    li.append(b); list.append(li);
  });
  const swap = [$('scVolume'), $('scPack'), $('scKind'), $('scDesc')];
  if (!reduce) swap.forEach((el) => el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.7,.1,1)' }));
  $('scVolume').innerHTML = `${num(p.vol.replace(/\s*l$/, ''))}<span class="u">L</span>`;
  $('scPack').textContent = t(p.pack);
  $('scKind').textContent = t(KIND[p.cat]);
  $('scDesc').textContent = t(DESC[p.cat]);
}

async function showBottle(i) {
  const p = PRODUCTS[i], my = ++token;
  const img = new Image();
  img.src = src(p); img.alt = ''; img.style.setProperty('--h', p.h);
  await img.decode().catch(() => {});
  if (my !== token) return; // u međuvremenu je izabran drugi proizvod
  const layer = document.createElement('div');
  layer.className = 'sc-layer'; layer.append(img);
  const old = [...$('scStage').querySelectorAll('.sc-layer')];
  $('scBubbles').before(layer);
  if (reduce) { old.forEach((o) => o.remove()); return; }
  layer.classList.add('fill');
  old.forEach((o) => { o.classList.remove('fill'); o.classList.add('drain'); });
  layer.addEventListener('animationend', () => { layer.classList.remove('fill'); old.forEach((o) => o.remove()); }, { once: true });
}

function select(i) {
  i = (i + PRODUCTS.length) % PRODUCTS.length;
  if (i === current) return;
  current = i;
  renderInfo(i);
  showBottle(i);
}

function bubbles() {
  const stage = $('scStage'), cvs = $('scBubbles'), ctx = cvs.getContext('2d'), list = makeBubbles(70);
  let raf = 0, last = 0, alpha = 0, visible = false;
  const tick = (now) => {
    const time = now / 1000, dt = Math.min(0.05, time - last); last = time;
    const p = PRODUCTS[current];
    const want = p.zone && !stage.querySelector('.fill') ? 1 : 0;
    alpha += (want - alpha) * (want ? 0.06 : 0.3);
    const W = stage.clientWidth, H = stage.clientHeight, dpr = Math.min(devicePixelRatio, 2);
    if (cvs.width !== Math.round(W * dpr)) { cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const img = stage.querySelector('.sc-layer:last-of-type img');
    if (p.zone && img && alpha > 0.01) {
      const s = stage.getBoundingClientRect(), r = img.getBoundingClientRect();
      drawBubbles(ctx, list, { cx: r.left - s.left + r.width / 2, bottom: r.bottom - s.top, w: r.width, h: r.height }, BUBBLE_ZONE[p.zone], time, dt, alpha);
    }
    raf = visible && (p.zone || alpha > 0.01) ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (visible && !raf) { last = performance.now() / 1000; raf = requestAnimationFrame(tick); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(stage);
  return wake;
}

export function initAsortiman() {
  if (!$('asortiman')) return;
  renderInfo(current);
  onLang(() => renderInfo(current));
  const wake = reduce ? () => {} : bubbles();
  const pick = (i) => { select(i); wake(); };
  $('asortiman').addEventListener('click', wake);
  $('scPrev').onclick = () => pick(current - 1);
  $('scNext').onclick = () => pick(current + 1);
  document.querySelectorAll('.sc-tabs button').forEach((b) => {
    b.onclick = () => pick(PRODUCTS.findIndex((p) => p.cat === b.dataset.cat && (b.dataset.cat === 'kisjela' || p.key === 'izvorska-pet')));
  });
  document.querySelectorAll('[data-goto]').forEach((a) => {
    a.addEventListener('click', () => pick(PRODUCTS.findIndex((p) => p.key === a.dataset.goto)));
  });
  addEventListener('keydown', (e) => {
    const r = $('asortiman').getBoundingClientRect();
    if (r.top > innerHeight * 0.5 || r.bottom < innerHeight * 0.5 || e.target.closest?.('input, textarea, select, #venStrip')) return;
    if (e.key === 'ArrowRight') pick(current + 1);
    if (e.key === 'ArrowLeft') pick(current - 1);
  });
  // ostale boce se učitaju u pozadini tek kad se sekcija približi
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    PRODUCTS.forEach((p) => { new Image().src = src(p); });
  });
  io.observe($('asortiman'));
}
