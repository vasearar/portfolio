import * as THREE from 'three';
/* Zborul: cum se înclină ea, cum rămâne părul în urmă și cât de repede vin stelele. Aici se socotește totul o dată pe cadru, din câteva arcuri;
   placa video primește doar câteva numere (uPar, uVal, uDrum, uViteza, uCurba). La pornire toate sunt zero, adică exact poza. */
export const TUNEL = 26; // cât de adânc e cerul, în metri; steaua care a trecut pe lângă ea o ia de la capăt, stinsă

/* Îndoirea părului, comună șuvițelor și liniilor din montaj. x merge de la 0 (pe cap) la 1 (vârf). Pentru fiecare x știm cât s-a întors șuvița față de rădăcină;
   adunate pe lungime, unghiurile dau locul, deci șuvița se îndoaie, nu se întinde. Greutatea și unda depind lin de loc: zone mari de păr merg fiecare în ritmul ei, dar vecinele rămân împreună și părul nu se rupe.
   Doar firele rătăcite (z >= 2) se desprind de restul, și ele cu atât mai mult cu cât sunt mai aproape de vârful lor. */
export const INDOAIE = `uniform vec4 uPar[12], uVal, uTaie;
  vec3 indoaie(vec3 c, float u, float z, inout vec3 T){
    vec3 d = c - vec3(0., .02, -.09); float r = max(length(d * vec3(1., 1., .6)), .03), x = clamp((r - .09) / .30, 0., 1.2); vec3 n = d / r, ax = vec3(-n.y, n.x, 0.);
    float umar = mix(smoothstep(-.19, -.10, c.y), 1., smoothstep(.23, .33, abs(c.x)));      // pe umeri stă liniștit
    float dr = smoothstep(-.07, .07, c.x), par = dr * 2. - 1., zona = sin(c.x * 17. + c.z * 9. + 1.3) * sin(c.y * 21. - c.x * 7.), smoc = .5 + .5 * zona, m2 = x * x, m = x * sqrt(x), p1 = uVal.x - x * 3.5 + n.y * 1.3 + zona * .55 + par * .7, p2 = uVal.y - x * 7.6 - n.y * 2.1 - zona * .9, tare = uVal.z, a1 = .85 + .4 * smoc; vec2 taie = vec2(0.);
    if(z > 1.5){ float al = floor(z * .5) / 15., faza = (z - floor(z * .5) * 2.) * 6.283; smoc = mix(smoc, al, u); a1 += .7 * u; p1 += u * (faza * .35 - 1.1); p2 += u * faza; taie = u * u * x * uVal.w * sin(vec2(uTaie.x + faza - u * 9., uTaie.y + faza * 1.7 - u * 7.)); } // firele subțiri au greutatea lor și tremură la capete
    vec4 a = mix(uPar[0] + uPar[3] * smoc, uPar[6] + uPar[9] * smoc, dr), b = mix(uPar[1] + uPar[4] * smoc, uPar[7] + uPar[10] * smoc, dr), e = mix(uPar[2] + uPar[5] * smoc, uPar[8] + uPar[11] * smoc, dr);
    vec4 fi = x * (a + x * (b + x * e)), I = m2 * (a * .5 + x * (b / 3. + x * e * .25)); vec3 f = fi.xyz + ax * fi.w, F = (I.xyz + ax * I.w) * (1. - dot(f, f) * .09); // unghiul și integrala lui (la unghi mare, sinusul e mai mic decât unghiul); w = trasul înapoi, pe orice parte ar fi șuvița
    vec4 s = sin(vec4(p1, p1 - 1.2, p2, p2 + 1.9)), k = cos(vec4(p1, p1 - 1.2, p2, p2 + 1.9)); vec2 A = tare * a1 * vec2(.056, .034), B = tare * vec2(.017, .010);
    vec2 w = m * A * s.xy + m2 * B * s.zw + taie, dw = A * (1.5 * sqrt(x) * s.xy - 3.5 * m * k.xy) + B * (2. * x * s.zw - 7.6 * m2 * k.zw);                // valul mare și unda scurtă, de la rădăcină spre vârf, și panta lor
    T = normalize(T + umar * cross(f + vec3(0., 0., par * dw.x) + ax * dw.y * -1., T));                                                                      // direcția se îndoaie odată cu șuvița, deci luciul alunecă pe ea
    return c + .30 * umar * (cross(F, n) + ax * par * w.x + vec3(0., 0., w.y) - n * x * (dot(f, f) * .125 * umar + m2 * .018 * tare * tare)); }`;

