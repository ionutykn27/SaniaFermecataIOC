/* Test automat: parcurge tot jocul într-un browser real (Chrome sau Edge instalat),
 * apasă exact ca un copil (click pe elemente) și verifică să nu apară erori.
 *
 *   node unelte/test-joc.mjs                 parcurge jocul alegând corect
 *   node unelte/test-joc.mjs --gresit        greșește de 3 ori la fiecare alegere (ajutorul progresiv)
 *   node unelte/test-joc.mjs --capturi DIR   salvează o captură înaintea fiecărei apăsări
 *   node unelte/test-joc.mjs --touch         folosește atingeri (touchscreen) în loc de mouse
 *   node unelte/test-joc.mjs --real          în timp real, cu narațiunea ascultată până la capăt (măsoară durata jocului)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const radacina = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const gresit = args.includes('--gresit');
const touch = args.includes('--touch');
const real = args.includes('--real');
const iCapturi = args.indexOf('--capturi');
const dirCapturi = iCapturi >= 0 ? args[iCapturi + 1] : null;
const scara = args.includes('--mare') ? 1 : 0.6;

const browsere = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe'
];
const executablePath = browsere.find((b) => fs.existsSync(b));
if (!executablePath) throw new Error('Nu am găsit Chrome sau Edge.');
if (dirCapturi) fs.mkdirSync(dirCapturi, { recursive: true });

const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: 1600, height: 900, deviceScaleFactor: scara, hasTouch: touch });

const erori = [];
page.on('pageerror', (e) => erori.push('pageerror: ' + e.message));
page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') erori.push(m.type() + ': ' + m.text());
});
page.on('requestfailed', (r) => erori.push('cerere eșuată: ' + r.url()));

const iDeLa = args.indexOf('--de-la');
const deLa = iDeLa >= 0 ? args[iDeLa + 1] : '';
const url = pathToFileURL(path.join(radacina, 'joc', 'index.html')).href + '?' + (real ? 'real=1' : 'rapid=1') + (deLa ? '&de-la=' + deLa : '');
await page.goto(url);

/* Alege ținta următoarei apăsări, la fel cum ar face-o un copil care urmează instrucțiunile. */
const alegeTinta = (vreaGresit) => {
  const J = window.J;
  if (J.blocat) return null;
  const vizibil = (el) => {
    if (!el || el.classList.contains('ascuns') || el.classList.contains('scos')) return false;
    const st = getComputedStyle(el);
    return st.pointerEvents !== 'none' && st.display !== 'none' && el.getBoundingClientRect().width > 0;
  };
  const toate = (sel) => Array.from(document.querySelectorAll(sel)).filter(vizibil);
  let t = null;
  let tip = '';
  if (vreaGresit) {
    t = toate('#ecran button[data-corect="0"]')[0];
    tip = 'gresit';
    if (!t) {
      t = toate('[data-rol="morcov"]')[0];
      tip = 'morcov';
    }
  }
  if (!t) {
    t = toate('#ecran button[data-corect="1"]')[0];
    tip = 'corect';
  }
  if (!t) {
    t = toate('#ecran button.straluceste, #btn-repeta.straluceste')[0];
    tip = 'straluceste';
  }
  if (!t) {
    const ou = toate('[data-rol="ou"]')[0];
    const miere = toate('[data-rol="miere"]')[0];
    if (ou && miere) {
      const pline = document.querySelectorAll('.loc-reteta.plin').length;
      t = pline < 2 ? ou : miere;
      tip = pline < 2 ? 'ou' : 'miere';
    }
  }
  if (!t) {
    const b = toate('[data-rol="bomboane"]');
    if (b.length) {
      t = b[Math.floor(Math.random() * b.length)];
      tip = 'bomboane';
    }
  }
  if (!t) return null;
  const r = t.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, tip, pas: J.pasCurent, glob: J.stare.globuri };
};

const traseu = [];
let nrApasari = 0;
let greseliLaAlegere = 0;
let ultimaCheie = '';
let trecutDeFinal = false;
const limita = Date.now() + (real ? 25 * 60000 : 180000);
const t0 = Date.now();
const timpi = [];

while (Date.now() < limita) {
  const pas = await page.evaluate(() => window.J.pasCurent);
  if (traseu[traseu.length - 1] !== pas) {
    traseu.push(pas);
    timpi.push([pas, Date.now() - t0]);
    if (real) console.log('  ' + Math.round((Date.now() - t0) / 1000) + ' s: ' + pas);
  }
  if (pas === 'final') trecutDeFinal = true;
  if (trecutDeFinal && pas === 'start') break;

  // în modul „greșit”, greșim de 3 ori la fiecare alegere nouă, apoi alegem corect
  const cheie = await page.evaluate(() => {
    const c = document.querySelector('#ecran button[data-corect="1"]');
    return window.J.pasCurent + '|' + (c ? c.style.left + c.innerHTML.length : document.querySelectorAll('.loc-reteta.plin').length + 'r');
  });
  if (cheie !== ultimaCheie) {
    ultimaCheie = cheie;
    greseliLaAlegere = 0;
  }
  const vreaGresit = gresit && greseliLaAlegere < 3;
  const tinta = await page.evaluate(alegeTinta, vreaGresit);
  if (!tinta) {
    await new Promise((r) => setTimeout(r, 40));
    continue;
  }
  if (real) {
    // un copil ascultă instrucțiunea până la capăt și se gândește puțin înainte să apese
    const vorbeste = await page.evaluate(() => window.J.audio.vorbeste() || window.J.blocat);
    if (vorbeste) {
      await new Promise((r) => setTimeout(r, 150));
      continue;
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  if (tinta.tip === 'gresit' || tinta.tip === 'morcov') greseliLaAlegere++;
  if (dirCapturi) {
    await new Promise((r) => setTimeout(r, 350));
    await page.screenshot({ path: path.join(dirCapturi, String(nrApasari).padStart(3, '0') + '-' + tinta.pas + '-' + tinta.tip + '.png') });
  }
  if (touch) await page.touchscreen.tap(tinta.x, tinta.y);
  else await page.mouse.click(tinta.x, tinta.y);
  nrApasari++;
  await new Promise((r) => setTimeout(r, 60));
}

const eroareJoc = await page.evaluate(() => window.__eroareJoc || null);
if (eroareJoc) erori.push('eroare în joc: ' + eroareJoc);
await browser.close();

console.log('Traseu: ' + traseu.join(' > '));
if (real) {
  const mmss = (ms) => Math.floor(ms / 60000) + ':' + String(Math.round((ms % 60000) / 1000)).padStart(2, '0');
  console.log('Momentul în care începe fiecare ecran: ' + timpi.map((t) => t[0] + ' ' + mmss(t[1])).join(', '));
  console.log('Durata totală: ' + mmss(Date.now() - t0));
}
console.log('Apăsări: ' + nrApasari + (gresit ? ' (cu greșeli intenționate)' : '') + (touch ? ' (touch)' : ''));
const complet = trecutDeFinal && traseu[traseu.length - 1] === 'start';
console.log(complet ? 'REZULTAT: jocul a fost parcurs până la capăt.' : 'REZULTAT: jocul NU a ajuns la capăt.');
if (erori.length) {
  console.log('ERORI (' + erori.length + '):');
  erori.slice(0, 30).forEach((e) => console.log('  ' + e));
}
process.exit(complet && !erori.length ? 0 : 1);
