import * as THREE from 'three';
/* INTRO-UL VECHI, CU CONTUR: liniile din „Montaj”. Oprit, păstrat întreg; se cere numai cu ?intro=contur, împreună cu linii.bin și par.bin (toate șuvițele, cu firele desenate pe ele). */
const { clamp, lerp } = THREE.MathUtils;
function citesteLinii(buf) {
  const v = new DataView(buf), ns = v.getUint32(4, true), np = v.getUint32(8, true); let o = 12; const ia = (T, n) => { const a = new T(buf.slice(o, o + n * T.BYTES_PER_ELEMENT)); o += a.byteLength; return a; };
  return { ns, np, n: ia(Uint16Array, ns), fel: ia(Uint16Array, ns), P: ia(Int16Array, np * 3), m: ia(Uint8Array, np), g: ia(Uint8Array, np) };
}
/* Panglicile desenului: contururile corpului, apoi firele de păr, trase pe curba fiecărei șuvițe, la mai multe locuri de-a latul ei. */
export function desen(bufLinii, bufPar, cam) { const c = citesteLinii(bufLinii), d = citestePar(bufPar);
  const L = []; let samanta = 7; const zar = () => (samanta = (samanta * 16807) % 2147483647) / 2147483647, forma = u => Math.min(1, Math.sqrt(Math.min(1, u / .05)) * Math.pow(clamp((1.001 - u) / .22, 0, 1), .7));
  const lungimi = P => { const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(...P[i].map((x, k) => x - P[i - 1][k]))); return s; }, ia = (a, p, m) => [a[p * 3] / m, a[p * 3 + 1] / m, a[p * 3 + 2] / m];
  for (let k = 0, i = 0; k < c.ns; i += c.n[k++]) { const P = [], g = [], m = []; for (let q = i; q < i + c.n[k]; q++) { P.push(ia(c.P, q, 5e4)); g.push(c.g[q] / 255); m.push(c.m[q] / 255); } L.push({ P, g, m, s: lungimi(P), corp: true, lat: [1.1, .85, .75][c.fel[k]], a: [.92, .72, .50][c.fel[k]], dublura: c.fel[k] === 2 }); }
  for (let k = 0, i = 0, fr = 0; k < d.ns; i += d.n[k++]) {
    const f = d.fel[k], n = d.n[k], P = [], N = [], r = [], loc = [], C = q => ia(d.P, i + clamp(q, 0, n - 1), 5e4), pasi = f > 1 ? [0] : [0, .5], sem = parti(d, i, n, cam), culcat = eCulcat(d, i, n); // curba trece printr-un spline: la o linie de un pixel se vede orice colț
    for (let q = 0; q < n; q++) for (const t of q < n - 1 ? pasi : [0]) { const [a, b, c1, e] = [C(q - 1), C(q), C(q + 1), C(q + 2)], q1 = Math.min(n - 1, q + 1), A = ia(d.N, i + q, 127), B = ia(d.N, i + q1, 127);
      P.push(b.map((x, z) => .5 * (2 * x + (c1[z] - a[z]) * t + (2 * a[z] - 5 * x + 4 * c1[z] - e[z]) * t * t + (3 * x - a[z] - 3 * c1[z] + e[z]) * t * t * t))); N.push(A.map((x, z) => lerp(x, B[z], t))); r.push(lerp(d.r[i + q], d.r[i + q1], t) / 5e5); loc.push([q, q1, t]); }
    const S = lungimi(P), start = Math.max(0, Math.hypot(P[0][0], P[0][1] - .02, P[0][2] + .09) - .10), tarziu = zar() * .12, fire = d.fire[k].length ? d.fire[k] : [{ v: .3, e: null }]; // firele pleacă de la cap și cresc spre vârfuri
    const i0 = i; for (const { v, e } of fire) { // unde șuvița trece pe după alta, firul ei se stinge: rămân liniile care se văd și pe modelul terminat
      const E = loc.map(([a, b, t], j) => e ? clamp(lerp(e[a], e[b], t) / 127, -forma(S[j] / S[S.length - 1]), forma(S[j] / S[S.length - 1])) : 0), tin = [0];
      for (let i = 0; i < P.length - 1;) { // rămân doar punctele de care are nevoie curba: abatere sub 0,1 mm (o jumătate de pixel) și pași de cel mult 14 mm
        let j = i + 1; caut: while (j + 1 < P.length && S[j + 1] - S[i] < .014) { const D = P[j + 1].map((x, k) => x - P[i][k]), dd = D[0] ** 2 + D[1] ** 2 + D[2] ** 2; for (let q = i + 1; q <= j; q++) { const F = P[q].map((x, k) => x - P[i][k]), t = (F[0] * D[0] + F[1] * D[1] + F[2] * D[2]) / dd; if (Math.hypot(F[0] - t * D[0], F[1] - t * D[1], F[2] - t * D[2]) > 1e-4 || Math.abs(lerp(r[i] * E[i], r[j + 1] * E[j + 1], t) - r[q] * E[q]) > 1.2e-4) break caut; } j++; }
        tin.push(i = j); }
      const z = Math.min(1, v * 1.5), ia2 = A => tin.map(i => A[i]);
      L.push({ P: ia2(P), N: ia2(N), r: ia2(r), s: ia2(S), e: ia2(E), v: f ? tin.map(() => 1) : tin.map(j => { const [a, b, t] = loc[j]; return .12 + .88 * lerp(d.l[i0 + a], d.l[i0 + b], t) / 255; }), cod: f + 10 * culcat + (sem[n >> 1] > 0 ? 20 : 0), faza: d.faza[k] / 255, m: ia2(S).map(x => tarziu + .88 * Math.min(1, (start + x) / .42)), lat: z > .6 ? .9 : .65, a: f === 2 ? .20 : f === 3 ? .30 : f === 1 ? .16 + .62 * zar() : .20 + .62 * z }); } // muchiile cele mai luminoase sunt și cele mai tari
  }
  let np = 0, ns = 0; for (const l of L) { np += l.P.length * 2; ns += (l.P.length - 1) * 6; } const at = { position: 3, tang: 3, lipit: 4, fel: 4, fir: 4 }, A = {}; for (const k in at) A[k] = new Float32Array(np * at[k]); const idx = new Uint32Array(ns); let q = 0, t = 0;
  for (const l of L) for (let i = 0, n = l.P.length; i < n; i++) { const a = l.P[Math.max(0, i - 1)], z = l.P[Math.min(n - 1, i + 1)], T = z.map((x, k) => x - a[k]), u = l.s[i] / l.s[n - 1];
    for (const parte of [-1, 1]) { A.position.set(l.P[i], q * 3); A.tang.set(T, q * 3); A.fir.set([parte, l.lat, l.corp ? l.a : l.a * (.35 + .65 * Math.min(1, (1 - u) * 4)), l.m[i]], q * 4); if (!l.corp) A.fir[q * 4 + 2] *= l.v[i];
      if (l.corp) A.fel.set([l.g[i], u, l.dublura ? 1 : 0, 9], q * 4); else { A.lipit.set([...l.N[i], l.r[i]], q * 4); A.fel.set([l.e[i], u, l.faza, l.cod], q * 4); } q++; }
    if (i) { idx.set([q - 4, q - 3, q - 2, q - 2, q - 3, q - 1], t); t += 6; } }
  const g = new THREE.BufferGeometry(); for (const k in at) g.setAttribute(k, new THREE.BufferAttribute(A[k], at[k])); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}
