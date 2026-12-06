/* Finalul: bradul primește steaua, stingem lumina, vine Moș Crăciun, diploma. */
(function () {
  'use strict';
  const J = window.J;
  const G = J.g;
  const S = J.scene;

  S.final = async function () {
    let fundal, brad, masa, farfurie, pahar, perna, stea;
    if (!J.stare.fursecuri.length) J.stare.fursecuri = S.fursecuriImplicite();
    const fursecuri = J.stare.fursecuri;

    await J.schimbaEcran((e) => {
      J.uiJoc({ ghid: true, repeta: true });
      fundal = J.fundal(e, G.fundalSufragerie());
      fundal.classList.add('cu-tranzitie');
      brad = J.pune(e, G.bradMare(J.stare.globuri, false, false), { x: 230, y: 56, w: 500, h: 760 });
      masa = J.pune(e, G.masuta(), { x: 770, y: 520, w: 330, h: 252, cls: 'cu-tranzitie' });
      farfurie = J.pune(e, G.farfurie(fursecuri), { x: 772, y: 440, w: 236, h: 118 });
      pahar = J.pune(e, G.pahar(0.85), { x: 1014, y: 432, w: 82, h: 116 });
      perna = J.pune(e, G.perna(), { x: 1120, y: 768, w: 250, h: 94 });
      stea = J.pune(e, G.stea(), { tag: 'button', x: 1150, y: 630, w: 190, h: 190 });
    });
    const e = J.ecran;

    /* 1. steaua în vârful bradului */
    J.straluceste(stea);
    J.arataMana(stea);
    J.instructiune('f1');
    let inactiv = J.inactivitate('f1');
    await J.asteaptaApasare(stea);
    inactiv.opreste();
    J.taci();
    J.faraInstructiune();
    J.ascundeMana();
    J.straluceste(stea, false);
    J.audio.sfx('sclipire');
    await J.zboaraLa(stea, 480, 112, { scara: 0.56, durata: 1400, arc: 220 });
    stea.remove();
    perna.remove();
    J.stare.stea = true;
    brad.innerHTML = G.bradMare(J.stare.globuri, true, true);
    brad.classList.add('lumini-brad');
    J.audio.sfx('fanfara');
    J.sclipiri(480, 112, 26, { raza: 280 });
    await J.pauza(1600);

    /* 2. stingem lumina */
    const veioza = J.pune(e, G.veioza(true), { tag: 'button', x: 1140, y: 600, w: 200, h: 240, cls: 'cu-tranzitie' });
    J.apare(veioza);
    J.straluceste(veioza);
    J.arataMana(veioza);
    J.instructiune('f2');
    inactiv = J.inactivitate('f2');
    await J.asteaptaApasare(veioza);
    inactiv.opreste();
    J.taci();
    J.faraInstructiune();
    J.arataRepeta(false);
    J.ascundeMana();
    J.straluceste(veioza, false);
    J.audio.sfx('clic');
    veioza.innerHTML = G.veioza(false);
    [fundal, masa, veioza].forEach((x) => x.classList.add('intunecat'));
    await J.pauza(1500);

    /* 3. se aud clopoței: sania trece prin dreptul ferestrei */
    const geam = J.pune(e, '', { x: 842, y: 90, w: 296, h: 248 });
    geam.style.overflow = 'hidden';
    const sanieMica = J.pune(geam, G.sanie(), { x: -180, y: 150, w: 170, h: 73 });
    J.audio.sfx('clopotei');
    J.anim(sanieMica, [{ transform: 'translate(0,0)' }, { transform: 'translate(520px,-130px)' }], { duration: 3600, easing: 'linear' });
    await J.spune('f3');
    await J.pauza(700);

    /* 4. Moș Crăciun */
    const mos = J.pune(e, G.mos(), { x: 1640, y: 330, w: 340, h: 418, z: 3 });
    J.audio.sfx('clopotei');
    await J.zboaraLa(mos, 1260, 548, { durata: 1500, arc: 0, easing: 'ease-out' });
    const vorba = J.spune('mos1');
    await J.pauza(4300);
    farfurie.innerHTML = G.farfurie([null, fursecuri[1], fursecuri[2]]);
    pahar.innerHTML = G.pahar(0.3);
    J.audio.sfx('pop');
    J.sare(mos);
    await vorba;
    await J.spune('mos2');

    /* 5. diploma de „Spiriduș de onoare” */
    J.zboaraLa(mos, 1420, 560, { durata: 800, arc: 0 });
    const globuri = G.CULORI_GLOB.slice(0, Math.max(1, J.stare.globuri))
      .map((c) => '<div style="width:104px;height:122px">' + G.glob(c) + '</div>')
      .join('');
    const dulciuri = fursecuri
      .map((f) => '<div style="width:128px;height:128px">' + G.fursec(f.forma, { copt: true, glazura: f.glazura, bomboane: f.bomboane }) + '</div>')
      .join('');
    const diploma = J.pune(
      e,
      '<h1>DIPLOMĂ</h1><h2>Spiriduș de onoare</h2>' +
        '<div class="rand">' + globuri + '</div>' +
        '<div class="rand">' + dulciuri + '</div>' +
        '<div class="semnatura semnatura-stanga">Spiridușul Fulg</div><div class="semnatura">Moș Crăciun</div>',
      { x: 290, y: 46, w: 960, h: 690, cls: 'diploma', z: 4 }
    );
    diploma.querySelectorAll('svg').forEach((s) => {
      s.style.width = '100%';
      s.style.height = '100%';
    });
    J.audio.sfx('fanfara');
    await J.apare(diploma, 700);
    J.sclipiri(770, 380, 30, { raza: 520 });

    const btn = J.pune(e, G.play(), { tag: 'button', cls: 'btn-verde', x: 680, y: 628, w: 180, h: 180, z: 5 });
    btn.dataset.rol = 'din-nou';
    J.apare(btn);
    J.straluceste(btn);
    J.arataMana(btn);
    J.instructiune('f4');
    J.arataRepeta(true);
    await J.asteaptaApasare(btn);
    J.taci();
    J.faraInstructiune();
    J.ascundeMana();
    J.audio.sfx('clopotei');
  };
})();
