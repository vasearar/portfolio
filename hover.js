/* Linkurile. Ca la butoanele din Flash, „over” și „out” sunt două animații diferite, iar fiecare se duce până la capăt, oricât de repede treci peste meniu.
   Ferestruica: se trage linia de jos din partea de unde vine mouse-ul, din ea urcă o placă de sticlă petrol, peste sticlă trece o dată lumina. La plecare sticla cade înapoi în linie, iar linia fuge în partea în care ai ieșit. Pe un link nou se pune class="leg", iar textul stă într-un <span>.
   Semnătura (class="leg leg-nume", imaginea într-un <b>) e a semnului PS: din spatele lui ies patru ecouri, ca o antenă, iar peste metal trece o dată, lin, aceeași lumină ca pe sticla linkurilor; tonul cromului rămâne același, ca al feței. La plecare ecourile o iau înainte și se sting. Lumina are ritmul ei și se duce singură până la capăt, ecourile nu o așteaptă. La apăsare semnul intră în firmă, iar un contur urcă, fiindcă linkul duce sus.
   Merg și pe linkuri adăugate mai târziu. Stilul e în stil.css, la „Linkurile”. */
import { desen } from './semn/semn.js';
const redus = matchMedia('(prefers-reduced-motion: reduce)'), stari = new WeakMap(), FERM = 'cubic-bezier(.16,1,.3,1)', DUCE = 'cubic-bezier(.35,.2,.4,1)', PLEACA = 'cubic-bezier(.5,0,.6,1)';
for (const a of document.querySelectorAll('nav a')) a.classList.add('leg');

function starea(a) {
  let o = stari.get(a);
  if (!o) {
    const i = document.createElement('i'), b = a.matches('.leg-nume') ? a.querySelector('b') : null; i.setAttribute('aria-hidden', 'true'); o = { a, i, b, din: 0, spre: 100, sus: false, an: [] };
    if (b) {
      i.className = 'semnatura'; i.innerHTML = [4, 3, 2, 1].map(n => desen(`s-ecou e${n}`)).join('') + '<i class="s-val"><i></i></i>' + desen('s-sus');
      Object.assign(o, { ecouri: [...i.querySelectorAll('.s-ecou')].reverse(), val: i.querySelector('.s-val>i'), contur: i.querySelector('.s-sus') });
    } else {
      i.className = 'piesa'; i.innerHTML = '<i class="decupaj"><i class="sticluta"></i><i class="raza"></i></i><i class="dunga"></i>';
      Object.assign(o, { geam: i.querySelector('.sticluta'), raza: i.querySelector('.raza'), dunga: i.querySelector('.dunga') });
    }
    stari.set(a, o);
  }
  if (!o.i.isConnected) o.b ? o.b.append(o.i) : a.prepend(o.i); return o;
}
const mut = (e, cadre, duration, delay = 0, easing = PLEACA) => e.animate(cadre, { duration, delay, easing, fill: 'both' });
const linia = (pct, a, b) => [{ transform: a, transformOrigin: pct + '% 50%' }, { transform: b, transformOrigin: pct + '% 50%' }];
function intra(o) {
  if (o.b) return intraNumele(o);
  const x = o.din ? -1 : 1; // lumina merge în același sens cu linia
  return [mut(o.dunga, linia(o.din, 'scaleX(0)', 'none'), 150, 0, 'cubic-bezier(.3,.7,.3,1)'), mut(o.geam, [{ transform: 'translateY(104%)' }, { transform: 'none' }], 250, 70, FERM), mut(o.raza, [{ transform: `translateX(${x * -110}%)` }, { transform: `translateX(${x * 110}%)` }], 240, 160, DUCE)];
}
function iese(o) {
  if (o.b) return ieseNumele(o);
  return [mut(o.dunga, linia(o.spre, 'none', 'scaleX(0)'), 170, 120), mut(o.geam, [{ transform: 'none' }, { transform: 'translateY(104%)' }], 160, 0, 'cubic-bezier(.55,0,.85,.4)')];
}

/* Semnătura */
const pas = (x, y) => `translate(${x.toFixed(3)}em,${y.toFixed(3)}em)`, X = .065, Y = .045;
const intraNumele = o => { lumina(o); return o.ecouri.map((e, i) => mut(e, [{ transform: pas(0, 0) }, { transform: pas((i + 1) * X * 1.3, (i + 1) * Y * 1.3), offset: .55, easing: 'cubic-bezier(.4,0,.4,1)' }, { transform: pas((i + 1) * X, (i + 1) * Y) }], 330, (3 - i) * 28, 'cubic-bezier(.2,.7,.3,1)')); };
const ieseNumele = o => o.ecouri.map((e, i) => mut(e, [{ transform: pas((i + 1) * X, (i + 1) * Y), opacity: 1 }, { transform: pas((i + 1) * X + .35 + i * .22, (i + 1) * Y), opacity: 0 }], 300, (3 - i) * 26, 'cubic-bezier(.45,0,.7,.6)'));
function lumina(o) { if (o.trece) return; const metal = o.val.parentNode; metal.style.visibility = 'visible'; o.trece = mut(o.val, [{ transform: 'translateX(-75%)' }, { transform: 'translateX(75%)' }], 1500, 40, 'cubic-bezier(.4,.1,.5,.95)'); o.trece.finished.finally(() => { o.trece.cancel(); o.trece = null; metal.style.visibility = ''; }); } // tot stratul rămâne văzut până la capăt: masca unui strat ascuns nu se mai aplică, iar lumina ar ieși din semn

/* Dacă te răzgândești la mijloc, animația începută se grăbește, se termină, apoi pleacă cealaltă. */
async function mers(o) {
  const vrea = () => !!(o.mouse || o.tasta || o.scurt) && !(o.b && o.b.style.color); // cât introul încă desenează numele, semnătura așteaptă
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

addEventListener('load', () => { const a = document.querySelector('.leg-nume'); if (a) starea(a); }, { once: true }); // piesele semnăturii, gata din timp: construite la prima trecere, ar pierde un cadru

let peste = null; const trece = (a, e) => { if (a === peste) return; const v = peste; peste = a;
  if (v) { const o = starea(v); o.mouse = false; o.spre = latura(v, e); mers(o); }
  if (a) { const o = starea(a); o.mouse = true; if (!o.merge) o.din = latura(a, e); mers(o); } };
addEventListener('pointerover', e => { if (e.pointerType !== 'touch') trece(leg(e), e); });
document.documentElement.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') trece(null, e); });
addEventListener('pointerup', e => { const a = e.pointerType === 'touch' && leg(e); if (a) { const o = starea(a); o.din = 0; o.spre = 100; o.scurt = !o.sus; mers(o); } }); // la atingere: o singură trecere, nu rămâne aprins
addEventListener('click', e => { const a = leg(e), o = a && stari.get(a); if (o?.contur && !redus.matches && !o.urca) { o.urca = mut(o.contur, [{ transform: pas(0, 0), opacity: 1 }, { transform: pas(0, -1.5), opacity: 0 }], 520, 0, 'cubic-bezier(.25,.5,.4,1)'); o.urca.finished.finally(() => { o.urca.cancel(); o.urca = null; }); } });
addEventListener('focusin', e => { const a = leg(e); if (a?.matches(':focus-visible')) { const o = starea(a); o.tasta = true; if (!o.merge && !o.sus) { o.din = 0; o.spre = 100; } mers(o); } });
addEventListener('focusout', e => { const a = leg(e); if (a && stari.has(a)) { const o = starea(a); o.tasta = false; if (!o.mouse) o.spre = 100; mers(o); } });
