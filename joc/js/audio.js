/* Sunetul jocului.
 *  - narațiunea: fișiere mp3 locale (audio/voce/<id>.mp3)
 *  - efectele și muzica de fundal: sintetizate cu Web Audio, deci nu au nevoie
 *    de niciun fișier și de nicio conexiune la internet. */
(function () {
  'use strict';
  const J = window.J;
  const A = (J.audio = {});

  let ctx = null;
  let master = null;
  let gMuzica = null;
  let gSfx = null;
  const VOL_MUZICA = 0.34;
  const VOL_MUZICA_SUB_VOCE = 0.09;

  A.porneste = function () {
    if (J.rapid) return;
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
    } catch (e) {
      ctx = null;
      return;
    }
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
    gMuzica = ctx.createGain();
    gMuzica.gain.value = 0;
    gMuzica.connect(master);
    gSfx = ctx.createGain();
    gSfx.gain.value = 0.55;
    gSfx.connect(master);
  };

  /* ---------------------------------------------------------------- */
  /* Cărămizi de sunet                                                 */
  /* ---------------------------------------------------------------- */
  function ton(dest, f, t0, durata, vol, tip, fFinal) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = tip || 'sine';
    o.frequency.setValueAtTime(f, t0);
    if (fFinal) o.frequency.exponentialRampToValueAtTime(fFinal, t0 + durata);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + durata);
    o.connect(g);
    g.connect(dest);
    o.start(t0);
    o.stop(t0 + durata + 0.05);
  }

  let bufZgomot = null;
  function zgomot(dest, t0, durata, vol, f0, f1, q) {
    if (!bufZgomot) {
      bufZgomot = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = bufZgomot.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = ctx.createBufferSource();
    s.buffer = bufZgomot;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = q || 1.2;
    f.frequency.setValueAtTime(f0, t0);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t0 + durata);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + durata * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + durata);
    s.connect(f);
    f.connect(g);
    g.connect(dest);
    s.start(t0);
    s.stop(t0 + durata + 0.05);
  }

  function clopotel(dest, t0, vol) {
    [2637, 3520, 4186, 5274].forEach((f, i) => ton(dest, f, t0, 0.22 + i * 0.03, vol / (i + 1), 'sine'));
  }

  /* ---------------------------------------------------------------- */
  /* Efecte sonore                                                     */
  /* ---------------------------------------------------------------- */
  const EFECTE = {
    clopotei(t) {
      for (let i = 0; i < 6; i++) clopotel(gSfx, t + i * 0.13, 0.22);
    },
    corect(t) {
      [784, 988, 1175, 1568].forEach((f, i) => ton(gSfx, f, t + i * 0.09, 0.5, 0.26, 'triangle'));
      clopotel(gSfx, t + 0.36, 0.2);
      clopotel(gSfx, t + 0.5, 0.16);
    },
    boing(t) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(260, t);
      o.frequency.exponentialRampToValueAtTime(520, t + 0.09);
      o.frequency.exponentialRampToValueAtTime(180, t + 0.38);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      o.connect(g);
      g.connect(gSfx);
      o.start(t);
      o.stop(t + 0.5);
    },
    pop(t) {
      ton(gSfx, 520, t, 0.14, 0.32, 'sine', 980);
    },
    pof(t) {
      ton(gSfx, 300, t, 0.2, 0.3, 'sine', 120);
      zgomot(gSfx, t, 0.14, 0.12, 900, 300);
    },
    plici(t) {
      ton(gSfx, 420, t, 0.16, 0.3, 'sine', 160);
      zgomot(gSfx, t + 0.02, 0.16, 0.14, 2200, 700);
    },
    whoosh(t) {
      zgomot(gSfx, t, 1.3, 0.3, 350, 2400, 0.8);
      for (let i = 0; i < 9; i++) clopotel(gSfx, t + 0.15 + i * 0.2, 0.12);
    },
    ding(t) {
      ton(gSfx, 1568, t, 1.1, 0.3, 'sine');
      ton(gSfx, 3136, t, 0.6, 0.1, 'sine');
    },
    sclipire(t) {
      [1319, 1568, 1976, 2637, 3136].forEach((f, i) => ton(gSfx, f, t + i * 0.06, 0.32, 0.16, 'sine'));
    },
    magie(t) {
      for (let i = 0; i < 12; i++) ton(gSfx, 900 + i * 190 + Math.random() * 60, t + i * 0.07, 0.4, 0.11, 'sine');
      zgomot(gSfx, t, 1.0, 0.05, 5000, 9000, 3);
    },
    tel(t) {
      for (let i = 0; i < 7; i++) zgomot(gSfx, t + i * 0.2, 0.17, 0.16, 1400 + (i % 2) * 700, 900, 2);
    },
    sucitor(t) {
      for (let i = 0; i < 3; i++) zgomot(gSfx, t + i * 0.5, 0.45, 0.12, 300, 700, 1);
    },
    curge(t) {
      zgomot(gSfx, t, 1.5, 0.16, 900, 2200, 4);
      ton(gSfx, 300, t, 1.5, 0.08, 'sine', 620);
    },
    clic(t) {
      ton(gSfx, 1400, t, 0.05, 0.25, 'square');
    },
    fanfara(t) {
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => ton(gSfx, f, t + i * 0.14, 0.55, 0.24, 'triangle'));
      for (let i = 0; i < 8; i++) clopotel(gSfx, t + 0.2 + i * 0.16, 0.14);
    }
  };

  A.sfx = function (nume) {
    if (J.rapid || !ctx || !EFECTE[nume]) return;
    try {
      EFECTE[nume](ctx.currentTime + 0.01);
    } catch (e) {
      /* un efect ratat nu oprește jocul */
    }
  };

  /* ---------------------------------------------------------------- */
  /* Muzica de fundal: cutiuță muzicală cu colinde din domeniul public */
  /* ---------------------------------------------------------------- */
  const SEMITON = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function frecventa(nota) {
    const m = /^([A-G])([b#]?)(\d)$/.exec(nota);
    if (!m) return 0;
    const s = SEMITON[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (parseInt(m[3], 10) - 4) * 12 - 9;
    return 440 * Math.pow(2, s / 12);
  }
  function melodie(text) {
    return text
      .trim()
      .split(/\s+/)
      .map((p) => {
        const [n, d] = p.split(':');
        return [frecventa(n), parseFloat(d)];
      });
  }
  const COLINDE = [
    {
      // Jingle Bells (refren)
      tempo: 132,
      note: melodie(
        'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 ' +
          'F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 ' +
          'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 ' +
          'F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4 -:4'
      )
    },
    {
      // O, brad frumos (O Tannenbaum)
      tempo: 96,
      note: melodie(
        'C5:1 F5:.75 F5:.25 F5:1.5 G5:.5 A5:.75 A5:.25 A5:1.5 A5:.5 G5:.5 A5:.5 Bb5:1 E5:1 G5:1 F5:2 ' +
          'C5:1 F5:.75 F5:.25 F5:1.5 G5:.5 A5:.75 A5:.25 A5:1.5 A5:.5 G5:.5 A5:.5 Bb5:1 E5:1 G5:1 F5:2 ' +
          'C6:.5 C6:.5 A5:.5 D6:1.5 C6:.5 C6:.5 Bb5:.5 Bb5:1.5 Bb5:.5 Bb5:.5 G5:.5 C6:1.5 Bb5:.5 Bb5:.5 A5:.5 A5:1.5 ' +
          'C5:.5 F5:.75 F5:.25 F5:1.5 G5:.5 A5:.75 A5:.25 A5:1.5 A5:.5 G5:.5 A5:.5 Bb5:1 E5:1 G5:1 F5:3 -:3'
      )
    },
    {
      // Noapte de vis (Stille Nacht)
      tempo: 92,
      note: melodie(
        'G5:1.5 A5:.5 G5:1 E5:3 G5:1.5 A5:.5 G5:1 E5:3 D6:2 D6:1 B5:3 C6:2 C6:1 G5:3 ' +
          'A5:2 A5:1 C6:1.5 B5:.5 A5:1 G5:1.5 A5:.5 G5:1 E5:3 ' +
          'A5:2 A5:1 C6:1.5 B5:.5 A5:1 G5:1.5 A5:.5 G5:1 E5:3 ' +
          'D6:2 D6:1 F6:1.5 D6:.5 B5:1 C6:3 E6:3 C6:1 G5:1 E5:1 G5:1.5 F5:.5 D5:1 C5:5 -:4'
      )
    }
  ];

  let muzicaActiva = false;
  let tmrMuzica = null;
  let iColind = 0;
  let iNota = 0;
  let tUrmator = 0;

  function notaCutiuta(f, t, durata) {
    const lung = Math.min(2.2, 0.9 + durata * 0.5);
    ton(gMuzica, f, t, lung, 0.2, 'sine');
    ton(gMuzica, f * 2, t, lung * 0.5, 0.05, 'sine');
    ton(gMuzica, f * 4, t, 0.12, 0.018, 'sine');
  }

  function programeazaMuzica() {
    if (!ctx || !muzicaActiva) return;
    if (ctx.state !== 'running') return;
    if (tUrmator < ctx.currentTime) tUrmator = ctx.currentTime + 0.1;
    while (tUrmator < ctx.currentTime + 0.7) {
      const colind = COLINDE[iColind];
      const [f, bataie] = colind.note[iNota];
      const durata = (bataie * 60) / colind.tempo;
      if (f) notaCutiuta(f, tUrmator, durata);
      tUrmator += durata;
      iNota++;
      if (iNota >= colind.note.length) {
        iNota = 0;
        iColind = (iColind + 1) % COLINDE.length;
      }
    }
  }

  A.muzica = function (da) {
    if (J.rapid || !ctx) return;
    da = da && J.pref.muzica;
    muzicaActiva = !!da;
    clearInterval(tmrMuzica);
    const acum = ctx.currentTime;
    gMuzica.gain.cancelScheduledValues(acum);
    gMuzica.gain.setTargetAtTime(da ? (curent ? VOL_MUZICA_SUB_VOCE : VOL_MUZICA) : 0, acum, 0.3);
    if (da) tmrMuzica = setInterval(programeazaMuzica, 200);
  };

  function sopteste(da) {
    // muzica se aude mai încet cât vorbește naratorul
    if (!ctx || !muzicaActiva) return;
    gMuzica.gain.setTargetAtTime(da ? VOL_MUZICA_SUB_VOCE : VOL_MUZICA, ctx.currentTime, da ? 0.12 : 0.5);
  }

  /* ---------------------------------------------------------------- */
  /* Narațiunea                                                        */
  /* ---------------------------------------------------------------- */
  const clipuri = {};
  let curent = null;

  function clip(id) {
    if (!clipuri[id]) {
      const a = new Audio();
      a.preload = 'auto';
      a.src = 'audio/voce/' + id + '.mp3';
      clipuri[id] = a;
    }
    return clipuri[id];
  }

  A.preincarca = function () {
    if (J.rapid) return;
    Object.keys(window.TEXTE).forEach((id, i) => setTimeout(() => clip(id), 40 * i));
  };

  A.vorbeste = function () {
    return !!curent;
  };

  /* Redă o replică. Promisiunea se rezolvă cu true dacă s-a terminat, false dacă a fost întreruptă. */
  A.spune = function (id) {
    A.taci();
    return new Promise((rezolva) => {
      let gata = false;
      let tmr = null;
      const eu = { a: null, termina: null };
      const termina = (complet) => {
        if (gata) return;
        gata = true;
        clearTimeout(tmr);
        if (eu.a) {
          eu.a.onended = null;
          eu.a.onerror = null;
        }
        if (curent === eu) {
          curent = null;
          sopteste(false);
        }
        rezolva(complet);
      };
      eu.termina = termina;
      curent = eu;

      if (J.rapid) {
        tmr = setTimeout(() => termina(true), 2);
        return;
      }

      const text = (window.TEXTE[id] || ['', ''])[1];
      const rezerva = () => {
        // fără fișier audio (sau redarea e blocată): încercăm vocea sistemului, altfel doar așteptăm
        if (gata) return;
        const durata = 900 + text.length * 70;
        try {
          const voci = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
          const ro = voci.find((v) => /^ro/i.test(v.lang));
          if (ro) {
            const u = new SpeechSynthesisUtterance(text);
            u.voice = ro;
            u.lang = 'ro-RO';
            u.rate = 0.9;
            u.onend = () => termina(true);
            u.onerror = () => {};
            window.speechSynthesis.speak(u);
          }
        } catch (e) {
          /* fără voce de sistem */
        }
        clearTimeout(tmr);
        tmr = setTimeout(() => termina(true), durata);
      };

      sopteste(true);
      const a = clip(id);
      eu.a = a;
      a.onended = () => termina(true);
      a.onerror = rezerva;
      try {
        a.currentTime = 0;
      } catch (e) {
        /* încă neîncărcat */
      }
      tmr = setTimeout(() => termina(true), 40000); // plasă de siguranță
      const p = a.play();
      if (p && p.catch) p.catch(rezerva);
    });
  };

  A.taci = function () {
    if (!curent) return;
    const c = curent;
    try {
      if (c.a) c.a.pause();
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (e) {
      /* nimic de oprit */
    }
    c.termina(false);
  };

  /* Pauză totală cât e deschis meniul pentru adulți. */
  A.suspenda = function (da) {
    try {
      if (curent && curent.a) {
        if (da) curent.a.pause();
        else if (curent.a.paused && !curent.a.ended) {
          const p = curent.a.play();
          if (p && p.catch) p.catch(() => {});
        }
      }
      if (ctx) {
        if (da) ctx.suspend();
        else ctx.resume();
      }
    } catch (e) {
      /* ignorăm */
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else ctx.resume();
  });
})();
