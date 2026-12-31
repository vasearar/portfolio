/* Citește și scrie WOFF2, cu transformarea glyf/loca din standard. Fără dependențe: brotli vine din zlib. */
import zlib from 'node:zlib';
const TAGS = 'cmap head hhea hmtx maxp name OS/2 post cvt  fpgm glyf loca prep CFF  VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG  sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill'.match(/.{4} ?/g).map(t => t.slice(0, 4));

class Rd { constructor(b, p = 0) { this.b = b; this.p = p; } u8() { return this.b[this.p++]; } i8() { return this.u8() << 24 >> 24; } u16() { const v = this.b.readUInt16BE(this.p); this.p += 2; return v; } i16() { const v = this.b.readInt16BE(this.p); this.p += 2; return v; } u32() { const v = this.b.readUInt32BE(this.p); this.p += 4; return v; }
  take(n) { const v = this.b.subarray(this.p, this.p + n); this.p += n; return v; }
  b128() { let v = 0; for (let i = 0; i < 5; i++) { const c = this.u8(); v = v * 128 + (c & 127); if (!(c & 128)) return v; } throw Error('base128'); }
  u255() { const c = this.u8(); return c === 253 ? this.u16() : c === 255 ? this.u8() + 253 : c === 254 ? this.u8() + 506 : c; } }
export { Rd };
export class Wr { constructor() { this.a = []; } u8(v) { this.a.push(v & 255); return this; } u16(v) { return this.u8(v >> 8).u8(v); } u32(v) { return this.u16(Math.floor(v / 65536)).u16(v % 65536); } put(b) { for (const x of b) this.a.push(x); return this; }
  b128(v) { const o = [v & 127]; while ((v = Math.floor(v / 128))) o.unshift(v & 127 | 128); return this.put(o); }
  u255(v) { return v < 253 ? this.u8(v) : v < 506 ? this.u8(255).u8(v - 253) : v < 762 ? this.u8(254).u8(v - 506) : this.u8(253).u16(v); }
  get length() { return this.a.length; } buf() { return Buffer.from(this.a); } }

const semn = (f, v) => f & 1 ? v : -v;
function triplet(f, r) { // flag -> dx, dy
  f &= 127; const b = n => { let v = 0; while (n--) v = v * 256 + r.u8(); return v; };
  if (f < 10) return [0, semn(f, ((f & 14) << 7) + b(1))];
  if (f < 20) return [semn(f, ((f - 10 & 14) << 7) + b(1)), 0];
  if (f < 84) { const q = f - 20, c = b(1); return [semn(f, 1 + (q & 48) + (c >> 4)), semn(f >> 1, 1 + ((q & 12) << 2) + (c & 15))]; }
  if (f < 120) { const q = f - 84, x = b(1), y = b(1); return [semn(f, 1 + (Math.floor(q / 12) << 8) + x), semn(f >> 1, 1 + ((q % 12 >> 2) << 8) + y)]; }
  if (f < 124) { const x = b(1), m = b(1), y = b(1); return [semn(f, (x << 4) + (m >> 4)), semn(f >> 1, ((m & 15) << 8) + y)]; }
  return [semn(f, b(2)), semn(f >> 1, b(2))];
}
function dinTriplet(dx, dy, on, F, G) {
  const ax = Math.abs(dx), ay = Math.abs(dy), c = on ? 0 : 128, sx = dx < 0 ? 0 : 1, sy = dy < 0 ? 0 : 1, s = sx + 2 * sy;
  if (dx === 0 && ay < 1280) { F.u8(c + ((ay & 0xf00) >> 7) + sy); G.u8(ay); }
  else if (dy === 0 && ax < 1280) { F.u8(c + 10 + ((ax & 0xf00) >> 7) + sx); G.u8(ax); }
  else if (ax < 65 && ay < 65) { F.u8(c + 20 + (ax - 1 & 48) + ((ay - 1 & 48) >> 2) + s); G.u8((ax - 1 & 15) << 4 | ay - 1 & 15); }
  else if (ax < 769 && ay < 769) { F.u8(c + 84 + 12 * ((ax - 1 & 0x300) >> 8) + ((ay - 1 & 0x300) >> 6) + s); G.u8(ax - 1).u8(ay - 1); }
  else if (ax < 4096 && ay < 4096) { F.u8(c + 120 + s); G.u8(ax >> 4).u8((ax & 15) << 4 | ay >> 8).u8(ay); }
  else { F.u8(c + 124 + s); G.u16(ax).u16(ay); }
}

