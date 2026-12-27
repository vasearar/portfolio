/* Schimbarea limbii: fiecare text se rulează, cel vechi iese pe sus, cel nou vine de jos, iar locul lui crește sau scade odată cu el.
   Valul merge de la stânga la dreapta. Motoul se șterge până la contur și se desenează din nou, ca la intro. */
import { TEXTE } from './texte.js';
export const memorie = { ia: k => { try { return localStorage.getItem(k); } catch { return null; } }, pune: (k, v) => { try { localStorage.setItem(k, v); } catch { /* fereastră privată */ } } };
const $$ = s => [...document.querySelectorAll(s)], redus = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const acum = { l: 'ro' }; export const text = k => TEXTE[acum.l][k];
const PLEACA = 'cubic-bezier(.5,0,.7,.4)', VINE = 'cubic-bezier(.2,.85,.25,1)';
let inLucru = [], rand = 0;

/* Rulează un text în altul. Merge și pentru rândurile din vizor, nu doar la limbă. */
export function rulou(e, nou, dupa = 0) {
  e.__gata?.(); const vechi = e.textContent; if (vechi === nou) return Promise.resolve();
  if (redus || !e.offsetParent) { e.textContent = nou; return Promise.resolve(); }
  const w0 = e.offsetWidth, h0 = e.offsetHeight; e.textContent = nou; const w1 = e.offsetWidth, h1 = e.offsetHeight, bloc = getComputedStyle(e).display === 'block';
  const a = document.createElement('span'), b = document.createElement('span'); a.textContent = vechi; a.className = 'iese'; a.setAttribute('aria-hidden', 'true'); a.style.width = w0 + 'px'; b.textContent = nou; b.className = 'intra'; if (bloc) b.style.width = w1 + 'px'; e.replaceChildren(b, a); e.classList.add('rulou');
  const o = { duration: 460, delay: dupa, easing: VINE, fill: 'both' }, urca = Math.max(h0, h1);
  const an = [e.animate(bloc ? [{ height: h0 + 'px' }, { height: h1 + 'px' }] : [{ width: w0 + 'px' }, { width: w1 + 'px' }], o), a.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${-urca * .9}px)`, opacity: 0 }], { ...o, duration: 300, easing: PLEACA }), b.animate([{ transform: `translateY(${urca}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { ...o, delay: dupa + 110 })];
  return new Promise(da => { e.__gata = () => { e.__gata = null; an.forEach(x => x.cancel()); e.classList.remove('rulou'); e.textContent = nou; da(); }; Promise.all(an.map(x => x.finished)).then(() => e.__gata?.(), () => {}); });
}
export const anima = (ms, fn) => { let viu = true; const p = new Promise(da => { const t0 = performance.now(); const pas = t => { if (!viu) return da(); const k = Math.min(1, Math.max(0, (t - t0) / ms)); fn(k); k < 1 ? requestAnimationFrame(pas) : da(); }; requestAnimationFrame(pas); }); return { p, stai: () => { viu = false; fn(1); } }; };

/* moto(p, plin): cât din contur e desenat și cât e umplut; potriveste(): mărimea motoului pentru limba nouă. Le dă pagina. */
export async function limba(l, { moto, potriveste, animat = true } = {}) {
  if (!TEXTE[l]) l = 'ro'; const eu = ++rand; memorie.pune('prodius-limba', l);
  for (const b of $$('[data-limba]')) b.setAttribute('aria-pressed', b.dataset.limba === l);
  const T = TEXTE[l]; await Promise.race([Promise.all(['500', '600'].map(g => document.fonts.load(`${g} 40px Tektur`, Object.values(T).join('')))).catch(() => {}), new Promise(da => setTimeout(da, 1200))]); // literele noi trebuie să fie aici înainte să le măsurăm
  if (eu !== rand) return; for (const x of inLucru) x.stai(); inLucru = [];
  acum.l = l; document.documentElement.lang = l; document.title = T.titlu;
  const W = innerWidth, tot = $$('[data-t]'); for (const e of $$('[data-eticheta]')) e.setAttribute('aria-label', T[e.dataset.eticheta]);
  const litere = $$('[data-h]'), pune = () => { for (const e of litere) e.textContent = T[e.dataset.h]; potriveste(); };
  if (!animat || redus) { for (const e of tot) { e.__gata?.(); e.textContent = T[e.dataset.t]; } pune(); return; }
  for (const e of tot) rulou(e, T[e.dataset.t], Math.max(0, Math.min(1, e.getBoundingClientRect().left / W)) * 220);
  if (litere.every(e => e.textContent === T[e.dataset.h])) return;
  const sterge = anima(260, k => moto(1 - k * k, 1 - Math.min(1, k * 1.8))); inLucru = [sterge]; await sterge.p; if (eu !== rand) return;
  pune(); const scrie = anima(720, k => { const x = Math.min(1, k / .72), q = 1 - (1 - x) ** 2; moto(q, Math.max(0, (k - .6) / .4)); }); inLucru = [scrie]; await scrie.p; if (eu === rand) inLucru = [];
}
