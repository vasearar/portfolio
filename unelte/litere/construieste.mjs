/* litere/tektur.woff2: un singur Tektur pentru română, rusă și engleză, cu spațierea refăcută.  node construieste.mjs [folderul cu originalele] [ieșire]
   Originalele sunt subseturile de la Google Fonts, neatinse, din originale/. Site-ul nu le încarcă; licența e în litere/LICENTA.txt.
   De ce un singur fișier: browserul nu potrivește spațiul dintre două litere care vin din fișiere diferite („îț”, „aș”, „т.”). Formele literelor rămân; doar căciula lui î e mai îngustă. Ține cam un minut. */
import fs from 'node:fs'; import { fileURLToPath } from 'node:url'; import { scrie } from './woff2.mjs'; import { uneste, incheie } from './uneste.mjs'; import { ritm, multimi, peClase, rotunjeste } from './ritm.mjs';
const [dir = fileURLToPath(new URL('originale', import.meta.url)), out = new URL('../../litere/tektur.woff2', import.meta.url)] = process.argv.slice(2), f = uneste(dir), k = ritm(f), { lat, cir, sem } = multimi(f), g = c => f.m.get(c.codePointAt(0));
const P = [[lat, [...lat, ...sem]], [cir, [...cir, ...sem]], [sem, [...lat, ...cir, ...sem]]], cl = P.map(([a, b]) => peClase(a, b, k)), val = rotunjeste(cl);
incheie(f, P.map(([a, b], i) => ({ L: cl[i].L.map(r => r.map(x => g(a[x]))), R: cl[i].R.map(r => r.map(x => g(b[x]))), val: val[i] })));
const w = scrie(f); fs.writeFileSync(out, w); console.log(`${f.glife.length} de glife, ${w.length} octeți`);
