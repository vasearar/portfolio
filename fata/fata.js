import * as THREE from 'three';
import { creeazaStele } from './stele.js';
import { creeazaZbor, uniformeZbor, INDOAIE } from './zbor.js';
import { citesteModel } from './model.js';

/* Fata în crom, ca modul. Pagina care o folosește îi dă un canvas și căile fișierelor; modulul nu știe nimic despre butoane sau texte.
     const f = await creeazaFata(canvas, { model, texturi }); // sau fisiere: { model, poza, lateral, lumina }, promisiuni de Blob: fiecare e prelucrat cum sosește
     await f.porneste('montaj');     // apariția; promisiunea se încheie la ultimul cadru
     f.sari();                       // „Skip”: montajul se duce repede și lin până la capăt
     f.tinta(6, -3);                 // unde privește, în grade (dreapta/stânga, sus/jos); ajunge acolo lin
     f.incadrare({ x: .2, y: 0, zoom: 1 }); // locul ei pe ecran, în jumătăți de ecran
     f.pauza(true);                  // când nu se vede, nu desenează nimic
     lumina: true                    // cu intro-ul din rasarit.js: tuburile de lumină în locul liniilor, care nici nu se mai construiesc
   fix(u, s) + aparitii.montaj(t) + randeaza() dau o stare fixă, pentru capturi. */
