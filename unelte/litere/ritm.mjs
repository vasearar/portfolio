/* Kerningul: pleacă de la perechile fontului, măsoară cât împinge fiecare literă în vecina ei și corectează doar ce sare din ritm. */
import * as C from './citit.mjs';

/* Marginile unei litere, pe felii de 5 unități, de la -250 la 1000 */
const Y0 = -250, PAS = 5, NF = 250;
function segmente(q) { const s = []; for (const c of q.c) { const n = c.length, P = []; for (let i = 0; i < n; i++) { const a = c[i], b = c[(i + 1) % n]; P.push(a); if (!a[2] && !b[2]) P.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1]); }
  const st = P.findIndex(p => p[2]), R = [...P.slice(st), ...P.slice(0, st + 1)]; let u = R[0]; for (let i = 1; i < R.length; i++) { const p = R[i]; if (p[2]) { s.push([u[0], u[1], p[0], p[1]]); u = p; continue; } const z = R[++i]; let v = u; for (let k = 1; k <= 8; k++) { const t = k / 8, e = [0, 1].map(j => (1 - t) ** 2 * u[j] + 2 * t * (1 - t) * p[j] + t * t * z[j]); s.push([...v.slice(0, 2), ...e]); v = e; } u = z; } } return s; }
function profil(q) { const L = new Float64Array(NF).fill(Infinity), R = new Float64Array(NF).fill(-Infinity), S = segmente(q);
  for (let i = 0; i < NF; i++) { const a = Y0 + i * PAS, b = a + PAS; for (const [x0, y0, x1, y1] of S) { const lo = Math.min(y0, y1), hi = Math.max(y0, y1), drept = lo === hi; if (hi < a + .01 && !(drept && lo === a) || lo > b - .01 && !(drept && lo === b)) continue; const la = y => drept ? x0 : x0 + (x1 - x0) * (Math.min(Math.max(y, lo), hi) - y0) / (y1 - y0), xa = la(a), xb = drept ? x1 : la(b); L[i] = Math.min(L[i], xa, xb); R[i] = Math.max(R[i], xa, xb); } } return { L, R, adv: q.adv }; }

/* Ritmul la ochi: fiecare felie a marginii împinge cu 1/distanță^6. Perechea e bine așezată când împingerea e cât la „nn” (sau „HH”): așa ies la egalitate două bețe, două rotunduri și două brațe de т. */
function forta(a, b, k) { let s = 0; const aR = a.R, bL = b.L, w = a.adv + k;
  const felie = (x, alta) => { if (!(x < 1e6)) return; let m = 300; for (let q = 0; q * PAS < m && q < 60; q++) { const dy = q * PAS; for (let z = q ? -1 : 1; z < 2; z += 2) { const dx = x + alta(z * q); if (!(dx < m)) continue; const d = dx <= 0 ? dy || 1 : Math.sqrt(dx * dx + dy * dy); if (d < m) m = d; } } if (m < 300) { const t = m < 4 ? 4 : m, c = t * t * t; s += 1 / (c * c); } };
  for (let i = 0; i < NF; i++) { felie(w - aR[i], j => bL[i + j]); felie(bL[i], j => w - aR[i + j]); } return s * PAS / 2; }
function ideal(a, b, F, lo = -260, hi = 200) { for (let i = 0; i < 11; i++) { const m = (lo + hi) / 2; forta(a, b, m) > F ? lo = m : hi = m; } return (lo + hi) / 2; }

