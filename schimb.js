/* Cum trece un text în altul. O singură trecere, de la stânga la dreapta, peste toată pagina: în fața ei e textul vechi la locul lui, în urma ei cel nou la locul nou.
   Nimic nu alunecă: pagina se așază o dată, iar textul vechi rămâne desenat unde era până ajunge trecerea la el.
   1. Prisme (implicit): textul e tăiat în lamele, ca pe panourile cu trei fețe, iar fiecare lamelă se întoarce pe fața următoare. Din tranziția „Blinds” și din „Cascade” de la SWiSH.
   2. Sticlă (?schimb=2): o vergea de sticlă trece peste pagină și mărește literele de sub ea. Din măștile animate cu un text sub lupă.
   3. Ecou (?schimb=3): textul se desface în mai multe foi rărite, iar foile celui nou se strâng la loc. Din „onion skin” și din efectul Blur din Flash MX 2004. */
const redus = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const EFECT = clamp(Math.round(+new URLSearchParams(location.search).get('schimb')) || 1, 1, 3), inMers = new Set();
const cutie = (clasa, stil, ...copii) => { const d = document.createElement('div'); d.className = clasa; for (const k in stil) d.style[k] = typeof stil[k] === 'number' ? stil[k].toFixed(3) + 'px' : stil[k]; d.append(...copii); return d; };
const peEcran = r => r.bottom > -40 && r.top < innerHeight + 40; // formularul și subsolul au și ele texte: cele de sub ecran se schimbă pe loc
const seVede = e => e.isConnected && peEcran(e.getBoundingClientRect()) && (e.checkVisibility ? e.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true, visibilityProperty: true, opacityProperty: true }) : !!e.offsetParent);

/* Unde e textul acum. lat, inalt: mărimea lui; k: cât îl micșorează aparatul în care stă; dx, dy: cât era textul vechi mai încolo decât cel nou. */
function loc(e) { const r = e.getBoundingClientRect(), s = getComputedStyle(e), lat = parseFloat(s.width) || r.width, inalt = parseFloat(s.height) || r.height; return { x: r.left, y: r.top, dr: r.right, sx: e.offsetLeft, sy: e.offsetTop, dx: 0, dy: 0, lat, inalt, k: r.width / lat || 1, litera: parseFloat(s.fontSize) }; }
const foaie = (text, L, x, y, clasa = '') => cutie('foaie ' + clasa, { left: x, top: y, width: L.lat + .6, fontSize: L.litera }, text);

/* 1. Prisme. Lamelele stau pe pixeli întregi, pe o rețea comună pentru toată pagina, ca un singur perete; de aceea trecerea e una. Fiecare e o prismă de sticlă: fața veche pleacă, cea nouă vine lipită de ea. */
const FETE = { vechi: [0, -120], nou: [120, 0] }, MERS = 'cubic-bezier(.4,0,.2,1)', latimea = v => { const dpr = devicePixelRatio || 1; return Math.max(1, Math.round(v * dpr)) / dpr; };
const roata = (p, u) => `perspective(${(p * 5).toFixed(1)}px) translateZ(${(-p * .2887).toFixed(2)}px) rotateY(${u}deg) translateZ(${(p * .2887).toFixed(2)}px)`;
function prisme({ e, vechi, nou, A, B, val, pune }) {
  const pas = e.closest('.aparat:not([data-loc=mijloc])') ? Math.max(A.lat, B.lat) * B.k / 2 : val.pas, p = pas / B.k, sus = Math.max(.16 * B.litera, 14);
  for (const [fata, text, L] of [['vechi', vechi, A], ['nou', nou, B]]) for (let i = Math.floor((L.x - 8) / pas); i * pas < L.dr + 8; i++) {
    const st = (i * pas - B.x) / B.k, vf = B.k > .98 ? Math.floor(B.y + L.dy - sus) - B.y : L.dy - sus, d = cutie('lamela', { left: st, top: vf, width: p, height: L.inalt + 2 * sus }, foaie(text, L, L.dx - st, L.dy - vf)), [a, b] = FETE[fata];
    pune(d); val.push(d.animate([{ transform: roata(p, a), opacity: fata === 'nou' ? .3 : 1 }, { transform: roata(p, b), opacity: fata === 'nou' ? 1 : .3 }], { duration: val.d, delay: val.la((i + .5) * pas), easing: MERS, fill: 'both' })); }
}