export async function creeazaFata(canvas, { model = './fata/', texturi = './fata/', redus = matchMedia('(prefers-reduced-motion: reduce)').matches, fix: FIX = false, faraPoza = false, laCadru = null, fisiere = {}, lumina = false } = {}) {
canvas.style.visibility = 'hidden'; // până e gata; altfel ar acoperi pagina cu negru
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // culorile sunt deja cele de pe ecran
const scena = new THREE.Scene(), { clamp, lerp, degToRad, radToDeg } = THREE.MathUtils;

/* Camera pozei: de jos, la 15°. Aceleași măsuri ca în model 3d/v4/blender/comun.py. */
const E0 = degToRad(15), D0 = 1.1, JUM = .16416, centru = new THREE.Vector3(0, Math.cos(E0), Math.sin(E0)).multiplyScalar(-226 * .285e-3);
const asaza = c => { c.position.set(0, -Math.sin(E0), Math.cos(E0)).multiplyScalar(D0).add(centru); c.lookAt(centru); c.updateMatrixWorld(); return c; };
const poza = asaza(new THREE.PerspectiveCamera(2 * radToDeg(Math.atan(JUM / D0)), 16 / 9, .05, 6)), cam = asaza(poza.clone());

/* Șase lumini. Împart între ele direcțiile din care vine lumina, deci aprinse toate dau exact lumina din poză. */
const LUMINI = [[-.62, .10], [.62, .10], [0, .80], [0, .08], [-.75, -.55], [.75, -.55]], N = LUMINI.length;
/* Imaginile se decodează în afara firului paginii, apoi urcă pe placă și ies din memorie. Dacă placa video pierde totul, se decodează din nou din fișierul comprimat. */
let context = 0; const TEX = [], decodeaza = async f => { try { return await createImageBitmap(f, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); } catch { const i = new Image(), u = URL.createObjectURL(f); i.src = u; await i.decode(); URL.revokeObjectURL(u); return i; } };
const textura = gri => { const t = new THREE.Texture(); if (gri) t.format = THREE.RedFormat; t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return t; };
const urca3D = async (t, f) => { const c = context, b = await decodeaza(f); if (c === context) { t.image = b; t.needsUpdate = true; renderer.initTexture(t); } b.close?.(); };
const tex = async (f, gri) => { const t = textura(gri); TEX.push([t, f]); await urca3D(t, f); return t; };
let intreg = true; const pierdut = () => { context++; intreg = false; }, revenit = () => { const c = ++context; Promise.allSettled(TEX.map(x => urca3D(...x))).then(() => { if (c === context) { intreg = true; ultima = ''; } }); };
canvas.addEventListener('webglcontextlost', pierdut); canvas.addEventListener('webglcontextrestored', revenit);
const stele = creeazaStele(poza);
const U = { ...stele.uniforme, ...uniformeZbor(), uDet: { value: null }, uDetal: { value: 0 },
  uLum: { value: null }, uPoza: { value: null }, uLat: { value: null },
  uPV: { value: new THREE.Matrix4().multiplyMatrices(poza.projectionMatrix, poza.matrixWorldInverse) }, uCam: { value: poza.position.clone() },
  uFin: { value: 1 }, uPut: { value: new Array(N).fill(1) }, uAmb: { value: 1 }, uFas: { value: new THREE.Vector3(0, 0, .16) },
  uT: { value: 0 }, uLin: { value: 0 }, uLinA: { value: 0 }, uCreste: { value: 1 }, uDpr: { value: 1 }, uPlin: { value: 1 }, uPx: { value: 1e-4 }, uRez: { value: new THREE.Vector2(1, 1) }, uSpate: { value: 1 }, uDus: { value: 0 }, uInalt: { value: 0 }, uMij: { value: new THREE.Vector2(0, 0) }, uDrept: { value: 1 }, uLuciu: { value: .6 },
  uRaza: { value: new THREE.Vector4(0, -1, .004, 0) }, uUsa: { value: new THREE.Vector3(4, 1, 0) }, uSoare: { value: 0 },
};
const FUNDAL = `uniform vec2 uRez, uMij; uniform float uSpate, uSoare; float departe(){ return length((gl_FragCoord.xy / uRez * 2. - 1. - uMij - vec2(0., .05)) * vec2(.8, 1.)); }
  vec3 soare(float d){ return vec3(.085,.165,.255) * exp(-d * d * 2.8) * uSoare; } // doar în intro: lumina care se aprinde în spatele ei
  vec3 fundal(){ float d = departe(); vec3 c = mix(vec3(.026,.029,.031), vec3(.046,.056,.062), exp(-d * d * 2.2) * uSpate) + soare(d); return c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233))) * 43758.5453) - .5) * .006; }`;
const comun = `
  uniform sampler2D uLum, uPoza, uLat, uDet; uniform samplerCube uCer; uniform mat3 uCerR; uniform vec3 uClip; uniform float uDetal; uniform float uFin, uAmb, uLin, uLinA, uPlin, uPut[${N}]; uniform vec3 uFas;
  const vec3 DR = vec3(1.,0.,0.), SU = vec3(0.,${Math.cos(E0).toFixed(6)},${Math.sin(E0).toFixed(6)}), FA = vec3(0.,${(-Math.sin(E0)).toFixed(6)},${Math.cos(E0).toFixed(6)});
  varying vec3 vW, vN, vP, vNr; varying vec4 vRef; varying vec4 vC; varying vec2 vUv;
  vec2 sfera(vec3 r){ vec3 h = normalize(r + FA); return vec2(dot(h, DR), dot(h, SU)); }
  float castig(vec2 h){ // cât din lumină e aprinsă pe direcția asta; 1 când toate sunt aprinse
    float s = 0., t = 0.; vec2 c[${N}]; ${LUMINI.map((l, i) => `c[${i}] = vec2(${l[0].toFixed(3)}, ${l[1].toFixed(3)});`).join(' ')}
    for(int i = 0; i < ${N}; i++){ vec2 d = h - c[i]; float w = exp(-dot(d, d) * 7.); s += w * uPut[i]; t += w; } return s / t;
  }
  float fasie(vec2 h, float asp){ float d = abs(h.x - uFas.x - h.y * .12); return uFas.y * (1. - smoothstep(uFas.z * (.35 - asp), uFas.z * (1. + asp * 2.), d)) * (1. - smoothstep(.75, 1., abs(h.y))); }
  float umple(vec3 p){ return smoothstep(0., .55, uPlin * 1.72 - clamp(length((p - vec3(0., -.02, 0.)) * vec3(.9, 1.15, .4)) / .30, 0., 1.16)); }
  vec3 lum(vec2 h, float bloc){ vec2 q = clamp(vec2(h.x, -h.y) * .5 + .5, .012, .988); return texture2D(uLum, vec2((q.x + bloc) * .5, q.y)).rgb; }
  float inPoza(vec2 uv){ vec2 d = abs(uv - .5); return 1. - smoothstep(.485, .4995, max(d.x, d.y)); }          // dincolo de marginea pozei rămâne doar lumina vie
  uniform float uInalt; float jos(vec2 uv){ return 1. - .96 * mix(smoothstep(.995, 1.13, uv.y), smoothstep(.84, 1.05, uv.y), uInalt); }                                        // pe ecran înalt haina se pierde în întuneric
  float lumLin(vec2 h, float bloc, vec3 can){ vec2 q = clamp(vec2(h.x, -h.y) * .5 + .5, .06, .94); return dot(textureLod(uLum, vec2((q.x + bloc) * .5, q.y), 3.6).rgb, can); }    // aceeași lumină, fără muchii: din ea se face alunecarea reflexiilor
  float cer(vec3 r){ return dot(texture(uCer, uCerR * r).rgb, uClip); }     // ce stele s-ar vedea în oglindă pe direcția asta
  float strat(vec2 uv, float k){ float c = texture2D(uPoza, vec2(uv.x, (clamp(uv.y, .001, k > 1.5 ? 1.22 : .999) + k) * 0.3103448)).r;     // poza: 0 față, 1 păr, 2 accesorii și haină (cu 256 de pixeli mai jos decât poza)
    #ifdef DETALIU
    vec2 z = (uv * vec2(2048., 1152.) - vec2(576., 74.)) / vec2(896., 512.), m = min(z, 1. - z); // zona vizierei, de trei ori mai mare: la apropiere nu se văd pixeli
    c = mix(c, texture2D(uDet, vec2(clamp(z.x, .001, .999), (clamp(z.y, .001, .999) + k) / 3.)).r, smoothstep(0., .07, min(m.x, m.y)) * uDetal);
    #endif
    return c; }
  vec3 roti(vec3 p, float g){ float c = cos(g), s = sin(g); return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z); }                                  // modelul întors, ca să-l vadă camera pozei din lateral
  vec4 lateral(vec4 q, float parte, float k){ vec2 t = (vec2(q.x, -q.y) / q.w * .5 + .5) * vec2(2048., 1152.); t = (t - vec2(540., 70.)) / vec2(960., 1338.); return vec4(texture2D(uLat, vec2(clamp(t.x, .002, .998) + (parte > 0. ? 1. : 0.), clamp(t.y, .002, .998) + k) * .5).r, t, 0.); }
  float trage(float mom, float t){ return smoothstep(mom - .02, mom + .05, t * 1.1); }
  float varf(float mom, float t){ return exp(-pow((t * 1.1 - mom - .03) / .035, 2.)) * step(.001, t) * (1. - smoothstep(.96, 1., t)); }`;
/* Lumina din intro (rasarit.js): două tuburi verticale între privitor și ea, la început unul peste altul. Fiecare punct de crom își caută tubul în oglindă: pornește pe direcția reflectată și vede cât de aproape trece de el.
   De aceea reflexiile urcă odată cu lumina și alunecă pe obraji și pe vizieră când tuburile se despart, iar între ele, în oglindă, se vede deja camera luminată, adică imaginea finală. La capăt nu mai rămâne nimic din toate astea: imaginea e exact cea de după intro.
   uRaza = cât s-au depărtat de mijloc, până unde au urcat, grosimea (în metri), puterea. uUsa = cât s-a deschis ușa dincolo de ele (radiani), 1 = gata, surplusul de lumină. uSoare = lumina din spatele ei. */
const RAZA = `
  #ifdef RASARIT
  uniform vec4 uRaza; uniform vec3 uUsa; const vec3 CEN = vec3(${centru.toArray().map(x => x.toFixed(6)).join()}); const float ZB = .17;
  vec3 inCam(vec3 d){ return vec3(d.x, dot(d, SU), dot(d, FA)); }
  vec2 tub(vec3 p, vec3 r, float x){ // miezul reflexiei și luciul moale din jurul ei
    vec2 L = vec2(x, ZB) - p.xz; float rr = max(dot(r.xz, r.xz), 1e-4), t = max(dot(L, r.xz) / rr, 0.), m = length(L - r.xz * t), k = 1. - smoothstep(-.035, .004, p.y + r.y * t - uRaza.y); return vec2(exp(-pow(m / (uRaza.z + .028 * t), 2.)), exp(-m / (.012 + .16 * t)) * smoothstep(.0, .12, t)) * k; }
  float langa(vec3 p){ return smoothstep(-.25, .05, uRaza.y - p.y + .10); } // cât din corp a ajuns lumina să bată
  float baie(vec3 p, vec3 n, float x){ vec3 l = vec3(x, min(p.y, uRaza.y), ZB) - p; float d = length(l); return max(dot(n, l / d) * .8 + .2, 0.) / (1. + d * d * 55.); }
  float usa(vec3 p, vec3 r){ float u = atan(r.x, r.z), dr = atan(uRaza.x - p.x, ZB - p.z) + uUsa.x, st = atan(-uRaza.x - p.x, ZB - p.z) - uUsa.x; return smoothstep(st, st + .16, u) * (1. - smoothstep(dr - .16, dr, u)); }
  vec3 stins(){ return vec3(.026, .029, .031) * (1. - .75 * uSoare); }
  vec3 rece(float i){ return mix(vec3(.15, .38, .80), vec3(.88, .95, 1.), smoothstep(.02, .70, i)) * i; } // slabă e albastră, tare e alb rece
  vec3 peste(vec3 a, vec3 b){ return 1. - (1. - min(a, 1.)) * (1. - min(b, 1.)); }
  #endif
  `;
/* Tot corpul e o singură piesă. Materialul fiecărui vârf e scris în culoare (verde), în ordinea din model 3d/v4/blender/usureaza.py:
   felul, stratul din poză, blocul din harta de lumină, puterea, umbra. */
const MATERIALE = [[0, 0, 0, 1.2, 1], [5, 0, 0, 1, .8], [1, 1, 0, 1.25, 1], [2, 1, 0, 1.12, 1], [2, 1, 0, 1.12, 1], [3, 1, 1, .8, .2], [4, 1, 1, .7, 1], [4, 1, 1, .5, 1], [0, 1, 0, 1.2, 1]]; // crom, dinți, costum, satin, periat, sticlă, piele, negru, ramă
const vsPiesa = `attribute vec4 color; uniform mat4 uPV; ${comun} flat varying vec4 vM; flat varying float vU; flat varying float vO; varying vec3 vSf; uniform vec4 uMat[${MATERIALE.length}]; uniform float uUmb[${MATERIALE.length}], uOgl[${MATERIALE.length}];
  void main(){ vec4 w = modelMatrix * vec4(position, 1.); int m = int(color.g * 16.); vM = uMat[m]; vU = uUmb[m]; vO = uOgl[m]; vSf = mat3(modelMatrix) * normalize(position - vec3(0., -.02, -.06)); vW = w.xyz; vN = mat3(modelMatrix) * normal; vNr = normal; vP = position; vC = color; vRef = uPV * vec4(position, 1.); gl_Position = projectionMatrix * viewMatrix * w; }`;
const fsPiesa = `${comun} ${FUNDAL} ${RAZA} flat varying vec4 vM; flat varying float vU, vO; varying vec3 vSf;
  uniform vec3 uCam; uniform mat4 uPV; uniform float uDrept, uLuciu;
  void main(){
    float tip = vM.x; vec3 V = normalize(cameraPosition - vW), n = normalize(vN), n0 = normalize(vNr); if(!gl_FrontFacing){ n = -n; n0 = -n0; }
    float nv = max(dot(n, V), 0.), ao = pow(clamp(vC.r, 0., 1.), vU), stratul = vM.y; vec3 oglinda = reflect(-V, n); vec2 h = sfera(oglinda), uv = vec2(vRef.x, -vRef.y) / vRef.w * .5 + .5;
    vec3 can = tip < .5 || (tip > 2.5 && tip < 3.5) ? vec3(1., 0., 0.) : tip > 1.5 && tip < 2.5 ? vec3(0., 0., 1.) : vec3(0., 1., 0.);
    // Vopseaua: ține doar de locul de pe model, niciodată de unghi. Cât vede camera pozei e poza; restul vine din pictura laterală.
    float d0 = dot(n0, normalize(uCam - vP)), wf = smoothstep(.05, .45, vC.b) * smoothstep(.05, .17, d0), parte = n0.x * .7 + vP.x * 5. > 0. ? 1. : -1.; if(tip > 2.5 && tip < 3.5) wf = smoothstep(-.01, .06, d0); // dinții și sticla: camera pozei le vede pe toate
    vec3 pr = roti(vP + vec3(0., 0., .09), parte * .8726646) - vec3(0., 0., .09); float foto = strat(uv, stratul * 2.), lat = lateral(uPV * vec4(pr, 1.), parte, stratul).x; if(tip > 3.5) lat = min(lat, .09); float vopsea = mix(lat, foto, wf);  // pielea perniței e neagră și unde lateralul vede discul din fața ei
    if(tip > 1.5 && tip < 2.5 && uv.y > .33) vopsea *= 1. - .93 * smoothstep(.3, .6, -n0.x * sign(vP.x)); // fața dinspre obraz a căștii stă în umbră
    // Lumina vie: cât s-a schimbat față de clipa pozei, moale și mărginită; din față e zero.
    float g0 = parte * .8726646 * (1. - wf); vec3 p1 = roti(vP + vec3(0., 0., .09), g0) - vec3(0., 0., .09), n1 = roti(n0, g0), V1 = normalize(uCam - p1); vec2 h0 = sfera(reflect(-V1, n1));
    float d = clamp((lumLin(h, vM.z, can) - lumLin(h0, vM.z, can)) * vM.w, -.30, .45) * mix(.3, 1., ao); 
    float c = vopsea * exp(uLuciu * d) + max(d, 0.) * .10 * uLuciu * smoothstep(.0, .3, nv) * (tip > 2.5 && tip < 3.5 ? .3 : 1.);
    // Pe față reflexia merge pe forma rotunjită a capului, ca stelele să rămână puncte, nu zgârieturi. Sticla e curbată doar pe lățime; pe înălțime îi dau aceeași scară.
    vec3 rs = tip < .5 ? reflect(-V, normalize(mix(n, normalize(vSf), .75))) : oglinda;
    if(tip > 2.5 && tip < 3.5){ float az = atan(dot(oglinda, DR), dot(oglinda, FA)), el = asin(clamp(dot(oglinda, SU), -1., 1.)) + dot(vW, SU) * 22.; rs = (DR * sin(az) + FA * cos(az)) * cos(el) + SU * sin(el); }
    float ste = cer(rs) * vO * mix(.25, 1., ao) * smoothstep(.02, .3, nv) * uSpate; // stelele mari și roiurile, oglindite
    #ifdef GATA
    c = (c + ste) * jos(uv) * uAmb; vec3 o = tip > 2.5 && tip < 3.5 ? c * vec3(.97, 1., 1.015) : vec3(c);
    #elif defined(RASARIT)
    c = (c + ste) * jos(uv); vec3 p = inCam(vW - CEN), r = inCam(oglinda), np = inCam(n); vec2 a = tub(p, r, uRaza.x) + tub(p, r, -uRaza.x);
    float mat = tip < .5 ? 1. : tip < 1.5 ? .6 : tip < 2.5 ? .8 : tip < 3.5 ? 1. : .16;
    float il = uRaza.w * mix(.25, 1., ao) * jos(uv) * (mat * (.62 * a.x + .16 * a.y) + (baie(p, np, uRaza.x) + baie(p, np, -uRaza.x)) * langa(p) * (.55 * c + .012)) + .22 * uSoare * c;
    vec3 o = peste(mix(stins(), (tip > 2.5 && tip < 3.5 ? c * vec3(.97, 1., 1.015) : vec3(c)) * (1. + uUsa.z), usa(p, r)), rece(il));
    #else
    if(uFin < .999) c = mix(dot(lum(h, vM.z), can) * vM.w * mix(.05, 1., ao), c, uFin);
    float g = castig(h) * uAmb; c = (c + ste) * jos(uv) * g + fasie(h, .22) * (.16 + .95 * c) * mix(.3, 1., ao) * (tip > 2.5 ? .5 : 1.) * smoothstep(.02, .30, nv);
    vec3 o = mix(fundal(), tip > 2.5 && tip < 3.5 ? c * vec3(.97, 1., 1.015) : vec3(c), umple(vP));                 // ce nu e încă desenat are exact culoarea fundalului
    if(uLinA > .001 && uDrept < 1.){ float mom = clamp(.16 + .84 * length((uv - vec2(.499, .408)) * vec2(2.276, 1.858)), 0., 1.), viu = 1. - smoothstep(.5, 1.5, nv / max(fwidth(nv), 1e-4)); // întors, conturul din față nu mai e pe margine: îl ține unul viu, tot de un pixel
      o = max(o, vec3(.80,.86,.90) * .8 * viu * (1. - uDrept) * trage(mom, uLin) * uLinA); }
    #endif
    gl_FragColor = vec4(o, 1.);
  }`;
/* Părul: șuvițe late, curbate, întoarse spre privitor. Fiecare își poartă detaliul din poză (uv urmează linia ei în poză),
   iar peste el vine diferența dintre lumina de acum și cea din poză: din față e zero, la rotire reflexiile curg în lungul șuviței. */
const MISCA = `uniform mat4 uPV; uniform vec3 uCam; uniform float uT, uPx, uDus;
  mat2 dus(vec3 c){ float d = abs(uDus) * smoothstep(.075, .30, abs(c.x)) * sign(c.x) * (c.x * uDus > 0. ? 1. : .12), a = cos(d), b = sin(d); return mat2(a, -b, b, a); } // când capul se întoarce, părul din lateral e dus spre spate
  ${INDOAIE}
  vec3 muta(vec3 c, mat2 R){ c.xz = R * (c.xz + vec2(0., .11)) - vec2(0., .11); return c; }`;
/* Locul unui punct de pe șuviță, în spațiu. Îl folosesc și șuvițele, și firele desenate la „Montaj”: de aceea desenul stă chiar pe ele, și în vânt, și la orice unghi.
   s = locul de-a latul (−1..1), q = (locul de-a lungul, faza + 2·greutatea firului rătăcit, felul), semn = (culcată pe orizontală, partea adevărată). */
const SUVITA = `vec3 peSuvita(vec3 pos, vec3 tg, vec4 lipit, float s, vec3 q, vec2 semn, out vec3 T, out vec3 V, out vec3 lat, out vec3 L0){
    T = normalize(tg); float lip = clamp(length(lipit.xyz), 0., 1.), r = lipit.w; vec3 T0 = T, c = indoaie(pos, q.x, q.y, T), n0 = mix(normalize(uCam - pos), normalize(lipit.xyz + 1e-5), lip); L0 = normalize(cross(T0, n0)) * (semn.x > .5 ? semn.y : 1.);
    mat2 R = dus(c); c = muta(c, R); T.xz = R * T.xz; vec3 nl = lipit.xyz; nl.xz = R * nl.xz; vec3 w = (modelMatrix * vec4(c, 1.)).xyz; T = normalize(mat3(modelMatrix) * T); V = normalize(cameraPosition - w); if(q.z > 3.5){ lat = normalize(cross(T, V)); return w; }
    vec3 fata = normalize(mix(V, normalize(mat3(modelMatrix) * nl + 1e-5), lip) + 1e-5), l0 = L0; lat = normalize(cross(T, fata)); l0.xz = R * l0.xz; if(semn.x > .5 && dot(lat, mat3(modelMatrix) * l0) < 0.) lat = -lat; // șuvița culcată își păstrează marginile și văzută din spate
    float cap = q.z > .5 && q.z < 1.5 ? smoothstep(-.02, .10, q.x) * (1. - smoothstep(.72, 1.02, q.x)) : 1., rr = max(r * cap, uPx * .5 * step(.02, cap));
    rr *= mix(mix(.35, 1., smoothstep(.04, .42, length(cross(T, V)))), 1., lip); // văzută chiar din vârf, șuvița se subțiază, ca să nu se vadă ca o placă
    return w + lat * rr * s + fata * r * .35 * (1. - s * s) * (1. - .8 * lip); }`;
const vsPar = `attribute vec3 tang; attribute vec4 lipit, fel, color; ${MISCA} ${SUVITA} ${comun} varying vec3 vT, vL, vT0, vL0; varying vec4 vF; varying float vR;
  void main(){ // fel = (locul de-a latul −1..1, locul de-a lungul 0..1, faza, felul); lipit = normala craniului și raza; color = (lumina, culcată, partea, cât se vede în poză)
    float s = fel.x, r = lipit.w; vec3 T, V, lat, L0, w = peSuvita(position, tang, lipit, s, fel.yzw, color.yz, T, V, lat, L0); vT0 = normalize(tang); vL0 = L0; float lip = clamp(length(lipit.xyz), 0., 1.);
    vec3 V0 = normalize(uCam - position); float cap = fel.w > .5 && fel.w < 1.5 ? smoothstep(-.02, .10, fel.y) * (1. - smoothstep(.72, 1.02, fel.y)) : 1., r0 = max(r * cap, uPx * .5 * step(.02, cap)) * mix(mix(.35, 1., smoothstep(.04, .42, length(cross(vT0, V0)))), 1., lip);
    vP = fel.w > 3.5 ? position : position + vL0 * s * r0 + normalize(mix(V0, normalize(lipit.xyz + 1e-5), lip) + 1e-5) * r * .35 * (1. - s * s) * (1. - .8 * lip); vRef = uPV * vec4(vP, 1.); // locul lui în clipa pozei, ca în peSuvita: de acolo își ia culoarea
    vW = w; vNr = normalize(position - vec3(0., -.03, -.10)); vN = normalize(mat3(modelMatrix) * vNr); vT = T; vL = lat; vUv = uv; vF = vec4(fel.xy, mod(fel.z, 2.), fel.w); vC = color; vR = r;
    gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
const fsPar = `${comun} ${FUNDAL} ${RAZA} varying vec3 vT, vL, vT0, vL0; varying vec4 vF; varying float vR; uniform vec3 uCam; uniform float uLuciu;
  float h1(float n){ n = fract(n * .1031); n *= n + 33.33; n *= n + n; return fract(n); }
  float zg(vec2 p){ vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); float n = i.x + i.y * 57.; return mix(mix(h1(n), h1(n + 1.), f.x), mix(h1(n + 57.), h1(n + 58.), f.x), f.y); }
  float linia(vec2 uv, float z, float da){ // linia părului pe frunte, ca în poză: sub ea șuvițele de pe craniu se taie, deci rămâne la fel la orice unghi
    float x = (uv.x * 2048. - 1023.) / 184., y = uv.y * 1152., q = x * x, f = y - 164. - .8 * x - (98.7 + 36.9 * q) * q; return 1. - clamp(f / max(fwidth(f), 1e-3) + .5, 0., 1.) * step(q, 1.04) * step(y, 330.) * step(-.075, z) * da; }
  float viu(vec3 T, vec3 L, vec3 V, vec3 vol, float s){ // lumina vie: aceleași lumini ca pe față, pe o șuviță bombată care ține de volumul mare al părului
    vec3 F = normalize(cross(L, T)); if(dot(F, V) < 0.) F = -F; vec3 n = normalize(F * .75 + vol * .55 + L * s * .75); float c = lum(sfera(reflect(-V, n)), 1.).b;
    float t1 = dot(T, normalize(V + vec3(0., 1.1, .1))), t2 = dot(T, normalize(V + vec3(sign(vol.x) * 1.2, .1, -.5))); return c * .75 + .50 * exp(-t1 * t1 * 14.) + .40 * exp(-t2 * t2 * 18.); }
  void main(){
    float s = vF.x, u = vF.y, f = vF.z, k = vF.w;
    #ifdef GATA
    const float um = 1.;
    #elif defined(RASARIT)
    const float um = 1.;
    #else
    float um = umple(vP);
    #endif
    // Vopseaua, aceeași la orice unghi: ce era acolo în poză, citit din locul de atunci al punctului; unde poza n-ajunge, șuvița își poartă detaliul ei.
    vec2 uv = vec2(vRef.x, -vRef.y) / vRef.w * .5 + .5; float spate = step(1.5, k), panza = step(3.5, k), scalp = step(2.5, k) * (1. - panza), foto = mix(strat(vUv, 1.) * mix(1., .16 + .84 * vC.x, spate), strat(uv, 1.), panza > .5 ? 1. : vC.w < -.5 ? 1. - smoothstep(.04, .40, u) : vC.w); if(vC.w < -.5) foto = .07 + foto * mix(1., .5, smoothstep(.35, 1., u)); // −1 = fir rătăcit: pleacă cu vopseaua din jurul lui, apoi își ia luciul de pe șuvița din care s-a desprins
    foto *= 1. - .65 * scalp * smoothstep(.40, .50, uv.y); // părul de la ceafă stă în umbra gâtului
    // Conturul, tot fix: marginile și vârful se despică în fire, iar unde poza arată fundal nu e păr.
    float fir = zg(vec2(s * 2.6 + f * 40., u * 2.2 + f * 17.)) * .7 + zg(vec2(s * 7. + f * 90., u * 3. + f * 31.)) * .3;
    float forma = sqrt(clamp((u + .06 * scalp) / .05, 0., 1.)) * pow(clamp((1.001 - u) / .22, 0., 1.), .7), lat = smoothstep(.0012, .0045, vR) * (scalp > .5 ? .35 : 1.);
    float taie = k > .5 && k < 1.5 ? 2. : forma * 1.04 - abs(s) + lat * (fir - .5) * .45 * smoothstep(.45, 1., abs(s) + smoothstep(.7, 1., u) * .6) * (1. - smoothstep(.90, .995, u));
    taie = max(taie, min((foto - .09) * 3., 1.03 - abs(s)) * smoothstep(0., .05, 1. - u) * (1. - spate) - .02);      // unde poza e luminoasă până la margine, șuvița nu se ciupește
    if(panza > .5) taie = vC.x + min(foto * 1.4, .25) - .80; float a = clamp(taie / max(fwidth(taie), 1e-3) + .5, 0., 1.) * mix(clamp((foto - .062) / max(fwidth(foto) * 1.5, .006) + .5, 0., 1.), 1., max(panza, scalp)); a *= linia(uv, vP.z, spate) * mix(1., smoothstep(.0014, .0018, vR), spate * (1. - scalp) * (1. - panza)); if(a < .03 || um < .004) discard;
    // Lumina: cât s-a schimbat față de clipa pozei. Din față e zero, la rotire reflexiile curg în lungul șuviței.
    vec3 V = normalize(cameraPosition - vW), V0 = normalize(uCam - vP); float acum = viu(normalize(vT), normalize(vL), V, normalize(vN), s), atunci = viu(normalize(vT0), normalize(vL0), V0, normalize(vNr), s), d = clamp(acum - atunci, -.45, .45) * (1. - .4 * panza) * uLuciu * 1.667;
    foto *= panza > .5 ? vC.w * smoothstep(0., .22, taie) : 1.; float c = foto * exp(.8 * d) + max(d, 0.) * (.02 + .25 * foto) * (.6 + .4 * fir);
    #ifdef GATA
    c *= jos(uv) * uAmb; gl_FragColor = vec4(vec3(c), a);
    #elif defined(RASARIT)
    c *= jos(uv); vec3 p = inCam(vW - CEN), T = normalize(inCam(vT)), vv = inCam(V); float il = 0., usaP = 1. - smoothstep(uRaza.x - .11, uRaza.x - .03, abs(p.x) * .81 + (f - .5) * .05 - uUsa.x * .3); // firele nu sunt oglinzi: se aprind când trece tubul prin dreptul lor
    for(int i = 0; i < 2; i++){ vec3 l = vec3(i == 0 ? uRaza.x : -uRaza.x, min(p.y, uRaza.y), ZB) - p; float d2 = length(l), th = dot(T, normalize(l / d2 + vv)); il += (pow(max(1. - th * th, 0.), 90.) * (.10 + 1.1 * foto) + .5 * c) / (1. + d2 * d2 * 40.); }
    gl_FragColor = vec4(peste(mix(stins(), vec3(c) * (1. + uUsa.z), usaP), rece(il * uRaza.w * .9 * langa(p) * jos(uv) + .30 * uSoare * c)) + soare(departe()) * (1. - smoothstep(.05, .24, foto)), a); // prin părul rar se vede lumina din spate
    #else
    if(uFin < .999) c = mix(acum, c, uFin);
    vec2 loc = vec2(clamp(vP.x / .22, -1., 1.) * .75, .35 + vP.y * 1.6); float g = castig(loc) * uAmb; c = c * jos(uv) * g + fasie(loc, .25) * (.25 + .75 * foto) * .8;
    gl_FragColor = vec4(mix(fundal(), vec3(c), um), a);
    #endif
  }`;
/* Desenul din „Montaj”: curbe în spațiu, trase ca panglici înguste cu lățimea în pixeli CSS și marginea netezită. fir = (partea, lățimea, tăria, momentul). */
const vsLinie = `attribute vec3 tang; attribute vec4 lipit, fel, fir; ${MISCA} ${SUVITA} ${comun} uniform float uDpr, uDrept, uCreste; uniform vec2 uRez; varying vec3 vFir;
  void main(){ // fel ca la păr, cu felul = 10·(culcată) + 20·(partea) + felul șuviței; 9 = contur de pe corp, unde locul de-a latul e cât de drept era privit din față
    vec3 T = normalize(tang), p = position; vec4 w; float corp = step(8.5, fel.w) * step(fel.w, 9.5), a = fir.z, cap, mic = smoothstep(.26e-3, .62e-3, uPx * uDpr); vP = position; // mic = 1 pe telefon: acolo liniile stau mai aproape una de alta, deci cele de fundal se sting
    if(corp > .5){ w = modelMatrix * vec4(p, 1.); T = normalize(mat3(modelMatrix) * T); w.xyz += normalize(cameraPosition - w.xyz) * .0011;
      a *= (1. - mic * fel.z) * mix(smoothstep(.12, .42, fel.x), 1., uDrept) * trage(fir.w, uLin); cap = varf(fir.w, uLin); }
    else { float q = floor(fel.w / 10. + .01); vec3 V, lat, L0; w = vec4(peSuvita(p, tang, lipit, fel.x, vec3(fel.yz, fel.w - q * 10.), vec2(mod(q, 2.), q > 1.5 ? 1. : -1.), T, V, lat, L0), 1.); w.xyz += V * .0008; // V e spre ochi: firul trece în fața șuviței fără să se mute pe ecran
      float drum = uCreste * 1.12 - fir.w; a *= pow(a, .9 * mic) * smoothstep(0., .05, drum) * (1. - smoothstep(.35, 1., umple(p))); cap = exp(-pow((drum - .04) / .035, 2.)) * step(.001, uCreste) * (1. - smoothstep(.97, 1., uCreste)); }
    vec4 A = projectionMatrix * viewMatrix * w, B = projectionMatrix * viewMatrix * vec4(w.xyz + T * .001, 1.); vec2 d = (B.xy / B.w - A.xy / A.w) * uRez; d /= max(length(d), 1e-6);
    float lat = fir.y * uDpr, plin = max(lat, 1.), j = plin * .5 + 1.; A.xy += vec2(-d.y, d.x) * fir.x * j * 2. / uRez * A.w; vFir = vec3(fir.x * j, plin * .5, a * (lat / plin) * (1. + .55 * cap)); gl_Position = A; }`;
const fsLinie = `uniform float uLinA; varying vec3 vFir; void main(){ float a = clamp(vFir.y + .5 - abs(vFir.x), 0., 1.) * vFir.z * uLinA; if(a < .004) discard; gl_FragColor = vec4(vec3(.86,.93,.97) * a, 1.); }`;
const MAT = {
  corp: new THREE.ShaderMaterial({ vertexShader: vsPiesa, fragmentShader: fsPiesa, side: THREE.DoubleSide, uniforms: { ...U, uMat: { value: MATERIALE.map(m => new THREE.Vector4(...m)) }, uUmb: { value: MATERIALE.map(m => m[4]) }, uOgl: { value: [.8, 0, .4, .25, .2, .9, 0, .12, .4] } } }),
  par: new THREE.ShaderMaterial({ vertexShader: vsPar, fragmentShader: fsPar, side: THREE.DoubleSide, uniforms: U, alphaToCoverage: true }),
  linii: new THREE.ShaderMaterial({ vertexShader: vsLinie, fragmentShader: fsLinie, side: THREE.DoubleSide, uniforms: U, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }) }; // liniile care se întâlnesc nu se adună într-o pată albă

/* După montaj toate luminile sunt aprinse și forma e plină: socotelile lor dau mereu 0 sau 1. Varianta GATA e același material fără ele, cu aceeași imagine
   (cam 15% mai rapid; ramurile cu if în shader s-au dovedit mai lente). Se alege singură la fiecare cadru, din uniforme. */
const MATG = Object.fromEntries(['corp', 'par'].map(k => { const m = MAT[k]; return [k, new THREE.ShaderMaterial({ vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, side: m.side, uniforms: m.uniforms, alphaToCoverage: m.alphaToCoverage, defines: { GATA: '' } })]; }));
const MATD = Object.fromEntries(['corp', 'par'].map(k => { const m = MAT[k]; return [k, new THREE.ShaderMaterial({ vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, side: m.side, uniforms: m.uniforms, alphaToCoverage: m.alphaToCoverage, defines: { GATA: '', DETALIU: '' } })]; })); let cuDetaliu = false;
const MATR = Object.fromEntries(['corp', 'par'].map(k => { const m = MAT[k]; return [k, new THREE.ShaderMaterial({ vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, side: m.side, uniforms: m.uniforms, alphaToCoverage: m.alphaToCoverage, defines: { RASARIT: '' } })]; })), MATI = lumina ? MATR : MAT; // MATI = materialul din timpul intro-ului ales
const eGata = () => lumina ? U.uUsa.value.y >= 1 : U.uPlin.value >= 1 && U.uLinA.value < .001 && U.uFas.value.y < .0005 && U.uFin.value === 1 && U.uPut.value.every(v => v > .9999);

/* Fundalul: aproape negru, cu o urmă de albastru petrol în spatele ei. */
const fundal = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: U,
  vertexShader: `void main(){ gl_Position = vec4(position.xy, 1., 1.); }`, fragmentShader: `${FUNDAL} void main(){ gl_FragColor = vec4(fundal(), 1.); }` }));
fundal.frustumCulled = false; fundal.renderOrder = -1; scena.add(fundal); scena.add(stele.pune(U));

const pivot = new THREE.Group(), corp = new THREE.Group(); pivot.position.z = -.09; corp.position.z = .09; pivot.add(corp); scena.add(pivot);
const lin = (a, b, x) => clamp((x - a) / (b - a), 0, 1), usor = x => x * x * x * (x * (6 * x - 15) + 10);

/* Aparițiile: t e în secunde. Ultimul cadru e identic cu starea finală, deci nu se vede nicio trecere. */
const DUR = 5.2;
const stareFinala = () => { U.uPut.value.fill(1); U.uAmb.value = 1; U.uFas.value.set(0, 0, .16); U.uLin.value = 1; U.uLinA.value = 0; U.uPlin.value = 1; U.uCreste.value = 1; U.uUsa.value.set(4, 1, 0); U.uRaza.value.w = U.uSoare.value = 0; };
const aparitii = {
  montaj(t) { // desenul întregului model, apoi cromul umple formele, apoi se aprind luminile
    U.uLin.value = usor(lin(-.35, 2.1, t)); U.uLinA.value = 1 - usor(lin(2.7, 4.3, t)); U.uCreste.value = usor(lin(.4, 3.2, t)); U.uPlin.value = usor(lin(1.9, 4.0, t)); U.uAmb.value = 1; U.uFas.value.y = 0;
    [3, 0, 1, 4, 5, 2].forEach((i, k) => U.uPut.value[i] = lerp(.42 * usor(lin(1.8, 2.6, t)), 1, usor(lin(2.6 + k * .24, 3.9 + k * .24, t))));
  },
  fasie(t) { // o fâșie de lumină trece peste ea, apoi rămâne lumina întreagă
    U.uLin.value = 1; U.uLinA.value = 0; U.uCreste.value = 1; U.uPlin.value = 1; U.uAmb.value = 1; const k = usor(lin(.1, 3.6, t));
    U.uFas.value.set(lerp(-1.35, 1.35, k), usor(lin(.1, .8, t)) * (1 - usor(lin(3.0, 3.9, t))), .20); [0, 4, 3, 2, 1, 5].forEach((i, j) => U.uPut.value[i] = lerp(.05, 1, usor(lin(1.5 + j * .36, 3.1 + j * .4, t))));
  },
};
const zbor = creeazaZbor(U, poza); let ap = null, ta = 0, ritm = 1, gataAp = null, tinta = 0, yaw = 0, sus = 0, tintaSus = 0, leaganul = true, oprit = false, cadru = 0;
const loc = { x: 0, y: 0, zoom: 1 };
/* Calculatorul slab: pagina măsoară cât durează un cadru și, dacă nu ține pasul, desenează fata mai mic și o mărește. Textul rămâne clar, pentru că nu e desenat aici.
   Ultima treaptă o desenează doar când se mișcă ceva: vântul și stelele stau, dar browserul nu se mai chinuie. */
const TREPTE = [1, .8, .64, .5, .5]; let treapta = 0, inchisa = false, masuri = [], sarite = 0, inaintea = 0, urca = 0, rabdare = 20000; const economie = () => treapta === TREPTE.length - 1;
const mediana = a => [...a].sort((x, y) => x - y)[a.length >> 1];
function masoaraRitmul(ms) {
  if (inchisa || FIX || document.hidden || ms > 1500) return; if (sarite > 0) { sarite--; return; } masuri.push(ms); if (masuri.length < (ms > 90 ? 6 : 36)) return; const m = mediana(masuri); masuri = [];
  if (inaintea && m > inaintea * .9 && m < 36) { treapta--; inchisa = true; masoara(); return; }        // mai mic n-a ajutat: ecranul sau bateria țin ritmul jos, nu placa video
  if (m > 23 && !economie()) { treapta = m > 70 ? Math.min(TREPTE.length - 1, treapta + 2) : treapta + 1; inaintea = m; sarite = 8; masoara(); urca = performance.now() + rabdare; return; } inaintea = 0;
  if (treapta && m < 18.5 && performance.now() > urca) { treapta--; rabdare = Math.min(rabdare * 3, 6e5); urca = performance.now() + rabdare; sarite = 8; masoara(); } // s-a eliberat placa video: încearcă înapoi o treaptă, tot mai rar dacă nu ține
}
function masoara() {
  const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * TREPTE[treapta]); renderer.setSize(w, h, false); cam.aspect = w / h;
  const baza = JUM / D0, tanV = Math.max(baza, .128 / D0 / cam.aspect) / loc.zoom; cam.fov = 2 * radToDeg(Math.atan(tanV)); cam.updateProjectionMatrix(); // pe ecran îngust rămâne fața, cu căști cu tot
  cam.projectionMatrix.elements[8] = -loc.x; cam.projectionMatrix.elements[9] = -loc.y; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); U.uMij.value.set(loc.x, loc.y);
  renderer.getDrawingBufferSize(U.uRez.value); U.uInalt.value = THREE.MathUtils.smoothstep(tanV / baza, 1, 1.35); U.uDpr.value = renderer.getPixelRatio(); stele.uMarime.value = clamp(Math.sqrt(w * h) / 1150, .85, 1.7); U.uPx.value = 2 * tanV * D0 / (h * renderer.getPixelRatio());
}
const laRedimensionare = () => masoara(); addEventListener('resize', laRedimensionare); masoara();

let inainte = performance.now();
const pune = () => { // finisajul din poză e plin din față și se stinge pe măsură ce capul se întoarce
  pivot.rotation.set(sus, yaw, 0); const u = Math.hypot(Math.atan2(Math.sin(yaw), Math.cos(yaw)), sus * 1.2) * 180 / Math.PI; const y = Math.atan2(Math.sin(yaw), Math.cos(yaw)); U.uDus.value = -Math.sign(y) * THREE.MathUtils.smoothstep(Math.abs(y), .80, 1.75) * (1 - THREE.MathUtils.smoothstep(Math.abs(y), 1.75, 2.9)) * 1.05; U.uFin.value = faraPoza ? 0 : 1; U.uDrept.value = 1 - THREE.MathUtils.smoothstep(u, 3, 9);
};
let ultima = '', mLinii = null, pieseG = null; const deseneazaCadru = () => { if (!intreg) return; pune(); stele.misca(cam, U.uT.value, yaw, sus, zbor); if (pieseG) { const M = eGata() ? cuDetaliu ? MATD : MATG : MATI; pieseG.corp.material = M.corp; pieseG.par.material = M.par; } if (mLinii) mLinii.visible = U.uLinA.value > .001; renderer.render(scena, cam); };
function deseneaza(acum) {
  if (oprit) return; cadru = requestAnimationFrame(deseneaza);
  masoaraRitmul(acum - inainte); const dt = clamp((acum - inainte) / 1000, 0, .05); inainte = acum; if (!redus && !FIX && !economie()) U.uT.value += dt;
  if (ap && !FIX) { ta = Math.min(DUR, ta + dt * ritm); ap(ta); if (ta >= DUR) { ap = null; ritm = 1; stareFinala(); gataAp?.(); gataAp = null; } }
  if (!FIX) {
    if (redus || economie()) { const k = 1 - Math.exp(-dt * 4.2); zbor.pune(yaw + (tinta - yaw) * k, sus + (tintaSus - sus) * k); } else zbor.priveste(dt, tinta, tintaSus, !ap && leaganul); yaw = zbor.yaw; sus = zbor.sus;
  }
  pune(); pivot.updateMatrixWorld(true); laCadru?.(dt); if (!FIX) zbor.pas(dt, cam, !ap && (leaganul || zbor.aproape()), redus || economie()); if (economie() && !ap) { const urma = [yaw, sus, zbor.miscat(), cam.position.x, cam.position.y, cam.position.z, U.uAmb.value, U.uPlin.value, U.uCreste.value, U.uSpate.value, U.uDetal.value, U.uRez.value.x].map(x => x.toFixed(4)).join(); if (urma === ultima) return; ultima = urma; }
  deseneazaCadru(); // pagina își mută camera și sticla chiar înainte de desen, deci merg în același cadru
}
const aduce = f => fetch(f).then(r => r.ok ? r.blob() : Promise.reject(new Error(f))), bin = async f => (await (fisiere[f] || aduce(`${model}${f}.bin`))).arrayBuffer();
const gata = [['uLum', 'lumina'], ['uPoza', 'poza'], ['uLat', 'lateral']].map(async ([k, f]) => U[k].value = await tex(await (fisiere[f] || aduce(`${texturi}${f}.webp`)), f !== 'lumina'));
const forma = a => { const g = new THREE.BufferGeometry(); for (const k in a) if (k === 'index') g.setIndex(new THREE.BufferAttribute(a.index, 1)); else g.setAttribute(k, new THREE.BufferAttribute(a[k][0], a[k][1], a[k][0] instanceof Uint16Array)); return g; };
/* Cât vin fișierele, placa video compilează deja amândouă variantele, pe forme goale: nici la sfârșitul încărcării, nici în mijlocul animației nu mai are ce aștepta. */
const piese = { corp: new THREE.Mesh(new THREE.BufferGeometry(), MAT.corp), par: new THREE.Mesh(new THREE.BufferGeometry(), MAT.par) }, pregateste = () => Promise.all([MATI, MATG].map(M => { piese.corp.material = M.corp; piese.par.material = M.par; return renderer.compileAsync(scena, cam); }));
const adauga = k => { piese[k].name = k; piese[k].frustumCulled = false; corp.add(piese[k]); }; adauga('corp'); adauga('par'); const compilate = pregateste();
const [g, linii] = await Promise.all([bin('model').then(citesteModel), lumina ? null : Promise.all([import('./contur.js'), bin('linii'), bin('par')]).then(([m, l, p]) => m.desen(l, p, U.uCam.value)), compilate, ...gata]);
piese.corp.geometry = forma(g.corp); piese.par.geometry = forma(g.par); if (linii) { mLinii = piese.linii = new THREE.Mesh(linii, MAT.linii); adauga('linii'); mLinii.renderOrder = 2; await pregateste(); } pieseG = piese;
stareFinala();
/* Întâi o probă, cât fata încă nu se vede: câte trei cadre deodată, cronometrate până le termină placa video. Una slabă pornește de la început pe treapta ei; altfel ar afla-o abia pe drum, cu tot intro-ul sacadat.
   O placă bună, dar adormită, se trezește de la o tură la alta, așa că proba ține cât timpul încă scade. Dacă tot s-a înșelat, treapta urcă singură înapoi.
   Într-un tab deschis pe fundal ceasurile bat la o secundă și ar minți: acolo nu se face.
   O parte din muncă, cam .4, nu scade odată cu mărimea imaginii: vârfurile. */
const terminat = () => new Promise(da => { const gl = renderer.getContext(), s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t0 = performance.now(), vezi = () => { const t = performance.now() - t0; if (s && gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED && t < 400) return setTimeout(vezi, 2); gl.deleteSync(s); da(t); }; gl.flush(); setTimeout(vezi, 2); });
let ascunsa = document.hidden; const seAscunde = () => ascunsa = true; document.addEventListener('visibilitychange', seAscunde);
if (!FIX && !ascunsa) { deseneazaCadru(); await terminat(); let t = 1e3; for (let i = 0; i < 4 && t > 18; i++) { for (let k = 0; k < 3; k++) deseneazaCadru(); const n = await terminat() / 3; if (n > t * .93) break; t = n; }
  if (t > 18 && !ascunsa) { while (treapta < 3 && t * (.4 + .6 * TREPTE[treapta] ** 2) > 20) treapta++; masoara(); urca = performance.now() + rabdare; } }
document.removeEventListener('visibilitychange', seAscunde); inainte = performance.now(); cadru = requestAnimationFrame(deseneaza);
/* Placa video poate pierde totul, de pildă la trezirea din somn. Celelalte texturi se decodează din nou din fișierele lor (sus, la „revenit”); detaliul trebuie adus din nou,
   așa că fata rămâne pe poza de bază până vine el din nou. Dacă nu mai vine, rămâne așa. */
let vrut = false; const uita = () => { cuDetaliu = false; U.uDetal.value = 0; U.uDet.value = null; };
const laRevenire = () => { uita(); ultima = ''; if (vrut) detaliu().catch(() => {}); }; canvas.addEventListener('webglcontextlost', uita); canvas.addEventListener('webglcontextrestored', laRevenire);
/* Zona vizierei la mărime triplă. Vine după ce pagina e gata, ca să nu întârzie nimic, și se aprinde lin peste poză. */
async function detaliu(f = `${texturi}detaliu.webp`) {
  vrut = true; if (cuDetaliu || treapta > 1 || renderer.capabilities.maxTextureSize < 4608) return; const c = context, b = await decodeaza(await aduce(f)), t = textura(true); if (c !== context) return b.close?.();
  t.image = b; t.needsUpdate = true; U.uDet.value = t;
  piese.corp.material = MATD.corp; piese.par.material = MATD.par; const compilat = renderer.compileAsync(scena, cam); piese.corp.material = MATG.corp; piese.par.material = MATG.par; await compilat; if (c !== context) return b.close?.(); renderer.initTexture(t); b.close?.(); cuDetaliu = true;
  if (FIX) { U.uDetal.value = 1; return deseneazaCadru(); } await new Promise(da => { const t0 = performance.now(), pas = a => { if (c !== context) return da(); U.uDetal.value = clamp((a - t0) / 700, 0, 1); U.uDetal.value < 1 ? requestAnimationFrame(pas) : da(); }; requestAnimationFrame(pas); });
}
canvas.style.visibility = '';
return {
  detaliu, treapta: v => { if (v !== undefined) { treapta = v; inchisa = true; masoara(); } return treapta; },
  U, corp, renderer, scena, cam, aparitii, DUR, stareFinala, randeaza: deseneazaCadru, masoara,
  porneste: nume => new Promise(da => { gataAp?.(); ta = 0; ritm = 1; tinta = tintaSus = 0; if (redus) { stareFinala(); gataAp = null; return da(); } ap = aparitii[nume]; ap(0); gataAp = da; }),
  sari: () => { if (ap) ritm = Math.max(1, (DUR - ta) / .7); },
  tinta: (u = 0, s = 0) => { tinta = -degToRad(u); tintaSus = degToRad(s); }, leagan: da => { leaganul = da; }, unghi: () => [-radToDeg(yaw), radToDeg(sus)],
  fix: (u = 0, s = 0) => { yaw = tinta = -degToRad(u); sus = tintaSus = degToRad(s); zbor.pune(yaw, sus); }, zbor,
  incadrare: v => { Object.assign(loc, v); masoara(); },
  pauza: da => { if (da === oprit) return; oprit = da; cancelAnimationFrame(cadru); if (!da) { inainte = performance.now(); cadru = requestAnimationFrame(deseneaza); } },
  distruge: () => { oprit = true; cancelAnimationFrame(cadru); removeEventListener('resize', laRedimensionare); for (const [e, l] of [['lost', [pierdut, uita]], ['restored', [revenit, laRevenire]]]) for (const x of l) canvas.removeEventListener('webglcontext' + e, x); renderer.dispose(); },
};
}