/* Cât din abatere se corectează: ce e prea strâns, aproape tot; ce e prea larg, doar peste un prag și doar în parte, ca titlurile să rămână cum le știm. */
const cresc = d => d <= 5 ? 0 : Math.min(d, 1.2 * (d - 5)), scad = d => d >= -12 ? 0 : .6 * (d + 12);
const DEOSEBITE = { ё: 'е', Ё: 'Е', ў: 'у', Ў: 'У' }, baza = c => { if (DEOSEBITE[c]) return DEOSEBITE[c]; if ('йЙђћ'.includes(c)) return c; const d = c.normalize('NFD'); return d.length > 1 ? d[0] : c; };
const mare = c => c !== c.toLowerCase(), JOS = '.,…', CITAT = '?”’“‘"\'', FORMA = { Т: 'T', Г: 'T', У: 'V', Р: 'P' }, litera = c => /\p{L}/u.test(c);
export function multimi(f) { const c = [...f.m.keys()].map(x => String.fromCodePoint(x)); return { lat: c.filter(x => litera(x) && x < '\u0300' && !'ªº'.includes(x)), cir: c.filter(x => x >= '\u0400' && x <= '\u04ff'), sem: [...'.,:;…!?-–—„“”«»‘’\'"()/@&№0123456789+'].filter(x => f.m.has(x.codePointAt(0))) }; }
/* Întoarce (a, b) -> [obișnuit, +îngust, +gros, +amândouă], în unități de font. Se măsoară la 400 și 700, la lățimea întreagă și la cea îngustă. */
export function ritm(f) {
  const kk = f.surse.map(C.kern);
  const k0 = (a, b, L) => { // ce avea fontul; literele cu semne iau perechile literei goale
    for (const [x, y] of [[a, b], [baza(a), baza(b)]]) for (const i of [0, 2, 1]) { const m = f.surse[i].m, p = m.get(x.codePointAt(0)), q = m.get(y.codePointAt(0)), v = p !== undefined && q !== undefined ? kk[i](p, q, L) : 0; if (v) return v; }
    if (JOS.includes(b) && FORMA[a]) return k0(FORMA[a], b, L); if (JOS.includes(a) && 'ТУ'.includes(b)) return k0(a, FORMA[b], L); // punctul și virgula stăteau în alt fișier decât chirilica: iau perechile literelor latine cu aceeași formă
    if (a === 'А' && CITAT.includes(b)) return k0('A', b, L); if (b === 'А' && CITAT.includes(a)) return k0(a, 'A', L); return 0; };
  const rez = [[0, 0], [0, .6], [-1, 0], [-1, .6]].map(L => {
    const prof = new Map(), P = c => { if (!prof.has(c)) prof.set(c, profil(C.forma(f, f.m.get(c.codePointAt(0)), L, f.gv))); return prof.get(c); }, Fn = forta(P('n'), P('n'), 0), FH = forta(P('H'), P('H'), 0), abatere = (a, b, k) => ideal(P(a), P(b), mare(a) && mare(b) ? FH : mare(a) || mare(b) ? (Fn + FH) / 2 : Fn) - k;
    const simplu = (a, b) => { const k = k0(a, b, L); if (/\d/.test(a) && /\d/.test(b)) return k; const d = abatere(a, b, k); if (d > 0) return k + cresc(d); if (litera(a) && litera(b)) return k + scad(d); return JOS.includes(b) && /[тгуТГУryvfРЬЪьъ]/.test(a) ? k + Math.max(scad(d), mare(a) ? (k ? -20 : -50) : 'гr'.includes(a) ? -50 : -40) : k; };
    const gata = new Map(), val = (a, b) => { const q = a + b; if (!gata.has(q)) { const A = baza(a), B = baza(b); let v; if (A === a && B === b) v = simplu(a, b); else { v = val(A, B); const d = abatere(a, b, v); if (d > 10) v += cresc(d); } gata.set(q, v); } return gata.get(q); }; return val; });
  return (a, b) => { const [k, g, i, m] = rez.map(r => +r(a, b)); return [k, i - k, (g - k) / .6, (m - i - g + k) / .6].map(x => +x.toFixed(1)); };
}
/* Clase: literele cu perechi aproape identice (cel mult 2 × marja între oricare două) stau împreună. „med” = valorile la 400, 700, îngust 400, îngust 700. */
export function peClase(S1, S2, k, marja = 6) {
  const M = S1.map(a => S2.map(b => { const [v, i, g, m] = k(a, b); return [v, v + .6 * g, v + i, v + i + .6 * (g + m)]; })), dist = (x, y) => Math.max(...x.map((a, j) => Math.max(...a.map((v, q) => Math.abs(v - y[j][q]) * (q > 1 ? .5 : 1)))));
  const aduna = V => { const n = V.length, D = V.map(() => new Float64Array(n)), viu = V.map((_, i) => [i]); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) D[i][j] = D[j][i] = dist(V[i], V[j]);
    for (;;) { let b = marja * 2, x = -1, y; for (let i = 0; i < n; i++) if (viu[i]) for (let j = i + 1; j < n; j++) if (viu[j] && D[i][j] < b) { b = D[i][j]; x = i; y = j; } if (x < 0) break; viu[x].push(...viu[y]); viu[y] = null; for (let j = 0; j < n; j++) D[x][j] = D[j][x] = Math.max(D[x][j], D[y][j]); } return viu.filter(Boolean).map(g => g.sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]); };
  const L = aduna(M), R = aduna(S2.map((_, j) => S1.map((_, i) => M[i][j]))); return { L, R, med: L.map(r => R.map(c => [0, 1, 2, 3].map(q => { let s = 0; for (const i of r) for (const j of c) s += M[i][j][q]; return s / r.length / c.length; }))) };
}
/* Rotunjirea, ca tabelul să fie mic: valorile de la 400 și 700 pe o grilă de 5; lățimea îngustă, din media perechilor cu aceleași două valori. */
export function rotunjeste(mats, pas = 5) {
  const q = x => Math.round(x / pas) * pas || 0, gr = new Map(), chei = mats.map(({ med }) => med.map(r => r.map(v => { let a = q(v[0]), b = q(v[1]); if (Math.max(Math.abs(v[0]), Math.abs(v[1])) < 4) a = b = 0; if (Math.abs(a - b) <= pas && Math.abs(v[0] - v[1]) < pas) a = b = q((v[0] + 2 * v[1]) / 3); const c = a + '/' + b; if (!gr.has(c)) gr.set(c, []); if (a || b) gr.get(c).push(v); return c; })));
  const T = new Map([...gr].map(([c, l]) => { const [a, b] = c.split('/').map(Number); if (!l.length) return [c, [a, 0, 0, 0]]; const m = z => l.reduce((s, v) => s + v[z], 0) / l.length, n4 = q(m(2)), n7 = q(m(3)), gros = Math.round((b - a) / .6) || 0, am = Math.round((n7 - n4) / .6) - gros; return [c, [a, n4 - a || 0, gros, Math.abs(am) < 9 ? 0 : am]]; })); return chei.map(m => m.map(r => r.map(c => T.get(c))));
}
