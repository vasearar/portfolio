/* Interiorul vizierei: o cameră albastru petrol, rama de metal a vizierei văzută din spate și trei aparate de argint pe un arc.
   Totul e desenat o singură dată, la mărimea ecranului; la intrare doar se mărește. */
import { ECRANE } from './texte.js';
import { rulou, text, anima } from './limbi.js';
import { muta } from './adresa.js';
const $ = s => document.querySelector(s), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), redus = matchMedia('(prefers-reduced-motion: reduce)').matches;
const panza = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
let samanta = 7; const zar = () => (samanta = (samanta * 16807) % 2147483647) / 2147483647;

/* Imaginile desenate aici intră în CSS printr-o adresă scurtă (blob), nu cu tot conținutul lor scris în ea: altfel browserul recitește sute de mii de litere la fiecare schimbare de stil. */
export const adresa = c => URL.createObjectURL(new Blob([Uint8Array.from(atob(c.toDataURL().split(',')[1]), x => x.charCodeAt(0))], { type: 'image/png' }));
/* Firul metalului periat: dungi lungi și slabe, nu grăunte. */
export const fir = (() => { const w = 700, h = 260, c = panza(w, h), x = c.getContext('2d'), d = x.createImageData(w, h); for (let j = 0; j < h; j++) { const baza = (zar() - .5) * 26; let v = 0; for (let i = 0; i < w; i++) { v = v * .985 + (zar() - .5) * 2.4; const q = clamp(128 + baza + v * Math.sin(Math.PI * i / w) + (zar() - .5) * 5, 0, 255), k = (j * w + i) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = q; d.data[k + 3] = 255; } } x.putImageData(d, 0, 0); document.documentElement.style.setProperty('--fir', `url(${adresa(c)})`); return c; })();

