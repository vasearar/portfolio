import * as THREE from 'three';
/* Cerul din spatele fetei. Trei feluri de stele: praf mic, stele mijlocii și câteva mari, plus patru roiuri.
   Toate sunt un singur obiect cu puncte, deci placa video le desenează dintr-o singură comandă; pâlpâirea se socotește tot acolo.
   Stelele mari și roiurile sunt trecute și într-o hartă a cerului, desenată o singură dată la pornire. Cromul citește din ea ce s-ar reflecta în el. */
export function creeazaStele(poza) {
  let s = 90210; const zar = () => (s = (s * 16807) % 2147483647) / 2147483647, clopot = () => (zar() + zar() + zar() + zar() - 2) * .87, P = [], A = [], mari = [];
  // locul e în tangente față de axa camerei: ±0,15 e marginea de sus și de jos a ecranului; adâncimea dă mișcarea diferită la apropiere și la rotire
  const pune = (x, y, ad, px, lum, fel) => { P.push(x * ad, y * ad, -ad); A.push(px, lum, zar(), fel); };
  const ocolit = (x, y) => y < -.045 && Math.abs(x) < .24 && zar() < .72; // sub text rămân puține
  for (let i = 0; i < 3000; i++) { const r = Math.sqrt(zar()) * .52, a = zar() * 6.2832, x = r * Math.cos(a), y = r * Math.sin(a); if (!ocolit(x, y)) pune(x, y, 5 + 30 * zar(), 1.3 + 1.1 * zar(), .22 + .62 * zar() ** 1.8, 0); }
  for (let i = 0; i < 300; i++) { const r = Math.sqrt(zar()) * .5, a = zar() * 6.2832, x = r * Math.cos(a), y = r * Math.sin(a); if (!ocolit(x, y)) pune(x, y, 4 + 14 * zar(), 3.2 + 2.4 * zar(), .7 + .3 * zar(), 0); }
  const ROI = [[-.205, .118, .030, 90], [.222, .086, .032, 100], [-.268, -.012, .024, 60], [.128, .160, .020, 44], [.285, -.02, .022, 50], [.330, -.06, .03, 50], [-.36, .10, .03, 50], [.02, .26, .03, 50]];
  for (const [cx, cy, raza, n] of ROI) { for (let i = 0; i < n; i++) { const k = .35 + 1.1 * zar(); pune(cx + clopot() * raza * k * 1.5, cy + clopot() * raza * k, 9 + 3 * zar(), 1.6 + 2.6 * zar() ** 2, .5 + .5 * zar(), 0); } pune(cx, cy, 10, raza * 5200, .13, 1); mari.push([cx, cy, -1, 5.5, .30, 2]); }
  const STEA = [[-.163, .116, 84, 1], [.268, .076, 76, 1], [.098, .136, 40, .85], [-.262, .052, 60, .9], [-.120, .158, 38, .8], [.292, .030, 52, .85], [-.236, -.055, 40, .7], [.158, .097, 36, .8], [-.298, .108, 46, .85], [.36, .05, 34, .9], [-.39, -.02, 34, .9], [.05, .30, 36, .9], [-.09, .24, 28, .8]];
  for (const [x, y, px, lum] of STEA) { pune(x, y, 7, px, lum, 2); mari.push([x, y, -1, .5 + px * .006, lum, mari.length % 2]); }
  // ce stă în spatele privitorului nu se vede direct, doar în reflexii: stele rare și trei roiuri, așezate ca pe bolta din fața ei
  const bolta = (az, el, r, l, fel) => mari.push([Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el), r, l, fel]);
  for (let i = 0; i < 46; i++) { const k = zar(); bolta((zar() - .5) * 5.2, -.35 + 1.7 * zar(), .30 + .55 * k * k, .45 + .55 * k, i % 2); }
  for (const [az, el, r] of [[-.95, .62, .20], [1.25, .95, .24], [.35, .30, .15], [2.1, .45, .2]]) { bolta(az, el, r * 38, .16, 2); for (let i = 0; i < 34; i++) { const k = zar(); bolta(az + clopot() * r * 1.3, el + clopot() * r, .16 + .34 * k * k, .35 + .6 * k, i % 2); } }

  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('stea', new THREE.Float32BufferAttribute(A, 4));
  const uCerR = { value: new THREE.Matrix3() }, uClip = { value: new THREE.Vector3(1, 1, 1) }, uCer = { value: harta(mari, poza) }, uMarime = { value: 1 };
  return {
    uniforme: { uCer, uCerR, uClip }, uMarime,
    puncte: U => { const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { uT: U.uT, uDpr: U.uDpr, uSpate: U.uSpate, uMarime },
      vertexShader: `attribute vec4 stea; uniform float uT, uDpr, uSpate, uMarime; varying vec2 vS;
        void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z = gl_Position.w * .99998; // în spatele a tot ce e în scenă
          float px = stea.x * uDpr * uMarime, clip = 1. + (stea.w > 1.5 ? .22 : .30) * sin(uT * (.45 + 1.5 * stea.z) + stea.z * 44.) * step(.01, uT); gl_PointSize = max(px, 1.3); vS = vec2(stea.w, stea.y * clip * min(1., px * px / 1.69) * uSpate); }`,
      fragmentShader: `varying vec2 vS; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q), a;
          if(vS.x < .5) a = exp(-r * 3.4); else if(vS.x < 1.5) a = exp(-r * 4.5) * (1. - smoothstep(.7, 1., r)); // roiul are o ceață slabă
          else { vec2 b = abs(q); a = exp(-r * 95.) * 1.3 + exp(-r * 16.) * .20 + (exp(-b.x * 46.) * pow(1. - b.y, 4.) + exp(-b.y * 46.) * pow(1. - b.x, 4.)) * .55; } // miez, halou și patru raze scurte
          a *= vS.y; if(a < .004) discard; gl_FragColor = vec4(vec3(.90, .96, 1.) * a, 1.); }` })); m.frustumCulled = false; m.renderOrder = 1; m.matrixAutoUpdate = false; return m; },
    /* Cerul stă pe loc; se rotește foarte încet și se dă puțin înapoi când capul se întoarce, ca și cum te-ai mișca tu în jurul ei. */
    misca(m, t, yaw, sus) {
      E.set(sus * .10, yaw * .16, t * .0016); R.makeRotationFromEuler(E); m.matrix.multiplyMatrices(poza.matrixWorld, R); m.matrixWorldNeedsUpdate = true;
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
