/* Trimiterea mesajului, la fel pentru formular și pentru jocul din subsol. */
import { LIMITE, MAX_LINKURI, celula, curata, linkuri, verificaContact } from './verifica.js';

/* Unde ajung mesajele. De completat cu adresa serverului care le primește (POST, câmpurile: nume, firma, contact, mesaj, sursa, limba, durata). Cât e goală, pagina spune singură că mesajul n-a plecat. */
export const ADRESA = '';
/* Ce trebuie făcut din nou pe server, pentru că pagina poate fi ocolită: aceleași limite și aceeași curățare; niciun \r sau \n în antetele e-mailului (nume, contact); text scăpat de HTML când e afișat;
   pauză după IP, nu doar după browser; mesajele cu „durata” sub 2 secunde sunt suspecte; numerele încep cu +, deci într-un tabel se scriu ca text.
   Ce nu se poate afla de aici: dacă adresa sau numărul chiar sunt ale omului. Asta se vede doar când îi răspunzi, sau cu un cod trimis de server. */

/* Pauza dintre trimiteri: cel mult 3 la 10 minute și nu mai des de 10 secunde. Se numără doar ce a ajuns, ca o cădere a rețelei să nu te țină pe loc.
   Dacă au trecut mai puțin de 10 secunde, mesajul așteaptă cât a rămas și pleacă singur; „prea des” se spune doar când chiar au fost trei. */
const LOC = 'prodius-trimise', FEREASTRA = 6e5; let aici = [];
const trimise = () => { let v = aici; try { v = JSON.parse(localStorage.getItem(LOC)) || []; } catch { /* fereastră privată */ } const t = Date.now(); return (Array.isArray(v) ? v : []).filter(x => x <= t && t - x < FEREASTRA); };
const noteaza = () => { aici = [...trimise(), Date.now()]; try { localStorage.setItem(LOC, JSON.stringify(aici)); } catch { /* fereastră privată */ } };

/* → 'ajuns' | 'nelegat' | 'cazut' | 'prea-des'. durata: câte milisecunde au trecut de la prima atingere; cine termină într-o clipită mai așteaptă puțin, fără să observe. */
let rand = Promise.resolve(); const pauza = ms => new Promise(da => setTimeout(da, ms));
export const trimite = date => rand = rand.then(() => pleaca(date)).catch(() => 'cazut'); // pe rând: formularul și biletul din joc nu pleacă deodată
async function pleaca({ nume = '', firma = '', contact = '', mesaj = '', sursa = 'formular', durata = 1e4 } = {}) {
  if (!ADRESA) return 'nelegat';
  const c = verificaContact(contact), date = { nume: curata(nume, LIMITE.nume), firma: curata(firma, LIMITE.firma), mesaj: curata(mesaj, LIMITE.mesaj, true) }; if (!c.ok || linkuri(Object.values(date).join(' ')) > MAX_LINKURI) return 'cazut';
  if (durata < 2000) await pauza(2000 - durata);
  for (;;) { const v = trimise(), rest = Math.max(0, ...v) + 1e4 - Date.now(); if (v.length >= 3) return 'prea-des'; if (rest <= 0) break; await pauza(rest); }
  const f = new FormData(); for (const k in date) f.set(k, celula(date[k])); f.set('contact', c.valoare); f.set('sursa', sursa === 'joc' ? 'joc' : 'formular'); f.set('limba', document.documentElement.lang.slice(0, 2)); f.set('durata', Math.round(durata));
  const stop = new AbortController(), ceas = setTimeout(() => stop.abort(), 15000);
  try { const r = await fetch(ADRESA, { method: 'POST', headers: { Accept: 'application/json' }, body: f, signal: stop.signal }); if (r.status === 429) return 'prea-des'; if (!r.ok) throw new Error('server ' + r.status); noteaza(); return 'ajuns'; }
  catch (err) { console.warn('Mesajul:', err.message); return 'cazut'; } finally { clearTimeout(ceas); }
}