/* Glifele: { ends:[], pts:[[x,y,on]], ins:Buffer, overlap, bbox } sau { comp:Buffer (corpul), ins, bbox } sau null */
function citesteGlyfTransformat(b) {
  const r = new Rd(b); r.u16(); const opt = r.u16(), n = r.u16(), idx = r.u16(), S = Array.from({ length: 7 }, () => r.u32()), s = S.map(k => new Rd(r.take(k))), [NC, NP, FL, GL, CO, BB, IN] = s, ov = opt & 1 ? r.take((n + 7) >> 3) : null;
  const map = BB.take(4 * ((n + 31) >> 5)), g = [];
  for (let i = 0; i < n; i++) {
    const nc = NC.i16(), are = map[i >> 3] >> (7 - (i & 7)) & 1; let o = null;
    if (nc === -1) { const p0 = CO.p; let f, ins = false; do { f = CO.u16(); CO.u16(); CO.p += (f & 1 ? 4 : 2) + (f & 8 ? 2 : f & 64 ? 4 : f & 128 ? 8 : 0); ins ||= !!(f & 256); } while (f & 32); o = { comp: CO.b.subarray(p0, CO.p) }; if (ins) o.ins = IN.take(GL.u255()); }
    else if (nc > 0) { const ends = []; let e = -1; for (let k = 0; k < nc; k++) ends.push(e += NP.u255()); const pts = []; let x = 0, y = 0; for (let k = 0; k <= e; k++) { const f = FL.u8(), [dx, dy] = triplet(f, GL); pts.push([x += dx, y += dy, f < 128 ? 1 : 0]); } o = { ends, pts, ins: IN.take(GL.u255()), overlap: ov ? ov[i >> 3] >> (7 - (i & 7)) & 1 : 0 }; }
    if (are && o) o.bbox = [BB.i16(), BB.i16(), BB.i16(), BB.i16()];
    g.push(o);
  } return { glife: g, idx };
}
const cutie = p => { const X = p.map(q => q[0]), Y = p.map(q => q[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
function scrieGlyfTransformat(glife, idx) {
  const n = glife.length, W = () => new Wr(), NC = W(), NP = W(), FL = W(), GL = W(), CO = W(), BB = W(), IN = W(), map = Buffer.alloc(4 * ((n + 31) >> 5)), ov = Buffer.alloc((n + 7) >> 3); let areOv = 0;
  glife.forEach((o, i) => {
    if (!o) return void NC.u16(0);
    const bb = () => { map[i >> 3] |= 128 >> (i & 7); o.bbox.forEach(v => BB.u16(v)); };
    if (o.comp) { NC.u16(65535); CO.put(o.comp); if (o.ins) { GL.u255(o.ins.length); IN.put(o.ins); } bb(); return; }
    NC.u16(o.ends.length); let u = -1; for (const e of o.ends) { NP.u255(e - u); u = e; }
    let x = 0, y = 0; for (const [a, b, on] of o.pts) { dinTriplet(a - x, b - y, on, FL, GL); x = a; y = b; } GL.u255(o.ins.length); IN.put(o.ins);
    if (o.overlap) { ov[i >> 3] |= 128 >> (i & 7); areOv = 1; }
    if (o.bbox && String(o.bbox) !== String(cutie(o.pts))) bb();
  });
  const bbs = Buffer.concat([map, BB.buf()]), H = W().u16(0).u16(areOv).u16(n).u16(idx); [NC, NP, FL, GL, CO].forEach(s => H.u32(s.length)); H.u32(bbs.length).u32(IN.length);
  return Buffer.concat([H.buf(), ...[NC, NP, FL, GL, CO].map(s => s.buf()), bbs, IN.buf(), ...(areOv ? [ov] : [])]);
}
/* Forma TrueType obișnuită, pentru lungimea originală, sume de control */
function glyfSimplu(glife) {
  const loca = [0], out = []; let t = 0;
  for (const o of glife) { if (o) { const w = new Wr(), bb = o.comp ? o.bbox : o.bbox ?? cutie(o.pts); w.u16(o.comp ? 65535 : o.ends.length); bb.forEach(v => w.u16(v));
      if (o.comp) { w.put(o.comp); if (o.ins) w.u16(o.ins.length).put(o.ins); }
      else { o.ends.forEach(e => w.u16(e)); w.u16(o.ins.length).put(o.ins); const F = [], X = new Wr(), Y = new Wr(); let x = 0, y = 0; o.pts.forEach(([a, b, on], k) => { let f = on | (k === 0 && o.overlap ? 64 : 0); const d = (v, S, sb, eb) => { if (v === 0) f |= eb; else if (Math.abs(v) < 256) { f |= sb | (v > 0 ? eb : 0); S.u8(Math.abs(v)); } else S.u16(v); }; d(a - x, X, 2, 16); d(b - y, Y, 4, 32); x = a; y = b; F.push(f); });
        for (let i = 0; i < F.length;) { let k = 1; while (i + k < F.length && F[i + k] === F[i] && k < 256) k++; if (k > 1) { w.u8(F[i] | 8).u8(k - 1); } else w.u8(F[i]); i += k; } w.put(X.a).put(Y.a); }
      while (w.length % 4) w.u8(0); out.push(w.buf()); t += w.length; } loca.push(t); }
  const lung = t >= 131072, L = new Wr(); loca.forEach(v => lung ? L.u32(v) : L.u16(v / 2)); return { glyf: Buffer.concat(out), loca: L.buf(), idx: lung ? 1 : 0 };
}

export function citeste(buf) {
  const r = new Rd(buf); if (r.u32() !== 0x774f4632) throw Error('nu e WOFF2'); const flavor = r.u32(); r.u32(); const n = r.u16(); r.u16(); r.u32(); const comp = r.u32(); r.p = 48; const dir = [];
  for (let i = 0; i < n; i++) { const f = r.u8(), tag = (f & 63) === 63 ? r.take(4).toString('latin1') : TAGS[f & 63], v = f >> 6, lung = r.b128(), trans = /glyf|loca/.test(tag) ? v === 0 : v !== 0; dir.push({ tag, v, trans, lung, l: trans ? r.b128() : lung }); }
  const d = zlib.brotliDecompressSync(buf.subarray(r.p, r.p + comp)), t = {}; let p = 0, glife, hm; for (const e of dir) { const b = d.subarray(p, p += e.l); if (e.tag === 'glyf' && e.trans) glife = citesteGlyfTransformat(b).glife; else if (e.tag === 'loca' && e.trans); else if (e.tag === 'hmtx' && e.trans) hm = b; else t[e.tag] = Buffer.from(b); }
  if (!glife) throw Error('glyf netransformat: necitit'); const nh = t.hhea.readUInt16BE(34), hmtx = [];
  if (hm) { const q = new Rd(hm), f = q.u8(), A = Array.from({ length: nh }, () => q.u16()), xm = i => glife[i] ? (glife[i].bbox ?? cutie(glife[i].pts))[0] : 0, L = glife.map((_, i) => i < nh ? (f & 1 ? xm(i) : null) : (f & 2 ? xm(i) : null)); for (let i = 0; i < glife.length; i++) if (L[i] === null) L[i] = q.i16(); glife.forEach((_, i) => hmtx.push([A[Math.min(i, nh - 1)], L[i]])); }
  else { const q = new Rd(t.hmtx); let a = 0; glife.forEach((_, i) => { if (i < nh) a = q.u16(); hmtx.push([a, q.i16()]); }); }
  delete t.hmtx; return { flavor, t, glife, hmtx, ordine: dir.map(e => e.tag) };
}
function tabele(f) { // întoarce tabelele TrueType finale, cu head/hhea/maxp puse la zi
  const t = { ...f.t }, g = glyfSimplu(f.glife), n = f.glife.length; let nh = n; while (nh > 1 && f.hmtx[nh - 1][0] === f.hmtx[nh - 2][0]) nh--;
  const h = new Wr(); f.hmtx.forEach(([a, l], i) => { if (i < nh) h.u16(a); h.u16(l); }); t.hmtx = h.buf(); t.glyf = g.glyf; t.loca = g.loca; t.head = Buffer.from(t.head); t.hhea = Buffer.from(t.hhea); t.maxp = Buffer.from(t.maxp);
  t.head.writeInt16BE(g.idx, 50); t.head.writeUInt32BE(0, 8); t.hhea.writeUInt16BE(nh, 34); t.hhea.writeUInt16BE(Math.max(...f.hmtx.map(x => x[0])), 10); t.maxp.writeUInt16BE(n, 4);
  const cd = tag => { const b = Buffer.concat([t[tag], Buffer.alloc(3)]); let s = 0; for (let i = 0; i + 3 < b.length; i += 4) s = (s + b.readUInt32BE(i)) >>> 0; return s; };
  const tags = Object.keys(t).sort((a, b) => a < b ? -1 : 1), m = tags.length, e = Math.floor(Math.log2(m)); const dir = new Wr().u32(f.flavor).u16(m).u16(16 << e).u16(e).u16(16 * m - (16 << e)); let p = 12 + 16 * m; for (const x of tags) { dir.put(Buffer.from(x, 'latin1')).u32(cd(x)).u32(p).u32(t[x].length); p += t[x].length + 3 & ~3; }
  let s = 0; const D = dir.buf(); for (let i = 0; i < D.length; i += 4) s = (s + D.readUInt32BE(i)) >>> 0; for (const x of tags) s = (s + cd(x)) >>> 0; t.head.writeUInt32BE((0xB1B0AFBA - s) >>> 0, 8); return { t, tags, dir: D, idx: g.idx, total: p };
}
export function scrie(f) {
  const { t, tags, idx, total } = tabele(f), G = scrieGlyfTransformat(f.glife, idx), ord = tags.filter(x => x !== 'loca'); ord.splice(ord.indexOf('glyf') + 1, 0, 'loca');
  const D = new Wr(), corp = []; for (const x of ord) { const k = TAGS.indexOf(x); D.u8(k < 0 ? 63 : k); if (k < 0) D.put(Buffer.from(x, 'latin1')); D.b128(t[x].length); if (x === 'glyf') { D.b128(G.length); corp.push(G); } else if (x === 'loca') D.b128(0); else corp.push(t[x]); }
  const br = Buffer.concat(corp), P = zlib.constants, C = [P.BROTLI_MODE_FONT, P.BROTLI_MODE_GENERIC].flatMap(m => [16, 18, 22].map(w => zlib.brotliCompressSync(br, { params: { [P.BROTLI_PARAM_MODE]: m, [P.BROTLI_PARAM_QUALITY]: 11, [P.BROTLI_PARAM_LGWIN]: w, [P.BROTLI_PARAM_SIZE_HINT]: br.length } }))).sort((a, b) => a.length - b.length)[0];
  const lung = 48 + D.length + C.length, plin = (4 - lung % 4) % 4, H = new Wr().u32(0x774f4632).u32(f.flavor).u32(lung + plin).u16(ord.length).u16(0).u32(total).u32(C.length).u16(1).u16(0); while (H.length < 48) H.u8(0);
  return Buffer.concat([H.buf(), D.buf(), C, Buffer.alloc(plin)]);
}
