/* Formularul de contact: un ecran cu un singur rând important, telefonul sau e-mailul. E primul, e mare și stă luminat; numele, firma și mesajul sunt mai jos, la alegere.
   Bila de lângă el arată ce am înțeles din ce scrii (receptor, @, apoi bifa). Becul mare se aprinde când e destul ca să trimiți; cele trei mici, pentru ce ai mai adăugat.
   Verificările sunt în verifica.js, trimiterea în trimite.js. */
import { rulou, text } from './limbi.js';
import { fir, adresa } from './vizor.js';
import { LIMITE, MAX_LINKURI, curata, domeniuExista, linkuri, verificaContact } from './verifica.js';
import { trimite as expediaza } from './trimite.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], redus = matchMedia('(prefers-reduced-motion: reduce)').matches, cuMouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
const form = $('#formular'), geam = $('.geam'), lumina = $('.lumina'), randuri = $$('.geam .rand'), bila = $('.geam .bila'), ochi = $('.ochi [data-t]'), leduri = $$('.leduri i'), buton = $('#trimite'), aude = $('.aude'), primit = $('.primit'), intreaba = $('.fc-intreaba'), capcana = $('#f-subiect');
const camp = r => r.querySelector('input,textarea'), contact = camp(randuri[0]), curat = c => curata(c.value, LIMITE[c.name], c.name === 'mesaj');
const INDICII = { contact: 'iContact', nume: 'gNume', firma: 'iFirma', mesaj: 'gMesaj' };
for (const r of randuri) camp(r).maxLength = LIMITE[camp(r).name];

/* Ce e în neregulă. Doar contactul e necesar; mesajul are voie orice, în afară de o grămadă de linkuri. */
const moarte = new Set(); let stare = 'liber', pastrat = '', vreaSaPlece = false, apasa = false, t0 = 0;
const domeniul = v => v.match(/@([^\s,]+)/)?.[1];
const verdict = () => { const v = verificaContact(contact.value); return v.ok && moarte.has(domeniul(v.valoare)) ? { ...v, ok: false, cheie: 'gDomeniu' } : v; }, sigur = v => v.ok && (!v.sugestie || v.valoare === pastrat); // sigur: bun și fără nicio bănuială
const lipsa = r => { const c = camp(r); return c === contact ? verdict().cheie : c.name === 'mesaj' && linkuri(randuri.slice(1).map(x => camp(x).value).join(' ')) > MAX_LINKURI ? 'gLinkuri' : ''; };

/* Textele cu ceva de completat în ele nu poartă data-t: la schimbarea limbii le scriem noi din nou. */
const plin = (cheie, date) => text(cheie).replace(/\{(\w+)\}/g, (_, k) => date[k]), anunta = t => { aude.textContent = ''; requestAnimationFrame(() => { aude.textContent = t; }); };
let peEcran = null;
function spune(cheie, tare = false, date = null) { // pe ecranul mic; „tare” ajunge și la cititoarele de ecran
  if (date || ochi.dataset.t !== cheie) { peEcran = date && { cheie, date }; date ? delete ochi.dataset.t : ochi.dataset.t = cheie; rulou(ochi, plin(cheie, date || {})); } if (tare) anunta(plin(cheie, date || {}));
}
function arataGreseala(r, cheie) {
  const g = r.querySelector('.gres'), c = camp(r); if (!g) return; r.classList.toggle('gresit', !!cheie); cheie ? c.setAttribute('aria-invalid', 'true') : c.removeAttribute('aria-invalid');
  if (!cheie) { g.replaceChildren(); return; } if (g.firstChild?.dataset?.t === cheie) return;
  const s = document.createElement('span'); s.dataset.t = cheie; s.textContent = text(cheie); g.replaceChildren(s);
}

/* „Ai vrut să scrii …@gmail.com?” Un click și e gata; dacă apăsase deja Trimite, mesajul pleacă după răspuns. */
function sugereaza(v) { // fără v, întrebarea dispare
  const da = v?.sugestie && v.valoare !== pastrat ? v.sugestie : ''; intreaba.hidden = !da; intreaba.dataset.adresa = da; if (!da) return false;
  const [a, b] = text('gSugestie').split('{sugestie}'), tare = document.createElement('b'); tare.textContent = da; intreaba.firstElementChild.replaceChildren(a, tare, b); $('#fc-nu').hidden = !v.ok; return true;
}
const raspunde = v => { const tasta = document.activeElement?.closest('.fc-intreaba'); if (v) contact.value = v; pastrat = verificaContact(contact.value).valoare; sugereaza(); arataGreseala(randuri[0], verdict().cheie); simte(); if (vreaSaPlece) return form.requestSubmit(); if (tasta && cuMouse) contact.focus({ preventScroll: true }); spune('iPlin', true); cauta(); };
$('#fc-da').onclick = () => raspunde(intreaba.dataset.adresa); $('#fc-nu').onclick = () => raspunde('');

