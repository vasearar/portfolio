/* Citește model.bin: corpul și părul, împachetate strâns. În fișier e numai ce ajunge vreodată pe ecran din locurile prin care trece camera; restul modelului (spatele capului, straturile de sub păr) nu se trimite.
   Fiecare număr e ghicit din vecinii lui, iar fișierul ține doar cât a greșit ghicitul. Calculele sunt numai + − × ÷ și radical, deci dau același rezultat în orice browser.
   Fișierul îl face unelte/model/impacheteaza.cjs, din fata.glb și par.bin. */
const E0 = 15 * Math.PI / 180, D0 = 1.1, JUM = .16416, S15 = .25881904510252074, C15 = .9659258262890683, PX = JUM / 576; // camera pozei, ca în fata.js
export const CAM = [0, -S15 * D0 + C15 * (-226 * .285e-3), C15 * D0 + S15 * (-226 * .285e-3)];
/* Unde cade în poză un punct de pe păr, în optimi de pixel, și cât de departe e de cameră. */
export function inPoza(x, y, z) { const a = x / 5e4 - CAM[0], b = y / 5e4 - CAM[1], e = z / 5e4 - CAM[2], Y = b * C15 + e * S15, Z = b * S15 - e * C15; return [Math.round((1024 + a / Z * D0 / PX) * 8), Math.round((576 - Y / Z * D0 / PX) * 8), Z]; }
export const MN = 4094; // normalele: două numere pe un octaedru desfăcut
export function octaedru(x, y, z) { const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= s; y /= s; z /= s; const a = x >= 0 ? y : y < 0 ? Math.abs(z) - 1 : 1 - Math.abs(z), b = x >= 0 ? z : z < 0 ? Math.abs(y) - 1 : 1 - Math.abs(y); return [Math.round((a + 1) / 2 * MN), Math.round((b + 1) / 2 * MN)]; }

async function dezumfla(buf) { // Firefox mai vechi de 113 n-are DecompressionStream
  if (typeof DecompressionStream === 'function') return new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  return (await import('./dezumfla.js')).dezumfla(new Uint8Array(buf, 2)); }
export async function citesteModel(buf) {
  const D = await dezumfla(buf), cap = new Uint32Array(D.buffer.slice(0, 4 + 4 * new Uint32Array(D.buffer.slice(0, 4))[0])), F = []; let o = cap.byteLength; for (let i = 1; i < cap.length; i++) { F.push(D.subarray(o, o + cap[i])); o += cap[i]; }
  let f = 0; const urm = () => F[f++], semn = u => u & 1 ? -(u + 1 >> 1) : u >> 1, larg = () => { const a = urm(), b = urm(); let i = 0; return () => { const u = a[i] | b[i++] << 8; return semn(u); }; }; // numere cu semn, pe doi octeți ținuți separat
  return { corp: corpul(urm, larg), par: parul(urm, larg) };
}

