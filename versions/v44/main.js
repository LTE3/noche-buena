/* Noche Buena: Las Cartas. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var NB = window.NB || {};
  var BASE = (d.body && d.body.getAttribute('data-root')) || '../../';
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function later(fn, ms) { return setTimeout(fn, reduce ? 0 : ms); }

  /* ---------- the picture sprite (drawn by hand) ---------- */
  var INK = '#2A0409';
  var ticks = '';
  for (var t = 0; t < 12; t++) {
    ticks += '<path d="M50 30V' + (t % 3 === 0 ? 38 : 34) + '" transform="rotate(' + (t * 30) + ' 50 60)" stroke="' + INK + '" stroke-width="' + (t % 3 === 0 ? 3 : 1.6) + '" stroke-linecap="round"/>';
  }
  var S = 'stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
  var SPRITE = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBE7A6"/><stop offset=".35" stop-color="#E7B44C"/><stop offset=".62" stop-color="#B07A22"/><stop offset="1" stop-color="#F1CE76"/></linearGradient>' +
    '<linearGradient id="gRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DB2C3F"/><stop offset="1" stop-color="#8E0B18"/></linearGradient>' +
    '<linearGradient id="gWine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d0f1e"/><stop offset="1" stop-color="#3d0610"/></linearGradient>' +
    '</defs>' +
    /* La Estrella */
    '<symbol id="i-estrella" viewBox="0 0 100 120"><g ' + S + '>' +
    '<path d="M50 12L58.5 48 94 60 58.5 72 50 108 41.5 72 6 60 41.5 48Z" fill="url(#gGold)"/>' +
    '<path d="M50 12L58.5 48 50 60ZM94 60L58.5 72 50 60ZM50 108L41.5 72 50 60ZM6 60L41.5 48 50 60Z" fill="#fff" fill-opacity=".3" stroke="none"/>' +
    '<path d="M50 34L55 54 76 60 55 66 50 86 45 66 24 60 45 54Z" fill="url(#gRed)" transform="rotate(45 50 60)"/>' +
    '<circle cx="50" cy="60" r="5" fill="#FBE7A6"/></g>' +
    '<g fill="#E7B44C" ' + S.replace('2.4', '1.6') + '><circle cx="16" cy="22" r="3.2"/><circle cx="86" cy="24" r="3.2"/><circle cx="14" cy="104" r="3.2"/><circle cx="88" cy="102" r="3.2"/></g></symbol>' +
    /* La Copa */
    '<symbol id="i-copa" viewBox="0 0 100 120"><g ' + S + '>' +
    '<path d="M16 40H84C84 62 66 74 50 74S16 62 16 40Z" fill="#FFF3DC"/>' +
    '<path d="M20 48H80C77 62 64 69 50 69S23 62 20 48Z" fill="url(#gRed)" stroke="none"/>' +
    '<path d="M25 48c2 8 8 14 16 17" stroke="#fff" stroke-opacity=".75" fill="none" stroke-width="3"/>' +
    '<path d="M16 40H84C84 62 66 74 50 74S16 62 16 40Z" fill="none"/>' +
    '<path d="M47 74H53L54.5 102H45.5Z" fill="url(#gGold)"/>' +
    '<ellipse cx="50" cy="104" rx="25" ry="6.5" fill="url(#gGold)"/>' +
    '<path d="M76 10L58 50" fill="none"/>' +
    '<circle cx="69" cy="26" r="6" fill="url(#gRed)"/><circle cx="63" cy="38" r="6" fill="url(#gRed)"/>' +
    '<path d="M76 10c6-9 16-7 18-1-6 7-13 7-18 1Z" fill="#3E8E57"/>' +
    '<path d="M12 20L14 25 19 27 14 29 12 34 10 29 5 27 10 25Z" fill="#E7B44C" stroke-width="1.5"/></g></symbol>' +
    /* El Baile */
    '<symbol id="i-baile" viewBox="0 0 100 120"><g ' + S + '>' +
    '<path d="M44 40C31 36 25 26 22 14" fill="none" stroke-width="7"/><path d="M44 40C31 36 25 26 22 14" fill="none" stroke="#F6D9B0" stroke-width="3.2"/>' +
    '<path d="M56 40C70 44 80 40 89 30" fill="none" stroke-width="7"/><path d="M56 40C70 44 80 40 89 30" fill="none" stroke="#F6D9B0" stroke-width="3.2"/>' +
    '<path d="M41 38H59L61 58H39Z" fill="url(#gRed)"/>' +
    '<path d="M40 56C24 72 14 92 8 106Q50 120 92 106C86 92 76 72 60 56Z" fill="url(#gRed)"/>' +
    '<path d="M50 58L40 110M50 58L60 110M44 58L22 106M56 58L78 106" fill="none" stroke="#FBE7A6" stroke-opacity=".55" stroke-width="1.4"/>' +
    '<path d="M10 102q5 7 10 0t10 0 10 0 10 0 10 0 10 0 10 0 10 0" fill="none" stroke="url(#gGold)" stroke-width="3.6"/>' +
    '<circle cx="50" cy="24" r="9.5" fill="#F6D9B0"/>' +
    '<path d="M40.5 24C40 9 60 9 59.5 24C56 17 44 17 40.5 24Z" fill="' + INK + '"/><circle cx="50" cy="10" r="5.5" fill="' + INK + '"/>' +
    '<circle cx="58" cy="12" r="2.6" fill="#DB2C3F" stroke-width="1.2"/>' +
    '<path d="M86 56V74" fill="none"/><ellipse cx="81" cy="75" rx="5.5" ry="4" fill="url(#gGold)" transform="rotate(-20 81 75)"/>' +
    '<path d="M14 62V78" fill="none"/><ellipse cx="9.5" cy="79" rx="5.5" ry="4" fill="url(#gGold)" transform="rotate(-20 9.5 79)"/></g></symbol>' +
    /* La Mesa */
    '<symbol id="i-mesa" viewBox="0 0 100 120"><g ' + S + '>' +
    '<rect x="9" y="52" width="10" height="28" rx="2" fill="#FFF3DC"/>' +
    '<path d="M14 34C21 43 21 50 14 53C7 50 7 43 14 34Z" fill="url(#gGold)"/>' +
    '<path d="M24 76C24 50 38 42 50 42S76 50 76 76Z" fill="url(#gGold)"/>' +
    '<path d="M32 72C32 58 38 50 46 48" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>' +
    '<circle cx="50" cy="37" r="5.5" fill="url(#gGold)"/>' +
    '<ellipse cx="50" cy="78" rx="38" ry="5" fill="#FFF3DC"/>' +
    '<path d="M10 82H90L97 112H3Z" fill="url(#gRed)"/>' +
    '<path d="M6 112q6 8 12 0t12 0 12 0 12 0 12 0 12 0 12 0 8 0" fill="none" stroke="url(#gGold)" stroke-width="3.4"/>' +
    '<path d="M30 86L24 110M50 86V110M70 86L76 110" fill="none" stroke="#FBE7A6" stroke-opacity=".5" stroke-width="1.4"/>' +
    '<path d="M80 70c4-8 12-8 14-4-3 7-10 8-14 4Z" fill="#3E8E57" stroke-width="1.6"/>' +
    '<circle cx="86" cy="74" r="3.2" fill="#DB2C3F" stroke-width="1.4"/></g></symbol>' +
    /* La Campana */
    '<symbol id="i-campana" viewBox="0 0 100 120"><g ' + S + '>' +
    '<path d="M50 26C37 26 31 36 31 52C31 68 23 74 15 86H85C77 74 69 68 69 52C69 36 63 26 50 26Z" fill="url(#gGold)"/>' +
    '<path d="M41 38C37 46 37 56 37 64" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3.4"/>' +
    '<path d="M13 86H87" fill="none" stroke-width="4.5"/>' +
    '<circle cx="50" cy="96" r="8.5" fill="url(#gGold)"/>' +
    '<path d="M50 20C40 6 27 10 29 18C31 25 44 24 50 20Z" fill="url(#gRed)"/><path d="M50 20C60 6 73 10 71 18C69 25 56 24 50 20Z" fill="url(#gRed)"/>' +
    '<path d="M48 22L38 40M52 22L62 40" fill="none" stroke="#B3121F" stroke-width="3.6"/>' +
    '<circle cx="50" cy="20" r="4.4" fill="url(#gRed)"/>' +
    '<path d="M70 108c4-9 14-9 16-4-3 8-12 9-16 4Z" fill="#3E8E57" stroke-width="1.6"/><circle cx="76" cy="109" r="3" fill="#DB2C3F" stroke-width="1.4"/>' +
    '</g></symbol>' +
    /* La Casa */
    '<symbol id="i-casa" viewBox="0 0 100 120"><g ' + S + '>' +
    '<rect x="68" y="34" width="9" height="18" fill="url(#gRed)"/>' +
    '<rect x="18" y="62" width="64" height="46" fill="url(#gRed)"/>' +
    '<path d="M8 66L50 28L92 66Z" fill="#6a0814"/>' +
    '<path d="M13 63L50 32L87 63Q77 56 69 63Q59 54 50 63Q41 54 31 63Q23 56 13 63Z" fill="#FFF6E6"/>' +
    '<path d="M42 108V86a8 8 0 0 1 16 0V108Z" fill="url(#gGold)"/><circle cx="55" cy="98" r="1.6" fill="' + INK + '"/>' +
    '<rect x="23" y="74" width="14" height="14" fill="#FBE7A6"/><path d="M30 74V88M23 81H37" fill="none" stroke-width="1.6"/>' +
    '<rect x="63" y="74" width="14" height="14" fill="#FBE7A6"/><path d="M70 74V88M63 81H77" fill="none" stroke-width="1.6"/>' +
    '<path d="M50 4L53 14 63 17 53 20 50 30 47 20 37 17 47 14Z" fill="url(#gGold)" stroke-width="1.6"/>' +
    '<path d="M4 110H96" fill="none"/></g></symbol>' +
    /* El Reloj */
    '<symbol id="i-reloj" viewBox="0 0 100 120"><g ' + S + '>' +
    '<circle cx="22" cy="26" r="10" fill="url(#gGold)"/><circle cx="78" cy="26" r="10" fill="url(#gGold)"/>' +
    '<circle cx="50" cy="62" r="42" fill="url(#gGold)"/><circle cx="50" cy="62" r="33" fill="#FFF3DC"/>' +
    '<g transform="translate(0 2)">' + ticks + '<path d="M50 60V42" transform="rotate(150 50 60)" stroke-width="4.4" fill="none"/><path d="M50 60V35" stroke-width="3" fill="none"/>' +
    '<circle cx="50" cy="60" r="4.6" fill="url(#gRed)"/></g>' +
    '<path d="M32 108L24 116M68 108L76 116" fill="none" stroke-width="4"/></g></symbol>' +
    /* La Puerta */
    '<symbol id="i-puerta" viewBox="0 0 100 120"><g ' + S + '>' +
    '<path d="M16 110V54a34 34 0 0 1 68 0V110Z" fill="url(#gGold)"/>' +
    '<path d="M25 110V54a25 25 0 0 1 50 0V110Z" fill="#FBE7A6"/>' +
    '<path d="M25 110V54a25 25 0 0 1 25-25V110Z" fill="url(#gRed)"/>' +
    '<path d="M37 36V110M44 31V110" fill="none" stroke="#FBE7A6" stroke-opacity=".4" stroke-width="1.4"/>' +
    '<circle cx="43" cy="80" r="5" fill="none" stroke="url(#gGold)" stroke-width="3"/>' +
    '<path d="M62 62L64 68 70 70 64 72 62 78 60 72 54 70 60 68Z" fill="#E7B44C" stroke-width="1.4"/>' +
    '<path d="M8 14L10 19 15 21 10 23 8 28 6 23 1 21 6 19Z M90 20L92 24 96 26 92 28 90 32 88 28 84 26 88 24Z" fill="#E7B44C" stroke-width="1.4"/></g></symbol>' +
    /* El Regalo */
    '<symbol id="i-regalo" viewBox="0 0 100 120"><g ' + S + '>' +
    '<rect x="18" y="58" width="64" height="48" fill="url(#gRed)"/>' +
    '<rect x="12" y="44" width="76" height="18" rx="2" fill="url(#gRed)"/>' +
    '<rect x="43" y="44" width="14" height="62" fill="url(#gGold)"/>' +
    '<path d="M50 44C40 28 24 30 28 40C31 47 44 46 50 44Z" fill="url(#gGold)"/><path d="M50 44C60 28 76 30 72 40C69 47 56 46 50 44Z" fill="url(#gGold)"/>' +
    '<circle cx="50" cy="44" r="4.6" fill="url(#gGold)"/>' +
    '<path d="M24 66V98" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3"/>' +
    '<path d="M80 12L82 17 87 19 82 21 80 26 78 21 73 19 78 17Z M14 20L15.6 24 20 25.6 15.6 27.2 14 31 12.4 27.2 8 25.6 12.4 24Z" fill="#E7B44C" stroke-width="1.4"/></g></symbol>' +
    /* La Familia */
    '<symbol id="i-familia" viewBox="0 0 100 120"><g ' + S + '>' +
    '<path d="M6 108C6 80 14 70 24 70S42 80 42 108Z" fill="url(#gGold)"/><circle cx="24" cy="56" r="10" fill="#F6D9B0"/>' +
    '<path d="M58 108C58 80 66 70 76 70S94 80 94 108Z" fill="url(#gGold)"/><circle cx="76" cy="56" r="10" fill="#F6D9B0"/>' +
    '<path d="M28 112C28 66 38 50 50 50S72 66 72 112Z" fill="url(#gRed)"/><circle cx="50" cy="34" r="12" fill="#F6D9B0"/>' +
    '<path d="M38 32C38 18 62 18 62 32C58 26 42 26 38 32Z" fill="' + INK + '"/>' +
    '<path d="M50 6L52 11 57 12 52 14 50 19 48 14 43 12 48 11Z" fill="#E7B44C" stroke-width="1.4"/>' +
    '<path d="M42 78l8 8 8-8" fill="none" stroke="#FBE7A6" stroke-width="2.4"/></g></symbol>' +
    /* La Suerte */
    '<symbol id="i-suerte" viewBox="0 0 100 120"><g ' + S + '>' +
    '<path d="M28 106V58C28 22 72 22 72 58V106" fill="none" stroke-width="21" stroke-linecap="butt"/>' +
    '<path d="M28 106V58C28 22 72 22 72 58V106" fill="none" stroke="url(#gGold)" stroke-width="15" stroke-linecap="butt"/>' +
    '<path d="M33 100V58C33 30 67 30 67 58V100" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="butt"/>' +
    '<circle cx="28" cy="72" r="2.2" fill="' + INK + '"/><circle cx="28" cy="88" r="2.2" fill="' + INK + '"/><circle cx="72" cy="72" r="2.2" fill="' + INK + '"/><circle cx="72" cy="88" r="2.2" fill="' + INK + '"/>' +
    '<path d="M50 10L53 18 61 21 53 24 50 32 47 24 39 21 47 18Z" fill="url(#gRed)" stroke-width="1.6"/>' +
    '<path d="M20 108c-8-6-4-14 2-12 6 2 4 10-2 12ZM80 108c8-6 4-14-2-12-6 2-4 10 2 12Z" fill="#3E8E57" stroke-width="1.6"/></g></symbol>' +
    '</svg>';
  if (d.body) d.body.insertAdjacentHTML('afterbegin', SPRITE);

  /* ---------- card helpers ---------- */
  function setUp(card, up) {
    if (!card) return;
    card.classList.toggle('is-up', !!up);
    if (card.getAttribute('role') === 'button') card.setAttribute('aria-pressed', up ? 'true' : 'false');
  }
  function flagCap(card) {
    var cap = $('[data-flagcap]');
    var c = card.getAttribute('data-country');
    if (cap && c) cap.textContent = 'Carta ' + card.getAttribute('data-n') + ': ' + c;
  }
  d.addEventListener('click', function (e) {
    var card = e.target.closest ? e.target.closest('.card[data-flip]') : null;
    if (!card) return;
    if (e.target.closest('a,button,.btn')) return;
    card._dealt = true;
    setUp(card, !card.classList.contains('is-up'));
    flagCap(card);
  });
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var card = e.target && e.target.classList && e.target.classList.contains('card') && e.target.hasAttribute('tabindex') ? e.target : null;
    if (!card) return;
    e.preventDefault();
    card._dealt = true;
    setUp(card, !card.classList.contains('is-up'));
    flagCap(card);
  });

  /* ---------- dates ---------- */
  var tz = 'America/New_York';
  var openAt = new Date(NB.openingDate || '2026-12-10T17:00:00-05:00');
  var closeAt = new Date(NB.closingDate || '2027-01-10T02:00:00-05:00');
  function phase() {
    var n = Date.now();
    return n < openAt.getTime() ? 'before' : (n < closeAt.getTime() ? 'open' : 'after');
  }
  function openingText() {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(openAt) + ' ET';
    } catch (err) { return ''; }
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- splash: shuffle, countdown ---------- */
  var count = $('[data-count]');
  if (count) {
    var elD = $('[data-d]'), elH = $('[data-h]'), elM = $('[data-m]'), elS = $('[data-s]');
    var when = $('[data-when]'), label = $('[data-label]');
    var timer = null;
    var tickCount = function () {
      var p = phase();
      if (p === 'before') {
        var diff = Math.max(0, openAt.getTime() - Date.now());
        var s = Math.floor(diff / 1000);
        if (elD) elD.textContent = pad(Math.floor(s / 86400));
        if (elH) elH.textContent = pad(Math.floor(s % 86400 / 3600));
        if (elM) elM.textContent = pad(Math.floor(s % 3600 / 60));
        if (elS) {
          elS.textContent = pad(s % 60);
          if (!reduce) { elS.classList.remove('tick'); void elS.offsetWidth; elS.classList.add('tick'); }
        }
        if (when) when.textContent = openingText();
      } else {
        count.hidden = true;
        if (label) label.hidden = true;
        if (when) {
          when.className = 'now';
          when.textContent = p === 'open' ? 'Now Open' : 'See you next Navidad';
        }
        if (timer) { clearInterval(timer); timer = null; }
      }
    };
    var start = function () { if (!timer) { tickCount(); timer = setInterval(tickCount, 1000); } };
    var stop = function () { if (timer) { clearInterval(timer); timer = null; } };
    tickCount();
    if (phase() === 'before') {
      start();
      d.addEventListener('visibilitychange', function () { if (d.hidden) stop(); else if (phase() === 'before') start(); });
    }
  }
  var deckCards = $$('.deck .card');
  deckCards.forEach(function (c, i) { later(function () { setUp(c, true); }, 1150 + i * 110); });

  /* ---------- home: nav ---------- */
  var burger = $('.burger'), panel = $('#panel');
  function closeMenu() {
    if (!burger || !panel) return;
    panel.hidden = true;
    burger.setAttribute('aria-expanded', 'false');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () {
      var open = panel.hidden;
      panel.hidden = !open;
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    panel.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) closeMenu(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    d.addEventListener('click', function (e) {
      if (!panel.hidden && !(e.target.closest && (e.target.closest('.panel') || e.target.closest('.burger')))) closeMenu();
    });
  }

  /* ---------- home: nine flags dealt in a fan ---------- */
  var DEFAULT_FLAGS = [
    { code: 'do', name: 'Dominican Republic', ext: 'webp' }, { code: 'pr', name: 'Puerto Rico', ext: 'svg' },
    { code: 'cu', name: 'Cuba', ext: 'svg' }, { code: 'jm', name: 'Jamaica', ext: 'svg' },
    { code: 'co', name: 'Colombia', ext: 'svg' }, { code: 'mx', name: 'Mexico', ext: 'webp' },
    { code: 've', name: 'Venezuela', ext: 'svg' }, { code: 'hn', name: 'Honduras', ext: 'svg' },
    { code: 'sv', name: 'El Salvador', ext: 'webp' }
  ];
  var flagBox = $('[data-flags]');
  var flagCards = [];
  var PR = [-4, 3, -2, 4, -3, 3, -4, 2, -3];
  if (flagBox) {
    var list = (NB.flags && NB.flags.length) ? NB.flags : DEFAULT_FLAGS;
    list.forEach(function (f, i) {
      var slot = d.createElement('div');
      slot.className = 'slot';
      var off = i - (list.length - 1) / 2;
      slot.style.cssText = '--i:' + i + ';--pr:' + PR[i % PR.length] + 'deg;--fr:' + (off * 3.6).toFixed(1) + 'deg;--fy:' + (off * off * 2.4).toFixed(1) + 'px';
      slot.innerHTML =
        '<div class="card flag" data-flip role="button" tabindex="0" aria-pressed="false" data-n="' + (i + 1) + '" data-country="' + f.name + '" aria-label="' + f.name + ', card ' + (i + 1) + '. Press to turn the card.">' +
        '<div class="card-in"><div class="face back"></div><div class="face front"><span class="cnum">' + (i + 1) + '</span>' +
        '<img src="' + BASE + 'assets/flags/' + f.code + '.' + f.ext + '" alt="' + f.name + '" width="60" height="40" decoding="async">' +
        '<span class="cname">' + f.name + '</span>' +
        '<svg class="pip" aria-hidden="true"><use href="#i-estrella"/></svg></div></div></div>';
      flagBox.appendChild(slot);
      flagCards.push($('.card', slot));
    });
  }
  function dealFlags() {
    flagCards.forEach(function (c, i) { later(function () { setUp(c, true); }, 260 + i * 75); });
  }
  dealFlags();

  /* ---------- home: reserve links ---------- */
  var reserveUrl = NB.reserveUrl || '';
  $$('[data-reserve]').forEach(function (a) {
    if (reserveUrl) {
      a.setAttribute('href', reserveUrl);
      a.removeAttribute('target');
      if (a.getAttribute('data-reserve') === 'package') a.textContent = 'Book the Package';
    } else if (a.getAttribute('data-reserve') === 'card' || a.getAttribute('data-reserve') === 'package') {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var msg = a.parentNode && $('.soon', a.parentNode);
        if (msg) msg.hidden = false;
      });
    }
  });
  var pkg = $('[data-package]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = '';
    NB.packageIncludes.forEach(function (t) { var li = d.createElement('li'); li.textContent = t; pkg.appendChild(li); });
  }
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
    } else {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var msg = a.parentNode && $('.soon', a.parentNode);
        if (msg) msg.hidden = false;
      });
    }
  });

  /* ---------- home: hours ---------- */
  var hoursBox = $('[data-hours]');
  if (hoursBox && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'long' }).format(new Date()); } catch (err) {}
    var live = phase() === 'open';
    hoursBox.innerHTML = '';
    NB.hours.forEach(function (h) {
      var isToday = live && h.day === today;
      var el = d.createElement('div');
      el.className = 'card mini';
      el.setAttribute('data-flip', '');
      el.setAttribute('data-deal', '');
      el.innerHTML = '<div class="card-in"><div class="face back"></div><div class="face front"><span class="dc-day"></span><span class="dc-time"></span>' +
        (isToday ? '<span class="dc-hoy">Hoy, tonight</span>' : '') + '</div></div>';
      $('.dc-day', el).textContent = h.day;
      $('.dc-time', el).textContent = h.time;
      hoursBox.appendChild(el);
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;

  /* ---------- home: location ---------- */
  var venue = $('[data-venue]'), area = $('[data-area]'), addr = $('[data-address]'), maps = $('[data-maps]');
  if (venue && NB.venue) venue.textContent = NB.venue;
  if (area && NB.area) area.textContent = NB.area;
  if (addr && NB.address) addr.textContent = NB.address;
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var a1 = $('[data-apple]'), a2 = $('[data-google]');
    if (a1) a1.href = 'https://maps.apple.com/?q=' + q;
    if (a2) a2.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.textContent = '@' + NB.instagram; ig.hidden = false; }

  /* ---------- home: status line ---------- */
  var status = $('[data-status]');
  if (status) {
    var p = phase();
    status.textContent = p === 'before' ? 'Opening night: ' + openingText() : (p === 'open' ? 'Now Open' : 'See you next Navidad');
  }

  /* ---------- home: reveal on scroll, deal cards as they arrive ---------- */
  var revealEls = $$('.reveal');
  var dealEls = $$('.card[data-deal]');
  dealEls.forEach(function (c) {
    var grp = c.closest ? c.closest('.reveal') : null;
    var sibs = grp ? $$('.card[data-deal]', grp) : [c];
    c._k = Math.max(0, sibs.indexOf(c));
  });
  function showAll() {
    revealEls.forEach(function (e) { e.classList.add('in'); });
    dealEls.forEach(function (c) { setUp(c, true); });
  }
  if ('IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (e) { ro.observe(e); });
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var c = e.target;
        if (e.isIntersecting && !c._dealt) {
          c._dealt = true;
          later(function () { setUp(c, true); }, 260 + (c._k || 0) * 130);
        }
      });
    }, { threshold: 0.3 });
    dealEls.forEach(function (c) { co.observe(c); });
  } else {
    showAll();
  }

  /* ---------- footer: shuffle again ---------- */
  var again = $('[data-shuffle]');
  if (again) {
    again.addEventListener('click', function () {
      flagCards.concat(dealEls).forEach(function (c) { c._dealt = false; setUp(c, false); });
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      $$('.slot').forEach(function (s) { s.classList.toggle('b'); });
      later(dealFlags, 700);
    });
  }

  root.classList.add('nb-ready');
  if (reduce) {
    $$('.card').forEach(function (c) { setUp(c, true); });
    showAll();
  }
})();
