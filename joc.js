/* X și 0, fără nimic din pagină. Tabla are 9 căsuțe: 0 liberă, 1 vizitatorul (X), 2 site-ul (0).
   Site-ul nu câștigă niciodată: nu-și încheie rândul de trei și nici nu intră într-o poziție din care ar putea fi silit să-l încheie.
   În rest joacă adevărat: ocupă locuri bune, își face rânduri de două și te blochează des, dar nu mereu. Cu cât nivelul e mai mare, cu atât scapă mai multe. */
export const LINII = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const EU = 1, SITE = 2, NIVELE = 3;
export const libere = t => t.flatMap((v, i) => v ? [] : [i]);
export const linia = (t, cine) => LINII.find(l => l.every(i => t[i] === cine)) || null; // rândul încheiat, dacă e
const cu = (t, i, cine) => { const n = t.slice(); n[i] = cine; return n; };
const incheie = (t, cine) => libere(t).filter(i => linia(cu(t, i, cine), cine)); // unde i-ar mai trebui o singură mutare

/* Poate site-ul să ajungă la capăt fără să câștige, orice ar face omul? */
const stiut = new Map();
export function sigur(t, laRand) {
  if (linia(t, SITE)) return false; if (linia(t, EU)) return true; const l = libere(t); if (!l.length) return true;
  const k = t.join('') + laRand; if (!stiut.has(k)) stiut.set(k, laRand === SITE ? l.some(i => sigur(cu(t, i, SITE), EU)) : l.every(i => sigur(cu(t, i, EU), SITE))); return stiut.get(k);
}

/* Cât de des blochează, pe niveluri. Prima partidă e la nivelul 0; după un egal, următoarea e mai ușoară. */
const BLOCHEAZA = [.8, .45, .1], LOC = [[2, 1, 2, 1, 3, 1, 2, 1, 2], [2, 2, 2, 2, 2, 2, 2, 2, 2], [1, 3, 1, 3, .6, 3, 1, 3, 1]];
/* Toate mutările la care se gândește site-ul, cu șansa fiecăreia. */
export function mutari(t, nivel = 0) {
  const bune = libere(t).filter(i => sigur(cu(t, i, SITE), EU)); if (bune.length < 2) return bune.map(i => ({ i, p: 1 }));
  const pericol = incheie(t, EU), opreste = bune.filter(i => pericol.includes(i)), alt = bune.filter(i => !pericol.includes(i));
  const pretul = i => LOC[nivel][i] * (1 + 2.2 * LINII.filter(l => l.includes(i) && l.some(k => t[k] === SITE) && !l.some(k => t[k] === EU)).length); // îi place să-și facă rânduri de două, de aceea nici nu pare că scapă ceva din prostie
  const imparte = (v, parte) => { const s = v.reduce((a, i) => a + pretul(i), 0); return v.map(i => ({ i, p: parte * pretul(i) / s })); };
  if (!opreste.length || !alt.length) return imparte(bune, 1);
  return [...imparte(opreste, BLOCHEAZA[nivel]), ...imparte(alt, 1 - BLOCHEAZA[nivel])];
}
export function alege(t, nivel = 0, zar = Math.random()) { const m = mutari(t, nivel); for (const x of m) if ((zar -= x.p) < 0) return x.i; return m.at(-1).i; }
