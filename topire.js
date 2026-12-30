/* Cursorul de metal. Liber, e o lamă de crom: imagine nativă a sistemului (cursor.css), deci stă mereu exact în mână și nu costă nimic.
   Metalul se topește doar în metal. Când lama trece marginea unui buton de argint, vârful i se înmoaie, se strânge într-o bilă, iar rama se umflă spre ea și o ține. La ieșire gâtul se rupe și bila se ascute la loc.
   Desenul stă chiar în buton, peste sticlă și sub text: se mișcă odată cu el, iar literele nu sunt acoperite niciodată. Când nu se mișcă nimic, nu se desenează nimic. */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lin = (a, b, x) => clamp((x - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k, moale = x => x * x * (3 - 2 * x);

/* ---- Forma ---- lama: vârful e chiar punctul de clic. Între lamă și bilă, colțurile alunecă spre mijloc, vârful primul, coada ultima, iar rotunjirea se calculează la fiecare pas ca să iasă aceeași arie (Steiner: arie + perimetru·r + π·r²). */
export const LAMA = [[0, 0], [13, 16.5], [12, 24.5], [5, 27]], ASCUTIT = .35, TURTIT = 1.7; // întins sub sticlă, metalul e mai subțire decât lama, deci pe atât mai lat
const PORNESC = [0, .16, .3, .3], N = LAMA.length;
const masura = v => { let a = 0, p = 0; for (let i = 0; i < N; i++) { const q = v[i], w = v[(i + 1) % N]; a += q[0] * w[1] - w[0] * q[1]; p += Math.hypot(w[0] - q[0], w[1] - q[1]); } return [Math.abs(a) / 2, p]; };
const MIJLOC = (() => { let a = 0, x = 0, y = 0; for (let i = 0; i < N; i++) { const q = LAMA[i], w = LAMA[(i + 1) % N], k = q[0] * w[1] - w[0] * q[1]; a += k; x += (q[0] + w[0]) * k; y += (q[1] + w[1]) * k; } return [x / a / 3, y / a / 3]; })();
const ARIE = (([a, p]) => a + p * ASCUTIT + Math.PI * ASCUTIT ** 2)(masura(LAMA)); export const RAZA = Math.sqrt(ARIE * TURTIT / Math.PI);
const AX = (([x, y], l = Math.hypot(x, y)) => [x / l, y / l])(MIJLOC);
/* topit: 0 lamă … 1 bilă. Dă colțurile, rotunjirea și mijlocul, socotite de la mână. */
export function forma(topit) {
  const dus = moale(clamp(topit)), trag = (1 - clamp(topit)) ** 2.4, c = [MIJLOC[0] * trag, MIJLOC[1] * trag], v = LAMA.map((q, i) => { const k = moale(lin(PORNESC[i], PORNESC[i] + .7, topit)); return [lerp(q[0] - MIJLOC[0] + c[0], c[0], k), lerp(q[1] - MIJLOC[1] + c[1], c[1], k)]; });
  const [a, p] = masura(v), A = ARIE * lerp(1, TURTIT, dus); return { v, c, r: Math.max(.05, (-p + Math.sqrt(Math.max(0, p * p + 4 * Math.PI * (A - a)))) / (2 * Math.PI)) };
}

/* ---- Desenul ---- totul e o singură distanță până la suprafață: rama butonului, corpul și gâtul, unite moale. Culoarea e chiar argintul din stil.css, citit după cum se înclină suprafața. */
const VS = `#version 300 es
void main(){ gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }`;
const FS = `#version 300 es
precision highp float; out vec4 o;
uniform vec2 uRez, uV[${N}], uC, uAx; uniform float uDpr, uTopit, uR, uLipici, uAer; uniform vec3 uTurtit;   // corpul
uniform vec4 uCutie, uRama, uUnda[3], uPrag, uGat, uScris; uniform vec2 uGatR; uniform float uPer, uSuge, uPlaca;                      // marginea (mijloc, jumătăți), (colț, grosime, argintul, sticla), undele, umflătura, gâtul
vec3 argint(float u){ u = clamp(u, 0., 1.); vec3 c = mix(vec3(.984, .992, 1.), vec3(.812, .851, .878), clamp(u / .16, 0., 1.)); c = mix(c, vec3(.545, .6, .643), clamp((u - .16) / .31, 0., 1.)); c = mix(c, vec3(.361, .412, .451), clamp((u - .47) / .06, 0., 1.)); c = mix(c, vec3(.624, .678, .718), clamp((u - .53) / .27, 0., 1.)); return mix(c, vec3(.918, .945, .961), clamp((u - .8) / .2, 0., 1.)); }
vec3 inel(vec2 q){ float a = fract((degrees(atan(q.x, -q.y)) - 210.) / 360.); vec3 c = vec3(.561, .612, .651); // inelul strunjit al bilelor: conic, de la 210°
  c = mix(c, vec3(1.), clamp(a / .12, 0., 1.)); c = mix(c, vec3(.769, .808, .835), clamp((a - .12) / .12, 0., 1.)); c = mix(c, vec3(.490, .541, .580), clamp((a - .24) / .14, 0., 1.)); c = mix(c, vec3(.933, .953, .965), clamp((a - .38) / .14, 0., 1.)); c = mix(c, vec3(.667, .714, .745), clamp((a - .52) / .12, 0., 1.)); c = mix(c, vec3(.463, .514, .553), clamp((a - .64) / .14, 0., 1.)); c = mix(c, vec3(.969, .980, .988), clamp((a - .78) / .12, 0., 1.)); return mix(c, vec3(.561, .612, .651), clamp((a - .9) / .1, 0., 1.)); }
float corp(vec2 p){ if(uR <= 0.) return 1e3; vec2 z = p - uC; p = uC + vec2(uTurtit.x * z.x + uTurtit.y * z.y, uTurtit.y * z.x + uTurtit.z * z.y);
  float d = 1e9, s = 1.; for(int i = 0, j = ${N - 1}; i < ${N}; j = i, i++){ vec2 e = uV[j] - uV[i], w = p - uV[i]; float l = dot(e, e); vec2 b = w - e * clamp(l > 1e-6 ? dot(w, e) / l : 0., 0., 1.); d = min(d, dot(b, b)); bvec3 c = bvec3(p.y >= uV[i].y, p.y < uV[j].y, e.x * w.y > e.y * w.x); if(all(c) || all(not(c))) s = -s; } return s * sqrt(d) - uR; }
// marginea: distanța până la contur și locul de pe el, în pixeli, de sus din mijloc, în sensul acelor
vec2 margine(vec2 p){ vec2 q = p - uCutie.xy, a = abs(q), h = uCutie.zw - uRama.x, e = a - h; float r = uRama.x, d = length(max(e, 0.)) + min(max(e.x, e.y), 0.) - r, colt = 1.5707963 * r, sf = h.x + colt + h.y, s;
  if(e.x > 0. && e.y > 0.) s = h.x + r * atan(e.x, e.y); else s = e.y > e.x ? min(a.x, h.x) : h.x + colt + (h.y - min(a.y, h.y)); return vec2(d, q.x >= 0. ? (q.y <= 0. ? s : 2. * sf - s) : (q.y > 0. ? 2. * sf + s : 4. * sf - s)); }
float clopot(float s, float s0, float lat){ float d = abs(s - s0); d = min(d, uPer - d) / lat; return exp(-d * d); }
vec2 uneste(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return vec2(min(a, b) - h * h * k * .25, clamp(.5 + .5 * (a - b) / k, 0., 1.)); }
float gat(vec2 p){ vec2 d = uGat.zw - uGat.xy; float t = clamp(dot(p - uGat.xy, d) / max(dot(d, d), .01), 0., 1.); return length(p - uGat.xy - d * t) - mix(uGatR.x, uGatR.y, 4. * t * (1. - t)); } // gros la capete, subțire la mijloc
// x: distanța, y: cât e corp și cât ramă, z: distanța cu rama neatinsă
vec3 harta(vec2 p){ float c = corp(p); if(uGatR.x > 0.) c = min(c, gat(p)); if(uRama.y <= 0.) return vec3(c, 1., 1e3);
  vec2 m = margine(p); float ies = uPrag.y * clopot(m.y, uPrag.x, uPrag.w), intra = uSuge; for(int i = 0; i < 3; i++) if(uUnda[i].z > 0.){ float d = abs(m.y - uUnda[i].x); d = (min(d, uPer - d) - uUnda[i].y) / uUnda[i].w; d = uUnda[i].z * exp(-d * d); intra += d; ies += d * .4; }
  float zi = max(m.x, -m.x - uRama.y), r = max(m.x - ies, -m.x - uRama.y - intra); vec2 u = uneste(r, c, uLipici); return vec3(u.x, u.y, zi); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRez.y * uDpr - gl_FragCoord.y) / uDpr; const float e = .24; vec3 h; vec2 g = vec2(0.); for(int i = 0; i < 5; i++){ vec2 u = i == 0 ? vec2(0.) : i == 1 ? vec2(e, 0.) : i == 2 ? vec2(-e, 0.) : i == 3 ? vec2(0., e) : vec2(0., -e); vec3 r = harta(p + u); if(i == 0) h = r; else g += u * r.x; } g /= 2. * e * e; float um = 0.; // mijlocul și patru vecini, în buclă: scrise pe rând, placa video le compila de cinci ori
  if(uR > 0.) um = uAer * (1. - smoothstep(-2., 3.4, corp(p - vec2(.6, 1.8)))); // umbra corpului
  if(h.x > 2.){ o = vec4(0., 0., 0., um); return; }
  float l = length(g); vec2 n = g / max(l, 1e-4); float d = h.x / clamp(l, .6, 1.4), rid = max(h.z - h.x, 0.);
  float a = clamp(.5 - d * uDpr, 0., 1.), con = clamp(.5 - (d - .85) * uDpr, 0., 1.);
  // lama: fețe drepte, muchie, tăiș
  vec2 L = vec2(uAx.y, -uAx.x), r = p - uV[0]; float al = clamp(dot(r, uAx) / 27., 0., 1.), q = dot(n, L), coada = smoothstep(.3, .8, dot(n, uAx)), lum = smoothstep(-.12, .12, q);
  vec3 lama = mix(argint(mix(.5, .6, al)) * mix(.62, .4, smoothstep(0., .5, al)) + .22 * smoothstep(.62, 1., al), argint(.3 * al * al), lum); lama = mix(lama, mix(argint(.42), argint(.12), lum), coada);
  lama = mix(lama, vec3(1.), .85 * (1. - smoothstep(.35, .9, l)) * (1. - coada)); lama = mix(lama, vec3(1.), .55 * smoothstep(-1.1, -.2, d) * (1. - lum) * (1. - coada));
  // metalul moale: plat la mijloc, rotund la margine; pe plat se vede orizontul întunecat, pe margini lumina
  float t = 1. - clamp(-d / min(5.2, max(uR * .5, 3.)), 0., 1.); t = t * t * (1.6 - .6 * t); vec2 nn = n * t; vec2 m = uRama.x > 0. ? margine(p) : vec2(0.);
  float adanc = uRama.w * smoothstep(-uRama.y + 1., -uRama.y - 4., m.x); // cât e sub sticlă
  float lat = abs(nn.x); vec3 lic = argint(clamp(.5 + .5 * nn.y, .0, 1.)); // marginea: argintul butonului, rotunjit
  lic = mix(lic, vec3(.80, .85, .89), .75 * smoothstep(.45, .95, lat)); lic = mix(lic, vec3(1.), smoothstep(.45, .8, dot(nn, vec2(-.5, -.87))));
  vec2 z = (p - uC) / max(uR, 1.); float oriz = z.y - .10 + .16 * z.x * z.x; // mijlocul e plat și oglindește camera: sus cerul, o linie de orizont ușor boltită, jos podeaua
  vec3 crom = oriz < 0. ? mix(vec3(.64, .69, .735), vec3(.965, .98, .99), smoothstep(-.04, -.72, oriz)) : mix(mix(vec3(.26, .305, .345), vec3(.585, .635, .675), uPlaca), vec3(.82, .85, .875), smoothstep(0., .72, oriz));
  // pe fâșia unde stau literele oglindește întunericul: albul lor se citește mai bine pe metal decât pe sticlă
  vec2 tx = abs(p - uScris.xy) - uScris.zw; float scris = uRama.w * (1. - smoothstep(0., 4.5, length(max(tx, 0.)) + min(max(tx.x, tx.y), 0.) + 1.)); vec3 noapte = oriz < 0. ? mix(vec3(.27, .315, .36), vec3(.40, .45, .495), smoothstep(-.1, -.9, oriz)) : mix(vec3(.10, .13, .16), vec3(.31, .365, .415), smoothstep(0., .9, oriz));
  lic = mix(mix(crom, noapte, scris), lic, smoothstep(.10, .60, t) * (1. - .55 * scris)); lic = mix(lic, vec3(1.), .9 * (1. - scris) * (1. - smoothstep(.0, 1., length((z - vec2(-.38, -.50)) * mat2(.82, -.57, .57, .82) * vec2(4.2, 9.)))));
  vec3 cc = mix(lic, lama, 1. - smoothstep(.0, .55, uTopit));
  // rama: în repaus chiar argintul ei din CSS; unde s-a umflat, prinde aceeași lumină ca metalul moale
  if(uRama.y > 0.){ float viu = smoothstep(0., 3., rid); vec3 rr = uRama.z < .5 ? argint(mix((p.y - uCutie.y + uCutie.w) / (2. * uCutie.w), .5 + .5 * nn.y, viu * .7)) : mix(uRama.z < 1.5 ? inel(p - uCutie.xy) : mix(vec3(.294, .345, .384), vec3(.875, .910, .933), smoothstep(-1.6, -.6, m.x)), argint(.5 + .5 * nn.y), viu * .8);
    cc = mix(rr, cc, smoothstep(.25, .85, h.y)); float vad = smoothstep(.06, .7, rid); a *= vad; con *= vad; }
  float f = max(a, con * mix(mix(.55, .95, smoothstep(.05, .6, h.y)), .5, uPlaca)); vec3 col = mix(vec3(.02, .035, .05), cc, a / max(f, 1e-4)); o = vec4(col * f, f + um * (1. - f)); }`;

const NIMIC = [-1e4, -1e4, 0, 0];
/* Un singur context, o singură pânză. Fără context (placa video lipsește sau l-a pierdut) rămâne lama, care e nativă. */
export function pictor() {
  const panza = document.createElement('canvas'); panza.className = 'mt-panza'; panza.width = panza.height = 64; const g = panza.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'default' }); if (!g) return null;
  const U = {}, P = g.createProgram(), paralel = g.getExtension('KHR_parallel_shader_compile'); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); g.attachShader(P, x); } g.linkProgram(P);
  const gata = () => !paralel || g.getProgramParameter(P, paralel.COMPLETION_STATUS_KHR);
  const leaga = () => { if (!g.getProgramParameter(P, g.LINK_STATUS)) { if (!g.isContextLost()) console.error(g.getProgramInfoLog(P)); return false; } g.useProgram(P); for (const n of ['uRez', 'uV', 'uC', 'uAx', 'uDpr', 'uTopit', 'uR', 'uLipici', 'uAer', 'uTurtit', 'uCutie', 'uRama', 'uUnda', 'uPrag', 'uGat', 'uGatR', 'uPer', 'uSuge', 'uPlaca', 'uScris']) U[n] = g.getUniformLocation(P, n); g.uniform2f(U.uAx, ...AX); return true; };
  /* s: { dpr, w, h, v, c, r, topit, turtit, lipici, aer, cutie, rama, per, unde, prag, gat, gatR } */
  function deseneaza(s) {
    g.viewport(0, 0, Math.round(s.w * s.dpr), Math.round(s.h * s.dpr)); g.uniform2f(U.uRez, s.w, s.h); g.uniform1f(U.uDpr, s.dpr); g.uniform2fv(U.uV, s.v.flat()); g.uniform2f(U.uC, ...s.c); g.uniform1f(U.uTopit, s.topit); g.uniform1f(U.uR, s.r); g.uniform1f(U.uLipici, s.lipici); g.uniform1f(U.uAer, s.aer); g.uniform3f(U.uTurtit, ...s.turtit);
    g.uniform4f(U.uCutie, ...s.cutie); g.uniform4f(U.uRama, ...s.rama); g.uniform1f(U.uPer, s.per); g.uniform1f(U.uSuge, s.suge || 0); g.uniform1f(U.uPlaca, s.placa || 0); g.uniform4f(U.uScris, ...(s.scris || NIMIC)); g.uniform4fv(U.uUnda, s.unde); g.uniform4f(U.uPrag, ...s.prag); g.uniform4f(U.uGat, ...s.gat); g.uniform2f(U.uGatR, ...s.gatR); g.disable(g.SCISSOR_TEST); g.clear(g.COLOR_BUFFER_BIT);
    if (s.r && !s.unde[2] && !s.unde[6] && !s.unde[10] && s.prag[1] < .05 && !s.gatR[0] && !(s.suge > .05)) { const D = s.dpr, L = Math.ceil(68 * D); g.enable(g.SCISSOR_TEST); g.scissor(Math.floor(s.c[0] * D - L / 2), Math.floor((s.h - s.c[1]) * D - L / 2), L, L); } // rama stă: se socotește doar pătratul bilei
    g.drawArrays(g.TRIANGLES, 0, 3);
  }
  return { panza, g, gata, leaga, deseneaza };
}

