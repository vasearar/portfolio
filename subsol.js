/* Subsolul, trei soluții. Se văd cu ?footer=1, ?footer=2, ?footer=3; prima e cea implicită.
   1 cerul: placa de metal se termină cu o margine lustruită, ieși din vizor, iar ea a rămas mică, printre stele.
   2 telefonul: un telefon cu clapetă care se deschide când ajungi la el; datele stau în agenda lui, iar tastele chiar duc undeva.
   3 eticheta: placa de pe spatele unui aparat, cu date gravate și un cod de bare care chiar se citește.
   După alegere, celelalte două se șterg de aici și din subsol.css. */
import { TEXTE, DATE } from './texte.js';
import { metal } from './vizor.js';
const $ = s => document.querySelector(s), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), redus = matchMedia('(prefers-reduced-motion: reduce)').matches;
const care = clamp(Math.round(+new URLSearchParams(location.search).get('footer')) || 1, 1, 3), sub = $('#sub'), an = new Date().getFullYear();
const t = (k, clasa = '') => `<span data-t="${k}"${clasa && ` class="${clasa}"`}>${TEXTE.ro[k]}</span>`;
const adresa = { email: v => 'mailto:' + v, telefon: v => 'tel:' + v.replace(/[^\d+]/g, '') }, GOL = { email: 'sEmailGol', telefon: 'sTelefonGol' };
const data = k => DATE[k] ? `<a class="leg" href="${adresa[k](DATE[k])}"><b style="--n:${DATE[k].length}">${DATE[k]}</b></a>` : t(GOL[k], 'gol'); // fără date încă: text de umplutură, fără link
const sectiuni = (inainte = () => '') => ['clienti', 'atelier', 'joaca'].map((k, i) => `<a class="leg" href="#${k}" data-duce>${inainte(i)}${t(k)}</a>`).join('');
const SUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 12l6-6 6 6"/></svg>';

const CER = () => `
  <canvas class="stele" aria-hidden="true"></canvas><div class="sclipiri" aria-hidden="true"></div>
  <p class="despre">${t('sDespre')}</p>
  <div class="unde"><h2>${t('sTitlu')}</h2><dl class="date"><div><dt>${t('sEmail')}</dt><dd>${data('email')}</dd></div><div><dt>${t('sTelefon')}</dt><dd>${data('telefon')}</dd></div></dl></div>
  <div class="semnat"><div class="ea" aria-hidden="true"><img src="./fata/fata.webp" width="1600" height="800" alt="" loading="lazy" decoding="async"></div><p class="imens" translate="no">Prodius</p></div>
  <div class="poale"><span class="spre">${sectiuni()}</span><span class="pa">${t('sPa')}</span><span>${an}</span><a class="leg sus" href="#sus" data-sus>${t('sSus')}${SUS}</a></div>`;

const TELEFON = () => `
  <div class="cine"><p class="imens" translate="no">Prodius</p><p class="despre">${t('sDespre')}</p><p class="cum">${t('sCum')}</p><p class="an">${t('sPa')} ${an}</p></div>
  <div class="clapeta"><div class="capac">
      <div class="dinauntru"><i class="difuzor" aria-hidden="true"></i><div class="agenda">
        <div class="stare-tel" aria-hidden="true"><i class="semnal"><i></i><i></i><i></i><i></i></i><span class="ceas"></span><i class="baterie"></i></div>
        <h2>${t('sTitlu')}</h2><dl><div class="fisa aici" data-fisa="email"><dt>${t('sEmail')}</dt><dd>${data('email')}</dd></div><div class="fisa" data-fisa="telefon"><dt>${t('sTelefon')}</dt><dd>${data('telefon')}</dd></div></dl>
        <div class="moi" aria-hidden="true">${t('sScrie')}${t('sSuna')}</div></div></div>
      <div class="pe-dos" aria-hidden="true"><span class="geamlac"><span class="ceas"></span></span><b>Prodius</b></div></div>
    <i class="balama" aria-hidden="true"></i>
    <div class="taste"><a class="t moale" href="#contact" data-eticheta="sScrie" aria-label="${TEXTE.ro.sScrie}"><i></i></a>
      <button class="nav-tel cheie" data-eticheta="dupa" aria-label="${TEXTE.ro.dupa}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9.500l5-5 5 5M7 14.500l5 5 5-5"/></svg></button>
      <a class="t moale suna" ${DATE.telefon ? `href="${adresa.telefon(DATE.telefon)}"` : 'role="link" aria-disabled="true"'} data-eticheta="sSuna" aria-label="${TEXTE.ro.sSuna}"><i></i></a>
      ${sectiuni(i => `<b aria-hidden="true">${i + 1}</b>`).replaceAll('class="leg"', 'class="t cifra"')}
      <a class="t cifra lata" href="#sus" data-sus><b aria-hidden="true">0</b>${t('sSus')}</a></div></div>`;

