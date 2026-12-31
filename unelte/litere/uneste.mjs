/* Un singur fișier din trei: latina, literele românești din latin-ext și chirilica, plus căciula îngustă a lui î. */
import fs from 'node:fs'; import { citeste } from './woff2.mjs'; import * as C from './citit.mjs'; import * as S from './scris.mjs';
const RO = [...'ăĂșȘțȚşŞţŢ'], NUME = 'uni0302.i';
/* Căciula lui î: aceeași formă, cu capete drepte, dar îngustă, cum are deja fontul la ì, í și ï. Pe colțurile axelor: [jumătatea lățimii, y capăt jos, y capăt sus, y vârf sus, y vârf jos] */
export const CACIULA = { '400/100': [118, 612, 694, 765, 683], '900/100': [152, 590, 712, 775, 653], '400/75': [96, 600, 680, 743, 663], '900/75': [134, 588, 708, 768, 648] };
export function uneste(dir, caciula = CACIULA) {
  const [lat, ext, cir] = ['latin', 'latin-ext', 'chirilica'].map(n => { const f = citeste(fs.readFileSync(`${dir}/tektur-${n}.woff2`)); f.N = C.nume(f); f.m = C.cmap(f.t.cmap); f.gv = C.gvar(f.t.gvar, C.nrPuncte(f)); f.br = S.gvarBrut(f.t.gvar); return f; });
  const scoase = /loclNLD|loclCAT|loclBGR|loclSRB|^Jacute$|^jacute$/; // variantele olandeză, catalană, bulgară, sârbă: pagina e doar în ro, en, ru
  const N = [], gl = [], hm = [], br = [], ix = new Map(), din = [];
  const ia = (f, g) => { const n = f.N[g]; if (ix.has(n)) return ix.get(n); const i = N.length; ix.set(n, i); N.push(n); const o = f.glife[g]; gl.push(o); hm.push([...f.hmtx[g]]); br.push(f.br[g]); din.push([f, g]); return i; };
  lat.N.forEach((n, g) => { if (!scoase.test(n)) ia(lat, g); }); RO.forEach(c => ia(ext, ext.m.get(c.codePointAt(0)))); cir.N.forEach((n, g) => { if (!scoase.test(n)) ia(cir, g); });
  for (let i = 0; i < gl.length; i++) if (gl[i]?.comp) { const [f] = din[i]; for (const k of C.componente(gl[i])) ia(f, k.g); } // și bucățile din care sunt făcute
  gl.forEach((o, i) => { if (!o?.comp) return; const [f] = din[i], c = Buffer.from(o.comp); let p = 0, fl; do { fl = c.readUInt16BE(p); c.writeUInt16BE(ix.get(f.N[c.readUInt16BE(p + 2)]), p + 2); p += 4 + (fl & 1 ? 4 : 2) + (fl & 8 ? 2 : fl & 64 ? 4 : fl & 128 ? 8 : 0); } while (fl & 32); gl[i] = { ...o, comp: c }; });
  { // căciula îngustă
    const colt = k => { const [w, a, b, s, j] = caciula[k]; return [[-w, a], [-w, b], [0, s], [w, b], [w, a], [0, j]]; }, A = colt('400/100'), G = colt('900/100'), I = colt('400/75'), M = colt('900/75'), z = [0, 0, 0, 0];
    const d = f => [[...A.map((_, i) => f(i, 0)), ...z], [...A.map((_, i) => f(i, 1)), ...z]], T = [d((i, k) => I[i][k] - A[i][k]), d((i, k) => G[i][k] - A[i][k]), d((i, k) => M[i][k] - I[i][k] - G[i][k] + A[i][k])];
    const g = N.length, w = caciula['400/100'][0]; ix.set(NUME, g); N.push(NUME); gl.push({ ends: [5], pts: A.map(p => [...p, 1]), ins: Buffer.alloc(0), overlap: 0 }); hm.push([0, -w]); br.push(S.variatii(T)); din.push([null]);
    const i = ix.get(lat.N[lat.m.get(0xee)]), o = gl[i], c = Buffer.from(o.comp), [a, b] = C.componente(o); if (N[b.g] !== 'uni0302') throw Error('î neașteptat'); c.writeUInt16BE(g, 4 + (a.f & 1 ? 4 : 2) + 2); const x = b.a[0], bb = [Math.min(x - w, 60), 0, Math.max(x + w, 150), caciula['400/100'][3]]; gl[i] = { ...o, comp: c, bbox: bb }; hm[i] = [hm[i][0], bb[0]];
  }
  const m = new Map(); for (const f of [cir, lat]) for (const [c, g] of f.m) if (ix.has(f.N[g])) m.set(c, ix.get(f.N[g])); RO.forEach(c => m.set(c.codePointAt(0), ix.get(ext.N[ext.m.get(c.codePointAt(0))])));
  const f = { flavor: lat.flavor, t: { ...lat.t }, glife: gl, hmtx: hm, N, m, ix, surse: [lat, ext, cir], ax: C.fvar(lat.t.fvar) }; f.t.gvar = S.gvarScrie(br); f.gv = C.gvar(f.t.gvar, C.nrPuncte(f));
  f.t.HVAR = S.hvar(f.gv.map((T, i) => { const r = [0, 0, 0], n = C.nrPuncte(f)(i) - 4; for (const t of T) { const k = q => { const j = t.pts ? t.pts.indexOf(q) : q; return j < 0 ? 0 : t.dx[j]; }; r[S.care(t.reg)] += k(n + 1) - k(n); } return r; }));
  f.t.cmap = S.cmap4(m); const post = Buffer.alloc(32); lat.t.post.copy(post, 0, 0, 32); post.writeUInt32BE(0x30000, 0); f.t.post = post;
  const os = f.t['OS/2'] = Buffer.from(f.t['OS/2']), co = cir.t['OS/2'], eo = ext.t['OS/2']; for (let p = 42; p < 58; p += 4) os.writeUInt32BE((os.readUInt32BE(p) | co.readUInt32BE(p) | (p === 42 ? 4 : 0)) >>> 0, p); const cod = [...m.keys()].filter(c => c < 65536); os.writeUInt16BE(Math.min(...cod), 64); os.writeUInt16BE(Math.max(...cod), 66);
  f.t.maxp = Buffer.from(f.t.maxp); return f;
}
/* Pune la loc tot ce ține de așezare: semnele diacritice, regulile de înlocuire și kerningul (sub = [{L, R, val}], val = [obișnuit, +îngust, +gros, +amândouă]) */
export function incheie(f, sub) {
  const [lat, , cir] = f.surse, D = new S.Depozit(), gid = s => s.N.map(n => f.ix.get(n)), g = n => f.ix.get(n), c = x => f.m.get(x.codePointAt(0)), ML = S.citesteMarcaje(lat, gid(lat), D), MC = S.citesteMarcaje(cir, gid(cir), D);
  const K = sub.map(s => ({ ...s, r: s.val.map(l => l.map(([v, ...d]) => ({ v, r: D.pune(d) }))) })), store = D.gata();
  const lk = [{ tip: 4, flag: ML[0].flag, sub: [...ML[0].sub, ...MC[0].sub].map(S.marcaj) }, { tip: 4, flag: ML[1].flag, sub: ML[1].sub.map(S.marcaj) }, { tip: 6, flag: ML[2].flag, sub: ML[2].sub.map(S.marcaj) }, { tip: 2, flag: 8, sub: K.map(k => S.perechi(k.L, k.R, (i, j) => k.r[i][j])) }], SC = ['DFLT', 'cyrl', 'latn'];
  f.t.GPOS = S.asezare(lk, [['kern', [3]], ['mark', [0, 1]], ['mkmk', [2]]], SC);
  const cls = new Map(); f.N.forEach((n, i) => { for (const s of f.surse) { const k = s.N.indexOf(n); if (k >= 0) { s.cl ??= C.clase(s.t.GDEF, s.t.GDEF.readUInt16BE(4)); if (s.cl.get(k)) cls.set(i, s.cl.get(k)); return; } } cls.set(i, 3); }); f.t.GDEF = S.gdef(cls, store);
  const sus = ['gravecomb', 'acutecomb', 'uni0302', 'tildecomb', 'uni0308', 'uni0304', 'hookabovecomb'].map(g).filter(x => x !== undefined), jos = ['dotbelowcomb', 'uni0329'].map(g), i = [c('i'), c('j'), c('і'), c('ј')], fara = [c('ı'), g('uni0237')], cu = [...sus, g('gravecomb.i'), g('acutecomb.i')];
  const p = new Map([[c('i'), c('ı')], [c('і'), c('ı')], [c('j'), g('uni0237')], [c('ј'), g('uni0237')], [g('gravecomb'), g('gravecomb.i')], [g('acutecomb'), g('acutecomb.i')]]), t = 'zero one two three four five six seven eight nine'.split(' ').map((n, k) => [c(String(k)), g(n + '.tnum')]);
  f.t.GSUB = S.asezare([{ tip: 6, flag: 0, sub: [S.context([], [i], [jos, cu], 1), S.context([], [i], [cu], 1), S.context([fara], [[g('gravecomb'), g('acutecomb')]], [], 1)] }, { tip: 1, flag: 0, sub: [S.inlocuire(p)] }, { tip: 1, flag: 0, sub: [S.inlocuire(t)] }, { tip: 1, flag: 0, sub: [S.inlocuire(t.map(([a, b]) => [b, a]))] }, { tip: 4, flag: 0, sub: [S.ligatura(c('ї'), c('ї'), g('uni0457_uni0457'))] }], [['ccmp', [0]], ['liga', [4]], ['pnum', [3]], ['tnum', [2]]], SC);
  return f;
}
