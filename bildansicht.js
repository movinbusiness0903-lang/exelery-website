(function () {
  'use strict';

  var BEWEGUNG_MAX = 10;
  var DAUER_MAX = 450;

  function grosseQuelle(src) {
    if (/-pm\.webp$/.test(src)) return src.replace(/-pm\.webp$/, '-pm-1290.webp');
    if (/-geraet\.webp$/.test(src)) return src.replace(/-geraet\.webp$/, '-1290.webp');
    return src;
  }

  function tippbar(img) {
    if (!img || img.tagName !== 'IMG') return false;
    var src = img.getAttribute('src') || '';
    return src.indexOf('media/web/') !== -1 && !img.closest('.bildansicht');
  }

  function bildFuer(ziel, x, y) {
    if (!ziel || !ziel.closest) return null;
    if (tippbar(ziel)) return ziel;
    var buehne = ziel.closest('.phone-stage, .hero-handy-platz, .phone-device');
    if (!buehne) return null;
    var geraet = buehne.classList.contains('phone-device') ? buehne : buehne.querySelector('.phone-device');
    if (!geraet) return null;
    var r = geraet.getBoundingClientRect();
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) return null;
    var img = geraet.querySelector('.phone-screen.active img') || geraet.querySelector('img');
    return tippbar(img) ? img : null;
  }
  window.exeleryBildFuer = bildFuer;

  var ansicht = document.createElement('div');
  ansicht.className = 'bildansicht';
  ansicht.setAttribute('role', 'dialog');
  ansicht.setAttribute('aria-modal', 'true');
  ansicht.setAttribute('aria-label', 'Bild groß');
  ansicht.setAttribute('aria-hidden', 'true');
  var gross = document.createElement('img');
  gross.alt = '';
  gross.decoding = 'async';
  var zu = document.createElement('button');
  zu.type = 'button';
  zu.className = 'ba-zu';
  zu.setAttribute('aria-label', 'Schließen');
  zu.textContent = '×';
  ansicht.appendChild(gross);
  ansicht.appendChild(zu);

  var vorher = null;
  var ladeNr = 0;

  function oeffnen(img) {
    var nr = ++ladeNr;
    var klein = img.currentSrc || img.src;
    var ziel = grosseQuelle(img.getAttribute('src'));
    var mitRahmen = /-geraet(-1290)?\.webp/.test(klein);
    ansicht.classList.toggle('laedt', mitRahmen);
    if (mitRahmen) gross.removeAttribute('src'); else gross.src = klein;
    gross.alt = img.alt || '';
    gross.className = /abzeichen\.webp$/.test(img.getAttribute('src')) && !/-geraet|-pm/.test(img.getAttribute('src')) ? 'ba-rund' : '';
    gross.dataset.quelle = ziel;
    if (ziel !== klein) {
      var vorlader = new Image();
      vorlader.decoding = 'async';
      vorlader.onload = function () {
        if (nr !== ladeNr) return;
        gross.src = ziel;
        if (mitRahmen) requestAnimationFrame(function () { requestAnimationFrame(function () { if (nr === ladeNr) ansicht.classList.remove('laedt'); }); });
      };
      vorlader.onerror = function () { if (nr === ladeNr && mitRahmen) { gross.src = klein; ansicht.classList.remove('laedt'); } };
      vorlader.src = ziel;
    }
    vorher = document.activeElement;
    if (!ansicht.parentNode) document.body.appendChild(ansicht);
    ansicht.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { ansicht.classList.add('offen'); zu.focus({ preventScroll: true }); });
  }

  function schliessen() {
    if (!ansicht.classList.contains('offen')) return;
    ladeNr++;
    ansicht.classList.remove('offen');
    ansicht.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    if (vorher && vorher.focus) vorher.focus({ preventScroll: true });
  }

  zu.addEventListener('click', schliessen);
  ansicht.addEventListener('click', function (e) { if (e.target === ansicht) schliessen(); });
  document.addEventListener('keydown', function (e) {
    if (!ansicht.classList.contains('offen')) return;
    if (e.key === 'Escape') { e.preventDefault(); schliessen(); }
    if (e.key === 'Tab') { e.preventDefault(); zu.focus(); }
  });
  var wischY = null;
  ansicht.addEventListener('pointerdown', function (e) { wischY = e.clientY; });
  ansicht.addEventListener('pointerup', function (e) {
    if (wischY !== null && e.clientY - wischY > 80) schliessen();
    wischY = null;
  });
  ansicht.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });

  var start = null;
  document.addEventListener('pointerdown', function (e) {
    var img = bildFuer(e.target, e.clientX, e.clientY);
    if (!img || e.button > 0) { start = null; return; }
    if (/-geraet\.webp$/.test(img.getAttribute('src'))) { var vorab = new Image(); vorab.src = grosseQuelle(img.getAttribute('src')); }
    start = { img: img, x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, gerollt: false,
      sy: window.scrollY || window.pageYOffset || 0 };
  }, true);
  window.addEventListener('scroll', function () { if (start) start.gerollt = true; }, { passive: true });
  document.addEventListener('pointercancel', function () { start = null; }, true);
  document.addEventListener('pointerup', function (e) {
    var s = start;
    start = null;
    if (!s || e.pointerId !== s.id || bildFuer(e.target, e.clientX, e.clientY) !== s.img) return;
    var weg = Math.hypot(e.clientX - s.x, e.clientY - s.y);
    var dauer = performance.now() - s.t;
    var gerollt = s.gerollt || Math.abs((window.scrollY || window.pageYOffset || 0) - s.sy) > 1;
    if (weg < BEWEGUNG_MAX && dauer < DAUER_MAX && !gerollt) oeffnen(s.img);
  }, true);

  function markieren() {
    Array.prototype.forEach.call(document.querySelectorAll('img'), function (img) {
      if (!tippbar(img) || img.classList.contains('ba-tippbar')) return;
      img.classList.add('ba-tippbar');
      if (img.alt) {
        img.tabIndex = 0;
        img.setAttribute('role', 'button');
        img.setAttribute('aria-label', img.alt + ' – groß ansehen');
        img.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); oeffnen(img); }
        });
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', markieren);
  else markieren();
})();