const { clamp, lerp, smoothstep } = THREE.MathUtils, exp = (dt, k) => 1 - Math.exp(-dt * k);
/* Zgomot lin din trei unde care nu se potrivesc niciodată: balansul nu se repetă, deci nu pare pendul. */
const plutire = (t, f) => .5 * Math.sin(t * .47 + f) + .3 * Math.sin(t * .79 + f * 2.7) + .2 * Math.sin(t * 1.31 + f * 4.1);
const arc = () => ({ x: 0, v: 0 }), impinge = (a, tinta, w, z, h) => { a.v += (w * w * (tinta - a.x) - 2 * z * w * a.v) * h; a.x += a.v * h; };

export function creeazaZbor(U, poza) {
  const D = 1.0925, AX = new THREE.Vector3(); poza.getWorldDirection(AX); // drumul camerei spre sticlă, ca în pagina.js
  let s = 4711; const zar = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const yaw = arc(), sus = arc(), rula = arc(), urca = arc(), motor = arc(), curba = [arc(), arc()]; let t = 0, apropiere = 0, ritm = 0, rafala = [0, 0], tr = [0, 0], urm = 1.6, val = 1, trasM = 0;
  // Fiecare parte a capului are două feluri de smocuri, grele și ușoare, fiecare un lanț de trei verigi. [arcul față de veriga de dinainte, arcul spre forma din poză, frâna aerului]
  const FEL = [{ k: [130, 58, 30], r: [34, 14, 7], c: [8.5, 5.6, 4.2] }, { k: [230, 110, 62], r: [60, 26, 13], c: [11, 7.2, 5.2] }], LANT = [0, 1].map(() => FEL.map(() => ({ x: Array.from({ length: 3 }, () => [0, 0, 0, 0]), v: Array.from({ length: 3 }, () => [0, 0, 0, 0]) })));
  const salt = ap => 12 * ap + 9 * (1 - Math.exp(-ap * 5)); // câți metri de cer trec pentru o apropiere dată: ține doar de locul camerei, deci la scroll înapoi stelele fac exact drumul invers
  const z = {
    yaw: 0, sus: 0, rula: 0, x: 0, y: 0, text: 1, flux: 0,
    aproape: () => apropiere > .02, miscat: () => Math.max(...LANT.flat().flatMap(l => l.x.flat()).map(Math.abs)),
    pune(y, s) { yaw.x = z.yaw = y; sus.x = z.sus = s; yaw.v = sus.v = 0; },
    /* Ea pilotează: ținta e mouse-ul, plus balansul ei. Se înclină în viraj, trece puțin de țintă și se liniștește. */
    piloteaza(dt, tinta, tintaSus, viu) {
      t += dt; const liber = viu ? (1 - smoothstep(apropiere, .15, 1)) : 0, stap = 1 - .55 * smoothstep(Math.abs(tinta) + Math.abs(tintaSus), .02, .16), b = liber * stap; z.liber = lerp(z.liber ?? 0, b, exp(dt, 1.4));
      const ty = clamp(tinta + z.liber * .085 * plutire(t, .4), -.29, .29), ts = clamp(tintaSus + z.liber * .026 * plutire(t * 1.17, 2.2), -.12, .12), n = Math.ceil(dt / .006), h = dt / n || 0, v0 = [yaw.v, sus.v, rula.v, urca.v];
      for (let i = 0; i < n; i++) { impinge(yaw, ty, 5.2, .58, h); impinge(sus, ts, 5.6, .66, h); impinge(rula, (-.56 * yaw.x - .06 * yaw.v + z.liber * .030 * plutire(t * .9, 5.1)) * (1 - smoothstep(apropiere, .2, 1.3)), 4.4, .68, h); impinge(urca, -sus.x * .10 + z.liber * .010 * plutire(t * 1.3, 3.3), 3.6, .6, h); }
      z.yaw = clamp(yaw.x, -.34, .34); z.sus = sus.x; z.rula = clamp(rula.x, -.21, .21); z.x = -z.rula * .10; z.y = urca.x; z.acc = dt > 0 ? [sus.v - v0[1], yaw.v - v0[0], rula.v - v0[2], urca.v - v0[3]].map(x => clamp(x / dt, -40, 40)) : [0, 0, 0, 0]; z.vit = [sus.v, yaw.v, rula.v];
    },
    /* După ce pagina a mutat camera: viteza, stelele și părul. gata = intro-ul s-a încheiat; stins = nu zboară (calculator slab, mișcare redusă). */
    pas(dt, cam, gata, stins) {
      const drum = clamp(AX.dot(cam.position) - AX.dot(poza.position), 0, D - .02), ap = Math.log(D / (D - drum)), d = salt(ap) - salt(apropiere); apropiere = ap; z.text = 1 - smoothstep(ap, .03, .35); U.uAntet.value = .62 * z.text * smoothstep(Math.abs(z.rula), .025, .095); // când se înclină, părul urcă sub antet: acolo se stinge, ca numele și meniul să se citească
      if (stins) { ritm = 0; U.uViteza.value = 0; U.uDrum.value = (U.uDrum.value + d * .06 + TUNEL) % TUNEL; linisteste(dt); return; }
      if (dt <= 0) return; ritm += (clamp(d / dt / 13, -9, 9) - ritm) * exp(dt, 12);
      impinge(motor, gata ? 1 : .22, 2.3, .52, dt); const croaziera = 1.5 * motor.x * (1 + .10 * plutire(t * .7, 1.1)), V = croaziera + ritm * 13;
      U.uDrum.value = ((U.uDrum.value + croaziera * dt + d) % TUNEL + TUNEL) % TUNEL; U.uViteza.value = V;
      curba.forEach((a, i) => impinge(a, i ? z.sus * .22 : -z.yaw * .30, 3.1, .8, dt)); U.uCurba.value.set(curba[0].x / TUNEL, curba[1].x / TUNEL, Math.cos(z.rula * .35), -Math.sin(z.rula * .35));
      z.flux = (z.flux + dt * clamp(V * .115, -1.5, 1.5)) % (2 * Math.PI);
      parul(dt, gata);
    },
    stare: () => ({ yaw: z.yaw, sus: z.sus, rula: z.rula, V: U.uViteza.value, ritm, rafala, trasM, val, lant: LANT }),
  };
  function linisteste(dt) { const k = exp(dt, 6); z.rula += (0 - z.rula) * k; rula.x = z.rula; z.x += (0 - z.x) * k; z.y += (0 - z.y) * k; for (const p of LANT) for (const l of p) for (let n = 0; n < 3; n++) for (let q = 0; q < 4; q++) { l.v[n][q] = 0; l.x[n][q] = Math.abs(l.x[n][q]) < 1e-4 ? 0 : l.x[n][q] * (1 - k); } trimite(); }
  function parul(dt, gata) {
    // rafalele: rare, de fiecare dată altfel, vin dintr-o parte și ajung și în cealaltă mai slabe
    urm -= dt; if (urm <= 0 && gata) { const p = zar() < .5 ? 0 : 1, a = .45 + .55 * zar(); tr[p] = a; tr[1 - p] = a * (.25 + .5 * zar()); urm = 3.8 + 5.5 * zar(); } for (let p = 0; p < 2; p++) { tr[p] *= Math.exp(-dt * 1.15); rafala[p] += (tr[p] - rafala[p]) * exp(dt, 3.2); }
    const fug = Math.max(0, ritm), inapoi = Math.min(0, ritm), pornire = clamp(motor.v * .10, -.05, .22), tras = .95 * (1 - Math.exp(-fug / 1.5)) - .20 * (1 - Math.exp(inapoi / 1.2)) + pornire; trasM += (tras - trasM) * exp(dt, tras > trasM ? 14 : 5); const raf = Math.max(rafala[0], rafala[1]), ager = 1 + .5 * raf + 1.4 * Math.max(0, trasM);
    U.uVal.value.x += dt * 1.75 * ager * (1 + .22 * plutire(t * .6, 2.9)); U.uVal.value.y += dt * 3.9 * ager * (1 + .25 * plutire(t * .9, .7)); U.uTaie.value.x += dt * 11 * ager; U.uTaie.value.y += dt * 8.3 * ager;
    val += ((.80 + .22 * plutire(t * .8, 4.4) + .75 * raf) * (1 - .6 * clamp(trasM, 0, 1)) - val) * exp(dt, 3); U.uVal.value.z = val * smoothstep(U.uT.value, 0, 2.5); U.uVal.value.w = (.010 + .012 * raf + .012 * Math.max(0, trasM)) * smoothstep(U.uT.value, 0, 2.5);
    const n = Math.ceil(dt / .005), h = dt / n, A = z.acc || [0, 0, 0, 0], W = z.vit || [0, 0, 0], O = [A[0], A[1], A[2]], incordat = 1 + 2 * Math.max(0, trasM); // vântul puternic întinde șuvițele: răspund mai repede
    for (let p = 0; p < 2; p++) { const semn = p ? 1 : -1, g = rafala[p];
      for (let f = 0; f < 2; f++) { const { k, r, c } = FEL[f], { x, v } = LANT[p][f], usor = f ? 1.25 : 1;
        for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const e = (j + 1) / 3; for (let q = 0; q < 4; q++) {
          let F = q < 3 ? -O[q] * (.75 + .55 * e) * GREU[q] - W[q] * c[j] * .62 * GREU[q] : trasM * (r[j] + 8) * (.92 + .42 * e) * usor * incordat + g * (1.2 + 2.2 * e) * usor;
          if (q === 2) F += semn * (-A[3] * 7 * e + g * (1.6 + 4.2 * e) * usor * Math.sin(U.uVal.value.x * .8 + p * 2.1 - e * 1.6));
          v[j][q] += (F - incordat * (k[j] * (x[j][q] - (j ? x[j - 1][q] : 0)) - (j < 2 ? k[j + 1] * .45 * (x[j + 1][q] - x[j][q]) : 0) + r[j] * x[j][q]) - c[j] * Math.sqrt(incordat) * v[j][q]) * h; }
          for (let q = 0; q < 4; q++) x[j][q] = clamp(x[j][q] + v[j][q] * h, q === 3 ? -.16 : -.62, q === 3 ? .95 : .62); } } }
    trimite();
  }
  const GREU = [.8, .95, 1.6]; // pe care axă se simte mai tare greutatea; înclinarea se vede cel mai bine din față
  const M = [[9, -4.5, 1], [-22.5, 18, -4.5], [13.5, -13.5, 4.5]], ia = (l, m, q) => m[0] * l.x[0][q] + m[1] * l.x[1][q] + m[2] * l.x[2][q];
  function trimite() { // o curbă de gradul trei prin cele trei verigi; smocurile dintre grele și ușoare iau o parte din amândouă
    for (let p = 0; p < 2; p++) M.forEach((m, i) => { const a = U.uPar.value[p * 6 + i], b = U.uPar.value[p * 6 + 3 + i]; for (let q = 0; q < 4; q++) { const g = ia(LANT[p][0], m, q); a.setComponent(q, g); b.setComponent(q, ia(LANT[p][1], m, q) - g); } });
  }
  return z;
}
export const uniformeZbor = () => ({ uPar: { value: Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uVal: { value: new THREE.Vector4(0, 0, 0, 0) }, uTaie: { value: new THREE.Vector4(0, 0, 0, 0) }, uAntet: { value: 0 }, uDrum: { value: 0 }, uViteza: { value: 0 }, uCurba: { value: new THREE.Vector4(0, 0, 1, 0) } });
