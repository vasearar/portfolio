/* Verificările din pagină, pentru formular și pentru jocul din subsol. Ajută omul să nu greșească și țin mizeria departe de mesaj.
   Nu țin loc de server: cine trimite direct la adresa serverului sare peste tot ce e aici (vezi trimite.js). */
export const LIMITE = { nume: 60, firma: 80, contact: 120, mesaj: 1500 };

/* Textul curat. Un singur rând, dacă nu cerem altfel. Semnele obișnuite („ ” ' < & №) rămân; în pagină textul ajunge oricum doar prin textContent. */
const NEVAZUTE = /(\p{Extended_Pictographic}[\uFE0F\u{1F3FB}-\u{1F3FF}]?\u200D(?=\p{Extended_Pictographic}))|[\p{Cc}\p{Cf}\p{Co}\p{Cs}\u034F\u115F\u1160\u17B4\u17B5\u180B-\u180F\u2800\u3164\uFE00-\uFE0E\uFFA0\uFFFC\uFFFD\u{E0100}-\u{E01EF}]/gu; // și cele care inversează direcția scrisului; legătura din emoji compuse rămâne
const TAGURI = 'a|abbr|address|animate|applet|area|article|aside|audio|b|base|bdo|bgsound|blink|blockquote|body|br|button|canvas|center|code|dd|details|dialog|div|dl|dt|em|embed|fieldset|figure|font|footer|foreignobject|form|frame|frameset|h[1-6]|head|header|hr|html|i|iframe|image|img|input|ins|isindex|kbd|label|layer|legend|li|link|main|map|mark|marquee|math|menu|meta|nav|noscript|object|ol|option|p|param|picture|plaintext|pre|q|s|script|section|select|slot|small|source|span|strike|strong|style|sub|summary|sup|svg|table|tbody|td|template|textarea|tfoot|th|thead|title|tr|tt|u|ul|use|var|video|xml|xmp|xss';
const MARCAJ = [/<(script|style|iframe|template|noscript)\b[^]*?<\/\1\s*>/gi, /<!--[^]*?-->/g, /<[!?](?:--|doctype|\[cdata|xml)[^>]*>?/gi, // „a < b”, „<3” și „x<b și y>c” nu sunt marcaj
  new RegExp(`<\\/?(?:${TAGURI}|[a-z]+-[a-z-]+)(?:\\s*\\/?>|[\\s/][^<>]*[="'/][^<>]*(?:>|$))`, 'gi')];
export function curata(text, max = LIMITE.mesaj, randuri = false) {
  let s = String(text ?? '').slice(0, max * 4 + 400).normalize('NFC').replace(/\r\n?|[\u0085\u2028\u2029]/g, '\n').replace(randuri ? /[\t\v\f]/g : /[\t\v\f\n]/g, ' ').split('\n').map(r => r.replace(NEVAZUTE, (_, emoji) => emoji || '')).join('\n').replace(/(\p{M}{2})\p{M}+/gu, '$1');
  for (let i = 0, vechi; i < 20 && s !== vechi; i++) { vechi = s; for (const m of MARCAJ) s = s.replace(m, ' '); } if (MARCAJ.some(m => s.search(m) >= 0)) s = s.replace(/</g, '‹'); // marcaj în marcaj, fără sfârșit
  s = s.replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return s.length > max ? s.slice(0, max).replace(/[\uD800-\uDBFF]$/, '').trim() : s;
}
/* Dacă mesajele ajung vreodată într-un tabel, un text care începe cu = + - @ ar porni ca formulă. Apostroful din față îl ține text. O listă („- vreau…”) rămâne cum e. */
export const celula = s => /^(?:[=+@]|-(?!\s\p{L}))/u.test(s) ? "'" + s : s;
export const MAX_LINKURI = 3, linkuri = s => (String(s).match(/https?:\/\/|\bwww\.|\[url/gi) || []).length;

/* ---------- Telefonul ----------
   Lungimile și prefixele: Google libphonenumber, resources/PhoneNumberMetadata.xml (github.com/google/libphonenumber), citit pe 27.12.2026. +7 e și Rusia, și Kazahstan. */
const PLAN = {
  373: [8, /^(?:(?:(?:2[1-9]|3[1-79])\d|5(?:33|5[257])|562)\d{5}|(?:6\d|7[16-9]|3[08])\d{6})$/, /(..)(...)(...)/],
  40: [9, /^(?:[23][13-6]\d{7}|7020\d{5}|7(?:0[013-9]|1[0-3]|[2-7]\d|8[03-8]|9[0-39])\d{6})$/, /(...)(...)(...)/],
  380: [9, /^(?:(?:3[1-8]|4[13-8]|5[1-7]|6[12459])\d{7}|790\d{6}|(?:39|50|6[36-8]|7[1-357]|9[1-9])\d{7}|89[1-579]\d{6})$/, /(..)(...)(..)(..)/],
  7: [10, /^(?:9\d{9}|(?:3(?:0[12]|36|4[1-35-79]|5[1-3]|65|8[1-58]|9[0145])|4(?:01|1[1356]|2[13467]|7[1-5]|8[1-7]|9[1-689])|8(?:1[1-8]|2[01]|3[13-6]|4[0-8]|5[15-7]|6[0-35-79]|7[1-37-9])|7(?:0[0-25-8]|[12]\d|47|51|6[0-4]|7[15-8]|85))\d{7})$/, /(...)(...)(..)(..)/],
  1: [10, /^(?!555)[2-9]\d\d[2-9]\d{6}$/, /(...)(...)(....)/],
};
const TARI = /^(?:1|7|2[07]|3[0-469]|4[013-9]|5[1-8]|6[0-6]|8[1246]|9[0-58]|2(?:1[1-368]|[2346]\d|5[0-8]|9[01789])|3(?:5\d|7[0-8]|8[0-35-79])|42[013]|5[09]\d|6(?:7[02-9]|8[0-35-9]|9[0-2])|8(?:5[02356]|7[08]|8[0-368])|9(?:6[0-8]|7[0-79]|9[2-68]))$/; // prefixele de țară date
const LOCAL_UA = /^(?:39|50|6[1-8]|7[357]|9[1-9]|[345]\d)/; // fără prefix de țară, 069…, 071… și 072… cu zece cifre sunt mai degrabă o greșeală sau România
const sir = d => d.length > 4 && (/^(\d)\1+$/.test(d) || '012345678901234567890'.includes(d) || '987654321098765432109'.includes(d)); // 1111111, 12345678, 987654321
const frumos = (cod, n) => `+${cod} ` + (PLAN[cod] ? n.replace(PLAN[cod][2], (...g) => g.slice(1, -2).join(' ')) : n.replace(/(\d{3})(?=\d{2})/g, '$1 '));
function telefon(t) {
  let cuPlus = /^\D*\+/.test(t), d = t.replace(/\(0\)/, '').replace(/\D/g, ''); const nu = cheie => ({ ok: false, fel: 'telefon', valoare: t, cheie }), da = valoare => ({ ok: true, fel: 'telefon', valoare, cheie: '' });
  if (sir(d)) return nu('gTelFals'); if (!cuPlus && /^00[1-9]/.test(d)) { cuPlus = true; d = d.slice(2); }
  if (cuPlus) {
    const cod = [3, 2, 1].map(k => d.slice(0, k)).find(c => TARI.test(c)); if (!cod) return nu(d.length < 7 ? 'gTelScurt' : 'gTelPrefix'); let n = d.slice(cod.length); const p = PLAN[cod];
    if (p && n.length === p[0] + 1 && n[0] === (cod === '7' ? '8' : '0')) n = n.slice(1); // „+373 069…”: zeroul din față e de prisos
    if (sir(n)) return nu('gTelFals'); if (p) return p[1].test(n) ? da(frumos(cod, n)) : nu(n.length < p[0] ? 'gTelScurt' : n.length > p[0] ? 'gTelLung' : 'gTelPrefix');
    return d.length < 7 || n.length < 5 ? nu('gTelScurt') : d.length > 15 ? nu('gTelLung') : da(frumos(cod, n));
  }
  /* Fără prefix de țară: îl punem doar dacă se potrivește o singură țară. Altfel numărul rămâne cum l-a scris omul. */
  const L = d.length, gasite = new Map(), pune = (cod, n) => { if (PLAN[cod][1].test(n)) gasite.set(cod, n); };
  for (const cod of [373, 380, 40]) if (d.startsWith(cod)) { const n = d.slice(String(cod).length); pune(cod, n); if (n[0] === '0') pune(cod, n.slice(1)); }
  if (L === 11) { if (/^[78]/.test(d)) pune(7, d.slice(1)); if (d[0] === '1') pune(1, d.slice(1)); if (d.startsWith('80')) pune(380, d.slice(2)); }
  if (!gasite.size) { const n = d[0] === '0' ? d.slice(1) : d; pune(373, n); pune(40, n); if (LOCAL_UA.test(n)) pune(380, n); if (L === 10 && d[0] === '9') pune(7, d); }
  if (gasite.size) { const [[cod, n]] = gasite; return sir(n) ? nu('gTelFals') : da(gasite.size === 1 ? frumos(cod, n) : d.replace(/(...)(...)$/, ' $1 $2')); }
  return nu(L < 8 || (L === 8 && d[0] === '0') ? 'gTelScurt' : (d[0] === '0' && L > 10) || L > 15 ? 'gTelLung' : 'gTelPrefix');
}

/* ---------- E-mailul ---------- */
const CUNOSCUTE = new Set('gmail.com googlemail.com mail.ru inbox.ru list.ru bk.ru internet.ru xmail.ru vk.com ok.ru yandex.ru yandex.com ya.ru rambler.ru lenta.ru ro.ru autorambler.ru myrambler.ru ukr.net i.ua meta.ua bigmir.net email.ua online.ua ua.fm 3g.ua mail.md mtc.md starnet.md rdslink.ro clicknet.ro yahoo.com yahoo.ro yahoo.co.uk yahoo.fr yahoo.de yahoo.it ymail.com rocketmail.com hotmail.com hotmail.fr outlook.com live.com msn.com icloud.com me.com mac.com proton.me protonmail.com pm.me tutanota.com zoho.com gmx.com gmx.de gmx.net web.de aol.com fastmail.com mail.com email.com inbox.lv libero.it orange.fr'.split(' ')); // toate primeau e-mail pe 27.12.2026
const TINTE = 'gmail.com yahoo.com hotmail.com outlook.com icloud.com protonmail.com yandex.ru rambler.ru inbox.ru internet.ru bigmir.net'.split(' ');
const EXACT = { 'mail.ru': 'mial.ru maill.ru maail.ru mmail.ru amil.ru meil.ru maul.ru mal.ru nail.ru mail.ri mail.re mail.rus mailru.ru', 'gmail.com': 'g.mail.com jmail.com', 'yandex.ru': 'yandex.ua yandex.md yandex.ro yandeks.ru jandex.ru', 'ukr.net': 'ukr.com ukr.ua ukr.ne ukr.ru ukrnet.net uk.net urk.net ukt.net', 'meta.ua': 'mta.ua metta.ua meta.com.ua', 'i.ua': 'i.com.ua', 'list.ru': 'lits.ru listt.ru', 'yahoo.com': 'yahoo.ru yahoo.md yahoo.cm yahoo.om', 'hotmail.com': 'hotmail.ru hotmail.cm hotmail.om', 'outlook.com': 'outlook.ru outlook.cm', 'icloud.com': 'icloud.ru icloud.cm icloud.om' };
const GRESIT = new Map(Object.entries(EXACT).flatMap(([bun, rele]) => rele.split(' ').map(r => [r, bun])));
const SUFIX = new Map(Object.entries({ com: 'con cmo ocm comm coom cim vom xom cpm cok', ru: 'ur ry rj rru', md: 'mdd', net: 'nte ner nett', ro: 'oru' }).flatMap(([bun, rele]) => rele.split(' ').map(r => [r, bun]))); // niciunul nu există ca sufix adevărat (lista IANA)
const TEMPORARE = new Set('mailinator.com guerrillamail.com guerrillamail.info guerrillamail.net guerrillamail.org guerrillamailblock.com sharklasers.com grr.la spam4.me 10minutemail.com minuteinbox.com temp-mail.org temp-mail.io tempmail.com tempmailo.com tempmail.plus mytemp.email tempr.email discard.email yopmail.com trashmail.com getnada.com dispostable.com maildrop.cc mailcatch.com mailsac.com mail.tm dropmail.me throwawaymail.com mohmal.com fakeinbox.com emailondeck.com moakt.com mailnesia.com 1secmail.com inboxkitten.com crazymailing.com mintemail.com'.split(' ')); // cele mai cunoscute din lista disposable-email-domains; nu și cele care doar ascund o adresă adevărată (duck.com, Hide My Email)
const REZERVATE = /(?:^|\.)(?:example\.(?:com|org|net)|example|test|invalid|localhost|local|lan|onion)$/, CHIRILICE = /[а-яёіїјѕ]/gi, SUFIX_CHIRILIC = /\.(?:рф|рус|укр|бел|мкд|срб|бг|ею|қаз|мон|онлайн|сайт|орг|москва|дети)$/, ASEMENEA = Object.fromEntries([...'аеорсухкмтвніјѕ'].map((c, i) => [c, 'aeopcyxkmtbhijs'[i]]));
const latin = s => s.replace(CHIRILICE, c => ASEMENEA[c] || ASEMENEA[c.toLowerCase()]?.toUpperCase() || c);
const pasi = (a, b) => { const m = [...Array(a.length + 1)].map((_, i) => [i]); for (let j = 1; j <= b.length; j++) m[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) m[i][j] = Math.min(m[i][j], m[i - 2][j - 2] + 1); } return m[a.length][b.length]; }; // câte greșeli de tastă sunt între două cuvinte
function apropiat(d) { // ce domeniu cred că a vrut să scrie; '' dacă nu bănuim nimic
  if (CUNOSCUTE.has(d) || TEMPORARE.has(d)) return ''; if (/^gmail\./.test(d)) return 'gmail.com'; if (GRESIT.has(d)) return GRESIT.get(d); // Gmail există doar la .com
  const p = d.lastIndexOf('.'), s = SUFIX.get(d.slice(p + 1)); if (p > 0 && s) { const bun = d.slice(0, p + 1) + s; return apropiat(bun) || bun; }
  if (p < 0) return [...CUNOSCUTE].find(c => c.replace('.', '') === d) || [...TINTE, 'mail.ru', 'ukr.net'].find(c => c.split('.')[0] === d) || '';
  return TINTE.find(c => { const k = pasi(d, c); return k === 1 || (k === 2 && c.length > 9 && c.split('.')[1] === d.slice(p + 1)); }) || '';
}
const LOCAL = /^[\p{L}\p{N}_](?:[\p{L}\p{N}\p{M}_%&'*+/=?^{|}~!#$-]|\.(?!\.))*$/u, DOMENIU = /^(?:[\p{L}\p{N}](?:[\p{L}\p{N}\p{M}-]{0,61}[\p{L}\p{N}\p{M}])?\.)+(?:\p{L}[\p{L}\p{M}]+|xn--[a-z\d-]+)$/u;
function email(t) {
  const v = t.replace(/^.*<([^<>\s]+@[^<>\s]+)>.*$/, '$1').replace(/\s*@\s*/, '@').replace(/[.,;:]+$/, ''), a = v.lastIndexOf('@'); let nume = v.slice(0, a), dom = v.slice(a + 1).toLowerCase().replace(/,/g, '.');
  if (!SUFIX_CHIRILIC.test(dom)) { const n = latin(nume), d = latin(dom); if (/^[\x21-\x7e]+$/.test(n + d)) { nume = n; dom = d; } } // „gmail.соm” scris cu litere rusești care arată la fel
  const s = apropiat(dom), adresa = `${nume}@${dom}`, da = cheie => ({ ok: !cheie, fel: 'email', valoare: adresa, cheie, sugestie: s && LOCAL.test(nume) ? `${nume}@${s}` : '' });
  if (nume.length > 64 || adresa.length > 254 || !LOCAL.test(nume) || nume.endsWith('.') || !DOMENIU.test(dom) || REZERVATE.test(dom) || /^(test|asdf?|qwe(?:rty)?|abc|xxx|aaa+)@\1\./i.test(adresa)) return da('gContact');
  return da(TEMPORARE.has(dom) || TEMPORARE.has(dom.split('.').slice(-2).join('.')) ? 'gTemporar' : '');
}

/* { ok, fel, valoare, cheie } plus „sugestie”: adresa pe care cred că a vrut s-o scrie. Poate veni și lângă ok, pentru că gmial.com e totuși o adresă posibilă. */
export function verificaContact(text) {
  const t = curata(String(text ?? '').slice(0, 1000).normalize('NFKC'), LIMITE.contact).replace(/^(?:e-?mail|mailto|telefon|tel|mobil|mob|nr|numar|număr|phone|viber|whats\s?app|telegram|sms|телефон|тел|моб|номер|почта|вайбер)(?:[\s.:]+)(?=[+(\d\p{L}])/iu, '');
  const nimic = cheie => ({ ok: false, fel: '', valoare: t, cheie, sugestie: '' }); if (!t) return nimic('gGol');
  if (t.includes('@')) {
    const e = t.match(/[^\s,;|<>()]+@[^\s,;|<>()]+/)?.[0], rest = e && t.replace(e, ' ').replace(/^[\s,;|/<>]+|[\s,;|/<>]+$/g, ''); // le-a lăsat pe amândouă: cu atât mai bine
    if (rest && /^[+\d\s()./-]{6,}$/.test(rest)) { const m = email(e), n = telefon(rest); if (m.ok && n.ok) return { ...m, valoare: `${m.valoare}, ${n.valoare}`, sugestie: m.sugestie && `${m.sugestie}, ${n.valoare}` }; }
    return email(t);
  }
  return /^[+(\s]*\d[\d\s()./\u2010-\u2015\u2212-]*$/.test(t) ? { ...telefon(t), sugestie: '' } : nimic('gContact');
}

/* Există domeniul și primește e-mail? Întreabă DNS-ul prin HTTPS și trimite DOAR domeniul, niciodată adresa. true, false sau null când nu putem afla. */
const raspunsuri = new Map(), LIMITA_DNS = 2500;
async function intreaba(nume, tip, pana) {
  for (const baza of ['https://cloudflare-dns.com/dns-query', 'https://dns.google/resolve']) { const ramas = pana - performance.now(); if (ramas < 50) break; const stop = new AbortController(), ceas = setTimeout(() => stop.abort(), baza.includes('cloudflare') ? ramas * .55 : ramas);
    try { const r = await fetch(`${baza}?name=${encodeURIComponent(nume)}&type=${tip}`, { headers: { accept: 'application/dns-json' }, signal: stop.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }); if (r.ok) return await r.json(); } catch { /* îl încercăm pe celălalt */ } finally { clearTimeout(ceas); } }
  return null;
}
async function cauta(dom) {
  let nume; try { nume = new URL('http://' + dom).hostname; } catch { return false; } const pana = performance.now() + LIMITA_DNS;
  for (const [tip, cod] of [['MX', 15], ['A', 1], ['AAAA', 28]]) {
    const r = await intreaba(nume, tip, pana); if (!r || (r.Status !== 0 && r.Status !== 3)) return null; if (r.Status === 3) return false;
    const ale = (r.Answer || []).filter(x => x.type === cod); if (ale.length) return tip !== 'MX' || ale.some(x => !/^\d+\s+\.?$/.test(x.data.trim())); // „0 .” înseamnă „nu primesc e-mail”
  }
  return false;
}
export function domeniuExista(adresa) {
  const dom = String(adresa).match(/@([^\s,;|<>()@]+)/)?.[1]?.toLowerCase(); if (!dom || REZERVATE.test(dom)) return Promise.resolve(false); if (CUNOSCUTE.has(dom)) return Promise.resolve(true);
  if (!raspunsuri.has(dom)) { const p = cauta(dom).catch(() => null); raspunsuri.set(dom, p); p.then(r => { if (r === null) raspunsuri.delete(dom); }); } return raspunsuri.get(dom);
}
