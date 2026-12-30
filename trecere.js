/* Trecerea de la formular la subsol. Placa formularului și cea de sub ea se întâlnesc într-o îmbinare curbată, ca la un MiniDisc. Dedesubt, în metal, e un compartiment luminat, iar în el stă subsolul.
   Subsolul e prins de ecran din CSS (sticky). Placa de sus urcă odată cu pagina. Cea de jos rămâne prinsă la locul îmbinării și de acolo coboară, urmând scroll-ul ca un lucru greu: pornește încet, apoi îl ajunge din urmă. Scroll-ul nu e nici oprit, nici mișcat de aici.
   Metalul se desenează o singură dată, cu aceeași rampă ca rama vizorului; pe drum se mișcă doar „transform” și „opacity”. Cu mișcare redusă compartimentul e deschis din start și curge simplu sub formular. */
import { metal } from './vizor.js';
const $ = s => document.querySelector(s), sub = $('#sub'), contact = $('#contact'), footer = $('.subsol'), redus = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), moale = x => (x = clamp(x), x * x * (3 - 2 * x));
const pune = (unde, clasa, fel = 'div') => { const e = document.createElement(fel); e.className = clasa; e.setAttribute('aria-hidden', 'true'); unde.append(e); return e; };

/* Piesele. Fiecare placă are față, buză și grosime (peretele ei și lumina ascunsă dedesubt). */
const prins = document.createElement('div'); prins.className = 'tr-prins'; contact.after(prins); // ține placa de jos: nu ocupă loc, se lipește de ecran unde e îmbinarea
const placa = (unde, clasa) => { const p = pune(unde, 'tr-placa ' + clasa), g = pune(p, 'tr-grosime'); return { p, g, lumina: pune(g, 'tr-lumina', 'canvas'), perete: pune(g, 'tr-perete', 'canvas'), fata: pune(p, 'tr-fata'), buza: pune(p, 'tr-buza', 'canvas'), umbra: pune(p, 'tr-umbra') }; };
const SUS = placa(contact, 'tr-sus'), JOS = placa(prins, 'tr-jos'), PLACI = [[SUS, -1], [JOS, 1]], miez = pune(SUS.p, 'tr-miez');
pune($('.jc'), 'tr-locas'); JOS.p.hidden = redus; if (redus) { miez.hidden = true; sub.classList.add('tr-curge'); }

/* W, H = fereastra; S = placa formularului; amp = cât coboară curba de la stânga la dreapta; rest = cât rămâne din buză sus, la capătul paginii; PIN = la ce înălțime pe ecran se oprește îmbinarea; start = scroll-ul de la care plăcile se despart; drum = cât scroll ține deschiderea. */
let W = 0, H = 0, S = 0, amp = 0, x0 = 0, x1 = 1, rest = 0, PIN = 0, start = 0, drum = 1, dpr = 1, cheie = ''; const CRAPA = 3, ADANC = .07;
const curba = x => amp * moale((x - x0) / (x1 - x0)); // 0 în stânga, amp în dreapta

/* Desenul. Fiecare pixel își ia culoarea din depărtarea până la curbă (a: plus în metal, minus afară) și din înclinarea ei, de aceea pare o piesă turnată. */
const RAMPA = Array.from({ length: 1201 }, (_, i) => metal(i / 8).match(/\d+/g).map(Number)); // de la margine spre interior, câte opt trepte la pixel
const buza = sens => (p, a, panta, px) => { const m = RAMPA[Math.round(clamp(a, 0, 150) * 8)], l = a < 2 || a > 9.5 ? clamp((sens > 0 ? 1 : .88) - sens * panta * .4, .4, 1.15) : 1; for (let k = 0; k < 3; k++) p[k] = Math.min(255, m[k] * l); p[3] = a < 0 ? 1 + a / px : a < 10 ? 1 : (sens > 0 ? .3 : .24) * (1 - moale((a - 10) / 84)) + .5 * Math.exp(-(a - 10) / 1.6); }; // lumina de pe față rămâne aproape de muchie, altfel pare neon
const perete = (p, a, panta, px, X) => { // argint periat, luminat de jos, cu câteva reflexe late de-a lungul lui, ca pe orice muchie lungă
  const u = X / W * 6.283, r = .8 + .13 * Math.sin(u * 1.7 + .6) + .09 * Math.sin(u * 3.9 + 2) - panta * .22, fir = 1 + .05 * Math.sin(a * 2.4) * Math.sin(a * .83 + 1), l = a < 1.4 ? .2 : (.18 + .82 * Math.exp(-(((a - 3) / 25) ** 2))) * r * fir;
  p[0] = 14 + 172 * l; p[1] = 20 + 186 * l; p[2] = 27 + 196 * l; p[3] = a < 0 ? 1 + a / px : 1; };
