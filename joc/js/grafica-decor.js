/* Grafica jocului, partea 2: fundaluri, case, indicii, bucătărie, sufragerie. */
(function () {
  'use strict';
  const J = window.J;
  const G = J.g;
  const C = G.C;
  const svg = G.svg;
  const uid = G.uid;
  const formaEl = G.formaEl;
  const puncteStea = G.puncteStea;

  /* Numere „la întâmplare”, dar mereu aceleași (decorul nu se schimbă la fiecare desenare). */
  function sir(samanta) {
    let s = samanta || 1;
    return function () {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
  }

  const grup = (x, y, s, c) => '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' + c + '</g>';

  /* Un brăduț nins; (x, y) este baza trunchiului. */
  function pin(x, y, s, culoare) {
    const v = culoare || '#2f8f5d';
    return grup(
      x,
      y,
      s,
      '<rect x="-8" y="-22" width="16" height="26" fill="#7a4b2a"/>' +
        '<polygon points="0,-78 76,-12 -76,-12" fill="' + G.nuanta(v, 0.82) + '"/>' +
        '<polygon points="0,-116 60,-48 -60,-48" fill="' + G.nuanta(v, 0.92) + '"/>' +
        '<polygon points="0,-152 44,-86 -44,-86" fill="' + v + '"/>' +
        '<polygon points="0,-152 17,-126 0,-132 -17,-126" fill="#fff"/>' +
        '<path d="M-60 -48 q20 -8 30 0 q14 -8 30 0 q16 -8 30 0 q14 -8 30 0 l-12 -14 h-96z" fill="#fff" opacity=".9"/>' +
        '<path d="M-76 -12 q26 -10 38 0 q18 -10 38 0 q20 -10 38 0 q18 -10 38 0 l-12 -14 h-128z" fill="#fff" opacity=".9"/>'
    );
  }

  /* ------------------------------------------------------------------ */
  /* Ninsoare (elemente HTML animate din CSS)                            */
  /* ------------------------------------------------------------------ */
  G.fulgi = function (n) {
    const r = sir(11);
    let s = '<div class="fulgi">';
    for (let i = 0; i < (n || 26); i++) {
      const m = 5 + r() * 9;
      const d = 7 + r() * 9;
      s +=
        '<span class="fulg-n" style="left:' + (r() * 1600).toFixed(0) + 'px;width:' + m.toFixed(0) + 'px;height:' + m.toFixed(0) +
        'px;animation-duration:' + d.toFixed(1) + 's;animation-delay:-' + (r() * d).toFixed(1) + 's"></span>';
    }
    return s + '</div>';
  };

  /* ------------------------------------------------------------------ */
  /* Fundalul de iarnă, noaptea                                          */
  /* ------------------------------------------------------------------ */
  G.fundalNoapte = function (o) {
    o = o || {};
    const sol = o.sol || 540;
    const id = uid('cer');
    const r = sir(o.samanta || 7);
    let s =
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1a44"/><stop offset="1" stop-color="#4672c4"/></linearGradient></defs>' +
      '<rect width="1600" height="900" fill="url(#' + id + ')"/>';
    for (let i = 0; i < 80; i++) {
      s += '<circle cx="' + (r() * 1600).toFixed(0) + '" cy="' + (r() * (sol - 120)).toFixed(0) + '" r="' + (0.8 + r() * 2).toFixed(1) + '" fill="#fff" opacity="' + (0.4 + r() * 0.6).toFixed(2) + '"/>';
    }
    if (o.luna !== false) {
      const lx = o.lunaX || 1380;
      const ly = o.lunaY || 120;
      s += '<circle cx="' + lx + '" cy="' + ly + '" r="100" fill="#fff4c2" opacity=".14"/><circle cx="' + lx + '" cy="' + ly + '" r="62" fill="#fff4c2"/>' +
        '<circle cx="' + (lx - 20) + '" cy="' + (ly - 14) + '" r="11" fill="#f1e2a0"/><circle cx="' + (lx + 18) + '" cy="' + (ly + 20) + '" r="15" fill="#f1e2a0"/>';
    }

    if (o.tema === 'munte') {
      s +=
        '<polygon points="-60,' + (sol + 40) + ' 300,170 660,' + (sol + 40) + '" fill="#6b8bc7"/><polygon points="300,170 372,256 330,244 300,274 268,244 226,258" fill="#fff"/>' +
        '<polygon points="420,' + (sol + 40) + ' 820,110 1220,' + (sol + 40) + '" fill="#7d9dd6"/><polygon points="820,110 906,206 858,192 820,228 782,192 734,206" fill="#fff"/>' +
        '<polygon points="980,' + (sol + 40) + ' 1340,210 1700,' + (sol + 40) + '" fill="#6b8bc7"/><polygon points="1340,210 1404,288 1368,278 1340,306 1312,278 1276,288" fill="#fff"/>';
    } else if (o.tema === 'padure') {
      for (let x = -20; x < 1640; x += 62) s += pin(x + r() * 20, sol + 34, 1.1 + r() * 0.9, '#21486b');
    } else if (o.tema === 'oras') {
      let x = -10;
      while (x < 1620) {
        const w = 90 + r() * 90;
        const h = 150 + r() * 230;
        s += '<rect x="' + x.toFixed(0) + '" y="' + (sol + 30 - h).toFixed(0) + '" width="' + w.toFixed(0) + '" height="' + (h + 20).toFixed(0) + '" fill="#22316a"/>';
        for (let wy = sol + 30 - h + 22; wy < sol - 20; wy += 44) {
          for (let wx = x + 16; wx < x + w - 26; wx += 34) {
            if (r() > 0.45) s += '<rect x="' + wx.toFixed(0) + '" y="' + wy.toFixed(0) + '" width="16" height="22" rx="3" fill="#ffd96b" opacity="' + (0.6 + r() * 0.4).toFixed(2) + '"/>';
          }
        }
        x += w + 8;
      }
    } else if (o.tema === 'polar') {
      s +=
        '<path d="M-20 250 q260 -190 520 -60 q260 130 520 -40 q260 -150 620 20" fill="none" stroke="#6ff0b8" stroke-width="60" opacity=".22" stroke-linecap="round"/>' +
        '<path d="M-20 320 q300 -170 560 -50 q280 120 560 -30 q240 -120 540 30" fill="none" stroke="#b58cff" stroke-width="44" opacity=".2" stroke-linecap="round"/>' +
        '<polygon points="60,' + (sol + 30) + ' 150,' + (sol - 90) + ' 250,' + (sol + 30) + '" fill="#bcd9f5"/>' +
        '<polygon points="1240,' + (sol + 30) + ' 1380,' + (sol - 150) + ' 1470,' + (sol - 40) + ' 1560,' + (sol + 30) + '" fill="#bcd9f5"/>' +
        '<polygon points="1380,' + (sol - 150) + ' 1470,' + (sol - 40) + ' 1400,' + (sol + 30) + '" fill="#d7eafc"/>';
    }

    s +=
      '<path d="M0 ' + (sol + 20) + ' q400 -80 800 -24 q420 56 800 -36 V900 H0z" fill="#c9dcf5"/>' +
      '<path d="M0 ' + (sol + 62) + ' q300 -52 720 -14 q480 44 880 -30 V900 H0z" fill="#f1f7ff"/>' +
      '<path d="M120 ' + (sol + 190) + ' q160 -26 330 0 M900 ' + (sol + 250) + ' q180 -30 380 0 M520 ' + (sol + 310) + ' q120 -18 260 0" fill="none" stroke="#dbe8f8" stroke-width="8" stroke-linecap="round"/>';

    (o.brazi || []).forEach((b) => (s += pin(b[0], b[1], b[2] || 1)));
    return svg('0 0 1600 900', s, 'preserveAspectRatio="xMidYMid slice"');
  };

  /* ------------------------------------------------------------------ */
  /* Harta                                                               */
  /* ------------------------------------------------------------------ */
  G.fundalHarta = function (locuri) {
    let s =
      '<rect width="1600" height="900" fill="#e2f0fd"/>' +
      '<ellipse cx="300" cy="820" rx="520" ry="200" fill="#f7fbff"/><ellipse cx="1250" cy="120" rx="560" ry="190" fill="#f7fbff"/>' +
      '<ellipse cx="820" cy="560" rx="380" ry="150" fill="#f4f9ff"/><ellipse cx="1350" cy="820" rx="420" ry="150" fill="#d5e7f9"/>' +
      '<ellipse cx="420" cy="130" rx="330" ry="110" fill="#d5e7f9"/>' +
      /* munți */
      '<polygon points="560,250 680,90 800,250" fill="#9db6dc"/><polygon points="680,90 716,138 692,130 680,150 668,130 644,138" fill="#fff"/>' +
      '<polygon points="720,250 860,60 1000,250" fill="#b0c6e6"/><polygon points="860,60 902,118 874,108 860,132 846,108 818,118" fill="#fff"/>' +
      /* lac înghețat */
      '<ellipse cx="1010" cy="250" rx="0" ry="0"/>' +
      '<ellipse cx="1010" cy="800" rx="130" ry="46" fill="#bfe3f7"/><path d="M940 792 q30 -12 60 0 M1010 812 q30 -10 60 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>';

    [[330, 235, 0.7], [392, 258, 0.8], [560, 500, 0.66], [830, 250, 0.6], [1090, 300, 0.6], [1500, 330, 0.9], [1440, 300, 0.7], [268, 724, 0.8],
      [322, 756, 0.66], [700, 770, 0.8], [762, 796, 0.66], [1190, 800, 0.74], [1250, 776, 0.6], [1120, 190, 0.7], [1380, 206, 0.7]]
      .forEach((b) => (s += pin(b[0], b[1], b[2])));

    s += '<polyline points="' + locuri.map((l) => l.x + ',' + l.y).join(' ') + '" fill="none" stroke="#d99a3d" stroke-width="11" stroke-dasharray="2 27" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<rect x="8" y="8" width="1584" height="884" rx="34" fill="none" stroke="#c9a35e" stroke-width="12"/>';
    return svg('0 0 1600 900', s, 'preserveAspectRatio="xMidYMid slice"');
  };

  /* Medalionul unui loc de pe hartă. */
  G.iconLoc = function (tip) {
    let d = '';
    if (tip === 'atelier') {
      d =
        '<rect x="52" y="86" width="86" height="58" fill="' + C.rosu + '"/><polygon points="40,90 95,44 150,90" fill="#fff"/>' +
        '<rect x="84" y="108" width="24" height="36" rx="12" fill="#7a4528"/><rect x="58" y="100" width="18" height="18" rx="3" fill="#ffe9a8"/><rect x="116" y="100" width="18" height="18" rx="3" fill="#ffe9a8"/>' +
        '<polygon points="' + puncteStea(95, 40, 15, 7) + '" fill="' + C.galben + '"/>';
    } else if (tip === 'casuta') {
      d =
        '<g transform="translate(48,146) scale(0.42)">' + '<rect x="-8" y="-22" width="16" height="26" fill="#7a4b2a"/><polygon points="0,-78 76,-12 -76,-12" fill="#268a4e"/><polygon points="0,-116 60,-48 -60,-48" fill="#2e9e5b"/><polygon points="0,-152 44,-86 -44,-86" fill="#37b56a"/>' + '</g>' +
        '<rect x="68" y="92" width="72" height="54" fill="#b5763f"/><path d="M68 110 h72 M68 128 h72" stroke="#8f5a2c" stroke-width="3"/>' +
        '<polygon points="56,96 104,54 152,96" fill="#fff"/><rect x="94" y="112" width="20" height="34" rx="4" fill="#7a4528"/><rect x="120" y="104" width="14" height="14" rx="2" fill="#ffe9a8"/>';
    } else if (tip === 'munte') {
      d =
        '<polygon points="34,146 84,56 134,146" fill="#9db6dc"/><polygon points="84,56 104,92 92,86 84,98 76,86 64,92" fill="#fff"/>' +
        '<rect x="82" y="104" width="62" height="42" fill="#fff3dc" stroke="#e6d3ad" stroke-width="2"/><polygon points="72,108 113,72 154,108" fill="' + C.rosu + '"/>' +
        '<rect x="104" y="120" width="16" height="26" rx="3" fill="#7a4528"/>';
    } else if (tip === 'oras') {
      const ferestre = (x, y, n) => {
        let f = '';
        for (let i = 0; i < n; i++) f += '<rect x="' + x + '" y="' + (y + i * 18) + '" width="9" height="11" fill="#ffd96b"/><rect x="' + (x + 15) + '" y="' + (y + i * 18) + '" width="9" height="11" fill="#ffd96b"/>';
        return f;
      };
      d =
        '<rect x="42" y="76" width="38" height="70" fill="#56608f"/><rect x="82" y="48" width="40" height="98" fill="#3c4a86"/><rect x="124" y="88" width="32" height="58" fill="#7a5fa8"/>' +
        ferestre(49, 84, 3) + ferestre(90, 58, 4) + ferestre(129, 96, 2) +
        '<circle cx="46" cy="70" r="4" fill="' + C.rosu + '"/><circle cx="62" cy="68" r="4" fill="' + C.galben + '"/><circle cx="78" cy="70" r="4" fill="#6ff0b8"/><circle cx="130" cy="82" r="4" fill="' + C.galben + '"/><circle cx="146" cy="82" r="4" fill="' + C.rosu + '"/>';
    } else if (tip === 'iglu') {
      d =
        '<path d="M36 146 q0 -80 60 -80 q60 0 60 80z" fill="#dcecfb" stroke="#9fc3e6" stroke-width="4"/>' +
        '<path d="M44 112 h104 M58 88 h76 M70 112 v34 M120 112 v34 M96 66 v22 M82 88 v24 M110 88 v24" stroke="#9fc3e6" stroke-width="3"/>' +
        '<path d="M78 146 v-22 q0 -18 18 -18 q18 0 18 18 v22z" fill="#2b3a67"/>';
    } else {
      /* acasă */
      d =
        '<rect x="112" y="60" width="16" height="30" fill="#b5523f"/>' +
        '<rect x="54" y="92" width="84" height="54" fill="#fff3dc" stroke="#e6d3ad" stroke-width="2"/><polygon points="42,96 96,50 150,96" fill="' + C.verde + '"/>' +
        '<rect x="84" y="112" width="24" height="34" rx="4" fill="#7a4528"/><rect x="60" y="104" width="16" height="16" rx="2" fill="#ffe9a8"/><rect x="116" y="104" width="16" height="16" rx="2" fill="#ffe9a8"/>' +
        '<path d="M96 88 c-14 -10 -10 -20 -4 -20 c3 0 4 2 4 4 c0 -2 1 -4 4 -4 c6 0 10 10 -4 20z" fill="' + C.rosu + '"/>';
    }
    const id = uid('loc');
    return svg(
      '0 0 190 190',
      '<clipPath id="' + id + '"><circle cx="95" cy="95" r="84"/></clipPath>' +
        '<circle cx="95" cy="99" r="86" fill="#000" opacity=".14"/><circle cx="95" cy="95" r="84" fill="#fff"/>' +
        '<g clip-path="url(#' + id + ')"><path d="M0 150 q95 -18 190 0 V190 H0z" fill="#dcebfa"/>' + d + '</g>' +
        '<circle cx="95" cy="95" r="84" fill="none" stroke="#d99a3d" stroke-width="8"/>'
    );
  };

  /* ------------------------------------------------------------------ */
  /* Atelierul lui Moș Crăciun (pentru poveste)                          */
  /* ------------------------------------------------------------------ */
  G.fundalAtelier = function () {
    let s = '<rect width="1600" height="900" fill="#f3cf9a"/>';
    for (let x = 0; x < 1600; x += 100) s += '<path d="M' + x + ' 0 V560" stroke="#e8bf85" stroke-width="4"/>';
    s +=
      '<rect y="560" width="1600" height="170" fill="#c98e58"/><rect y="556" width="1600" height="14" fill="#a8703f"/>' +
      '<rect y="730" width="1600" height="170" fill="#a06a3c"/>';
    for (let x = 60; x < 1600; x += 220) s += '<path d="M' + x + ' 730 V900" stroke="#8a5830" stroke-width="4"/>';
    /* fereastra */
    s +=
      '<rect x="610" y="110" width="380" height="280" rx="24" fill="#8a5a3b"/><rect x="630" y="130" width="340" height="240" rx="12" fill="#1c2f66"/>' +
      '<circle cx="900" cy="190" r="34" fill="#fff4c2"/>' +
      [[670, 170], [720, 250], [780, 180], [830, 300], [690, 320], [930, 290], [760, 340]].map((p) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="#fff"/>').join('') +
      '<path d="M800 130 V370 M630 250 H970" stroke="#8a5a3b" stroke-width="12"/>' +
      '<path d="M600 392 h400" stroke="#fff" stroke-width="22" stroke-linecap="round"/>';
    /* rafturi cu jucării și cadouri */
    const raft = (x, y, obiecte) =>
      '<rect x="' + x + '" y="' + y + '" width="430" height="18" rx="6" fill="#8a5a3b"/>' +
      obiecte.map((o, i) => grup(x + 14 + i * 104, y - 98, 0.5, o)).join('');
    s +=
      raft(70, 250, [G.cadouG('cutie', C.rosu), G.cadouG('stea', C.galben), G.cadouG('cerc', C.albastru), G.cadouG('cutie', C.mov)]) +
      raft(70, 430, [grup(20, 40, 1.3, G.jucarieG('minge')), G.cadouG('inima', C.rosu), grup(20, 40, 1.3, G.jucarieG('masinuta')), G.cadouG('cutie', C.albastru)]) +
      raft(1100, 250, [G.cadouG('cerc', C.portocaliu), grup(20, 20, 1.3, G.jucarieG('papusa')), G.cadouG('cutie', C.verde), G.cadouG('stea', C.albastru)]) +
      raft(1100, 430, [G.cadouG('cutie', C.galben), grup(20, 40, 1.3, G.jucarieG('minge')), G.cadouG('inima', C.mov), G.cadouG('cutie', C.rosu)]);
    /* ghirlandă */
    s += '<path d="M0 40 q200 90 400 0 q200 90 400 0 q200 90 400 0 q200 90 400 0" fill="none" stroke="#268a4e" stroke-width="22" stroke-linecap="round"/>';
    for (let i = 0; i < 8; i++) s += '<circle cx="' + (100 + i * 200) + '" cy="' + (i % 2 ? 70 : 88) + '" r="14" fill="' + (i % 2 ? C.galben : C.rosu) + '"/>';
    return svg('0 0 1600 900', s, 'preserveAspectRatio="xMidYMid slice"');
  };

  /* ------------------------------------------------------------------ */
  /* Casele și personajele de la destinații                              */
  /* ------------------------------------------------------------------ */
  function fereastra(x, y, w, h, continut, rama) {
    const id = uid('geam');
    return (
      '<clipPath id="' + id + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12"/></clipPath>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12" fill="#ffe9a8"/>' +
      '<g clip-path="url(#' + id + ')">' + continut + '</g>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12" fill="none" stroke="' + rama + '" stroke-width="12"/>' +
      '<rect x="' + (x - 16) + '" y="' + (y + h - 2) + '" width="' + (w + 32) + '" height="18" rx="9" fill="#fff"/>'
    );
  }

  /* 1. Căsuța din pădure, cu Ana la fereastră */
  G.casaAna = function () {
    let s =
      '<rect x="404" y="70" width="54" height="110" fill="#9c5b3b"/><rect x="394" y="58" width="74" height="22" rx="11" fill="#fff"/>' +
      '<circle cx="436" cy="34" r="16" fill="#fff" opacity=".6"/><circle cx="462" cy="8" r="11" fill="#fff" opacity=".45"/>' +
      '<rect x="66" y="210" width="448" height="262" fill="#b5763f"/>';
    for (let y = 254; y < 470; y += 44) s += '<path d="M66 ' + y + ' H514" stroke="#8f5a2c" stroke-width="5"/>';
    s +=
      '<polygon points="36,222 290,46 544,222" fill="#7a4528"/>' +
      '<path d="M30 222 L290 42 L550 222" fill="none" stroke="#fff" stroke-width="36" stroke-linecap="round" stroke-linejoin="round"/>' +
      /* ușa cu coroniță */
      '<path d="M104 472 v-120 q0 -52 52 -52 q52 0 52 52 v120z" fill="#7a4528"/><circle cx="190" cy="400" r="8" fill="' + C.auriu + '"/>' +
      '<circle cx="156" cy="356" r="28" fill="none" stroke="#268a4e" stroke-width="14"/><circle cx="156" cy="384" r="8" fill="' + C.rosu + '"/>' +
      fereastra(280, 250, 200, 176, grup(294, 262, 1.08, G.copilG({ stil: 'codite', par: '#8a4f24', haina: '#b65fd6' })), '#7a4528');
    return svg('0 0 580 480', s);
  };

  /* 2. Casa cu acoperiș roșu din satul de la munte */
  G.casaMunte = function () {
    const s =
      '<rect x="398" y="64" width="54" height="120" fill="#d9c4a0"/><rect x="390" y="54" width="70" height="20" rx="10" fill="#fff"/>' +
      '<rect x="76" y="222" width="428" height="250" fill="#fff3dc" stroke="#e6d3ad" stroke-width="4"/>' +
      '<polygon points="30,236 290,40 550,236" fill="' + C.rosu + '" stroke="' + C.rosuInchis + '" stroke-width="8" stroke-linejoin="round"/>' +
      '<path d="M120 190 q30 14 60 0 q30 14 60 0 M250 130 q30 14 60 0 M330 190 q30 14 60 0 q30 14 60 0" fill="none" stroke="' + C.rosuInchis + '" stroke-width="5" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M100 472 v-110 q0 -46 46 -46 q46 0 46 46 v110z" fill="#8a5a3b"/><circle cx="176" cy="402" r="8" fill="#d9c4a0"/>' +
      fereastra(240, 280, 240, 150,
        grup(248, 300, 0.78, G.copilG({ stil: 'coc', par: '#5a3a22', haina: '#8a5a3b' })) + grup(362, 318, 0.68, G.copilG({ stil: 'scurt', par: '#3a2a22', haina: '#7a8aa8' })),
        '#8a5a3b');
    return svg('0 0 580 480', s);
  };

  /* 3. Blocul din orașul cu luminițe, cu cei trei frățiori */
  G.blocOras = function () {
    let s = '<rect x="40" y="26" width="500" height="454" rx="10" fill="#56608f"/><rect x="26" y="14" width="528" height="30" rx="10" fill="#3c4577"/>';
    const culori = [C.rosu, C.galben, '#6ff0b8', '#ff8ac0', '#7fd4ff'];
    s += '<path d="M40 60 q62 40 125 0 q62 40 125 0 q62 40 125 0 q62 40 125 0" fill="none" stroke="#2a315c" stroke-width="4"/>';
    for (let i = 0; i < 16; i++) {
      const x = 56 + i * 31.200;
      const y = 62 + Math.abs(Math.sin((i + 0.5) * 0.785)) * 17;
      s += '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="9" fill="' + culori[i % 5] + '"/>';
    }
    [70, 225, 380].forEach((x, i) => (s += '<rect x="' + x + '" y="110" width="130" height="80" rx="10" fill="' + (i === 1 ? '#ffe9a8' : '#39416e') + '" stroke="#2f3760" stroke-width="8"/>'));
    const copii = [
      { stil: 'scurt', par: '#3a2a22', haina: C.albastru, cls: 'k0' },
      { stil: 'codite', par: '#d98a2b', haina: '#ff6fae', cls: 'k1' },
      { stil: 'bucle', par: '#5a3a22', haina: C.verde, cls: 'k2' }
    ];
    [62, 220, 378].forEach((x, i) => (s += fereastra(x, 240, 140, 170, grup(x + 6, 262, 0.8, G.copilG(copii[i])), '#2f3760')));
    return svg('0 0 580 480', s);
  };

  /* 4. Iglul și puiul de urs polar */
  G.igluUrs = function () {
    const urs =
      '<g class="copil">' +
      '<ellipse cx="100" cy="176" rx="74" ry="62" fill="#fff" stroke="#bcd0e6" stroke-width="5"/>' +
      '<ellipse cx="52" cy="226" rx="26" ry="16" fill="#fff" stroke="#bcd0e6" stroke-width="5"/><ellipse cx="148" cy="226" rx="26" ry="16" fill="#fff" stroke="#bcd0e6" stroke-width="5"/>' +
      '<circle cx="52" cy="32" r="22" fill="#fff" stroke="#bcd0e6" stroke-width="5"/><circle cx="148" cy="32" r="22" fill="#fff" stroke="#bcd0e6" stroke-width="5"/>' +
      '<circle cx="52" cy="34" r="10" fill="#f7c9c9"/><circle cx="148" cy="34" r="10" fill="#f7c9c9"/>' +
      '<circle cx="100" cy="78" r="60" fill="#fff" stroke="#bcd0e6" stroke-width="5"/>' +
      '<ellipse cx="100" cy="98" rx="28" ry="22" fill="#eef3f9"/><ellipse cx="100" cy="88" rx="11" ry="8" fill="' + C.inchis + '"/>' +
      '<path d="M88 104 q12 12 24 0" fill="none" stroke="' + C.inchis + '" stroke-width="4" stroke-linecap="round"/>' +
      '<g class="ochi"><circle cx="76" cy="70" r="7" fill="' + C.inchis + '"/><circle cx="124" cy="70" r="7" fill="' + C.inchis + '"/><circle cx="78" cy="67" r="2.500" fill="#fff"/><circle cx="126" cy="67" r="2.500" fill="#fff"/></g>' +
      '<circle cx="62" cy="92" r="9" fill="#ffb7b7" opacity=".7"/><circle cx="138" cy="92" r="9" fill="#ffb7b7" opacity=".7"/>' +
      '<rect x="46" y="126" width="108" height="24" rx="12" fill="' + C.rosu + '"/><path d="M128 140 l14 54 l-26 4 l-8 -52z" fill="' + C.rosu + '"/>' +
      '<path d="M120 190 l22 -3" stroke="#fff" stroke-width="5"/>' +
      '</g>';
    const s =
      '<path d="M20 470 q0 -300 220 -300 q220 0 220 300z" fill="#eaf4ff" stroke="#a9c8e8" stroke-width="7"/>' +
      '<path d="M44 356 h392 M96 262 h288 M160 196 h160 M150 356 v114 M330 356 v114 M240 262 v94 M130 262 v94 M350 262 v94 M190 196 v66 M290 196 v66" stroke="#b9d3ee" stroke-width="5"/>' +
      '<path d="M170 470 v-76 q0 -66 70 -66 q70 0 70 66 v76z" fill="#2b3a67" stroke="#a9c8e8" stroke-width="10"/>' +
      grup(340, 226, 1, urs);
    return svg('0 0 580 480', s);
  };

  /* Bula de gând (indiciul pentru Ana) */
  G.bulaGand = function (continut) {
    return svg(
      '0 0 330 290',
      '<g fill="#fff" stroke="#c9d6ea" stroke-width="5">' +
        '<circle cx="30" cy="268" r="13"/><circle cx="62" cy="234" r="21"/>' +
        '<path d="M92 196 q-50 -8 -46 -56 q2 -40 42 -48 q8 -52 62 -54 q40 -2 58 28 q52 -18 80 22 q24 36 0 70 q16 44 -30 62 q-30 12 -58 -4 q-28 26 -64 12 q-30 -10 -44 -32z"/></g>' +
        grup(96, 34, 1.35, continut)
    );
  };

  /* Scrisoarea către Moș Crăciun, cu o formă desenată */
  G.scrisoare = function (forma, culoare) {
    const desen = culoare
      ? formaEl(forma, 'fill="' + culoare + '" stroke="' + G.nuanta(culoare, 0.7) + '" stroke-width="7"')
      : formaEl(forma, 'fill="#eef1f6" stroke="#5b6475" stroke-width="9" stroke-dasharray="1 0"');
    return svg(
      '0 0 330 290',
      '<g transform="rotate(-4 165 145)">' +
        '<rect x="42" y="16" width="250" height="262" rx="12" fill="#000" opacity=".12" transform="translate(6,8)"/>' +
        '<rect x="42" y="16" width="250" height="262" rx="12" fill="#fffdf0" stroke="#d8c79a" stroke-width="5"/>' +
        '<rect x="238" y="28" width="40" height="46" rx="4" fill="' + C.rosu + '"/><polygon points="' + puncteStea(258, 51, 13, 6) + '" fill="#fff"/>' +
        '<path d="M62 44 h130 M62 62 h90" stroke="#d8c79a" stroke-width="6" stroke-linecap="round"/>' +
        grup(72, 80, 0.94, desen) +
        '</g>'
    );
  };

  /* ------------------------------------------------------------------ */
  /* Bucătăria                                                           */
  /* ------------------------------------------------------------------ */
  G.fundalBucatarie = function () {
    let s = '<rect width="1600" height="900" fill="#ffe6c4"/>';
    /* faianță */
    s += '<rect y="400" width="1600" height="176" fill="#fffaf0"/>';
    for (let x = 0; x <= 1600; x += 88) s += '<path d="M' + x + ' 400 V576" stroke="#f0d9b8" stroke-width="4"/>';
    s += '<path d="M0 488 H1600 M0 400 H1600" stroke="#f0d9b8" stroke-width="4"/>';
    for (let x = 44; x < 1600; x += 176) s += '<rect x="' + (x - 12) + '" y="432" width="24" height="24" rx="5" fill="#f3b9a0" transform="rotate(45 ' + x + ' 444)"/>';
    /* fereastra spre ninsoare */
    s +=
      '<rect x="630" y="140" width="340" height="216" rx="18" fill="#fff"/><rect x="646" y="156" width="308" height="184" rx="8" fill="#1c2f66"/>' +
      [[690, 190], [740, 260], [800, 200], [850, 300], [700, 310], [915, 230], [770, 320], [890, 180]].map((p) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="#fff"/>').join('') +
      '<path d="M646 310 q80 -30 154 0 q80 30 154 -6 V340 H646z" fill="#f1f7ff"/>' +
      '<path d="M800 156 V340 M646 248 H954" stroke="#fff" stroke-width="10"/>' +
      '<path d="M630 140 h340 v24 q-42 34 -85 0 q-42 34 -85 0 q-42 34 -85 0 q-42 34 -85 0z" fill="' + C.rosu + '"/>' +
      '<rect x="616" y="352" width="368" height="18" rx="9" fill="#fff"/>';
    /* masa */
    s += '<rect y="570" width="1600" height="330" fill="#d9a066"/><rect y="570" width="1600" height="24" fill="#efc48d"/>';
    s += '<path d="M60 660 q200 -20 420 0 M700 720 q260 -24 520 0 M260 800 q220 -20 460 0 M1000 840 q160 -16 360 0" fill="none" stroke="#c58d55" stroke-width="5" stroke-linecap="round"/>';
    return svg('0 0 1600 900', s, 'preserveAspectRatio="xMidYMid slice"');
  };

  G.cuptor = function () {
    return svg(
      '0 0 360 400',
      '<rect x="6" y="6" width="348" height="394" rx="22" fill="#dfe5ec" stroke="#aeb8c4" stroke-width="5"/>' +
        '<rect x="6" y="6" width="348" height="78" rx="22" fill="#9aa5b1"/>' +
        '<circle cx="70" cy="46" r="20" fill="#eef2f6" stroke="#6b7686" stroke-width="5"/><path d="M70 30 v16" stroke="#6b7686" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="140" cy="46" r="20" fill="#eef2f6" stroke="#6b7686" stroke-width="5"/><path d="M140 46 h14" stroke="#6b7686" stroke-width="5" stroke-linecap="round"/>' +
        '<rect x="220" y="28" width="100" height="36" rx="8" fill="#1e2a22"/><circle class="lumina-cuptor" cx="240" cy="46" r="9" fill="#ff5a3a" opacity=".25"/>' +
        '<rect x="34" y="104" width="292" height="270" rx="16" fill="#6b7686"/>' +
        '<rect class="geam-cuptor" x="62" y="146" width="236" height="196" rx="12" fill="#2b3345"/>' +
        '<g class="lumina-cuptor" opacity="0"><ellipse cx="180" cy="300" rx="100" ry="26" fill="#ffe08a"/>' +
        grup(88, 236, 0.3, formaEl('stea', 'fill="#c98a4b"')) + grup(150, 236, 0.3, formaEl('brad', 'fill="#c98a4b"')) + grup(212, 236, 0.3, formaEl('clopotel', 'fill="#c98a4b"')) + '</g>' +
        '<path d="M62 150 l60 -4 l-60 80z" fill="#fff" opacity=".1"/>' +
        '<rect x="62" y="116" width="236" height="16" rx="8" fill="#eef2f6"/>'
    );
  };

  G.ou = function () {
    return svg('0 0 200 200', '<ellipse cx="100" cy="106" rx="60" ry="78" fill="#fff3df" stroke="#e2c79c" stroke-width="6"/><ellipse cx="78" cy="72" rx="16" ry="24" fill="#fff" opacity=".8" transform="rotate(20 78 72)"/>');
  };

  G.miere = function () {
    return svg(
      '0 0 200 200',
      '<path d="M150 6 L112 60" stroke="#b07a45" stroke-width="12" stroke-linecap="round"/>' +
        '<rect x="42" y="64" width="116" height="124" rx="26" fill="#f5a623" stroke="#c97f12" stroke-width="6"/>' +
        '<rect x="48" y="42" width="104" height="30" rx="9" fill="#8a5a3b"/>' +
        '<rect x="62" y="104" width="76" height="58" rx="12" fill="#fff7dc"/>' +
        '<path d="M100 114 l16 10 v18 l-16 10 l-16 -10 v-18z" fill="#f5a623" stroke="#c97f12" stroke-width="4" stroke-linejoin="round"/>' +
        '<ellipse cx="64" cy="94" rx="8" ry="16" fill="#fff" opacity=".4"/>'
    );
  };

  G.lingura = function () {
    return svg(
      '0 0 200 200',
      '<path d="M168 30 L98 114" stroke="#b07a45" stroke-width="16" stroke-linecap="round"/>' +
        '<ellipse cx="72" cy="142" rx="50" ry="36" fill="#c98e58" transform="rotate(-40 72 142)"/>' +
        '<ellipse cx="72" cy="140" rx="38" ry="25" fill="#f5a623" transform="rotate(-40 72 140)"/>' +
        '<path d="M46 162 q-4 22 6 26 q10 -6 4 -24z" fill="#f5a623"/>' +
        '<ellipse cx="62" cy="130" rx="10" ry="5" fill="#fff" opacity=".5" transform="rotate(-40 62 130)"/>'
    );
  };

  G.morcov = function () {
    return svg(
      '0 0 200 200',
      '<path d="M100 62 q-26 -40 -40 -44 q4 26 26 46z M100 60 q0 -44 4 -52 q18 22 8 54z M104 62 q28 -36 44 -38 q-6 26 -30 44z" fill="#2e9e5b"/>' +
        '<path d="M62 70 q38 -22 76 0 q-4 70 -38 124 q-34 -54 -38 -124z" fill="#f08a24" stroke="#cf6f12" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M76 96 h22 M104 122 h20 M84 144 h18" stroke="#cf6f12" stroke-width="5" stroke-linecap="round"/>'
    );
  };

  /* Bolul: stare = { oua, miere, aluat } */
  G.bol = function (stare) {
    stare = stare || {};
    let continut = '';
    if (stare.aluat) {
      continut = '<path d="M44 82 q14 -74 126 -74 q112 0 126 74 q-126 34 -252 0z" fill="#e9c58d"/><ellipse cx="130" cy="42" rx="34" ry="12" fill="#f5dcb0" transform="rotate(-14 130 42)"/>';
    } else {
      const oua = [[112, 86], [222, 90]];
      for (let i = 0; i < (stare.oua || 0); i++) continut += '<ellipse cx="' + oua[i][0] + '" cy="' + oua[i][1] + '" rx="46" ry="17" fill="#fffaf0"/><circle cx="' + oua[i][0] + '" cy="' + (oua[i][1] - 5) + '" r="15" fill="#ffb81f"/>';
      const miere = [[168, 96], [140, 72], [202, 72]];
      for (let i = 0; i < (stare.miere || 0); i++) continut += '<ellipse cx="' + miere[i][0] + '" cy="' + miere[i][1] + '" rx="27" ry="10" fill="#f5a623" opacity=".92"/>';
    }
    return svg(
      '0 0 340 250',
      '<ellipse cx="170" cy="80" rx="150" ry="33" fill="#3f86c2"/>' +
        '<ellipse cx="170" cy="88" rx="128" ry="22" fill="#f6ead2" opacity="' + (stare.aluat ? 0 : 0.9) + '"/>' +
        continut +
        '<path d="M20 80 q150 46 300 0 q0 152 -150 152 q-150 0 -150 -152z" fill="#6fb7e9"/>' +
        '<path d="M44 140 q126 40 252 0" fill="none" stroke="#fff" stroke-width="10" opacity=".55" stroke-linecap="round"/>' +
        '<ellipse cx="170" cy="234" rx="62" ry="10" fill="#4a93cf"/>'
    );
  };

  G.aluatIntins = function () {
    return svg(
      '0 0 400 170',
      '<ellipse cx="200" cy="98" rx="192" ry="62" fill="#000" opacity=".1"/>' +
        '<ellipse cx="200" cy="88" rx="190" ry="62" fill="#e9c58d" stroke="#d4ae72" stroke-width="6"/>' +
        '<ellipse cx="150" cy="66" rx="60" ry="14" fill="#f5dcb0" opacity=".8"/>'
    );
  };

  G.tel = function () {
    return svg(
      '0 0 200 200',
      '<g transform="rotate(35 100 100)">' +
        '<g fill="none" stroke="#8d99a8" stroke-width="7"><ellipse cx="100" cy="132" rx="38" ry="58"/><ellipse cx="100" cy="132" rx="22" ry="58"/><path d="M100 74 V190"/></g>' +
        '<rect x="88" y="-6" width="24" height="86" rx="12" fill="' + C.rosu + '" stroke="' + C.rosuInchis + '" stroke-width="4"/>' +
        '</g>'
    );
  };

  G.sucitor = function () {
    return svg(
      '0 0 200 200',
      '<g transform="rotate(-28 100 100)">' +
        '<rect x="-4" y="88" width="208" height="24" rx="12" fill="#8a5a3b"/>' +
        '<rect x="34" y="72" width="132" height="56" rx="24" fill="#e2b06f" stroke="#b98443" stroke-width="5"/>' +
        '<path d="M54 86 h84" stroke="#f3d3a1" stroke-width="8" stroke-linecap="round"/>' +
        '</g>'
    );
  };

  G.tavaMica = function () {
    return svg(
      '0 0 200 200',
      '<rect x="14" y="56" width="172" height="100" rx="16" fill="#8d99a8" stroke="#6b7686" stroke-width="5"/>' +
        '<rect x="28" y="68" width="144" height="76" rx="9" fill="#c5ced9"/><path d="M40 82 h60" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
    );
  };

  G.tavaMare = function () {
    return svg(
      '0 0 520 240',
      '<rect x="6" y="26" width="508" height="204" rx="28" fill="#000" opacity=".14"/>' +
        '<rect x="6" y="16" width="508" height="204" rx="28" fill="#8d99a8" stroke="#6b7686" stroke-width="6"/>' +
        '<rect x="26" y="34" width="468" height="168" rx="16" fill="#f4ecd8"/>'
    );
  };

  /* Forma de tăiat fursecuri */
  G.formaTaiat = function (tip) {
    return svg(
      '0 0 200 200',
      formaEl(tip, 'fill="#ffffff" fill-opacity=".4" stroke="#7d8a9a" stroke-width="15"') + formaEl(tip, 'fill="none" stroke="#e6ecf2" stroke-width="5"')
    );
  };

  /* Locul gol de pe tavă */
  G.conturFursec = function (tip) {
    return svg('0 0 200 200', formaEl(tip, 'fill="#ffffff" fill-opacity=".55" stroke="#b98443" stroke-width="7" stroke-dasharray="15 13"'));
  };

  G.SPOTURI_BOMBOANE = {
    stea: [[100, 112], [100, 66], [64, 122], [136, 122], [100, 150]],
    brad: [[100, 58], [84, 106], [118, 108], [72, 154], [128, 154]],
    clopotel: [[100, 58], [80, 100], [122, 100], [72, 136], [128, 136]]
  };

  /* Fursec: o = { copt, glazura, bomboane: [culori] } */
  G.fursecG = function (tip, o) {
    o = o || {};
    let s = formaEl(tip, 'fill="' + (o.copt ? '#c98a4b' : '#ecd0a0') + '" stroke="' + (o.copt ? '#a56a32' : '#d4b27c') + '" stroke-width="8"');
    if (o.glazura) {
      s += '<g transform="translate(100,106) scale(0.74) translate(-100,-106)">' + formaEl(tip, 'fill="' + o.glazura + '"') + '</g>';
      s += '<g transform="translate(100,106) scale(0.74) translate(-100,-106)" opacity=".35"><path d="M60 70 q30 -18 60 -6" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g>';
    }
    (o.bomboane || []).forEach((c, i) => {
      const p = G.SPOTURI_BOMBOANE[tip][i];
      if (p) s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="10" fill="' + c + '" stroke="#fff" stroke-width="3"/>';
    });
    return s;
  };
  G.fursec = function (tip, o) {
    return svg('0 0 200 200', G.fursecG(tip, o));
  };

  G.borcanGlazura = function (culoare) {
    return svg(
      '0 0 200 200',
      '<path d="M150 20 L116 86" stroke="#b07a45" stroke-width="13" stroke-linecap="round"/>' +
        '<path d="M22 96 h156 q0 90 -78 90 q-78 0 -78 -90z" fill="#fff" stroke="#cdd5e3" stroke-width="6"/>' +
        '<path d="M34 96 q8 -56 66 -56 q58 0 66 56z" fill="' + culoare + '"/>' +
        '<ellipse cx="100" cy="96" rx="78" ry="20" fill="' + culoare + '"/>' +
        '<path d="M60 74 q20 -20 46 -18" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".5"/>' +
        '<path d="M52 140 q48 22 96 0" fill="none" stroke="' + culoare + '" stroke-width="12" stroke-linecap="round" opacity=".9"/>'
    );
  };

  G.bolBomboane = function (culoare) {
    const p = [[70, 96], [100, 88], [130, 96], [84, 76], [116, 76], [100, 62], [56, 82], [144, 82]];
    return svg(
      '0 0 200 200',
      p.map((q) => '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="17" fill="' + culoare + '" stroke="#fff" stroke-width="4"/>').join('') +
        '<path d="M22 96 h156 q0 90 -78 90 q-78 0 -78 -90z" fill="#fff" stroke="#cdd5e3" stroke-width="6"/>' +
        '<circle cx="76" cy="142" r="12" fill="' + culoare + '"/><circle cx="110" cy="152" r="12" fill="' + culoare + '"/><circle cx="130" cy="128" r="10" fill="' + culoare + '"/>'
    );
  };

  G.canaLapte = function () {
    return svg(
      '0 0 200 220',
      '<path d="M150 80 q46 0 46 44 q0 44 -46 44" fill="none" stroke="#dfe9f5" stroke-width="18" stroke-linecap="round"/>' +
        '<path d="M40 40 l-22 -18 q30 -14 60 -4 h70 v170 q0 20 -20 20 h-68 q-20 0 -20 -20z" fill="#fff" stroke="#c4d2e4" stroke-width="6" stroke-linejoin="round"/>' +
        '<path d="M40 96 h108 M40 136 h108" stroke="#6fb7e9" stroke-width="14"/>' +
        '<ellipse cx="94" cy="30" rx="50" ry="10" fill="#f4f8fd" stroke="#c4d2e4" stroke-width="4"/>' +
        '<path d="M94 98 q-18 22 0 34 q18 -12 0 -34z" fill="#6fb7e9"/>'
    );
  };

  /* Paharul cu lapte: nivel între 0 și 1 */
  G.pahar = function (nivel) {
    const sus = 150 - 118 * nivel;
    const lat = 14 * (1 - nivel) * 0.800;
    return svg(
      '0 0 120 170',
      (nivel > 0
        ? '<polygon points="' + (22 + (14 - lat)) + ',' + sus + ' ' + (98 - (14 - lat)) + ',' + sus + ' 88,156 32,156" fill="#fff"/>'
        : '') +
        '<path d="M14 16 L32 158 H88 L106 16" fill="#dff1ff" fill-opacity=".45" stroke="#8fb8d8" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>' +
        '<path d="M28 34 l8 70" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>'
    );
  };

  /* Farfuria cu fursecurile făcute de copil */
  G.farfurie = function (fursecuri) {
    const poz = [[34, 6], [118, 0], [202, 8]];
    return svg(
      '0 0 340 170',
      '<ellipse cx="170" cy="124" rx="166" ry="40" fill="#fff" stroke="#c9d6ea" stroke-width="5"/><ellipse cx="170" cy="120" rx="118" ry="24" fill="#eef3fa"/>' +
        (fursecuri || []).map((f, i) => (f ? grup(poz[i][0], poz[i][1], 0.52, G.fursecG(f.forma, { copt: true, glazura: f.glazura, bomboane: f.bomboane })) : '')).join('')
    );
  };

  G.masuta = function () {
    return svg(
      '0 0 340 260',
      '<ellipse cx="170" cy="246" rx="120" ry="12" fill="#000" opacity=".15"/>' +
        '<rect x="152" y="40" width="36" height="190" fill="#8a5a3b"/><rect x="90" y="222" width="160" height="22" rx="10" fill="#7a4b2a"/>' +
        '<ellipse cx="170" cy="34" rx="166" ry="30" fill="#c98e58"/><ellipse cx="170" cy="28" rx="166" ry="28" fill="#e2b06f"/>'
    );
  };

  /* Rețeta în desene: 4 pași; curent = indexul pasului la care lucrăm */
  G.reteta = function (curent, terminati) {
    const picto = [
      '<ellipse cx="-10" cy="2" rx="13" ry="17" fill="#fff3df" stroke="#d9b98a" stroke-width="3"/><path d="M14 -14 q12 16 0 26 q-12 -10 0 -26z" fill="#f5a623"/>',
      '<g transform="rotate(-28)"><rect x="-30" y="-4" width="60" height="8" rx="4" fill="#8a5a3b"/><rect x="-19" y="-10" width="38" height="20" rx="9" fill="#e2b06f" stroke="#b98443" stroke-width="2"/></g>',
      '<g transform="translate(-23,-25) scale(0.23)">' + formaEl('stea', 'fill="#ffffff" stroke="#7d8a9a" stroke-width="20"') + '</g>',
      '<g transform="translate(-24,-25) scale(0.24)">' + G.fursecG('brad', { copt: true, glazura: C.verde, bomboane: ['#ff6fae', '#fff', '#ffd23f'] }) + '</g>'
    ];
    let s = '<rect x="2" y="2" width="796" height="106" rx="53" fill="#fffdf4" stroke="#e8c88a" stroke-width="5"/>';
    for (let k = 0; k < 4; k++) {
      const x = 100 + k * 200;
      const gata = k < terminati;
      const acum = k === curent;
      if (k < 3) s += '<path d="M' + (x + 76) + ' 43 l26 12 l-26 12" fill="none" stroke="#d99a3d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>';
      s +=
        '<g transform="translate(' + x + ',55)"><g class="' + (acum ? 'pas-curent' : '') + '">' +
        '<circle r="42" fill="' + (gata ? '#d6f5df' : acum ? '#fff1b8' : '#eef0f4') + '" stroke="' + (gata ? C.verde : acum ? C.auriu : '#cfd4de') + '" stroke-width="6"/>' +
        '<g opacity="' + (gata || acum ? 1 : 0.4) + '">' + picto[k] + '</g></g>' +
        (gata ? '<polygon points="' + puncteStea(32, -30, 19, 9) + '" fill="' + C.galben + '" stroke="#e0a020" stroke-width="3" stroke-linejoin="round"/>' : '') +
        '</g>';
    }
    return svg('0 0 800 110', s);
  };

  /* ------------------------------------------------------------------ */
  /* Sufrageria din final                                                */
  /* ------------------------------------------------------------------ */
  G.fundalSufragerie = function () {
    let s = '<rect width="1600" height="900" fill="#f4d7ab"/>';
    for (let x = 40; x < 1600; x += 120) s += '<path d="M' + x + ' 0 V520" stroke="#efcd9b" stroke-width="26"/>';
    s += '<rect y="520" width="1600" height="130" fill="#d9a871"/><rect y="514" width="1600" height="14" fill="#b98443"/>';
    s += '<rect y="646" width="1600" height="254" fill="#b97a45"/>';
    for (let y = 706; y < 900; y += 64) s += '<path d="M0 ' + y + ' H1600" stroke="#a36a39" stroke-width="4"/>';
    s += '<ellipse cx="760" cy="800" rx="560" ry="92" fill="#c94a4a"/><ellipse cx="760" cy="800" rx="500" ry="72" fill="none" stroke="#f3c9a0" stroke-width="8" stroke-dasharray="26 18"/>';
    /* fereastra cu luna */
    s +=
      '<rect x="826" y="74" width="328" height="280" rx="20" fill="#fff"/><rect x="842" y="90" width="296" height="248" rx="8" fill="#1c2f66"/>' +
      '<circle cx="1060" cy="160" r="40" fill="#fff4c2"/>' +
      [[880, 130], [930, 220], [990, 150], [900, 290], [1010, 270], [1100, 240], [960, 310]].map((p) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="#fff"/>').join('') +
      '<path d="M990 90 V338 M842 214 H1138" stroke="#fff" stroke-width="10"/>' +
      '<path d="M826 74 h70 q10 150 -70 270z" fill="' + C.rosu + '"/><path d="M1154 74 h-70 q-10 150 70 270z" fill="' + C.rosu + '"/>' +
      '<rect x="812" y="350" width="356" height="18" rx="9" fill="#fff"/>';
    /* șemineul */
    s +=
      '<rect x="1196" y="286" width="330" height="364" fill="#b5523f"/>' +
      '<path d="M1196 346 h330 M1196 406 h330 M1196 466 h330 M1196 526 h330 M1196 586 h330 M1260 286 v60 M1380 286 v60 M1480 286 v60 M1320 346 v60 M1440 346 v60" stroke="#96402f" stroke-width="4"/>' +
      '<path d="M1256 650 v-150 q0 -70 105 -70 q105 0 105 70 v150z" fill="#2a1a16"/>' +
      '<path d="M1300 650 q-16 -60 30 -100 q-6 50 30 60 q-10 -50 30 -86 q0 60 40 80 q16 20 0 46z" fill="#ff8a2b"/>' +
      '<path d="M1330 650 q-6 -34 24 -54 q0 28 22 34 q6 -22 22 -30 q-2 30 14 50z" fill="#ffd23f"/>' +
      '<rect x="1176" y="262" width="370" height="30" rx="8" fill="#7a4528"/>' +
      '<path d="M1196 292 q82 50 165 0 q82 50 165 0" fill="none" stroke="#268a4e" stroke-width="16" stroke-linecap="round"/>';
    const soseta = (x, c) => '<path d="M' + x + ' 292 h34 v60 q30 6 30 26 q0 16 -18 16 h-30 q-16 0 -16 -18z" fill="' + c + '"/><rect x="' + (x - 4) + '" y="290" width="42" height="18" rx="6" fill="#fff"/>';
    s += soseta(1230, C.rosu) + soseta(1344, C.verde) + soseta(1452, C.rosu);
    return svg('0 0 1600 900', s, 'preserveAspectRatio="xMidYMid slice"');
  };

  G.veioza = function (aprinsa) {
    return svg(
      '0 0 200 240',
      (aprinsa ? '<ellipse cx="100" cy="92" rx="100" ry="90" fill="#fff3a8" opacity=".45"/>' : '') +
        '<rect x="90" y="110" width="20" height="96" fill="#8a5a3b"/><ellipse cx="100" cy="212" rx="56" ry="16" fill="#7a4b2a"/>' +
        '<path d="M56 36 h88 l28 92 h-144z" fill="' + (aprinsa ? '#ffd96b' : '#8f86a8') + '" stroke="' + (aprinsa ? '#e0a020' : '#6b6385') + '" stroke-width="6" stroke-linejoin="round"/>' +
        '<path d="M150 130 v40" stroke="#6b6385" stroke-width="4"/><circle cx="150" cy="176" r="8" fill="' + C.rosu + '"/>'
    );
  };

  G.perna = function () {
    return svg('0 0 240 90', '<ellipse cx="120" cy="52" rx="116" ry="34" fill="#7a5fa8"/><ellipse cx="120" cy="44" rx="110" ry="30" fill="#9b7fd0"/>');
  };
})();
