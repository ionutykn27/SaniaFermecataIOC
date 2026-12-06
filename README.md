# Sania fermecată

Joc interactiv de Crăciun pentru preșcolari (3–6 ani). Copilul îl ajută pe **spiridușul Fulg**,
ajutorul lui Moș Crăciun, să ducă darurile amestecate la copii cu sania fermecată, iar la final
pregătește **fursecuri și un pahar cu lapte** ca să îl aștepte pe Moș Crăciun.

Este combinația dintre ideile „Sania fermecată a lui Moș Crăciun” și „Bucătăria Mamei Crăciun”
(dosarul `Cerinta/`), cu modificările cerute: spiridușul în locul lui Moș Crăciun, magia care îi
îndeamnă pe copii să fie mai buni, cadouri cu forme și culori diferite, rețeta de fursecuri.

Jocul **nu are nevoie de internet**: tot ce folosește (grafică, voce, muzică) este în dosarul `joc/`.

---

## Cum se pornește

### Pe calculator sau pe o tablă inteligentă cu Windows

| Ce vrei | Ce faci |
|---|---|
| **Iconița pe Desktop** (recomandat pentru copii) | dublu-click pe `joc/Instaleaza iconita pe Desktop.bat`. Jocul se copiază pe calculator și pe Desktop apare iconița „Sania fermecata” (sania roșie cu daruri). Merge și dacă rulezi fișierul de pe un stick USB. |
| Doar să îl pornești, fără instalare | dublu-click pe `joc/Porneste jocul.bat` |
| Să îl deschizi în browser | dublu-click pe `joc/index.html` (Chrome sau Edge) |
| Să îl ștergi | `joc/Dezinstaleaza.bat` |

Scurtătura deschide jocul pe tot ecranul, fără barele browserului (Edge sau Chrome în „mod aplicație”).
Funcționează la fel cu mouse-ul și cu degetul pe ecran tactil.

**Ieșirea din joc (pentru adult):** `Alt + F4`, sau butonul rotund discret din colțul din dreapta-sus,
**ținut apăsat 2 secunde** — deschide meniul pentru adulți (ia jocul de la capăt, muzică, subtitrări,
ecran complet, închide). O atingere scurtă nu face nimic, ca să nu îl deschidă copiii din greșeală.
De la tastatură: `Esc` deschide același meniu, iar `N` sare peste replica curentă (util la prezentare).

### Pe o tabletă Android (sau o tablă inteligentă cu Android)

Android nu poate pune pe ecranul principal o iconiță pentru un simplu dosar cu fișiere, așa că există două căi:

1. **Aplicație instalată din browser (PWA)** — jocul este deja pregătit pentru asta (`manifest.webmanifest`, `sw.js`).
   Dosarul `joc/` se urcă o singură dată pe orice găzduire `https` (de exemplu GitHub Pages, gratuit). Pe tabletă
   deschizi adresa în Chrome **o singură dată, cu internet**, apeși „Instalează aplicația / Adaugă pe ecranul
   principal”, iar de atunci jocul are iconiță și **merge complet fără internet** (verificat de
   `unelte/test-offline.mjs`).
2. **Fișier `.apk`** — același cod împachetat cu Capacitor. Necesită Android SDK instalat pe calculatorul
   de dezvoltare (nu este instalat acum), deci nu este inclus.

---

## Desfășurarea jocului (≈ 10 minute)

Durată măsurată cu testul automat în timp real (un „copil” care ascultă fiecare replică până la capăt și se
gândește 1,5 secunde înainte de fiecare apăsare, fără greșeli): **9 min 39 s** — povestea 0:51, tutorialul 0:29,
cele patru livrări cu harta 3:53, bucătăria 3:05, finalul 1:16. Cu ezitări și greșeli, un copil real ajunge la
aproximativ 10–12 minute.

| Moment | Ce face copilul | Ce exersează |
|---|---|---|
| Ecranul de început | apasă butonul verde mare | — |
| Povestea (narată de Fulg) | ascultă; la final apasă butonul verde | atenția |
| Tutorialul | apasă pe sania care strălucește, apoi pe butonul cu difuzorul | „apăs pe ce strălucește” |
| 1. Căsuța din pădure | alege cadoul la care visează Ana (bula de gând) | asocierea imagine–obiect |
| 2. Satul de la munte | alege cadoul de aceeași culoare cu acoperișul | culorile |
| 3. Orașul cu luminițe | numără frățiorii și alege grupul cu tot atâtea cadouri | numărarea |
| 4. Iglul ursulețului | alege cadoul cu forma din scrisoare, apoi cu forma **și** culoarea | formele (și culorile) |
| 5. Acasă, în bucătărie | ingrediente (2 ouă, 3 linguri de miere) → aluat (tel, apoi sucitor) → forme (stea, brăduț, clopoțel) și cuptor → glazură ca la model + bomboane la liber → paharul cu lapte | numărarea prin acțiune, ordinea pașilor, forme, culori, creativitate |
| Finalul | pune steaua în brad, stinge veioza; vine Moș Crăciun, gustă fursecurile și îi dă diploma „Spiriduș de onoare” | — |

După fiecare livrare, praful magic al lui Fulg aduce un îndemn la bunătate (să împarți jucăriile, să îți
ajuți părinții, să te joci frumos, să ai grijă de prieteni), iar copilul primește un **glob** care zboară în
bradul din colț — bradul arată astfel și progresul. În bucătărie, progresul este arătat de **rețeta în desene**
din partea de sus, pe care fiecare pas terminat primește o steluță.

### Dacă nu reușește din prima

Greșeala nu este penalizată niciodată (nu se pierd globuri, nu există vieți sau cronometru):

