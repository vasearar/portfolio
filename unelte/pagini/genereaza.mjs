/* Face cele trei pagini ale site-ului, câte una pe limbă (index.html, ru/, en/), din sablon.html, texte.js și date.json. Tot de aici ies pagini.js, robots.txt și sitemap.xml.
     node unelte/pagini/genereaza.mjs
     --adresa=https://…  încearcă o adresă publică fără s-o scrie în date.json
   „adresa” din date.json e adresa la care se vede site-ul. Cât e goală, din pagini lipsește tot ce cere o adresă întreagă, iar unealta spune ce anume. Nu se inventează niciuna.
   „sectiuni” sunt titlurile din tab la #clienti, #atelier, #joaca și #contact. Google și aplicațiile de chat nu văd ce e după #, deci au nevoie doar de titlul și descrierea paginii.
   Nu are nevoie de nimic instalat. Bannerele le face banner.mjs. */
import { createHash } from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const AICI = path.dirname(fileURLToPath(import.meta.url)), SITE = path.resolve(AICI, '../..'), D = JSON.parse(fs.readFileSync(path.join(AICI, 'date.json'), 'utf8'));
const LIMBI = ['ro', 'ru', 'en'], SECTIUNI = ['clienti', 'atelier', 'joaca', 'contact'], LOCALA = { ro: 'ro_RO', ru: 'ru_RU', en: 'en_US' }, ALEGE = { ro: 'Limba', ru: 'Язык', en: 'Language' };
const POZA = { ro: 'În dreapta, o jucărie argintie cu ecran, ca cele din anii ’90.', ru: 'Справа серебристая игрушка с экраном, как в 90-х.', en: 'On the right, a silver toy with a screen, like the ones from the 90s.' }; // ce se vede în banner, pentru cine nu-l vede
const folder = l => l === 'ro' ? '' : l + '/', esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), citeste = f => fs.readFileSync(path.join(SITE, f), 'utf8'), rau = [], atent = [];

