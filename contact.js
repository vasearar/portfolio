/* Formularul de contact: un singur ecran cu patru rânduri, ca agenda unui telefon vechi. Rândul luminat alunecă la câmpul în care scrii,
   bila arată numărul lui, iar ecranul mic spune ce urmează, ce lipsește și ce s-a întâmplat cu mesajul. */

/* Unde ajung mesajele. De completat cu adresa serviciului care le primește (POST, câte un câmp pentru: nume, firma, contact, mesaj).
   Cât e goală, formularul spune singur că nu e legat și nu trimite nimic. */
const ADRESA = '';

import { rulou, text } from './limbi.js';
import { fir } from './vizor.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], redus = matchMedia('(prefers-reduced-motion: reduce)').matches;
const form = $('#formular'), geam = $('.geam'), lumina = $('.lumina'), randuri = $$('.geam .rand'), bila = $('.pupitru .bila'), numar = $('.pupitru .numar'), ochi = $('.ochi [data-t]'), leduri = $$('.leduri i'), trimite = $('#trimite'), aude = $('.aude'), primit = $('.primit');
const camp = r => r.querySelector('input,textarea'), curat = r => camp(r).value.trim();

/* Ce lipsește. Întoarce cheia textului sau nimic dacă rândul e bun. */
const ePosta = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), eTelefon = v => /^[\d\s()+./-]+$/.test(v) && v.replace(/\D/g, '').length >= 6;
const LIPSA = { nume: v => v ? '' : 'gNume', firma: () => '', contact: v => !v ? 'gGol' : ePosta(v) || eTelefon(v) ? '' : 'gContact', mesaj: v => v ? '' : 'gMesaj' };
const lipsa = r => LIPSA[camp(r).name](curat(r));
const INDICII = ['gNume', 'iFirma', 'iContact', 'gMesaj'];

function spune(cheie, tare = false) { // pe ecranul mic; „tare” ajunge și la cititoarele de ecran
  if (ochi.dataset.t !== cheie) { ochi.dataset.t = cheie; rulou(ochi, text(cheie)); } if (tare) { aude.textContent = ''; requestAnimationFrame(() => { aude.textContent = text(cheie); }); }
}
function arataGreseala(r, cheie) {
  const g = r.querySelector('.gres'), c = camp(r); if (!g) return; r.classList.toggle('gresit', !!cheie); cheie ? c.setAttribute('aria-invalid', 'true') : c.removeAttribute('aria-invalid');
  if (!cheie) { g.replaceChildren(); return; } if (g.firstChild?.dataset?.t === cheie) return;
  const s = document.createElement('span'); s.dataset.t = cheie; s.textContent = text(cheie); g.replaceChildren(s);
}
const plin = r => curat(r) && !lipsa(r), aprinde = () => leduri.forEach((l, i) => l.classList.toggle('aprins', !!plin(randuri[i])));