/* 2. Sticlă. Trei ferestre mișcate de același ceas: în urmă textul nou, în față cel vechi, iar în vergea amândouă, mărite. Se mișcă doar „transform”, deci pagina nu se desenează din nou. */
function sticla({ vechi, nou, A, B, val, pune }) {
  const x = u => (u - B.x) / B.k, g = val.grosime / B.k, dela = x(val.x0), pana = x(val.x1), lung = pana - dela + 2 * g, sus = Math.max(.3 * B.litera, 14), inalt = Math.max(A.inalt, B.inalt) + 2 * sus, y0 = Math.min(0, A.dy) - sus, o = { duration: val.d, easing: val.mers, fill: 'both' };
  const text = eNou => { const L = eNou ? B : A; return foaie(eNou ? nou : vechi, L, L.dx, L.dy - y0); };
  const fereastra = (dx, lat, eNou, m = 1) => { const plan = cutie('plan', { height: inalt }, text(eNou)), f = cutie('fereastra', { top: y0, width: lat, height: inalt }, plan), c = lat / 2;
    const af = q => `translateX(${(q + dx).toFixed(3)}px)`, pl = q => m === 1 ? `translateX(${(-q - dx).toFixed(3)}px)` : `translateX(${(c - (q + dx + c) * m).toFixed(3)}px) scale(${m},${1 + (m - 1) * .22})`;
    pune(f); val.push(f.animate([{ transform: af(dela) }, { transform: af(pana) }], o), plan.animate([{ transform: pl(dela) }, { transform: pl(pana) }], o)); };
  fereastra(-g / 2 - lung, lung, true); fereastra(g / 2, lung, false); for (let i = 0; i < 4; i++) fereastra(-g / 2 + i * g / 4, g / 4, i < 2, [1.15, 1.55, 1.55, 1.15][i]);
}

/* 3. Ecou. Textul vechi se topește în patru foi care pleacă spre dreapta, cele ale textului nou vin din stânga, se suprapun și se umplu. Literele mari pleacă în contur, cele mici pline, ca să se vadă. */
function ecou({ vechi, nou, A, B, val, pune }) {
  const la = val.la(B.x), clasa = B.litera * B.k > 40 ? 'contur' : '', pas = clamp(B.litera * .11, 3, 16), face = (d, cadre, duration, delay, easing) => { pune(d); val.push(d.animate(cadre, { duration, delay: la + delay, easing, fill: 'both' })); };
  for (let i = 4; i; i--) { const dep = pas * (i + .3 * i * i), slab = .8 - i * .15;
    face(foaie(vechi, A, A.dx, A.dy, clasa), [{ transform: 'none', opacity: 0 }, { opacity: slab, offset: .25 }, { transform: `translateX(${dep}px)`, opacity: 0 }], 400, (4 - i) * 18, 'cubic-bezier(.3,0,.7,1)');
    face(foaie(nou, B, 0, 0, clasa), [{ transform: `translateX(${-dep}px)`, opacity: 0 }, { opacity: slab, offset: .3 }, { transform: 'none', opacity: slab, offset: .84 }, { transform: 'none', opacity: 0 }], 540, 160, 'cubic-bezier(.2,.5,.3,1)'); }
  face(foaie(vechi, A, A.dx, A.dy), [{ opacity: 1 }, { opacity: 0 }], 180, 0, 'linear'); face(foaie(nou, B, 0, 0), [{ opacity: 0 }, { opacity: 1 }], 200, 380, 'ease-out');
}

/* Trecerea însăși, pe toată înălțimea: peretele de prisme care se întoarce sau vergeaua de sticlă. Se vede doar cât trece, mai tare la margini decât peste ea. */
function trecerea(val) {
  const s = document.querySelector('.scena'); if (!s || EFECT === 3) return; const t = cutie('trecere', {}); t.setAttribute('aria-hidden', 'true'); s.append(t); val.trecere = t;
  if (EFECT === 1) for (let i = 0; i * val.pas < innerWidth; i++) { const d = cutie('perete', { left: i * val.pas, width: val.pas }); t.append(d); val.push(d.animate([{ transform: roata(val.pas, 60), opacity: 0 }, { opacity: 1, offset: .45 }, { transform: roata(val.pas, -60), opacity: 0 }], { duration: val.d, delay: val.la((i + .5) * val.pas), easing: 'linear', fill: 'both' })); }
  else { const g = val.grosime, d = cutie('vergea', { width: g }); t.append(d); val.push(d.animate([{ transform: `translateX(${val.x0 - g / 2}px)` }, { transform: `translateX(${val.x1 - g / 2}px)` }], { duration: val.d, easing: val.mers, fill: 'both' })); }
}

