/* Face bannerele, câte unul pe limbă: banner/ro.jpg, banner/ru.jpg, banner/en.jpg, din banner.html și date.json. După ele se pornește din nou genereaza.mjs, ca paginile să afle că s-au schimbat.
     node unelte/pagini/banner.mjs
   Îi trebuie playwright-core și sharp (NODE_PATH spune unde sunt, dacă nu sunt instalate aici) și un Chromium (CHROMIUM = programul lui). Pagina se desenează la mărime dublă și se micșorează, ca literele și punctele să fie curate. */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const cere = createRequire(import.meta.url), { chromium } = cere('playwright-core'), sharp = cere('sharp'), SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), FEL = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2' };
const s = http.createServer((q, r) => { const f = path.join(SITE, decodeURIComponent(new URL(q.url, 'http://x').pathname)); fs.readFile(f, (e, b) => { r.writeHead(e || !f.startsWith(SITE) ? 404 : 200, { 'Content-Type': FEL[f.split('.').pop()] || 'application/octet-stream' }); r.end(e ? '' : b); }); }); await new Promise(da => s.listen(0, '127.0.0.1', da));
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined }), g = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 }); fs.mkdirSync(path.join(SITE, 'banner'), { recursive: true });
g.on('pageerror', e => { throw e; });
for (const l of ['ro', 'ru', 'en']) {
  await g.goto(`http://127.0.0.1:${s.address().port}/unelte/pagini/banner.html?l=${l}`); await g.waitForSelector('body[data-gata]'); const litere = await g.evaluate(() => document.body.dataset.litere), poza = await g.screenshot(), f = path.join(SITE, 'banner', l + '.jpg');
  await sharp(poza).resize(1200, 630, { kernel: 'lanczos3' }).jpeg({ quality: 84, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(f); console.log(`banner/${l}.jpg  ${(fs.statSync(f).size / 1024).toFixed(0)} KB, literele ${litere} px`);
}
await b.close(); s.close();
