/* Cum trece un text în altul. O singură trecere, de la stânga la dreapta, peste toată pagina: în fața ei e textul vechi la locul lui, în urma ei cel nou la locul nou.
   Nimic nu alunecă: pagina se așază o dată, iar textul vechi rămâne desenat unde era până ajunge trecerea la el.
   Textul e tăiat în lamele, ca pe panourile cu trei fețe, iar fiecare lamelă se întoarce pe fața următoare. Din tranziția „Blinds” și din „Cascade” de la SWiSH. */
const redus = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const inMers = new Set();
const cutie = (clasa, stil, ...copii) => { const d = document.createElement('div'); d.className = clasa; for (const k in stil) d.style[k] = typeof stil[k] === 'number' ? stil[k].toFixed(3) + 'px' : stil[k]; d.append(...copii); return d; };
const peEcran = r => r.bottom > -40 && r.top < innerHeight + 40; // formularul și subsolul au și ele texte: cele de sub ecran se schimbă pe loc
const seVede = e => e.isConnected && !e.closest('[data-inchis]') && peEcran(e.getBoundingClientRect()) && (e.checkVisibility ? e.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true, visibilityProperty: true, opacityProperty: true }) : !!e.offsetParent);

/* Unde e textul acum. lat, inalt: mărimea lui; k: cât îl micșorează aparatul în care stă; dx, dy: cât era textul vechi mai încolo decât cel nou. */
function loc(e) { const r = e.getBoundingClientRect(), s = getComputedStyle(e), lat = parseFloat(s.width) || r.width, inalt = parseFloat(s.height) || r.height; return { x: r.left, y: r.top, dr: r.right, sx: e.offsetLeft, sy: e.offsetTop, dx: 0, dy: 0, lat, inalt, k: r.width / lat || 1, litera: parseFloat(s.fontSize) }; }
const foaie = (text, L, x, y) => cutie('foaie', { left: x, top: y, width: L.lat + .6, fontSize: L.litera }, text);

/* Prismele. Lamelele stau pe pixeli întregi, pe o rețea comună pentru toată pagina, ca un singur perete; de aceea trecerea e una. Fiecare e o prismă de sticlă: fața veche pleacă, cea nouă vine lipită de ea. */
const MERS = 'cubic-bezier(.4,0,.2,1)', latimea = v => { const dpr = devicePixelRatio || 1; return Math.max(1, Math.round(v * dpr)) / dpr; };
/* Cât se vede o față: până ajunge în dungă (86,87°, cum o vede perspectiva de mai jos). Dosul se ascunde din opacitate, nu cu „backface-visibility”:
   pe acela browserul îl desenează abia când se întoarce spre noi, iar cât n-are desenul gata aruncă tot cadrul. */
const DUNGA = 86.8705 / 120;
const roata = (p, u) => `perspective(${(p * 5).toFixed(1)}px) translateZ(${(-p * .2887).toFixed(2)}px) rotateY(${u}deg) translateZ(${(p * .2887).toFixed(2)}px)`;
/* Un efect citit o singură dată, apoi copiat pentru fiecare lamelă: sunt aproape 200, iar cititul cadrelor costa mai mult decât lamelele. */
const tipare = new Map(), pornesc = (d, cheie, cadre, timp, delay) => { let q = tipare.get(cheie); if (!q) tipare.set(cheie, q = new KeyframeEffect(null, cadre(), { ...timp, fill: 'both' })); const f = new KeyframeEffect(q); f.target = d; f.updateTiming({ delay }); const a = new Animation(f); a.play(); return a; };
const SLAB = 1 - .7 * DUNGA, FATA = { vechi: p => [{ transform: roata(p, 0), opacity: 1 }, { offset: DUNGA, opacity: SLAB }, { offset: DUNGA, opacity: 0 }, { transform: roata(p, -120), opacity: 0 }], nou: p => [{ transform: roata(p, 120), opacity: 0 }, { offset: 1 - DUNGA, opacity: 0 }, { offset: 1 - DUNGA, opacity: SLAB }, { transform: roata(p, 0), opacity: 1 }] };
function prisme({ e, vechi, nou, A, B, val, pune }) {
  const pas = e.closest('.aparat:not([data-loc=mijloc])') ? Math.max(A.lat, B.lat) * B.k / 2 : val.pas, p = pas / B.k, sus = Math.max(.16 * B.litera, 14);
  for (const [fata, text, L] of [['vechi', vechi, A], ['nou', nou, B]]) for (let i = Math.floor((L.x - 8) / pas); i * pas < L.dr + 8; i++) {
    const st = (i * pas - B.x) / B.k, vf = B.k > .98 ? Math.floor(B.y + L.dy - sus) - B.y : L.dy - sus, d = cutie('lamela', { left: st, top: vf, width: p, height: L.inalt + 2 * sus }, foaie(text, L, L.dx - st, L.dy - vf));
    pune(d); val.push(pornesc(d, fata + p, () => FATA[fata](p), { duration: val.d, easing: MERS }, val.la((i + .5) * pas))); }
}