/* perechi: [element, textul nou]. intre(): ce mai trebuie așezat după ce s-au schimbat textele. toata: o trecere peste ecranul întreg; altfel doar cât ține rândul. */
export function schimba(perechi, { intre, animat = true, toata = false } = {}) {
  const l = []; for (const [e, nou] of perechi) { e.__trecere?.gata(e); if (e.textContent === nou) continue; const f = { e, nou, vechi: e.textContent, vazut: animat && seVede(e) }; if (f.vazut) f.A = loc(e); l.push(f); }
  for (const { e, nou } of l) e.textContent = nou; const alteLocuri = intre?.() || []; const v = l.filter(f => f.vazut); if (!v.length) return Promise.resolve();
  if (redus) return Promise.all(v.map(f => f.e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 }).finished)).catch(() => {});
  for (const f of v) { const { A, e } = f, B = f.B = loc(e), intors = e.closest('.aparat'); A.dx = intors ? A.sx - B.sx : A.x - B.x; A.dy = intors ? A.sy - B.sy : A.y - B.y; }
  const x0 = toata ? 0 : Math.min(...v.map(f => Math.min(f.A.x, f.B.x))), x1 = toata ? innerWidth : Math.max(...v.map(f => Math.max(f.A.dr, f.B.dr)));
  const val = []; val.pas = latimea(toata ? clamp(innerWidth * .026, 20, 64) : clamp((x1 - x0) / 5, 10, 30)); val.intindere = toata ? 440 : 170; val.d = 340; val.la = x => clamp((x - x0) / (x1 - x0)) * val.intindere;
  if (EFECT === 2) { val.grosime = toata ? clamp(innerWidth * .15, 110, 260) : clamp((x1 - x0) * .4, 24, 90); val.x0 = x0 - val.grosime * .6; val.x1 = x1 + val.grosime * .6; val.d = toata ? 880 : 460; val.mers = 'cubic-bezier(.4,.1,.45,1)'; }
  if (EFECT === 3) val.intindere = toata ? 200 : 0;
  for (const f of v) { const viu = cutie('viu', {}, f.nou), foi = cutie('foi', {}); foi.setAttribute('aria-hidden', 'true'); f.e.replaceChildren(viu, foi); f.e.classList.add('schimb'); [prisme, sticla, ecou][EFECT - 1]({ ...f, val, pune: d => foi.append(d) }); }
  if (toata) trecerea(val); for (const m of alteLocuri) val.push(m(val));
  const curata = e => { if (e.__trecere !== t) return; e.__trecere = null; const f = v.find(f => f.e === e); e.textContent = f.nou; e.classList.remove('schimb'); if (!e.className) e.removeAttribute('class'); };
  const t = { gata: curata, iute: () => { for (const a of val) a.updatePlaybackRate(3); }, stai: () => { for (const f of v) curata(f.e); for (const a of val) a.cancel(); val.trecere?.remove(); inMers.delete(t); } };
  for (const f of v) f.e.__trecere = t; inMers.add(t);
  t.sfarsit = Promise.all(val.map(a => a.finished)).then(t.stai, () => {}); return t.sfarsit;
}

/* Apăsări repezi: trecerea începută se duce până la capăt, dar repede, apoi pornește doar ultima cerută. */
export const linistit = async () => { while (inMers.size) { for (const t of inMers) t.iute(); await Promise.all([...inMers].map(t => t.sfarsit)); } };
/* Un singur rând, în vizor: numele lucrării, numărul, afișajul. */
export async function rulou(e, nou) { e.__urmeaza = nou; if (e.__asteapta) return; if (e.__trecere) { e.__asteapta = true; e.__trecere.iute(); await e.__trecere.sfarsit; e.__asteapta = false; } schimba([[e, e.__urmeaza]]); }
addEventListener('resize', () => { for (const t of [...inMers]) t.stai(); });
