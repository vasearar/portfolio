/* Subsolul: în stânga adresa, scrisă cât o firmă, în dreapta jucăria cu care joci X și 0 (jucarie.js, bilet.js), jos contorul de vizite și linkurile. */
import { TEXTE, DATE } from './texte.js';
import { memorie, text } from './limbi.js';
import { jucarie } from './jucarie.js';
const redus = matchMedia('(prefers-reduced-motion: reduce)').matches, t = k => `<span data-t="${k}">${TEXTE.ro[k]}</span>`;
/* Coloana din stânga: replica scrisă mare, pe trei rânduri, apoi adresa, în care „@” e o bilă de sticlă, și telefonul, cu bila lui. Numele apare o singură dată, în adresă.
   Cât DATE e gol, în aceleași locuri stă textul de umplutură, fără link. */
const BILA = { email: '<i class="bila sb-bila"><span>@</span></i>', telefon: '<i class="bila sb-bila" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6.200 3.500h3l1.500 4-2 1.600a12 12 0 0 0 6.200 6.200l1.600-2 4 1.500v3a2 2 0 0 1-2.200 2A17 17 0 0 1 4.200 5.700a2 2 0 0 1 2-2.200z"/></svg></i>' };
const LIMBI = Object.keys(TEXTE), mare = v => v[0].toUpperCase() + v.slice(1), curat = v => v.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
/* Rupturile se fac o dată, aici. Un text se taie la spațiul din mijloc; replica, întâi după prima propoziție. */
const taie = v => { const c = v.split(' '); let bun = [v, '']; for (let i = 1; i < c.length; i++) { const x = [c.slice(0, i).join(' '), c.slice(i).join(' ')], d = y => Math.abs(y[0].length - y[1].length); if (d(x) < d(bun)) bun = x; } return bun; };
for (const T of Object.values(TEXTE)) {
  const [, una, restul] = T.sDespre.match(/^(.+?[.!?…])\s+(.+)$/) || [, ...taie(T.sDespre)];
  [T.sDespre1, T.sDespre2, T.sDespre3] = [una, ...taie(restul.replaceAll('\u00a0', ' '))]; // afișul își alege singur ruptura
}
const [cine, unde] = DATE.email.split('@'), RANDURI = ['sDespre1', 'sDespre2', 'sDespre3'];
const firma = DATE.email ? `<a class="leg leg-nume sb-firma" href="mailto:${curat(DATE.email)}"><b>${curat(mare(cine))}</b>${BILA.email}<span>${curat(unde)}</span></a>` : `<span class="sb-telefon sb-firma sb-gol">${BILA.email}${t('sEmailGol')}</span>`;
const telefon = DATE.telefon ? `<a class="leg sb-telefon" href="tel:${DATE.telefon.replace(/[^\d+]/g, '')}">${BILA.telefon}<span>${curat(DATE.telefon)}</span></a>` : `<span class="sb-telefon sb-gol">${BILA.telefon}${t('sTelefonGol')}</span>`;
const SUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 12l6-6 6 6"/></svg>';

const f = document.createElement('footer'); f.className = 'subsol'; f.innerHTML = `
  <div class="sb-cine"><h2 class="sb-aude">${t('sTitlu')}</h2><p class="sb-despre">${RANDURI.map(t).join(' ')}</p>
    <dl><div><dt class="sb-aude">${t('sEmail')}</dt><dd>${firma}</dd></div><div><dt class="sb-aude">${t('sTelefon')}</dt><dd>${telefon}</dd></div></dl></div>
  <section class="jc" data-eticheta="jTitlu" aria-label="${TEXTE.ro.jTitlu}"></section>
  <div class="ct"><p class="ct-cifre" aria-hidden="true" hidden></p><p class="ct-vorba">${t('kPa')}<span class="ct-cat" hidden></span></p></div>
  <div class="sb-jos"><span class="sb-spre">${['clienti', 'atelier', 'joaca'].map(k => `<a class="leg" href="#${k}" data-duce>${t(k)}</a>`).join('')}</span><span class="sb-an">${new Date().getFullYear()}</span><a class="leg sb-sus" href="#sus" data-sus>${t('sSus')}${SUS}</a></div>`;
document.querySelector('#sub').append(f); jucarie(f.querySelector('.jc'));

/* Coloana are două mărimi de literă: una mare, pentru propoziția a doua, pe amândouă rândurile ei, și una mică, pentru prima propoziție, adresă și telefon.
   Sunt aceleași în toate limbile, la fel și distanțele, așa că la schimbarea limbii nu se mută nimic. Mărimea o dă cel mai lung rând, care ajunge până lângă ou; pe telefon, până la marginea paginii.
   Totul pornește de la --U, unitatea coloanei (o citește din mărimea literei din .sb-cine). */