/* Corpul: se pornește de la un triunghi și se trece mereu peste o muchie. „bucla” e marginea a ce s-a desfăcut până acum; simbolul spune ce colț are triunghiul următor: unul nou, unul de alături sau unul mai vechi. */
function corpul(urm, larg) {
  const cap = new Uint32Array(urm().slice().buffer), nt = cap[0], nl = cap[1], nw = cap[2], cf = new Float32Array(cap.buffer, 12, 4), sim = urm(), loc = urm(), alt = urm(), wg = urm(), gx = larg(), gy = larg(), gz = larg(), mat = urm(), bb = urm(), ao = urm(), ga = larg(), gb = larg();
  const L = new Int32Array(nl * 3), idx = new (nw > 65535 ? Uint32Array : Uint16Array)(nt * 3), locW = new Int32Array(nw), M = new Uint8Array(nw), B = new Uint8Array(nw), A = new Uint8Array(nw), ultimaW = new Int32Array(nl).fill(-1), inainteW = new Int32Array(nw).fill(-1), S = new Int32Array(nt * 3 + 8), Nx = S.slice(), Pv = S.slice(), Wa = S.slice(), Wb = S.slice(), Op = S.slice(), at = new Int32Array(nl).fill(-1), st = new Int32Array(nt * 3 + 8);
  let ns = 0, l = 0, w = 0, t = 0, is = 0, il = 0, ia = 0, ig = 0, sp = 0, u = 0; const nod = (s, a, b, op) => { at[s] = ns; S[ns] = s; Wa[ns] = a; Wb[ns] = b; Op[ns] = op; return ns++; }, leaga = (a, b) => { Nx[a] = b; Pv[b] = a; };
  const locNou = (x, y, z) => { L[l * 3] = x + gx(); L[l * 3 + 1] = y + gy(); L[l * 3 + 2] = z + gz(); return l++; }, vechi = () => { const d = alt[ia++]; return l - (d | alt[ia++] << 8); };
  const aripaNoua = (q, ref) => { inainteW[w] = ultimaW[q]; ultimaW[q] = w; locW[w] = q; M[w] = mat[w] ^ (ref < 0 ? 0 : M[ref]); B[w] = bb[w] ^ (ref < 0 ? 0 : B[ref]); A[w] = ao[w] + (ref < 0 ? 0 : A[ref]); return w++; };
  const aripa = (q, pr) => { const s = wg[ig++]; if (!s) return pr; if (s === 1) return aripaNoua(q, pr); let j = s - 2, a = ultimaW[q]; for (;; a = inainteW[a]) { if (a === pr) continue; if (!j--) return a; } };
  while (t < nt * 3) {
    const c = [], v = []; for (let k = 0; k < 3; k++) { if (loc[il++]) { const q = vechi(); c.push(q); v.push(aripa(q, ultimaW[q])); } else { const r = k ? c[0] : u; c.push(l ? locNou(L[r * 3], L[r * 3 + 1], L[r * 3 + 2]) : locNou(0, 0, 0)); v.push(aripaNoua(c[k], k ? v[0] : -1)); } } u = c[0];
    for (const x of v) idx[t++] = x; const h0 = nod(c[1], v[1], v[0], c[2]), h1 = nod(c[0], v[0], v[2], c[1]), h2 = nod(c[2], v[2], v[1], c[0]); leaga(h0, h1); leaga(h1, h2); leaga(h2, h0); st[sp++] = h2; st[sp++] = h1; st[sp++] = h0;
    while (sp) {
      const g = st[--sp]; if (S[g] < 0) continue; const s = sim[is++]; if (s === 4) continue; const n = Nx[g], p = Pv[g], a = S[g], b = S[n]; let q, pr = -1;
      if (s === 0) { const o = Op[g] * 3, x = a * 3, y = b * 3; q = locNou(L[x] + L[y] - L[o], L[x + 1] + L[y + 1] - L[o + 1], L[x + 2] + L[y + 2] - L[o + 2]); } else if (s === 2) { q = S[p]; pr = Wa[p]; } else if (s === 5) { q = vechi(); pr = ultimaW[q]; } else { q = S[Nx[n]]; pr = Wb[n]; }
      const wa = aripa(a, Wa[g]), wb = aripa(b, Wb[g]), wc = s ? aripa(q, pr) : aripaNoua(q, wa); idx[t++] = wa; idx[t++] = wb; idx[t++] = wc;
      if (s === 3) { S[g] = S[n] = S[p] = -1; continue; }
      if (s === 1) { const x = nod(a, wa, wc, b); leaga(p, x); leaga(x, Nx[n]); S[g] = S[n] = -1; st[sp++] = x; }
      else if (s === 2) { const x = nod(q, wc, wb, a); leaga(Pv[p], x); leaga(x, n); S[g] = S[p] = -1; st[sp++] = x; }
      else { const m = s === 5 ? at[q] : -1, rupe = m >= 0 && S[m] === q && m !== g, x = nod(a, wa, wc, b), y = nod(q, wc, wb, a); S[g] = -1; if (rupe) { const z = Pv[m]; leaga(p, x); leaga(x, m); leaga(z, y); leaga(y, n); } else { leaga(p, x); leaga(x, y); leaga(y, n); } st[sp++] = x; st[sp++] = y; }
    }
  }
  const G = new Float64Array(nw * 3), pos = new Float32Array(nw * 3), nor = new Float32Array(nw * 3), cul = new Uint16Array(nw * 4), [mx, my, mz, pas] = cf;
  for (let i = 0; i < t; i += 3) { const a = locW[idx[i]] * 3, b = locW[idx[i + 1]] * 3, c = locW[idx[i + 2]] * 3, x = L[b] - L[a], y = L[b + 1] - L[a + 1], z = L[b + 2] - L[a + 2], X = L[c] - L[a], Y = L[c + 1] - L[a + 1], Z = L[c + 2] - L[a + 2], n0 = y * Z - z * Y, n1 = z * X - x * Z, n2 = x * Y - y * X, r = Math.sqrt(Math.sqrt(n0 * n0 + n1 * n1 + n2 * n2)) || 1; for (let k = 0; k < 3; k++) { const e = idx[i + k] * 3; G[e] += n0 / r; G[e + 1] += n1 / r; G[e + 2] += n2 / r; } }
  for (let i = 0; i < nw; i++) { const q = locW[i] * 3; pos[i * 3] = mx + Math.fround(L[q] * pas); pos[i * 3 + 1] = my + Math.fround(L[q + 1] * pas); pos[i * 3 + 2] = mz + Math.fround(L[q + 2] * pas); const g = octaedru(G[i * 3], G[i * 3 + 1], G[i * 3 + 2]); let y = (g[0] + ga()) / MN * 2 - 1, z = (g[1] + gb()) / MN * 2 - 1, x = 1 - Math.abs(y) - Math.abs(z); if (x < 0) { const y0 = y; y = (1 - Math.abs(z)) * (y < 0 ? -1 : 1); z = (1 - Math.abs(y0)) * (z < 0 ? -1 : 1); } const r = Math.sqrt(x * x + y * y + z * z); nor[i * 3] = x / r; nor[i * 3 + 1] = y / r; nor[i * 3 + 2] = z / r; cul[i * 4] = A[i] * 257; cul[i * 4 + 1] = M[i] * 4096 + 2048; cul[i * 4 + 2] = B[i] * 65535; cul[i * 4 + 3] = 65535; }
  return { position: [pos, 3], normal: [nor, 3], color: [cul, 4], index: idx };
}

