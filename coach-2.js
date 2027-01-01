(function () {
  'use strict';
  var abschnitt = document.getElementById('coach');
  var szene = document.getElementById('coachSzene');
  if (!abschnitt || !szene || !window.IntersectionObserver || !window.requestAnimationFrame) return;
  var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var zeiger = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var buehne = szene.querySelector('.c-buehne');

  function hol(name) { return abschnitt.querySelector('[data-c="' + name + '"]'); }
  function klemm(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function stueck(p, a, b) { return klemm((p - a) / (b - a)); }
  function sanft(t) { return t * t * (3 - 2 * t); }
  function aus(t) { return 1 - Math.pow(1 - t, 3); }
  function federn(t) { var s = 1.35; t = t - 1; return t * t * ((s + 1) * t + s) + 1; }
  function misch(a, b, t) { return a + (b - a) * t; }
  function r(x) { return Math.round(x * 100) / 100; }

  function setze(el, bewegung, deckkraft) {
    var m = el.cMerk || (el.cMerk = {});
    if (m.b !== bewegung) { m.b = bewegung; el.style.transform = bewegung; }
    if (deckkraft !== undefined) {
      var d = deckkraft < .004 ? 0 : deckkraft > .996 ? 1 : Math.round(deckkraft * 1000) / 1000;
      if (m.d !== d) { m.d = d; el.style.opacity = d; el.style.visibility = d === 0 ? 'hidden' : 'visible'; }
    }
  }

  var IDEEN = [
    { text: 'Lachs, Kartoffeln, Brokkoli · 700 kcal', kcal: 700, g: [52, 50, 28] },
    { text: '250 g Skyr mit Beeren · 200 kcal', kcal: 200, g: [28, 17, 1] }
  ];
  var ANFANG = { kcal: 1490, g: [97, 178, 42] }, ZIEL = { kcal: 2450, g: [165, 280, 75] };
  var elVorschlag = hol('vorschlag'), elJa = hol('ja'), elNein = hol('nein'), elIdee = hol('idee');
  var elRing = hol('ring'), elKcal = hol('kcal');
  var idee = 0, drin = false, vonHand = false, gezeigt = ANFANG.kcal, zielKcal = ANFANG.kcal, klappt = 0;

  function punkt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function tagSetzen() {
    var plus = drin ? IDEEN[idee] : { kcal: 0, g: [0, 0, 0] };
    zielKcal = ANFANG.kcal + plus.kcal;
    elRing.style.strokeDashoffset = (264 * (1 - zielKcal / ZIEL.kcal)).toFixed(1);
    for (var i = 0; i < 3; i++) {
      var w = ANFANG.g[i] + plus.g[i];
      hol('g' + i).textContent = w;
      hol('b' + i).style.setProperty('--w', (w / ZIEL.g[i]).toFixed(3));
    }
    if (ruhig) { gezeigt = zielKcal; elKcal.textContent = punkt(gezeigt); }
  }
  function uebernehmen(an) {
    if (drin === an) return;
    drin = an;
    elVorschlag.classList.toggle('fertig', an);
    elJa.textContent = an ? '✓ Eingetragen' : 'Übernehmen';
    elNein.tabIndex = an ? -1 : 0;
    tagSetzen();
  }
  elJa.addEventListener('click', function () { vonHand = true; uebernehmen(!drin); });
  elNein.addEventListener('click', function () {
    vonHand = true;
    idee = 1 - idee;
    if (ruhig) { elIdee.textContent = IDEEN[idee].text; return; }
    klappt = 1;
    setTimeout(function () { elIdee.textContent = IDEEN[idee].text; }, 190);
  });

  if (ruhig) return;
  abschnitt.classList.add('c-lebt');

  var elRaum = hol('raum'), elHandy = hol('handy'), elKopf = hol('kopf'), elUnter = hol('unter'), elWort1 = hol('wort1'), elWort2 = hol('wort2');
  var elEingabe = hol('eingabe'), elPillen = hol('pillen'), elSchatten = hol('schatten'), elFrage = hol('frage'), elDenkt = hol('denkt'), elZeile1 = hol('zeile1'), elZeile2 = hol('zeile2');
  var elTag = hol('tag'), elWoche = hol('woche'), elGewicht = hol('gewicht');
  var elWende = hol('wende'), elRauch = hol('rauch'), elNacht = hol('nacht'), elFeld = hol('feld'), elFeldKarte = hol('feldkarte');
  var saetze = [hol('satz1'), hol('satz2')];
  var fenster = [[.27, .62], [.62, 2]];

  var B = 0, H = 0, W = 0, V = 0, Vz = 0, hh = 0, schmal = false, stapel = false, hoehe = {};
  function ableiten() {
    hoehe.oben = Math.max(78 + hoehe.satz + 30, V * .24);
    var frei = V * .125 + hoehe.kopf + 14, halb = hh * .26;
    hoehe.karte = Math.max(.7, Math.min(1, (V - 10 - frei) / (2 * halb)));
    hoehe.start = Math.max(V * .715, frei + halb * hoehe.karte);
    hoehe.schub = Math.max(B * .15, hoehe.oben + (elVorschlag.offsetTop + elVorschlag.offsetHeight) * 1.05 + 16 - (V - 14 - hoehe.tag * 1.086));
  }
  var S = 1, klein = '', zoomGeht = null, bildDa = false, elBild = hol('rauchbild'), elFertig = hol('fertig');
  function bildSetzen() {
    if (!elBild.complete || !elBild.naturalWidth) return;
    var zwei = elFertig.firstChild || elFertig.appendChild(new Image());
    zwei.alt = ''; zwei.onload = function () { bildDa = true; };
    if (zwei.src !== elBild.currentSrc) { bildDa = false; zwei.src = elBild.currentSrc; }
  }
  elBild.addEventListener('load', bildSetzen); bildSetzen();
  function zoomPruefen() {
    var e = document.createElement('div');
    e.style.cssText = 'position:fixed;left:0;top:0;width:100px;height:10px;visibility:hidden;zoom:2;transform:translate3d(10px,0,0) scale3d(.5,.5,.5)';
    document.body.appendChild(e);
    var q = e.getBoundingClientRect();
    document.body.removeChild(e);
    return Math.abs(q.width - 100) < 1 && Math.abs(q.left - 70) < 1;
  }
  function messen() {
    abschnitt.classList.remove('c-fein');
    W = buehne.clientWidth; H = buehne.clientHeight; Vz = Math.min(H, window.innerHeight);
    if (!V || Math.abs(Vz - V) > 200) V = Vz;
    schmal = W <= 900;
    B = elHandy.offsetWidth; hh = elHandy.offsetHeight;
    hoehe.tag = elTag.offsetHeight; hoehe.woche = elWoche.offsetHeight; hoehe.kopf = elKopf.offsetHeight; hoehe.satz = saetze[0].offsetHeight;
    ableiten();
    stapel = W <= 900 && H >= 660;
    abschnitt.classList.toggle('c-stapel', stapel);
    if (zoomGeht === null) zoomGeht = zoomPruefen();
    S = zoomGeht && !schmal && (window.devicePixelRatio || 1) < 1.9 ? 2 : 1;
    klein = S > 1 ? ' scale3d(.5,.5,.5)' : '';
    abschnitt.classList.toggle('c-fein', S > 1);
  }

  var zielX = 0, zielY = 0, mausX = 0, mausY = 0;
  function gefuehrt(x, y, stark) {
    var q = buehne.getBoundingClientRect();
    var nx = (x - q.left) / Math.max(1, q.width), ny = (y - q.top) / Math.max(1, q.height);
    zielX = (klemm(nx) - .5) * 2 * stark; zielY = (klemm(ny) - .5) * 2 * stark;
  }
  if (zeiger) {
    buehne.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') gefuehrt(e.clientX, e.clientY, 1); }, { passive: true });
    buehne.addEventListener('pointerleave', function () { zielX = 0; zielY = 0; });
  }
  buehne.addEventListener('touchmove', function (e) { var f = e.touches[0]; if (f) gefuehrt(f.clientX, f.clientY, .55); }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (typ) { buehne.addEventListener(typ, function () { zielX = 0; zielY = 0; }, { passive: true }); });

  var GRAD = { k: [0, 3, 6, 9, 12, 15, 18, 21, 24, 26, 28, 30, 32, 34, 36, 38, 40], h: [90, 87, 84, 82] }, gr;
  for (gr = 42.5; gr < 81; gr += 2.5) GRAD.k.push(gr);
  GRAD.k.push(82, 84, 87, 90);
  for (gr = 80; gr >= 0; gr -= 2.5) GRAD.h.push(gr);
  var RAND = {
    k: { l: [-.3629, -.3618, -.3599, -.357, -.3528, -.348, -.3426, -.336, -.3285, -.3232, -.3174, -.3113, -.3049, -.2983, -.2911, -.284, -.2763, -.267, -.2577, -.2479, -.238, -.2272, -.2163, -.2051, -.1937, -.1821, -.1699, -.1574, -.1448, -.132, -.1191, -.1062, -.0925, -.0821, -.0713, -.0569, -.0562],
      v: [.3644, .3635, .3616, .3587, .3547, .3496, .3436, .3364, .3283, .3223, .3158, .3089, .3016, .2938, .2856, .277, .268, .2561, .2437, .2307, .2172, .2031, .1886, .1736, .1581, .1423, .1262, .1097, .093, .076, .0588, .0415, .0241, 0, 0, 0, 0],
      r: [.3629, .363, .3623, .3631, .3624, .3611, .3587, .3553, .3507, .3471, .3429, .3383, .3334, .328, .3221, .3157, .3089, .2998, .2901, .2795, .2691, .2587, .2476, .2362, .2238, .2112, .1981, .1843, .1701, .1557, .1411, .1262, .1125, .1013, .0899, .0727, .0552] },
    h: { l: [-.0452, -.0634, -.0819, -.0937, -.1062, -.1212, -.136, -.1507, -.1649, -.179, -.1924, -.2055, -.2181, -.2305, -.242, -.2531, -.2635, -.2736, -.2827, -.2915, -.2996, -.3066, -.3133, -.3193, -.3245, -.3291, -.3329, -.336, -.3386, -.3403, -.3416, -.3433, -.3441, -.3447, -.345, -.3458, -.3464],
      v: [0, 0, 0, 0, -.0193, -.0355, -.0517, -.0678, -.0838, -.0996, -.1152, -.1305, -.1456, -.1603, -.1747, -.1887, -.2023, -.2154, -.228, -.2401, -.2517, -.2626, -.273, -.2828, -.2918, -.3003, -.308, -.3151, -.3214, -.3271, -.332, -.3362, -.3397, -.3424, -.3444, -.3457, -.3463],
      r: [.0456, .0564, .0728, .0838, .0946, .1079, .121, .1339, .1467, .1591, .1711, .1832, .1949, .2062, .2172, .2276, .2381, .248, .2576, .2665, .2754, .2837, .2915, .2988, .3058, .3122, .318, .3235, .3283, .3326, .3364, .3396, .3422, .3442, .3456, .3466, .3468] }
  };
  var FORM = { k: .7, h: .62 }, KANTE = { hoch: .752, stauch: .734 }, RUHE = 9, drehbild = { k: [], h: [] }, geladen = false;
  var NR = { k: [], h: [] };
  function auswahl(art, dicht) {
    var G = [], R = { l: [], v: [], r: [] };
    GRAD[art].forEach(function (w, i) { if (i >= dicht && i % 2) return; G.push(w); NR[art].push(i); for (var x in R) R[x].push(RAND[art][x][i]); });
    GRAD[art] = G; RAND[art] = R;
  }
  function laden() {
    if (geladen) return;
    geladen = true;
    auswahl('k', W > 900 ? 99 : RUHE); auswahl('h', 99);
    function eins(art, i) {
      var im = new Image();
      im.decoding = 'async';
      var nr = NR[art][i];
      im.nr = i;
      im.onload = function () { var ja = function () { im.da = true; }; if (im.decode) im.decode().then(ja, ja); else ja(); };
      im.src = 'media/coach/wende/' + (W > 900 || (art === 'k' && i < RUHE) ? 'g/' : 'm/') + art + 'f-' + (nr < 10 ? '0' : '') + nr + '.webp';
      drehbild[art][i] = im;
    }
    var zuerst = [4, 3, 5, 2, 6, 1, 7, 0, 8], i, s;
    zuerst.forEach(function (n) { eins('k', n); });
    for (s = 0; s < 2; s++) {
      for (i = RUHE + 1 - s; i < GRAD.k.length; i += 2) eins('k', i);
      for (i = s; i < GRAD.h.length; i += 2) eins('h', i);
    }
  }
  function lage(art, grad, hoch, stauch, deck) {
    var L = GRAD[art], auf = art === 'k', n = 0, B2 = drehbild[art], R = RAND[art];
    while (n < L.length - 2 && (auf ? L[n + 1] <= grad : L[n + 1] >= grad)) n++;
    var t = klemm((grad - L[n]) / (L[n + 1] - L[n])), anteil = t, a = B2[n], b = B2[n + 1];
    var li = misch(R.l[n], R.l[n + 1], t), re = misch(R.r[n], R.r[n + 1], t);
    function wand(m) { return L[m] > 80 || Math.min(R.v[m] - R.l[m], R.r[m] - R.v[m]) < .004 ? null : R.v[m]; }
    var va = wand(n), vb = wand(n + 1), vo = va === null || vb === null ? null : misch(va, vb, t);
    function zug(bild) {
      var m = bild.nr, v = vo === null ? null : wand(m), P = [R.l[m], R.r[m]], Z = [li, re], teile = [], i, s;
      if (v !== null) { P.splice(1, 0, v); Z.splice(1, 0, vo); }
      for (i = 0; i < P.length - 1; i++) { s = (Z[i + 1] - Z[i]) / (P[i + 1] - P[i]); teile.push([P[i] - (i ? 0 : .012), P[i + 1] + (i < P.length - 2 ? 0 : .012), s, Z[i] - P[i] * s]); }
      var e = teile[0], l = teile[teile.length - 1];
      teile.unshift([-.5, e[0], 1, e[0] * e[2] + e[3] - e[0]]);
      teile.push([l[1], .5, 1, l[1] * l[2] + l[3] - l[1]]);
      return teile;
    }
    if (!a || !a.da) { for (var s = 1; s < L.length && !(a && a.da); s++) a = (B2[n - s] && B2[n - s].da) ? B2[n - s] : B2[n + s]; anteil = 0; }
    if (!a || !a.da) return null;
    if (!b || !b.da || anteil < .03) { b = null; anteil = 0; }
    return { a: a, b: b, za: zug(a), zb: b && zug(b), f: anteil, h: hoch, w: hoch * FORM[art] * (stauch || 1), d: deck === undefined ? 1 : deck, z: a.src.slice(-10) + n + ':' + Math.round(t * 40) + '/' + Math.round(hoch * 4) + '/' + Math.round((deck === undefined ? 1 : deck) * 50) + '/' + Math.round((stauch || 1) * 200) };
  }
  function drehen(flaeche, lagen, breite, hoeheCss) {
    var k = Math.min(2, (window.devicePixelRatio || 1) * (flaeche === elWende ? S : 1)), w = Math.round(breite * k), h = Math.round(hoeheCss * k), m = flaeche.cMal || (flaeche.cMal = {});
    lagen = lagen.filter(Boolean);
    if (!lagen.length) return;
    var zeichen = w + '|' + lagen.map(function (l) { return l.z; }).join('|');
    if (m.z === zeichen) return;
    m.z = zeichen;
    if (flaeche.width !== w || flaeche.height !== h) { flaeche.width = w; flaeche.height = h; flaeche.style.width = breite + 'px'; flaeche.style.height = hoeheCss + 'px'; }
    var g = m.g || (m.g = flaeche.getContext('2d'));
    g.globalAlpha = 1;
    g.clearRect(0, 0, w, h);
    g.imageSmoothingQuality = 'high';
    lagen.forEach(function (l) {
      var iw = l.w * k, ih = l.h * k, y = (h - ih) / 2;
      function mal(bild, zug) {
        var bw = bild.naturalWidth, bh = bild.naturalHeight;
        zug.forEach(function (t, i) {
          var bis = t[1] + (i === 1 && zug.length === 4 ? 1.5 / (iw * t[2]) : 0);
          g.drawImage(bild, (t[0] + .5) * bw, 0, (bis - t[0]) * bw, bh, w / 2 + iw * (t[0] * t[2] + t[3]), y, iw * (bis - t[0]) * t[2], ih);
        });
      }
      g.globalAlpha = l.d;
      mal(l.a, l.za);
      if (l.b) { g.globalAlpha = l.d * l.f; mal(l.b, l.zb); }
    });
  }

  function karte(el, von, nach, t, auch) {
    var k = federn(t), d = stueck(t, 0, .35);
    var x = misch(von[0], nach[0], k), y = misch(von[1], nach[1], k), z = misch(von[2], nach[2], k);
    setze(el, 'translate(-50%,-50%) translate3d(' + r(x) + 'px,' + r(y) + 'px,' + r(z) + 'px) rotateY(' + r(misch(von[3], nach[3], k)) + 'deg) rotateX(' + r(misch(von[4], nach[4], k)) + 'deg) rotateZ(' + r(misch(von[5], nach[5], k)) + 'deg) scale(' + r(misch(.55, nach[6] || 1, k)) + ')', d * (auch === undefined ? 1 : auch));
  }

  var tafeln = Array.prototype.map.call(abschnitt.querySelectorAll('.c-tafel'), function (el, i) {
    var o = { el: el, i: i, innen: el.querySelector('.c-tafel-innen'), glanz: el.querySelector('.c-glanz'), dunkel: el.querySelector('.c-abdunkeln'), kopf: el.querySelector('.c-tafel-text'), raus: Array.prototype.slice.call(el.querySelectorAll('.c-raus')), x: 0, y: 0, zx: 0, zy: 0, an: 0, zan: 0, t: 0 };
    if (zeiger) {
      el.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var q = el.getBoundingClientRect();
        o.zx = (e.clientX - q.left) / q.width - .5; o.zy = (e.clientY - q.top) / q.height - .5; o.zan = 1;
      }, { passive: true });
      el.addEventListener('pointerleave', function () { o.zx = 0; o.zy = 0; o.zan = 0; });
    }
    return o;
  });

  function galerie(zeit, k) {
    var mobil = W <= 900;
    for (var i = 0; i < tafeln.length; i++) {
      var o = tafeln[i], q = o.el.getBoundingClientRect();
      if (q.bottom < -200 || q.top > window.innerHeight + 300) continue;
      o.x += (o.zx - o.x) * k; o.y += (o.zy - o.y) * k; o.an += (o.zan - o.an) * k;
      var t = aus(stueck(window.innerHeight - q.top, mobil ? 20 : 60 + i * 70, mobil ? 460 : 620 + i * 70));
      var seite = mobil ? 0 : i - 1;
      var deck = 0;
      if (stapel && tafeln[i + 1]) deck = klemm(1 - (tafeln[i + 1].el.getBoundingClientRect().top - q.top) / q.height);
      var hier = mobil ? (q.top + q.height / 2 - window.innerHeight / 2) / window.innerHeight : 0;
      var ry = misch(seite * -24, seite * -2.5, t) + o.x * 12 + (mobil ? Math.sin(zeit * .7 + i) * .9 : Math.sin(zeit * .6 + i * 1.7) * .7);
      var rx = misch(mobil ? 16 : 10, 0, t) - o.y * 9 + hier * (mobil ? 3 : 0) + deck * 4;
      setze(o.innen, 'translate3d(0,' + r((misch(mobil ? 60 : 130, 0, t) - deck * 14) / S) + 'px,' + r((misch(-240, 0, t) - deck * 90) / S) + 'px) rotateX(' + r(rx) + 'deg) rotateY(' + r(ry) + 'deg)' + klein, mobil ? undefined : stueck(t, 0, .4));
      setze(o.dunkel, '', deck * .62);
      setze(o.kopf, 'translateZ(46px)');
      setze(o.glanz, 'translate3d(' + r((o.x + .5) * q.width) + 'px,' + r((o.y + .5) * q.height) + 'px,0)', o.an);
      for (var j = 0; j < o.raus.length; j++) {
        var e = o.raus[j], tiefe = +e.getAttribute('data-z') * (mobil ? .5 : .62);
        var s2 = federn(stueck(t, .3 + j * .14, .78 + j * .11));
        setze(e, 'translate3d(' + r(o.x * tiefe * .16) + 'px,' + r(misch(70, 0, s2) + o.y * tiefe * .12) + 'px,' + r(misch(-30, tiefe, s2)) + 'px) rotateZ(' + r(misch(j % 2 ? 4 : -4, 0, s2)) + 'deg)', stueck(t, .3 + j * .14, .5 + j * .14));
      }
    }
  }

  function feld(zeit) {
    var q = elFeld.getBoundingClientRect(), h = window.innerHeight;
    if (q.bottom < -60 || q.top > h + 60) return;
    var t = aus(stueck(h - q.top, 40, h * .75));
    setze(elFeldKarte, 'translate(-50%,-50%) translate3d(0,' + r(misch(70, 0, t)) + 'px,0)', stueck(t, 0, .3));
    drehen(elFeldKarte, [lage('k', Math.max(2, misch(72, 22, t) + Math.sin(zeit * .6) * 4 - mausX * 6), 346)], 262, 350);
  }

  var p = 0, letzte = 0, start = 0, zahlAn = false, alsKarte = null;
  function lauf(jetzt) {
    if (!laeuft) return;
    window.requestAnimationFrame(lauf);
    if (!start) { start = jetzt; letzte = jetzt; }
    var dt = Math.min(.05, (jetzt - letzte) / 1000); letzte = jetzt;
    var zeit = (jetzt - start) / 1000, k = 1 - Math.exp(-dt * 7);
    var q = szene.getBoundingClientRect(), weg = Math.max(1, q.height - H);
    var roh = -q.top / weg, nah = klemm(1 - q.top / window.innerHeight);
    var schritt = (klemm(roh) - p) * (1 - Math.exp(-dt * 11)), hoechstens = dt * .6;
    p += Math.max(-hoechstens * 1.6, Math.min(hoechstens, schritt));
    mausX += (zielX - mausX) * k; mausY += (zielY - mausY) * k;
    if (Math.abs(Vz - V) > .5) { V += (Vz - V) * k; ableiten(); }

    if (q.bottom > -40 && q.top < window.innerHeight + 40) szeneMalen(zeit, nah);
    galerie(zeit, k);
    feld(zeit);
    if (gezeigt !== zielKcal) { gezeigt += (zielKcal - gezeigt) * (1 - Math.exp(-dt * 8)); if (Math.abs(gezeigt - zielKcal) <= 2) gezeigt = zielKcal; elKcal.textContent = punkt(gezeigt); }
    if (klappt > 0) klappt = Math.max(0, klappt - dt * 2.6);
  }

  function szeneMalen(zeit, nah) {
    var tief = 'translate3d(0,' + r(misch(2.4, -2.4, p)) + '%,0)', steht = bildDa && p >= .32;
    setze(elRauch, tief, steht ? 0 : 1);
    setze(elFertig, tief, steht ? 1 : 0);
    setze(elNacht, '', steht ? 0 : misch(schmal ? 0 : .06, schmal ? .42 : .5, stueck(p, .16, .32)));
    if (!schmal) setze(elSchatten, '', steht ? 0 : stueck(p, .2, .3));

    var auf = stueck(p, schmal ? 0 : .045, .27), auf2 = aus(auf), dreh2 = sanft(stueck(p, .46, .6)), dreh3 = sanft(stueck(p, .62, .74));
    var gedreht = 180 * sanft(stueck(p, .03, .27)), karteDa = p < .2695;
    if (karteDa !== alsKarte) { alsKarte = karteDa; elHandy.classList.toggle('karte', karteDa); }
    setze(elWende, 'translate(-50%,-50%)', karteDa ? 1 : 0);
    if (karteDa) {
      var ruhe = 19 + Math.sin(zeit * .7) * 4 - mausX * 9;
      var lagen = [], beide = stueck(gedreht, 82, 98), gk = Math.min(1, gedreht / 90), gh = klemm((gedreht - 90) / 90);
      if (beide < 1) lagen.push(lage('k', misch(Math.max(4, Math.min(34, ruhe)), 90, gk), hh * KANTE.hoch * misch(schmal ? .82 * hoehe.karte : .925, 1, gk), misch(1, KANTE.stauch, stueck(gedreht, 62, 88))));
      if (beide > 0) lagen.push(lage('h', misch(90, 0, gh), hh * 1.147 * misch(.64, 1, gh), 1, sanft(beide)));
      drehen(elWende, lagen, Math.round(hh * .72), Math.round(hh * 1.15));
    }
    var still = stueck(p, .03, .3);
    var wiege = Math.sin(zeit * .55) * .8 * still, wiege2 = Math.cos(zeit * .47) * .6 * still;

    var mitteX = W / 2, mitteY, x, y;
    if (schmal) {
      var oben = hoehe.oben;
      mitteY = oben + hh / 2; x = 0;
      y = misch(hoehe.start - mitteY, 0, auf2);
    } else {
      mitteY = H * .535; x = misch(0, Math.min(W * .175, B * .745), sanft(stueck(p, .08, .27)));
      y = misch(H * .845 - mitteY, 0, auf2);
    }
    setze(elRaum, 'translate3d(' + r((mitteX + x) / S) + 'px,' + r((mitteY + y) / S) + 'px,0) rotateX(' + r(-mausY * 5 * still + wiege2 * .6) + 'deg) rotateY(' + r(mausX * 9 * still + wiege) + 'deg)' + klein);

    var neig = sanft(stueck(p, .27, .36));
    var ry = misch(misch(misch(0, schmal ? -5 : -9, neig), schmal ? 4 : 6, dreh2), 0, dreh3);
    var rx = misch(misch(0, 4, neig), 0, dreh3), rz = misch(misch(0, .6, neig), 0, dreh2);
    setze(elHandy, 'translate(-50%,-50%) rotateX(' + r(rx) + 'deg) rotateY(' + r(ry) + 'deg) rotateZ(' + r(rz) + 'deg) scale(' + r(schmal ? 1 : misch(1, 1.03, dreh3)) + ')');

    var weg1 = stueck(p, .06, .22);
    var kopfY = schmal ? V * .125 : H * .37 - hoehe.kopf / 2;
    setze(elKopf, 'translate3d(0,' + r(kopfY + misch(60, 0, nah) - weg1 * (schmal ? 90 : 20)) + 'px,0) scale(' + r(1 + weg1 * (schmal ? .06 : .14)) + ')', misch(.15, 1, stueck(nah, .25, .8)) * (1 - stueck(p, .1, .22)));
    setze(elUnter, '', schmal ? 1 : 1 - stueck(p, .035, .06));
    var breit = (schmal ? W * .16 : W * .11) * sanft(stueck(p, .03, .22));
    setze(elWort1, 'translate3d(' + r(-breit - mausX * 9) + 'px,' + r(-mausY * 6) + 'px,0)');
    setze(elWort2, 'translate3d(' + r(breit - mausX * 14) + 'px,' + r(-mausY * 9) + 'px,0)');

    for (var i = 0; i < 2; i++) {
      var a = fenster[i][0], b = fenster[i][1], rein = aus(stueck(p, a, a + .05)), raus = i < 1 ? stueck(p, b - .04, b) : 0;
      var hub = misch(46, 0, rein) - raus * 46;
      setze(saetze[i], (schmal ? 'translate3d(0,' : 'translate3d(0,-50%,0) translate3d(0,') + r(hub) + 'px,0) rotateX(' + r(misch(-38, 0, rein) + raus * 34) + 'deg)', rein * (1 - raus));
    }

    var f = stueck(p, .27, .35), fk = federn(f);
    var schub = schmal ? sanft(stueck(p, .6, .68)) * hoehe.schub : 0;
    setze(elFrage, 'translate3d(' + r(misch(-B * .1, 0, fk)) + 'px,' + r(misch(B * .9, 0, fk) - schub) + 'px,' + r(misch(120, 12, sanft(stueck(p, .29, .38)))) + 'px) scale(' + r(misch(.6, 1, fk)) + ')', stueck(f, 0, .3) * (schmal ? 1 - stueck(p, .605, .635) : 1));
    setze(elPillen, '', 1 - stueck(p, .3, .34));
    setze(elEingabe, '', schmal ? 1 - stueck(p, .31, .35) : 1);
    setze(elDenkt, '', stueck(p, .34, .355) * (1 - stueck(p, .445, .455)));
    setze(elZeile1, 'translate(0,' + r(misch(18, 0, aus(stueck(p, .455, .5))) - schub) + 'px)', stueck(p, .455, .49) * (schmal && hoehe.schub > B * .17 ? 1 - stueck(p, .605, .635) : 1));
    setze(elZeile2, 'translate(0,' + r(misch(18, 0, aus(stueck(p, .53, .58))) - schub) + 'px)', stueck(p, .53, .565) * (schmal && hoehe.schub > B * .24 ? 1 - stueck(p, .615, .645) : 1));

    var v = stueck(p, .65, .74), vk = federn(v), klapp = Math.sin(klemm(klappt) * Math.PI) * 84;
    setze(elVorschlag, 'translate3d(0,' + r(misch(70, 0, vk) - schub) + 'px,' + r(misch(-20, schmal ? 44 : 62, vk)) + 'px) rotateX(' + r(misch(-50, 0, vk) + klapp) + 'deg) scale(' + r(misch(.8, 1.04, vk)) + ')', stueck(v, 0, .35));

    var hin = [0, B * .1, -60, 0, 0, 0];
    var nachT, vorn = sanft(stueck(p, .48, .57)), runter = sanft(stueck(p, .62, .72));
    var t1 = stueck(p, .33, .42), t2 = stueck(p, .36, .45), t3 = stueck(p, .39, .48);
    if (schmal) {
      var nahF = 1500 / (1500 - 118), sicht = H * .45, grenze = (V - 14 - sicht) / nahF + sicht - hoehe.tag / 2 - mitteY;
      var yW = (V - 14 - sicht) / (1500 / 1440) + sicht - hoehe.woche / 2 - mitteY, y1 = yW - hoehe.woche / 2 - hoehe.tag / 2 - 14;
      nachT = [0, misch(y1, grenze, Math.max(vorn, runter)), misch(60, 118, vorn), misch(4, 0, vorn), 2, misch(-.8, 0, vorn), 1];
      karte(elWoche, hin, [0, yW, 60, -4, 2, .8, 1], t2, 1 - stueck(p, .48, .53));
      setze(elGewicht, '', 0);
    } else {
      nachT = [misch(-B * .8, -B * .74, vorn), misch(B * .34, B * .36, vorn), misch(60, 130, vorn), misch(8, 4, vorn), 2, misch(-1, -.4, vorn), 1.03];
      karte(elWoche, hin, [B * .77, -B * .36, 50, -8, 2, .8, 1.03], t2, 1);
      karte(elGewicht, hin, [B * .77, B * .2, 80, -8, 2, -.8, 1.03], t3, 1);
    }
    karte(elTag, hin, nachT, t1);

    var an = p > .5;
    if (an !== zahlAn) { zahlAn = an; szene.classList.toggle('zahl', an); }
    if (!vonHand) { if (p > .87 && !drin) uebernehmen(true); else if (p < .82 && drin) uebernehmen(false); }
    else if (p < .55) { vonHand = false; uebernehmen(false); }
  }

  var laeuft = false;
  new IntersectionObserver(function (es) {
    var da = es[es.length - 1].isIntersecting;
    if (da) laden();
    if (da && !laeuft) { laeuft = true; letzte = 0; start = start && 0; messen(); window.requestAnimationFrame(lauf); } else if (!da) laeuft = false;
  }, { rootMargin: '60% 0px 60% 0px' }).observe(abschnitt);

  new IntersectionObserver(function (es, o) { if (es[es.length - 1].isIntersecting) { laden(); o.disconnect(); } }, { rootMargin: '200% 0px 200% 0px' }).observe(abschnitt);

  window.addEventListener('resize', messen);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { messen(); });
  messen();
})();
