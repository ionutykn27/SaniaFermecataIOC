/* Grafica jocului, partea 1: personaje, cadouri, jucării, brad, pictograme.
 * Totul este desenat ca SVG direct în cod: nu există imagini externe. */
(function () {
  'use strict';
  const J = window.J;
  const G = (J.g = {});

  const C = (G.C = {
    rosu: '#e23b3b',
    rosuInchis: '#b52525',
    verde: '#2e9e5b',
    verdeInchis: '#1f6f43',
    auriu: '#f5b83d',
    galben: '#ffd23f',
    albastru: '#3d7edb',
    mov: '#b65fd6',
    portocaliu: '#ff8a2b',
    piele: '#ffd9b8',
    maro: '#8a5a3b',
    inchis: '#2b2b3a',
    turta: '#c98a4b'
  });

  let nrId = 0;
  const uid = (G.uid = (p) => p + '-' + ++nrId);

  const svg = (G.svg = (vb, continut, extra) =>
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" ' + (extra || '') + '>' + continut + '</svg>');

  /* Culoare mai închisă (k < 1) sau mai deschisă (k > 1). */
  const nuanta = (G.nuanta = (hex, k) => {
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => Math.max(0, Math.min(255, Math.round(k <= 1 ? v * k : v + (255 - v) * (k - 1))));
    const r = f(n >> 16);
    const g = f((n >> 8) & 255);
    const b = f(n & 255);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  });

  const puncteStea = (G.puncteStea = (cx, cy, R, r, n) => {
    n = n || 5;
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const raza = i % 2 === 0 ? R : r;
      const u = (Math.PI * i) / n - Math.PI / 2;
      p.push((cx + Math.cos(u) * raza).toFixed(1) + ',' + (cy + Math.sin(u) * raza).toFixed(1));
    }
    return p.join(' ');
  });

  /* Formele de bază, toate într-o cutie de 200 x 200. */
  const formaEl = (G.formaEl = (tip, atribute) => {
    const a = (atribute || '') + ' stroke-linejoin="round" stroke-linecap="round"';
    switch (tip) {
      case 'cerc':
        return '<circle cx="100" cy="106" r="78" ' + a + '/>';
      case 'stea':
        return '<polygon points="' + puncteStea(100, 110, 90, 46) + '" ' + a + '/>';
      case 'inima':
        return '<path d="M100 184 C10 120 14 40 62 40 C82 40 96 52 100 68 C104 52 118 40 138 40 C186 40 190 120 100 184 Z" ' + a + '/>';
      case 'brad':
        return '<path d="M100 14 L150 76 H126 L166 126 H138 L180 176 H116 V192 H84 V176 H20 L62 126 H34 L74 76 H50 Z" ' + a + '/>';
      case 'clopotel':
        return '<path d="M100 22 C62 22 52 66 50 104 C48 132 36 144 26 156 H84 a16 16 0 0 0 32 0 H174 C164 144 152 132 150 104 C148 66 138 22 100 22 Z" ' + a + '/>';
      default:
        return '<rect x="28" y="34" width="144" height="144" rx="14" ' + a + '/>';
    }
  });

  /* ------------------------------------------------------------------ */
  /* Spiridușul Fulg                                                     */
  /* ------------------------------------------------------------------ */
  const capSpiridus = (G.capSpiridus = () =>
    '<path d="M50 98 L12 78 L46 122 Z" fill="' + C.piele + '"/>' +
    '<path d="M150 98 L188 78 L154 122 Z" fill="' + C.piele + '"/>' +
    '<path d="M44 100 L22 88 L42 112 Z" fill="#f4b48f"/>' +
    '<path d="M156 100 L178 88 L158 112 Z" fill="#f4b48f"/>' +
    '<circle cx="100" cy="100" r="54" fill="' + C.piele + '"/>' +
    '<path d="M58 78 q42 -34 84 0 q-12 14 -42 8 q-30 6 -42 -8z" fill="#c9772e"/>' +
    '<circle cx="68" cy="118" r="10" fill="#ff9d8a" opacity=".75"/>' +
    '<circle cx="132" cy="118" r="10" fill="#ff9d8a" opacity=".75"/>' +
    '<g class="ochi"><ellipse cx="81" cy="100" rx="7.500" ry="10" fill="' + C.inchis + '"/><ellipse cx="119" cy="100" rx="7.500" ry="10" fill="' + C.inchis + '"/>' +
    '<circle cx="84" cy="96" r="3" fill="#fff"/><circle cx="122" cy="96" r="3" fill="#fff"/></g>' +
    '<circle cx="100" cy="113" r="5.500" fill="#f4a57f"/>' +
    '<path class="gura-inchisa" d="M82 126 q18 16 36 0" fill="none" stroke="#7a3b2e" stroke-width="4.500" stroke-linecap="round"/>' +
    '<ellipse class="gura-deschisa" cx="100" cy="131" rx="12" ry="10" fill="#7a3b2e"/>' +
    /* căciula */
    '<path d="M46 78 Q62 8 148 4 Q124 26 154 78 Z" fill="' + C.verde + '"/>' +
    '<path d="M42 84 Q100 54 158 84 L156 68 Q100 40 44 68 Z" fill="' + C.rosu + '"/>' +
    '<circle cx="152" cy="8" r="11" fill="' + C.auriu + '"/><circle cx="149" cy="5" r="3.500" fill="#fff3c2"/>');

  G.spiridus = function () {
    const dungi = (x) =>
      '<rect x="' + x + '" y="212" width="22" height="58" rx="8" fill="#fff"/>' +
      [222, 240, 258].map((y) => '<rect x="' + x + '" y="' + y + '" width="22" height="9" fill="' + C.rosu + '"/>').join('');
    const pantof =
      '<path d="M62 278 q-26 2 -32 -22" fill="none" stroke="' + C.verdeInchis + '" stroke-width="13" stroke-linecap="round"/>' +
      '<ellipse cx="78" cy="277" rx="27" ry="13" fill="' + C.verdeInchis + '"/>' +
      '<circle cx="29" cy="252" r="7" fill="' + C.auriu + '"/>';
    return svg(
      '0 0 200 300',
      '<g class="spiridus">' +
        dungi(70) + dungi(108) +
        pantof +
        '<g transform="translate(200,0) scale(-1,1)">' + pantof + '</g>' +
        /* brațul stâng (jos) */
        '<path d="M66 162 q-24 20 -20 50" fill="none" stroke="' + C.verde + '" stroke-width="20" stroke-linecap="round"/>' +
        '<circle cx="46" cy="214" r="12" fill="' + C.piele + '"/>' +
        /* tunica */
        '<path d="M60 152 q40 -16 80 0 l16 76 q-56 16 -112 0 z" fill="' + C.verde + '"/>' +
        '<rect x="50" y="196" width="100" height="15" rx="6" fill="#3a2a22"/>' +
        '<rect x="88" y="192" width="24" height="23" rx="5" fill="' + C.auriu + '"/><rect x="95" y="199" width="10" height="9" rx="2" fill="#3a2a22"/>' +
        '<path d="M62 150 l13 18 l12 -13 l13 15 l13 -15 l12 13 l13 -18 q-38 -14 -76 0z" fill="' + C.rosu + '"/>' +
        /* brațul drept (salută) */
        '<g class="brat-salut"><path d="M136 160 q28 -8 36 -44" fill="none" stroke="' + C.verde + '" stroke-width="20" stroke-linecap="round"/>' +
        '<circle cx="173" cy="112" r="12" fill="' + C.piele + '"/></g>' +
        capSpiridus() +
        '</g>'
    );
  };

  /* ------------------------------------------------------------------ */
  /* Moș Crăciun                                                         */
  /* ------------------------------------------------------------------ */
  G.mos = function () {
    return svg(
      '0 0 260 320',
      '<g class="mos">' +
        '<ellipse cx="92" cy="302" rx="34" ry="15" fill="' + C.inchis + '"/><ellipse cx="168" cy="302" rx="34" ry="15" fill="' + C.inchis + '"/>' +
        /* brațe */
        '<path d="M58 170 q-34 26 -30 70" fill="none" stroke="' + C.rosu + '" stroke-width="34" stroke-linecap="round"/>' +
        '<path d="M202 170 q34 26 30 70" fill="none" stroke="' + C.rosu + '" stroke-width="34" stroke-linecap="round"/>' +
        '<circle cx="28" cy="246" r="20" fill="' + C.verdeInchis + '"/><circle cx="232" cy="246" r="20" fill="' + C.verdeInchis + '"/>' +
        '<rect x="8" y="216" width="40" height="16" rx="8" fill="#fff"/><rect x="212" y="216" width="40" height="16" rx="8" fill="#fff"/>' +
        /* corp */
        '<ellipse cx="130" cy="218" rx="88" ry="88" fill="' + C.rosu + '"/>' +
        '<rect x="118" y="140" width="24" height="166" fill="#fff"/>' +
        '<path d="M46 268 q84 46 168 0 l6 22 q-90 44 -180 0z" fill="#fff"/>' +
        '<rect x="42" y="214" width="176" height="24" rx="8" fill="' + C.inchis + '"/>' +
        '<rect x="110" y="208" width="40" height="36" rx="7" fill="' + C.auriu + '"/><rect x="120" y="218" width="20" height="16" rx="3" fill="' + C.inchis + '"/>' +
        /* cap */
        '<circle cx="130" cy="100" r="50" fill="' + C.piele + '"/>' +
        '<path d="M74 96 q-12 84 56 100 q68 -16 56 -100 q-10 28 -56 30 q-46 -2 -56 -30z" fill="#fff"/>' +
        '<ellipse class="gura-deschisa" cx="130" cy="140" rx="13" ry="11" fill="#7a3b2e"/>' +
        '<path class="gura-inchisa" d="M118 138 q12 10 24 0" fill="none" stroke="#7a3b2e" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M130 122 q-30 -14 -46 8 q26 14 46 -2 q20 16 46 2 q-16 -22 -46 -8z" fill="#f2f5fa"/>' +
        '<circle cx="130" cy="112" r="10" fill="#f08a7a"/>' +
        '<circle cx="96" cy="110" r="10" fill="#ff9d8a" opacity=".7"/><circle cx="164" cy="110" r="10" fill="#ff9d8a" opacity=".7"/>' +
        '<g class="ochi"><ellipse cx="110" cy="92" rx="6.500" ry="8.500" fill="' + C.inchis + '"/><ellipse cx="150" cy="92" rx="6.500" ry="8.500" fill="' + C.inchis + '"/>' +
        '<circle cx="112" cy="89" r="2.500" fill="#fff"/><circle cx="152" cy="89" r="2.500" fill="#fff"/></g>' +
        '<path d="M98 76 q12 -8 24 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M138 76 q12 -8 24 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>' +
        /* căciula */
        '<path d="M80 62 Q104 -4 176 18 Q214 30 220 74 Q196 34 180 62 Z" fill="' + C.rosu + '"/>' +
        '<rect x="70" y="52" width="120" height="26" rx="13" fill="#fff"/>' +
        '<circle cx="221" cy="80" r="15" fill="#fff"/>' +
        '</g>'
    );
  };

  /* ------------------------------------------------------------------ */
  /* Sania fermecată, trasă de un ren                                    */
  /* ------------------------------------------------------------------ */
  G.sanieG = function (faraRen) {
    const mic = (x, y, s, c) => '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' + c + '</g>';
    return (
      /* hățuri */
      (faraRen ? '' : '<path d="M300 132 Q350 150 398 128" fill="none" stroke="#7a4f2a" stroke-width="4"/>') +
      /* sacul cu cadouri */
      mic(64, 4, 0.36, G.cadouG('cutie', C.albastru)) +
      mic(112, -8, 0.4, G.cadouG('stea', C.galben)) +
      mic(22, 30, 0.34, G.cadouG('inima', C.rosu)) +
      '<path d="M40 150 q-18 -70 40 -78 q60 -10 100 10 q30 22 14 70z" fill="#b07a4a"/>' +
      '<path d="M70 90 q40 -14 84 2" fill="none" stroke="#8a5a3b" stroke-width="5" stroke-linecap="round"/>' +
      /* spiridușul în sanie */
      '<ellipse cx="236" cy="150" rx="28" ry="34" fill="' + C.verde + '"/>' +
      mic(180, 38, 0.56, '<g class="spiridus">' + capSpiridus() + '</g>') +
      /* sania */
      '<path d="M90 196 v30 M236 196 v30" stroke="' + C.auriu + '" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M24 226 H262 q44 0 46 -40 q0 -14 -12 -16" fill="none" stroke="' + C.auriu + '" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M34 96 C22 150 34 192 80 198 L250 198 C292 198 302 164 298 132 C296 116 306 110 320 114 C304 92 272 98 268 132 C266 152 252 158 232 158 L110 158 C80 158 66 134 62 102 C58 88 40 86 34 96 Z" fill="' + C.rosu + '" stroke="' + C.rosuInchis + '" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M70 178 H250" stroke="' + C.auriu + '" stroke-width="7" stroke-linecap="round"/>' +
      '<polygon points="' + puncteStea(160, 178, 15, 7) + '" fill="#fff3c2"/>' +
      /* renul */
      '<g transform="translate(350,0)"' + (faraRen ? ' display="none"' : '') + '>' +
      '<path d="M54 176 l-10 50 M82 180 l-4 46 M136 180 l6 46 M160 172 l14 52" stroke="#8a5a34" stroke-width="13" stroke-linecap="round"/>' +
      '<path d="M40 226 h10 M74 228 h10 M138 228 h10 M170 226 h10" stroke="#3a2a22" stroke-width="9" stroke-linecap="round"/>' +
      '<ellipse cx="106" cy="150" rx="68" ry="38" fill="#b07a45"/>' +
      '<ellipse cx="100" cy="166" rx="40" ry="16" fill="#e2c39a"/>' +
      '<path d="M40 138 q-18 -6 -16 -22" fill="none" stroke="#b07a45" stroke-width="12" stroke-linecap="round"/>' +
      '<path d="M150 128 q20 -20 28 -52" fill="none" stroke="#b07a45" stroke-width="34" stroke-linecap="round"/>' +
      '<path d="M162 44 q-20 -22 -10 -40 M156 26 l-16 -4 M176 40 q4 -26 24 -34 M184 22 l16 6" fill="none" stroke="#7a4f2a" stroke-width="7" stroke-linecap="round"/>' +
      '<ellipse cx="160" cy="62" rx="10" ry="16" fill="#b07a45" transform="rotate(-30 160 62)"/>' +
      '<ellipse cx="190" cy="76" rx="32" ry="24" fill="#b07a45"/>' +
      '<ellipse cx="208" cy="84" rx="16" ry="13" fill="#e2c39a"/>' +
      '<circle cx="219" cy="80" r="8" fill="#3a2a22"/>' +
      '<circle cx="188" cy="68" r="5" fill="' + C.inchis + '"/><circle cx="190" cy="66" r="1.800" fill="#fff"/>' +
      '<path d="M146 112 q14 12 34 4" fill="none" stroke="' + C.rosu + '" stroke-width="10" stroke-linecap="round"/>' +
      '<circle cx="164" cy="124" r="8" fill="' + C.auriu + '"/>' +
      '</g>'
    );
  };
  G.sanie = function () {
    return svg('0 0 580 250', G.sanieG());
  };

  /* ------------------------------------------------------------------ */
  /* Cadouri                                                             */
  /* ------------------------------------------------------------------ */
  function funda(y) {
    const bucla = 'M100 ' + y + ' c-10 -24 -44 -28 -48 -8 c-3 16 28 18 48 8z';
    return (
      '<path d="' + bucla + '" fill="#fff" stroke="#cdd5e3" stroke-width="3"/>' +
      '<path d="' + bucla + '" fill="#fff" stroke="#cdd5e3" stroke-width="3" transform="translate(200,0) scale(-1,1)"/>' +
      '<circle cx="100" cy="' + y + '" r="10" fill="#fff" stroke="#cdd5e3" stroke-width="3"/>'
    );
  }

  /* Un cadou cu o anumită formă și culoare (conținutul, fără <svg>). */
  G.cadouG = function (forma, culoare) {
    const inchis = nuanta(culoare, 0.72);
    if (forma === 'cutie') {
      return (
        '<rect x="30" y="84" width="140" height="100" rx="9" fill="' + nuanta(culoare, 0.86) + '" stroke="' + inchis + '" stroke-width="5"/>' +
        '<rect x="20" y="50" width="160" height="42" rx="9" fill="' + culoare + '" stroke="' + inchis + '" stroke-width="5"/>' +
        '<rect x="88" y="52" width="24" height="130" fill="#fff"/>' +
        '<rect x="34" y="124" width="132" height="20" fill="#fff" opacity=".0"/>' +
        funda(48)
      );
    }
    const id = uid('taie');
    const yFunda = { cerc: 30, stea: 26, inima: 56 }[forma] || 34;
    return (
      '<clipPath id="' + id + '">' + formaEl(forma, '') + '</clipPath>' +
      formaEl(forma, 'fill="' + culoare + '"') +
      '<g clip-path="url(#' + id + ')"><rect x="88" y="0" width="24" height="200" fill="#fff"/><rect x="0" y="98" width="200" height="22" fill="#fff"/>' +
      '<ellipse cx="62" cy="70" rx="20" ry="12" fill="#fff" opacity=".28" transform="rotate(-30 62 70)"/></g>' +
      formaEl(forma, 'fill="none" stroke="' + inchis + '" stroke-width="6"') +
      funda(yFunda)
    );
  };
  G.cadou = function (forma, culoare) {
    return svg('0 0 200 200', G.cadouG(forma, culoare));
  };

  /* Un grup de n cadouri mici, pentru numărat. */
  G.grupCadouri = function (n) {
    const culori = [C.rosu, C.albastru, C.galben, C.mov];
    const pozitii = {
      2: [[22, 70], [124, 70]],
      3: [[72, 12], [18, 122], [128, 122]],
      4: [[20, 12], [126, 12], [20, 124], [126, 124]]
    }[n];
    return svg(
      '0 0 240 240',
      '<rect x="4" y="4" width="232" height="232" rx="36" fill="#ffffff" opacity=".55" stroke="#ffffff" stroke-width="6"/>' +
        pozitii
          .map((p, i) => '<g transform="translate(' + p[0] + ',' + p[1] + ') scale(0.47)">' + G.cadouG('cutie', culori[i]) + '</g>')
          .join('')
    );
  };

  /* ------------------------------------------------------------------ */
  /* Jucării                                                             */
  /* ------------------------------------------------------------------ */
  G.jucarieG = function (tip) {
    if (tip === 'papusa') {
      return (
        '<circle cx="24" cy="46" r="15" fill="#f2b632"/><circle cx="96" cy="46" r="15" fill="#f2b632"/>' +
        '<path d="M38 84 L18 102 M82 84 L102 102" stroke="' + C.piele + '" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="M60 62 L24 128 H96 Z" fill="#ff6fae" stroke="#ff6fae" stroke-width="6" stroke-linejoin="round"/>' +
        '<circle cx="60" cy="42" r="29" fill="' + C.piele + '"/>' +
        '<path d="M31 42 q2 -32 29 -32 q27 0 29 32 q-14 -16 -29 -13 q-15 -3 -29 13z" fill="#f2b632"/>' +
        '<circle cx="49" cy="46" r="4" fill="' + C.inchis + '"/><circle cx="71" cy="46" r="4" fill="' + C.inchis + '"/>' +
        '<circle cx="42" cy="55" r="5" fill="#ff9d8a" opacity=".7"/><circle cx="78" cy="55" r="5" fill="#ff9d8a" opacity=".7"/>' +
        '<path d="M51 57 q9 8 18 0" fill="none" stroke="#7a3b2e" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="24" cy="32" r="6" fill="' + C.rosu + '"/><circle cx="96" cy="32" r="6" fill="' + C.rosu + '"/>'
      );
    }
    if (tip === 'minge') {
      const id = uid('minge');
      return (
        '<clipPath id="' + id + '"><circle cx="60" cy="70" r="50"/></clipPath>' +
        '<circle cx="60" cy="70" r="50" fill="' + C.albastru + '"/>' +
        '<g clip-path="url(#' + id + ')"><path d="M0 52 q60 -30 120 0 v-22 q-60 -30 -120 0z" fill="' + C.galben + '"/>' +
        '<path d="M0 108 q60 -30 120 0 v-22 q-60 -30 -120 0z" fill="' + C.rosu + '"/></g>' +
        '<ellipse cx="42" cy="48" rx="12" ry="7" fill="#fff" opacity=".45" transform="rotate(-30 42 48)"/>'
      );
    }
    /* mașinuță */
    return (
      '<path d="M6 96 q0 -24 20 -26 l12 -24 q4 -9 14 -9 h22 q10 0 15 9 l13 24 q14 2 14 22 v8 q0 6 -6 6 H12 q-6 0 -6 -6z" fill="' + C.portocaliu + '"/>' +
      '<path d="M42 70 l8 -18 h20 l10 18z" fill="#cfeaff"/>' +
      '<circle cx="34" cy="106" r="16" fill="' + C.inchis + '"/><circle cx="34" cy="106" r="7" fill="#cfd6e4"/>' +
      '<circle cx="88" cy="106" r="16" fill="' + C.inchis + '"/><circle cx="88" cy="106" r="7" fill="#cfd6e4"/>' +
      '<circle cx="108" cy="84" r="5" fill="' + C.galben + '"/>'
    );
  };

  /* Cadou deschis, cu jucăria care se vede din cutie. */
  G.cadouDeschis = function (jucarie) {
    const c = C.verde;
    return svg(
      '0 0 200 220',
      '<path d="M22 122 l22 -30 h112 l22 30z" fill="' + nuanta(c, 0.55) + '"/>' +
        '<g transform="translate(31,0) scale(1.15)">' + G.jucarieG(jucarie) + '</g>' +
        '<path d="M22 120 l-20 -20 h30 l14 20z" fill="' + nuanta(c, 1.25) + '"/>' +
        '<path d="M178 120 l20 -20 h-30 l-14 20z" fill="' + nuanta(c, 1.25) + '"/>' +
        '<rect x="22" y="118" width="156" height="96" rx="10" fill="' + c + '" stroke="' + nuanta(c, 0.7) + '" stroke-width="5"/>' +
        '<rect x="88" y="120" width="24" height="92" fill="#fff"/>'
    );
  };

  /* ------------------------------------------------------------------ */
  /* Globuri și bradul care arată progresul                              */
  /* ------------------------------------------------------------------ */
  G.CULORI_GLOB = [C.rosu, C.albastru, C.galben, C.mov, C.portocaliu];
  G.SLOTURI_BRAD = [[85, 74], [62, 116], [110, 118], [48, 164], [122, 164]];

  G.globG = function (culoare) {
    return (
      '<rect x="23" y="4" width="14" height="12" rx="3" fill="' + C.auriu + '"/>' +
      '<circle cx="30" cy="4" r="4" fill="none" stroke="' + C.auriu + '" stroke-width="2.500"/>' +
      '<circle cx="30" cy="42" r="26" fill="' + culoare + '"/>' +
      '<path d="M5 40 q12 -9 25 0 q13 9 25 0" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>' +
      '<ellipse cx="20" cy="30" rx="7" ry="4.500" fill="#fff" opacity=".55" transform="rotate(-35 20 30)"/>'
    );
  };
  G.glob = function (culoare) {
    return svg('0 0 60 70', G.globG(culoare));
  };

  G.bradProgres = function (n, areStea) {
    let s =
      '<rect x="0" y="0" width="170" height="215" rx="28" fill="#ffffff" opacity=".5"/>' +
      '<rect x="74" y="176" width="22" height="24" rx="3" fill="' + C.maro + '"/>' +
      '<polygon points="85,92 160,182 10,182" fill="#268a4e"/>' +
      '<polygon points="85,56 144,130 26,130" fill="' + C.verde + '"/>' +
      '<polygon points="85,22 128,84 42,84" fill="#37b56a"/>' +
      '<ellipse cx="85" cy="203" rx="62" ry="9" fill="#fff"/>';
    G.SLOTURI_BRAD.forEach((p, i) => {
      if (i < n) {
        s +=
          '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="13.500" fill="' + G.CULORI_GLOB[i] + '" stroke="#fff" stroke-width="2.500"/>' +
          '<circle cx="' + (p[0] - 4) + '" cy="' + (p[1] - 5) + '" r="3.500" fill="#fff" opacity=".7"/>';
      } else {
        s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="12" fill="#ffffff" opacity=".3" stroke="#fff" stroke-width="2.500" stroke-dasharray="5 4"/>';
      }
    });
    s += areStea
      ? '<polygon points="' + puncteStea(85, 20, 19, 9) + '" fill="' + C.galben + '" stroke="#e0a020" stroke-width="2.500" stroke-linejoin="round"/>'
      : '<polygon points="' + puncteStea(85, 20, 16, 8) + '" fill="#fff" opacity=".35" stroke="#fff" stroke-width="2" stroke-dasharray="4 3" stroke-linejoin="round"/>';
    return svg('0 0 170 215', s);
  };

  /* Bradul mare din sufragerie. */
  G.SLOTURI_BRAD_MARE = [[250, 235], [178, 365], [326, 375], [140, 525], [362, 520]];
  G.bradMare = function (n, areStea, lumini) {
    let s =
      '<ellipse cx="250" cy="722" rx="200" ry="26" fill="#000" opacity=".15"/>' +
      '<rect x="222" y="640" width="56" height="70" fill="' + C.maro + '"/>' +
      '<path d="M170 690 h160 l-16 50 h-128z" fill="' + C.rosu + '"/><rect x="164" y="680" width="172" height="20" rx="8" fill="' + C.auriu + '"/>' +
      '<polygon points="250,330 470,650 30,650" fill="#268a4e"/>' +
      '<polygon points="250,190 420,480 80,480" fill="' + C.verde + '"/>' +
      '<polygon points="250,60 370,310 130,310" fill="#37b56a"/>' +
      /* beteală */
      '<path d="M150 300 q100 50 200 -10 M100 470 q150 60 300 -20 M56 640 q190 60 390 -20" fill="none" stroke="#fff3c2" stroke-width="7" stroke-linecap="round" opacity=".85"/>';
    if (lumini) {
      const becuri = [[190, 290, C.galben], [250, 318, '#ff8ac0'], [310, 296, '#7fd4ff'], [130, 462, '#7fd4ff'], [200, 498, C.galben], [280, 500, '#ff8ac0'], [360, 468, C.galben],
        [90, 630, '#ff8ac0'], [170, 668, '#7fd4ff'], [250, 680, C.galben], [330, 666, '#ff8ac0'], [410, 632, '#7fd4ff'], [230, 150, C.galben], [280, 200, '#7fd4ff']];
      s += '<g class="lumini">' + becuri.map((b) => '<g class="beculet"><circle cx="' + b[0] + '" cy="' + b[1] + '" r="20" fill="' + b[2] + '" opacity=".35"/><circle cx="' + b[0] + '" cy="' + b[1] + '" r="9" fill="' + b[2] + '"/></g>').join('') + '</g>';
    }
    G.SLOTURI_BRAD_MARE.forEach((p, i) => {
      if (i < n) s += '<g transform="translate(' + (p[0] - 33) + ',' + (p[1] - 30) + ') scale(1.1)">' + G.globG(G.CULORI_GLOB[i]) + '</g>';
    });
    if (areStea) {
      s +=
        '<g class="raza-stea" opacity=".5"><polygon points="' + puncteStea(250, 56, 86, 20, 8) + '" fill="#fff3a8"/></g>' +
        '<polygon points="' + puncteStea(250, 56, 52, 25) + '" fill="' + C.galben + '" stroke="#e0a020" stroke-width="5" stroke-linejoin="round"/>';
    }
    return svg('0 0 500 760', s);
  };

  G.stea = function () {
    return svg(
      '0 0 200 200',
      '<polygon points="' + puncteStea(100, 104, 88, 44) + '" fill="' + C.galben + '" stroke="#e0a020" stroke-width="8" stroke-linejoin="round"/>' +
        '<polygon points="' + puncteStea(100, 104, 52, 26) + '" fill="#ffe98a"/>' +
        '<circle cx="84" cy="100" r="6" fill="' + C.inchis + '"/><circle cx="116" cy="100" r="6" fill="' + C.inchis + '"/>' +
        '<path d="M86 116 q14 12 28 0" fill="none" stroke="' + C.inchis + '" stroke-width="5" stroke-linecap="round"/>'
    );
  };

  /* ------------------------------------------------------------------ */
  /* Copii                                                               */
  /* ------------------------------------------------------------------ */
  G.copilG = function (o) {
    o = o || {};
    const par = o.par || '#7a4b2a';
    let coafura;
    if (o.stil === 'codite') {
      coafura =
        '<circle cx="24" cy="94" r="17" fill="' + par + '"/><circle cx="136" cy="94" r="17" fill="' + par + '"/>' +
        '<path d="M34 76 q-2 -56 46 -56 q48 0 46 56 q-20 -28 -46 -24 q-26 -4 -46 24z" fill="' + par + '"/>' +
        '<circle cx="32" cy="76" r="8" fill="#ff6fae"/><circle cx="128" cy="76" r="8" fill="#ff6fae"/>';
    } else if (o.stil === 'coc') {
      coafura = '<circle cx="80" cy="20" r="18" fill="' + par + '"/><path d="M34 78 q-4 -58 46 -58 q50 0 46 58 q-18 -30 -46 -28 q-28 -2 -46 28z" fill="' + par + '"/>';
    } else if (o.stil === 'bucle') {
      coafura = [[44, 44], [62, 30], [82, 26], [102, 32], [118, 46], [36, 62], [124, 64]].map((p) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="15" fill="' + par + '"/>').join('');
    } else {
      coafura = '<path d="M34 72 q0 -52 46 -52 q46 0 46 52 q-10 -20 -28 -24 q-12 10 -32 8 q-18 0 -32 16z" fill="' + par + '"/>';
    }
    return (
      '<g class="copil ' + (o.cls || '') + '">' +
      '<path d="M16 172 q0 -56 64 -56 q64 0 64 56z" fill="' + (o.haina || C.mov) + '"/>' +
      '<rect x="68" y="104" width="24" height="24" fill="' + (o.piele || C.piele) + '"/>' +
      '<circle cx="80" cy="74" r="46" fill="' + (o.piele || C.piele) + '"/>' +
      coafura +
      '<circle cx="54" cy="92" r="8" fill="#ff9d8a" opacity=".7"/><circle cx="106" cy="92" r="8" fill="#ff9d8a" opacity=".7"/>' +
      '<ellipse cx="64" cy="76" rx="5.500" ry="7" fill="' + C.inchis + '"/><ellipse cx="96" cy="76" rx="5.500" ry="7" fill="' + C.inchis + '"/>' +
      '<circle cx="66" cy="73" r="2" fill="#fff"/><circle cx="98" cy="73" r="2" fill="#fff"/>' +
      '<path d="M64 94 q16 16 32 0z" fill="#7a3b2e" stroke="#7a3b2e" stroke-width="3" stroke-linejoin="round"/>' +
      '</g>'
    );
  };

  /* ------------------------------------------------------------------ */
  /* Pictograme pentru butoane și mânuța care arată                      */
  /* ------------------------------------------------------------------ */
  G.play = function () {
    return svg('0 0 100 100', '<polygon points="39,27 77,50 39,73" fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round"/>');
  };

  G.difuzor = function () {
    return svg(
      '0 0 100 100',
      '<polygon points="12,38 32,38 56,18 56,82 32,62 12,62" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>' +
        '<g class="unde" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M68 37 q10 13 0 26"/><path d="M79 25 q20 25 0 50"/></g>'
    );
  };

  G.mana = function () {
    const contur = 'stroke="' + C.inchis + '" stroke-width="5" stroke-linejoin="round"';
    return svg(
      '0 0 130 150',
      '<g transform="rotate(-28 65 75)">' +
        '<rect x="36" y="112" width="58" height="28" rx="8" fill="' + C.rosu + '" ' + contur + '/>' +
        '<rect x="18" y="70" width="26" height="42" rx="13" fill="#fff" ' + contur + ' transform="rotate(-24 31 91)"/>' +
        '<rect x="32" y="58" width="66" height="62" rx="20" fill="#fff" ' + contur + '/>' +
        '<rect x="52" y="6" width="26" height="76" rx="13" fill="#fff" ' + contur + '/>' +
        '<rect x="55" y="60" width="20" height="26" fill="#fff"/>' +
        '<path d="M80 66 v22 M90 72 v16" stroke="' + C.inchis + '" stroke-width="4" stroke-linecap="round" opacity=".5"/>' +
        '</g>'
    );
  };

  /* Bifa verde de pe locurile deja vizitate pe hartă. */
  G.bifa = function () {
    return svg('0 0 64 64', '<circle cx="32" cy="32" r="28" fill="' + C.verde + '" stroke="#fff" stroke-width="5"/><path d="M19 33 l9 9 l17 -19" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>');
  };
})();
