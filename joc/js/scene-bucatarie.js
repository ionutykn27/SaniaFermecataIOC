/* Acasă, în bucătărie: rețeta de fursecuri și paharul cu lapte pentru Moș Crăciun.
 *   1. ingredientele (numărare prin acțiune)   2. aluatul (ordinea pașilor)
 *   3. formele + cuptorul (forme)              4. decorul (culori + un moment liber) */
(function () {
  'use strict';
  const J = window.J;
  const G = J.g;
  const S = J.scene;
  const C = G.C;

  const FORME = ['stea', 'brad', 'clopotel'];
  const GLAZURA = { stea: C.galben, brad: C.verde, clopotel: C.rosu };
  const NUME_GLAZURA = { stea: 'galben', brad: 'verde', clopotel: 'rosu' };
  const BOMBOANE = ['#ff6fae', '#58c7f3', '#9b6bdf'];
  const MAX_BOMBOANE = 5; // pe fiecare fursec

  const POZ_BOL = { x: 640, y: 330, w: 340, h: 250 };
  const POZ_TAVA = { x: 580, y: 344, w: 520, h: 240 };
  const POZ_FISA = { x: 236, y: 196, w: 330, h: 340 };
  const pozFursec = (i) => ({ x: 606 + i * 160, y: 386, w: 150, h: 150 });

  S.fursecuriImplicite = function () {
    return FORME.map((f) => ({ forma: f, glazura: GLAZURA[f], bomboane: [] }));
  };

  function curata() {
    J.ecran.querySelectorAll('.pas').forEach((el) => el.remove());
    J.ascundeMana();
  }

  function optiuni(desene) {
    const o = S.puneOptiuni(desene, -1);
    o.forEach((x) => x.el.classList.add('pas'));
    return o;
  }
  const cuCorect = (o, idx) => o.map((x) => ({ el: x.el, idx: x.idx, corect: x.idx === idx }));

  /* Steluța câștigată zboară pe rețeta de sus, iar pasul se colorează. */
  async function steaPas(k, c) {
    const st = J.pune(J.fx, G.stea(), { x: c.x - 65, y: c.y - 65, w: 130, h: 130 });
    J.audio.sfx('sclipire');
    await J.apare(st, 450);
    await J.pauza(250);
    const p = J.reteta.pozitie(k);
    await J.zboaraLa(st, p.x + 32, p.y - 30, { scara: 0.3, durata: 950, arc: 60 });
    st.remove();
    J.reteta.deseneaza(k + 1, k + 1);
    J.audio.sfx('ding');
    J.sclipiri(p.x, p.y, 8, { raza: 90 });
    await J.pauza(500);
  }

  /* ------------------------------------------------------------------ */
  /* Pasul 1: ingredientele — 2 ouă și 3 linguri de miere                */
  /* ------------------------------------------------------------------ */
  async function pasIngrediente() {
    const e = J.ecran;
    curata();
    J.reteta.deseneaza(0, 0);

    const fisa = J.pune(e, '', Object.assign({ cls: 'fisa pas' }, POZ_FISA));
    const locOua = [0, 1].map((i) => J.pune(fisa, G.ou(), { x: 58 + i * 124, y: 34, w: 96, h: 96, cls: 'loc-reteta' }));
    const locMiere = [0, 1, 2].map((i) => J.pune(fisa, G.lingura(), { x: 16 + i * 102, y: 200, w: 96, h: 96, cls: 'loc-reteta' }));
    const bol = J.pune(e, G.bol({}), Object.assign({ cls: 'pas' }, POZ_BOL));

    const o = optiuni([G.ou(), G.miere(), G.morcov()]);
    const optOu = o.find((x) => x.idx === 0).el;
    const optMiere = o.find((x) => x.idx === 1).el;
    const optMorcov = o.find((x) => x.idx === 2).el;
    optOu.dataset.rol = 'ou';
    optMiere.dataset.rol = 'miere';
    optMorcov.dataset.rol = 'morcov';

    let oua = 0;
    let miere = 0;
    let greseli = 0;
    let ocupat = false;
    let terminat = false;
    let gata;
    const sfarsit = new Promise((r) => (gata = r));
    const necesar = () => (oua < 2 ? optOu : optMiere);
    const faraIndicii = () => {
      [optOu, optMiere].forEach((x) => x.classList.remove('sclipeste', 'evidentiat'));
      J.ascundeMana();
    };

    J.instructiune('b1_instr');
    const inactiv = J.inactivitate('b1_instr');

    async function inBol(sursa, desen, sunet) {
      const c = J.centru(sursa);
      const b = J.centru(bol);
      const z = J.pune(J.fx, desen, { x: c.x - 65, y: c.y - 65, w: 130, h: 130 });
      await J.zboaraLa(z, b.x, b.y - 60, { scara: 0.5, durata: 620, arc: 150 });
      z.remove();
      J.audio.sfx(sunet);
    }

    const laApasare = (el, fn) =>
      J.laApasare(el, async () => {
        if (terminat || ocupat || J.blocat || el.classList.contains('scos')) return;
        ocupat = true;
        inactiv.opreste();
        J.taci();
        const repeta = await fn();
        if (oua === 2 && miere === 3) {
          terminat = true;
          faraIndicii();
          J.faraInstructiune();
          J.audio.sfx('corect');
          gata();
          return;
        }
        ocupat = false;
        if (repeta) J.spune('b1_instr');
        inactiv.reia();
      });

    laApasare(optOu, async () => {
      faraIndicii();
      if (oua >= 2) {
        J.audio.sfx('boing');
        await J.scutura(optOu);
        await J.spune('b1_destule_oua');
        return;
      }
      await inBol(optOu, G.ou(), 'plici');
      locOua[oua].classList.add('plin');
      oua++;
      bol.innerHTML = G.bol({ oua: oua, miere: miere });
      J.sare(bol);
      await J.spune('ou' + oua);
    });

    laApasare(optMiere, async () => {
      faraIndicii();
      if (miere >= 3) {
        J.audio.sfx('boing');
        await J.scutura(optMiere);
        await J.spune('b1_destula_miere');
        return;
      }
      await inBol(optMiere, G.lingura(), 'pof');
      locMiere[miere].classList.add('plin');
      miere++;
      bol.innerHTML = G.bol({ oua: oua, miere: miere });
      J.sare(bol);
      await J.spune('m' + miere);
    });

    laApasare(optMorcov, async () => {
      greseli++;
      J.audio.sfx('boing');
      await J.scutura(optMorcov);
      if (greseli === 1) {
        await J.spune('b1_gresit');
        return true; // se repetă instrucțiunea
      }
      if (greseli === 2) {
        necesar().classList.add('sclipeste');
        J.audio.sfx('sclipire');
        await J.spune(oua < 2 ? 'b1_hint_ou' : 'b1_hint_miere');
        return;
      }
      optMorcov.classList.add('scos'); // rămân două variante
      necesar().classList.add('evidentiat');
      J.arataMana(necesar());
      J.audio.sfx('sclipire');
      await J.spune('ajutor');
    });

    await sfarsit;
    o.forEach((x) => J.dispare(x.el));
    await J.spune('b1_bravo');
    await steaPas(0, J.centru(bol));
  }

  /* ------------------------------------------------------------------ */
  /* Pasul 2: aluatul — întâi telul, apoi sucitorul                      */
  /* ------------------------------------------------------------------ */
  async function pasAluat() {
    const e = J.ecran;
    curata();
    J.reteta.deseneaza(1, 1);
    const bol = J.pune(e, G.bol({ oua: 2, miere: 3 }), Object.assign({ cls: 'pas' }, POZ_BOL));
    const o = optiuni([G.tel(), G.sucitor(), G.tavaMica()]);

    /* întâi amestecăm */
    let ales = await J.alege({ optiuni: cuCorect(o, 0), instr: 'b2_instr1', indiciu: 'b2_hint1' });
    let acasa = J.centru(ales.el);
    const b = J.centru(bol);
    await J.zboaraLa(ales.el, b.x + 30, b.y - 120, { scara: 0.95, durata: 600 });
    J.audio.sfx('tel');
    await J.anim(
      ales.el,
      [
        { transform: 'scale(0.95) translateX(-50px) rotate(-16deg)' },
        { transform: 'scale(0.95) translateX(50px) rotate(16deg)' },
        { transform: 'scale(0.95) translateX(-50px) rotate(-16deg)' },
        { transform: 'scale(0.95) translateX(50px) rotate(16deg)' },
        { transform: 'scale(0.95) translateX(0) rotate(0deg)' }
      ],
      { duration: 1500, fill: 'none' }
    );
    bol.innerHTML = G.bol({ aluat: true });
    J.audio.sfx('pop');
    J.sare(bol);
    await J.zboaraLa(ales.el, acasa.x, acasa.y, { scara: 1, durata: 500 });

    /* apoi întindem */
    ales = await J.alege({ optiuni: cuCorect(o, 1), instr: 'b2_instr2', indiciu: 'b2_hint2' });
    acasa = J.centru(ales.el);
    J.dispare(bol, 300);
    const aluat = J.pune(e, G.aluatIntins(), { x: 630, y: 420, w: 360, h: 153, cls: 'pas' });
    J.apare(aluat, 400);
    const a = J.centru(aluat);
    await J.zboaraLa(ales.el, a.x, a.y - 30, { scara: 1, durata: 600 });
    J.audio.sfx('sucitor');
    await J.anim(
      ales.el,
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-110px)' },
        { transform: 'translateX(110px)' },
        { transform: 'translateX(-110px)' },
        { transform: 'translateX(0)' }
      ],
      { duration: 1500, fill: 'none' }
    );
    await J.zboaraLa(ales.el, acasa.x, acasa.y, { scara: 1, durata: 500 });
    o.forEach((x) => J.dispare(x.el));
    await J.spune('b2_bravo');
    await steaPas(1, J.centru(aluat));
  }

  /* ------------------------------------------------------------------ */
  /* Pasul 3: formele și cuptorul                                        */
  /* ------------------------------------------------------------------ */
  async function pasForme(cuptor) {
    const e = J.ecran;
    curata();
    J.reteta.deseneaza(2, 2);
    const aluat = J.pune(e, G.aluatIntins(), { x: 226, y: 430, w: 330, h: 140, cls: 'pas' });
    const tava = J.pune(e, G.tavaMare(), Object.assign({ cls: 'pas' }, POZ_TAVA));
    const locuri = FORME.map((f, i) => J.pune(e, G.conturFursec(f), Object.assign({ cls: 'pas contur-tava' }, pozFursec(i))));
    const o = optiuni(FORME.map((f) => G.formaTaiat(f)));

    for (let k = 0; k < FORME.length; k++) {
      J.straluceste(locuri[k]);
      const ales = await J.alege({ optiuni: cuCorect(o, k), instr: 'b3_instr', indiciu: 'b3_hint_' + FORME[k], tacut: k > 0 });
      const acasa = J.centru(ales.el);
      const a = J.centru(aluat);
      await J.zboaraLa(ales.el, a.x, a.y - 6, { scara: 0.6, durata: 520 });
      J.audio.sfx('pof');
      await J.anim(ales.el, [{ transform: 'scale(0.6)' }, { transform: 'scale(0.5)' }, { transform: 'scale(0.6)' }], { duration: 300, fill: 'none' });
      const f = J.pune(J.fx, G.fursec(FORME[k], {}), { x: a.x - 45, y: a.y - 50, w: 90, h: 90 });
      const l = J.centru(locuri[k]);
      J.zboaraLa(ales.el, acasa.x, acasa.y, { scara: 1, durata: 500 });
      await J.zboaraLa(f, l.x, l.y, { scara: 150 / 90, durata: 600 });
      f.remove();
      J.straluceste(locuri[k], false);
      locuri[k].innerHTML = G.fursec(FORME[k], {});
      J.audio.sfx('pop');
      J.sare(locuri[k]);
      if (k < FORME.length - 1) await J.spune('urmatorul');
    }

    /* coacerea: cuptorul îl deschide doar spiridușul */
    o.forEach((x) => J.dispare(x.el));
    J.dispare(aluat);
    const vorba = J.spune('b3_cuptor');
    const piese = [tava].concat(locuri);
    const centre = piese.map((p) => J.centru(p));
    const cTava = centre[0];
    const cCuptor = J.centru(cuptor);
    const tinta = { x: cCuptor.x, y: cCuptor.y + 44 };
    await J.pauza(1400);
    await Promise.all(
      piese.map((p, i) =>
        J.zboaraLa(p, tinta.x + (centre[i].x - cTava.x) * 0.38, tinta.y + (centre[i].y - cTava.y) * 0.38, { scara: 0.38, durata: 1100, arc: 50 })
      )
    );
    piese.forEach((p) => (p.style.opacity = '0'));
    cuptor.classList.add('cuptor-aprins');
    await vorba;
    await J.pauza(1500);
    J.audio.sfx('ding');
    cuptor.classList.remove('cuptor-aprins');
    locuri.forEach((l, i) => (l.innerHTML = G.fursec(FORME[i], { copt: true })));
    piese.forEach((p) => (p.style.opacity = '1'));
    await Promise.all(piese.map((p, i) => J.zboaraLa(p, centre[i].x, centre[i].y, { scara: 1, durata: 1000, arc: 50 })));
    const abur = '<svg viewBox="0 0 70 90"><path d="M35 86 q-24 -20 0 -40 q24 -20 0 -42" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".85"/></svg>';
    [0, 1, 2].forEach((i) => {
      const p = J.pune(e, abur, { x: 646 + i * 160, y: 300, w: 70, h: 90, cls: 'pas abur' });
      p.style.animationDelay = i * 0.4 + 's';
    });
    await J.spune('b3_gata');
    await steaPas(2, cTava);
  }

  /* ------------------------------------------------------------------ */
  /* Pasul 4: decorul — glazura ca la model, apoi bomboane cum vrea copilul */
  /* ------------------------------------------------------------------ */
  async function pasDecor() {
    const e = J.ecran;
    curata();
    J.reteta.deseneaza(3, 3);
    const fursecuri = FORME.map((f) => ({ forma: f, glazura: null, bomboane: [] }));
    const deseneaza = (i) => G.fursec(fursecuri[i].forma, { copt: true, glazura: fursecuri[i].glazura, bomboane: fursecuri[i].bomboane });

    J.pune(e, G.tavaMare(), Object.assign({ cls: 'pas' }, POZ_TAVA));
    const locuri = FORME.map((f, i) => J.pune(e, deseneaza(i), Object.assign({ cls: 'pas' }, pozFursec(i))));
    const fisa = J.pune(e, '', Object.assign({ cls: 'fisa pas' }, POZ_FISA));
    const model = J.pune(fisa, '', { x: 45, y: 50, w: 240, h: 240 });

    const ordine = ['brad', 'stea', 'clopotel'];
    const culori = ['brad', 'stea', 'clopotel']; // ordinea borcanelor: verde, galben, roșu
    const o = optiuni(culori.map((f) => G.borcanGlazura(GLAZURA[f])));

    for (let r = 0; r < ordine.length; r++) {
      const forma = ordine[r];
      const i = FORME.indexOf(forma);
      model.innerHTML = G.fursec(forma, { copt: true, glazura: GLAZURA[forma] });
      J.apare(model, 400);
      J.straluceste(locuri[i]);
      const ales = await J.alege({
        optiuni: cuCorect(o, culori.indexOf(forma)),
        instr: 'b4_instr',
        indiciu: 'b4_hint_' + NUME_GLAZURA[forma],
        tacut: r > 0
      });
      const acasa = J.centru(ales.el);
      const l = J.centru(locuri[i]);
      await J.zboaraLa(ales.el, l.x + 50, l.y - 110, { scara: 0.62, rot: -50, durata: 520 });
      J.audio.sfx('pof');
      fursecuri[i].glazura = GLAZURA[forma];
      locuri[i].innerHTML = deseneaza(i);
      J.straluceste(locuri[i], false);
      J.sare(locuri[i]);
      await J.pauza(350);
      await J.zboaraLa(ales.el, acasa.x, acasa.y, { scara: 1, rot: 0, durata: 480 });
      if (r < ordine.length - 1) await J.spune('urmatorul');
    }

    /* momentul liber: bomboane colorate, fără răspuns greșit */
    o.forEach((x) => J.dispare(x.el));
    await J.dispare(fisa);
    o.forEach((x) => x.el.remove());
    const boluri = BOMBOANE.map((c, k) => {
      const el = J.pune(e, G.bolBomboane(c), { tag: 'button', cls: 'optiune pas', x: 435 + k * 290, y: 588, w: 250, h: 250 });
      el.dataset.rol = 'bomboane';
      J.apare(el, 350 + k * 110);
      return el;
    });
    const btn = J.pune(e, G.play(), { tag: 'button', cls: 'btn-verde pas', x: 1290, y: 606, w: 150, h: 150 });
    btn.dataset.rol = 'continua';
    J.apare(btn);

    let total = 0;
    let terminat = false;
    boluri.forEach((bolB, k) => {
      J.laApasare(bolB, () => {
        if (terminat || J.blocat) return;
        const i = total % FORME.length;
        if (fursecuri[i].bomboane.length >= MAX_BOMBOANE) {
          J.scutura(bolB);
          return;
        }
        total++;
        fursecuri[i].bomboane.push(BOMBOANE[k]);
        J.audio.sfx('pop');
        J.sare(bolB);
        const c = J.centru(bolB);
        const l = J.centru(locuri[i]);
        const z = J.pune(J.fx, '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="12" fill="' + BOMBOANE[k] + '" stroke="#fff" stroke-width="3"/></svg>', { x: c.x - 18, y: c.y - 60, w: 36, h: 36 });
        J.zboaraLa(z, l.x, l.y, { durata: 380, arc: 120 }).then(
          () => {
            z.remove();
            locuri[i].innerHTML = deseneaza(i);
          },
          () => {}
        );
        if (total === 3) J.straluceste(btn);
      });
    });

    J.instructiune('b4_liber');
    const inactiv = J.inactivitate('b4_liber', 30);
    await J.asteaptaApasare(btn);
    terminat = true;
    inactiv.opreste();
    J.taci();
    J.faraInstructiune();
    J.straluceste(btn, false);
    J.audio.sfx('corect');
    boluri.forEach((x) => J.dispare(x));
    J.dispare(btn);
    await J.pauza(450);
    locuri.forEach((l, i) => (l.innerHTML = deseneaza(i)));
    J.stare.fursecuri = fursecuri;
    await J.spune('b4_bravo');
    await steaPas(3, { x: POZ_TAVA.x + POZ_TAVA.w / 2, y: POZ_TAVA.y + POZ_TAVA.h / 2 });
  }

  /* ------------------------------------------------------------------ */
  /* Paharul cu lapte                                                    */
  /* ------------------------------------------------------------------ */
  async function pasLapte() {
    const e = J.ecran;
    curata();
    J.reteta.deseneaza(4, 4);
    if (!J.stare.fursecuri.length) J.stare.fursecuri = S.fursecuriImplicite();
    J.pune(e, G.farfurie(J.stare.fursecuri), { x: 560, y: 380, w: 400, h: 200, cls: 'pas' });
    const pahar = J.pune(e, G.pahar(0), { x: 1000, y: 384, w: 136, h: 193, cls: 'pas' });
    const cana = J.pune(e, G.canaLapte(), { tag: 'button', cls: 'optiune pas', x: 725, y: 588, w: 240, h: 264 });
    cana.dataset.rol = 'lapte';
    J.apare(cana);
    J.straluceste(cana);
    J.arataMana(cana);
    J.instructiune('lapte_instr');
    const inactiv = J.inactivitate('lapte_instr');
    await J.asteaptaApasare(cana);
    inactiv.opreste();
    J.taci();
    J.faraInstructiune();
    J.ascundeMana();
    J.straluceste(cana, false);

    const p = J.centru(pahar);
    await J.zboaraLa(cana, p.x + 150, p.y - 170, { scara: 0.8, rot: -62, durata: 700 });
    J.audio.sfx('curge');
    for (let i = 1; i <= 8; i++) {
      pahar.innerHTML = G.pahar((0.85 * i) / 8);
      await J.pauza(170);
    }
    J.dispare(cana, 500);
    J.audio.sfx('corect');
    const vorba = J.spune('lapte_bravo');
    await J.pauza(900);
    await J.daGlob(pahar, { faraText: true });
    await vorba;
    await J.pauza(400);
  }

  /* ------------------------------------------------------------------ */
  S.bucatarie = async function () {
    let cuptor;
    const pas = J.pasBucatarie || 1;
    J.pasBucatarie = 1;
    await J.schimbaEcran((e) => {
      J.reteta.deseneaza(Math.min(pas - 1, 4), pas - 1);
      J.uiJoc({ ghid: true, brad: true, repeta: true, reteta: true });
      J.fundal(e, G.fundalBucatarie());
      cuptor = J.pune(e, G.cuptor(), { x: 1160, y: 176, w: 356, h: 396 });
    });
    if (pas <= 1) {
      await J.spune('b_intro');
      await pasIngrediente();
    }
    if (pas <= 2) await pasAluat();
    if (pas <= 3) await pasForme(cuptor);
    if (pas <= 4) await pasDecor();
    await pasLapte();
  };
})();
