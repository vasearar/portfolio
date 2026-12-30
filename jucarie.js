/* Jucăria din subsol: un ou argintiu cu ecran, ca acelea din anii ’90, cu cineva mic înăuntru care joacă X și 0.
   Oul și lanțul sunt două poze (jucarie/), desenate de noi ca obiecte 3D; ecranul e viu: puncte, șase cadre pe secundă, ca la un LCD adevărat. Merge doar cât se vede.
   Cât nu joacă nimeni, stă înclinat pe masă. Când începi, se îndreaptă ca luat în mână (clasa jc-mana), iar locul pe care ai apăsat rămâne sub deget.
   Se joacă din cele trei butoane sau apăsând direct pe căsuțe. Regulile și felul în care joacă site-ul sunt în joc.js. */
import { text } from './limbi.js';
import { EU, SITE, NIVELE, linia, libere, alege } from './joc.js';
import { LAT, INALT, TABLA, foaie, scrie, bucati, tabla, fiinta } from './lcd.js';
import { bilet } from './bilet.js';
const redus = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), CADRU = 165, zar = n => Math.floor(Math.random() * n);
const eticheta = (k, tag) => `${tag} data-eticheta="${k}" aria-label="${text(k)}"`;
const SEMN = { inapoi: '<path d="M14.500 6l-6 6 6 6"/>', pune: '<circle cx="12" cy="12" r="3.200" fill="currentColor"/>', urmator: '<path d="M9.500 6l6 6-6 6"/>' };
const tasta = (fel, k) => `<button type="button" class="jc-tasta" data-fel="${fel}" ${eticheta(k, '')}><i></i><svg viewBox="0 0 24 24" aria-hidden="true">${SEMN[fel]}</svg></button>`;

