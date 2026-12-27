/* Linkurile. Ca la butoanele din Flash, „over” și „out” sunt două animații diferite, iar fiecare se duce până la capăt, oricât de repede treci peste meniu.
   Geamul (implicit): se trage linia de jos din partea de unde vine mouse-ul, din ea urcă o placă de sticlă petrol, peste sticlă trece o dată lumina. La plecare sticla cade înapoi în linie, iar linia fuge în partea în care ai ieșit.
   Cuvintele mari (class="leg leg-mare", cum e numele) n-au fereastră: linia la fel, iar lumina trece prin litere.
   ?hover=2 Clemele: două cleme de argint vin din lături și prind cuvântul. ?hover=0 e linia de dinainte.
   Pe un link nou se pune class="leg", iar textul stă într-un <span> (la cele mari, într-un <b>). Merge și pe linkuri adăugate mai târziu. Stilul e în stil.css, la „Linkurile”. */
const FEL = { 0: 0, 2: 2 }[new URLSearchParams(location.search).get('hover')] ?? 1, redus = matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.dataset.hover = FEL; for (const a of document.querySelectorAll('nav a, .nume')) a.classList.add('leg'); document.querySelector('.nume')?.classList.toggle('leg-mare', FEL === 1);
const stari = new WeakMap(), FERM = 'cubic-bezier(.16,1,.3,1)', DUCE = 'cubic-bezier(.35,.2,.4,1)', PLEACA = 'cubic-bezier(.5,0,.6,1)';

function starea(a) {
  let o = stari.get(a);
  if (!o) {
    const i = document.createElement('i'), litere = FEL === 1 && a.matches('.leg-mare') && a.querySelector('b'); i.className = 'piesa'; i.setAttribute('aria-hidden', 'true');
    i.innerHTML = FEL === 2 ? '<i class="clema"></i><i class="clema"></i>' : (litere ? '' : '<i class="decupaj"><i class="sticluta"></i><i class="raza"></i></i>') + '<i class="dunga"></i>';
    const [geam, raza, dunga] = ['.sticluta', '.raza', '.dunga'].map(s => i.querySelector(s)); stari.set(a, o = { a, i, litere, geam, raza, dunga, din: 0, spre: 100, sus: false, an: [] });
  }
  if (o.i.parentNode !== a) a.prepend(o.i); return o;
}
const mut = (e, cadre, duration, delay = 0, easing = PLEACA) => e.animate(cadre, { duration, delay, easing, fill: 'both' });
const linia = (pct, a, b) => [{ transform: a, transformOrigin: pct + '% 50%' }, { transform: b, transformOrigin: pct + '% 50%' }];
function intra(o) {
  if (FEL === 2) return [...o.i.children].map((c, i) => mut(c, [{ transform: `translateX(${i ? 16 : -16}px)`, opacity: 0 }, { transform: `translateX(${i ? -2.5 : 2.5}px)`, opacity: 1, offset: .55 }, { transform: 'none', opacity: 1 }], 280, 0, 'cubic-bezier(.3,.6,.4,1)'));
  const an = [mut(o.dunga, linia(o.din, 'scaleX(0)', 'none'), 150, 0, 'cubic-bezier(.3,.7,.3,1)')], x = o.din ? -1 : 1; // lumina merge în același sens cu linia
  if (o.litere) an.push(mut(o.litere, [{ backgroundPosition: `${x > 0 ? 100 : 0}% 0` }, { backgroundPosition: `${x > 0 ? 0 : 100}% 0` }], 330, 60, DUCE));
  else an.push(mut(o.geam, [{ transform: 'translateY(104%)' }, { transform: 'none' }], 250, 70, FERM), mut(o.raza, [{ transform: `translateX(${x * -110}%)` }, { transform: `translateX(${x * 110}%)` }], 240, 160, DUCE));
  return an;
}
function iese(o) {
  if (FEL === 2) return [...o.i.children].map(c => mut(c, [{ transform: 'none', opacity: 1 }, { transform: 'scaleY(.06)', opacity: 1, offset: .75 }, { transform: 'scaleY(.06)', opacity: 0 }], 240));
  const an = [mut(o.dunga, linia(o.spre, 'none', 'scaleX(0)'), 170, o.geam ? 120 : 0)]; if (o.geam) an.push(mut(o.geam, [{ transform: 'none' }, { transform: 'translateY(104%)' }], 160, 0, 'cubic-bezier(.55,0,.85,.4)')); return an;
}

/* Dacă te răzgândești la mijloc, animația începută se grăbește, se termină, apoi pleacă cealaltă. */
async function mers(o) {
  const vrea = () => !!(o.mouse || o.tasta || o.scurt);
  if (o.merge) { for (const x of o.an) x.updatePlaybackRate(vrea() === o.tinta ? 1 : 2.2); return; }
  o.merge = true;
  while (vrea() !== o.sus) {
    o.tinta = vrea(); if (o.tinta) o.a.classList.add('peste');
    if (!redus.matches) { o.an = o.tinta ? intra(o) : iese(o); await Promise.allSettled(o.an.map(x => x.finished)); }
    if (!o.tinta) o.a.classList.remove('peste'); for (const x of o.an) x.cancel(); o.an = []; o.sus = o.tinta; if (o.sus) o.scurt = false;
  }
  o.merge = false;
}
const latura = (a, e) => { const r = a.getBoundingClientRect(); return e.clientX < r.left + r.width / 2 ? 0 : 100; }, leg = e => e.target.closest?.('.leg') || null;

if (FEL) {
  let peste = null; const trece = (a, e) => { if (a === peste) return; const v = peste; peste = a;
    if (v) { const o = starea(v); o.mouse = false; o.spre = latura(v, e); mers(o); }
    if (a) { const o = starea(a); o.mouse = true; if (!o.merge) o.din = latura(a, e); mers(o); } };
  addEventListener('pointerover', e => { if (e.pointerType !== 'touch') trece(leg(e), e); });
  document.documentElement.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') trece(null, e); });
  addEventListener('pointerup', e => { const a = e.pointerType === 'touch' && leg(e); if (a) { const o = starea(a); o.din = 0; o.spre = 100; o.scurt = !o.sus; mers(o); } }); // la atingere: o singură trecere, nu rămâne aprins
  addEventListener('focusin', e => { const a = leg(e); if (a?.matches(':focus-visible')) { const o = starea(a); o.tasta = true; if (!o.merge && !o.sus) { o.din = 0; o.spre = 100; } mers(o); } });
  addEventListener('focusout', e => { const a = leg(e); if (a && stari.has(a)) { const o = starea(a); o.tasta = false; if (!o.mouse) o.spre = 100; mers(o); } });
}
