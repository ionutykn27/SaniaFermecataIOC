/* Generează iconița jocului din aceeași grafică folosită în joc (sania cu cadouri):
 *   joc/iconita/iconita.svg, iconita.png (512), iconita-192.png, iconita.ico (16–256)
 * Rulare: node unelte/genereaza-iconita.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const radacina = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const iesire = path.join(radacina, 'joc', 'iconita');
fs.mkdirSync(iesire, { recursive: true });

// încărcăm grafica jocului fără browser (nu are nevoie de DOM)
globalThis.window = { J: {} };
new Function(fs.readFileSync(path.join(radacina, 'joc', 'js', 'grafica.js'), 'utf8'))();
const G = globalThis.window.J.g;

const stele = [[70, 70, 5], [150, 40, 3], [250, 80, 4], [330, 44, 3], [60, 170, 3], [200, 150, 3], [450, 210, 4], [470, 60, 3]]
  .map((s) => `<circle cx="${s[0]}" cy="${s[1]}" r="${s[2]}" fill="#fff"/>`)
  .join('');

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">` +
  `<defs><linearGradient id="cer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1f55"/><stop offset="1" stop-color="#4a78cc"/></linearGradient>` +
  `<clipPath id="rama"><rect width="512" height="512" rx="112"/></clipPath></defs>` +
  `<g clip-path="url(#rama)">` +
  `<rect width="512" height="512" fill="url(#cer)"/>` +
  stele +
  `<circle cx="408" cy="112" r="74" fill="#fff4c2" opacity=".18"/><circle cx="408" cy="112" r="50" fill="#fff4c2"/>` +
  `<path d="M0 408 q130 -46 256 -18 q130 28 256 -30 V512 H0z" fill="#f1f7ff"/>` +
  `<g transform="translate(44,118) scale(1.32)">${G.sanieG(true)}</g>` +
  `</g>` +
  `<rect x="7" y="7" width="498" height="498" rx="106" fill="none" stroke="#ffd23f" stroke-width="14"/>` +
  `</svg>`;
fs.writeFileSync(path.join(iesire, 'iconita.svg'), svg, 'utf8');

const browsere = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
];
const browser = await puppeteer.launch({ executablePath: browsere.find((b) => fs.existsSync(b)), headless: true });
const page = await browser.newPage();

async function png(marime) {
  await page.setViewport({ width: marime, height: marime, deviceScaleFactor: 1 });
  await page.setContent(
    `<html><body style="margin:0;background:transparent">${svg.replace('width="512" height="512"', `width="${marime}" height="${marime}" style="display:block"`)}</body></html>`
  );
  return Buffer.from(await page.screenshot({ omitBackground: true, type: 'png' }));
}

const marimi = [16, 24, 32, 48, 64, 128, 256];
const imagini = [];
for (const m of marimi) imagini.push({ m, date: await png(m) });
fs.writeFileSync(path.join(iesire, 'iconita.png'), await png(512));
fs.writeFileSync(path.join(iesire, 'iconita-192.png'), await png(192));
await browser.close();

/* Fișierul .ico: antet + câte o intrare pentru fiecare mărime (imaginile sunt PNG). */
const antet = Buffer.alloc(6);
antet.writeUInt16LE(0, 0);
antet.writeUInt16LE(1, 2);
antet.writeUInt16LE(imagini.length, 4);
const intrari = [];
let offset = 6 + 16 * imagini.length;
for (const { m, date } of imagini) {
  const i = Buffer.alloc(16);
  i.writeUInt8(m >= 256 ? 0 : m, 0);
  i.writeUInt8(m >= 256 ? 0 : m, 1);
  i.writeUInt8(0, 2);
  i.writeUInt8(0, 3);
  i.writeUInt16LE(1, 4);
  i.writeUInt16LE(32, 6);
  i.writeUInt32LE(date.length, 8);
  i.writeUInt32LE(offset, 12);
  offset += date.length;
  intrari.push(i);
}
fs.writeFileSync(path.join(iesire, 'iconita.ico'), Buffer.concat([antet, ...intrari, ...imagini.map((x) => x.date)]));
console.log('Iconița a fost generată în ' + iesire);
