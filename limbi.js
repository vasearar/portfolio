/* Schimbarea limbii. Textele se schimbă toate într-o singură trecere, de la stânga la dreapta; cum arată ea e în schimb.js. */
import { TEXTE } from './texte.js';
import { schimba, linistit, rulou } from './schimb.js';
import { muta } from './adresa.js';
export { rulou };
export const memorie = { ia: k => { try { return localStorage.getItem(k); } catch { return null; } }, pune: (k, v) => { try { localStorage.setItem(k, v); } catch { /* fereastră privată */ } } };
const $$ = s => [...document.querySelectorAll(s)];
export const acum = { l: TEXTE[document.documentElement.lang] ? document.documentElement.lang : 'ro' }; export const text = k => TEXTE[acum.l][k];
let rand = 0;

export const anima = (ms, fn) => { let viu = true; const p = new Promise(da => { const t0 = performance.now(); const pas = t => { if (!viu) return da(); const k = Math.min(1, Math.max(0, (t - t0) / ms)); fn(k); k < 1 ? requestAnimationFrame(pas) : da(); }; requestAnimationFrame(pas); }); return { p, stai: () => { viu = false; fn(1); } }; };

/* Locul fiecărui cuvânt din meniu, de pe buton și de pe aparat e cât cel mai lung din cele trei limbi, ca în câmpurile de text din Flash: la schimbare se mută literele, nu vecinii. */
const panza = document.createElement('canvas').getContext('2d'), lat = (gros, t) => { panza.font = `${gros} 100px Tektur`; return panza.measureText(t).width / 100; };
function rezerva() { for (const [q, gros] of [['nav a', 500], ['.buton>[data-t]', 600], ['.gravat>[data-t]', 600]]) for (const e of $$(q)) { const k = (e.dataset.t ? e : e.querySelector('[data-t]'))?.dataset.t; if (k) e.style.setProperty('--loc', (Math.max(...Object.values(TEXTE).map(T => lat(gros, T[k]))) - lat(gros, text(k))).toFixed(4) + 'em'); } }
/* Linia de sub aparatul ales are lungimea cuvântului: se întinde din mijloc, când ajunge trecerea la ea. */
function linia() { return $$('nav a[data-aici]').filter(a => getComputedStyle(a, '::after').transform === 'none').map(a => ({ a, w: a.offsetWidth })); }
const intinde = v => v.filter(({ a, w }) => a.offsetWidth !== w).map(({ a, w }) => { const n = a.offsetWidth - 30, k = (w - 30) / n; return val => a.animate([{ transform: `translateX(${n * (1 - k) / 2}px) scaleX(${k})` }, { transform: 'none' }], { pseudoElement: '::after', duration: 340, delay: val.la(a.getBoundingClientRect().left + n / 2), easing: 'cubic-bezier(.5,0,.2,1)', fill: 'backwards' }); });

/* Literele se cer o singură dată; dacă n-au venit, se cer din nou la următoarea schimbare. */
let litere = null; const cereLitere = () => litere ??= Promise.all(['500', '600'].map(g => document.fonts.load(`${g} 40px Tektur`, Object.values(TEXTE).flatMap(x => Object.values(x)).join('')))).then(rezerva, () => { litere = null; });
export async function limba(l, { animat = true, aleasa = true } = {}) { // aleasa: din meniu, deci se ține minte; o limbă venită din adresă, nu
  if (!TEXTE[l]) l = 'ro'; const eu = ++rand; if (aleasa) memorie.pune('prodius-limba', l); for (const b of $$('[data-limba]')) b.setAttribute('aria-pressed', b.dataset.limba === l);
  await Promise.race([cereLitere(), new Promise(da => setTimeout(da, 1200))]); // literele trebuie să fie aici înainte să le măsurăm
  await linistit(); if (eu !== rand) return; // o trecere începută se duce întâi până la capăt
  const T = TEXTE[l], linii = linia(); acum.l = l; // întâi se citește toată pagina, apoi se scrie toată: așa browserul o așază o singură dată
  return schimba([...$$('[data-t]').map(e => [e, T[e.dataset.t]]), ...$$('[data-h]').map(e => [e, T[e.dataset.h]])], { animat, toata: true, intre: () => {
    document.documentElement.lang = l; muta({ l }); for (const e of $$('[data-eticheta]')) e.setAttribute('aria-label', T[e.dataset.eticheta]);
    rezerva(); for (const c of $$('.aparat input')) c.setAttribute('aria-valuetext', c.closest('.aparat').querySelector('.mare').textContent); return intinde(linii); } });
}