/* Codul de bare e Code 39 și spune PRODIUS. */
const C39 = { '*': 'bWbwBwBwb', P: 'bwBwBwbWb', R: 'BwbwbwBWb', O: 'BwbwBwbWb', D: 'bwbwBWbwB', I: 'bwBwbWBwb', U: 'BWbwbwbwB', S: 'bwBwbwBWb' };
const bare = s => { let x = 0, d = ''; for (const c of `*${s}*`) { for (const e of C39[c]) { const l = /[BW]/.test(e) ? 2.6 : 1; if (/b/i.test(e)) d += `M${x.toFixed(1)} 0h${l}v30h-${l}z`; x += l; } x += 1; } return `<svg class="bare" viewBox="0 0 ${(x - 1).toFixed(1)} 30" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`; };
const ETICHETA = () => `
  <div class="eticheta"><i class="surub"></i><i class="surub"></i><i class="surub"></i><i class="surub"></i><i class="luciu" aria-hidden="true"></i>
    <div class="cap"><p class="imens" translate="no">Prodius</p><p class="despre">${t('sDespre')}</p></div>
    <dl class="tabel"><div><dt>${t('sEmail')}</dt><dd>${data('email')}</dd></div><div><dt>${t('sTelefon')}</dt><dd>${data('telefon')}</dd></div><div><dt>${t('sPeSite')}</dt><dd class="spre">${sectiuni()}</dd></div><div><dt>${t('sAnul')}</dt><dd>${an}</dd></div></dl>
    <div class="cod">${bare('PRODIUS')}<span class="pa">${t('sPa')}</span><a class="leg sus" href="#sus" data-sus>${t('sSus')}${SUS}</a></div></div>`;

const f = document.createElement('footer'); f.className = 'subsol ' + ['cer', 'telefon', 'spate'][care - 1]; f.innerHTML = [CER, TELEFON, ETICHETA][care - 1](); sub.append(f); sub.dataset.footer = care;
/* Ce se mișcă merge doar cât se vede. */
new IntersectionObserver(([e]) => { f.classList.toggle('viu', e.isIntersecting); }, { rootMargin: '60px' }).observe(f);

