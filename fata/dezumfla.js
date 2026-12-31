/* Desface „deflate” (RFC 1951) fără ajutorul browserului. Se cere numai unde lipsește DecompressionStream: Firefox mai vechi de 113. */
export function dezumfla(d) {
  let iesire = new Uint8Array(d.length * 5), o = 0, p = 0, b = 0, nb = 0; const loc = n => { if (o + n > iesire.length) { const x = new Uint8Array(Math.max(iesire.length * 2, o + n)); x.set(iesire); iesire = x; } };
  const biti = n => { while (nb < n) { b |= d[p++] << nb; nb += 8; } const v = b & (1 << n) - 1; b >>>= n; nb -= n; return v; };
  const arbore = L => { const cate = new Uint16Array(16), poz = new Uint16Array(16), sim = new Uint16Array(L.length); for (const l of L) cate[l]++; cate[0] = 0; for (let i = 1; i < 16; i++) poz[i] = poz[i - 1] + cate[i - 1]; L.forEach((l, i) => { if (l) sim[poz[l]++] = i; }); return { cate, sim }; };
  const citeste = ({ cate, sim }) => { let cod = 0, prim = 0, i = 0; for (let l = 1; l < 16; l++) { cod |= biti(1); const c = cate[l]; if (cod - c < prim) return sim[i + cod - prim]; i += c; prim = prim + c << 1; cod <<= 1; } throw new Error('model.bin e stricat'); };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], ORD = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  for (let ultim = 0; !ultim;) { ultim = biti(1); const fel = biti(2); let A, D;
    if (!fel) { b = nb = 0; const n = d[p] | d[p + 1] << 8; p += 4; loc(n); iesire.set(d.subarray(p, p + n), o); o += n; p += n; continue; }
    if (fel === 1) { A = arbore(Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); D = arbore(new Array(30).fill(5)); }
    else { const na = biti(5) + 257, nd = biti(5) + 1, nc = biti(4) + 4, C = new Array(19).fill(0); for (let i = 0; i < nc; i++) C[ORD[i]] = biti(3); const T = arbore(C), L = []; while (L.length < na + nd) { const s = citeste(T); if (s < 16) L.push(s); else { const v = s === 16 ? L[L.length - 1] : 0; for (let r = s === 16 ? 3 + biti(2) : s === 17 ? 3 + biti(3) : 11 + biti(7); r--;) L.push(v); } } A = arbore(L.slice(0, na)); D = arbore(L.slice(na)); }
    for (;;) { const s = citeste(A); if (s < 256) { loc(1); iesire[o++] = s; continue; } if (s === 256) break; const n = LB[s - 257] + biti(LE[s - 257]), e = citeste(D), dist = DB[e] + biti(e < 4 ? 0 : (e >> 1) - 1); loc(n); for (let i = 0; i < n; i++, o++) iesire[o] = iesire[o - dist]; } }
  return iesire.slice(0, o);
}