/* Citește par.bin (vezi model 3d/v4/blender/par.py): șuvițele întregi, așa cum ies din Blender. */
export function citestePar(buf) {
  const v = new DataView(buf), ns = v.getUint32(4, true), np = v.getUint32(8, true); let o = 12; const ia = (T, n) => { const a = new T(buf.slice(o, o + n * T.BYTES_PER_ELEMENT)); o += a.byteLength; return a; };
  const d = { ns, np, n: ia(Uint16Array, ns), fel: ia(Uint8Array, ns), faza: ia(Uint8Array, ns), P: ia(Int16Array, np * 3), r: ia(Uint16Array, np), uv: ia(Int16Array, np * 2), rp: ia(Int16Array, np), N: ia(Int8Array, np * 3), l: ia(Uint8Array, np), vede: ia(Uint8Array, np) };
  const cate = ia(Uint8Array, ns); d.fire = [...cate].map((c, k) => Array.from({ length: c }, () => ({ v: ia(Uint8Array, 1)[0] / 255, e: ia(Int8Array, d.n[k]) })));
  const [nx, ny, pas] = ia(Uint16Array, 3); d.panza = { nx, ny, pas, z: ia(Int16Array, nx * ny), des: ia(Uint8Array, nx * ny), dir: ia(Uint8Array, nx * ny), umbra: ia(Uint8Array, nx * ny) };
  return d;
}
export const eCulcat = (d, i0, n) => { const z0 = (i0 + n - 1) * 3; return Math.abs(d.P[z0] - d.P[i0 * 3]) > .8 * Math.abs(d.P[z0 + 1] - d.P[i0 * 3 + 1]) ? 1 : 0; };
/* Partea stângă a șuviței rămâne stânga pe toată lungimea, și acolo unde trece de pe craniu în aer, la ceafă, unde normala se întoarce. */
export function parti(d, i0, n, cam) {
  const S = []; let vot = 0, v = null; for (let i = 0; i < n; i++) {
    const c = [0, 1, 2], p = (i0 + i) * 3, a = (i0 + Math.max(0, i - 1)) * 3, z = (i0 + Math.min(n - 1, i + 1)) * 3, T = new THREE.Vector3(...c.map(k => d.P[z + k] - d.P[a + k])).normalize(), P = c.map(k => d.P[p + k] / 5e4), N = new THREE.Vector3(...c.map(k => d.N[p + k] / 127)), l = Math.min(1, N.length());
    const V = new THREE.Vector3(cam.x - P[0], cam.y - P[1], cam.z - P[2]).normalize().multiplyScalar(1 - l); if (l > 0) V.addScaledVector(N.normalize(), l); T.cross(V).normalize(); let o = v && T.dot(v) < 0 ? -1 : 1; v = T.multiplyScalar(o); S.push(o); vot += o; }
  return vot < 0 ? S.map(o => -o) : S;
}
