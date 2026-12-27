/* Linkurile. Ca la butoanele din Flash, „over” și „out” sunt două animații diferite, iar fiecare se duce până la capăt, oricât de repede treci peste meniu.
   Ferestruica: se trage linia de jos din partea de unde vine mouse-ul, din ea urcă o placă de sticlă petrol, peste sticlă trece o dată lumina. La plecare sticla cade înapoi în linie, iar linia fuge în partea în care ai ieșit. Pe un link nou se pune class="leg", iar textul stă într-un <span>.
   Semnătura (class="leg leg-nume", textul într-un <b>) e a numelui: din spatele literelor ies patru ecouri, ca o antenă, și un val de crom trece peste ele; numele devine o firmă turnată din metal. La plecare cromul se șterge, iar ecourile o iau înainte și se sting. La apăsare literele intră în firmă, iar un contur urcă, fiindcă linkul duce sus.
   Merg și pe linkuri adăugate mai târziu. Stilul e în stil.css, la „Linkurile”. */
const redus = matchMedia('(prefers-reduced-motion: reduce)'), stari = new WeakMap(), FERM = 'cubic-bezier(.16,1,.3,1)', DUCE = 'cubic-bezier(.35,.2,.4,1)', PLEACA = 'cubic-bezier(.5,0,.6,1)';
for (const a of document.querySelectorAll('nav a')) a.classList.add('leg');

function starea(a) {
  let o = stari.get(a);
  if (!o) {
    const i = document.createElement('i'), b = a.matches('.leg-nume') ? a.querySelector('b') : null; i.setAttribute('aria-hidden', 'true'); o = { a, i, b, din: 0, spre: 100, sus: false, an: [] };
    if (b) {
      i.className = 'semnatura'; i.innerHTML = [4, 3, 2, 1].map(n => `<i class="s-ecou" style="--n:${n}"></i>`).join('') + '<i class="s-crom"></i><i class="s-val"></i><i class="s-sus"></i>';
      for (const x of i.children) x.dataset.l = b.textContent; Object.assign(o, { ecouri: [...i.querySelectorAll('.s-ecou')].reverse(), crom: i.querySelector('.s-crom'), val: i.querySelector('.s-val'), contur: i.querySelector('.s-sus') });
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

/* Semnătura. Fâșie = o bucată înclinată din cuvânt, de la a% la b%; se mută doar decupajul, literele stau pe loc. */
const fasie = (a, b) => `polygon(${a + 12}% -20%, ${b + 12}% -20%, ${b - 12}% 130%, ${a - 12}% 130%)`, pas = (x, y) => `translate(${x.toFixed(3)}em,${y.toFixed(3)}em)`, X = .065, Y = .045;
const intraNumele = o => [
  ...o.ecouri.map((e, i) => mut(e, [{ transform: pas(0, 0) }, { transform: pas((i + 1) * X * 1.3, (i + 1) * Y * 1.3), offset: .55, easing: 'cubic-bezier(.4,0,.4,1)' }, { transform: pas((i + 1) * X, (i + 1) * Y) }], 330, (3 - i) * 28, 'cubic-bezier(.2,.7,.3,1)')),
  mut(o.crom, [{ clipPath: fasie(-14, -14) }, { clipPath: fasie(-14, 114) }], 330, 90, DUCE),
  mut(o.val, [{ clipPath: fasie(-34, -14) }, { clipPath: fasie(114, 134) }], 360, 80, DUCE),
];
const ieseNumele = o => [
  mut(o.crom, [{ clipPath: fasie(-14, 114) }, { clipPath: fasie(114, 114) }], 240, 0, DUCE),
  ...o.ecouri.map((e, i) => mut(e, [{ transform: pas((i + 1) * X, (i + 1) * Y), opacity: 1 }, { transform: pas((i + 1) * X + .35 + i * .22, (i + 1) * Y), opacity: 0 }], 300, (3 - i) * 26, 'cubic-bezier(.45,0,.7,.6)')),
];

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

let peste = null; const trece = (a, e) => { if (a === peste) return; const v = peste; peste = a;
  if (v) { const o = starea(v); o.mouse = false; o.spre = latura(v, e); mers(o); }
  if (a) { const o = starea(a); o.mouse = true; if (!o.merge) o.din = latura(a, e); mers(o); } };
addEventListener('pointerover', e => { if (e.pointerType !== 'touch') trece(leg(e), e); });
document.documentElement.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') trece(null, e); });
addEventListener('pointerup', e => { const a = e.pointerType === 'touch' && leg(e); if (a) { const o = starea(a); o.din = 0; o.spre = 100; o.scurt = !o.sus; mers(o); } }); // la atingere: o singură trecere, nu rămâne aprins
addEventListener('click', e => { const a = leg(e), o = a && stari.get(a); if (o?.contur && !redus.matches && !o.urca) { o.urca = mut(o.contur, [{ transform: pas(0, 0), opacity: 1 }, { transform: pas(0, -1.5), opacity: 0 }], 520, 0, 'cubic-bezier(.25,.5,.4,1)'); o.urca.finished.finally(() => { o.urca.cancel(); o.urca = null; }); } });
addEventListener('focusin', e => { const a = leg(e); if (a?.matches(':focus-visible')) { const o = starea(a); o.tasta = true; if (!o.merge && !o.sus) { o.din = 0; o.spre = 100; } mers(o); } });
addEventListener('focusout', e => { const a = leg(e); if (a && stari.has(a)) { const o = starea(a); o.tasta = false; if (!o.mouse) o.spre = 100; mers(o); } });
