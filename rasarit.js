/* Care intro merge: 'lumina' e cel de acum (fișierul ăsta), 'contur' e cel vechi, cu linii, păstrat întreg în pagina.js. Se schimbă aici, iar pentru o comparație rapidă ajunge ?intro=contur în adresă. */
export const INTRO = new URLSearchParams(location.search).get('intro') === 'contur' ? 'contur' : 'lumina';

/* Intro-ul „lumina”. Din centru, de jos, urcă un fir de lumină: înălțimea lui e cât s-a încărcat. Când ea e gata, firul prinde putere de jos în sus, iar cromul o prinde odată cu el (fata/fata.js, RASARIT).
   Apoi se rupe în două, ca o ușă, și tot ce rămâne între cele două tuburi e aprins: ea, stelele, mottoul, meniul, butonul.
   Timpul t e în secunde: −1..0 urcă firul (cât se încarcă), 0..FINAL e lumina. */
export const FINAL = 3.2, POZA = 1.2; // POZA = de când se poate vedea poza ei, dacă modelul întârzie
const RUPE = 1.02, IESE = 2.5, GATA = .62, ZB = .17; // când se rupe firul, când au ieșit tuburile din ecran, de la ce înălțime poate începe lumina, unde stau tuburile (metri în fața ei, ca în fata.js)
const $ = s => document.querySelector(s), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lin = (a, b, x) => clamp((x - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k, moale = x => x * x * (3 - 2 * x), fin = x => x * x * x * (x * (6 * x - 15) + 10);
const penumbra = W => clamp(W * .11, 56, 170), deschis = (t, W) => (W / 2 + penumbra(W) + 40) * lin(RUPE, IESE, t) ** 2.3; // cât s-au depărtat tuburile, în pixeli: încet la început, apoi sigur, până iese și marginea moale a luminii din ecran

/* Un tub, desenat o singură dată: miez alb de doi pixeli, luciu rece lângă el, albastru spre margini. Vârful se subțiază. Puțin zar în transparență, ca albastrul stins să nu facă trepte. */
const MIC = Math.min(innerWidth, innerHeight) < 600, LAT = MIC ? 150 : 260;
function tub() {
  const c = document.createElement('canvas'), d = Math.min(3, devicePixelRatio || 1), W = c.width = Math.round(LAT * d), H = c.height = 640, x = c.getContext('2d'), I = x.createImageData(W, H), D = I.data;
  for (let j = 0; j < H; j++) { const v = j / H, varf = moale(lin(0, .10, v)), larg = moale(lin(.01, .20, v)) * (.6 + .4 * lin(0, .5, v));
    for (let i = 0; i < W; i++) { const u = Math.abs((i + .5) / d - LAT / 2), m = Math.exp(-((u / 1.1) ** 2)) * varf, a = Math.exp(-u / 5) * .40 * varf, l = .20 / (1 + (u / (LAT * .073)) ** 2) * moale(lin(LAT / 2, LAT / 4, u)) * larg, r = m + a * .55 + l * .20, g = m + a * .78 + l * .50, b = m + a * 1.05 + l, s = Math.min(1, Math.max(r, g, b)), k = (j * W + i) * 4;
      if (s > .002) { D[k] = r / s * 255; D[k + 1] = g / s * 255; D[k + 2] = b / s * 255; D[k + 3] = s * 255 + (Math.random() - .5) * 1.5; } } }
  x.putImageData(I, 0, 0); return c;
}
const copie = c => { const e = document.createElement('canvas'); e.width = c.width; e.height = c.height; e.getContext('2d').drawImage(c, 0, 0); return e; };

/* Urcarea merge pe firul browserului, nu pe al paginii: cât se citește modelul pagina stă o clipă pe loc, dar lumina nu. Ținta e progresul real; viteza se apropie lin de ce permite el, deci nu sare și nu se oprește brusc. */
const coboara = h => ((1 - h) * 100 / 1.3).toFixed(3) + '%', loc = h => `translate3d(0,${coboara(h)},0)`; // tubul e mai lung decât ecranul (rasarit.css), deci vârful poate ieși pe sus fără să i se vadă capătul de jos
let raza = null, podea, st, dr, urcare = null, adus = 0, viteza = 1, ceas = 0, plecat = null, avant = .9, asteptari = [];
const inaltime = () => urcare?.effect.getComputedTiming().progress ?? 0;
function conduce() { const h = inaltime(), tinta = clamp((adus * 1.02 - h) * 7, .04, 1), v = viteza + (tinta - viteza) * .3; if (Math.abs(v - viteza) > .012) urcare.updatePlaybackRate(viteza = v); if (h >= GATA) anunta(); }
const anunta = () => { for (const f of asteptari.splice(0)) f(); };
/* De unde a rămas firul și cu viteza pe care o avea, până dincolo de marginea de sus. */
const suie = s => (2 * s ** 3 - 3 * s * s + 1) * plecat + (s ** 3 - 2 * s * s + s) * 1.15 * avant + (3 * s * s - 2 * s ** 3) * 1.22;
export const progres = p => { adus = clamp(p); };
/* Se încheie când firul e destul de sus ca lumina să poată începe din el. */
export const urcat = () => new Promise(da => { if (!urcare || plecat !== null || inaltime() >= GATA) da(); else asteptari.push(da); });

export function porneste(fix) {
  if (raza) return; raza = document.createElement('div'); raza.className = 'raza'; raza.setAttribute('aria-hidden', 'true'); podea = document.createElement('i'); st = tub(); dr = copie(st); raza.style.setProperty('--tub', LAT + 'px'); raza.append(podea, st, dr); $('.zgomot').before(raza); document.documentElement.classList.add('rasare');
  if (fix) return; podea.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease-out' });
  urcare = dr.animate([{ transform: loc(0) }, { transform: loc(1) }], { duration: 1400, easing: 'cubic-bezier(.5,.06,.55,.95)', fill: 'both' }); ceas = setInterval(conduce, 60);
}

/* Ce e în lumina ușii și ce nu: fiecare bucată a interfeței are o mască moale, din locul ei din pagină. Safari taie tot ce iese din cutia bucății, oricum i-ai cere, deci cutia trebuie să cuprindă tot desenul: semnul PS are cutia lui, iar textul și butonul au aer în jur (stil.css). Locurile se citesc când se rupe firul și după fiecare redimensionare. */
const BUCATI = ['.motto', '.nume b', 'nav', '.selector', '.tasta']; let bucati = null, cheie = '', gatit = false;
function masca(b, X, W) { // masca e mai lată decât bucata cu 80 px de fiecare parte, ca umbrele și inelele care ies din ea să nu fie tăiate
  const s = penumbra(W), c = W / 2 - b.x + 80, a = c - X, z = c + X; if (a + s <= 50 && z - s >= b.w + 110) return ''; if (X <= 0 || a > b.w + 160 || z < 0) return 'linear-gradient(transparent,transparent)';
  return `linear-gradient(90deg,transparent ${a.toFixed(1)}px,#000 ${Math.min(c, a + s).toFixed(1)}px,#000 ${Math.max(c, z - s).toFixed(1)}px,transparent ${z.toFixed(1)}px)`; }
/* Întâi proprietatea fără prefix: -webkit-mask-clip nu știe „no-clip”, care în Chrome lasă și umbrele întregi. */
function pune(b, m) { if (b.m === m) return; b.m = m; const e = b.e.style; for (const p of ['mask', 'webkitMask']) if (p + 'Image' in e) { e[p + 'Image'] = m; e[p + 'Clip'] = m && 'no-clip'; e[p + 'Position'] = m && '-80px 0'; e[p + 'Size'] = m && `${b.w + 160}px 100%`; e[p + 'Repeat'] = m && 'repeat-y'; break; } }

/* Pagina la secunda t. Întoarce true când lumina a trecut de „Sari peste intro”: de atunci meniul e liber. */
export function pagina(t, { W, H }) {
  if (t >= FINAL && gatit) return true; const sari = $('#sari'), scrie = $('#scrie');
  const acum = `${W} ${H} ${t >= RUPE}`; if (cheie !== acum) { cheie = acum; bucati = BUCATI.flatMap(q => { const e = $(q); if (!e) return []; const v = bucati?.find(b => b.q === q)?.m, r = e.getBoundingClientRect(); return [{ q, e, x: r.left, w: r.width, m: v }]; }); const r = sari.firstElementChild.getBoundingClientRect(); bucati.sari = Math.max(30, Math.abs((r.left + r.right) / 2 - W / 2) - r.width / 2 - 40); }
  if (raza) {
    if (t >= 0 && plecat === null) { plecat = urcare ? inaltime() : GATA; if (urcare) { urcare.currentTime += 16; avant = Math.max(0, inaltime() - plecat) / .016 * viteza; } clearInterval(ceas); anunta(); urcare?.cancel(); urcare = null; }
    if (plecat !== null || !urcare) { const h = plecat === null ? fin(clamp(1 + t)) * GATA : suie(lin(0, 1.15, t)), X = deschis(t, W), putere = fin(lin(.05, .95, t)), sta = 1 - moale(lin(IESE - .55, IESE + .1, t)), larg = 1 + 1.6 * lin(RUPE, IESE, t);
      dr.style.transform = `translate3d(${X.toFixed(1)}px,${coboara(h)},0) scaleX(${larg.toFixed(3)})`; st.style.transform = `translate3d(${(-X).toFixed(1)}px,${coboara(putere * 1.22)},0) scaleX(${larg.toFixed(3)})`;
      dr.style.opacity = lerp(.62, 1, moale(lin(.3, 1, t))) * sta; st.style.opacity = sta; podea.style.opacity = moale(lin(-1, -.3, t)) * (1 - moale(lin(1.2, 2.3, t))); }
    if (t >= FINAL) { raza.remove(); raza = null; document.documentElement.classList.remove('rasare'); }
  }
  const X = deschis(t, W); for (const b of bucati) pune(b, t >= FINAL ? '' : masca(b, X, W));
  const s = t >= FINAL ? 1 : moale(lin(Math.max(0, bucati.sari - 100), bucati.sari, X)); sari.style.opacity = 1 - s; scrie.style.visibility = X > 0 ? '' : 'hidden'; scrie.inert = s < 1; // butonul îl descoperă lumina, dar se poate apăsa abia după ce pleacă „Sari peste intro”, care stă în același loc
  sari.style.visibility = s >= 1 ? 'hidden' : ''; gatit = t >= FINAL; return s >= 1;
}
export const umbre = t => moale(lin(RUPE, IESE - .2, t));

/* Lumina din fata.js la secunda t. metri = jumătatea ecranului în dreptul ei, la un metru de cameră; sus = cât e mutată în sus pe ecran. */
export function fata(U, t, { metri, W, H, sus }) {
  const la = 1.1 - ZB, x = metri * la * W / H, y = h => (2 * h - 1 - sus) * metri * la, putere = lin(0, 1.5, t); // prin crom lumina urcă mai încet decât pe ecran: viziera o prinde ultima
  U.uAmb.value = 1; U.uRaza.value.set(deschis(t, W) / (W / 2) * x, lerp(y(-.05), 1.5, putere ** 2.2), .004, 1.3 * moale(lin(0, .55, t)) * (1 - moale(lin(IESE - .5, 3.1, t))));
  U.uUsa.value.set(3.7 * fin(lin(1.55, 3.1, t)), t >= FINAL ? 1 : 0, .16 * moale(lin(1.7, 2.4, t)) * (1 - moale(lin(2.4, FINAL, t))));
  U.uSpate.value = moale(lin(1.2, 2.7, t)); U.uSoare.value = 1.5 * moale(lin(1.0, 2.0, t)) * (1 - moale(lin(2.1, FINAL, t)));
}
export const intuneric = U => { U.uUsa.value.set(0, 0, 0); U.uRaza.value.set(0, -1, .004, 0); U.uSpate.value = U.uSoare.value = 0; };

if (INTRO === 'lumina' && document.documentElement.classList.contains('asteapta')) porneste(); // înaintea paginii: pe internet lent, lumina e primul lucru care vine