1. prima greșeală — varianta aleasă se scutură cu un sunet amuzant, Fulg încurajează și repetă instrucțiunea;
2. a doua greșeală — varianta corectă sclipește și Fulg dă un indiciu („Uite, acoperișul este roșu…”);
3. a treia greșeală — rămân doar două variante, iar cea corectă este arătată cu mânuța.

Dacă nu se întâmplă nimic o vreme, Fulg repetă blând instrucțiunea (de cel mult două ori).

---

## Principiile de interacțiune urmărite

- **Doar apăsare** (click sau atingere): fără tragere, fără tastare, fără gesturi.
- **Instrucțiuni fără text**: totul este spus de narator și susținut de strălucire și de mânuța care arată.
  Subtitrările sunt doar pentru adulți și se pot opri din meniul pentru adulți.
- **Buton de repetare** (difuzorul), mereu în colțul din dreapta-jos.
- **Cel mult 3–4 elemente active** pe ecran; decorul nu reacționează la apăsare.
- **Ținte mari** (variantele au ~250 de unități din 900 pe înălțime) și așezate în **jumătatea de jos a
  ecranului**, ca să ajungă la ele și un copil mic la o tablă inteligentă.
- **Consecvență**: butonul verde înseamnă mereu „pornește / continuă”; ce strălucește este ce trebuie apăsat.
- **Fără limită de timp**; nici fursecurile nu se ard în cuptor.
- **Siguranță**: cuptorul îl deschide doar spiridușul („Copiii nu ating cuptorul fierbinte”).
- **Touchscreen**: evenimente „pointer” (același cod pentru mouse, deget, creion), atingerile multiple și
  apăsările din timpul animațiilor sunt ignorate, fără zoom, fără meniu la apăsare lungă, fără selectare de
  text, ecranul tabletei nu se stinge în timpul poveștii.

---

## Structura proiectului

```
joc/                         tot ce trebuie pentru a juca (acest dosar se copiază / se distribuie)
  index.html
  css/stil.css
  js/texte.js                toate replicile naratorului (id -> voce, text)
  js/motor.js                scena scalabilă, apăsări, animații, alegerea cu ajutor progresiv, meniul pentru adulți
  js/audio.js                narațiune (mp3), efecte și muzică sintetizate cu Web Audio
  js/grafica.js              personaje, cadouri, jucării, brad, pictograme (SVG desenat în cod)
  js/grafica-decor.js        fundaluri, case, bucătărie, sufragerie
  js/scene-inceput.js        ecranul de început, povestea, tutorialul
  js/scene-livrari.js        harta și cele 4 livrări
  js/scene-bucatarie.js      rețeta de fursecuri și paharul cu lapte
  js/scene-final.js          bradul, steaua, Moș Crăciun, diploma
  js/main.js                 ordinea ecranelor
  audio/voce/*.mp3           86 de replici
  iconita/                   iconița (ico, png, svg)
  windows/                   scripturile pentru scurtătura de pe Desktop
  manifest.webmanifest, sw.js   pentru instalarea ca aplicație pe tabletă (folosite doar pe https)
unelte/                      doar pentru dezvoltare (nu sunt necesare pentru a juca)
Cerinta/                     documentele de la care a pornit proiectul
```

Nu există nicio resursă încărcată de pe internet (fonturi, biblioteci, imagini) și niciun `fetch()`.

---

## Cum modifici jocul

- **O replică**: schimbă textul în `joc/js/texte.js`, apoi regenerează fișierul audio:
  `python unelte/genereaza_voce.py id_replica` (necesită `pip install edge-tts` și internet doar în acel moment).
- **Voce înregistrată de voi** în loc de cea sintetizată: salvați înregistrarea ca `joc/audio/voce/<id>.mp3`,
  cu același nume. Dacă un fișier lipsește, jocul folosește vocea românească a sistemului (dacă există) sau
  merge mai departe doar cu subtitrarea.
- **Destinațiile, cadourile, culorile**: `joc/js/scene-livrari.js` (fiecare livrare este o funcție scurtă).
- **Rețeta**: `joc/js/scene-bucatarie.js`.
- **Iconița**: `node unelte/genereaza-iconita.mjs` o regenerează din grafica jocului.

Pentru verificare rapidă se poate porni de la orice ecran:
`index.html?de-la=livrare3`, `index.html?de-la=bucatarie&pas=4`, `index.html?de-la=final`
(valori: `start, poveste, tutorial, harta1…harta5, livrare1…livrare4, bucatarie, final`).

## Teste automate

Rulează într-un Chrome/Edge real, apăsând pe elemente ca un copil (necesită `npm install` o singură dată):

```
npm test                          parcurge tot jocul: corect, cu greșeli intenționate, cu atingeri touch
node unelte/test-joc.mjs --real   în timp real, ascultând toată narațiunea (măsoară durata)
node unelte/test-interfata.mjs    butonul de repetare, greșeli, meniul pentru adulți, formate de ecran
node unelte/test-offline.mjs      varianta instalată pe tabletă merge cu rețeaua oprită
```

---

## Credite

- Grafica: desenată special pentru joc, ca SVG în cod.
- Muzica: colinde din domeniul public („Jingle Bells”, „O, brad frumos”, „Noapte de vis”), redate ca o cutiuță
  muzicală sintetizată; volumul scade automat cât vorbește naratorul.
- Vocea: sintetizată cu vocile neurale românești Microsoft (Alina pentru Fulg, Emil pentru Moș Crăciun), prin
  `edge-tts`. Pentru o variantă finală se recomandă înlocuirea cu o voce înregistrată de echipă.