/* Rândul luminat. Se pune direct la locul nou și se mișcă doar din transform. */
let ales = -1, misca = null;
function alege(i) {
  if (i === ales) return; const vechi = lumina.getBoundingClientRect(), prima = ales < 0; ales = i; randuri.forEach((r, k) => r.classList.toggle('aici', k === i));
  const r = randuri[i]; lumina.style.top = r.offsetTop + 'px'; lumina.style.height = r.offsetHeight + 'px'; lumina.classList.add('aprinsa'); misca?.cancel();
  if (!prima && !redus) { const nou = lumina.getBoundingClientRect(); misca = lumina.animate([{ transform: `translateY(${vechi.top - nou.top}px) scaleY(${vechi.height / nou.height})` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.85,.25,1)' }); }
  rulou(numar, String(i + 1));
}
new ResizeObserver(() => { if (ales >= 0) { lumina.style.top = randuri[ales].offsetTop + 'px'; lumina.style.height = randuri[ales].offsetHeight + 'px'; } }).observe(geam);

randuri.forEach((r, i) => {
  const c = camp(r);
  r.onpointerdown = e => { if (e.target !== c && !e.target.closest('label')) { e.preventDefault(); c.focus(); } }; // tot rândul e de apăsat, nu doar textul
  c.onfocus = () => { alege(i); spune(INDICII[i]); };
  c.onblur = () => { if (curat(r)) arataGreseala(r, lipsa(r)); if (!form.contains(document.activeElement)) requestAnimationFrame(() => { if (!form.contains(document.activeElement) && stare === 'liber') spune(randuri.some(lipsa) ? 'iGata' : 'iPlin'); }); }; // un rând gol nu e certat cât încă scrii
  c.oninput = () => { if (r.classList.contains('gresit') && !lipsa(r)) arataGreseala(r, ''); aprinde(); };
  c.onkeydown = e => { // Enter și săgețile trec din rând în rând, ca într-un meniu vechi; mesajul își păstrează tastele
    if (c.tagName === 'TEXTAREA' || e.isComposing) return; const d = e.key === 'Enter' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0, alt = randuri[i + d]; if (d && alt) { e.preventDefault(); camp(alt).focus(); }
  };
});

/* Trimiterea. Mesajul rămâne în câmpuri până când serverul confirmă. */
let stare = 'liber'; const pune = s => { stare = s; form.dataset.stare = s; trimite.setAttribute('aria-disabled', s === 'pleaca'); };
form.onsubmit = async e => {
  e.preventDefault(); if (stare === 'pleaca') return; const rele = randuri.filter(r => { const k = lipsa(r); arataGreseala(r, k); return k; }); aprinde();
  if (rele.length) { camp(rele[0]).focus(); return spune('iLipsa', true); }
  if (!ADRESA) return spune('iNelegat', true);
  pune('pleaca'); spune('iPleaca', true);
  try {
    const r = await fetch(ADRESA, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form), signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error('server ' + r.status);
    pune('ajuns'); spune('cAjuns', true); lumina.classList.remove('aprinsa'); for (const x of randuri) x.inert = true; primit.hidden = false; primit.querySelector('strong').focus({ preventScroll: true });
  } catch (err) { console.warn('Formularul:', err.message); pune('liber'); spune('iCazut', true); }
};
$('#altul').onclick = () => { form.reset(); pune('liber'); aprinde(); primit.hidden = true; for (const x of randuri) x.inert = false; ales = -1; camp(randuri[0]).focus(); };
aprinde();

/* Când ajungi aici din buton, pe calculator te așteaptă cursorul în primul rând. Pe telefon nu, ca să nu sară tastatura. */
export const primeste = () => { if (matchMedia('(hover:hover) and (pointer:fine)').matches && !curat(randuri[0])) camp(randuri[0]).focus({ preventScroll: true }); };

/* Cusătura: prima linie de sub vizor ia culorile ultimei linii din rama lui, apoi se pierde în metalul plăcii. */
export function lipeste() {
  const r = $('.rama'), n = 200, m = 40, a = Object.assign(document.createElement('canvas'), { width: n, height: 1 }), b = Object.assign(document.createElement('canvas'), { width: n, height: m }), x = a.getContext('2d', { willReadFrequently: true }), y = b.getContext('2d');
  if (!r.width || !r.height) return; x.imageSmoothingQuality = 'high'; const banda = Math.min(8, r.height); x.drawImage(r, 0, r.height - banda, r.width, banda, 0, 0, n, 1);
  const p = x.getImageData(0, 0, n, 1).data, d = y.createImageData(n, m), R = 7;
  for (let i = 0; i < n; i++) { const s = [0, 0, 0]; let q = 0; for (let k = -R; k <= R; k++) { const j = Math.min(n - 1, Math.max(0, i + k)) * 4; q++; for (let c = 0; c < 3; c++) s[c] += p[j + c]; } for (let j = 0; j < m; j++) { const o = (j * n + i) * 4, k = j / (m - 1); for (let c = 0; c < 3; c++) d.data[o + c] = s[c] / q; d.data[o + 3] = 255 * (1 - k * k * (3 - 2 * k)); } }
  y.putImageData(d, 0, 0); $('.sub').style.setProperty('--cusatura', `url(${b.toDataURL()})`);
}
/* Firul metalului, mai slab decât pe aparate: la fel cum e pe rama vizierei. */
{ const c = Object.assign(document.createElement('canvas'), { width: fir.width, height: fir.height }), x = c.getContext('2d'); x.drawImage(fir, 0, 0); x.fillStyle = 'rgba(128,128,128,.45)'; x.fillRect(0, 0, c.width, c.height); $('.sub').style.setProperty('--fir-slab', `url(${c.toDataURL()})`); }
