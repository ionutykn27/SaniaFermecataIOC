/* Verifică, în timp real, elementele de interfață care nu țin de parcursul principal:
 *   - butonul de repetare (difuzorul) repetă instrucțiunea curentă
 *   - prima greșeală: încurajare, apoi instrucțiunea se repetă singură
 *   - meniul pentru adulți se deschide doar la apăsare lungă și poate reporni jocul
 *   - pe un ecran de alt format (tabletă 4:3, telefon) scena rămâne întreagă pe ecran
 *   node unelte/test-interfata.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const radacina = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const browsere = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'];
const browser = await puppeteer.launch({ executablePath: browsere.find((b) => fs.existsSync(b)), headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: 1600, height: 900 });
const erori = [];
page.on('pageerror', (e) => erori.push('pageerror: ' + e.message));
page.on('console', (m) => m.type() === 'error' && erori.push('error: ' + m.text()));

const baza = pathToFileURL(path.join(radacina, 'joc', 'index.html')).href;
const rezultate = [];
const verifica = (nume, ok, detalii) => {
  rezultate.push(ok);
  console.log((ok ? 'ok    ' : 'EȘEC  ') + nume + (detalii ? ' — ' + detalii : ''));
};
const asteapta = (ms) => new Promise((r) => setTimeout(r, ms));
const tace = async (maxMs) => {
  // așteaptă până când naratorul termină de vorbit
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    if (!(await page.evaluate(() => window.J.audio.vorbeste() || window.J.blocat))) return true;
    await asteapta(100);
  }
  return false;
};
const subtitrare = () => page.evaluate(() => (document.querySelector('#subtitrare').classList.contains('ascuns') ? '' : document.querySelector('#subtitrare').textContent));
const centru = (sel) =>
  page.evaluate((s) => {
    const r = document.querySelector(s).getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, sel);

/* ---------- butonul de repetare + prima greșeală ---------- */
await page.goto(baza + '?de-la=livrare2');
await page.waitForSelector('#ecran button[data-corect="1"]', { timeout: 30000 });
verifica('instrucțiunea se termină de spus', await tace(20000));
verifica('fără replică în curs, subtitrarea dispare', (await subtitrare()) === '');
let c = await centru('#btn-repeta');
await page.mouse.click(c.x, c.y);
await asteapta(400);
const repetat = await subtitrare();
verifica('butonul cu difuzorul repetă instrucțiunea', /aceeași culoare ca acoperișul/.test(repetat), repetat);
await tace(20000);

c = await centru('#ecran button[data-corect="0"]');
await page.mouse.click(c.x, c.y);
await asteapta(1200);
const incurajare = await subtitrare();
verifica('prima greșeală: încurajare, fără penalizare', /Mai încearcă/.test(incurajare), incurajare);
await asteapta(4500);
const dinNou = await subtitrare();
verifica('după încurajare, instrucțiunea se repetă singură', /aceeași culoare ca acoperișul/.test(dinNou), dinNou);
verifica('globurile câștigate nu se pierd la greșeală', (await page.evaluate(() => window.J.stare.globuri)) === 1);

/* ---------- tasta N sare peste replica curentă (pentru prezentare) ---------- */
await page.keyboard.press('n');
await asteapta(300);
verifica('tasta N oprește replica curentă', !(await page.evaluate(() => window.J.audio.vorbeste())));

/* ---------- meniul pentru adulți ---------- */
c = await centru('#btn-adult');
await page.mouse.click(c.x, c.y);
await asteapta(300);
verifica('o apăsare scurtă NU deschide meniul pentru adulți', await page.evaluate(() => document.querySelector('#meniu-adult').classList.contains('ascuns')));
await page.mouse.move(c.x, c.y);
await page.mouse.down();
await asteapta(2300);
await page.mouse.up();
verifica('apăsarea lungă (2 s) deschide meniul pentru adulți', await page.evaluate(() => !document.querySelector('#meniu-adult').classList.contains('ascuns')));
c = await centru('#ecran button[data-corect="1"]');
await page.mouse.click(c.x, c.y);
await asteapta(300);
verifica('cu meniul deschis, jocul nu reacționează la apăsări', (await page.evaluate(() => !!document.querySelector('#ecran button[data-corect="1"]'))));
await page.click('#meniu-adult [data-act="restart"]');
await page.waitForSelector('#ecran .btn-verde', { timeout: 8000 });
verifica('„Ia jocul de la capăt” duce la ecranul de început', (await page.evaluate(() => window.J.pasCurent)) === 'start');
verifica('la repornire, bradul este din nou gol', (await page.evaluate(() => window.J.stare.globuri)) === 0);

/* ---------- alte formate de ecran ---------- */
for (const [nume, w, h] of [['tabletă 4:3 (1024x768)', 1024, 768], ['tabletă 16:10 (1280x800)', 1280, 800], ['tablă 4K (3840x2160)', 3840, 2160], ['telefon vertical (412x915)', 412, 915]]) {
  await page.setViewport({ width: w, height: h });
  await asteapta(250);
  const r = await page.evaluate(() => {
    const s = document.querySelector('#scena').getBoundingClientRect();
    return { l: s.left, t: s.top, r: s.right, b: s.bottom, raport: s.width / s.height };
  });
  const incape = r.l >= -0.5 && r.t >= -0.5 && r.r <= w + 0.5 && r.b <= h + 0.5 && Math.abs(r.raport - 16 / 9) < 0.01;
  const umple = Math.abs(r.r - r.l - w) < 1 || Math.abs(r.b - r.t - h) < 1;
  verifica('scena încape întreagă și umple ecranul: ' + nume, incape && umple, Math.round(r.r - r.l) + 'x' + Math.round(r.b - r.t));
}

await browser.close();
if (erori.length) console.log('ERORI:\n  ' + erori.join('\n  '));
const ok = rezultate.every(Boolean) && !erori.length;
console.log(ok ? 'REZULTAT: toate verificările au trecut.' : 'REZULTAT: unele verificări au eșuat.');
process.exit(ok ? 0 : 1);