/* Coperțile: țin locul lucrărilor. Patru lumini, toate din albastrul petrol #243444, fără nicio marcă. */
const RAMPA = [[0, [9, 14, 19]], [.3, [24, 36, 48]], [.55, [46, 71, 95]], [.78, [116, 149, 178]], [1, [228, 238, 246]]];
const ton = (v, a = 1) => { let i = 1; while (i < 4 && RAMPA[i][0] < v) i++; const [p, A] = RAMPA[i - 1], [q, B] = RAMPA[i], k = clamp((v - p) / (q - p)); return `rgba(${A.map((x, j) => Math.round(x + (B[j] - x) * k)).join()},${a})`; };
function coperta(fel) {
  const w = 960, h = 600, c = panza(w, h), x = c.getContext('2d'), rad = (cx, cy, r0, r1, st) => { const g = x.createRadialGradient(cx, cy, r0, cx, cy, r1); for (const [a, b] of st) g.addColorStop(a, b); return g; };
  x.fillStyle = ton(0); x.fillRect(0, 0, w, h); fel %= 4;
  if (fel === 0) { // un disc văzut din față
    const g = x.createConicGradient(.6, w * .62, h * .5), n = 48; for (let i = 0; i <= n; i++) { const a = i / n, v = Math.pow(.5 + .5 * Math.cos(a * Math.PI * 4 + .8), 3); g.addColorStop(a, ton(.18 + .76 * v)); }
    x.fillStyle = g; x.beginPath(); x.arc(w * .62, h * .5, h * .72, 0, 7); x.arc(w * .62, h * .5, h * .12, 0, 7, true); x.fill(); x.strokeStyle = 'rgba(220,240,255,.5)'; for (const r of [.12, .16, .19]) { x.beginPath(); x.arc(w * .62, h * .5, h * r, 0, 7); x.stroke(); } }
  if (fel === 1) { // orizontul unei planete
    x.fillStyle = rad(w * .5, h * 1.72, h * 1.02, h * 1.62, [[0, ton(1)], [.05, ton(.82)], [.2, ton(.56)], [.55, ton(.32)], [1, ton(0, 0)]]); x.fillRect(0, 0, w, h); x.fillStyle = rad(w * .42, h * 1.6, 0, h * 1.13, [[0, ton(.22)], [.9, ton(.06)], [1, ton(0)]]); x.beginPath(); x.arc(w * .5, h * 1.72, h * 1.03, 0, 7); x.fill(); }
  if (fel === 2) { // raze care vin din dreapta
    for (let i = 0; i < 46; i++) { const a = Math.PI + (zar() - .5) * 1.5, s = .006 + zar() * .035, v = zar(); x.fillStyle = ton(.6 + .3 * v, .05 + .16 * v); x.beginPath(); x.moveTo(w * .92, h * .42); x.lineTo(w * .92 + Math.cos(a - s) * 1500, h * .42 + Math.sin(a - s) * 1500); x.lineTo(w * .92 + Math.cos(a + s) * 1500, h * .42 + Math.sin(a + s) * 1500); x.fill(); }
    x.globalCompositeOperation = 'lighter'; x.fillStyle = rad(w * .92, h * .42, 0, h * .9, [[0, ton(.97, .95)], [.12, ton(.7, .55)], [1, ton(.4, 0)]]); x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over'; }
  if (fel === 3) { // sticlă riflată
    const p = 40; for (let i = 0; i < w / p; i++) for (let k = 0; k < p; k++) { const u = i * p + k, a = u + (k - p / 2) * 7, y = .55 + .28 * Math.sin(a * .0042 + .6), g = x.createLinearGradient(0, 0, 0, h); for (let q = 0; q <= 8; q++) { const v = Math.exp(-(((q / 8 - y) * 3.4) ** 2)); g.addColorStop(q / 8, ton(v * .92)); } x.fillStyle = g; x.fillRect(u, 0, 1.5, h); } }
  return c;
}

/* Aparatele */
const SAGEATA = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d > 0 ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'}"/></svg>`;
const numele = r => r.nume || text(r.t); let ales = 1; const aparate = [];
function construieste() {
  const loc = $('.ecrane'); ECRANE.forEach((E, i) => {
    const a = document.createElement('article'); a.className = 'aparat'; a.dataset.ecran = E.id;
    a.innerHTML = `<div class="ecran"><div class="imagine"><div class="straturi"></div><strong><span class="mare"></span></strong><em><span data-t="${E.nota}">${text(E.nota)}</span></em></div><ol>${E.randuri.map((r, k) => `<li><button data-rand="${k}"><i></i><span ${r.t ? `data-t="${r.t}"` : ''}>${numele(r)}</span>${r.curand ? `<small><span data-t="curand">${text('curand')}</span></small>` : ''}</button></li>`).join('')}</ol></div>
      <div class="bord"><span class="bila"><span class="numar"></span></span><span class="gravat"><span data-t="${E.id}">${text(E.id)}</span></span><i class="led"></i><span class="canal" style="--n:${E.randuri.length - 1}"><input type="range" min="0" max="${E.randuri.length - 1}" step="any" value="0" data-eticheta="pozitie" aria-label="${text('pozitie')}"></span><button class="cheie" data-pas="-1" data-eticheta="inainte" aria-label="${text('inainte')}">${SAGEATA(-1)}</button><button class="cheie" data-pas="1" data-eticheta="dupa" aria-label="${text('dupa')}">${SAGEATA(1)}</button></div>
      <button class="adu" data-eticheta="${E.id}" aria-label="${text(E.id)}"></button>`;
    const o = { E, a, rand: -1, straturi: a.querySelector('.straturi'), mare: a.querySelector('.mare'), cursor: a.querySelector('input') }; aparate.push(o); loc.append(a);
    a.querySelector('.adu').onclick = () => arata(i); for (const b of a.querySelectorAll('[data-rand]')) b.onclick = () => alege(o, +b.dataset.rand); for (const b of a.querySelectorAll('[data-pas]')) b.onclick = () => alege(o, (o.rand + +b.dataset.pas + E.randuri.length) % E.randuri.length, +b.dataset.pas);
    const sus = E.randuri.length - 1; o.cursor.oninput = () => { o.trage?.stai(); o.trage = null; alege(o, Math.round(o.cursor.value), undefined, true); }; o.cursor.onchange = () => duCursorul(o); // tras cu mâna, se așază singur pe crestătura cea mai apropiată
    o.cursor.onkeydown = e => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); alege(o, clamp(o.rand + d, 0, sus), d); } };
    alege(o, 0);
  });
  aseaza(); let x0 = null; loc.addEventListener('pointerdown', e => { x0 = e.target.closest('input') ? null : e.clientX; }); // cursorul se trage singur, fără să întoarcă aparatele
  addEventListener('pointercancel', () => { x0 = null; });
  addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 50) arata((ales - Math.sign(d) + 3) % 3); });
}
function duCursorul(o) { o.trage?.stai(); const a = +o.cursor.value, b = o.rand; o.cursor.setAttribute('aria-valuetext', numele(o.E.randuri[b])); if (redus || Math.abs(a - b) < .001) { o.cursor.value = b; return; } let viu = true; o.trage = anima(420, k => { if (viu) o.cursor.value = a + (b - a) * (1 - (1 - k) ** 4); }); o.trage.stai = () => { viu = false; }; }
/* Coperțile se desenează o singură dată, din timp, cât pagina n-are treabă; la schimbarea lucrării se pune doar o copie. */
const gata = []; function dinTimp(fel) { fel %= 4; if (!gata[fel]) { samanta = 11; for (let i = 0; i < 114; i++) zar(); gata[fel] = coperta(fel); } return gata[fel]; }
const copie = sursa => { const c = panza(sursa.width, sursa.height); c.getContext('2d').drawImage(sursa, 0, 0); return c; }, cand = window.requestIdleCallback || (f => setTimeout(f, 60));
const deseneaza = i => cand(() => { copie(dinTimp(i)); if (i < 3) deseneaza(i + 1); }, { timeout: 4000 });
/* Imaginea nouă trece peste cea veche, ca o placă trasă dintr-o parte: o fereastră alunecă la locul ei, iar imaginea din ea merge invers. Se mișcă doar „transform”, deci pagina nu redesenează nimic pe drum. */
function alege(o, k, sens = Math.sign(k - o.rand) || 1, tras = false) {
  if (k === o.rand) return; const prima = o.rand < 0, r = o.E.randuri[k], nr = o.a.querySelector('.numar'); o.rand = k; if (!prima) { rulou(o.mare, numele(r)); rulou(nr, String(k + 1)); } // rândurile întâi: își citesc locul cât pagina e neatinsă
  const fel = k + ECRANE.indexOf(o.E), c = prima ? coperta(fel) : copie(dinTimp(fel)), s = document.createElement('div'); s.className = 'strat'; s.append(c); o.straturi.append(s);
  const curata = () => { while (o.straturi.firstChild !== s) o.straturi.firstChild.remove(); };
  if (prima || redus) curata(); else { const t = { duration: 620, easing: 'cubic-bezier(.2,.8,.2,1)' }, x = v => [{ transform: `translateX(${v})` }, { transform: 'none' }]; c.animate(x(sens > 0 ? '-100%' : '100%'), t); s.animate(x(sens > 0 ? 'calc(100% + 40px)' : 'calc(-100% - 40px)'), t).finished.then(() => s.isConnected && curata(), () => {}); }
  r.t ? o.mare.dataset.t = r.t : delete o.mare.dataset.t; if (prima) { o.mare.textContent = numele(r); nr.textContent = k + 1; }
  if (!tras) duCursorul(o);
  o.a.querySelectorAll('[data-rand]').forEach((b, i) => b.setAttribute('aria-current', i === k));
}
function aseaza() {
  const zi = $('.afisaj [data-t]'), cheie = 'zi' + ECRANE[ales].id[0].toUpperCase() + ECRANE[ales].id.slice(1); if (zi.dataset.t !== cheie) { zi.dataset.t = cheie; rulou(zi, text(cheie)); }
  aparate.forEach((o, i) => { const d = (i - ales + 3) % 3; o.a.dataset.loc = ['mijloc', 'dreapta', 'stanga'][d]; o.a.querySelector('.adu').hidden = d === 0; o.a.querySelector('.ecran').inert = o.a.querySelector('.bord').inert = d !== 0; }); for (const a of document.querySelectorAll('nav a')) a.toggleAttribute('data-aici', a.hash === '#' + ECRANE[ales].id);
  document.querySelectorAll('.becuri i').forEach((b, i) => b.classList.toggle('aprins', i === ales)); }