/* Datele */
let adresa = process.argv.find(a => a.startsWith('--adresa='))?.slice(9) ?? D.adresa; if (adresa) { try { const u = new URL(adresa); if (!/^https?:$/.test(u.protocol) || u.search || u.hash) throw 0; adresa = u.href.replace(/\/*$/, '/'); } catch { rau.push(`adresa „${adresa}” nu e o adresă întreagă, de felul https://exemplu.md/`); } }
for (const l of LIMBI) { const x = D[l], T = { titlu: x.titlu, descriere: x.descriere, ...Object.fromEntries(SECTIUNI.map(s => ['sectiuni/' + s, x.sectiuni[s]])), 'banner/mare': x.banner.mare, 'banner/mic': x.banner.mic, 'banner/ecran': x.banner.ecran };
  for (const [k, v] of Object.entries(T)) { if (!v) { rau.push(`${l}: lipsește „${k}”`); continue; } for (const c of v.match(/[\p{L}\p{M}]+/gu)) if (/\p{Script=Cyrillic}/u.test(c) && /\p{Script=Latin}/u.test(c)) atent.push(`${l}/${k}: „${c}” amestecă litere latine cu litere rusești`); }
  if (x.titlu?.length > 60) atent.push(`${l}: titlul are ${x.titlu.length} de semne, Google taie pe la 60`); if (x.descriere?.length > 160) atent.push(`${l}: descrierea are ${x.descriere.length} de semne, Google taie pe la 160`); }

/* Textele paginii vin din texte.js, aceleași pe care le pune și scriptul. */
const { TEXTE } = await import('data:text/javascript;base64,' + Buffer.from(citeste('texte.js')).toString('base64')), sablon = citeste('unelte/pagini/sablon.html'), text = (l, k) => TEXTE[l][k] === undefined ? (rau.push(`sablon.html cere textul „${k}”, dar texte.js nu-l are în ${l}`), '') : esc(TEXTE[l][k]);
for (const [, k] of sablon.matchAll(/ data-[th]="(\w+)"[^<>]*>(?=[^<])/g)) rau.push(`sablon.html are text scris de mână la „${k}”; lasă-l gol, vine din texte.js`);

/* Ce cere o adresă întreagă: canonical, celelalte limbi, bannerul, datele structurate. Datele structurate spun doar ce știm sigur; fără adresă poștală, preț sau recenzii. */
const meta = (k, v, fel = 'property') => `<meta ${fel}="${k}" content="${esc(v)}">`, limbile = [...LIMBI.map(x => [x, x]), ['x-default', 'ro']];
function banner(l) { const f = path.join(SITE, 'banner', l + '.jpg'); if (!fs.existsSync(f)) { atent.push(`lipsește banner/${l}.jpg; fă-l cu banner.mjs, apoi pornește din nou unealta asta`); return ''; } const b = fs.readFileSync(f); if (b.length > 120 * 1024) atent.push(`banner/${l}.jpg are ${Math.round(b.length / 1024)} KB`); return `${adresa}banner/${l}.jpg?v=${createHash('sha1').update(b).digest('hex').slice(0, 8)}`; } // ?v: aplicațiile țin minte poza după adresă
function legaturi(l) {
  const { titlu, descriere, banner: B } = D[l], url = adresa + folder(l), poza = banner(l), r = [];
  if (adresa) r.push(`<link rel="canonical" href="${url}">`, ...limbile.map(([h, x]) => `<link rel="alternate" hreflang="${h}" href="${adresa}${folder(x)}">`));
  r.push(meta('og:type', 'website'), meta('og:site_name', 'Prodius'), meta('og:title', titlu), meta('og:description', descriere)); if (adresa) r.push(meta('og:url', url)); r.push(meta('og:locale', LOCALA[l]), ...LIMBI.filter(x => x !== l).map(x => meta('og:locale:alternate', LOCALA[x])));
  if (adresa && poza) r.push(meta('og:image', poza), meta('og:image:type', 'image/jpeg'), meta('og:image:width', '1200'), meta('og:image:height', '630'), meta('og:image:alt', `${B.mare} ${B.mic} ${POZA[l]}`));
  r.push(meta('twitter:card', 'summary_large_image', 'name')); // titlul, descrierea și poza le ia din og:
  if (adresa) r.push(`<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': adresa + '#studio', name: 'Prodius', url: adresa, logo: adresa + 'apple-touch-icon.png', description: descriere },
    { '@type': 'WebSite', '@id': adresa + '#site', name: 'Prodius', alternateName: 'Prodius Web Studio', url: adresa, inLanguage: LIMBI, publisher: { '@id': adresa + '#studio' } },
    { '@type': 'WebPage', '@id': url, url, name: titlu, description: descriere, inLanguage: l, isPartOf: { '@id': adresa + '#site' }, about: { '@id': adresa + '#studio' } }] }).replace(/</g, '\\u003c')}</script>`);
  return r.join('\n') + '\n';
}
function pagina(l) {
  const pune = { limba: l, folder: folder(l), baza: l === 'ro' ? './' : '../', titlu: esc(D[l].titlu ?? ''), descriere: esc(D[l].descriere ?? ''), legaturi: rau.length ? '' : legaturi(l), alegeLimba: ALEGE[l] };
  return sablon.replace('<!doctype html>\n', m => m + '<!-- Făcut de unelte/pagini/ din sablon.html. Se schimbă acolo, nu aici. -->\n').replace(/\{\{(\w+)\}\}/g, (_, k) => pune[k] ?? (rau.push(`sablon.html cere „${k}”, pe care unealta nu-l știe`), ''))
    .replace(/(<(\w+)[^<>]* data-[th]="(\w+)"[^<>]*>)(<\/\2>)/g, (_, a, _t, k, z) => a + text(l, k) + z).replace(/(data-eticheta="(\w+)" aria-label)(?!=)/g, (_, a, k) => `${a}="${text(l, k)}"`);
}

const pagini = LIMBI.map(l => [folder(l) + 'index.html', pagina(l)]); if (rau.length) { console.error('Nu am scris nimic:\n' + [...new Set(rau)].map(x => '  - ' + x).join('\n')); process.exit(1); }
const scrie = (f, s) => { fs.mkdirSync(path.dirname(path.join(SITE, f)), { recursive: true }); fs.writeFileSync(path.join(SITE, f), s); console.log('scris  ' + f); }; for (const x of pagini) scrie(...x);
scrie('pagini.js', `/* Făcut de unelte/pagini/ din date.json. Se schimbă acolo, nu aici. ADRESA = adresa publică a site-ului, goală cât nu există. */\nexport const ADRESA = ${JSON.stringify(adresa)};\nexport const PAGINI = {\n${LIMBI.map(l => { const { titlu, descriere, sectiuni } = D[l]; return `  ${l}: ${JSON.stringify({ titlu, descriere, sectiuni })},`; }).join('\n')}\n};\n`);
scrie('robots.txt', `User-agent: *\nAllow: /\n${adresa && `\nSitemap: ${adresa}sitemap.xml\n`}`);
if (adresa) scrie('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${LIMBI.map(l => `  <url><loc>${adresa}${folder(l)}</loc>${limbile.map(([h, x]) => `<xhtml:link rel="alternate" hreflang="${h}" href="${adresa}${folder(x)}"/>`).join('')}</url>`).join('\n')}\n</urlset>\n`); else fs.rmSync(path.join(SITE, 'sitemap.xml'), { force: true });
for (const x of new Set(atent)) console.log('ATENȚIE  ' + x);
console.log(adresa ? `\nAdresa publică: ${adresa}` : '\nLIPSEȘTE ADRESA PUBLICĂ („adresa” din date.json). Până o pui, paginile nu au: canonical, hreflang, og:url, og:image (deci linkul trimis nu arată bannerul), datele structurate și sitemap.xml.');
