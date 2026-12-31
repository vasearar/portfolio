/* Adresa. Trei pagini, câte una pe limbă: româna la rădăcină, rusa în ru/, engleza în en/. Secțiunile sunt aceleași în toate: #clienti, #atelier, #joaca, #contact.
   Cât umbli prin site nu se reîncarcă nimic: adresa, titlul și descrierea se schimbă aici. Adresa se înlocuiește, nu se adaugă în istoric, deci „Înapoi” te scoate din site dintr-o apăsare.
   Titlurile și descrierile vin din pagini.js, făcut de unelte/pagini/. ?limba=ru merge și ea; în locul ei apare ru/. */
import { PAGINI, ADRESA } from './pagini.js';
const html = document.documentElement, LIMBI = Object.keys(PAGINI), SECTIUNI = Object.keys(PAGINI.ro.sectiuni), RADACINA = new URL('./', import.meta.url).pathname;
const folder = l => l === 'ro' ? '' : l + '/';
export const linkuri = () => [...document.querySelectorAll('a[href*="#"]')].filter(a => a.origin === location.origin && ['sus', ...SECTIUNI].includes(a.hash.slice(1)));

/* l = limba, p = secțiunea, goală sus. Limba o hotărăște adresa; doar la rădăcină, fără secțiune, se ține cont de limba aleasă data trecută (radacina = true). */
export function citeste() {
  const q = new URLSearchParams(location.search).get('limba'), h = location.hash.slice(1), l = LIMBI.includes(q) ? q : LIMBI.find(x => RADACINA + folder(x) === location.pathname.replace(/index\.html$/, '')) || html.lang, p = SECTIUNI.includes(h) ? h : '';
  return { l, p, radacina: l === 'ro' && !p && q !== 'ro' };
}
export const aici = citeste();

/* peste: cât se mai așteaptă, în ms. La săgeți apăsate repede se scrie doar ultima, fiindcă Safari refuză peste o sută de schimbări la rând. */
let ceas = 0; export function muta(unde, peste = 0) { Object.assign(aici, unde); clearTimeout(ceas); if (peste) ceas = setTimeout(scrie, peste); else scrie(); }
function scrie() {
  const { l, p } = aici, P = PAGINI[l], q = location.search.replace(/([?&])limba=[^&]*(&|$)/, '$1').replace(/[?&]$/, ''), noua = RADACINA + folder(l) + q + (p && '#' + p); if (location.pathname + location.search + location.hash !== noua) history.replaceState(null, '', noua);
  document.title = P.sectiuni[p] || P.titlu; document.querySelector('meta[name="description"]').content = P.descriere; const c = document.querySelector('link[rel=canonical]'); if (c) c.href = ADRESA + folder(l);
  for (const a of linkuri()) a.setAttribute('href', folder(l) + a.hash); // <base> e rădăcina site-ului, deci din rusă linkul e ru/#clienti
}
