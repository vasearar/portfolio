/* Prima pagină. Sus e fata, pe tot ecranul. La scroll camera se apropie, sticla vizierei se luminează, se văd aparatele dinăuntru, apoi intri.
   Intro-ul e la fiecare deschidere a paginii (index.html hotărăște, prin clasa „asteapta”); scroll-ul sau „Sari peste intro” îl grăbesc. Fata, numele și motoul se desenează deodată, apoi un val de crom le umple.
   Pentru verificări: ?intro îl pornește oricum, prodius-intro = fara în localStorage îl oprește, ?t=3 îl oprește la secunda 3, ?p=0.5 oprește intrarea în vizor la jumătate. */
import { limba, memorie, acum } from './limbi.js';
import * as vizor from './vizor.js';
import { TEXTE, FEL, CEL_MULT } from './texte.js';
import { lipeste, primeste } from './contact.js';
import { gesturi } from './gest.js';
import './subsol.js';
const Q = new URLSearchParams(location.search), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], radacina = document.documentElement;
const drum = $('#drum'), scena = $('#scena'), canvas = $('#fata'), sari = $('#sari'), scrie = $('#scrie'), motto = $('.motto'), h1 = $('h1'), sub = $('.motto p'), bara = $('.progres'), sticla = $('#vizor'), incapere = $('.incapere'), albastru = $('.adanc'), titlu = $('.placa'), rama = $('.rama'), umbre = $('.umbre'), umbraSus = $('.umbra-sus'), umbraJos = $('.umbra-jos'), rezerva = $('.rezerva'), poza = $('.rezerva img');
const litere = $$('h1 b'), nume = $('.nume b'), usoare = [...$$('nav a'), ...$$('.limbi button')];
const redus = matchMedia('(prefers-reduced-motion: reduce)').matches, FIX = Q.has('t') || Q.has('p'), cuIntro = Q.has('t') || (!FIX && radacina.classList.contains('asteapta'));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lin = (a, b, x) => clamp((x - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k, moale = x => x * x * (3 - 2 * x), ferm = x => 1 - (1 - x) ** 4;

/* Mărimi. Fata stă în mijloc și ocupă tot ecranul; textul stă pe întunericul din jurul ei. */
let W = 0, H = 0, ingust = false, f = null, loc = { x: 0, y: 0 }, z0 = 1;
const JUM = .14924, latime = () => Math.max(JUM, .128 / 1.1 / (W / H)), tan = () => latime() / z0; // tan() = jumătate din câmpul camerei
h1.dataset.fel = FEL; litere.forEach((b, i) => { b.__rgb = FEL === (i ? 'scade' : 'creste') ? '170,182,191' : '238,243,247'; });
/* Un singur rând, de la o margine la alta; pe telefon două, iar cel mare ține toată lățimea. Mărimile se află o dată pentru toate limbile, pe copii nevăzute ale titlului, ca schimbarea limbii să nu mai așeze pagina de mai multe ori. */
const masuri = new Map(), mareLa = FEL === 'scade' ? 1 : 0; document.fonts?.addEventListener('loadingdone', () => masuri.clear());
function masoaraTitlul() {
  const m = parseFloat(getComputedStyle(motto).left), copii = Object.entries(TEXTE).map(([l, T]) => { const c = h1.cloneNode(true), b = [...c.querySelectorAll('b')]; c.lang = l; c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'position:absolute;left:0;right:0;top:0;visibility:hidden;font-size:100px'; b.forEach((x, i) => { x.textContent = T[litere[i].dataset.h]; x.style.cssText = ''; x.parentElement.style.fontSize = ''; }); return { l, c, b }; }); motto.append(...copii.map(x => x.c));
  for (const x of copii) { const [a, b] = x.b.map(y => y.offsetWidth), lat = ingust ? Math.max(a, b) : a + b + (FEL === 'egal' ? 26 : 34); x.mare = Math.min((W - 2 * m) / lat * 100, ingust ? H * .13 : Math.min(H * .235, CEL_MULT * Math.max(1, W / 1440))).toFixed(2) + 'px'; }
  if (ingust && FEL !== 'egal') { for (const x of copii) x.c.style.fontSize = x.mare; for (const x of copii) { const y = x.b[mareLa], f = parseFloat(getComputedStyle(y.parentElement).fontSize), cel = Math.min(28, f * (W - 2 * m) / y.offsetWidth); if (f < cel) x.mic = cel.toFixed(2) + 'px'; } } // pe telefon rândul mic rămâne citibil
  for (const x of copii) { masuri.set(x.l, x); x.c.remove(); }
}
function potriveste() {
  const cheie = `${W} ${H} ${ingust}`; if (masuri.cheie !== cheie || !masuri.size) { masuri.clear(); masuri.cheie = cheie; masoaraTitlul(); }
  const x = masuri.get(acum.l); h1.style.fontSize = x.mare; if (FEL !== 'egal') litere[mareLa].parentElement.style.fontSize = x.mic || '';
}
function aseaza() {
  const w = scena.clientWidth, h = scena.clientHeight, nou = w !== W || h !== H; W = w; H = h; ingust = matchMedia('(max-aspect-ratio:1/1)').matches; potriveste();
  if (ingust) { const sus = $('header').offsetTop + 52, jos = motto.offsetTop; z0 = Math.min(1, (jos - sus) / (H * .58 * JUM / latime())); loc = { x: 0, y: 1 - (sus + jos) / H - .30 * JUM / tan() }; } else { z0 = .86; loc = { x: 0, y: .14 }; }
  if (nou) { vizor.masoara(W, H, ingust); lipeste(); } f?.incadrare({ zoom: z0 }); arataTot();
}

/* Drumul camerei. Măsurat pe model, în metri, din camera pozei: sticla e la 1,0925 de ea, cu mijlocul la 0,0707 deasupra axei, lată de 0,159 și înaltă de 0,044 la mijloc. */
const D = 1.0925, SY = .0707, SL = .159, SI = .044; let contur = null, P0 = null, AX = null, SU = null;
function drumul(p) { // apropierea e exponențială, ca să pară la fel de rapidă de la început până la capăt
  const e = moale(p), t = tan(), d1 = Math.min(SI * .8 / (2 * t), SL * .8 / (2 * t * W / H)), d = D * (d1 / D) ** e, n0 = SY / (t * D) + loc.y, n = lerp(n0, 0, moale(lin(0, .8, p))), ly = loc.y * (1 - e), lx = loc.x * (1 - e);
  const plin = Math.min(H * SI * .92 / (2 * t * D) / incapere.__h, H * SL * .9 / (2 * t * D) / incapere.__w), a = Math.max(0, (plin * D - d1) / (1 - plin)); // aparatele se văd întâi mici, cât sticla, apoi cresc odată cu ea
  return { e, t, d, lx, ly, ridica: SY - (n - ly) * t * d, y: H / 2 * (1 - n), s: (d1 + a) / (d + a), mareste: D / d };
}
function camera(c) {
  if (!P0) { P0 = f.cam.position.clone(); const m = f.cam.matrixWorld.elements; SU = P0.clone().set(m[4], m[5], m[6]); AX = P0.clone().set(-m[8], -m[9], -m[10]); f.cam.near = .012; f.incadrare({ zoom: z0 }); contur = conturSticla(); }
  f.cam.position.copy(P0).addScaledVector(AX, D - c.d).addScaledVector(SU, c.ridica); f.cam.updateMatrixWorld(); const e = f.cam.projectionMatrix.elements; e[8] = -c.lx; e[9] = -c.ly; f.cam.projectionMatrixInverse.copy(f.cam.projectionMatrix).invert(); f.U.uMij.value.set(c.lx, c.ly); f.U.uPx.value = 2 * c.t * (c.d + .0075) / (H * f.renderer.getPixelRatio());
}
function conturSticla() { // marginea sticlei, luată chiar din model (materialul 5): sus și jos pe coloane, de la stânga la dreapta și înapoi
  const g = f.corp.children.find(o => o.name === 'corp').geometry, a = g.attributes.position, c = g.attributes.color, v = P0.clone(), M = f.cam.matrixWorldInverse, N = 64, sus = [], jos = [], X = SL / 2;
  for (let i = 0; i < a.count; i++) { if (Math.floor(c.getY(i) * 16) !== 5) continue; v.fromBufferAttribute(a, i); const o = v.clone(); v.applyMatrix4(M); const y = v.y / -v.z, k = Math.min(N - 1, Math.max(0, Math.floor((v.x / X + 1) / 2 * N))); if (!sus[k] || y > sus[k].y) sus[k] = { y, o }; if (!jos[k] || y < jos[k].y) jos[k] = { y, o }; }
  return [...sus.filter(Boolean), ...jos.filter(Boolean).reverse()].map(x => x.o);
}
function taietura() { const v = P0.clone(); return 'M' + contur.map(o => { v.copy(o).applyMatrix4(f.corp.matrixWorld).project(f.cam); return `${((v.x + 1) * W / 2).toFixed(1)} ${((1 - v.y) * H / 2).toFixed(1)}`; }).join('L') + 'Z'; }

/* Scroll-ul mută ținta; camera o urmează lin. Dacă te oprești la mijloc, mișcarea se duce singură până la capăt. */
let pt = 0, pl = 0, sens = 1, inauntru = false, repaus = 0, calator = null; const cursa = () => drum.offsetHeight - H - (prag ? dedesubt.offsetHeight : 0);
const oprestele = () => { calator?.(); calator = null; };
let cerut = 0; const linisteste = (ms = 170) => { const eu = ++cerut; clearTimeout(repaus); repaus = setTimeout(() => requestAnimationFrame(() => { if (eu === cerut) termina(); }), ms); }; // un cadru în plus: după un cadru lung, mișcările care așteptau ajung înaintea lui
function mergi(y, ms = 1500, gata) { oprestele(); if (redus) { scrollTo(0, y); return gata?.(); } const y0 = scrollY, t0 = performance.now(); let viu = true; calator = () => { viu = false; }; const pas = t => { if (!viu) return; const k = clamp((t - t0) / ms), e = k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; scrollTo(0, lerp(y0, y, e)); k < 1 ? requestAnimationFrame(pas) : (calator = null, linisteste(), gata?.()); }; requestAnimationFrame(pas); }
addEventListener('scroll', () => { pragul(); const p = tine ? 1 : clamp(scrollY / cursa() / .97); if (p !== pt) sens = p > pt ? 1 : -1; pt = p; if (tc < FINAL && pt > .002) sari.click(); linisteste(prins() ? 220 : 170); if (!jos || pl !== pt) porneste(); }, { passive: true });
let atins = false; for (const [e, v] of [['touchstart', true], ['touchend', false], ['touchcancel', false]]) addEventListener(e, () => { atins = v; if (!v) return linisteste(220); oprestele(); if (prinsLa && performance.now() - prinsLa > 450) lasa(); }, { passive: true });
for (const e of ['wheel', 'keydown', 'pointerdown']) addEventListener(e, () => oprestele(), { passive: true });
let pornita = false; function termina() { if (!pornita) return; if (!jos && !calator && !FIX && location.hash === '#contact') history.replaceState(null, '', location.pathname + location.search); if (atins || calator || FIX || lasa() || pt <= .004 || pt >= .996) return; const sus = sens > 0 ? cursa() : 0; mergi(sus, 500 + 1100 * Math.abs(sus - scrollY) / cursa()); }

/* Sub vizor vin formularul și subsolul. O mișcare lungă de scroll se oprește întâi în vizor, din orice parte vine; abia următoarea trece mai departe.
   De sus: cât vii, scena stă lipită peste tot ce e dedesubt (clasa „prag”; înălțimea paginii nu se schimbă). De jos: vizorul nu se închide până nu se liniștește scroll-ul (tine).
   Bara de scroll, tastele Home și End, linkurile și căutarea în pagină trec direct. */
let prag = false, tine = false, jos = false, liber = false, gest = -1e4, prinsLa = 0, crestatura = 0, rotita = 0, trepte = 0, rare = 0, cat = 0, josLa = -1e4; const dedesubt = $('#sub');
const masoaraSub = () => radacina.style.setProperty('--sub', dedesubt.offsetHeight + 'px'), punePrag = v => { if (v !== prag && !FIX) { if (v) masoaraSub(); prag = v; radacina.classList.toggle('prag', v); } }, prins = () => tine || (prag && scrollY > cursa() * .97);
function lasa() { if (!prins()) return false; const c = cursa(); tine = false; josLa = -1e4; punePrag(false); if (Math.abs(scrollY - c) > 1) scrollTo(0, c); return true; }
function pragul() {
  const c = cursa(), y = scrollY, cuMana = performance.now() - gest < 2500;
  if (y >= c) tine = false; else if (performance.now() - josLa < 400 && cuMana && !calator && !liber) tine = true;
  if (prag && y > c + 2 && !cuMana) punePrag(false); else if (!prag && !tine && !calator && !liber && y < c * .85) punePrag(true);
  jos = !prag && y > c + 2; if (jos) josLa = performance.now(); cat = y <= c ? 0 : y < c + H ? (y - c) / H : 1 + (y - c - H) / (dedesubt.offsetHeight - H); // 0 = vizorul, 1 = formularul, 2 = capătul
  if (!prins()) prinsLa = 0; else if (!prinsLa) prinsLa = performance.now(); radacina.classList.toggle('fara-salt', tine || (prag && y > c * .3));
}
const alCui = gesturi(); addEventListener('wheel', e => { if (!e.deltaY) return; gest = performance.now(); liber = false; pragul(); // aici, nu doar la scroll: mișcarea ajunge înaintea lui, iar primul pas poate sări tot drumul
  const t = e.timeStamp, inceput = alCui(t, e.deltaY), n = e.wheelDeltaY / 120, d = Math.abs(e.deltaY), intreg = n && n % 1 === 0 && d / Math.abs(n) > 40, c = intreg ? d / Math.abs(n) : d, egal = c >= 4 && c === crestatura; trepte = egal ? trepte + 1 : 0; rare = egal && t - rotita > 60 ? rare + 1 : 0; crestatura = c; rotita = t; const roata = rare > 1 || trepte > (intreg ? 1 : c >= 20 ? 5 : 1e9); if (!prins()) return; // roata: mouse cu trepte, pași perfect egali: întregi (pe un trackpad de Mac ies mereu 40), rari sau mari și mulți la rând; în coada unei inerții se repetă doar pașii mici
  const inapoi = e.deltaY < 0 !== tine; if (inceput > prinsLa ? inapoi || t - prinsLa > 450 : roata && t - prinsLa > 450) lasa(); else linisteste(220); }, { passive: true }); // cine te-a adus în vizor se stinge aici; doar un gest început după aceea te duce mai departe, iar cel care întoarce drumul, imediat
addEventListener('touchmove', () => { gest = performance.now(); liber = false; }, { passive: true });
addEventListener('keydown', e => { if (e.target.closest?.('input,textarea')) return; const k = e.metaKey && { ArrowUp: 'Home', ArrowDown: 'End' }[e.key] || e.key; if (k === 'Home' || k === 'End') { liber = true; punePrag(false); } else if (/^( |Page|Arrow[UD])/.test(k)) { gest = performance.now(); liber = false; } });
dedesubt.addEventListener('focusin', () => { liber = true; punePrag(false); });
new ResizeObserver(masoaraSub).observe(dedesubt);
const departe = y => clamp(700 + 520 * Math.abs(y - scrollY) / H, 1200, 2800), laContact = () => { liber = true; punePrag(false); if (location.hash !== '#contact') history.replaceState(null, '', '#contact'); const josDeTot = () => mergi(cursa() + H, departe(cursa() + H), primeste); pt < .9 ? mergi(cursa(), 1500, josDeTot) : josDeTot(); }; // din hero treci prin vizor, apoi cobori
for (const a of $$('a[href="#contact"]')) a.onclick = e => { e.preventDefault(); laContact(); };

function intrarea(p) { // tot ce ține de apropiere, la un loc
  const c = drumul(p), afara = moale(lin(0, .3, p)); if (f) camera(c);
  if (tc >= FINAL) { moto(1 - afara, 1 - lin(0, .35, afara)); sub.style.clipPath = afara > 0 ? `inset(-10% ${afara * 104}% -20% 0)` : ''; } motto.style.visibility = p > .34 ? 'hidden' : ''; umbre.style.opacity = tc < FINAL ? crom(tc) : 1 - moale(lin(.05, .5, p)); umbraSus.style.opacity = tc < FINAL ? crom(tc) : 1 - moale(lin(.88, 1, p)); if (ingust) umbraJos.style.opacity = moale(lin(.05, .4, p)) * (1 - moale(lin(.8, 1, p))); umbraSus.style.transform = `scaleY(${1 + 1.1 * moale(lin(.05, .4, p))})`;
  sticla.style.visibility = p > .004 ? 'visible' : 'hidden'; albastru.style.opacity = moale(lin(.02, .4, p)); incapere.style.opacity = moale(lin(.05, .46, p)); incapere.style.transform = `translate3d(0,${(c.y - H / 2).toFixed(2)}px,0) scale(${c.s.toFixed(5)})`;
  if (f) { sticla.style.clipPath = p > .004 && p < .965 ? `path("${taietura()}")` : ''; sticla.style.opacity = 1; } else { sticla.style.clipPath = ''; sticla.style.opacity = moale(lin(.35, .8, p)); }
  const r = moale(lin(.80, 1, p)); rama.style.visibility = r > 0 ? 'visible' : 'hidden'; rama.style.opacity = Math.min(1, r * 1.6); rama.style.transform = r < 1 ? `scale(${lerp(1.3, 1, r)})` : ''; for (const k of ['visibility', 'opacity', 'transform']) titlu.style[k] = rama.style[k];
  const px = H / (2 * latime() / z0 * 1.1), y0 = H / 2 * (1 - SY / (c.t * D) - loc.y), h = 2 * JUM / .86 * 1.1 * px * c.mareste; /* poza e făcută la depărtarea .86 */ poza.style.transform = `translate(${W / 2 * (1 + loc.x * (1 - c.e))}px,${c.y + (H / 2 * (1 - loc.y) - y0) * c.mareste}px) translate(-50%,-50%) scale(${h / 800})`;
  const e = p > .93; if (e !== inauntru) { inauntru = e; sticla.inert = !e; radacina.classList.toggle('inauntru', e); if (f) { f.leagan(!e); e && f.tinta(0, 0); } } if (f && p > .02) f.tinta(-mx * PRIVIRE * (1 - lin(0, .5, p)), my * 5 * (1 - lin(0, .5, p)));
}

/* Placa video pregătește fiecare suprafață prima dată când o vede, iar asta poticnea prima intrare. Vizorul i se arată o clipă la început, aproape transparent, cât ecranul e negru. */
const incalzeste = () => new Promise(gata => { let n = 0; const oval = `path("M${W * .1} ${H * .5}Q${W * .5} ${-H * .3} ${W * .9} ${H * .5}Q${W * .5} ${H * 1.2} ${W * .1} ${H * .5}Z")`, cadru = () => {
  if (++n > 6 || pl > .004) { for (const e of [sticla, rama, incapere, titlu]) e.style.opacity = ''; intrarea(pl); return gata(); }
  for (const e of [sticla, rama, titlu]) { e.style.visibility = 'visible'; e.style.opacity = .004; } sticla.style.clipPath = n < 4 ? oval : ''; for (const e of [incapere, albastru]) e.style.opacity = n < 3 ? .6 : 1; incapere.style.transform = `scale(${n < 4 ? .4 : 1})`; requestAnimationFrame(cadru); }; requestAnimationFrame(cadru); setTimeout(gata, 1500); });

/* Poza fetei: ușoară, exact în locul modelului. Se vede cât modelul încă vine sau dacă 3D-ul nu pornește. */
let cuPoza = false, pozaVine = false; function cerePoza() { if (pozaVine || f) return; pozaVine = true; poza.src = './fata/fata.webp'; poza.decode().then(() => { cuPoza = true; arataTot(); }).catch(() => {}); }

/* Intro-ul: tc pentru pagină, tf pentru fată, în secunde. În mod normal merg la fel. La internet lent pagina nu așteaptă modelul. */
const DESEN = 2.2, FINAL = 4.3; let tc = -1, tf = -1, ritm = 1, sarit = false, aprins = -1, incheiat = false;
const desen = t => t < 0 ? 0 : moale(lin(0, DESEN, t)), crom = t => moale(lin(2.0, 3.7, t));
function litera(e, p, plin) { e.style.clipPath = p >= 1 ? '' : `inset(-10% ${((1 - p) * 104 - 2).toFixed(2)}% -30% -2%)`; e.style.color = plin >= 1 ? '' : `rgba(${e.__rgb || '238,243,247'},${plin})`; e.style.webkitTextStroke = plin >= 1 ? '' : `1.1px rgba(219,237,247,${(p > 0 ? .9 : 0) * (1 - plin * .999)})`; }
/* Cât ține intro-ul, din tastatură se ajunge doar la „Sari peste intro”: meniul încă nu se vede, iar formularul e sub ecran. Când butonul dispare, focusul trece la începutul paginii, la nume. */
const antet = $('header'), inIntro = da => { if (antet.inert !== da) antet.inert = dedesubt.inert = da; };
const moto = (p, plin) => { for (const b of litere) litera(b, p, plin); };
function introLa(t) { inIntro(t < 3.6);
  const p = desen(t), plin = moale(lin(2.62, 3.25, t)); moto(p, plin); litera(nume, p, plin);
  usoare.forEach((e, i) => { const k = ferm(lin(2.9 + i * .07, 3.4 + i * .07, t)); e.style.opacity = k; e.style.transform = k < 1 ? `translateY(${(1 - k) * -14}px)` : ''; });
  const s = moale(lin(3.2, 3.85, t)), b = ferm(lin(3.65, 4.25, t)); sub.style.clipPath = s >= 1 ? '' : `inset(-10% ${(1 - s) * 104}% -20% 0)`;
  scrie.style.visibility = b > 0 ? '' : 'hidden'; scrie.style.clipPath = b < 1 ? `inset(-20px ${(1 - b) * 100}% -30px -20px round 60px)` : ''; if (b >= 1 && document.activeElement === sari) nume.parentElement.focus({ preventScroll: true }); sari.style.visibility = b >= 1 ? 'hidden' : ''; sari.style.opacity = 1 - lin(0, .35, b);
}
const parul = p => { const h = lin(.18, 1, p); return ingust ? .34 * h + .66 * h ** 9 : .48 * h + .52 * h ** 7; }; // măsurat: ultima șuviță se termină odată cu ultima literă
function fataLa(t) { // viziera, nasul și gura, căștile, gâtul, apoi părul, pe același progres cu literele
  const U = f.U, p = desen(t); U.uLin.value = p > 0 ? lerp(.12, 1, lin(0, .66, p)) : 0; U.uCreste.value = parul(p); U.uLinA.value = 1 - moale(lin(2.4, 3.7, t)); U.uPlin.value = crom(t); U.uAmb.value = 1; U.uSpate.value = crom(t); U.uFas.value.y = 0;
  [3, 0, 1, 4, 5, 2].forEach((i, k) => U.uPut.value[i] = lerp(.42 * moale(lin(1.9, 2.5, t)), 1, moale(lin(2.5 + k * .16, 3.5 + k * .16, t))));
}
function arataTot() {
  if (tc < FINAL || !incheiat) introLa(tc); if (f) { if (incheiat) f.stareFinala(); else if (aprins >= 0) { f.stareFinala(); f.U.uSpate.value = f.U.uAmb.value = moale(lin(0, .8, aprins)); } else fataLa(tf); }
  rezerva.classList.toggle('vede', cuPoza && !f && tc >= 2.1); intrarea(pl);
}

/* Mișcare redusă: camera nu zboară prin vizor. Ești ori la fata, ori înăuntru, iar imaginea nouă apare dintr-o stingere scurtă. */
const tintaLui = () => redus ? Math.round(pt) : pt;
function stingere() { for (const e of pl ? [sticla, rama, titlu] : [canvas, rezerva, motto, umbre]) e.animate([{ opacity: 0, offset: 0 }], 240); if (pl) canvas.animate([{ opacity: 0 }, { opacity: 0 }], 240); }

/* Un singur pas pentru tot: cât desenează fata, pasul vine chiar înaintea cadrului ei, deci sticla și ce e în ea nu se despart. */
function pas(dt) {
  dt = clamp(dt || 0, 0, .05); // primul cadru poate veni cu un ceas mai vechi decât pornirea; un timp negativ ar bloca intro-ul
  if (!FIX) {
    if (tc >= 0 && tc < FINAL) tc = Math.min(FINAL, tc + dt * ritm); if (aprins >= 0) aprins += dt; else if (tf >= 0) tf = Math.min(FINAL, tf + dt * ritm);
    if (!incheiat && tc >= FINAL) { history.scrollRestoration = 'auto'; if (f && (aprins >= .8 || tf >= FINAL)) { incheiat = true; introLa(FINAL); f.stareFinala(); f.U.uSpate.value = 1; f.leagan(!inauntru); } }
    if (redus) { if (pl !== tintaLui()) { pl = tintaLui(); stingere(); } } else { pl += (pt - pl) * (1 - Math.exp(-dt * 8)); if (Math.abs(pt - pl) < .0004) pl = pt; }
  }
  arataTot(); const inca = vizor.clipa(dt); return inca || pl !== tintaLui() || (tc >= 0 && tc < FINAL) || (!f && aprins >= 0 && aprins < .8); // intro-ul se duce până la capăt și cu fata în pauză (când vii direct la formular), altfel „Sari peste intro” rămâne agățat
}
let inainte = 0, merge = false; const dinFata = () => f && !f.__pauza;
function bucla(t) { const dt = (t - inainte) / 1000; inainte = t; if (dinFata()) { merge = false; return; } const inca = pas(dt); odihna(); inca && !dinFata() ? requestAnimationFrame(bucla) : merge = false; }
function porneste() { odihna(); if (merge || dinFata()) return; merge = true; inainte = performance.now(); requestAnimationFrame(bucla); }
function odihna() { if (!f || FIX) return; const p = document.hidden || (pl >= .999 && pt >= .999); if (p !== !!f.__pauza) { f.__pauza = p; f.pauza(p); if (p && !document.hidden) porneste(); } } // înăuntru fata nu se mai vede, deci nu se mai desenează

/* Fișierele, aduse cu progres măsurat în octeți. Linia subțire de sub nume arată cât a venit. */
const FISIERE = { fata: ['fata.glb', 414e3], par: ['par.bin', 494e3], linii: ['linii.bin', 28e3], poza: ['poza.webp', 586e3], lateral: ['lateral.webp', 177e3], lumina: ['lumina.webp', 78e3] }, COD = 400e3;
let venit = 0; const TOT = COD + Object.values(FISIERE).reduce((s, x) => s + x[1], 0), arata = n => { venit += n; bara.style.transform = `scaleX(${clamp(venit / TOT)})`; };
async function adu([n0, cat]) {
  const r = await fetch(`./fata/${n0}`); if (!r.ok) throw new Error(n0); const tot = +r.headers.get('content-length') || cat, buc = [], c = r.body.getReader();
  for (;;) { const { done, value } = await c.read(); if (done) break; buc.push(value); arata(value.length / tot * cat); } return URL.createObjectURL(new Blob(buc, { type: n0.endsWith('webp') ? 'image/webp' : 'application/octet-stream' }));
}

/* Fata se uită după mouse, puțin. Atât: nu se trage și nu se întoarce mai mult, ca să nu se vadă ce n-are. */
const PRIVIRE = 12; let mx = 0, my = 0;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !redus && !jos) { mx = clamp(e.clientX / W * 2 - 1, -1, 1); my = clamp(e.clientY / H * 2 - 1, -1, 1); vizor.priveste(inauntru ? mx : 0, inauntru ? my : 0); if (inauntru) porneste(); } // cu butonul apăsat, mouse-ul poate ieși din fereastră: se oprește la margine
  if (!incheiat || pl > .02) return; if (e.pointerType === 'mouse' && !redus) f.tinta(-mx * PRIVIRE, my * 5); });
