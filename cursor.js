/* Poarta cursorului: hotărăște dacă pagina are cursor propriu. Pe ecran tactil, la mișcare redusă, la contrast mare sau cu ?cursor=normal nu se descarcă nimic în plus și rămâne cursorul sistemului.
   Lama (cursor.css) apare imediat. Metalul care se topește e în topire.js. */
const vrea = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference) and (prefers-contrast:no-preference) and (forced-colors:none)'), rad = document.documentElement;
let motor = null, cerut = false;
function porneste() {
  if (!vrea.matches) { rad.classList.remove('mt'); motor?.stop(); return; } if (cerut) return rad.classList.add('mt'); cerut = true;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('cursor.css', import.meta.url); l.onload = () => { if (vrea.matches) rad.classList.add('mt'); }; document.head.append(l); topeste();
}
/* Placa video are nevoie de vreo 50 ms ca să compileze desenul. Le ia acum, cât ecranul e încă negru: mai târziu s-ar vedea ca o oprire, fie în lumina din intro, fie la prima intrare în buton. */
async function topeste() { const { metal } = await import('./topire.js'); if (document.readyState === 'loading') await new Promise(r => document.addEventListener('readystatechange', r, { once: true })); motor = metal(); }
if (new URLSearchParams(location.search).get('cursor') !== 'normal') { porneste(); vrea.addEventListener('change', porneste); }
