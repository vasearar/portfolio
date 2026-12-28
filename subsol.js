/* Subsolul: în stânga cine e Prodius și unde îl găsești, în dreapta jucăria cu care joci X și 0 (jucarie.js, bilet.js), jos contorul de vizite și linkurile. */
import { TEXTE, DATE } from './texte.js';
import { memorie, text } from './limbi.js';
import { jucarie } from './jucarie.js';
const redus = matchMedia('(prefers-reduced-motion: reduce)').matches, t = k => `<span data-t="${k}">${TEXTE.ro[k]}</span>`;
const adresa = { email: v => 'mailto:' + v, telefon: v => 'tel:' + v.replace(/[^\d+]/g, '') }, GOL = { email: 'sEmailGol', telefon: 'sTelefonGol' };
const data = k => DATE[k] ? `<a class="leg" href="${adresa[k](DATE[k])}"><b style="--n:${DATE[k].length}">${DATE[k]}</b></a>` : `<span class="sb-gol">${t(GOL[k])}</span>`; // fără date încă: text de umplutură, fără link
const SUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 12l6-6 6 6"/></svg>';

const f = document.createElement('footer'); f.className = 'subsol'; f.innerHTML = `
  <div class="sb-cine"><p class="sb-nume" translate="no"><a class="leg leg-nume" href="#sus" data-sus><b>Prodius</b></a></p><p class="sb-despre">${t('sDespre')}</p>
    <h2>${t('sTitlu')}</h2><dl><div><dt>${t('sEmail')}</dt><dd>${data('email')}</dd></div><div><dt>${t('sTelefon')}</dt><dd>${data('telefon')}</dd></div></dl></div>
  <section class="jc" data-eticheta="jTitlu" aria-label="${TEXTE.ro.jTitlu}"></section>
  <div class="ct"><p class="ct-cifre" aria-hidden="true" hidden></p><p class="ct-vorba">${t('kPa')}<span class="ct-cat" hidden></span></p></div>
  <div class="sb-jos"><span class="sb-spre">${['clienti', 'atelier', 'joaca'].map(k => `<a class="leg" href="#${k}" data-duce>${t(k)}</a>`).join('')}</span><span class="sb-an">${new Date().getFullYear()}</span><a class="leg sb-sus" href="#sus" data-sus>${t('sSus')}${SUS}</a></div>`;
document.querySelector('#sub').append(f); jucarie(f.querySelector('.jc'));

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
  if (a !== b) new IntersectionObserver(([e], ob) => { if (e.isIntersecting) { ob.disconnect(); setTimeout(() => cifre.classList.add('ct-numarat'), 500); } }, { threshold: 1 }).observe(cifre);
}
contorul();