canvas.addEventListener('mousedown', e => e.preventDefault()); // tragerea pe fată nu pornește selecția textului
radacina.addEventListener('pointerleave', () => { mx = my = 0; vizor.priveste(0, 0); if (incheiat) f.tinta(0, 0); });

/* Meniul te duce în vizor, la aparatul ales. Numele te aduce înapoi la ea. */
for (const a of $$('nav a, a[data-duce]')) a.onclick = e => { e.preventDefault(); vizor.arata(a.hash.slice(1)); history.replaceState(null, '', a.hash); if (pt < .996 || jos) mergi(cursa(), jos ? departe(cursa()) : 1900); };
for (const a of $$('.nume, a[data-sus]')) a.onclick = e => { e.preventDefault(); history.replaceState(null, '', location.pathname + location.search); mergi(0, jos ? departe(0) : 1700); };
addEventListener('keydown', e => { if (!inauntru || jos) return; if (e.key === 'ArrowLeft') vizor.vecin(-1); if (e.key === 'ArrowRight') vizor.vecin(1); if (e.key === 'Escape') mergi(0, 1700); });
for (const b of $$('[data-limba]')) b.onclick = () => limba(b.dataset.limba, { potriveste, animat: tc >= FINAL });
sari.onclick = () => { if (sarit || tc >= FINAL) return; sarit = true; cerePoza(); if (tc < 0) tc = 2.0; ritm = Math.max(1, (FINAL - tc) / .8); porneste(); }; // merge și cât se încarcă
addEventListener('resize', () => { const u = cat, inVizor = pt >= .996, w = W, h = H; W = 0; aseaza(); if (!inVizor || (w === W && h === H)) return; const laLoc = () => scrollTo(0, cursa() + H * Math.min(1, u) + Math.max(0, u - 1) * (dedesubt.offsetHeight - H)); laLoc(); requestAnimationFrame(() => requestAnimationFrame(() => calator || laLoc())); }); // telefonul întors: rămâi unde erai; un cadru-două ecranul e încă micșorat și browserul nu te lasă până jos de tot, deci încă o dată
 document.addEventListener('visibilitychange', () => { odihna(); porneste(); });

