import * as THREE from 'three';
import { eCulcat, parti } from '../../fata/contur.js';
/* Din șuvițele lui par.bin, fâșiile care se desenează. Se făcea în browser, la fiecare deschidere; acum se face o singură dată, aici, iar rezultatul e în fata/model.bin. */
const { clamp, degToRad } = THREE.MathUtils, E0 = degToRad(15), D0 = 1.1, JUM = .16416;
/* Camera pozei, aceeași ca în fata/fata.js. */
export const camera = () => new THREE.Vector3(0, -Math.sin(E0), Math.cos(E0)).multiplyScalar(D0).add(new THREE.Vector3(0, Math.cos(E0), Math.sin(E0)).multiplyScalar(-226 * .285e-3));
/* Firele rătăcite: pleacă de pe o șuviță, îi poartă luciul, apoi se desprind de ea spre vârf. Nu sunt în fișier: se cresc aici, mereu la fel. Întâi câteva smocuri înguste, apoi fire de un pixel.
   Doar ele se mișcă fiecare pentru sine: restul părului e pictat din poză peste mai multe șuvițe deodată și s-ar rupe. */
export function ratacite(d, cate = [64, 260]) {
  let s = 1787; const zar = () => (s = (s * 16807) % 2147483647) / 2147483647, B = [], lung = [], fa = [0, -Math.sin(E0), Math.cos(E0)], c3 = [0, 1, 2];
  for (let k = 0, i = 0; k < d.ns; i += d.n[k++]) { // bune sunt șuvițele lungi, din afara capului, care se văd în poză
    const n = d.n[k], v = (i + n - 1) * 3, S = [0]; let ved = 0; for (let q = 0; q < n; q++) { ved += d.vede[i + q] / n; if (q) S.push(S[q - 1] + Math.hypot(...c3.map(c => d.P[(i + q) * 3 + c] - d.P[(i + q - 1) * 3 + c])) / 5e4); }
    if (S[n - 1] > .10 && d.fel[k] < 3 && ved > 120 && Math.hypot(d.P[v], d.P[v + 1]) > 9500 && d.P[v + 1] > -11000) lung.push({ i, n, S, fel: d.fel[k] }); }
  cate.forEach((nr, tip) => { const din = lung.filter(l => tip || l.fel !== 1); for (let j = 0; j < nr; j++) {
    const { i, n, S } = din[Math.floor(zar() * din.length)], tot = S[n - 1], s0 = tot * zar() * (tip ? .55 : .3), s1 = tot * (tip ? .92 + .20 * zar() : .9 + .1 * zar()), m = Math.ceil((s1 - s0) / .005), ampl = (tip ? .005 + .022 * zar() ** 2 : .003 + .009 * zar()) * (zar() < .5 ? -1 : 1), ad = (zar() - .35) * .02, bucla = 1.2 + 2.2 * zar(), f0 = zar() * 6.283, raza = tip ? .00022 + .00020 * zar() : .0006 + .0009 * zar(), lat = (zar() - .5) * (tip ? 1.4 : .8), e = { P: [], N: [], r: [], uv: [], rp: [], l: [] };
    const C = (q, p) => { const x = i + clamp(q, 0, n - 1); return d.P[x * 3 + p] / 5e4; }, X = c3.map(p => C(n - 1, p) - C(0, p)), L = [X[1] * fa[2] - X[2] * fa[1], X[2] * fa[0] - X[0] * fa[2], X[0] * fa[1] - X[1] * fa[0]], ll = Math.hypot(...L) || 1; let a = 0; // L = de-a curmezișul șuviței întregi, nu al fiecărei bucle
    for (let q = 0; q < m; q++) { const w = q / (m - 1), loc = s0 + (s1 - s0) * w, in1 = Math.min(loc, tot - 1e-6); while (a < n - 2 && S[a + 1] < in1) a++; const t = (in1 - S[a]) / (S[a + 1] - S[a] || 1), A = i + a, V = (arr, c, p) => arr[A * c + p] + (arr[(A + 1) * c + p] - arr[A * c + p]) * t;
      const cub = (t, p) => { const [x, y, z, u] = [C(a - 1, p), C(a, p), C(a + 1, p), C(a + 2, p)]; return .5 * (2 * y + (z - x) * t + (2 * x - 5 * y + 4 * z - u) * t * t + (3 * y - x - 3 * z + u) * t * t * t); }, P = c3.map(p => cub(t, p)), T = c3.map(p => cub(Math.min(1, t + .1), p) - cub(Math.max(0, t - .1), p)), tl = Math.hypot(...T) || 1, plus = loc - in1; // curbă lină, iar dincolo de vârful șuviței merge drept înainte
      const w2 = w ** 1.6, o = ampl * w2 * (.55 + .75 * Math.sin(w * bucla * 2 + f0) - .75 * Math.sin(f0) * (1 - w)), z = ad * w2 + .0016 * Math.min(1, w * 6);
      e.P.push(...P.map((x, p) => (x + T[p] / tl * plus + L[p] / ll * o + fa[p] * z) * 5e4)); e.N.push(V(d.N, 3, 0), V(d.N, 3, 1), V(d.N, 3, 2)); const rs = Math.max(V(d.r, 1, 0) / 5e5, 1e-4), rp = V(d.rp, 1, 0), ux = d.uv[A * 2 + 2] - d.uv[A * 2], uy = d.uv[A * 2 + 3] - d.uv[A * 2 + 1], ul = Math.hypot(ux, uy) || 1, lp = Math.abs(rp) / 8 * lat;
      e.r.push(raza * (tip ? 1 - .5 * w : 1) * Math.min(1, .12 + w * 7) * 5e5); e.uv.push(V(d.uv, 2, 0) - uy / ul * lp, V(d.uv, 2, 1) + ux / ul * lp); e.rp.push(rp * Math.min(1, raza / rs)); e.l.push(255); }
    const tin = [0]; for (let a = 0; a < m - 1;) { // rămân doar punctele de care are nevoie curba: abatere sub 0,25 mm
      let b = a + 1; while (b + 1 < m && b + 1 - a < 6) { const D = c3.map(p => e.P[b * 3 + 3 + p] - e.P[a * 3 + p]), dd = D[0] ** 2 + D[1] ** 2 + D[2] ** 2; let bun = true; for (let q = a + 1; q <= b && bun; q++) { const F = c3.map(p => e.P[q * 3 + p] - e.P[a * 3 + p]), t = (F[0] * D[0] + F[1] * D[1] + F[2] * D[2]) / dd; bun = Math.hypot(...c3.map(p => F[p] - t * D[p])) < 13; } if (!bun) break; b++; } tin.push(a = b); }
    for (const [k, c] of [['P', 3], ['N', 3], ['r', 1], ['uv', 2], ['rp', 1], ['l', 1]]) e[k] = tin.flatMap(q => e[k].slice(q * c, q * c + c));
    B.push({ e, m: tin.length, faza: zar() * 255, smoc: 2 + Math.floor(zar() * 14), fel: 1 }); } });
  const lipeste = (vechi, nou) => { const a = new vechi.constructor(vechi.length + nou.length); a.set(vechi); a.set(nou, vechi.length); return a; }, plat = k => B.flatMap(b => b.e[k]);
  return { ...d, ns: d.ns + B.length, np: d.np + B.reduce((s, b) => s + b.m, 0), n: lipeste(d.n, B.map(b => b.m)), fel: lipeste(d.fel, B.map(b => b.fel)), faza: lipeste(d.faza, B.map(b => b.faza)), ...Object.fromEntries(['P', 'r', 'uv', 'rp', 'N', 'l'].map(k => [k, lipeste(d[k], plat(k))])), smoc: [...new Uint8Array(d.ns), ...B.map(b => b.smoc)] };
}
/* Direcția liniei în poză, la fiecare punct. Unde detaliul e oglindit, linia merge înapoi: direcția rămâne aceeași, ca marginile să nu se schimbe între ele. Semnul lui rp spune care parte e cea adevărată. */
export function sensuri(d, i0, n) {
  const D = []; let vot = 0, x = 1, y = 0; for (let i = 0; i < n - 1; i++) {
    const p = (i0 + i) * 2, a = d.uv[p + 2] - d.uv[p], b = d.uv[p + 3] - d.uv[p + 1], l = Math.hypot(a, b); let o = 1; if (l > 2) { o = i && a * x + b * y < 0 ? -1 : 1; x = o * a / l; y = o * b / l; vot += o * l * Math.sign(d.rp[i0 + i] + d.rp[i0 + i + 1]); } D.push([x, y]); }
  const o = vot < 0 ? -1 : 1; return Array.from({ length: n }, (_, i) => { const a = D[Math.max(0, i - 1)], b = D[Math.min(n - 2, i)], u = a[0] + b[0], v = a[1] + b[1], l = Math.hypot(u, v) || 1; return [o * u / l, o * v / l]; });
}
export function fasii(d, cam) {
  const lat = d.fel.map(f => f === 1 ? 2 : 3); let nv = 0, ni = 0, b = 0; for (let k = 0; k < d.ns; k++) { nv += d.n[k] * lat[k]; ni += (d.n[k] - 1) * (lat[k] - 1) * 6; }
  const { nx, ny, pas, z: zp, des, dir: dp, umbra } = d.panza, plina = i => des[i] > 12, celule = []; for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) { const i = y * nx + x; if (plina(i) || plina(i + 1) || plina(i + nx) || plina(i + nx + 1)) celule.push(i); }
  const nod = new Int32Array(nx * ny).fill(-1); let nn = 0; for (const i of celule) for (const j of [i, i + 1, i + nx, i + nx + 1]) if (nod[j] < 0) nod[j] = nn++; const baza = nv; nv += nn; ni += celule.length * 6;
  const pos = new Float32Array(nv * 3), tang = new Float32Array(nv * 3), lipit = new Float32Array(nv * 4), fel = new Float32Array(nv * 4), uv = new Float32Array(nv * 2), cul = new Float32Array(nv * 4), idx = new Uint32Array(ni); let q = 0, t = 0;
  const bloc = []; // unde începe fiecare șuviță în lista de triunghiuri și cât de departe e de cameră
  for (let k = 0, i0 = 0; k < d.ns; i0 += d.n[k++]) {
    let zz = 0; for (let i = 0; i < d.n[k]; i++) zz += d.P[(i0 + i) * 3 + 1] / 5e4 * Math.sin(E0) - d.P[(i0 + i) * 3 + 2] / 5e4 * Math.cos(E0); bloc.push([t, zz / d.n[k]]);
    const n = d.n[k], L = lat[k], culcat = eCulcat(d, i0, n), dir = sensuri(d, i0, n), sem = parti(d, i0, n, cam); let lung = 0; const s = [0]; for (let i = 1; i < n; i++) s.push(lung += Math.hypot(...[0, 1, 2].map(c => d.P[(i0 + i) * 3 + c] - d.P[(i0 + i - 1) * 3 + c])));
    for (let i = 0; i < n; i++) {
      const p = i0 + i, a = i0 + Math.max(0, i - 1), z = i0 + Math.min(n - 1, i + 1), T = [0, 1, 2].map(c => d.P[z * 3 + c] - d.P[a * 3 + c]), tl = Math.hypot(...T) || 1, [ux, uy] = dir[i], lp = Math.abs(d.rp[p]) / 64;
      for (let j = 0; j < L; j++, q++) {
        const e = L === 2 ? j * 2 - 1 : j - 1; for (let c = 0; c < 3; c++) { pos[q * 3 + c] = d.P[p * 3 + c] / 5e4; tang[q * 3 + c] = T[c] / tl; lipit[q * 4 + c] = d.N[p * 3 + c] / 127; } lipit[q * 4 + 3] = d.r[p] / 5e5;
        fel.set([e, s[i] / lung, d.faza[k] / 255 + 2 * d.smoc[k], d.fel[k]], q * 4); uv[q * 2] = (d.uv[p * 2] / 8 - uy * e * lp) / 2048; uv[q * 2 + 1] = (d.uv[p * 2 + 1] / 8 + ux * e * lp) / 1152; cul[q * 4] = d.l[p] / 255; cul[q * 4 + 1] = culcat; cul[q * 4 + 2] = sem[i]; cul[q * 4 + 3] = d.smoc[k] ? -1 : d.vede[p] / 255;
        if (i && j) { const A = q, B = q - 1, C = q - L, D = C - 1; idx.set([D, C, A, D, A, B], t); t += 6; }
      }
    }
  }
  { // întâi șuvițele din față: ce e acoperit de ele nu se mai colorează degeaba; imaginea nu depinde de ordine
    const v = idx.slice(0, t); bloc.forEach((b, i) => b.push(i + 1 < bloc.length ? bloc[i + 1][0] : t)); bloc.sort((a, b) => a[1] - b[1]); let o = 0; for (const [a, , z] of bloc) { idx.set(v.subarray(a, z), o); o += z - a; } }
  // pânza din spatele șuvițelor: o rețea rară, așezată pe raza camerei pozei la adâncimea ei; poartă părul din poză, deci prin goluri se vede tot păr
  const O = cam, dr = new THREE.Vector3(1, 0, 0), su = new THREE.Vector3(0, Math.cos(E0), Math.sin(E0)), fa = new THREE.Vector3(0, -Math.sin(E0), Math.cos(E0)), v = new THREE.Vector3(), PX = JUM / 576;
  nod.forEach((m, i) => { if (m < 0) return; const q = baza + m, x = i % nx * pas, y = Math.floor(i / nx) * pas, un = dp[i] / 255 * Math.PI, e = 1 + zp[i] / 5e4 / D0; v.copy(dr).multiplyScalar((x - 1024) * PX).addScaledVector(su, (576 - y) * PX).addScaledVector(fa, -D0).multiplyScalar(e).add(O).toArray(pos, q * 3);
    v.copy(dr).multiplyScalar(Math.cos(un)).addScaledVector(su, -Math.sin(un)).toArray(tang, q * 3); fel.set([0, .5, .5, 4], q * 4); uv.set([x / 2048, y / 1152], q * 2); cul.set([des[i] / 255, 0, 1, umbra[i] / 255], q * 4); });
  for (const i of celule) { const [a, b, c, e] = [i, i + 1, i + nx, i + nx + 1].map(j => baza + nod[j]); idx.set([a, c, b, b, c, e], t); t += 6; }
  const g = new THREE.BufferGeometry(); for (const [k, a, m] of [['position', pos, 3], ['tang', tang, 3], ['lipit', lipit, 4], ['fel', fel, 4], ['uv', uv, 2], ['color', cul, 4]]) g.setAttribute(k, new THREE.BufferAttribute(a, m)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}