/* Domeniul se caută cât timp omul completează restul, ca la trimitere răspunsul să fie deja aici. */
async function cauta() { const v = verdict(); if (!v.ok || v.fel !== 'email') return v.ok; const e = await domeniuExista(v.valoare); if (e === false) { moarte.add(domeniul(v.valoare)); simte(); if (verdict().cheie === 'gDomeniu' && document.activeElement !== contact) arataGreseala(randuri[0], 'gDomeniu'); } return e !== false; }

/* Bila, becurile și butonul, la fiecare semn scris. */
function simte() {
  const v = verdict(), t = contact.value.trim(); const bun = sigur(v); bila.dataset.fel = bun ? 'bun' : !t ? '' : /[@\p{L}]/u.test(t) ? 'email' : 'telefon'; form.classList.toggle('fc-are', bun); contact.style.setProperty('--n', Math.max(1, contact.value.length));
  randuri.forEach((r, i) => leduri[i].classList.toggle('aprins', i ? !!camp(r).value.trim() : bun)); return v;
}

/* Rândul luminat. Se pune direct la locul nou și se mișcă doar din transform. Când pleci din formular, lumina se întoarce la contact. */
let ales = -1, misca = null; const asaza = r => { for (const [k, v] of [['left', r.offsetLeft], ['top', r.offsetTop], ['width', r.offsetWidth], ['height', r.offsetHeight]]) lumina.style[k] = v + 'px'; };
function alege(i) {
  if (i === ales) return; const vechi = lumina.getBoundingClientRect(), prima = ales < 0; ales = i; randuri.forEach((r, k) => r.classList.toggle('aici', k === i)); asaza(randuri[i]); misca?.cancel();
  if (!prima && !redus) { const nou = lumina.getBoundingClientRect(); misca = lumina.animate([{ transform: `translate(${vechi.left - nou.left}px,${vechi.top - nou.top}px) scale(${vechi.width / nou.width},${vechi.height / nou.height})` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.85,.25,1)' }); }
}
new ResizeObserver(() => { if (ales >= 0) asaza(randuri[ales]); }).observe(geam); alege(0);

/* Browserul pune :focus-visible pe câmpuri și la clic. Conturul e doar pentru cine a ajuns aici din tastatură, deci ținem minte ce a folosit ultima dată. */
let cuDegetul = false; addEventListener('pointerdown', () => { cuDegetul = true; }, true); addEventListener('keydown', e => { if (/^(Tab|Enter|Arrow)/.test(e.key)) cuDegetul = false; }, true);
randuri.forEach((r, i) => {
  const c = camp(r), max = LIMITE[c.name], cate = document.createElement('i'); cate.className = 'fc-cate'; cate.ariaHidden = 'true'; r.querySelector('.fc-cap').append(cate);
  r.onpointerdown = e => { if (e.target !== c && !e.target.closest('label,button')) { e.preventDefault(); c.focus(); } }; // tot rândul e de apăsat, nu doar textul
  c.onfocus = () => { r.classList.toggle('fc-taste', !cuDegetul); t0 ||= performance.now(); alege(i); spune(c === contact && sigur(verdict()) ? 'iPlin' : INDICII[c.name]); };
  c.onblur = () => { r.classList.remove('fc-taste');
    if (!apasa) { // butonul își face singur verificarea; altfel rândurile s-ar mișca exact când apeși pe el
      const s = curat(c); if (c.value !== s) c.value = s; if (c === contact && s) { const v = verdict(); if (v.ok && c.value !== v.valoare) c.value = v.valoare; arataGreseala(r, v.cheie); if (!sugereaza(v)) cauta(); } else arataGreseala(r, s && lipsa(r)); simte(); }
    requestAnimationFrame(() => { if (form.contains(document.activeElement)) return; alege(0); if (stare === 'liber') spune(sigur(verdict()) ? 'iPlin' : contact.value ? 'iLipsa' : 'iGata'); });
  };
  c.oninput = () => { // cât scrii, nimic nu te ceartă; o greșeală arătată dispare în clipa în care s-a îndreptat
    vreaSaPlece = false; const v = simte(); if (c === contact) { sugereaza(); if (sigur(v)) spune('iPlin'); else if (ochi.dataset.t === 'iPlin') spune('iContact'); }
    if (r.classList.contains('gresit') && (!lipsa(r) || !c.value.trim() || r.querySelector('.gres').firstChild?.dataset.t === 'gGol')) arataGreseala(r, ''); const n = c.value.length; cate.textContent = n >= max * .85 ? `${n} / ${max}` : ''; if (n >= max) spune('gLung', true, { max });
  };
  c.onkeydown = e => { // din contact, Enter trimite; din nume și firmă trece mai departe, ca într-un meniu vechi. Mesajul își păstrează tastele
    if (c.tagName === 'TEXTAREA' || e.isComposing) return; const d = (e.key === 'Enter' && c !== contact) || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0, alt = randuri[i + d]; if (d && alt) { e.preventDefault(); camp(alt).focus(); }
  };
});
buton.addEventListener('pointerdown', () => { apasa = true; }); for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => setTimeout(() => { apasa = false; }, 60));
new MutationObserver(() => { if (peEcran) rulou(ochi, plin(peEcran.cheie, peEcran.date)); if (!intreaba.hidden) sugereaza(verdict()); }).observe(document.documentElement, { attributeFilter: ['lang'] });

/* Trimiterea. Textul rămâne în câmpuri până când serverul confirmă. */
const pune = s => { stare = s; form.dataset.stare = s; buton.setAttribute('aria-disabled', s === 'pleaca'); };
const opreste = (r, cheie) => { pune('liber'); arataGreseala(r, cheie); camp(r).focus(); spune('iLipsa'); anunta(text(cheie)); }; // ce e de îndreptat scrie sub rând; ecranul mic spune doar că mai e puțin
form.onsubmit = async e => {
  e.preventDefault(); if (stare !== 'liber') return; for (const r of randuri) { const s = curat(camp(r)); if (camp(r).value !== s) camp(r).value = s; }
  const v = simte(), date = Object.fromEntries(randuri.map(r => [camp(r).name, camp(r).value])), lung = randuri[3]; if (v.ok) contact.value = date.contact = v.valoare;
  if (sugereaza(v)) { vreaSaPlece = v.ok; arataGreseala(randuri[0], v.cheie); spune('iLipsa'); anunta(intreaba.firstElementChild.textContent); return $('#fc-da').focus({ preventScroll: true }); } vreaSaPlece = false;
  if (!v.ok) return opreste(randuri[0], v.cheie); arataGreseala(randuri[0], ''); if (lipsa(lung)) return opreste(lung, 'gLinkuri'); arataGreseala(lung, '');
  if (capcana.value) { capcana.value = ''; return spune('iCazut', true); } // doar un robot scrie aici; dacă a fost totuși un om, a doua apăsare merge
  pune('pleaca'); spune('iPleaca', true); if (!await cauta()) return opreste(randuri[0], 'gDomeniu');
  const r = await expediaza({ ...date, sursa: 'formular', durata: performance.now() - (t0 || performance.now()) }); if (r !== 'ajuns') { pune('liber'); return spune({ nelegat: 'iNelegat', 'prea-des': 'iPreaDes' }[r] || 'iCazut', true); }
  pune('ajuns'); spune('cAjuns', true); for (const x of randuri) x.inert = true; primit.hidden = false; primit.querySelector('strong').focus({ preventScroll: true });
};
/* Încă un mesaj: contactul, numele și firma rămân, doar mesajul e gol. */
$('#altul').onclick = () => { const m = camp(randuri[3]); m.value = ''; pune('liber'); simte(); primit.hidden = true; for (const x of randuri) x.inert = false; m.focus(); };
pune('liber'); simte();

/* Când ajungi aici din buton, pe calculator te așteaptă cursorul în rândul important. Pe telefon nu, ca să nu sară tastatura. */
export const primeste = () => { if (cuMouse && !contact.value) contact.focus({ preventScroll: true }); };

/* Cusătura: prima linie de sub vizor ia culorile ultimei linii din rama lui, apoi se pierde în metalul plăcii. Se reface la fiecare mărime a ferestrei; cea dinainte rămâne până e citită cea nouă, ca placa să nu clipească. */
let ceruta = '', pusa = '';
export function lipeste() {
  const r = $('.rama'), n = 200, m = 40, a = Object.assign(document.createElement('canvas'), { width: n, height: 1 }), b = Object.assign(document.createElement('canvas'), { width: n, height: m }), x = a.getContext('2d', { willReadFrequently: true }), y = b.getContext('2d');
  if (!r.width || !r.height) return; x.imageSmoothingQuality = 'high'; const banda = Math.min(8, r.height); x.drawImage(r, 0, r.height - banda, r.width, banda, 0, 0, n, 1);
  const p = x.getImageData(0, 0, n, 1).data, d = y.createImageData(n, m), R = 7;
  for (let i = 0; i < n; i++) { const s = [0, 0, 0]; let q = 0; for (let k = -R; k <= R; k++) { const j = Math.min(n - 1, Math.max(0, i + k)) * 4; q++; for (let c = 0; c < 3; c++) s[c] += p[j + c]; } for (let j = 0; j < m; j++) { const o = (j * n + i) * 4, k = j / (m - 1); for (let c = 0; c < 3; c++) d.data[o + c] = s[c] / q; d.data[o + 3] = 255 * (1 - k * k * (3 - 2 * k)); } }
  y.putImageData(d, 0, 0); const noua = ceruta = adresa(b), poza = Object.assign(new Image(), { src: noua });
  const lipita = () => { if (ceruta !== noua) return URL.revokeObjectURL(noua); $('.sub').style.setProperty('--cusatura', `url(${noua})`); URL.revokeObjectURL(pusa); pusa = noua; }; poza.decode().then(lipita, lipita);
}
/* Firul metalului, mai slab decât pe aparate: la fel cum e pe rama vizierei. */
{ const c = Object.assign(document.createElement('canvas'), { width: fir.width, height: fir.height }), x = c.getContext('2d'); x.drawImage(fir, 0, 0); x.fillStyle = 'rgba(128,128,128,.45)'; x.fillRect(0, 0, c.width, c.height); $('.sub').style.setProperty('--fir-slab', `url(${adresa(c)})`); }