const lumina = (p, a) => { const d = Math.max(0, -a); p[0] = 190; p[1] = 222; p[2] = 246; p[3] = a > 6 ? 0 : .3 * Math.exp(-d / 7) + .2 * Math.exp(-d / 46); };
function* deseneaza(c, sens, sus, h, q, culoare, afara) { // sus = de unde începe pânza, față de vârful curbei; afara = cât se desenează dincolo de margine
  const w = Math.round(W * q), n = Math.round(h * q), d = new ImageData(w, n), v = new Uint32Array(d.data.buffer), p = [0, 0, 0, 0], px = 1 / q; let yv = NaN;
  for (let i = 0; i < w; i++) {
    const X = (i + .5) / q, y = curba(X) + (sens > 0 ? CRAPA : 0) - sus, t = (curba(X + 1) - curba(X - 1)) / 2, k = 1 / Math.sqrt(1 + t * t);
    if (y === yv && culoare !== perete) for (let o = i; o < v.length; o += w) v[o] = v[o - 1]; // unde curba e dreaptă, coloana e ca vecina ei
    else for (let j = 0; j < n; j++) { const a = ((j + .5) / q - y) * k * sens; if (a < -(afara || px)) continue; culoare(p, a, t * k, px, X); if (p[3] > .002) v[j * w + i] = p[0] | p[1] << 8 | p[2] << 16 | Math.round(p[3] * 255) << 24; }
    yv = y; if (i % 24 === 0) yield;
  }
  c.width = w; c.height = n; c.getContext('2d').putImageData(d, 0, 0);
}
/* Se desenează în pauzele paginii, câte puțin, ca intro-ul să nu simtă nimic. Dacă ajungi aici înainte să fie gata, se termină pe loc. */
let treburi = [], programat = false; const pauza = window.requestIdleCallback || (f => setTimeout(f, 40));
function lucreaza(toate) { const t0 = performance.now(); while (treburi.length && (toate === true || performance.now() - t0 < 5)) if (treburi[0].next().done) treburi.shift(); if (treburi.length && !programat) { programat = true; pauza(() => { programat = false; lucreaza(); }); } }

const sir = (de, la, n, f) => Array.from({ length: n + 1 }, (_, i) => { const x = de + (la - de) * i / n; return `${x.toFixed(1)} ${f(x).toFixed(1)}`; });
function masoara() { // înălțimea vine de la scenă (100svh): pe telefon bara browserului se strânge în timpul scroll-ului, iar locul îmbinării nu are voie să sară
  const w = contact.clientWidth, h = $('#scena').clientHeight, s = contact.offsetHeight, f = $('.formular').offsetLeft, ingust = w <= h, k = [w, f, h > w || h, devicePixelRatio].join(); if (k === cheie && h === H && s === S) return;
  W = w; H = h; S = s; dpr = Math.min(devicePixelRatio || 1, 2); amp = Math.round(ingust ? clamp(W * .07, 20, 60) : clamp(H * .2, 40, 220)); x0 = ingust ? W * .24 : f - amp * 1.25; x1 = ingust ? W * .76 : f + amp * .1;
  const liber = Math.min(...['.sb-despre', '.tr-locas'].map(q => { let y = 0; for (let e = $(q); e && e !== footer; e = e.offsetParent) y += e.offsetTop; return y; }));
  rest = Math.round(clamp((liber - 8 - H / 2 * ADANC) / (1 - ADANC), 3, 60)); PIN = Math.min(S, Math.round(H - clamp(H * .14, 50, 120))); start = S - PIN; drum = Math.max(1, Math.min(S - rest - start, PIN * .66)); // buza de sus rămâne la vedere, cu aer până la primul lucru din subsol
  sub.style.setProperty('--tr-s', (redus ? rest : S) + 'px'); sub.style.setProperty('--tr-loc', (redus ? 0 : S - rest) + 'px'); footer.style.setProperty('--tr-prag', Math.ceil(rest + clamp((H / 2 - rest) * ADANC, 0, 60)) + 10 + 'px'); prins.style.top = PIN + 'px';
  const varf = S - amp - 1, pe = (c, sus, inalt) => { c.style.top = sus + 'px'; c.style.height = inalt + 'px'; };
  for (const [o, sens] of PLACI) { // în coordonatele fiecărei plăci: cea de jos începe cu 200px deasupra curbei, cât lumina ei
    const v = sens < 0 ? varf : 200, y = x => curba(x) + v, plus = sens > 0 ? CRAPA : 0; pe(o.p, varf - v - (sens < 0 ? 0 : S), sens < 0 ? S : H - PIN + amp + 280);
    pe(o.buza, v - (sens < 0 ? 120 : 0), amp + 123); pe(o.perete, v - (sens < 0 ? 70 : 0), amp + 74); pe(o.lumina, v - (sens < 0 ? 10 : 190), amp + 203);
    o.umbra.style.clipPath = o.fata.style.clipPath = `path("M${sir(0, W, 120, x => y(x) + plus - sens * .5).join('L')}L${W} ${sens < 0 ? -9 : 9e3}L0 ${sens < 0 ? -9 : 9e3}Z")`; if (sens < 0) miez.style.clipPath = `path("M${sir(0, W, 90, x => y(x) + .4).join('L')}L${sir(W, 0, 90, x => y(x) + CRAPA).join('L')}Z")`;
  }
  if (k !== cheie) { cheie = k; treburi = PLACI.filter(([o]) => !o.p.hidden).flatMap(([o, sens]) => [deseneaza(o.buza, sens, sens < 0 ? -120 : 0, amp + 123, dpr, buza(sens)), deseneaza(o.perete, sens, sens < 0 ? -70 : 0, amp + 74, dpr, perete), deseneaza(o.lumina, sens, sens < 0 ? -10 : -190, amp + 203, .5, lumina, 200)]); lucreaza(peAproape()); }
  x = tinta = unde(); v = 0; arata(); pana();
}

