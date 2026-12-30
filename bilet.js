/* Biletul de după câștig. Iese de după jucărie: pe calculator în stânga ei, pe telefon în sus. Are pe el partida câștigată și două rânduri, din care doar contactul e nevoie.
   Se deschide singur o singură dată pe vizită. După ce îl închizi, de sub jucărie rămâne ieșit un colț: de acolo se deschide din nou. */
import { text } from './limbi.js';
import { LIMITE, curata, verificaContact, domeniuExista } from './verifica.js';
import { trimite } from './trimite.js';
const redus = matchMedia('(prefers-reduced-motion: reduce)').matches, cuMouse = matchMedia('(hover:hover) and (pointer:fine)').matches, T = (k, tag = 'span') => `<${tag} data-t="${k}">${text(k)}</${tag}>`;
const sertar = { ia: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, pune: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* fereastră privată */ } } };
/* Partida, desenată cum a fost: X, 0 și linia trasă peste cele trei. */
const partida = (t, l) => { const c = i => [i % 3 * 20 + 10, Math.floor(i / 3) * 20 + 10], [a, b] = [c(l[0]), c(l[2])], dx = Math.sign(b[0] - a[0]) * 8, dy = Math.sign(b[1] - a[1]) * 8;
  return `<path d="M20 1v58M40 1v58M1 20h58M1 40h58" opacity=".45" stroke-width="1.200"/>${t.map((v, i) => { const [x, y] = c(i); return v === 1 ? `<path d="M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10"/>` : v ? `<circle cx="${x}" cy="${y}" r="5.400"/>` : ''; }).join('')}<path class="bl-linie" style="transform-origin:${a[0] - dx}px ${a[1] - dy}px" d="M${a[0] - dx} ${a[1] - dy}L${b[0] + dx} ${b[1] + dy}"/>`; };

