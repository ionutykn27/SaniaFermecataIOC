/* Motorul jocului: scena scalabilă, apăsări (mouse + touch), animații, narațiune,
 * alegeri cu ajutor progresiv și elementele care rămân pe toate ecranele. */
(function () {
  'use strict';

  const J = (window.J = {});
  const param = new URLSearchParams(location.search);

  J.rapid = param.has('rapid'); // mod de test: fără așteptări și fără sunet
  J.deLa = param.get('de-la'); // pornește direct de la un anumit ecran
  J.pasBucatarie = parseInt(param.get('pas') || '1', 10);
  J.LATIME = 1600;
  J.INALTIME = 900;
  J.blocat = false;

  const $ = (s) => document.querySelector(s);
  J.$ = $;
  const scena = (J.scena = $('#scena'));
  const ecran = (J.ecran = $('#ecran'));
  const fx = (J.fx = $('#fx'));
  const cortina = $('#cortina');
  const mana = $('#mana');
  const btnRepeta = (J.btnRepeta = $('#btn-repeta'));
  const subtitrare = $('#subtitrare');
  const ghid = $('#ghid');
  const bradProgres = $('#brad-progres');
  const reteta = $('#reteta');

  /* ------------------------------------------------------------------ */
  /* Starea jocului                                                      */
  /* ------------------------------------------------------------------ */
  J.stareNoua = function () {
    J.stare = { globuri: 0, stea: false, fursecuri: [] };
  };
  J.stareNoua();

  function citestePref(cheie, implicit) {
    try {
      const v = localStorage.getItem('sania.' + cheie);
      return v === null ? implicit : v === '1';
    } catch (e) {
      return implicit;
    }
  }
  function scriePref(cheie, valoare) {
    try {
      localStorage.setItem('sania.' + cheie, valoare ? '1' : '0');
    } catch (e) {
      /* fără stocare locală: nu e o problemă */
    }
  }
  J.pref = {
    muzica: citestePref('muzica', true),
    subtitrari: citestePref('subtitrari', true)
  };

  /* ------------------------------------------------------------------ */
  /* Scena se potrivește pe orice ecran (16:9, cu benzi dacă e nevoie)   */
  /* ------------------------------------------------------------------ */
  function potriveste() {
    const s = Math.min(window.innerWidth / J.LATIME, window.innerHeight / J.INALTIME);
    scena.style.transform = 'translate(-50%, -50%) scale(' + s + ')';
  }
  window.addEventListener('resize', potriveste);
  window.addEventListener('orientationchange', potriveste);
  potriveste();

  /* Comportamente de browser care încurcă un copil */
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('dragstart', (e) => e.preventDefault());
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener(
    'touchmove',
    (e) => {
      if (!e.target.closest || !e.target.closest('#meniu-adult')) e.preventDefault();
    },
    { passive: false }
  );
  document.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) e.preventDefault();
    },
    { passive: false }
  );

  /* ------------------------------------------------------------------ */
  /* „Epoca”: când jocul se ia de la capăt, firul vechi se oprește       */
  /* ------------------------------------------------------------------ */
  let epoca = 0;
  class Anulat extends Error {
    constructor() {
      super('joc repornit');
      this.name = 'Anulat';
    }
  }
  J.Anulat = Anulat;

  /* O promisiune care poate fi lăsată „neașteptată” fără să producă erori la repornire. */
  function tine(p) {
    p.catch(() => {});
    return p;
  }
  J.tine = tine;

  function paza() {
    const e = epoca;
    return function (valoare) {
      if (e !== epoca) throw new Anulat();
      return valoare;
    };
  }
  window.addEventListener('unhandledrejection', (ev) => {
    if (ev.reason instanceof Anulat) ev.preventDefault();
  });

  J.pauza = function (ms) {
    const v = paza();
    return tine(new Promise((r) => setTimeout(r, J.rapid ? Math.min(ms, 5) : ms)).then(v));
  };

  /* ------------------------------------------------------------------ */
  /* Elemente                                                            */
  /* ------------------------------------------------------------------ */
  /* Pune pe scenă un element poziționat (coordonate în unitățile scenei 1600x900). */
  J.pune = function (parinte, continut, o) {
    o = o || {};
    const e = document.createElement(o.tag || 'div');
    if (o.tag === 'button') {
      e.type = 'button';
      e.tabIndex = -1;
    }
    e.className = 'ob ' + (o.cls || '');
    if (o.x != null) e.style.left = o.x + 'px';
    if (o.y != null) e.style.top = o.y + 'px';
    if (o.w != null) e.style.width = o.w + 'px';
    if (o.h != null) e.style.height = o.h + 'px';
    if (o.z != null) e.style.zIndex = o.z;
    e.innerHTML = continut || '';
    parinte.appendChild(e);
    return e;
  };

  /* Centrul și mărimea unui element, în unitățile scenei. */
  J.centru = function (el) {
    const r = el.getBoundingClientRect();
    const s = scena.getBoundingClientRect();
    const k = J.LATIME / s.width;
    return {
      x: (r.left + r.width / 2 - s.left) * k,
      y: (r.top + r.height / 2 - s.top) * k,
      w: r.width * k,
      h: r.height * k
    };
  };

  J.amesteca = function (lista) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  /* ------------------------------------------------------------------ */
  /* Apăsări: același cod pentru mouse, deget și creion                  */
  /* ------------------------------------------------------------------ */
  J.laApasare = function (el, fn) {
    const ruleaza = (ev) => {
      const r = fn(ev);
      if (r && r.catch) {
        r.catch((err) => {
          if (err instanceof Anulat) return;
          console.error(err);
          window.__eroareJoc = String((err && err.stack) || err);
        });
      }
    };
    el.addEventListener('pointerup', (ev) => {
      if (ev.isPrimary === false) return; // a doua mână / palma
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      ev.preventDefault();
      ruleaza(ev);
    });
    el.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        ruleaza(ev);
      }
    });
  };

  J.asteaptaApasare = function (el) {
    const v = paza();
    return tine(new Promise((rezolva) => {
      let gata = false;
      J.laApasare(el, () => {
        if (gata || J.blocat) return;
        gata = true;
        rezolva();
      });
    }).then(v));
  };

  /* ------------------------------------------------------------------ */
  /* Animații                                                            */
  /* ------------------------------------------------------------------ */
  J.anim = function (el, cadre, o) {
    const v = paza();
    const opt = Object.assign({ duration: 600, easing: 'ease-in-out', fill: 'forwards' }, o || {});
    const final = opt.final;
    delete opt.final;
    if (J.rapid) {
      opt.duration = 1;
      opt.delay = 0;
    }
    let a;
    try {
      a = el.animate(cadre, opt);
    } catch (e) {
      return tine(Promise.resolve().then(v));
    }
    const gata = () => {
      if (final) {
        Object.assign(el.style, final);
        try {
          a.cancel();
        } catch (e) {
          /* deja terminată */
        }
      }
    };
    return tine(a.finished.then(gata, gata).then(v));
  };

  /* Mută un element astfel încât centrul lui să ajungă în (x, y), pe un arc. */
  J.zboaraLa = function (el, x, y, o) {
    o = o || {};
    const l0 = parseFloat(el.style.left) || 0;
    const t0 = parseFloat(el.style.top) || 0;
    const w = parseFloat(el.style.width) || 0;
    const h = parseFloat(el.style.height) || 0;
    const l1 = x - w / 2;
    const t1 = y - h / 2;
    const arc = o.arc == null ? 90 : o.arc;
    const s0 = el._scara || 1;
    const s1 = o.scara == null ? s0 : o.scara;
    const r0 = el._rot || 0;
    const r1 = o.rot || 0;
    const tr = (s, r) => 'scale(' + s + ') rotate(' + r + 'deg)';
    const cadre = [
      { left: l0 + 'px', top: t0 + 'px', transform: tr(s0, r0) },
      { left: (l0 + l1) / 2 + 'px', top: (t0 + t1) / 2 - arc + 'px', transform: tr((s0 + s1) / 2, (r0 + r1) / 2) },
      { left: l1 + 'px', top: t1 + 'px', transform: tr(s1, r1) }
    ];
    el._scara = s1;
    el._rot = r1;
    return J.anim(el, cadre, {
      duration: o.durata || 800,
      easing: o.easing || 'ease-in-out',
      final: { left: l1 + 'px', top: t1 + 'px', transform: tr(s1, r1) }
    });
  };

  J.sare = function (el) {
    return J.anim(
      el,
      [
        { transform: 'translateY(0) scale(1)' },
        { transform: 'translateY(-34px) scale(1.08)' },
        { transform: 'translateY(0) scale(1)' }
      ],
      { duration: 420, fill: 'none' }
    );
  };

  J.scutura = function (el) {
    return J.anim(
      el,
      [
        { transform: 'translateX(0) rotate(0)' },
        { transform: 'translateX(-18px) rotate(-7deg)' },
        { transform: 'translateX(16px) rotate(6deg)' },
        { transform: 'translateX(-10px) rotate(-4deg)' },
        { transform: 'translateX(0) rotate(0)' }
      ],
      { duration: 520, fill: 'none' }
    );
  };

  J.apare = function (el, durata) {
    return J.anim(
      el,
      [
        { transform: 'scale(0.2)', opacity: 0 },
        { transform: 'scale(1.12)', opacity: 1, offset: 0.7 },
        { transform: 'scale(1)', opacity: 1 }
      ],
      { duration: durata || 450, fill: 'none', easing: 'ease-out' }
    );
  };

  J.dispare = function (el, durata) {
    return J.anim(el, [{ opacity: 1 }, { opacity: 0, transform: 'scale(0.6)' }], {
      duration: durata || 350,
      final: { opacity: '0', pointerEvents: 'none' }
    });
  };

  /* Steluțe (sau inimioare) care sar dintr-un punct: „praful magic”. */
  const FORME_FX = {
    stea: 'M12 1.5l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.6 5.7 21.1 7 14 1.8 9l7.1-.9z',
    inima: 'M12 21C3 14 2 9 5 6c2.500-2.500 5.500-1 7 1.500C13.500 5 16.500 3.500 19 6c3 3 2 8-7 15z'
  };
  J.sclipiri = function (x, y, n, o) {
    if (J.rapid) return;
    o = o || {};
    const culori = o.culori || ['#ffe36e', '#fff6c9', '#ffd23f', '#ffffff', '#ffb3d1'];
    const raza = o.raza || 150;
    for (let i = 0; i < (n || 10); i++) {
      const p = document.createElement('div');
      p.className = 'particula';
      const m = 18 + Math.random() * 26;
      p.style.left = x - m / 2 + 'px';
      p.style.top = y - m / 2 + 'px';
      p.style.width = p.style.height = m + 'px';
      p.innerHTML =
        '<svg viewBox="0 0 24 24"><path d="' +
        FORME_FX[o.forma || 'stea'] +
        '" fill="' +
        culori[i % culori.length] +
        '"/></svg>';
      fx.appendChild(p);
      const unghi = Math.random() * Math.PI * 2;
      const d = raza * (0.4 + Math.random() * 0.6);
      const dx = Math.cos(unghi) * d;
      const dy = Math.sin(unghi) * d - 40;
      p.animate(
        [
          { transform: 'translate(0,0) scale(0.2) rotate(0deg)', opacity: 0 },
          { transform: 'translate(' + dx * 0.6 + 'px,' + dy * 0.6 + 'px) scale(1) rotate(120deg)', opacity: 1, offset: 0.35 },
          { transform: 'translate(' + dx + 'px,' + (dy + 50) + 'px) scale(0.3) rotate(260deg)', opacity: 0 }
        ],
        { duration: 900 + Math.random() * 700, delay: Math.random() * 250, easing: 'ease-out', fill: 'both' }
      ).onfinish = () => p.remove();
    }
  };

  /* O dâră de praf magic de la un punct la altul. */
  J.prafMagic = function (x0, y0, x1, y1) {
    return tine(
      (async () => {
        if (J.rapid) return;
        const pasi = 7;
        for (let i = 0; i <= pasi; i++) {
          const t = i / pasi;
          J.sclipiri(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 120, 3, { raza: 60 });
          await J.pauza(70);
        }
        J.sclipiri(x1, y1, 18, { raza: 220 });
      })()
    );
  };

  /* ------------------------------------------------------------------ */
  /* Strălucirea și mânuța care arată unde se apasă                      */
  /* ------------------------------------------------------------------ */
  J.straluceste = function (el, da) {
    el.classList.toggle('straluceste', da !== false);
  };

  J.arataMana = function (el) {
    const c = J.centru(el);
    const spreColt = c.x > 1280 && c.y > 640; // ținta e în colțul din dreapta-jos
    mana.classList.toggle('intoarsa', spreColt);
    if (spreColt) {
      mana.style.left = c.x - c.w * 0.3 - 130 + 'px';
      mana.style.top = c.y - c.h * 0.3 - 150 + 'px';
    } else {
      mana.style.left = c.x + Math.min(c.w * 0.18, 60) + 'px';
      mana.style.top = c.y + Math.min(c.h * 0.2, 70) + 'px';
    }
    mana.classList.remove('ascuns');
  };
  J.ascundeMana = function () {
    mana.classList.add('ascuns');
  };

  /* ------------------------------------------------------------------ */
  /* Narațiune, subtitrare, instrucțiunea curentă și butonul de repetare */
  /* ------------------------------------------------------------------ */
  let nrVorbire = 0;
  let instrCurenta = null;
  J.repetaDezactivat = false;

  J.spune = function (id) {
    const v = paza();
    const eu = ++nrVorbire;
    const intrare = window.TEXTE[id];
    if (!intrare) {
      console.warn('Text lipsă:', id);
      return Promise.resolve(true);
    }
    subtitrare.textContent = intrare[1];
    subtitrare.classList.toggle('ascuns', !J.pref.subtitrari);
    document.body.classList.remove('vorbeste-fulg', 'vorbeste-mos');
    document.body.classList.add('vorbeste-' + intrare[0]);
    return tine(
      J.audio.spune(id).then((complet) => {
        if (eu === nrVorbire) {
          document.body.classList.remove('vorbeste-fulg', 'vorbeste-mos');
          subtitrare.classList.add('ascuns');
        }
        v();
        return complet;
      })
    );
  };

  J.taci = function () {
    J.audio.taci();
  };

  /* Spune o instrucțiune și o ține minte pentru butonul de repetare. */
  J.instructiune = function (id) {
    instrCurenta = id;
    J.arataRepeta(true);
    return J.spune(id);
  };
  J.faraInstructiune = function () {
    instrCurenta = null;
  };

  J.arataRepeta = function (da) {
    btnRepeta.classList.toggle('ascuns', !da);
  };

  J.laApasare(btnRepeta, () => {
    if (J.blocat || J.repetaDezactivat || !instrCurenta) return;
    if (J.audio.vorbeste()) return; // naratorul vorbește deja
    J.anim(btnRepeta, [{ transform: 'scale(1)' }, { transform: 'scale(0.88)' }, { transform: 'scale(1)' }], {
      duration: 220,
      fill: 'none'
    });
    J.spune(instrCurenta);
  });

  /* Reamintire blândă dacă nu se întâmplă nimic o vreme (fără limită de timp). */
  J.inactivitate = function (id, secunde) {
    let tmr = null;
    let ramase = 2;
    const e = epoca;
    const obj = {
      reia() {
        clearTimeout(tmr);
        if (J.rapid || ramase <= 0) return;
        tmr = setTimeout(() => {
          if (e !== epoca || J.blocat) return;
          if (J.audio.vorbeste()) return obj.reia();
          ramase--;
          J.spune(id).then(obj.reia, () => {});
        }, (secunde || 22) * 1000);
      },
      opreste() {
        clearTimeout(tmr);
      }
    };
    obj.reia();
    return obj;
  };

  /* ------------------------------------------------------------------ */
  /* Alegerea cu ajutor progresiv                                        */
  /*   optiuni: [{ el, corect }]                                         */
  /*   instr: id-ul instrucțiunii, indiciu: id-ul indiciului             */
  /*   prima greșeală  -> încurajare + instrucțiunea din nou             */
  /*   a doua greșeală -> varianta corectă sclipește + indiciu           */
  /*   a treia greșeală-> rămân două variante, cea corectă e arătată     */
  /* ------------------------------------------------------------------ */
  J.alege = function (cfg) {
    const v = paza();
    const optiuni = cfg.optiuni;
    const corecta = optiuni.find((o) => o.corect);
    let greseli = 0;
    let ocupat = false;
    let terminat = false;
    let rezolva;
    const promisiune = new Promise((r) => (rezolva = r));

    optiuni.forEach((o) => {
      o.el.classList.remove('scos', 'sclipeste', 'evidentiat');
      o.el.dataset.corect = o.corect ? '1' : '0';
    });
    if (cfg.tacut) {
      // instrucțiunea a fost deja spusă; rămâne disponibilă pe butonul de repetare
      instrCurenta = cfg.instr;
      J.arataRepeta(true);
    } else {
      J.instructiune(cfg.instr);
    }
    const inactiv = J.inactivitate(cfg.instr);

    optiuni.forEach((o) => {
      J.laApasare(o.el, async () => {
        if (terminat || ocupat || J.blocat || o.el.classList.contains('scos')) return;
        ocupat = true;
        inactiv.opreste();
        J.taci();

        if (o.corect) {
          terminat = true;
          J.ascundeMana();
          J.faraInstructiune();
          optiuni.forEach((x) => {
            x.el.classList.remove('sclipeste', 'evidentiat');
            delete x.el.dataset.corect;
          });
          J.audio.sfx('corect');
          rezolva(o);
          return;
        }

        greseli++;
        J.audio.sfx('boing');
        await J.scutura(o.el);
        if (greseli === 1) {
          await J.spune(cfg.gresit || 'gresit');
          ocupat = false;
          J.spune(cfg.instr);
        } else if (greseli === 2) {
          corecta.el.classList.add('sclipeste');
          J.audio.sfx('sclipire');
          await J.spune(cfg.indiciu);
          ocupat = false;
        } else {
          const gresite = optiuni.filter((x) => !x.corect && !x.el.classList.contains('scos'));
          gresite.slice(1).forEach((x) => x.el.classList.add('scos'));
          corecta.el.classList.remove('sclipeste');
          corecta.el.classList.add('evidentiat');
          J.arataMana(corecta.el);
          J.audio.sfx('sclipire');
          await J.spune('ajutor');
          ocupat = false;
        }
        inactiv.reia();
      });
    });

    return tine(promisiune.then(v));
  };

  /* ------------------------------------------------------------------ */
  /* Trecerea între ecrane                                               */
  /* ------------------------------------------------------------------ */
  J.schimbaEcran = async function (construieste) {
    J.blocat = true;
    cortina.classList.add('inchisa');
    await J.pauza(380);
    J.ascundeMana();
    fx.innerHTML = '';
    ecran.innerHTML = '';
    ecran.className = '';
    construieste(ecran);
    cortina.classList.remove('inchisa');
    await J.pauza(380);
    J.blocat = false;
  };

  J.fundal = function (e, svg) {
    const f = document.createElement('div');
    f.className = 'fundal';
    f.innerHTML = svg;
    e.appendChild(f);
    return f;
  };

  /* ------------------------------------------------------------------ */
  /* Elemente permanente: spiridușul-ghid, bradul cu globuri, rețeta     */
  /* ------------------------------------------------------------------ */
  J.arataGhid = function (da) {
    if (da && !ghid.firstChild) ghid.innerHTML = J.g.spiridus();
    ghid.classList.toggle('ascuns', !da);
  };

  const CUTIE_BRAD = { x: 18, y: 14, w: 176, h: 222 };
  J.brad = {
    arata(da) {
      bradProgres.classList.toggle('ascuns', !da);
      if (da) this.deseneaza();
    },
    deseneaza() {
      bradProgres.innerHTML = J.g.bradProgres(J.stare.globuri, J.stare.stea);
    },
    pozitie(i) {
      const s = J.g.SLOTURI_BRAD[i];
      return { x: CUTIE_BRAD.x + (s[0] * CUTIE_BRAD.w) / 170, y: CUTIE_BRAD.y + (s[1] * CUTIE_BRAD.h) / 215 };
    }
  };

  /* Un glob apare lângă `sursa` și zboară în brad. */
  J.daGlob = async function (sursa, o) {
    o = o || {};
    const i = J.stare.globuri;
    const c = J.centru(sursa);
    const glob = J.pune(fx, J.g.glob(J.g.CULORI_GLOB[i % J.g.CULORI_GLOB.length]), {
      x: c.x - 55,
      y: c.y - 64,
      w: 110,
      h: 128
    });
    J.audio.sfx('sclipire');
    J.sclipiri(c.x, c.y, 12);
    await J.apare(glob, 500);
    const vorba = o.faraText ? Promise.resolve() : J.spune(i === 0 ? 'glob1' : 'glob');
    await J.pauza(350);
    const p = J.brad.pozitie(i);
    await J.zboaraLa(glob, p.x, p.y, { scara: 0.26, durata: 1400, arc: 170 });
    glob.remove();
    J.stare.globuri = i + 1;
    J.brad.deseneaza();
    J.audio.sfx('ding');
    J.sclipiri(p.x, p.y, 10, { raza: 90 });
    await vorba;
    await J.pauza(500);
  };

  /* Rețeta în desene (pașii din bucătărie) */
  J.reteta = {
    arata(da) {
      reteta.classList.toggle('ascuns', !da);
    },
    deseneaza(curent, terminati) {
      reteta.innerHTML = J.g.reteta(curent, terminati);
    },
    pozitie(k) {
      // centrul pasului k (0..3) în unitățile scenei
      return { x: 400 + 100 + k * 200, y: 14 + 55 };
    }
  };

  J.uiJoc = function (o) {
    o = o || {};
    J.arataGhid(!!o.ghid);
    J.brad.arata(!!o.brad);
    J.reteta.arata(!!o.reteta);
    J.arataRepeta(!!o.repeta);
  };

  /* ------------------------------------------------------------------ */
  /* Ecran complet                                                       */
  /* ------------------------------------------------------------------ */
  J.ecranComplet = function (comuta) {
    const d = document;
    const el = d.documentElement;
    try {
      if (d.fullscreenElement || d.webkitFullscreenElement) {
        if (comuta) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
        return;
      }
      const cere = el.requestFullscreen || el.webkitRequestFullscreen;
      if (cere) {
        const p = cere.call(el);
        if (p && p.catch) p.catch(() => {});
      }
    } catch (e) {
      /* unele browsere nu permit ecran complet: jocul merge și așa */
    }
  };

  /* Pe tablete, ecranul nu trebuie să se stingă în timpul poveștii (când nu atinge nimeni ecranul). */
  let blocareEcran = null;
  J.tineEcranulAprins = function () {
    try {
      if (!navigator.wakeLock || blocareEcran) return;
      navigator.wakeLock.request('screen').then(
        (b) => {
          blocareEcran = b;
          b.addEventListener('release', () => (blocareEcran = null));
        },
        () => {}
      );
    } catch (e) {
      /* nu toate browserele au această funcție */
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && J.pasCurent && J.pasCurent !== 'start') J.tineEcranulAprins();
  });

  /* ------------------------------------------------------------------ */
  /* Meniul pentru adulți (butonul din colț, ținut apăsat 2 secunde)     */
  /* ------------------------------------------------------------------ */
  const btnAdult = $('#btn-adult');
  const meniu = $('#meniu-adult');
  let tmrAdult = null;

  function actualizeazaMeniu() {
    meniu.querySelector('[data-act="muzica"]').textContent = 'Muzică: ' + (J.pref.muzica ? 'pornită' : 'oprită');
    meniu.querySelector('[data-act="subtitrari"]').textContent =
      'Subtitrări: ' + (J.pref.subtitrari ? 'pornite' : 'oprite');
  }
  function deschideMeniu() {
    actualizeazaMeniu();
    J.blocat = true;
    J.audio.suspenda(true);
    meniu.classList.remove('ascuns');
  }
  function inchideMeniu() {
    meniu.classList.add('ascuns');
    J.blocat = false;
    J.audio.suspenda(false);
  }
  btnAdult.addEventListener('pointerdown', () => {
    btnAdult.classList.add('tinut');
    clearTimeout(tmrAdult);
    tmrAdult = setTimeout(() => {
      btnAdult.classList.remove('tinut');
      deschideMeniu();
    }, 2000);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((n) =>
    btnAdult.addEventListener(n, () => {
      clearTimeout(tmrAdult);
      btnAdult.classList.remove('tinut');
    })
  );
  meniu.addEventListener('click', (ev) => {
    const act = ev.target && ev.target.getAttribute && ev.target.getAttribute('data-act');
    if (!act) return;
    if (act === 'continua') inchideMeniu();
    if (act === 'restart') {
      inchideMeniu();
      J.repornire();
    }
    if (act === 'muzica') {
      J.pref.muzica = !J.pref.muzica;
      scriePref('muzica', J.pref.muzica);
      J.audio.muzica(J.pref.muzica);
      actualizeazaMeniu();
    }
    if (act === 'subtitrari') {
      J.pref.subtitrari = !J.pref.subtitrari;
      scriePref('subtitrari', J.pref.subtitrari);
      if (!J.pref.subtitrari) subtitrare.classList.add('ascuns');
      actualizeazaMeniu();
    }
    if (act === 'ecran') J.ecranComplet(true);
    if (act === 'inchide') {
      window.close();
      setTimeout(() => {
        ev.target.textContent = 'Închide fereastra cu Alt + F4';
      }, 300);
    }
  });

  /* Scurtături pentru adult / prezentare: Esc = meniu, N = sari peste replica curentă */
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if (meniu.classList.contains('ascuns')) deschideMeniu();
      else inchideMeniu();
    }
    if ((ev.key === 'n' || ev.key === 'N') && meniu.classList.contains('ascuns')) J.taci();
  });

  /* ------------------------------------------------------------------ */
  /* Pornirea și repornirea jocului                                      */
  /* ------------------------------------------------------------------ */
  J.repornire = function (deLa) {
    epoca++;
    J.audio.taci();
    J.blocat = false;
    J.repetaDezactivat = false;
    instrCurenta = null;
    cortina.classList.remove('inchisa');
    document.body.classList.remove('vorbeste-fulg', 'vorbeste-mos');
    subtitrare.classList.add('ascuns');
    J.ascundeMana();
    fx.innerHTML = '';
    J.stareNoua();
    J.joc(deLa).catch((err) => {
      if (!(err instanceof Anulat)) {
        console.error(err);
        window.__eroareJoc = String((err && err.stack) || err);
      }
    });
  };
})();
