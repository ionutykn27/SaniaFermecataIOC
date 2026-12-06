/* Harta și cele patru livrări (asociere, culori, numărare, forme). */
(function () {
  'use strict';
  const J = window.J;
  const G = J.g;
  const S = J.scene;
  const C = G.C;

  /* Locurile de pe hartă: atelierul (plecarea) + 5 destinații.
     Sunt așezate în jumătatea de jos a ecranului, ca să ajungă la ele și un copil mic la o tablă inteligentă. */
  const LOCURI = [
    { x: 215, y: 440, icon: 'atelier' },
    { x: 450, y: 650, icon: 'casuta' },
    { x: 700, y: 410, icon: 'munte' },
    { x: 950, y: 650, icon: 'oras' },
    { x: 1200, y: 410, icon: 'iglu' },
    { x: 1385, y: 565, icon: 'acasa' }
  ];

  /* ------------------------------------------------------------------ */
  /* Harta: strălucește o singură destinație                             */
  /* ------------------------------------------------------------------ */
  S.harta = async function (i) {
    let tinta;
    let sanie;
    await J.schimbaEcran((e) => {
      J.uiJoc({ ghid: true, brad: true, repeta: true });
      J.fundal(e, G.fundalHarta(LOCURI));
      LOCURI.forEach((l, k) => {
        const eTinta = k === i + 1;
        const vizitat = k > 0 && k <= i;
        const el = J.pune(e, G.iconLoc(l.icon), {
          tag: eTinta ? 'button' : 'div',
          x: l.x - 95,
          y: l.y - 95,
          w: 190,
          h: 190,
          cls: 'loc' + (vizitat ? ' vizitat' : '')
        });
        if (vizitat) J.pune(el, G.bifa(), { cls: 'bifa' });
        if (eTinta) tinta = el;
      });
      const p = LOCURI[i];
      sanie = J.pune(e, G.sanie(), { x: p.x - 130, y: p.y - 178, w: 260, h: 112, cls: 'pluteste' });
    });

    J.straluceste(tinta);
    J.arataMana(tinta);
    const instr = 'h' + (i + 1);
    J.instructiune(instr);
    const inactiv = J.inactivitate(instr);
    await J.asteaptaApasare(tinta);
    inactiv.opreste();
    J.taci();
    J.faraInstructiune();
    J.ascundeMana();
    J.straluceste(tinta, false);
    J.audio.sfx('whoosh');
    const t = LOCURI[i + 1];
    await J.zboaraLa(sanie, t.x, t.y - 122, { durata: 2300, arc: 130 });
    J.audio.sfx('sclipire');
    J.sclipiri(t.x, t.y, 16, { raza: 190 });
    await J.pauza(600);
  };

  /* ------------------------------------------------------------------ */
  /* Ajutoare comune pentru ecranele de livrare                          */
  /* ------------------------------------------------------------------ */
  const X_OPTIUNI = [435, 725, 1015];
  const Y_OPTIUNI = 588;
  const M_OPTIUNE = 250;

  /* Pune cele (cel mult) trei variante în ordine amestecată. */
  function puneOptiuni(desene, indexCorect) {
    const ordine = J.amesteca(desene.map((_, i) => i));
    return ordine.map((idx, k) => {
      const el = J.pune(J.ecran, desene[idx], { tag: 'button', cls: 'optiune', x: X_OPTIUNI[k], y: Y_OPTIUNI, w: M_OPTIUNE, h: M_OPTIUNE });
      J.apare(el, 350 + k * 110);
      return { el: el, idx: idx, corect: idx === indexCorect };
    });
  }
  S.puneOptiuni = puneOptiuni;

  /* Cadoul ales zboară la copil, care se bucură. */
  async function bucurie(ales, optiuni, subiect, bravo) {
    const c = J.centru(subiect);
    optiuni.forEach((o) => {
      if (o !== ales) J.dispare(o.el);
    });
    await J.zboaraLa(ales.el, c.x, c.y + 60, { scara: 0.45, durata: 850 });
    J.dispare(ales.el, 300);
    subiect.classList.add('bucuros');
    J.sclipiri(c.x, c.y + 20, 14, { forma: 'inima', culori: ['#ff6fae', '#e23b3b', '#ffb3d1'], raza: 200 });
    await J.spune(bravo);
    subiect.classList.remove('bucuros');
    optiuni.forEach((o) => o.el.remove());
  }

  /* Praful magic al lui Fulg + globul care zboară în brad. */
  async function magieSiGlob(subiect, text) {
    const c = J.centru(subiect);
    J.audio.sfx('magie');
    J.prafMagic(120, 640, c.x, c.y - 30);
    await J.spune(text);
    await J.daGlob(subiect);
  }

  function ecranLivrare(tema, subiectSvg, brazi) {
    let subiect;
    return J.schimbaEcran((e) => {
      J.uiJoc({ ghid: true, brad: true, repeta: true });
      J.fundal(e, G.fundalNoapte({ tema: tema, sol: 520, brazi: brazi || [], lunaX: 1400, lunaY: 110 }));
      e.insertAdjacentHTML('beforeend', G.fulgi(16));
      subiect = J.pune(e, subiectSvg, { x: 250, y: 96, w: 580, h: 480 });
    }).then(() => subiect);
  }

  const POZ_INDICIU = { x: 806, y: 56, w: 363, h: 319 };

  function arataIndiciu(svg) {
    const el = J.pune(J.ecran, svg, POZ_INDICIU);
    J.audio.sfx('pop');
    J.apare(el);
    return el;
  }

  /* ------------------------------------------------------------------ */
  /* 1. Căsuța din pădure — asocierea imagine–obiect                     */
  /* ------------------------------------------------------------------ */
  async function livrareAna() {
    const subiect = await ecranLivrare('padure', G.casaAna(), [[1370, 600, 1.25], [1500, 640, 1.6]]);
    const vorba = J.spune('a_intro');
    await J.pauza(1600);
    arataIndiciu(G.bulaGand(G.jucarieG('papusa')));
    await vorba;
    const optiuni = puneOptiuni([G.cadouDeschis('papusa'), G.cadouDeschis('minge'), G.cadouDeschis('masinuta')], 0);
    const ales = await J.alege({ optiuni: optiuni, instr: 'a_instr', indiciu: 'a_hint' });
    await bucurie(ales, optiuni, subiect, 'a_bravo');
    await magieSiGlob(subiect, 'a_magie');
  }

  /* ------------------------------------------------------------------ */
  /* 2. Satul de la munte — recunoașterea culorilor                      */
  /* ------------------------------------------------------------------ */
  async function livrareMunte() {
    const subiect = await ecranLivrare('munte', G.casaMunte());
    await J.spune('c_intro');
    const optiuni = puneOptiuni([G.cadou('cutie', C.rosu), G.cadou('cutie', C.albastru), G.cadou('cutie', C.galben)], 0);
    const ales = await J.alege({ optiuni: optiuni, instr: 'c_instr', indiciu: 'c_hint' });
    await bucurie(ales, optiuni, subiect, 'c_bravo');
    await magieSiGlob(subiect, 'c_magie');
  }

  /* ------------------------------------------------------------------ */
  /* 3. Orașul cu luminițe — numărarea                                   */
  /* ------------------------------------------------------------------ */
  async function livrareOras() {
    const subiect = await ecranLivrare('oras', G.blocOras());
    await J.spune('n_intro');
    const copii = subiect.querySelectorAll('.copil');
    for (let i = 0; i < 3; i++) {
      copii[i].classList.add('numarat');
      J.audio.sfx('pop');
      await J.spune('nr' + (i + 1));
      await J.pauza(200);
      copii[i].classList.remove('numarat');
    }
    await J.spune('n_trei');
    const optiuni = puneOptiuni([G.grupCadouri(3), G.grupCadouri(2), G.grupCadouri(4)], 0);
    const ales = await J.alege({ optiuni: optiuni, instr: 'n_instr', indiciu: 'n_hint' });
    await bucurie(ales, optiuni, subiect, 'n_bravo');
    await magieSiGlob(subiect, 'n_magie');
  }

  /* ------------------------------------------------------------------ */
  /* 4. Iglul ursulețului — forma, apoi forma și culoarea                */
  /* ------------------------------------------------------------------ */
  async function livrareUrs() {
    const subiect = await ecranLivrare('polar', G.igluUrs());

    /* runda 1: aceeași formă ca desenul (desenul nu are culoare) */
    let vorba = J.spune('u_intro');
    await J.pauza(4200);
    let scrisoare = arataIndiciu(G.scrisoare('inima'));
    await vorba;
    let optiuni = puneOptiuni([G.cadou('inima', C.rosu), G.cadou('stea', C.galben), G.cadou('cerc', C.albastru)], 0);
    let ales = await J.alege({ optiuni: optiuni, instr: 'u_instr1', indiciu: 'u_hint1' });
    await bucurie(ales, optiuni, subiect, 'u_bravo1');
    await J.dispare(scrisoare);
    scrisoare.remove();

    /* runda 2: forma ȘI culoarea */
    vorba = J.spune('u_intro2');
    await J.pauza(900);
    scrisoare = arataIndiciu(G.scrisoare('stea', C.albastru));
    await vorba;
    optiuni = puneOptiuni([G.cadou('stea', C.albastru), G.cadou('stea', C.galben), G.cadou('cerc', C.albastru)], 0);
    ales = await J.alege({ optiuni: optiuni, instr: 'u_instr2', indiciu: 'u_hint2' });
    await bucurie(ales, optiuni, subiect, 'u_bravo2');
    await magieSiGlob(subiect, 'u_magie');
  }

  const LIVRARI = [livrareAna, livrareMunte, livrareOras, livrareUrs];
  S.livrare = function (i) {
    return LIVRARI[i]();
  };
})();
