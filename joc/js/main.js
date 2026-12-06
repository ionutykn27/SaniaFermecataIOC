/* Pornirea jocului și ordinea ecranelor. */
(function () {
  'use strict';
  const J = window.J;
  const S = J.scene;

  document.querySelector('#mana').innerHTML = J.g.mana();
  J.btnRepeta.innerHTML = J.g.difuzor();

  /* Ordinea ecranelor. Pentru teste se poate porni de la oricare:
     index.html?de-la=livrare3   sau   index.html?de-la=bucatarie&pas=4 */
  const PASI = [
    ['start', () => S.start()],
    ['poveste', () => S.poveste()],
    ['tutorial', () => S.tutorial()],
    ['harta1', () => S.harta(0)],
    ['livrare1', () => S.livrare(0)],
    ['harta2', () => S.harta(1)],
    ['livrare2', () => S.livrare(1)],
    ['harta3', () => S.harta(2)],
    ['livrare3', () => S.livrare(2)],
    ['harta4', () => S.harta(3)],
    ['livrare4', () => S.livrare(3)],
    ['harta5', () => S.harta(4)],
    ['bucatarie', () => S.bucatarie()],
    ['final', () => S.final()]
  ];

  J.joc = async function (deLa) {
    const i0 = Math.max(0, PASI.findIndex((p) => p[0] === deLa));
    // la un salt direct, bradul are deja globurile de până atunci
    J.stare.globuri = PASI.slice(0, i0).filter((p) => /^livrare/.test(p[0])).length;
    if (PASI[i0][0] === 'final') J.stare.globuri = 5;
    for (let i = i0; i < PASI.length; i++) {
      J.pasCurent = PASI[i][0];
      await PASI[i][1]();
    }
    J.repornire(); // după diplomă: înapoi la ecranul de început, pentru următorul copil
  };

  /* Dacă se sare direct la un ecran, sunetul pornește la prima atingere. */
  document.addEventListener(
    'pointerdown',
    () => {
      J.audio.porneste();
      if (J.pasCurent !== 'start') J.audio.muzica(true);
    },
    { once: true }
  );

  /* Doar când jocul e servit de pe o adresă http(s) (instalare ca aplicație pe tabletă):
     manifestul și service worker-ul îl fac instalabil și complet funcțional fără internet.
     Deschis direct din folder (file://), jocul nu are nevoie de ele. */
  if (/^https?:$/.test(location.protocol)) {
    const m = document.createElement('link');
    m.rel = 'manifest';
    m.href = 'manifest.webmanifest';
    document.head.appendChild(m);
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  J.repornire(J.deLa);
})();
