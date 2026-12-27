/* Meniul de limbi: ecranul mic arată codul, sertarul de sub el are numele întregi. Sertarul se mișcă din CSS; aici e doar deschis sau închis, tastatura și focusul.
   Limba o schimbă tot pagina, prin [data-limba]; aici doar se închide sertarul după ce s-a aprins becul ei. */
const cutie = document.querySelector('.selector'), fanta = cutie.querySelector('.fanta'), sertar = cutie.querySelector('.sertar'), randuri = [...sertar.querySelectorAll('[data-limba]')];
const CUM = { ro: 'Limba', en: 'Language', ru: 'Язык' };
let ceas = 0;
const deschis = () => cutie.classList.contains('deschis'), aleasa = () => randuri.find(b => b.getAttribute('aria-pressed') === 'true') || randuri[0];
function pune(da, { focus = false } = {}) {
  clearTimeout(ceas); cutie.classList.toggle('deschis', da); fanta.setAttribute('aria-expanded', da);
  if (focus) (da ? aleasa() : fanta).focus({ preventScroll: true });
}
fanta.addEventListener('click', e => pune(!deschis(), { focus: e.detail === 0 })); // detail 0 = din tastatură
for (const b of randuri) b.addEventListener('click', () => { clearTimeout(ceas); ceas = setTimeout(pune, 240, false, { focus: cutie.contains(document.activeElement) }); });

addEventListener('keydown', e => { // înaintea paginii, care folosește și ea săgețile și Escape
  const aici = cutie.contains(document.activeElement); if (!deschis() && !(aici && /^Arrow(Up|Down)$/.test(e.key))) return;
  const i = randuri.indexOf(document.activeElement), n = randuri.length;
  if (e.key === 'Escape') pune(false, { focus: true });
  else if (!aici) return;
  else if (!deschis()) pune(true, { focus: true });
  else if (e.key === 'ArrowDown') randuri[(i + 1) % n].focus();
  else if (e.key === 'ArrowUp') randuri[i < 0 ? n - 1 : (i + n - 1) % n].focus();
  else if (e.key === 'Home') randuri[0].focus();
  else if (e.key === 'End') randuri[n - 1].focus();
  else if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault(); e.stopImmediatePropagation();
}, true);
addEventListener('pointerdown', e => { if (deschis() && !cutie.contains(e.target)) pune(false); }, true);
addEventListener('wheel', () => { if (deschis()) pune(false); }, { passive: true });
cutie.addEventListener('focusout', e => { if (deschis() && e.relatedTarget && !cutie.contains(e.relatedTarget)) pune(false); });

const eticheta = () => { const l = document.documentElement.lang, b = randuri.find(x => x.dataset.limba === l) || randuri[0]; fanta.setAttribute('aria-label', `${CUM[l] || CUM.ro}: ${l.toUpperCase()}, ${b.textContent}`); sertar.setAttribute('aria-label', CUM[l] || CUM.ro); };
new MutationObserver(eticheta).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); eticheta();