const panza = document.createElement('canvas').getContext('2d'), masoara = (v, gros = 600) => { panza.font = `${gros} 100px Tektur`; const m = panza.measureText(v); return { lat: m.width / 100, stanga: m.actualBoundingBoxLeft / 100, sus: m.actualBoundingBoxAscent / 100 }; };
const coloana = f.querySelector('.sb-cine'), corp = f.querySelector('.jc-corp'), BILAEM = 1.12;
function potriveste() {
  const U = parseFloat(getComputedStyle(coloana).fontSize), w0 = coloana.clientWidth, y0 = coloana.offsetTop + parseFloat(getComputedStyle(coloana).paddingTop), u = corp.offsetWidth / 2.08, jc = corp.offsetParent, cx = jc.offsetLeft + corp.offsetWidth / 2 - coloana.offsetLeft, cy = jc.offsetTop + corp.offsetHeight / 2, langa = cx > w0;
  /* cel mai din stânga punct al oului între y și y + h: înclinat pe masă, cu locașul lui, sau drept în mână, unde se duce după deget (jucarie.js, --dx și --dy) */
  const loc = (y, h) => {
    if (!langa) return w0; let m = 1e9;
    for (const [grade, dx, dy, aer] of [[15.5, 0, 0, .19], [0, -.22, -.1, .05], [0, -.22, 0, .05], [0, -.22, .1, .05]]) for (let k = 0; k < 180; k++) {
      const o = k / 90 * Math.PI, r = grade / 180 * Math.PI, a = Math.cos(o) * u, b = Math.sin(o) * 1.13 * u, py = cy + dy * u + a * Math.sin(r) + b * Math.cos(r);
      if (py > y - u * .04 && py < y + h + u * .04) m = Math.min(m, cx + (dx - aer) * u + a * Math.cos(r) - b * Math.sin(r));
    }
    return Math.min(m, cx + u * .5);
  };
  /* C = înălțimea majusculei. Rândurile se socotesc pe linia literelor (la .85 din cutia rândului), nu pe codițe și căciuli, care diferă de la o limbă la alta. */
  const C = masoara('H').sus, T = Object.values(TEXTE), latime = (k, gros) => Math.max(...T.map(x => masoara(x[k], gros).lat)), RAND = 1.04, GOL = .48;
  const lung = Math.max(latime('sDespre1'), BILAEM + .2 + (DATE.email ? masoara(cine + unde).lat + .3 : latime('sEmailGol')), BILAEM + .2 + (DATE.telefon ? masoara(DATE.telefon).lat : latime('sTelefonGol')));
  const l2 = latime('sDespre2'), l3 = latime('sDespre3'); let mic = 2.6 * U, mareA = 11 * U;
  for (let k = 0; k < 6; k++) { const b1 = y0 + C * mic, v2 = b1 + GOL * mareA, v3 = v2 + RAND * mareA; mareA = Math.min(11 * U, loc(v2, C * mareA) / l2, loc(v3, C * mareA) / l3); mic = Math.min(2.6 * U, mareA / 2, loc(y0, C * mic) / lung); }
  const v = { s1: mic, s2: mareA, m1: -(.85 - C) * mic, m2: GOL * mareA - (.85 - C) * mareA - .15 * mic, m3: (RAND - 1) * mareA, ma: .78 * mareA };
  for (const k in v) f.style.setProperty('--' + k, v[k].toFixed(2) + 'px');
  /* Marginea optică: fiecare rând începe unde începe desenul primei litere, nu cutia ei. */
  LIMBI.forEach(l => RANDURI.forEach((k, i) => f.style.setProperty(`--l${i + 1}-${l}`, masoara(TEXTE[l][k]).stanga.toFixed(3) + 'em')));
}
const scrise = LIMBI.flatMap(l => Object.keys(TEXTE[l]).filter(k => k[0] === 's').map(k => TEXTE[l][k])).join('') + DATE.email + DATE.telefon + (cine && mare(cine));
potriveste(); addEventListener('resize', potriveste); Promise.all(['500', '600'].map(g => document.fonts.load(g + ' 40px Tektur', scrise))).then(potriveste, () => {});

/* Contorul de vizite, ca pe site-urile de demult. Numărul adevărat vine de la un server care încă nu există:
   ADRESA_CONTOR primește un POST gol, adaugă un om și răspunde { "n": 201 }. Un vizitator se numără o dată; numărul lui rămâne în browser.
   Fără adresă, pe calculatorul nostru se vede un număr de probă. Pe un domeniu public nu se inventează nimic: rămâne doar mulțumirea. */
const ADRESA_CONTOR = '', PROBA = 200, local = /^(localhost|127\.0\.0\.1|\[::1\]|.*\.localhost)$/.test(location.hostname);
async function alCatelea() {
  if (!ADRESA_CONTOR) return local ? { n: PROBA, abia: true } : null; const stiut = +memorie.ia('prodius-om'); if (stiut > 0) return { n: stiut, abia: false };
  try { const r = await fetch(ADRESA_CONTOR, { method: 'POST', headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) }), n = r.ok && (await r.json()).n; if (!Number.isInteger(n) || n < 1) return null; memorie.pune('prodius-om', n); return { n, abia: true }; } catch { return null; }
}
/* Rolele: fiecare are cifrele una sub alta. Când ajungi la el, contorul te numără și pe tine: trece de la omul dinainte la tine. */
async function contorul() {
  const o = await alCatelea(); if (!o) return; const cifre = f.querySelector('.ct-cifre'), cat = f.querySelector('.ct-cat'), k = o.n === 1 ? 'kPrimul' : 'kCat'; for (const l in TEXTE) TEXTE[l].kCat = TEXTE[l].kCat.replace('{n}', o.n);
  const scris = n => String(n).padStart(6, '0'), a = scris(o.abia && !redus ? o.n - 1 : o.n).padStart(scris(o.n).length, '0'), b = scris(o.n);
  cifre.innerHTML = [...b].map((c, i) => `<i><b>${a[i] === c ? c : `${a[i]}<br>${c}`}</b></i>`).join(''); cat.innerHTML = `<span data-t="${k}"></span>`; cat.firstChild.textContent = text(k); cifre.hidden = cat.hidden = false;
  if (a === b) return; let peEcran = false; const numara = () => { if (peEcran && f.dataset.tr !== 'acoperit') { ob.disconnect(); f.removeEventListener('trecere', numara); setTimeout(() => cifre.classList.add('ct-numarat'), 500); } }, ob = new IntersectionObserver(([e]) => { peEcran = e.intersectionRatio > .89; numara(); }, { threshold: [0, .9] }); ob.observe(cifre); f.addEventListener('trecere', numara); // nu cât e încă sub plăci (trecere.js)
}
contorul();