/* ---- Unde se topește ---- doar unde e metal. gazda: în ce stă desenul; langa: după care piesă se pune (altfel la capăt); gros: rama; iese: cu cât e rama în afara cutiei; scris: ce litere sau semne stau pe ea; pal: 0 argintul butonului, 1 inel strunjit, 2 rama ecranului mic. */
const TINTE = [
  { s: '.bobita,.cheie', scris: 'svg', pal: 1, sticla: 1, gros: h => h * .11 },
  { s: 'a .sb-bila', scris: 'span,svg', pal: 1, sticla: 1, gros: h => h * .11 }, // „@” și telefonul din subsol; cât sunt doar text de umplutură, fără link, lama rămâne lamă
  { s: '.buton', scris: '[data-t]', pal: 0, sticla: 1, gros: () => 5 },
  { s: '.fanta', gazda: '.cod-limba', scris: 'b', pal: 2, sticla: 1, gros: () => 4, iese: 4, colt: 13 },
  { s: '.tava', placa: true },
  { s: '.jc-tasta', cerc: 'i', langa: 'i', scris: 'svg', pal: 1, sticla: .8, gros: h => h * .07, roteste: true },
];
const TOATE = TINTE.map(t => t.s).join(), MARGINE = 26, APROAPE = 20, CADRE = 10; // px în jurul butonului; de unde simte rama vârful; câte imagini are ascuțirea
const PLIN = Math.log(1.8) / 2; // întinderea cea mai mare: de 1,8 ori mai lungă decât lată