export function bilet(e, jocNou) {
  const umbra = Object.assign(document.createElement('div'), { className: 'bl-umbra' }), b = document.createElement('div'); b.className = 'bl'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-labelledby', 'bl-titlu'); b.setAttribute('aria-describedby', 'bl-text');
  b.innerHTML = `<div class="bl-hartie"><div class="bl-cap"><svg class="bl-partida" viewBox="0 0 60 60" aria-hidden="true"></svg><div><h2 id="bl-titlu" tabindex="-1">${T('pTitlu')}</h2><p id="bl-text">${T('pText')}</p></div></div>
    <form class="bl-form" method="post" novalidate>
      <div class="bl-rand"><label for="bl-contact">${T('pContact')}</label><input id="bl-contact" name="contact" type="text" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" enterkeyhint="send" maxlength="${LIMITE.contact}" required aria-describedby="bl-gres"></div>
      <p class="bl-gres" id="bl-gres" role="alert"></p>
      <div class="bl-intreaba" hidden><p></p><button type="button" class="bl-da"><span data-t="cDaSugestie"></span></button><button type="button" class="bl-asa"><span data-t="cPastreaza"></span></button></div>
      <div class="bl-rand"><label for="bl-nume">${T('pNume')}</label><input id="bl-nume" name="nume" type="text" autocomplete="name" autocapitalize="words" enterkeyhint="send" maxlength="${LIMITE.nume}"></div>
      <div class="bl-jos"><button class="bl-trimite">${T('pTrimite')}</button><button type="button" class="bl-nu">${T('pNu')}</button></div></form><p class="bl-stare" role="status"></p><button type="button" class="bl-nou" hidden>${T('jNou')}</button></div>`;
  const colt = document.createElement('button'); colt.type = 'button'; colt.className = 'bl-colt'; colt.hidden = true; colt.innerHTML = T('pBilet'); e.prepend(umbra, b, colt); b.inert = true;
  const $ = q => b.querySelector(q), contact = $('#bl-contact'), nume = $('#bl-nume'), gres = $('.bl-gres'), stareP = $('.bl-stare'), form = $('.bl-form'), intreaba = $('.bl-intreaba');
  const scrie = (loc, k) => { if (!k) return loc.replaceChildren(); const s = document.createElement('span'); s.dataset.t = k; s.textContent = text(k) || text(k[0] === 'i' ? 'iCazut' : 'gContact'); loc.replaceChildren(s); };

  /* Deschis e o fereastră: restul paginii nu primește nici tastele, nici mouse-ul. */
  const subsol = e.closest('footer'); let deschis = false, inapoi = null, ultimul = null; const restul = () => document.querySelectorAll('#drum,#contact,.sb-cine,.ct,.sb-jos,.jc-tabla,.jc-taste,.bl-colt');
  /* Biletul întreg pe ecran. Când tastatura telefonului e deschisă, contează doar câmpul în care scrii. */
  let ridicat = 0, pana = 0, tastatura = false; const coboara = () => { ridicat = 0; b.style.translate = ''; };
  /* Pe telefon un bilet lung urcă peste marginea subsolului, unde stă placa formularului (trecere.js: --tr-prag = până unde ajunge ea). Atunci jucăria coboară lin cât îi lipsește biletului, iar la închidere revine. Răspunde cu locul unde ajunge biletul, față de marginea subsolului. */
  function faLoc() {
    const sus = () => { let y = b.offsetTop; for (let x = e; x && x !== subsol; x = x.offsetParent) y += x.offsetTop; return y; }, vechi = getComputedStyle(e).marginTop, prag = parseFloat(getComputedStyle(subsol).getPropertyValue('--tr-prag')) || 0;
    e.style.transition = 'none'; e.style.setProperty('--bl-loc', '0px'); if (deschis) e.style.setProperty('--bl-loc', Math.max(0, Math.ceil(prag - sus())) + 'px'); const loc = sus();
    e.style.marginTop = vechi; e.offsetWidth; e.style.transition = e.style.marginTop = ''; return loc;
  }
  function incape() {
    if (!deschis) return; pana = performance.now() + 1200;
    const v = visualViewport, inalt = v ? v.height * v.scale : innerHeight, camp = document.activeElement, sus = v?.offsetTop || 0; let lipsa;
    if (tastatura = inalt < innerHeight * .8 && !!camp?.matches('.bl input')) { const r = camp.parentElement.getBoundingClientRect(), jos = camp === contact && gres.firstChild ? Math.max(r.bottom, gres.getBoundingClientRect().bottom) : r.bottom; lipsa = Math.min(r.top - sus - 10, Math.max(jos - sus - v.height + 14, Math.min(0, r.top - sus - 10)));
      const loc = Math.max(0, document.documentElement.scrollHeight - innerHeight - scrollY); if (lipsa > loc) { ridicat += lipsa - loc; b.style.translate = `0 ${-ridicat}px`; lipsa = loc; } } // pagina s-a terminat: urcă biletul
    else { coboara(); const y0 = faLoc() + subsol.getBoundingClientRect().top, placa = document.querySelector('#contact').getBoundingClientRect().bottom + innerHeight * .035 + 8; lipsa = y0 < 16 ? y0 - 16 : Math.max(0, placa - y0, Math.min(y0 - 16, y0 + b.offsetHeight - innerHeight + 16)); }
    if (Math.abs(lipsa) > 4) scrollBy({ top: lipsa, behavior: redus ? 'auto' : 'smooth' });
  }
  visualViewport?.addEventListener('resize', () => { if (deschis && (tastatura || document.activeElement?.matches('.bl input'))) incape(); });
  /* Închis, biletul stă micșorat în spatele oului, oricât de lung ar fi: colțurile lui rămân într-un cerc de .74 din jumătatea oului, deci nu ies nici când jucăria e luată în mână. */
  function ascunde() { const c = e.querySelector('.jc-corp'), u = c.offsetWidth / 2.08, w = b.offsetWidth, h = b.offsetHeight; b.style.setProperty('--ascuns', `translate(${(c.offsetLeft + c.offsetWidth / 2 - b.offsetLeft - w / 2).toFixed(1)}px,${(c.offsetTop + c.offsetHeight / 2 - b.offsetTop - h / 2).toFixed(1)}px) scale(${Math.min(1, 1.48 * u / Math.hypot(w, h)).toFixed(4)})`); }
  function deschide() {
    if (deschis) return; deschis = true; latimea = innerWidth; inapoi = document.activeElement; if (ultimul) $('.bl-partida').innerHTML = partida(...ultimul); for (const r of restul()) r.inert = true; b.inert = false; b.style.transition = 'none'; ascunde(); b.offsetWidth; b.style.transition = ''; e.classList.add('bl-deschis');
    incape();
    (cuMouse && !form.hidden ? contact : $('#bl-titlu')).focus({ preventScroll: true }); // pe telefon nu sare tastatura
  }
  function inchide(tacut = false) {
    if (!deschis) return; deschis = false; if (tacut && b.contains(document.activeElement)) document.activeElement.blur(); coboara(); faLoc(); ascunde(); e.classList.remove('bl-deschis'); b.inert = true; for (const r of restul()) r.inert = false; colt.hidden = trimis; sertar.pune('prodius-bilet', trimis ? 'trimis' : 'inchis');
    if (tacut) return; const tinta = inapoi?.isConnected && inapoi !== document.body ? inapoi : e.querySelector('.jc-tasta[data-fel=pune]'); tinta.focus({ preventScroll: true });
  }
  /* Restul paginii e oprit cât e biletul deschis. Dacă derulezi și biletul iese din ecran, se închide singur și nu mișcă nici pagina, nici focusul; ce ai scris rămâne.
     pana = până când pagina se mută din alt motiv: iese biletul, urcă tastatura, se întoarce telefonul. */
  let ceasVede = 0, ceasIntors = 0, latimea = innerWidth; const asteapta = ms => { pana = Math.max(pana, performance.now() + ms); };
  const seVede = () => { const r = b.getBoundingClientRect(); return (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / Math.min(r.height, innerHeight); };
  function vede() { clearTimeout(ceasVede); if (!deschis || seVede() > .3) return; const mai = pana - performance.now(); if (mai > 0) ceasVede = setTimeout(vede, mai + 20); else inchide(true); }
  new IntersectionObserver(vede, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }).observe(b);
  addEventListener('resize', () => { if (!deschis) return; asteapta(350); if (innerWidth !== latimea) { asteapta(1000); clearTimeout(ceasIntors); ceasIntors = setTimeout(incape, 600); } latimea = innerWidth; }); // s-a întors telefonul: biletul revine întreg pe ecran
  const acoperit = () => { if (!deschis || subsol.dataset.tr !== 'acoperit') return; const mai = pana - performance.now(); if (mai > 0) setTimeout(acoperit, mai + 20); else inchide(true); }; subsol.addEventListener('trecere', acoperit); // placa formularului s-a întors peste subsol
  visualViewport?.addEventListener('resize', () => asteapta(600)); b.addEventListener('focusin', () => { if (!cuMouse) asteapta(900); });
  let afara = false; addEventListener('pointerdown', v => { afara = deschis && !b.contains(v.target); }, true); // un text selectat care se termină lângă bilet nu-l închide
  addEventListener('click', v => { if (!deschis || !afara || b.contains(v.target)) return; v.preventDefault(); v.stopPropagation(); inchide(); }, true);
  addEventListener('keydown', v => { if (!deschis) return; if (v.key === 'Escape') { v.preventDefault(); inchide(); }
    if (v.key === 'Tab') { const f = [...b.querySelectorAll('input,button')].filter(x => x.checkVisibility()), i = f.indexOf(document.activeElement); if (v.shiftKey ? i <= 0 : i === f.length - 1) { v.preventDefault(); f.at(v.shiftKey ? -1 : 0).focus(); } } }); // focusul se plimbă doar pe bilet
  $('.bl-nu').onclick = () => inchide(); colt.onclick = deschide; $('.bl-nou').onclick = () => { inchide(); jocNou(); };

  /* Contactul se poartă ca în formular: cât scrii nu te ceartă nimeni, greșeala apare când pleci din câmp sau la Trimite și dispare imediat ce s-a îndreptat. */
  let pleaca = false, trimis = false, pastrat = '', vreaSaPlece = false, apasa = false, t0 = 0; const moarte = new Set(), domeniul = v => v.match(/@([^\s,]+)/)?.[1];
  const verdict = () => { const v = verificaContact(contact.value); return v.ok && moarte.has(domeniul(v.valoare)) ? { ...v, ok: false, cheie: 'gDomeniu' } : v; };
  const greseala = k => { scrie(gres, k); k ? contact.setAttribute('aria-invalid', 'true') : contact.removeAttribute('aria-invalid'); };
  function sugereaza(v) { // „Ai vrut să scrii …@gmail.com?”; fără v, întrebarea dispare
    const da = v?.sugestie && v.valoare !== pastrat && text('gSugestie') ? v.sugestie : ''; intreaba.hidden = !da; intreaba.dataset.adresa = da; if (!da) return false;
    const [a, z] = text('gSugestie').split('{sugestie}'), tare = document.createElement('b'); tare.textContent = da; intreaba.firstElementChild.replaceChildren(a, tare, z); for (const x of intreaba.querySelectorAll('[data-t]')) x.textContent = text(x.dataset.t); $('.bl-asa').hidden = !v.ok; return true;
  }
  const raspunde = v => { if (v) contact.value = v; pastrat = verificaContact(contact.value).valoare; sugereaza(); greseala(verdict().cheie); if (vreaSaPlece) return form.requestSubmit(); contact.focus({ preventScroll: true }); cauta(); };
  $('.bl-da').onclick = () => raspunde(intreaba.dataset.adresa); $('.bl-asa').onclick = () => raspunde('');
  async function cauta() { const v = verdict(); if (!v.ok || v.fel !== 'email') return v.ok; const e = await domeniuExista(v.valoare); if (e === false) { moarte.add(domeniul(v.valoare)); if (verdict().cheie === 'gDomeniu' && document.activeElement !== contact) { greseala('gDomeniu'); incape(); } } return e !== false; } // cât completează numele, domeniul e deja căutat
  b.addEventListener('pointerdown', v => { apasa = !!v.target.closest('button'); }); for (const x of ['pointerup', 'pointercancel']) addEventListener(x, () => setTimeout(() => { apasa = false; }, 60)); // butonul nu fuge de sub deget
  contact.onblur = () => { if (apasa || !deschis) return; contact.value = curata(contact.value, LIMITE.contact); if (!contact.value) return greseala(); const v = verdict(); if (v.ok) contact.value = v.valoare; greseala(v.cheie); if (!sugereaza(v)) cauta(); incape(); };
  form.oninput = () => { t0 ||= performance.now(); };
  contact.oninput = () => { vreaSaPlece = false; sugereaza(); if (gres.firstChild && (gres.firstChild.dataset.t === 'gGol' || !contact.value.trim() || verdict().ok)) greseala(); };
  new MutationObserver(() => { if (!intreaba.hidden) sugereaza(verdict()); }).observe(document.documentElement, { attributeFilter: ['lang'] });

  form.onsubmit = async e => {
    e.preventDefault(); if (pleaca || trimis) return; const opreste = k => { greseala(k); contact.focus({ preventScroll: true }); incape(); }; scrie(stareP); contact.value = curata(contact.value, LIMITE.contact); nume.value = curata(nume.value, LIMITE.nume);
    const v = verdict(); if (v.ok) contact.value = v.valoare; if (sugereaza(v)) { vreaSaPlece = v.ok; greseala(v.cheie); $('.bl-da').focus({ preventScroll: true }); return incape(); } vreaSaPlece = false; if (!v.ok) return opreste(v.cheie); greseala();
    pleaca = true; b.dataset.stare = 'pleaca'; scrie(stareP, 'iPleaca'); incape();
    try {
      if (!await cauta()) { scrie(stareP); return opreste('gDomeniu'); }
      const r = await trimite({ nume: nume.value, contact: contact.value, sursa: 'joc', durata: performance.now() - (t0 || performance.now()) });
      if (r === 'ajuns') { trimis = true; form.hidden = true; $('.bl-nou').hidden = false; scrie(stareP, 'pGata'); $('.bl-nou').focus({ preventScroll: true }); } else { scrie(stareP, { nelegat: 'iNelegat', 'prea-des': 'iPreaDes' }[r] || 'iCazut'); incape(); }
    } finally { pleaca = false; b.dataset.stare = ''; }
  };
  if (sertar.ia('prodius-bilet') === 'inchis') colt.hidden = false;
  /* acum = se vede jucăria și omul nu face altceva; altfel biletul așteaptă după ea, cu colțul afară */
  return { castigat(t, l, acum = true) { ultimul = [t, l]; const s = sertar.ia('prodius-bilet'); if (s === 'trimis') return; if (s || !acum) colt.hidden = false; else deschide(); } };
}
