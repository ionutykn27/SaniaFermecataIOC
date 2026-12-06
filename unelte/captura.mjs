/* Capturi de ecran în timp real (cu narațiunea rulând), pentru verificarea vizuală.
 *   node unelte/captura.mjs <dir> <de-la> <ms,ms,ms...> [param suplimentari, ex. pas=3] [--mare]
 *   ex.: node unelte/captura.mjs capturi poveste 3000,9000,16000
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const radacina = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [dir, deLa, momente, extra] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const mare = process.argv.includes('--mare');
const browsere = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
];
const executablePath = browsere.find((b) => fs.existsSync(b));
fs.mkdirSync(dir, { recursive: true });

const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: 1600, height: 900, deviceScaleFactor: mare ? 1 : 0.6 });
page.on('pageerror', (e) => console.log('pageerror: ' + e.message));
page.on('console', (m) => {
  if (m.type() === 'error') console.log('error: ' + m.text());
});
const url = pathToFileURL(path.join(radacina, 'joc', 'index.html')).href + '?de-la=' + deLa + (extra ? '&' + extra : '');
await page.goto(url);
const t0 = Date.now();
for (const m of momente.split(',').map(Number)) {
  const ramas = m - (Date.now() - t0);
  if (ramas > 0) await new Promise((r) => setTimeout(r, ramas));
  await page.screenshot({ path: path.join(dir, deLa + '-' + String(m).padStart(6, '0') + '.png') });
}
await browser.close();
