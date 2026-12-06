/* Ecranul de început, povestea și tutorialul. */
(function () {
  'use strict';
  const J = window.J;
  const G = J.g;
  const S = (J.scene = {});

  /* ------------------------------------------------------------------ */
  /* Ecranul de început: butonul verde mare                              */
  /* ------------------------------------------------------------------ */
  S.start = async function () {
    let btn;
    await J.schimbaEcran((e) => {
      J.uiJoc({});
      J.fundal(e, G.fundalNoapte({ sol: 600, tema: 'padure', lunaX: 200, lunaY: 150 }));
      e.insertAdjacentHTML('beforeend', G.fulgi());
      J.pune(e, 'Sania fermecată<small>Ajută-l pe spiridușul Fulg!</small>', { cls: 'titlu', x: 0, y: 44, w: 1600 });
      J.pune(e, G.sanie(), { x: 930, y: 290, w: 580, h: 250, cls: 'pluteste' });
      J.pune(e, G.spiridus(), { x: 210, y: 440, w: 262, h: 393, cls: 'saluta' });
      btn = J.pune(e, G.play(), { tag: 'button', cls: 'btn-verde straluceste', x: 670, y: 530, w: 260, h: 260 });
    });
    J.arataMana(btn);
    await J.asteaptaApasare(btn);
    J.ascundeMana();
    // primul click: de aici browserul ne lasă să redăm sunet
    J.audio.porneste();
    J.audio.sfx('clopotei');
    J.audio.muzica(true);
    J.audio.preincarca();
    if (!J.rapid) J.ecranComplet();
    J.tineEcranulAprins();
    await J.pauza(500);
  };

  /* ------------------------------------------------------------------ */
  /* Povestea (aproximativ un minut, integral narată)                    */
  /* ------------------------------------------------------------------ */
  S.poveste = async function () {
    /* 1. Fulg se prezintă */
    await J.schimbaEcran((e) => {
      J.uiJoc({});
      J.fundal(e, G.fundalNoapte({ sol: 600, tema: 'padure' }));
      e.insertAdjacentHTML('beforeend', G.fulgi());
      J.pune(e, G.spiridus(), { x: 620, y: 250, w: 360, h: 540, cls: 'saluta' });
    });
    await J.spune('p1');

    /* 2. Atelierul: Moș Crăciun are multe drumuri */
    await J.schimbaEcran((e) => {
      J.fundal(e, G.fundalAtelier());
      J.pune(e, G.mos(), { x: 1010, y: 300, w: 390, h: 480 });
      J.pune(e, G.spiridus(), { x: 250, y: 400, w: 256, h: 384 });
    });
    await J.spune('p2');

    /* 3. Cadourile s-au amestecat */
    const e = J.ecran;
    const cadouri = [
      [G.cadou('cutie', G.C.rosu), 560, 600],
      [G.cadou('stea', G.C.galben), 700, 520],
      [G.cadou('cerc', G.C.albastru), 800, 640],
      [G.cadou('inima', G.C.rosu), 620, 700],
      [G.cadou('cutie', G.C.mov), 880, 540]
    ];
    cadouri.forEach((c, i) => {
      const el = J.pune(e, c[0], { x: c[1], y: c[2], w: 160, h: 160, cls: 'amestecat' });
      J.apare(el, 300 + i * 80);
    });
    J.pune(e, '?', { x: 640, y: 330, w: 120, h: 170, cls: 'intrebare' });
    J.pune(e, '?', { x: 800, y: 370, w: 120, h: 170, cls: 'intrebare' });
    J.audio.sfx('boing');
    await J.spune('p3');

    /* 4. Sania fermecată și praful magic */
    let sanie;
    await J.schimbaEcran((ec) => {
      J.fundal(ec, G.fundalNoapte({ sol: 620, tema: 'munte' }));
      ec.insertAdjacentHTML('beforeend', G.fulgi());
      sanie = J.pune(ec, G.sanie(), { x: 420, y: 250, w: 760, h: 328, cls: 'pluteste' });
    });
    let magie = true;
    (async () => {
      while (magie) {
        J.sclipiri(480 + Math.random() * 640, 300 + Math.random() * 260, 5, { raza: 110 });
        await J.pauza(420);
      }
    })().catch(() => {});
    J.audio.sfx('magie');
    await J.spune('p4');
    magie = false;

    /* 5. Planul: cadouri, apoi lapte și fursecuri pentru Moș */
    const vorba = J.spune('p5');
    const arata = (continut, x) => {
      const el = J.pune(J.ecran, continut, { x: x, y: 70, w: 170, h: 170 });
      J.audio.sfx('pop');
      return J.apare(el);
    };
    await J.pauza(2300);
    await arata(G.cadou('cutie', G.C.rosu), 500);
    await J.pauza(2200);
    await arata(G.fursec('stea', { copt: true, glazura: G.C.galben, bomboane: ['#ff6fae', '#58c7f3', '#ff6fae'] }), 715);
    await arata(G.pahar(0.85), 930);
    await vorba;

    /* 6. Butonul verde */
    const btn = J.pune(J.ecran, G.play(), { tag: 'button', cls: 'btn-verde straluceste', x: 690, y: 612, w: 220, h: 220 });
    J.apare(btn);
    J.arataMana(btn);
    J.instructiune('p6');
    const inactiv = J.inactivitate('p6');
    await J.asteaptaApasare(btn);
    inactiv.opreste();
    J.taci();
    J.ascundeMana();
    J.faraInstructiune();
    J.audio.sfx('clopotei');
    void sanie;
  };

  /* ------------------------------------------------------------------ */
  /* Tutorialul: „apeși pe ce strălucește” și butonul cu difuzorul        */
  /* ------------------------------------------------------------------ */
  S.tutorial = async function () {
    let sanie;
    await J.schimbaEcran((e) => {
      J.uiJoc({});
      J.fundal(e, G.fundalNoapte({ sol: 600, tema: 'padure' }));
      e.insertAdjacentHTML('beforeend', G.fulgi());
      sanie = J.pune(e, G.sanie(), { tag: 'button', cls: 'pluteste', x: 430, y: 380, w: 720, h: 310 });
    });

    /* pasul 1: apasă pe sanie */
    J.straluceste(sanie);
    J.arataMana(sanie);
    J.instructiune('t1');
    J.arataRepeta(false);
    let inactiv = J.inactivitate('t1');
    await J.asteaptaApasare(sanie);
    inactiv.opreste();
    J.taci();
    J.ascundeMana();
    J.straluceste(sanie, false);
    J.audio.sfx('clopotei');
    const c = J.centru(sanie);
    J.sclipiri(c.x, c.y, 18, { raza: 260 });
    J.sare(sanie);
    await J.spune('t2');

    /* pasul 2: butonul de repetare */
    J.repetaDezactivat = true;
    J.arataRepeta(true);
    J.apare(J.btnRepeta);
    J.straluceste(J.btnRepeta);
    J.arataMana(J.btnRepeta);
    const apasat = J.asteaptaApasare(J.btnRepeta);
    J.spune('t3');
    inactiv = J.inactivitate('t3');
    await apasat;
    inactiv.opreste();
    J.taci();
    J.ascundeMana();
    J.straluceste(J.btnRepeta, false);
    J.repetaDezactivat = false;
    J.audio.sfx('corect');
    await J.spune('t4');

    /* sania pornește la drum */
    J.audio.sfx('whoosh');
    await J.anim(sanie, [{ transform: 'translate(0,0)' }, { transform: 'translate(1300px,-420px) scale(0.6)' }], {
      duration: 1500,
      easing: 'ease-in'
    });
  };
})();
