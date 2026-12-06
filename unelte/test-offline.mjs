/* Verifică varianta „aplicație instalabilă” (PWA) pentru tablete:
 * servește jocul local pe http, îl deschide o dată (service worker-ul salvează tot),
 * apoi OPREȘTE serverul și verifică faptul că jocul pornește și redă narațiunea fără rețea.
 *   node unelte/test-offline.mjs
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const radacina = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'joc');
const TIPURI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.mp3': 'audio/mpeg', '.png': 'image/png', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };

const server = http.createServer((cerere, raspuns) => {
  let cale = decodeURIComponent(cerere.url.split('?')[0]);
  if (cale.endsWith('/')) cale += 'index.html';
  const fisier = path.join(radacina, cale);
  if (!fisier.startsWith(radacina) || !fs.existsSync(fisier)) {
    raspuns.writeHead(404);
    raspuns.end();
    return;
  }
  raspuns.writeHead(200, { 'Content-Type': TIPURI[path.extname(fisier)] || 'application/octet-stream' });
  fs.createReadStream(fisier).pipe(raspuns);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const url = 'http://127.0.0.1:' + port + '/index.html';

const browsere = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'];
const browser = await puppeteer.launch({ executablePath: browsere.find((b) => fs.existsSync(b)), headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: 1600, height: 900 });

await page.goto(url);
const nrSalvate = await page.evaluate(async () => {
  await navigator.serviceWorker.ready;
  for (let i = 0; i < 100; i++) {
    const chei = await caches.keys();
    if (chei.length) {
      const c = await caches.open(chei[0]);
      const k = await c.keys();
      if (k.length > 90) return k.length;
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  return 0;
});
console.log('Fișiere salvate pe dispozitiv de service worker: ' + nrSalvate);

// oprim serverul: de aici nu mai există nicio rețea de unde să vină fișierele
await new Promise((r) => {
  server.closeAllConnections();
  server.close(r);
});

const erori = [];
page.on('pageerror', (e) => erori.push(e.message));
await page.reload();
await page.waitForSelector('#ecran .btn-verde', { timeout: 8000 }).catch(() => erori.push('ecranul de început nu a apărut'));
const rezultat = await page.evaluate(async () => {
  const areJoc = !!(window.J && document.querySelector('#ecran .btn-verde'));
  const audio = await new Promise((r) => {
    const a = new Audio('audio/voce/p1.mp3');
    a.oncanplaythrough = () => r(a.duration);
    a.onerror = () => r(0);
    setTimeout(() => r(-1), 5000);
  });
  return { areJoc, audio };
});
await browser.close();

console.log('Fără rețea: ecranul de început ' + (rezultat.areJoc ? 'se încarcă' : 'NU se încarcă') + '; narațiunea p1.mp3 ' + (rezultat.audio > 0 ? 'se redă (' + rezultat.audio.toFixed(1) + ' s)' : 'NU se redă'));
const ok = nrSalvate > 90 && rezultat.areJoc && rezultat.audio > 0 && !erori.length;
console.log(ok ? 'REZULTAT: aplicația instalată funcționează fără internet.' : 'REZULTAT: EȘEC ' + erori.join('; '));
process.exit(ok ? 0 : 1);