export function arata(i) { if (typeof i === 'string') i = ECRANE.findIndex(e => e.id === i); if (i < 0 || i === ales) return; ales = i; aseaza(); muta({ p: ECRANE[i].id }, 250); }
export const vecin = d => arata((ales + d + 3) % 3);

/* Camera albastră și rama */
function adanc(W, H, dpr) {
  const c = $('.adanc'), m = panza(320, Math.round(320 * H / W)), x = m.getContext('2d'), w = m.width, h = m.height; samanta = 11;
  let g = x.createRadialGradient(w / 2, h * .46, 0, w / 2, h * .46, Math.hypot(w, h) * .56); for (const [a, b] of [[0, '#36506a'], [.3, '#2a3f53'], [.58, '#243444'], [1, '#141e28']]) g.addColorStop(a, b); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 38; i++) { const a = zar() * 6.283, s = .008 + zar() * .05, v = zar(); x.fillStyle = `rgba(120,160,195,${.012 + .04 * v})`; x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * 14, h * .46 + Math.sin(a) * 9); x.lineTo(w / 2 + Math.cos(a - s) * w, h * .46 + Math.sin(a - s) * w); x.lineTo(w / 2 + Math.cos(a + s) * w, h * .46 + Math.sin(a + s) * w); x.fill(); }
  c.width = Math.round(W * Math.min(dpr, 1.5)); c.height = Math.round(H * Math.min(dpr, 1.5)); const y = c.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(m, 0, 0, c.width, c.height);
}
const METAL = [[0, 232, 243, 250], [1.6, 150, 172, 188], [2.6, 4, 7, 11], [9, 9, 13, 18], [10, 158, 176, 190], [12, 116, 131, 143], [26, 70, 80, 90], [48, 46, 54, 62], [84, 27, 32, 38], [150, 13, 16, 20]];
const metal = d => { let i = 1; while (i < METAL.length - 1 && METAL[i][0] < d) i++; const a = METAL[i - 1], b = METAL[i], k = clamp((d - a[0]) / (b[0] - a[0])); return `rgb(${[1, 2, 3].map(j => Math.round(a[j] + (b[j] - a[j]) * k)).join()})`; };
function rama(W, H, dpr, ingust) { // lumina urmează marginea vizierei, pixel cu pixel, de aceea pare o piesă turnată
  const c = $('.rama'); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); const x = c.getContext('2d'); x.scale(dpr, dpr);
  const sus = ingust ? 58 : clamp(H * .092, 62, 104), jos = ingust ? 74 : clamp(H * .085, H < 480 ? 34 : 46, 92), nas = ingust || H < 480 ? 0 : clamp(H * .085, 34, 92), lat = Math.min(W, H * 1.9) * .15;
  const pl = Math.max(0, $('.afisaj').offsetTop + $('.afisaj').offsetHeight + (ingust ? 21 : 30) - sus), pa = $('.afisaj').offsetWidth / 2 + 16, pb = pa + pl * 1.5, lin5 = q => q * q * (3 - 2 * q), placa = u => pl * lin5(1 - clamp((Math.abs(u * W / 2) - pa) / (pb - pa))); // în mijloc rama coboară și ține afișajul, cu metal și dedesubt
  const M = [u => sus * (1 + (ingust ? .16 : .34) * u * u) + placa(u), u => H - jos * (1 + .30 * u * u) - nas * Math.exp(-(((u * W / 2) / lat) ** 2))];
  const n = Math.ceil(W / 3); // un punct la 3 px: altfel colțurile plăcii se văd din linii drepte
  M.forEach((f, k) => { const s = k ? 1 : -1, Y = Array.from({ length: n + 1 }, (_, i) => f(i / n * 2 - 1)), zona = d => { x.beginPath(); x.moveTo(-4, k ? H + 4 : -4); for (let i = 0; i <= n; i++) x.lineTo(i / n * W, Y[i] + s * d); x.lineTo(W + 4, k ? H + 4 : -4); x.closePath(); };
    for (let d = -34; d < 0; d += 2) { zona(d); x.fillStyle = 'rgba(0,4,12,.035)'; x.fill(); } // umbra ramei pe cameră
    for (let d = 0; d < sus + jos + nas; d += d < 14 ? .5 : 1.5) { zona(d); x.fillStyle = metal(d); x.fill(); }
    x.save(); zona(9.5); x.clip(); for (const [px, r, a] of [[.22, .30, .20], [.80, .24, .16]]) { const g = x.createRadialGradient(W * px, k ? H : 0, 0, W * px, k ? H : 0, W * r); g.addColorStop(0, `rgba(170,205,235,${a})`); g.addColorStop(1, 'rgba(170,205,235,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); } x.globalCompositeOperation = 'overlay'; x.globalAlpha = .55; x.fillStyle = x.createPattern(fir, 'repeat'); x.fillRect(0, 0, W, H); x.restore(); });
}
export function masoara(W, H, ingust) { const dpr = Math.min(devicePixelRatio || 1, 2); adanc(W, H, dpr); rama(W, H, dpr, ingust); }
/* Aparatele se înclină puțin după mouse, ca și cum ai întoarce capul. */
const cap = { x: 0, y: 0, tx: 0, ty: 0 }; export const priveste = (x, y) => { cap.tx = x; cap.ty = y; };
export function clipa(dt) { const k = 1 - Math.exp(-dt * 5); cap.x += (cap.tx - cap.x) * k; cap.y += (cap.ty - cap.y) * k; $('.ecrane').style.transform = `rotateY(${(cap.x * 5).toFixed(3)}deg) rotateX(${(-cap.y * 3).toFixed(3)}deg)`; return Math.abs(cap.tx - cap.x) + Math.abs(cap.ty - cap.y) > .002; }
construieste(); deseneaza(0);
export { metal };