/* Mișcarea. tinta = cât a urcat placa formularului peste subsol; x o urmează, tras de un arc aproape critic. */
let x = 0, v = 0, tinta = 0, viu = false, ultim = 0, stare = '', inchis = false; const unde = () => clamp(-contact.getBoundingClientRect().top, 0, S), peAproape = () => { const r = contact.getBoundingClientRect(); return r.top < H * 1.2 && r.bottom > -H; };
const muta = (e, y) => { e.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`; };
function arata() {
  const k = redus ? 1 : clamp((x - start) / drum), cat = (H - PIN + amp + 190) * moale(k), sus = redus ? S * .4 : S - tinta, jos = Math.max(PIN, S - tinta) + cat; // unde e fiecare margine pe ecran; grosimea se vede cu atât mai mult cu cât marginea e mai departe de mijlocul lui
  muta(SUS.g, clamp((H / 2 - sus) * ADANC, 0, 60)); muta(JOS.g, -clamp((jos - H / 2) * ADANC, 0, 60)); muta(JOS.p, cat); JOS.p.style.visibility = k >= 1 ? 'hidden' : '';
  miez.style.opacity = (1 - moale((Math.max(x, tinta) - start) / 70)).toFixed(3);
  if ((k <= 0) !== inchis) { inchis = k <= 0; footer.toggleAttribute('data-inchis', inchis); } // cu totul sub plăci: la schimbarea limbii textele lui nu mai au ce anima (schimb.js)
  /* Subsolul e „acoperit” cât plăcile sunt mai mult închise. Contorul, jucăria și biletul țin cont de asta. */
  const st = k < .5 ? 'acoperit' : k < 1 ? 'merge' : 'deschis'; if (st === stare) return; stare = footer.dataset.tr = st; footer.dispatchEvent(new CustomEvent('trecere', { detail: st }));
}
function pas(t) {
  const dt = clamp((t - ultim) / 1000, .001, .034) / 4, w = 8.5; ultim = t; for (let i = 0; i < 4; i++) { v += ((tinta - x) * w * w - 1.9 * w * v) * dt; x += v * dt; }
  const gata = Math.abs(tinta - x) < .15 && Math.abs(v) < 2; if (gata) { x = tinta; v = 0; } arata(); if (gata) { viu = false; pana(); } else requestAnimationFrame(pas);
}
function misca() { if (treburi.length && peAproape()) lucreaza(true); if (redus) return; tinta = unde(); if (!viu && tinta !== x) { viu = true; ultim = performance.now(); requestAnimationFrame(pas); } }

/* Cât e acoperit, subsolul stă deja pe ecran, deci un scrollIntoView sau un focus s-ar opri cu el sub plăci. --tr-pana spune cât mai e până la deschidere, iar CSS-ul o pune în marginea de scroll a lucrurilor din el. */
function pana() { const d = redus ? 0 : Math.max(0, Math.round(S - rest - unde())); footer.style.setProperty('--tr-pana', d + 'px'); return d; }
footer.addEventListener('focusin', e => { if (stare === 'deschis' || !e.target.matches(':focus-visible')) return; const d = pana(); if (d < 2) return; scrollBy(0, d); pana(); e.target.scrollIntoView({ block: 'nearest' }); });
addEventListener('scroll', misca, { passive: true }); addEventListener('resize', masoara); new ResizeObserver(masoara).observe(contact); masoara();