if (care === 1) { // marginea plăcii și cerul, desenate o singură dată pentru fiecare mărime
  const muchie = Object.assign(document.createElement('canvas'), { className: 'muchie', ariaHidden: 'true' }), placa = $('.contact'), stele = f.querySelector('.stele'), sclipiri = f.querySelector('.sclipiri'); placa.append(muchie); let W0 = 0, H0 = 0;
  const dprul = () => Math.min(devicePixelRatio || 1, 2), arcul = W => { const A = clamp(W * .075, 46, 170); return { A, marg: x => { const u = x / W * 2 - 1; return A * (1 - u * u * (1.25 - .25 * u * u)); } }; }; // cât urcă cerul în placă: mult la mijloc, deloc la margini
  const marginea = W => {
    const { A, marg } = arcul(W), dpr = dprul(), loc = Math.round(A + 90);
    sub.style.setProperty('--urca', A.toFixed(1) + 'px'); const P = []; for (let i = 0; i <= 80; i++) P.push(`${(i / .8).toFixed(3)}% calc(100% - ${marg(i / 80 * W).toFixed(1)}px)`); placa.style.clipPath = `polygon(100% 0,0 0,${P.join()})`;
    const w = Math.round(W * dpr), h = Math.round(loc * dpr); muchie.width = w; muchie.height = h; muchie.style.height = loc + 'px'; const x = muchie.getContext('2d'), d = x.createImageData(w, h), LUT = []; for (let i = 0; i <= 90 * 4; i++) LUT.push(metal(i / 4).match(/\d+/g).map(Number));
    for (let i = 0; i < w; i++) { const m = loc - marg(i / dpr); for (let j = 0; j < h; j++) { const q = m - j / dpr; if (q < 0 || q > 90) continue; const c = LUT[Math.round(q * 4)], o = (j * w + i) * 4; d.data[o] = c[0]; d.data[o + 1] = c[1]; d.data[o + 2] = c[2]; d.data[o + 3] = 255 * (q < 14 ? 1 : 1 - ((q - 14) / 76) ** .8); } } x.putImageData(d, 0, 0);
  };
  const cerul = (W, H) => {
    const { A, marg } = arcul(W), dpr = dprul(); let s = 4242; const zar = () => (s = (s * 16807) % 2147483647) / 2147483647, clopot = () => (zar() + zar() + zar() - 1.5) * .9, D = Math.min(dpr, 1.5), HT = H; stele.style.height = HT + 'px'; stele.width = Math.round(W * D); stele.height = Math.round(HT * D); const y = stele.getContext('2d'); y.scale(D, D);
    const r0 = f.getBoundingClientRect(), ocol = [...f.querySelectorAll('.despre,.unde,.poale')].map(e => { const q = e.getBoundingClientRect(); return [q.left - 14, q.right + 14, q.top - r0.top - 12, q.bottom - r0.top + 12]; }); // sub text nu cad stele
    const punct = (a, b, r, l) => { if (b < A - marg(a) + 8 || ocol.some(q => a > q[0] && a < q[1] && b > q[2] && b < q[3])) return; const g = y.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(230,244,255,${l})`); g.addColorStop(.35, `rgba(214,234,250,${l * .5})`); g.addColorStop(1, 'rgba(200,226,246,0)'); y.fillStyle = g; y.fillRect(a - r, b - r, 2 * r, 2 * r); };
    const arie = W * HT / 1e6; for (let i = 0; i < 1050 * arie; i++) punct(zar() * W, zar() * HT, .9 + .7 * zar(), .25 + .6 * zar() ** 1.8); for (let i = 0; i < 110 * arie; i++) punct(zar() * W, zar() * HT, 1.8 + 1.3 * zar(), .7 + .3 * zar());
    for (const [a, b, r, n] of [[.12, .30, 60, 46], [.86, .24, 74, 60], [.70, .62, 46, 34], [.31, .66, 50, 36]]) { const g = y.createRadialGradient(W * a, HT * b, 0, W * a, HT * b, r * 1.9); g.addColorStop(0, 'rgba(190,215,235,.12)'); g.addColorStop(1, 'rgba(190,215,235,0)'); y.fillStyle = g; y.fillRect(W * a - r * 2, HT * b - r * 2, r * 4, r * 4); for (let i = 0; i < n; i++) punct(W * a + clopot() * r * 1.7, HT * b + clopot() * r * 1.2, .9 + 1.2 * zar() ** 2, .4 + .5 * zar()); }
    sclipiri.replaceChildren(...[[.07, .20, 1], [.23, .44, .6], [.36, .17, .7], [.63, .14, .8], [.80, .40, 1], [.93, .55, .7], [.95, .12, .6], [.16, .62, .5], [.55, .12, .5]].filter(([a, b]) => !ocol.some(q => a * W > q[0] - 34 && a * W < q[1] + 34 && b * H > q[2] - 34 && b * H < q[3] + 34)).map(([a, b, m], i) => { const e = document.createElement('i'); e.style.cssText = `left:${a * 100}%;top:${b * 100}%;--m:${m};animation-delay:${-i * 1.7}s;animation-duration:${4 + i % 4 * 1.3}s`; return e; }));
  };
  let ceas = 0; const vezi = () => { const W = sub.clientWidth, H = f.offsetHeight; if (!W) return; clearTimeout(ceas); if (W !== W0) { W0 = W; marginea(W); cerul(W, H0 = f.offsetHeight); } else if (Math.abs(H - H0) > 1) ceas = setTimeout(() => cerul(W, H0 = f.offsetHeight), 700); }; // la schimbarea limbii cerul se redesenează abia după ce se așază textul
  new ResizeObserver(vezi).observe(f); vezi();
}
if (care === 2) {
  const fise = [...f.querySelectorAll('.fisa')], alege = i => fise.forEach((x, k) => x.classList.toggle('aici', k === i)); f.querySelector('.nav-tel').onclick = () => alege(fise[0].classList.contains('aici') ? 1 : 0); fise.forEach((x, i) => { x.onpointerenter = x.onfocusin = () => alege(i); });
  const ceas = () => { const s = new Date().toLocaleTimeString('ro', { hour: '2-digit', minute: '2-digit' }); for (const c of f.querySelectorAll('.ceas')) c.textContent = s; }; ceas(); setInterval(() => { if (f.classList.contains('viu')) ceas(); }, 5000);
  const suna = f.querySelector('.suna'); if (!DATE.telefon) suna.onclick = () => alege(1);
  const tel = f.querySelector('.clapeta'); if (redus) tel.classList.add('deschis'); else new IntersectionObserver(([e], o) => { if (e.isIntersecting) { tel.classList.add('deschis'); o.disconnect(); } }, { threshold: .45 }).observe(tel); // se deschide o dată, când se vede aproape jumătate
}
if (care === 3 && !redus && matchMedia('(hover:hover)').matches) { const e = f.querySelector('.eticheta'), l = f.querySelector('.luciu'); e.addEventListener('pointermove', v => { const r = e.getBoundingClientRect(); l.style.transform = `translateX(${(v.clientX - r.left - r.width / 2).toFixed(0)}px)`; }); } // lumina de pe metal merge după mouse
