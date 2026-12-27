import * as THREE from 'three';
import { TUNEL } from './zbor.js';
/* Cerul prin care zboară. Fiecare stea are locul ei într-un tunel adânc de 26 m: vine din spatele ei, crește, trece pe lângă marginea ecranului și o ia de la capăt, stinsă.
   Praf, stele mijlocii, câteva mari și roiuri, toate dintr-o singură comandă de desen. Fiecare e un pătrat întins în shader cât a mers steaua într-o clipă: la croazieră rămâne punct, la scroll devine linie.
   Stelele mari și roiurile sunt trecute și într-o hartă a cerului, desenată o singură dată la pornire. Cromul citește din ea ce s-ar reflecta în el. */
export function creeazaStele(poza) {
  let s = 90210; const zar = () => (s = (s * 16807) % 2147483647) / 2147483647, clopot = () => (zar() + zar() + zar() + zar() - 2) * .87, L = [], A = [], mari = [];
  // locul de-a curmezișul tunelului e în metri; mai dese spre mijloc, ca să iasă de după ea, nu doar pe la colțuri
  const pune = (x, y, ad, px, lum, fel) => { L.push(x, y, (ad % TUNEL + TUNEL) % TUNEL); A.push(px, lum, zar(), fel); }, loc = (min, k) => { const r = min + (1 - min) * zar() ** k, a = zar() * 6.2832; return [r * Math.cos(a) * 12.5, r * Math.sin(a) * 8.5]; };
  for (let i = 0; i < 11000; i++) pune(...loc(.03, .74), TUNEL * zar(), 21 + 19 * zar(), .42 + .58 * zar() ** 1.3, 0);
  for (let i = 0; i < 2300; i++) pune(...loc(.03, .70), TUNEL * zar(), 58 + 52 * zar(), .75 + .25 * zar(), 0);
  for (let i = 0; i < 22; i++) { const [x, y] = loc(.12, .72), ad = TUNEL * (i + .6 * zar()) / 22, raza = .40 + .45 * zar(); pune(x, y, ad, raza, .16, 1);
    for (let j = 0; j < 90; j++) { const k = .35 + 1.1 * zar(); pune(x + clopot() * raza * k * 1.5, y + clopot() * raza * k, ad + clopot() * raza, 18 + 26 * zar() ** 2, .5 + .5 * zar(), 0); } }
  for (let i = 0; i < 230; i++) { const r = .08 + .92 * zar() ** .72, a = i * 2.4 + .6 * zar(); pune(r * Math.cos(a) * 12.5, r * Math.sin(a) * 8.5, TUNEL * (i + zar()) / 230, 480 + 760 * zar() ** 1.8, .82 + .18 * zar(), 2); }

  // harta pentru reflexii: ce e în spatele ei se vede doar pieziș, ce e în fața ei stă pe bolta din spatele privitorului
  const ROI = [[-.205, .118, .030, 90], [.222, .086, .032, 100], [-.268, -.012, .024, 60], [.128, .160, .020, 44], [.285, -.02, .022, 50], [.330, -.06, .03, 50], [-.36, .10, .03, 50], [.02, .26, .03, 50]];
  for (const [cx, cy] of ROI) mari.push([cx, cy, -1, 5.5, .30, 2]);
  const STEA = [[-.163, .116, 84, 1], [.268, .076, 76, 1], [.098, .136, 40, .85], [-.262, .052, 60, .9], [-.120, .158, 38, .8], [.292, .030, 52, .85], [-.236, -.055, 40, .7], [.158, .097, 36, .8], [-.298, .108, 46, .85], [.36, .05, 34, .9], [-.39, -.02, 34, .9], [.05, .30, 36, .9], [-.09, .24, 28, .8]];
  for (const [x, y, px, lum] of STEA) mari.push([x, y, -1, .5 + px * .006, lum, mari.length % 2]);
  // ce stă în spatele privitorului nu se vede direct, doar în reflexii: stele rare și trei roiuri, așezate ca pe bolta din fața ei
  const bolta = (az, el, r, l, fel) => mari.push([Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el), r, l, fel]);
  for (let i = 0; i < 46; i++) { const k = zar(); bolta((zar() - .5) * 5.2, -.35 + 1.7 * zar(), .30 + .55 * k * k, .45 + .55 * k, i % 2); }
  for (let i = 0; i < 90; i++) { const k = zar(), a = zar() * 6.2832, y = zar() * 2 - 1, r = Math.sqrt(1 - y * y), z = r * Math.cos(a); if (z < .55 && z > -.9) mari.push([r * Math.sin(a), y, z, .28 + .5 * k * k, .45 + .5 * k, i % 2]); } // restul bolții, ca reflexiile să nu se golească pe parcurs
  for (const [az, el, r] of [[-.95, .62, .20], [1.25, .95, .24], [.35, .30, .15], [2.1, .45, .2]]) { bolta(az, el, r * 38, .16, 2); for (let i = 0; i < 34; i++) { const k = zar(); bolta(az + clopot() * r * 1.3, el + clopot() * r, .16 + .34 * k * k, .35 + .6 * k, i % 2); } }

  /* Din cele vreo 15 mii de stele se văd cam 2 mii și jumătate deodată. Procesorul le alege la fiecare cadru (o împărțire de stea), iar placa video primește numai pe ele.
     La croazieră pleacă drept puncte, cel mai ieftin; când prinde viteză, drept pătrate care se pot întinde. Aceeași stea arată la fel în amândouă. */
  const N = A.length / 4, F = new Float32Array(N * 7); for (let i = 0; i < N; i++) { F.set(L.slice(i * 3, i * 3 + 3), i * 7); F.set(A.slice(i * 4, i * 4 + 4), i * 7 + 3); }
  const coada = (Fel, g, nume) => { const b = new Fel(new Float32Array(N * 7), 7); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nume, new THREE.InterleavedBufferAttribute(b, 3, 0)); g.setAttribute('stea', new THREE.InterleavedBufferAttribute(b, 4, 3)); return b; };
  const gp = new THREE.BufferGeometry(), gl = new THREE.InstancedBufferGeometry(), bp = coada(THREE.InterleavedBuffer, gp, 'position'), bl = coada(THREE.InstancedInterleavedBuffer, gl, 'loc'); let puncte = null, linii = null, U = null;
  gl.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3)); gl.setIndex([0, 1, 2, 2, 1, 3]);
  function alege(cam, text) {
    const V = U.uViteza.value, iute = Math.abs(V) > 2.4, B = iute ? bl : bp, G = B.array, e = cam.projectionMatrix.elements, drum = U.uDrum.value, { x: kx, y: ky, z: c, w: s } = U.uCurba.value, lung = Math.max(0, V * .055); let n = 0; puncte.visible = !iute; linii.visible = iute;
    for (let i = 0; i < F.length; i += 7) {
      let d = F[i + 2] - drum; if (d < 0) d += TUNEL; if (d < .8 || d > TUNEL * .985) continue; const q = 1 / (d + lung), fel = F[i + 6], m = fel === 1 ? 1.35 : fel === 2 ? 1.1 : 1.02, x = (c * F[i] - s * F[i + 1] + kx * d * d) * q * e[0] - e[8]; if (x > m || x < -m) continue;
      const y = (s * F[i] + c * F[i + 1] + ky * d * d) * q * e[5] - e[9]; if (y > m || y < -m || (text > .99 && y < -.7 && F[i + 5] < .55 && fel !== 1)) continue; for (let k = 0; k < 7; k++) G[n++] = F[i + k]; }
    if (iute) gl.instanceCount = n / 7; else gp.setDrawRange(0, n / 7); B.clearUpdateRanges(); B.addUpdateRange(0, n); B.needsUpdate = true;
  }
  const uCerR = { value: new THREE.Matrix3() }, uClip = { value: new THREE.Vector3(1, 1, 1) }, uCer = { value: harta(mari, poza) }, uMarime = { value: 1 }, uText = { value: 1 };
  return {
    uniforme: { uCer, uCerR, uClip }, uMarime, uText,
    pune(U0) { U = U0; const vs = `attribute vec4 stea; uniform float uT, uDpr, uSpate, uMarime, uDrum, uViteza, uText; uniform vec2 uRez; uniform vec4 uCurba; varying vec3 vS;
        #ifdef LINII
        attribute vec3 loc; varying vec4 vQ; varying vec2 vD;
        #else
        #define loc position
        #endif
        vec2 unde(float d){ vec2 p = (loc.x * uCurba.zw + loc.y * vec2(-uCurba.w, uCurba.z)) / d + uCurba.xy * d; return vec2(p.x * projectionMatrix[0][0] - projectionMatrix[2][0], p.y * projectionMatrix[1][1] - projectionMatrix[2][1]); } // când ea virează, capătul tunelului fuge în partea cealaltă
        void main(){ float d = mod(loc.z - uDrum, ${TUNEL.toFixed(1)}), mare = step(1.5, stea.w), roi = step(.5, stea.w) - mare; vec2 a = unde(max(d, .5));
          float px = roi > .5 ? stea.x / d * projectionMatrix[1][1] * uRez.y : clamp(stea.x / d, mare > .5 ? 30. : 1.7, mare > .5 ? 120. : 8.) * uDpr * uMarime, h = max(px, 1.6) * .5, len = 0.;
          float lum = stea.y * uSpate * (1. - smoothstep(${(TUNEL * .72).toFixed(1)}, ${TUNEL.toFixed(1)}, d)) * smoothstep(.7, 1.5, d) * mix(1., smoothstep(4., 9., d), roi) * (1. + .20 * sin(uT * (.45 + 1.5 * stea.z) + stea.z * 44.) * step(.01, uT)) * min(1., px * px / 2.56);
          float jos = 1. - smoothstep(-.62, -.24, a.y), sus = smoothstep(.80, .95, a.y); lum *= 1. - uText * max(jos * (stea.z < .55 ? 1. : .55), sus * (stea.z < .4 ? 1. : .45)); // sub text rămân puține și stinse
          #ifdef LINII
          float du = clamp(d + uViteza * mix(.012, .055, smoothstep(2., 14., abs(uViteza))), .5, ${TUNEL.toFixed(1)}); vec2 j = uRez * .5, dir = (a - unde(du)) * j, q = position.xy; len = length(dir); dir = len > .01 ? dir / len : vec2(1., 0.); len = min(len, uRez.y * .9) * (1. - roi); lum *= mix(1., mare > .5 ? .8 : .28 + .42 * stea.z, smoothstep(0., 26., len / h)); h *= 1. + .35 * smoothstep(4., 40., len / h);
          a += (mix(-dir * len, vec2(0.), q.x * .5 + .5) + (dir * q.x + vec2(-dir.y, dir.x) * q.y) * h) / j; vQ = vec4(q.x * h + (q.x * .5 - .5) * len, q.y * h, h, len); vD = dir;
          #else
          gl_PointSize = h * 2.;
          #endif
          vS = vec3(stea.w, lum, exp(-len / (h * .30))); gl_Position = lum < .006 ? vec4(2., 2., 2., 1.) : vec4(a, .99998, 1.); }`, // în spatele a tot ce e în scenă
      fs = `varying vec3 vS;
        #ifdef LINII
        varying vec4 vQ; varying vec2 vD;
        #endif
        void main(){
          #ifdef LINII
          vec2 q = vec2(vQ.x > 0. ? vQ.x : min(0., vQ.x + vQ.w), vQ.y) / vQ.z, b = abs(vec2(vD.x * q.x - vD.y * q.y, vD.y * q.x + vD.x * q.y)); float coada = mix(1., .25, clamp(-vQ.x / max(vQ.w, 1.), 0., 1.) * (1. - vS.z));
          #else
          vec2 q = gl_PointCoord * 2. - 1., b = abs(q); const float coada = 1.;
          #endif
          float r = dot(q, q), a; if(vS.x < .5) a = exp(-r * 3.4); else if(vS.x < 1.5) a = exp(-r * 4.5) * (1. - smoothstep(.7, 1., r)); // roiul are o ceață slabă
          else a = exp(-r * 95.) * 1.3 + exp(-r * 16.) * .20 + (exp(-b.x * 46.) * pow(max(1. - b.y, 0.), 4.) + exp(-b.y * 46.) * pow(max(1. - b.x, 0.), 4.)) * .55 * vS.z; // miez, halou și patru raze scurte; la viteză razele se strâng
          a *= vS.y * coada; if(a < .004) discard; gl_FragColor = vec4(vec3(.90, .96, 1.) * a, 1.); }`;
      const m = linii => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, defines: linii ? { LINII: '' } : {}, vertexShader: vs, fragmentShader: fs, uniforms: { uT: U.uT, uDpr: U.uDpr, uSpate: U.uSpate, uRez: U.uRez, uDrum: U.uDrum, uViteza: U.uViteza, uCurba: U.uCurba, uMarime, uText } });
      puncte = new THREE.Points(gp, m(false)); linii = new THREE.Mesh(gl, m(true)); const cer = new THREE.Group(); for (const o of [puncte, linii]) { o.frustumCulled = false; o.renderOrder = 1; cer.add(o); } return cer; },
    /* Cerul din reflexii curge odată cu zborul: vine de peste creștet și coboară pe vizieră. Se dă și puțin înapoi când capul se întoarce. */
    misca(cam, t, yaw, sus, zbor) {
      alege(cam, uText.value = zbor.text); E.set(sus * .10 + zbor.flux, yaw * .16, t * .0016); R.makeRotationFromEuler(E);
      uCerR.value.setFromMatrix4(R2.copy(BAZA).multiply(R).multiply(BAZAI).invert()); uClip.value.set(1 + .28 * Math.sin(t * .8), 1 + .28 * Math.sin(t * 1.05 + 2), 1);
    },
  };
}
const E = new THREE.Euler(), R = new THREE.Matrix4(), R2 = new THREE.Matrix4(), BAZA = new THREE.Matrix4(), BAZAI = new THREE.Matrix4();
/* Harta cerului: un cub cu șase fețe. Roșu și verde sunt două familii de stele care pâlpâie pe rând, albastru e ceața roiurilor. */
function harta(mari, poza) {
  BAZA.extractRotation(poza.matrixWorld); BAZAI.copy(BAZA).invert();
  const N = 512, v = new THREE.Vector3(), dir = mari.map(([x, y, z]) => v.set(x, y, z).normalize().applyMatrix4(BAZA).toArray()), PX = N / 90; // aproximativ pixeli pe grad
  const FETE = [d => [-d[2], -d[1], d[0]], d => [d[2], -d[1], -d[0]], d => [d[0], d[2], d[1]], d => [d[0], -d[2], -d[1]], d => [d[0], -d[1], d[2]], d => [-d[0], -d[1], -d[2]]];
  const fete = FETE.map(f => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.globalCompositeOperation = 'lighter';
    mari.forEach(([, , , raza, lum, fel], i) => { const [a, b, m] = f(dir[i]); if (m < .25) return; const px = (a / m + 1) / 2 * N, py = (b / m + 1) / 2 * N, r = raza * PX * (fel === 2 ? 2.2 : 4) / Math.sqrt(m); if (px < -r || py < -r || px > N + r || py > N + r) return;
      const g = x.createRadialGradient(px, py, 0, px, py, r), k = q => { const w = Math.round(255 * lum * q); return `rgb(${fel === 0 ? w : 0},${fel === 1 ? w : 0},${fel === 2 ? w : 0})`; };
      for (const [p, q] of fel === 2 ? [[0, 1], [.3, .62], [.6, .2], [1, 0]] : [[0, 1], [.13, 1], [.24, .42], [.42, .12], [1, 0]]) g.addColorStop(p, k(q)); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }); return c; });
  const t = new THREE.CubeTexture(fete); t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