export function jucarie(e) {
  e.innerHTML = `<div class="jc-corp"><div class="jc-loc"><div class="jc-ou"><div class="jc-lant"><img src="jucarie/lant.webp" width="508" height="1199" alt="" loading="lazy" decoding="async" draggable="false"></div>
      <img class="jc-umbra" src="jucarie/umbra.webp" width="290" height="320" alt="" loading="lazy" decoding="async"><img class="jc-poza" src="jucarie/ou.webp" srcset="jucarie/ou-mic.webp 720w, jucarie/ou.webp 1248w" sizes="(max-aspect-ratio:1/1) 380px, 40vw" width="1248" height="1404" alt="" loading="lazy" decoding="async" draggable="false">
      <div class="jc-ecran"><i class="jc-lumina"></i><div class="jc-lcd"><canvas aria-hidden="true"></canvas><div class="jc-tabla" role="group" ${eticheta('jTitlu', '')}>${'<button type="button" tabindex="-1"></button>'.repeat(9)}</div></div></div>
      <div class="jc-taste">${tasta('inapoi', 'inainte')}${tasta('pune', 'jPune')}${tasta('urmator', 'dupa')}</div></div></div>
      <p class="jc-aude" role="status"></p></div>`;
  const panza = e.querySelector('canvas'), lcd = panza.parentNode, corp = e.querySelector('.jc-corp'), ou = e.querySelector('.jc-ou'), x = panza.getContext('2d'), casute = [...e.querySelectorAll('.jc-tabla button')], taste = Object.fromEntries([...e.querySelectorAll('.jc-tasta')].map(b => [b.dataset.fel, b])), aude = e.querySelector('.jc-aude'), bl = bilet(e, () => nou());

  /* Partida */
  let t = Array(9).fill(0), stare = 'invita', nivel = 0, cursor = 4, castig = null, n = 0, ceas = 0, ultima = performance.now(), dela = 0, premiu = null; // n = câte cadre au trecut de când a început starea
  const liberDeAltele = () => { const r = panza.getBoundingClientRect(); return !document.hidden && e.closest('footer').dataset.tr !== 'acoperit' && r.top > -r.height / 2 && r.bottom < innerHeight + r.height / 2 && !document.activeElement?.closest('#formular'); };
  const trece = s => { stare = s; n = 0; dela = performance.now(); eticheteaza(); deseneaza(); mana(); };
  const spune = s => { aude.textContent = ''; requestAnimationFrame(() => { aude.textContent = s; }); };
  const numele = i => text(['jLiber', 'jAlTau', 'jAlSau'][t[i]]).replace('{r}', Math.floor(i / 3) + 1).replace('{c}', i % 3 + 1), gata = () => stare === 'castig' || stare === 'egal';
  function eticheteaza() { casute.forEach((b, i) => { b.setAttribute('aria-label', numele(i)); b.tabIndex = i === cursor ? 0 : -1; b.setAttribute('aria-disabled', !!t[i] || gata() || stare === 'gandeste'); }); const k = gata() ? 'jNou' : 'jPune'; if (taste.pune.dataset.eticheta !== k) { taste.pune.dataset.eticheta = k; taste.pune.setAttribute('aria-label', text(k)); } }
  const misca = d => { treaz(); if (gata()) return nou(); const l = libere(t); if (!l.length) return; let i = cursor; do i = (i + d + 9) % 9; while (t[i]); cursor = i; if (stare === 'invita') return trece('rand'); eticheteaza(); deseneaza(); };
  function nou() { clearTimeout(ceas); premiu?.(false); t = Array(9).fill(0); castig = null; cursor = 4; treaz(); trece('rand'); spune(text('jRand')); }
  function pune(i) {
    treaz(); if (gata()) { if (performance.now() - dela > 700) nou(); return; } if (stare === 'gandeste' || t[i]) return; t[i] = EU; cursor = i;
    if (sfarsit()) return; trece('gandeste'); const m = 620 + zar(620); ceas = setTimeout(raspunde, m);
  }
  function raspunde() { const i = alege(t, nivel); t[i] = SITE; const v = numele(i); if (t[cursor]) cursor = libere(t).includes(4) ? 4 : libere(t)[0] ?? 0; if (!sfarsit(v)) { trece('rand'); spune(v + '. ' + text('jRand')); } }
  function sfarsit(v = '') {
    castig = linia(t, EU); if (!castig && libere(t).length) return false;
    if (castig) { nivel = 0; trece('castig'); spune(text('jCastig')); const partida = t.slice(), l = castig; premiu = acum => { premiu = null; bl.castigat(partida, l, acum); }; ceas = setTimeout(() => premiu?.(liberDeAltele()), redus ? 1600 : 3300); } // întâi se bucură amândoi, apoi vine biletul
    else { nivel = Math.min(NIVELE - 1, nivel + 1); trece('egal'); spune((v && v + '. ') + text('jEgal')); } return true;
  }

  /* Ce face ființa. n merge din cadru în cadru; pozele sunt puține și sar una în alta. */
  let privire = [0, 0], clipit = 14; const treaz = () => { ultima = performance.now(); e.classList.add('jc-aprins'); mana(); };
  function poza() {
    if (redus) return { castig: { vizor: 'sus', par: 'zburlit', corp: 'sus' }, egal: { corp: 'umeri', gura: 'stramb' }, gandeste: { corp: 'gandeste', scan: 6 }, invita: { corp: 'salut', gura: 'zambet' } }[stare] || {}; // o singură poză pentru fiecare stare
    const lene = (performance.now() - ultima) / 1000, sta = Math.floor(n / 5) % 2;
    if (stare === 'castig') { if (n < 5) return { ochi: 'mari', gura: 'o', par: n % 2 ? 'zburlit' : 'drept', corp: 'umeri' }; const h = [0, 3, 5, 3][n % 4]; return { vizor: 'sus', par: 'zburlit', corp: h ? 'sus' : 'umeri', y: 34 - (n > 26 ? 0 : h) }; }
    if (stare === 'egal') return n % 14 < 9 ? { corp: 'umeri', gura: 'stramb', ochi: [0, n % 14 < 5 ? 0 : -1] } : { ochi: [1, 0], corp: 'sta', gura: 'zambet' };
    if (stare === 'gandeste') return { corp: 'gandeste', scan: [0, 3, 6, 9, 6, 3][n % 6], par: n % 6 < 3 ? 'drept' : 'suflat' };
    if (stare === 'rand' && n < 4 && t.includes(SITE)) return { corp: 'arata', ochi: [1, 1], gura: 'zambet' };
    if (lene > 34) return { par: 'cazut', ochi: 'inchis', turtit: 1, gura: Math.floor(n / 6) % 2 ? 'o' : 'drept', somn: true };
    if (lene > 17) return [{ par: 'suflat', ochi: [-1, -1] }, { par: 'cazut', gura: 'stramb', ochi: [1, -1] }, { par: 'cazut', gura: 'o', ochi: 'inchis' }, { ochi: [1, 1], corp: 'pas' }][Math.floor(n / 9) % 4];
    if (n >= clipit) { if (n > clipit) clipit = n + 12 + zar(22); return { ochi: 'inchis', gura: 'zambet' }; }
    if (stare === 'invita') { const f = n % 30; return f < 8 ? { corp: f % 4 < 2 ? 'salut' : 'salut2', gura: 'zambet', ochi: privire } : f > 21 && f < 28 ? { corp: 'arata', gura: 'zambet', ochi: [1, 1] } : { gura: 'zambet', ochi: privire, corp: sta ? 'pas' : 'sta' }; }
    return { ochi: privire, corp: sta ? 'pas' : 'sta', gura: 'drept' };
  }
  function vorba() { const q = redus ? n * 5 : n, k = { invita: 'jInvita', rand: 'jRand', gandeste: 'jGandesc', castig: q > 17 && Math.floor(q / 14) % 2 ? 'jDinNou' : 'jCastig', egal: q > 9 && Math.floor(q / 12) % 2 ? 'jDinNou' : 'jEgal' }[stare], b = bucati(text(k)); return b[Math.floor(q / 9) % b.length]; }

  /* Desenul: punctele, umbra lor pe fundul ecranului și urma cadrului dinainte, că un LCD se stinge încet. */
  let k = 0, masca = null, veche = null, tipar = ''; const fundal = Object.assign(document.createElement('canvas'), { width: 1, height: 1 });
  /* Zonele de apăsat ies din aceleași numere ca desenul: hotarul e mijlocul liniei desenate, iar căsuțele de la margine merg până la marginea ecranului. */
  { const { x, y, pas } = TABLA, st = x - 1.5, sus = y - 4, linie = (de, k) => de + k * pas - .5, s = casute[0].parentNode.style; s.left = st / LAT * 100 + '%'; s.top = sus / INALT * 100 + '%'; s.gridTemplate = `${linie(y, 1) - sus}fr ${pas}fr ${INALT - linie(y, 2)}fr/${linie(x, 1) - st}fr ${pas}fr ${LAT - linie(x, 2)}fr`; }
  function masura() {
    const loc = lcd.parentNode.offsetWidth, pas = d => Math.max(2, Math.floor(loc * 1.02 * d / LAT)); let d = Math.min(3, devicePixelRatio || 1), nk = pas(d); if (d < 2 && LAT * nk / d < loc * .9) { d = 2; nk = pas(d); } // pe ecranele simple un pas întreg poate lăsa o margine goală lată: atunci merge și jumătatea de pas
    if (!loc || (nk === k && panza.__d === d)) return; k = nk; panza.__d = d; panza.width = LAT * k; panza.height = INALT * k; lcd.style.width = LAT * k / d + 'px'; lcd.style.height = INALT * k / d + 'px';
    masca = Object.assign(document.createElement('canvas'), { width: panza.width, height: panza.height }); veche = Object.assign(document.createElement('canvas'), { width: panza.width, height: panza.height }); fundal.width = panza.width; fundal.height = panza.height;
    const f = fundal.getContext('2d'); f.fillStyle = 'rgba(20,34,46,.045)'; const g = Math.max(1, Math.round(k * .12)); for (let a = 0; a < LAT; a++) for (let b = 0; b < INALT; b++) f.fillRect(a * k, b * k, k - g, k - g); tipar = ''; deseneaza(); // punctele stinse se ghicesc
  }
  function deseneaza() {
    if (!k) return; const L = foaie(), p = poza(); fiinta(L, p); if (p.somn) { const q = Math.floor(n / 4) % 4; if (q) for (const [a, b] of [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]]) L.p(15 + q * 2 + a, 32 - q * 4 + b); }
    tabla(L, t, { cursor: stare === 'rand' && (redus || n % 4 < 3) ? cursor : -1, castig, plin: stare === 'castig' && (redus || n > 12 || n % 4 > 1) }); scrie(L, vorba());
    const nouTipar = L.d.join(''); if (nouTipar === tipar && !veche.__plina) return; const la_fel = nouTipar === tipar; tipar = nouTipar;
    const m = masca.getContext('2d'), v = veche.getContext('2d'); v.clearRect(0, 0, veche.width, veche.height); v.drawImage(masca, 0, 0); m.clearRect(0, 0, masca.width, masca.height); m.fillStyle = '#152330'; const g = Math.max(1, Math.round(k * .12));
    for (let b = 0; b < INALT; b++) for (let a = 0; a < LAT; a++) if (L.d[b * LAT + a]) m.fillRect(a * k, b * k, k - g, k - g);
    x.clearRect(0, 0, panza.width, panza.height); x.drawImage(fundal, 0, 0); if (!redus && !la_fel) { x.globalAlpha = .16; x.drawImage(veche, 0, 0); } x.globalAlpha = .17; x.drawImage(masca, Math.round(k * .45), Math.round(k * .6)); x.globalAlpha = .9; x.drawImage(masca, 0, 0); x.globalAlpha = 1; veche.__plina = !la_fel && !redus;
  }

  /* Ceasul jucăriei: bate doar cât e pe ecran. */
  let vizibil = false, bate = 0; function tact() { bate = 0; if (!vizibil || document.hidden) return; n++; if (performance.now() - ultima > 12000) { e.classList.remove('jc-aprins'); mana(); } deseneaza(); porneste(); }
  const porneste = () => { if (!bate && vizibil && !document.hidden) bate = setTimeout(tact, redus ? 900 : CADRU); };
  new IntersectionObserver(([v]) => { vizibil = v.isIntersecting; if (vizibil) { masura(); porneste(); } }, { rootMargin: '40px' }).observe(e); document.addEventListener('visibilitychange', porneste);
  new ResizeObserver(masura).observe(lcd.parentNode); new MutationObserver(() => { eticheteaza(); deseneaza(); }).observe(document.documentElement, { attributeFilter: ['lang'] });

  /* În mână sau pe masă. Se îndreaptă în jurul locului apăsat (prins, măsurat de la mijlocul oului), ca a doua apăsare să nimerească același buton; pe telefon marginea nu-i lasă loc, așa că acolo se îndreaptă doar când atingi tabla, iar cu butoanele joci pe masă. */
  let prins = null; const INCL = 15.5 * Math.PI / 180;
  corp.addEventListener('pointerdown', v => { if (e.classList.contains('jc-mana')) return; const r = corp.getBoundingClientRect(); prins = [v.clientX - r.left - r.width / 2, v.clientY - r.top - r.height / 2, !!v.target.closest('.jc-tasta')]; }, true);
  function mana() {
    const sus = !redus && e.classList.contains('jc-aprins') && stare !== 'invita' && !e.classList.contains('bl-deschis'); if (sus === e.classList.contains('jc-mana')) return;
    if (sus) { const [a, b, tasta] = prins || [0, 0], c = Math.cos(INCL), s = Math.sin(INCL), u = corp.offsetWidth / 2.08, stanga = corp.getBoundingClientRect().left + corp.offsetWidth / 2 - u - 6, x = a - (a * c + b * s), y = b - (b * c - a * s), dx = clamp(x, -Math.max(0, stanga), u * .25), dy = clamp(y, -u * .15, u * .15); if (tasta && Math.hypot(x - dx, y - dy) > 12) return; ou.style.setProperty('--dx', dx.toFixed(1) + 'px'); ou.style.setProperty('--dy', dy.toFixed(1) + 'px'); }
    prins = null; e.classList.toggle('jc-mana', sus); e.classList.toggle('jc-pus', !sus);
  }
  new MutationObserver(() => { if (e.classList.contains('bl-deschis')) mana(); }).observe(e, { attributeFilter: ['class'] }); // iese biletul: jucăria se așază la loc

  /* Mâna: butoanele, căsuțele, săgețile, privirea după mouse */
  taste.inapoi.onclick = () => misca(-1); taste.urmator.onclick = () => misca(1); taste.pune.onclick = () => { if (stare === 'invita') { treaz(); return trece('rand'); } pune(cursor); };
  casute.forEach((b, i) => { b.onclick = () => pune(i); b.onfocus = () => { if (!t[i] && b.matches(':focus-visible')) { cursor = i; treaz(); if (stare === 'invita') trece('rand'); else { eticheteaza(); deseneaza(); } } }; b.onpointerenter = v => { if (e.classList.contains('jc-mana')) ultima = performance.now(); if (v.pointerType === 'mouse' && !t[i] && !gata() && stare !== 'gandeste') { cursor = i; if (stare === 'rand') { eticheteaza(); deseneaza(); } } }; });
  e.querySelector('.jc-tabla').onkeydown = v => { const i = casute.indexOf(document.activeElement), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[v.key]; if (i < 0 || !d) return; v.preventDefault(); v.stopPropagation(); const c = i % 3 + (Math.abs(d) === 1 ? d : 0), r = Math.floor(i / 3) + (Math.abs(d) === 3 ? d / 3 : 0); if (c < 0 || c > 2 || r < 0 || r > 2) return; const q = r * 3 + c; casute[i].tabIndex = -1; casute[q].tabIndex = 0; casute[q].focus({ preventScroll: true }); };
  for (const b of Object.values(taste)) { const jos = () => b.classList.add('jos'), sus = () => setTimeout(() => b.classList.remove('jos'), 90); b.onpointerdown = jos; for (const q of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(q, sus); b.onkeydown = v => { if (v.key === 'Enter' || v.key === ' ') jos(); }; b.onkeyup = sus; b.onblur = sus; }
  e.closest('footer').addEventListener('pointermove', v => { if (v.pointerType !== 'mouse') return; const r = panza.getBoundingClientRect(), a = (v.clientX - r.left) / r.width * LAT - 12, b = (v.clientY - r.top) / r.height * INALT - 47; const nx = clamp(Math.round(a / 22), -1, 1), ny = clamp(Math.round(b / 22), -1, 1); if (nx !== privire[0] || ny !== privire[1]) privire = [nx, ny]; if (performance.now() - ultima > 17000 && Math.abs(a) < 80) ultima = performance.now(); }, { passive: true });
  const poza0 = e.querySelector('.jc-poza'), venit = () => e.classList.add('jc-gata'); poza0.complete && poza0.naturalWidth ? venit() : poza0.onload = poza0.onerror = venit; // ecranul nu apare înaintea carcasei
  eticheteaza(); return { get stare() { return stare; }, get tabla() { return t.slice(); }, nou };
}