export function metal() {
  const rad = document.documentElement, pi = pictor(); if (!pi) return null; const { panza } = pi, geam = document.createElement('mt-geam'); geam.className = 'mt-panza'; geam.setAttribute('aria-hidden', 'true'); geam.append(panza); // geamul taie din pânză cât îi trebuie butonului: pânza are mereu aceeași mărime, fiindcă redimensionarea ei oprea pagina 2–40 ms
  let gata = false, cadru = 0, ta = 0, rest = 9, dpr = 1, marit = 0, veghe = 0, lista = null, listaT = 0, elem = null, purta = null, aratat = 0, jos = 0;
  const m = { x: 0, y: 0, vx: 0, vy: 0, t: 0, in: false };
  const c = { t: null, el: null, gz: null, fel: '', w: 0, h: 0, viu: false }; // ținta de acum: fel = 'prag' (vârful e aproape), 'in', 'iese'
  const topit = { v: 0, d: 0 }, bila = { x: 0, y: 0, vx: 0, vy: 0 }, def = { a: 0, b: 0, da: 0, db: 0 }, apas = { v: 0, d: 0 }, umfla = { v: 0, d: 0, s: 0 }, fir = { t: -1, s: 0 }, unde = [0, 1, 2].map(() => ({ s: 0, t: 0, a: 0 })), U = new Float32Array(12);

  /* Pregătirea: programul se compilează în alt fir, iar pânza se face de la început cât cel mai mare buton și se desenează o dată, cât pagina stă. */
  const pregateste = () => { if (!pi.gata()) return setTimeout(pregateste, 20); if (!pi.leaga()) return; let W = 64, H = 64; for (const t of TINTE) for (const el of document.querySelectorAll(t.s)) { const [, , , w, h] = cat(t, el); W = Math.max(W, w); H = Math.max(H, h); } W *= 1.25; incape(W, H); const f = forma(1); pi.deseneaza({ dpr, w: W, h: H, ...f, topit: 1, turtit: [1, 0, 1], lipici: 1, aer: 0, cutie: [0, 0, 1, 1], rama: [1, 1, 0, 0], per: 8, unde: U, prag: [0, 0, 0, 1], gat: [0, 0, 0, 0], gatR: [0, 0] }); pi.g.flush(); gata = true; };
  panza.addEventListener('webglcontextlost', e => { e.preventDefault(); gata = false; lasa(); });

  /* Locul butonului: cutia lui în pixelii lui, plus cum se ajunge de la ecran la ei (mărime, rotire) */
  const cat = (t, el) => { const gz = t.gazda ? el.querySelector(t.gazda) : el, k = t.cerc ? gz.querySelector(t.cerc) : gz, w = k.offsetWidth + 2 * (t.iese || 0), h = k.offsetHeight + 2 * (t.iese || 0), loc = x => Math.ceil((x + 2 * MARGINE) / 4) * 4; return [gz, w, h, loc(w), loc(h)]; }; // multiplu de 4: la orice densitate cade pe pixeli întregi
  function incape(w, h) { dpr = Math.min(devicePixelRatio || 1, 2); const pw = Math.max(panza.width, Math.round(w * dpr)), ph = Math.max(panza.height, Math.round(h * dpr)); if (pw !== panza.width || ph !== panza.height || dpr !== marit) { marit = dpr; panza.width = pw; panza.height = ph; panza.style.cssText = `width:${pw / dpr}px;height:${ph / dpr}px`; } }
  function gaseste(t, el) {
    const [gz, w, h, W, H] = cat(t, el); Object.assign(c, { t, el, gz, w, h, W, H });
    c.gros = t.gros ? t.gros(h) : 0; c.colt = Math.min(w, h, t.colt ? (t.colt + (t.iese || 0)) * 2 : 1e4) / 2 - .01; c.hx = w / 2 - c.colt; c.hy = h / 2 - c.colt; c.sfert = c.hx + Math.PI / 2 * c.colt + c.hy; c.per = 4 * c.sfert; loculLui(); c.scris = null; if (t.scris) { const z = [...gz.querySelectorAll(t.scris)].find(e => getComputedStyle(e).opacity > .3); if (z) { const q = z.getBoundingClientRect(), [x, y] = inauntru(q.left + q.width / 2, q.top + q.height / 2); c.scris = [x, y, q.width / 2 / c.k, Math.min(q.height / c.k, parseFloat(getComputedStyle(z).fontSize) * (z.matches('svg') ? 9 : .95)) / 2]; } }
  }
  function loculLui() {
    const r = c.gz.getBoundingClientRect(); c.u = 0; if (c.t.roteste) for (let e = c.gz; e && !e.matches('footer'); e = e.parentElement) { const x = getComputedStyle(e).transform; if (x !== 'none') { const z = new DOMMatrix(x); c.u -= Math.atan2(z.b, z.a); } }
    c.k = c.t.roteste ? 1 : r.width / c.gz.offsetWidth || 1; c.mx = r.left + r.width / 2; c.my = r.top + r.height / 2; }
  const inauntru = (x, y) => { const dx = (x - c.mx) / c.k, dy = (y - c.my) / c.k, s = Math.sin(c.u), q = Math.cos(c.u); return [dx * q - dy * s, dx * s + dy * q]; }; // de la mijlocul butonului

  function locul(x, y) { // cel mai apropiat loc de pe contur: [distanța pe el, cât de departe e (minus = înăuntru)]
    const ax = Math.abs(x), ay = Math.abs(y), ex = ax - c.hx, ey = ay - c.hy, colt = Math.PI / 2 * c.colt, d = Math.hypot(Math.max(ex, 0), Math.max(ey, 0)) + Math.min(Math.max(ex, ey), 0) - c.colt; let s = ex > 0 && ey > 0 ? c.hx + c.colt * Math.atan2(ex, ey) : ey > ex ? Math.min(ax, c.hx) : c.hx + colt + (c.hy - Math.min(ay, c.hy));
    s = x >= 0 ? (y <= 0 ? s : 2 * c.sfert - s) : (y > 0 ? 2 * c.sfert + s : 4 * c.sfert - s); return [s, d]; }
  function punct(s) { // invers
    s = ((s % c.per) + c.per) % c.per; const k = Math.floor(s / c.sfert), z = s - k * c.sfert, u = k % 2 ? c.sfert - z : z, colt = Math.PI / 2 * c.colt; let x, y;
    if (u < c.hx) { x = u; y = c.hy + c.colt; } else if (u < c.hx + colt) { const a = (u - c.hx) / c.colt; x = c.hx + c.colt * Math.sin(a); y = c.hy + c.colt * Math.cos(a); } else { x = c.hx + c.colt; y = c.hy - (u - c.hx - colt); } return [k < 2 ? x : -x, k === 0 || k === 3 ? -y : y]; }

  const unda = (s, a) => { const w = unde.reduce((x, q) => q.a * Math.exp(-q.t / .13) < x.a * Math.exp(-x.t / .13) ? q : x); w.s = s; w.t = 0; w.a = a; };
  /* Pânza se mută în butonul de sub mână. Marginea ei cade pe pixeli întregi, altfel rama desenată ar fi mai moale decât cea adevărată. */
  function pune() {
    incape(c.W, c.H);
    let ox = -(c.t.iese || 0), oy = ox; if (c.t.cerc) { ox = (c.gz.offsetWidth - c.w) / 2; oy = (c.gz.offsetHeight - c.h) / 2; } ox -= (c.W - c.w) / 2; oy -= (c.H - c.h) / 2; // mijlocul pânzei e mijlocul butonului
    if (!c.u && c.k === 1) { const r = c.gz.getBoundingClientRect(); ox += Math.round((r.left + ox) * dpr) / dpr - (r.left + ox); oy += Math.round((r.top + oy) * dpr) / dpr - (r.top + oy); }
    c.dx = (c.t.cerc ? (c.gz.offsetWidth - c.w) / 2 : -(c.t.iese || 0)) + c.w / 2 - ox; c.dy = (c.t.cerc ? (c.gz.offsetHeight - c.h) / 2 : -(c.t.iese || 0)) + c.h / 2 - oy;
    geam.style.cssText = `left:${ox}px;top:${oy}px;width:${c.W}px;height:${c.H}px`; if (geam.parentNode !== c.gz) { const l = c.t.langa && c.gz.querySelector(c.t.langa); if (l) l.after(geam); else c.gz.append(geam); }
  }
  const lasa = () => { if (c.gz) { c.el.classList.remove('mt-viu'); geam.remove(); } c.t = c.el = c.gz = null; c.fel = ''; c.viu = false; umfla.v = umfla.d = 0; fir.t = -1; for (const q of unde) q.a = 0; };

  function schimba(t, el) { // mâna a trecut pe altceva
    const eraIn = c.fel === 'in'; if (eraIn && c.el === el) return;
    if (t) { // intră
      const px = bila.x, py = bila.y, cx = c.mx, cy = c.my, k0 = c.k, u0 = c.u; if (c.el !== el) { lasa(); gaseste(t, el); pune(); } else loculLui(); const [x, y] = inauntru(m.x, m.y);
      if (eraIn && !u0 && !c.u) { bila.x = (px * k0 + cx - c.mx) / c.k; bila.y = (py * k0 + cy - c.my) / c.k; } else { const f = forma(clamp(topit.v)); bila.x = x + f.c[0]; bila.y = y + f.c[1]; bila.vx = m.vx * 1e3 / c.k; bila.vy = m.vy * 1e3 / c.k; }
      c.fel = 'in'; fir.t = -1; if (c.gros) unda(locul(x - m.vx * 8, y - m.vy * 8)[0], 1.6 + 1.6 * clamp(Math.hypot(m.vx, m.vy) / 1.2));
    } else if (eraIn) { c.fel = 'iese'; c.el.classList.remove('mt-viu'); c.viu = false; if (c.gros) { loculLui(); fir.s = locul(...inauntru(m.x, m.y))[0]; fir.t = 0; } }
    cere();
  }
  function cauta(el) { const e = el?.closest?.(TOATE); if (!e || e.closest('[inert],[data-stare=pleaca] .buton')) return [null, null]; return [TINTE.find(t => e.matches(t.s)), e]; }
  function langa() { // vârful se apropie de o ramă: aceea începe să se umfle spre el
    const t = performance.now(); if (!lista || t - listaT > 400) { listaT = t; lista = []; for (const q of TINTE) if (q.gros) for (const el of document.querySelectorAll(q.s)) { const r = el.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < innerHeight && !el.closest('[inert],.bobita')) lista.push([q, el, r]); } }
    let b = null, bd = APROAPE; for (const q of lista) { const r = q[2], d = Math.hypot(Math.max(r.left - m.x, 0, m.x - r.right), Math.max(r.top - m.y, 0, m.y - r.bottom)); if (d < bd) { bd = d; b = q; } } return b;
  }

  /* Arcurile, rezolvate exact (nu în pași), deci la fel de liniștite la 60, la 120 de cadre și după o pauză. */
  function arc(s, k, tinta, w, z, dt, d = 'd') { const x = s[k] - tinta, v = s[d]; if (z >= 1) { const j = v + w * x, e = Math.exp(-w * dt); s[k] = tinta + (x + j * dt) * e; s[d] = (v - w * j * dt) * e; } else { const q = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), a = (v + z * w * x) / q, si = Math.sin(q * dt), co = Math.cos(q * dt), X = e * (x * co + a * si); s[k] = tinta + X; s[d] = e * q * (a * co - x * si) - z * w * X; } }

  /* Lama nativă, din bilă înapoi, câte o imagine. Se pune doar pe piesa de sub mână: pusă pe toată pagina, fiecare imagine ar recalcula stilul a sute de elemente. */
  const arata = n => { const e = n && elem && elem !== rad && !elem.matches('input,textarea') ? elem : null; if (purta && purta !== e) purta.removeAttribute('data-mt'); if (e && (e !== purta || n !== aratat)) e.dataset.mt = n; purta = e; aratat = n; };
  function clipa(acum) {
    cadru = 0; const dt = clamp((acum - ta) / 1e3, .001, .05); ta = acum; const inv = performance.now() - m.t, merge = inv < 34; if (!merge) { m.vx *= .5; m.vy *= .5; }
    if (c.el && !c.el.isConnected) lasa();
    let fuge = false; if (c.el && gata && (acum < veghe || acum > c.stat)) { const x = c.mx, y = c.my, u = c.u; loculLui(); fuge = Math.abs(c.mx - x) + Math.abs(c.my - y) + Math.abs(c.u - u) * 40 > .04; c.stat = fuge ? 0 : acum + 90; } // locul butonului se citește la fiecare cadru doar când pagina se mișcă; altfel, de zece ori pe secundă
    if (c.fel === 'in') { const [x, y] = inauntru(m.x, m.y); if (c.gros ? locul(x, y)[1] > 1 : Math.abs(x) > c.w / 2 || Math.abs(y) > c.h / 2) { const e = document.elementFromPoint(m.x, m.y), [q, el] = cauta(e); if (el !== c.el) { elem = e; schimba(q, el); } } } // butonul a fugit de sub mână (derulare, rotire): nu așteptăm evenimentul browserului
    const inB = c.fel === 'in';
    arc(topit, 'v', inB ? 1 : 0, inB ? 23 : 20, 1, dt); if (!inB && topit.v < .012) topit.v = topit.d = 0; const T = clamp(topit.v);
    arc(apas, 'v', jos ? 1 : 0, 40, .55, dt); let viu = Math.abs(topit.d) > .05 || Math.abs(topit.v - (inB ? 1 : 0)) > .004 || Math.abs(apas.v - jos) > .01 || Math.abs(apas.d) > .1 || inv < 50 || fuge;
    const n = inB ? 0 : Math.round(T * CADRE); arata(n);
    if (c.el && gata) {
      const pas = merge ? Math.min(dt * 1e3, 17) : 0, [hx, hy] = inauntru(m.x + clamp(m.vx * pas, -26, 26), m.y + clamp(m.vy * pas, -26, 26)), f = forma(T); let R = 0, corp = null, turtit = [1, 0, 1], lipici = 1, suge = 0;
      const [hs, hd] = c.gros ? locul(hx, hy) : [0, 1e3];
      if (inB) { // bila: grea, vine după mână, cu o singură trecere mică peste
        let tx = hx + f.c[0], ty = hy + f.c[1]; R = f.r; if (c.gros) { const loc = Math.min(c.w, c.h) / 2 - c.gros, K = lerp(1, Math.min(1, loc * .54 / RAZA), T); suge = Math.PI * RAZA * RAZA * (1 - K * K) / c.per; R *= K; } R *= 1 + .20 * apas.v; // în piesele mici, o parte din metal intră în inel, care se îngroașă cu exact atât
       
        if (c.gros) { const [s, d] = locul(tx, ty), peste = (d + c.gros + R * .62) * moale(lin(.25, .9, T)); if (peste > 0) { const [px, py] = punct(s), L = Math.hypot(tx - px, ty - py) || 1, sg = d < 0 ? 1 : -1; tx += (tx - px) / L * peste * sg; ty += (ty - py) / L * peste * sg; } } // nu iese prin ramă: se lipește de ea
        const o = { v: bila.x, d: bila.vx }, q = { v: bila.y, d: bila.vy }; arc(o, 'v', tx, 62, .74, dt); arc(q, 'v', ty, 62, .74, dt); bila.x = o.v; bila.vx = o.d; bila.y = q.v; bila.vy = q.d; const lb = moale(lin(.1, .7, T)), x = lerp(tx, bila.x, lb), y = lerp(ty, bila.y, lb);
        const V = Math.hypot(bila.vx, bila.vy), A = PLIN * clamp(V / 900) * lb, co = V > 1 ? bila.vx / V : 1, si = V > 1 ? bila.vy / V : 0; arc(def, 'a', A * (co * co - si * si), 58, .5, dt, 'da'); arc(def, 'b', A * 2 * co * si, 58, .5, dt, 'db'); let E = Math.hypot(def.a, def.b); const kE = E > PLIN ? PLIN / E : 1, ea = def.a * kE, eb = def.b * kE; E *= kE; const ch = Math.cosh(E), sh = E > 1e-5 ? Math.sinh(E) / E : 1; turtit = [ch - ea * sh, -eb * sh, ch + ea * sh]; // aria rămâne aceeași: cât se lungește, atât se îngustează
        const dx = x - f.c[0], dy = y - f.c[1]; corp = { v: f.v.map(q => [q[0] + dx, q[1] + dy]), c: [x, y] }; lipici = 1.5 + 6.5 * lin(.2, .8, T); viu ||= Math.abs(bila.x - tx) + Math.abs(bila.y - ty) > .08 || V > 2 || Math.abs(def.da) + Math.abs(def.db) > .02 || E > .004;
      }
      let ies = 0; if (c.fel === 'prag') { ies = 4.2 * moale(1 - clamp(hd / APROAPE)); umfla.s = hs; } arc(umfla, 'v', ies, 34, .7, dt); viu ||= Math.abs(umfla.v - ies) > .03 || Math.abs(umfla.d) > .5; // rama se umflă spre vârf cât se apropie, apoi se trage la loc
      // gâtul: volumul lui e dat, deci cu cât e mai lung e mai subțire; când e mai lung decât propriul ocol, se rupe
      let gat = [0, 0, 0, 0], gr = [0, 0]; if (fir.t >= 0) { fir.t += dt; const [px, py] = punct(fir.s), L = Math.hypot(hx - px, hy - py), gros = 8.6 / Math.sqrt(Math.max(L, 5)) * (1 - lin(.03, .15, fir.t)); if (L > 2 * Math.PI * gros || hd < -2) { fir.t = -1; unda(fir.s, 2.6); umfla.s = fir.s; umfla.v = Math.max(umfla.v, 3.6); umfla.d = 0; } else { gat = [px, py, hx, hy]; gr = [3.8, gros]; lipici = 7; } viu = true; }
      for (let i = 0; i < 3; i++) { const q = unde[i]; q.t += dt; const a = q.a * Math.exp(-q.t / .13) * lin(0, .03, q.t); if (q.a && a < .05 && q.t > .05) q.a = 0; if (q.a) viu = true; U.set([q.s, 560 * q.t, q.a ? a : 0, 12 + 34 * q.t], i * 4); }
      const P = q => [q[0] + c.dx, q[1] + c.dy]; if (viu || rest < 3) pi.deseneaza({ dpr, w: c.W, h: c.H, v: (corp ? corp.v : f.v).map(P), c: corp ? P(corp.c) : [0, 0], r: corp ? R : 0, topit: T, turtit, lipici, aer: c.t.placa ? .38 : .5, placa: c.t.placa ? T : 0, scris: c.scris && [c.scris[0] + c.dx, c.scris[1] + c.dy, c.scris[2], c.scris[3]], cutie: [c.dx, c.dy, c.w / 2, c.h / 2], rama: [c.colt, c.gros, c.t.pal || 0, c.t.sticla || 0], per: c.per, suge, unde: U, prag: [umfla.s, umfla.v, 0, 13], gat: [gat[0] + c.dx, gat[1] + c.dy, gat[2] + c.dx, gat[3] + c.dy], gatR: gr });
      if (inB && !c.viu) { c.viu = true; c.el.classList.add('mt-viu'); }
      window.__mt = { fel: c.fel, T, n, x: corp?.c[0], y: corp?.c[1], R, raport: Math.exp(2 * Math.min(PLIN, Math.hypot(def.a, def.b))) };
      if (!viu && (c.fel === 'iese' || c.fel === 'prag' && hd > APROAPE)) lasa();
    }
    rest = viu ? 0 : rest + 1; if (rest < 3 || c.fel === 'in' && acum < veghe) cadru = requestAnimationFrame(clipa); // după o derulare sau un clic, butonul poate pleca singur: încă o secundă îl urmărim, fără să desenăm
  }
  const pazeste = () => { veghe = performance.now() + 1000; };
  const cere = () => { if (!cadru) { if (rest >= 3) ta = performance.now() - 8; rest = Math.min(rest, 2); cadru = requestAnimationFrame(clipa); } };

  function misca(e) {
    if (e.pointerType === 'touch' || !rad.classList.contains('mt')) return; const t = e.timeStamp || performance.now(), d = t - m.t;
    if (e.type === 'pointermove') { if (d > 0) { if (m.in && d < 60) { const k = 1 - Math.exp(-d / 9); m.vx = lerp(m.vx, (e.clientX - m.x) / d, k); m.vy = lerp(m.vy, (e.clientY - m.y) / d, k); } else m.vx = m.vy = 0; m.t = t; } m.x = e.clientX; m.y = e.clientY; m.in = true; }
    if (!gata) return; if (e.target !== elem) { elem = e.target; const [q, el] = cauta(elem); if (q || c.fel === 'in') schimba(q, el); arata(c.fel === 'in' ? 0 : Math.round(clamp(topit.v) * CADRE)); }
    if (c.fel !== 'in' && e.type === 'pointermove') { const b = langa(); if (b && b[1] !== c.el && (c.fel !== 'iese' || rest > 2)) { lasa(); gaseste(b[0], b[1]); pune(); c.fel = 'prag'; } else if (b && c.fel === 'iese' && fir.t < 0) c.fel = 'prag'; }
    if (c.fel) cere();
  }
  const pleaca = () => { elem = null; m.in = false; jos = 0; if (c.fel === 'in') schimba(null, null); }, apasa = e => { if (e.pointerType === 'touch' || c.fel !== 'in') return; jos = 1; pazeste(); if (c.gros) unda(locul(...inauntru(m.x, m.y))[0], 4.4); cere(); }, ridica = () => { if (jos) { jos = 0; cere(); } }; // apăsată, bila se lățește sub deget și rama primește o undă
  const reia = () => { pazeste(); lista = null; if (c.fel === 'in') { elem = document.elementFromPoint(m.x, m.y); const [q, el] = cauta(elem); if (el !== c.el) schimba(q, el); else { gaseste(c.t, c.el); pune(); cere(); } } else if (c.fel) lasa(); }; // pagina s-a mișcat sub mână
  addEventListener('pointermove', misca, { passive: true }); document.addEventListener('pointerover', misca, { passive: true }); rad.addEventListener('pointerleave', pleaca); addEventListener('blur', pleaca); addEventListener('pointerdown', apasa, { passive: true, capture: true }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, ridica, { passive: true, capture: true });
  addEventListener('scroll', reia, { passive: true }); addEventListener('resize', reia); new MutationObserver(reia).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-stare', 'inert'] });
  pregateste(); return { stop: lasa };
}
