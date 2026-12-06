/* Textele narațiunii.
 * Fiecare intrare: id: [voce, text].  voce = 'fulg' (spiridușul) sau 'mos' (Moș Crăciun).
 * Pentru fiecare id există fișierul audio/voce/<id>.mp3.
 * Dacă schimbi un text, rulează din nou unelte/genereaza_voce.py (sau înregistrează
 * tu vocea și salvează fișierul cu același nume).
 */
window.TEXTE = {
  /* ---------- Povestea ---------- */
  p1: ['fulg', 'Bună, prietene! Eu sunt Fulg, spiridușul lui Moș Crăciun.'],
  p2: ['fulg', 'Astăzi este Ajunul Crăciunului. Moș Crăciun are foarte multe drumuri de făcut, așa că m-a rugat pe mine să îl ajut.'],
  p3: ['fulg', 'Dar, vai! Cadourile s-au amestecat și nu mai știu care cadou este pentru cine.'],
  p4: ['fulg', 'Noroc că am sania fermecată și praful meu magic! Magia Crăciunului îi ajută pe copii să fie mai buni: să împartă, să ajute și să spună vorbe frumoase.'],
  p5: ['fulg', 'Vrei să fii ajutorul meu? Împreună ducem cadourile la copii, iar apoi îi pregătim lui Moș Crăciun lapte și fursecuri.'],
  p6: ['fulg', 'Apasă butonul verde și pornim!'],

  /* ---------- Tutorialul ---------- */
  t1: ['fulg', 'Uite sania mea fermecată! Apasă pe sanie, ca să pornim.'],
  t2: ['fulg', 'Bravo! Așa ne jucăm: apeși mereu pe ce strălucește.'],
  t3: ['fulg', 'Dacă vrei să mai auzi o dată ce am spus, apasă pe butonul cu difuzorul. Încearcă acum!'],
  t4: ['fulg', 'Exact așa! Acum hai la drum!'],

  /* ---------- Harta ---------- */
  h1: ['fulg', 'Aceasta este harta noastră. Prima oprire este căsuța din pădure. Apasă pe căsuța care strălucește!'],
  h2: ['fulg', 'Urmează satul de la munte. Apasă pe locul care strălucește!'],
  h3: ['fulg', 'Acum zburăm spre orașul cu luminițe. Apasă pe el!'],
  h4: ['fulg', 'Mai avem cadouri pentru iglul ursulețului. Apasă pe iglu!'],
  h5: ['fulg', 'Am dus toate cadourile! Acum hai la tine acasă, să îl așteptăm pe Moș Crăciun. Apasă pe casa care strălucește!'],

  /* ---------- Mesaje generale ---------- */
  gresit: ['fulg', 'Hmm, nu cred că e acesta. Mai încearcă!'],
  ajutor: ['fulg', 'Te ajut eu! Uite, acesta este. Apasă pe el!'],
  glob1: ['fulg', 'Ai primit un glob fermecat pentru brad! Uite cum zboară!'],
  glob: ['fulg', 'Încă un glob pentru bradul tău!'],
  urmatorul: ['fulg', 'Bravo! Și următorul!'],

  /* ---------- 1. Căsuța din pădure (asociere) ---------- */
  a_intro: ['fulg', 'Aici locuiește Ana. Uite la ce visează Ana!'],
  a_instr: ['fulg', 'Care este cadoul pe care și-l dorește Ana? Apasă pe el!'],
  a_hint: ['fulg', 'Uite, Ana visează la o păpușă. Caută cadoul cu păpușa!'],
  a_bravo: ['fulg', 'Bravo! Exact asta își dorea Ana: o păpușă!'],
  a_magie: ['fulg', 'Și acum, puțină magie! Praful meu magic îi șoptește Anei să își împartă jucăriile cu prietenii. Și tu poți face la fel!'],

  /* ---------- 2. Satul de la munte (culori) ---------- */
  c_intro: ['fulg', 'Am ajuns în satul de la munte. Uite ce acoperiș frumos are casa aceasta!'],
  c_instr: ['fulg', 'Alege cadoul care are aceeași culoare ca acoperișul!'],
  c_hint: ['fulg', 'Uite, acoperișul este roșu. Caută cadoul roșu!'],
  c_bravo: ['fulg', 'Bravo! Cadoul roșu, pentru casa cu acoperișul roșu!'],
  c_magie: ['fulg', 'Praful magic le șoptește copiilor de aici să își ajute părinții. Și tu poți să ajuți acasă!'],

  /* ---------- 3. Orașul cu luminițe (numărare) ---------- */
  n_intro: ['fulg', 'Acesta este orașul cu luminițe. La ferestre ne așteaptă frățiorii. Hai să îi numărăm!'],
  nr1: ['fulg', 'Unu!'],
  nr2: ['fulg', 'Doi!'],
  nr3: ['fulg', 'Trei!'],
  n_trei: ['fulg', 'Sunt trei frățiori. Fiecare primește câte un cadou.'],
  n_instr: ['fulg', 'Alege grupul care are tot atâtea cadouri câți copii sunt!'],
  n_hint: ['fulg', 'Sunt trei copii. Caută grupul cu trei cadouri: unu, doi, trei!'],
  n_bravo: ['fulg', 'Bravo! Trei cadouri pentru trei frățiori!'],
  n_magie: ['fulg', 'Praful magic le șoptește frățiorilor să se joace frumos împreună, fără să se certe.'],

  /* ---------- 4. Iglul ursulețului (forme, apoi formă și culoare) ---------- */
  u_intro: ['fulg', 'Brr, ce frig e aici! Acesta este iglul ursulețului polar. El i-a trimis lui Moș Crăciun o scrisoare cu un desen.'],
  u_instr1: ['fulg', 'Alege cadoul care are aceeași formă ca desenul din scrisoare!'],
  u_hint1: ['fulg', 'Uite, ursulețul a desenat o inimă. Caută cadoul în formă de inimă!'],
  u_bravo1: ['fulg', 'Bravo! Cadoul în formă de inimă!'],
  u_intro2: ['fulg', 'Stai puțin! Mai este o scrisoare, de la surioara ursulețului.'],
  u_instr2: ['fulg', 'Acum fii atent la formă și la culoare! Alege cadoul care arată exact ca desenul.'],
  u_hint2: ['fulg', 'Surioara a desenat o stea albastră. Caută steaua albastră!'],
  u_bravo2: ['fulg', 'Minunat! Steaua albastră era cadoul potrivit!'],
  u_magie: ['fulg', 'Praful magic le șoptește ursuleților să aibă grijă de prietenii lor.'],

  /* ---------- 5. Acasă: fursecuri și lapte ---------- */
  b_intro: ['fulg', 'Am ajuns acasă la tine! La noapte vine Moș Crăciun. Hai să îi pregătim fursecuri și un pahar cu lapte! Uite rețeta, este toată în desene.'],

  b1_instr: ['fulg', 'Pune în bol ce arată rețeta: două ouă și trei linguri de miere. Apasă pe ele, câte unul!'],
  b1_gresit: ['fulg', 'Hmm, morcovul nu este în rețetă. Mai încearcă!'],
  b1_hint_ou: ['fulg', 'Uite, pe rețetă este desenat un ou. Caută oul!'],
  b1_hint_miere: ['fulg', 'Mai trebuie miere. Caută borcanul cu miere!'],
  b1_destule_oua: ['fulg', 'Avem deja destule ouă!'],
  b1_destula_miere: ['fulg', 'Avem deja destulă miere!'],
  ou1: ['fulg', 'Un ou!'],
  ou2: ['fulg', 'Două ouă!'],
  m1: ['fulg', 'O lingură de miere!'],
  m2: ['fulg', 'Două linguri!'],
  m3: ['fulg', 'Trei linguri!'],
  b1_bravo: ['fulg', 'Bravo! Avem tot ce ne trebuie în bol.'],

  b2_instr1: ['fulg', 'Acum facem aluatul. Cu ce amestecăm? Apasă pe ce ne trebuie întâi!'],
  b2_hint1: ['fulg', 'Întâi amestecăm cu telul. Caută telul!'],
  b2_instr2: ['fulg', 'Aluatul este amestecat! Acum, cu ce îl întindem?'],
  b2_hint2: ['fulg', 'Aluatul se întinde cu sucitorul. Caută sucitorul!'],
  b2_bravo: ['fulg', 'Ce aluat frumos și neted!'],

  b3_instr: ['fulg', 'Acum tăiem fursecurile. Uită-te pe tavă: alege forma care se potrivește cu locul care strălucește!'],
  b3_hint_stea: ['fulg', 'Pe tavă strălucește o stea. Caută forma de stea!'],
  b3_hint_brad: ['fulg', 'Pe tavă strălucește un brăduț. Caută forma de brăduț!'],
  b3_hint_clopotel: ['fulg', 'Pe tavă strălucește un clopoțel. Caută forma de clopoțel!'],
  b3_cuptor: ['fulg', 'Acum le coacem. Cuptorul este fierbinte, așa că îl deschid eu! Copiii nu ating cuptorul fierbinte.'],
  b3_gata: ['fulg', 'Mmm, ce frumos miroase!'],

  b4_instr: ['fulg', 'Hai să le decorăm! Uită-te la fursecul model și alege glazura de aceeași culoare.'],
  b4_hint_verde: ['fulg', 'Brăduțul model este verde. Caută glazura verde!'],
  b4_hint_galben: ['fulg', 'Steaua model este galbenă. Caută glazura galbenă!'],
  b4_hint_rosu: ['fulg', 'Clopoțelul model este roșu. Caută glazura roșie!'],
  b4_liber: ['fulg', 'Acum pune bomboane colorate, cum vrei tu! Când ai terminat, apasă butonul verde.'],
  b4_bravo: ['fulg', 'Ce fursecuri frumoase ai făcut!'],

  lapte_instr: ['fulg', 'Mai lipsește laptele! Apasă pe cana cu lapte, ca să umplem paharul.'],
  lapte_bravo: ['fulg', 'Gata! Lapte și fursecuri pentru Moș Crăciun. Primești încă un glob!'],

  /* ---------- Finalul ---------- */
  f1: ['fulg', 'Am pus fursecurile și laptele lângă brad. Uite ce frumos este bradul cu globurile tale! Mai lipsește steaua. Apasă pe stea, ca să o punem în vârf!'],
  f2: ['fulg', 'Ce brad minunat! Acum este timpul de culcare. Moș Crăciun vine doar când copiii dorm. Apasă pe veioză, ca să stingem lumina.'],
  f3: ['fulg', 'Șșș... Ascultă! Se aud clopoței!'],
  mos1: ['mos', 'Ho, ho, ho! Lapte și fursecuri pentru mine? Mmm, cele mai bune fursecuri!'],
  mos2: ['mos', 'Îți mulțumesc că l-ai ajutat pe Fulg și că ești un copil bun. Pentru tine am o diplomă de Spiriduș de onoare!'],
  f4: ['fulg', 'Felicitări! Ești Spiriduș de onoare! Nu uita: fii bun în fiecare zi, nu doar de Crăciun. Dacă vrei să ne mai jucăm, apasă butonul verde.']
};
