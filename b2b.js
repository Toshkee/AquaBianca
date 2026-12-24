/* Sekcija „Za partnere“: postava pravih proizvoda, tabela asortimana i izbor teme u kontakt formi. */
import { t, num, onLang, lang } from './i18n.js';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Logistika: na kraj reda dodati kom/pak, pak/paleta i EAN, npr. [..., 'mirna_033', '12', '126', '3890012345678'].
// Kolone se pojavljuju u tabeli čim bar jedan proizvod ima upisan podatak.
const SPEC = [
  ['Izvorska voda', '0,25 l', 'PET · Junior', 'izvorska', 'mirna_025_JUNIOR'],
  ['Izvorska voda', '0,33 l', 'PET', 'izvorska', 'mirna_033'],
  ['Izvorska voda', '0,5 l', 'PET', 'izvorska', 'mirna_05'],
  ['Izvorska voda', '0,5 l', 'PET · Sport čep', 'izvorska', 'mirna_05_sport'],
  ['Izvorska voda', '1,5 l', 'PET', 'izvorska', 'mirna_15'],
  ['Izvorska voda', '5 l', 'PET', 'izvorska', 'mirna_5'],
  ['Izvorska voda', '0,25 l', 'Staklo', 'izvorska', 'mirna_025_2025'],
  ['Izvorska voda', '0,75 l', 'Staklo', 'izvorska', 'mirna_075_2025'],
  ['Kisjela voda', '0,33 l', 'PET', 'kisjela', 'kisjela_033'],
  ['Kisjela voda', '0,25 l', 'Staklo', 'kisjela', 'Staklo_gazirana_025_2025'],
  ['Kisjela voda', '0,75 l', 'Staklo', 'kisjela', 'Staklo_gazirana_075_2025'],
  ['Izvorska voda', '10 l', 'Galon · nepovratna', 'galon', 'mirna_10_istakac'],
  ['Izvorska voda', '15 / 19 l', 'Galon · povratna', 'galon', 'mirna_15_19_povratna'],
];
const HAS_LOGISTICS = SPEC.some((row) => row.slice(5).some(Boolean));
const TOPIC = { izvorska: 'distribution', kisjela: 'distribution', galon: 'coolers' };

function renderSpec(filter = 'all') {
  document.getElementById('specBody').innerHTML = SPEC.filter((r) => filter === 'all' || r[3] === filter).map(([name, vol, pack, cat, img, perPack, perPallet, ean]) => `
    <tr class="${cat}">
      <td><span class="sp-prod"><img src="assets/cutouts-web/min/${img}.webp" alt="" height="52" loading="lazy"><span>${t(name)}</span></span></td>
      <td class="sp-vol" data-name="${t(name)}">${num(vol)}</td><td>${t(pack)}</td>
      ${[perPack, perPallet, ean].map((v) => (v ? `<td>${v}</td>` : '<td class="tbd">—</td>')).join('')}
      <td><a href="#kontakt" class="sp-add" data-topic="${TOPIC[cat]}">${lang() === 'en' ? 'Enquire' : 'Upit'}</a></td>
    </tr>`).join('');
}

/* Forma: otvara e-mail posjetioca sa već popunjenim upitom, bez servera i bez čuvanja podataka na sajtu. */
const MAIL = 'office@aquabianca.com';
function sendEnquiry(form) {
  const line = (label, value) => (value ? `${label}: ${value}` : '');
  const text = (el) => el.textContent.replace(/\s+/g, ' ').trim();
  const topic = form.querySelector('#topic');
  const fields = [...form.querySelectorAll('label')].map((label) => {
    const input = label.querySelector('input:not([type=checkbox]), select, textarea');
    if (!input) return '';
    const value = input === topic ? text(topic.selectedOptions[0]) : input.value.trim();
    return input.tagName === 'TEXTAREA' ? (value && `\n${value}`) : line(text(label.querySelector('span')), value);
  });
  const products = [...form.querySelectorAll('.chips input:checked')].map((i) => text(i.nextElementSibling)).join(', ');
  fields.splice(-1, 0, line(text(form.querySelector('.chips legend')), products));
  const subject = `Aqua Bianca — ${text(topic.selectedOptions[0])}`;
  location.href = `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fields.filter(Boolean).join('\n'))}`;
  form.querySelector('.form-note').textContent = t('Otvara se vaš e-mail sa popunjenim upitom, ostaje samo da ga pošaljete. Ako se ne otvori, pišite na office@aquabianca.com.');
}

function lineup() {
  const band = document.getElementById('partneri');
  const imgs = [...band.querySelectorAll('#lineup img')];
  const decoded = Promise.all(imgs.map((i) => i.decode().catch(() => {})));
  // bottles rise in when the band scrolls into view
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    decoded.then(() => band.classList.add('ready')); io.disconnect();
  }, { threshold: 0.25 }).observe(band);
  if (reduce) return;
  let mx = 0, my = 0, tx = 0, ty = 0, raf = 0;
  band.addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; if (!raf) raf = requestAnimationFrame(step); });
  function step() {
    mx += (tx - mx) * 0.08; my += (ty - my) * 0.08;
    imgs.forEach((im) => { const d = +im.dataset.d; im.style.translate = `${(mx * d).toFixed(1)}px ${(my * d * 0.4).toFixed(1)}px`; });
    raf = Math.abs(tx - mx) + Math.abs(ty - my) > 0.001 ? requestAnimationFrame(step) : 0;
  }
}

export function initB2B() {
  if (!document.getElementById('partneri')) return;
  let filter = 'all';
  document.querySelector('.spec-table').classList.toggle('bez-logistike', !HAS_LOGISTICS);
  renderSpec();
  onLang(() => renderSpec(filter));
  document.querySelectorAll('.spec-filter button').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.spec-filter button').forEach((x) => x.classList.toggle('active', x === b));
    filter = b.dataset.f; renderSpec(filter);
  }));
  // links that preselect the contact form topic
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-topic]');
    if (t && t.dataset.topic) document.getElementById('topic').value = t.dataset.topic;
  });
  document.getElementById('contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    sendEnquiry(e.target);
  });
  lineup();
}
