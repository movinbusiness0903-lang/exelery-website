(function () {
  var STORE = { ios: '', android: 'https://play.google.com/store/apps/details?id=com.exelery.app' };

  var ua = typeof navigator !== 'undefined' && navigator.userAgent ? navigator.userAgent : '';
  var store = /Android/i.test(ua) ? STORE.android : /iPhone|iPad|iPod/i.test(ua) ? STORE.ios : '';
  if (store) {
    var holen = document.getElementById('holen');
    holen.setAttribute('href', store);
    holen.textContent = 'Exelery laden';
    document.getElementById('holenText').textContent =
      'Lade Exelery, melde dich an und tippe danach noch einmal auf diesen Link.';
  }

  var seite = document.getElementById('seite');
  var ziel = seite.getAttribute('data-ziel');
  var laenge = Number(seite.getAttribute('data-code-laenge'));

  var query = window.location.search ? window.location.search.substring(1) : '';
  var roh = new URLSearchParams(query).get('code') || '';
  var code = roh.toUpperCase().replace(/[^A-Z0-9]/g, '');

  if (code.length !== laenge) {
    document.getElementById('gut').classList.add('verborgen');
    document.getElementById('schlecht').classList.remove('verborgen');
    return;
  }

  var codeFeld = document.getElementById('code');
  if (codeFeld) codeFeld.textContent = code;

  var appAdresse = 'exelery://' + ziel + '?code=' + encodeURIComponent(code);

  document.getElementById('oeffnen').addEventListener('click', function () {
    window.location.href = appAdresse;
    setTimeout(function () {
      document.getElementById('hinweis').textContent =
        'Nichts passiert? Dann ist Exelery auf diesem Gerät nicht installiert. '
        + 'Öffne den Link auf dem Handy, auf dem die App liegt.';
    }, 1500);
  });

  var kopieren = document.getElementById('kopieren');
  if (kopieren) {
    kopieren.addEventListener('click', function () {
      var zeigen = function (text) { kopieren.textContent = text; };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(
          function () { zeigen('Kopiert'); },
          function () { zeigen('Bitte abschreiben'); }
        );
      } else {
        zeigen('Bitte abschreiben');
      }
    });
  }
})();