/* Trecerea însăși, pe toată înălțimea: peretele de prisme care se întoarce. Se vede doar cât trece, mai tare la margini decât peste ea. */
function trecerea(val) {
  const s = document.querySelector('.scena'); if (!s) return; const t = cutie('trecere', {}); t.setAttribute('aria-hidden', 'true'); s.append(t); val.trecere = t;
  for (let i = 0; i * val.pas < innerWidth; i++) { const d = cutie('perete', { left: i * val.pas, width: val.pas }); t.append(d); val.push(pornesc(d, 'perete' + val.pas, () => [{ transform: roata(val.pas, 60), opacity: 0 }, { opacity: 1, offset: .45 }, { transform: roata(val.pas, -60), opacity: 0 }], { duration: val.d, easing: 'linear' }, val.la((i + .5) * val.pas))); }
}

/* O trecere are trei pași, ca pagina să se așeze o singură dată: se citește unde e textul vechi, se scriu textele noi, se citește unde au ajuns și se pun lamelele. */
const vechiul = (e, nou, vazut) => { const f = { e, nou, vechi: e.textContent, vazut }; if (vazut) f.A = loc(e); return f; };
function noul(f) { const { A, e } = f, B = f.B = loc(e), intors = e.closest('.aparat'); A.dx = intors ? A.sx - B.sx : A.x - B.x; A.dy = intors ? A.sy - B.sy : A.y - B.y; }
function incepe(v, toata, alteLocuri) {
  const x0 = toata ? 0 : Math.min(...v.map(f => Math.min(f.A.x, f.B.x))), x1 = toata ? innerWidth : Math.max(...v.map(f => Math.max(f.A.dr, f.B.dr)));
  const val = []; val.pas = latimea(toata ? clamp(innerWidth * .026, 20, 64) : clamp((x1 - x0) / 5, 10, 30)); val.intindere = toata ? 440 : 170; val.d = 340; val.la = x => clamp((x - x0) / (x1 - x0)) * val.intindere;
  for (const f of v) { const viu = cutie('viu', {}, f.nou), foi = cutie('foi', {}); foi.setAttribute('aria-hidden', 'true'); prisme({ ...f, val, pune: d => foi.append(d) }); f.e.replaceChildren(viu, foi); f.e.classList.add('schimb'); }
  if (toata) trecerea(val); for (const m of alteLocuri) val.push(m(val));
  const curata = e => { if (e.__trecere !== t) return; e.__trecere = null; const f = v.find(f => f.e === e); e.textContent = f.nou; e.classList.remove('schimb'); if (!e.className) e.removeAttribute('class'); };
  const t = { gata: curata, iute: () => { for (const a of val) a.updatePlaybackRate(3); }, stai: () => { for (const f of v) curata(f.e); for (const a of val) a.cancel(); val.trecere?.remove(); inMers.delete(t); } };
  for (const f of v) f.e.__trecere = t; inMers.add(t);
  t.sfarsit = Promise.all(val.map(a => a.finished)).then(t.stai, () => {}); return t.sfarsit;
}
const stins = v => Promise.all(v.map(f => f.e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 }).finished)).catch(() => {}); // mișcare redusă

/* perechi: [element, textul nou]. intre(): ce mai trebuie scris și așezat după ce s-au schimbat textele. toata: o trecere peste ecranul întreg; altfel doar cât ține rândul. */
export function schimba(perechi, { intre, animat = true, toata = false } = {}) {
  const l = []; for (const [e, nou] of perechi) { e.__trecere?.gata(e); if (e.textContent !== nou) l.push(vechiul(e, nou, animat && seVede(e))); }
  for (const { e, nou } of l) e.textContent = nou; const alteLocuri = intre?.() || [], v = l.filter(f => f.vazut); if (!v.length) return Promise.resolve();
  if (redus) return stins(v); for (const f of v) noul(f); return incepe(v, toata, alteLocuri);
}

/* Apăsări repezi: trecerea începută se duce până la capăt, dar repede, apoi pornește doar ultima cerută. */
export const linistit = async () => { while (inMers.size) { for (const t of inMers) t.iute(); await Promise.all([...inMers].map(t => t.sfarsit)); } };
/* Un singur rând, în vizor: numele lucrării, numărul, afișajul. Rândurile cerute în aceeași clipă pornesc împreună, dar fiecare cu trecerea lui. */
const coada = new Map();
export async function rulou(e, nou) {
  e.__urmeaza = nou; if (e.__asteapta || coada.has(e)) return; if (e.__trecere) { e.__asteapta = true; e.__trecere.iute(); await e.__trecere.sfarsit; e.__asteapta = false; }
  if (!coada.size) queueMicrotask(() => { const l = [...coada.values()]; coada.clear(); for (const f of l) f.nou = f.e.__urmeaza; const v = l.filter(f => !f.e.__trecere && f.e.textContent !== f.nou); for (const f of v) f.e.textContent = f.nou; const w = v.filter(f => f.vazut); if (redus) return stins(w); for (const f of w) noul(f); for (const f of w) incepe([f], false, []); });
  coada.set(e, vechiul(e, nou, seVede(e)));
}
addEventListener('resize', () => { for (const t of [...inMers]) t.stai(); });