/* Pornirea */
addEventListener('pagehide', () => { try { sessionStorage.setItem('prodius-loc', scrollY > 2 ? '1' : ''); } catch { /* fereastră privată */ } }); // la reîncărcare din mijlocul paginii rămâi acolo, fără intro
const masoaraIncaperea = () => { const e = $('.ecrane'); incapere.__w = Math.min(innerWidth, 2.05 * parseFloat(getComputedStyle(e).getPropertyValue('width'))) || innerWidth; incapere.__h = parseFloat(getComputedStyle(e).height) || innerHeight * .5; }; masoaraIncaperea(); addEventListener('resize', masoaraIncaperea);
if (!cuIntro) { tc = FINAL; cerePoza(); } if (FIX) { tc = tf = Q.has('t') ? +Q.get('t') : FINAL; pl = pt = +(Q.get('p') || 0); } else if (cuIntro) { history.scrollRestoration = 'manual'; inIntro(!location.hash); }
if (ECRANUL()) vizor.arata(ECRANUL()); function ECRANUL() { return ['#clienti', '#atelier', '#joaca'].includes(location.hash) && location.hash.slice(1); }
await limba(Q.get('limba') || memorie.ia('prodius-limba') || 'ro', { potriveste, animat: false }); aseaza(); radacina.classList.remove('asteapta'); if (!FIX && ECRANUL()) { sarit = true; tc = FINAL; cerePoza(); scrollTo(0, cursa()); }
if (!FIX && location.hash === '#contact') { sarit = true; tc = FINAL; cerePoza(); if (scrollY < cursa() + H * .5) scrollTo(0, cursa() + H); }
pragul(); pornita = true; linisteste(); // până aici browserul a dus singur pagina la #contact, iar noi încă nu știam unde e ce; dacă nu mai vine niciun scroll, locul se află acum
if (scrollY > 2) { pt = clamp(scrollY / cursa() / .97); pl = tintaLui(); } const cald = FIX || pl > 0 ? null : incalzeste(); porneste();
const lent = setTimeout(() => { if (cuIntro && !FIX && tc < 0) { sarit = true; cerePoza(); tc = 0; ritm = 1.5; porneste(); } }, 3000); // internet lent: numele și motoul nu așteaptă modelul, iar fata apare din poză
try {
  { const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); const nume = g && g.getParameter(g.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? g.RENDERER); if (!g || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(nume)) throw new Error('Fără placă video: rămâne poza.'); g.getExtension('WEBGL_lose_context')?.loseContext(); } // altfel procesorul ar desena singur fiecare pixel
  const [{ creeazaFata }, ...adrese] = await Promise.all([import('./fata/fata.js').then(m => { arata(COD); return m; }), ...Object.values(FISIERE).map(adu)]);
  const noua = await creeazaFata(canvas, { adrese: Object.fromEntries(Object.keys(FISIERE).map((k, i) => [k, adrese[i]])), draco: './fata/lib/draco/', fix: FIX, laCadru: dt => { if (f) { pas(dt); odihna(); } } });
  await cald; clearTimeout(lent); for (const a of adrese) URL.revokeObjectURL(a); noua.U.uPlin.value = noua.U.uLinA.value = noua.U.uAmb.value = 0; noua.leagan(false); noua.randeaza(); // primul cadru, gol, ca prima linie să nu se poticnească
  radacina.classList.add('venit'); window.__fata = f = noua; if (FIX) f.fix(+(Q.get('u') || 0), +(Q.get('s') || 0));
  if (!cuIntro || sarit) { aprins = cuPoza && tc >= 2.1 ? .8 : 0; f.U.uT.value = 0; } else if (!FIX) { tf = 0; if (tc < 0) { tc = 0; f.U.uT.value = 0; } } aseaza(); if (FIX && !Q.has('t')) { incheiat = true; f.stareFinala(); }
  const adDetaliu = () => { if (!FIX && (!incheiat || (pl > .004 && pl < .996))) return setTimeout(adDetaliu, 400); f.detaliu().catch(() => {}); }; setTimeout(adDetaliu, FIX ? 0 : 500);
} catch (e) { console.error(e); clearTimeout(lent); cerePoza(); radacina.classList.add('venit'); if (tc < 0) { tc = 2.0; } porneste(); }