/* Părul: bucăți de șuvițe, din față spre spate (ce e acoperit nu se mai colorează degeaba), apoi pânza din spatele lor. Fiecare bucată devine o fâșie: 3 puncte pe lățime la șuvițe, 2 la fire. */
function parul(urm, larg) {
  const cap = new Uint32Array(urm().slice().buffer), nb = cap[0], nv = cap[1], ni = cap[2], cate = urm(), steag = urm(), felul = urm(), faza = urm(), smoc = urm(), lungimi = new Uint16Array(urm().slice().buffer), px = larg(), py = larg(), pz = larg(), gr = larg(), grp = larg(), gu = larg(), gv = larg(), N = [urm(), urm(), urm()], lum = urm(), vede = urm(), biti = urm();
  const pos = new Float32Array(nv * 3), tang = new Float32Array(nv * 3), lipit = new Float32Array(nv * 4), fel = new Float32Array(nv * 4), uv = new Float32Array(nv * 2), cul = new Float32Array(nv * 4), idx = new (nv > 65535 ? Uint32Array : Uint16Array)(ni), P = new Int32Array(768), R = new Int32Array(256), RP = R.slice(), UV = new Int32Array(512), DX = new Float64Array(256), DY = DX.slice(), sir = DX.slice(); let q = 0, t = 0, z = 0, i2 = 0;
  for (let k = 0; k < nb; k++) {
    const n = cate[k], s = steag[k], ini = s & 1, fin = s >> 1 & 1, f = felul[k], lat = f === 1 ? 2 : 3, z0 = z; let n0 = 0, n1 = 0, n2 = 0, eu = 0, ev = 0; // ini, fin = punctul din capăt e doar vecinul, pentru direcție: nu se desenează
    for (let i = 0; i < n; i++) { // la mijlocul șuviței locul se ghicește dintr-o curbă de gradul doi
      for (let c = 0; c < 3; c++) { const j = i * 3 + c, a = i ? P[j - 3] : 0, b = i > 1 ? P[j - 6] : a, d = i > 2 ? P[j - 9] : b; P[j] = (i > 2 ? 3 * a - 3 * b + d : i > 1 ? 2 * a - b : a) + (c ? c === 1 ? py() : pz() : px()); }
      R[i] = gr() + (i > 1 ? 2 * R[i - 1] - R[i - 2] : i ? R[i - 1] : 0); const [u, v, Z] = inPoza(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); RP[i] = (biti[z0 + i] & 4 ? -1 : 1) * (Math.round(R[i] / 5e5 / PX * 64 * D0 / Z) + grp()); UV[i * 2] = u + (eu += gu()); UV[i * 2 + 1] = v + (ev += gv());
    }
    const lung = lungimi[i2++] / 2; let l = lungimi[i2++] / 2, X = 1, Y = 0; sir[ini] = l; for (let i = ini + 1; i < n; i++) { const j = i * 3, a = P[j] - P[j - 3], b = P[j + 1] - P[j - 2], c = P[j + 2] - P[j - 1]; sir[i] = l += Math.sqrt(a * a + b * b + c * c); }
    const tot = lung || sir[n - 1]; for (let i = 0; i < n - 1; i++) { const j = i * 2, a = UV[j + 2] - UV[j], b = UV[j + 3] - UV[j + 1], r = Math.sqrt(a * a + b * b); if (r > 2) { const o = biti[z0 + i] & 2 ? -1 : 1; X = o * a / r; Y = o * b / r; } DX[i] = X; DY[i] = Y; }
    for (let i = 0; i < n; i++, z++) { n0 = n0 + N[0][z] << 24 >> 24; n1 = n1 + N[1][z] << 24 >> 24; n2 = n2 + N[2][z] << 24 >> 24; if ((ini && !i) || (fin && i === n - 1)) continue;
      const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3, tx = P[b] - P[a], ty = P[b + 1] - P[a + 1], tz = P[b + 2] - P[a + 2], tl = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1, d = Math.max(0, i - 1), e = Math.min(n - 2, i), ux = DX[d] + DX[e], uy = DY[d] + DY[e], ul = Math.sqrt(ux * ux + uy * uy) || 1, lp = Math.abs(RP[i]) / 64;
      for (let j = 0; j < lat; j++, q++) { const c = lat === 2 ? j * 2 - 1 : j - 1, q3 = q * 3, q4 = q * 4; pos[q3] = P[i * 3] / 5e4; pos[q3 + 1] = P[i * 3 + 1] / 5e4; pos[q3 + 2] = P[i * 3 + 2] / 5e4; tang[q3] = tx / tl; tang[q3 + 1] = ty / tl; tang[q3 + 2] = tz / tl; lipit[q4] = n0 / 127; lipit[q4 + 1] = n1 / 127; lipit[q4 + 2] = n2 / 127; lipit[q4 + 3] = R[i] / 5e5;
        fel[q4] = c; fel[q4 + 1] = sir[i] / tot; fel[q4 + 2] = faza[k] / 255 + 2 * smoc[k]; fel[q4 + 3] = f; uv[q * 2] = (UV[i * 2] / 8 - uy / ul * c * lp) / 2048; uv[q * 2 + 1] = (UV[i * 2 + 1] / 8 + ux / ul * c * lp) / 1152; cul[q4] = lum[z] / 255; cul[q4 + 1] = s >> 2 & 1; cul[q4 + 2] = biti[z] & 1 ? -1 : 1; cul[q4 + 3] = smoc[k] ? -1 : vede[z] / 255;
        if (i > ini && j) { const A = q, B = q - 1, C = q - lat, D = C - 1; idx[t++] = D; idx[t++] = C; idx[t++] = A; idx[t++] = D; idx[t++] = A; idx[t++] = B; } } } }
  // pânza din spatele șuvițelor: o rețea rară, așezată pe raza camerei pozei la adâncimea ei; poartă părul din poză, deci prin goluri se vede tot păr
  const pm = new Uint16Array(urm().slice().buffer), nx = pm[0], pas = pm[1], noduri = new Uint16Array(urm().slice().buffer), celule = new Uint16Array(urm().slice().buffer), zp = larg(), des = urm(), dir = urm(), umbra = urm(), nod = new Map(), baza = q; let zz = 0, i0 = 0;
  for (let m = 0; m < noduri.length; m++, q++) { const i = i0 += noduri[m]; nod.set(i, q); const x = i % nx * pas, y = Math.floor(i / nx) * pas, un = dir[m] / 255 * Math.PI, e = 1 + (zz += zp()) / 5e4 / D0, a = (x - 1024) * PX * e, b = (576 - y) * PX * e, c = D0 * e, q4 = q * 4; pos[q * 3] = a; pos[q * 3 + 1] = b * C15 + c * S15 + CAM[1]; pos[q * 3 + 2] = b * S15 - c * C15 + CAM[2]; const co = Math.cos(un), si = -Math.sin(un); tang[q * 3] = co; tang[q * 3 + 1] = si * C15; tang[q * 3 + 2] = si * S15; fel[q4 + 1] = fel[q4 + 2] = .5; fel[q4 + 3] = 4; uv[q * 2] = x / 2048; uv[q * 2 + 1] = y / 1152; cul[q4] = des[m] / 255; cul[q4 + 2] = 1; cul[q4 + 3] = umbra[m] / 255; }
  i0 = 0; for (const c of celule) { i0 += c; const a = nod.get(i0), b = nod.get(i0 + 1), d = nod.get(i0 + nx), e = nod.get(i0 + nx + 1); idx[t++] = a; idx[t++] = d; idx[t++] = b; idx[t++] = b; idx[t++] = d; idx[t++] = e; }
  return { position: [pos, 3], tang: [tang, 3], lipit: [lipit, 4], fel: [fel, 4], uv: [uv, 2], color: [cul, 4], index: idx };
}
