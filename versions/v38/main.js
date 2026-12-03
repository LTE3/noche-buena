/* Noche Buena v38: art, countdown, menu, flags, crowns, reveals. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var body = document.body;
  var root = body.getAttribute('data-root') || '../../';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* ---------- art ---------- */
  var uid = 0;
  var SPARK = 'M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2Z';
  function glint(x, y, i, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><path class="glint" style="--i:' + i + '" d="' + SPARK + '" fill="#fff"/></g>';
  }

  function starSVG() {
    var id = 'st' + (uid++);
    return '<svg viewBox="-50 -50 100 100" aria-hidden="true"><defs>' +
      '<radialGradient id="' + id + 'h"><stop offset="0" stop-color="#f8dc8c" stop-opacity=".85"/><stop offset="1" stop-color="#e9b949" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6d0"/><stop offset=".5" stop-color="#f8dc8c"/><stop offset="1" stop-color="#e9b949"/></linearGradient></defs>' +
      '<circle class="halo" r="34" fill="url(#' + id + 'h)"/>' +
      '<g class="rays"><path d="M0-48 L5-5 L48 0 L5 5 L0 48 L-5 5 L-48 0 L-5-5Z" fill="url(#' + id + 'g)"/>' +
      '<path d="M0-48 L5-5 L48 0 L5 5 L0 48 L-5 5 L-48 0 L-5-5Z" transform="rotate(45) scale(.55)" fill="#fff6d0" opacity=".9"/></g>' +
      '<circle r="4" fill="#fff"/></svg>';
  }

  function camel(x, y, blanket, robe, gem, b, i) {
    return '<g transform="translate(' + x + ' ' + y + ')"><g class="camel" style="--b:' + b + 's">' +
      '<path d="M20 50 Q10 56 13 70" fill="none" stroke="#0b0316" stroke-width="3" stroke-linecap="round"/>' +
      '<path fill="#0b0316" d="M20 50 C20 42 28 40 38 40 C44 40 46 26 56 24 C66 24 68 38 78 42 C88 46 92 38 98 30 C102 24 106 18 112 17 L126 20 C131 22 130 27 125 28 L118 29 C114 34 114 44 110 54 C108 62 104 66 100 68 L100 102 L93 102 L92 76 C88 72 84 72 80 72 L78 102 L71 102 L70 72 L50 72 L48 102 L41 102 L40 72 C34 70 30 66 28 62 L26 102 L19 102 L21 64 C20 58 20 54 20 50 Z"/>' +
      '<path d="M122 14 L124 8 L127 15Z" fill="#0b0316"/>' +
      '<path d="M44 36 C50 29 62 29 70 37 L74 62 L40 62 Z" fill="' + blanket + '"/>' +
      '<path d="M41 56 L73 56" stroke="#f8dc8c" stroke-width="2"/>' +
      '<circle cx="42" cy="64" r="2" fill="#f8dc8c"/><circle cx="57" cy="64" r="2" fill="#f8dc8c"/><circle cx="72" cy="64" r="2" fill="#f8dc8c"/>' +
      '<path d="M47 30 Q56 8 65 30 Z" fill="' + robe + '"/>' +
      '<circle cx="56" cy="11" r="4.6" fill="#0b0316"/>' +
      '<path d="M51 8 L51.5 1.5 L54 5 L56 0 L58 5 L60.5 1.5 L61 8Z" fill="#f8dc8c"/>' +
      '<circle cx="56" cy="5.4" r="1.2" fill="' + gem + '" class="gemlight" style="--i:' + i + '"/>' +
      '<path d="M104 29 Q113 40 100 52" fill="none" stroke="#e9b949" stroke-width="1.6" stroke-dasharray="2 2"/>' +
      '<circle cx="108" cy="36" r="3" fill="' + gem + '" stroke="#f8dc8c" stroke-width="1" class="gemlight" style="--i:' + i + '"/>' +
      '<circle cx="119" cy="21" r="1.3" fill="#5ee6d8"/>' +
      '<g transform="translate(108 36) scale(.7)"><path class="glint" style="--i:' + i + '" d="' + SPARK + '" fill="#fff"/></g>' +
      '</g></g>';
  }

  function caravanSVG() {
    return '<svg viewBox="0 0 480 112" aria-hidden="true">' +
      camel(0, 6, '#b3173a', '#8a4fd0', '#ff5a7a', 0, 0) +
      camel(165, 8, '#0e7c76', '#b3173a', '#5ee6d8', -.5, 1) +
      camel(335, 6, '#4a1d80', '#19b3a6', '#c79bff', -1, 2) +
      '</svg>';
  }

  function dunesHTML() {
    return '<svg class="dune-bg" viewBox="0 0 1440 190" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M0 120 C200 80 380 130 600 105 S1000 70 1200 100 S1400 110 1440 95 L1440 190 L0 190Z" fill="#3d1566"/>' +
      '<path d="M0 150 C240 120 420 160 700 135 S1150 120 1440 145 L1440 190 L0 190Z" fill="#5a1546"/>' +
      '<path d="M0 172 C300 150 520 182 820 160 S1250 155 1440 168 L1440 190 L0 190Z" fill="#1a0630"/></svg>' +
      '<div class="caravan">' + caravanSVG() + '</div>';
  }

  function gem(x, y, r, id, fillRef) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#' + id + (fillRef || 'j') + ')" stroke="#9a6d16" stroke-width="1.2"/>' +
      '<circle cx="' + (x - r * .3) + '" cy="' + (y - r * .35) + '" r="' + (r * .25) + '" fill="#fff" opacity=".85"/>';
  }
  function pearl(x, y, r) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff7e0" stroke="#c99a2e" stroke-width="1.4"/>';
  }

  function crownSVG(k) {
    var P = [
      { g1: '#ff5a7a', g2: '#9e1230', a1: '#5ee6d8', a2: '#0e7c76', velvet: '#8d1230' },
      { g1: '#5ee6d8', g2: '#0e7c76', a1: '#ff5a7a', a2: '#9e1230', velvet: '#4a1d80' },
      { g1: '#c79bff', g2: '#6a2aa8', a1: '#f8dc8c', a2: '#b98a25', velvet: '#7d0f2b' }
    ][k];
    var id = 'cr' + k;
    var defs = '<defs><linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe5a0"/><stop offset=".5" stop-color="#e9b949"/><stop offset="1" stop-color="#9a6d16"/></linearGradient>' +
      '<radialGradient id="' + id + 'j" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="' + P.g1 + '"/><stop offset="1" stop-color="' + P.g2 + '"/></radialGradient>' +
      '<radialGradient id="' + id + 'a" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="' + P.a1 + '"/><stop offset="1" stop-color="' + P.a2 + '"/></radialGradient></defs>';
    var band = '<rect x="20" y="92" width="120" height="24" rx="6" fill="url(#' + id + 'g)" stroke="#9a6d16" stroke-width="1.5"/>' +
      '<path d="M24 96 H136" stroke="#fff6d0" stroke-opacity=".6" stroke-width="1.2"/>';
    var s = '', st = 'fill="' + P.velvet + '" stroke="url(#' + id + 'g)" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
    if (k === 0) {
      s = '<path d="M22 98 L16 40 L52 70 L80 28 L108 70 L144 40 L138 98Z" ' + st + '/>' + band +
        gem(80, 104, 8, id) + gem(46, 104, 5.5, id, 'a') + gem(114, 104, 5.5, id, 'a') +
        pearl(16, 38, 6) + pearl(80, 26, 6.5) + pearl(144, 38, 6) +
        glint(80, 104, 0) + glint(46, 104, 1, .7) + glint(114, 104, 2, .7) + glint(80, 26, 3, .8) + glint(16, 38, 4, .7) + glint(144, 38, 5, .7);
    } else if (k === 1) {
      s = '<path d="M30 98 Q30 44 80 38 Q130 44 130 98Z" ' + st + '/>' +
        '<path d="M54 98 Q56 56 80 40 Q104 56 106 98" fill="none" stroke="url(#' + id + 'g)" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M80 24 V10 M73 17 H87" stroke="url(#' + id + 'g)" stroke-width="4" stroke-linecap="round"/>' + band +
        gem(80, 31, 7, id) + gem(80, 104, 8, id) + gem(44, 104, 5.5, id, 'a') + gem(116, 104, 5.5, id, 'a') +
        pearl(32, 72, 5) + pearl(128, 72, 5) + pearl(80, 8, 3.5) +
        glint(80, 31, 0, .9) + glint(80, 104, 1) + glint(44, 104, 2, .7) + glint(116, 104, 3, .7) + glint(32, 72, 4, .7) + glint(128, 72, 5, .7);
    } else {
      s = '<path d="M22 98 L14 46 L42 72 L52 30 L68 68 L80 16 L92 68 L108 30 L118 72 L146 46 L138 98Z" ' + st + '/>' + band +
        '<path d="M80 92 L91 104 L80 116 L69 104Z" fill="url(#' + id + 'j)" stroke="#9a6d16" stroke-width="1.4"/>' +
        gem(48, 104, 5, id, 'a') + gem(112, 104, 5, id, 'a') +
        gem(80, 14, 7.5, id) + gem(52, 28, 5.5, id, 'a') + gem(108, 28, 5.5, id, 'a') + pearl(14, 44, 5.5) + pearl(146, 44, 5.5) +
        glint(80, 104, 0) + glint(80, 14, 1, .9) + glint(52, 28, 2, .7) + glint(108, 28, 3, .7) + glint(14, 44, 4, .7) + glint(146, 44, 5, .7);
    }
    return '<svg viewBox="0 0 160 130" aria-hidden="true">' + defs + s + '</svg>';
  }

  $$('[data-art]').forEach(function (el) {
    var a = el.getAttribute('data-art');
    if (a === 'star') el.innerHTML = starSVG();
    else if (a === 'dunes') el.innerHTML = dunesHTML();
    else if (a === 'crown') el.innerHTML = crownSVG(parseInt(el.getAttribute('data-k'), 10) || 0);
  });

  /* ---------- countdown ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmtOpen(ms) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(ms));
    } catch (e) { return ''; }
  }
  var elD = $('[data-d]'), elH = $('[data-h]'), elM = $('[data-m]'), elS = $('[data-s]');
  var wrap = $('[data-cd-wrap]'), openLine = $('[data-open-line]'), status = $('[data-status]');
  var oT = new Date(NB.openingDate).getTime(), cT = new Date(NB.closingDate).getTime();
  var lastState = '';
  function tick() {
    var now = Date.now();
    var state = isNaN(oT) || now >= oT ? (!isNaN(cT) && now >= cT ? 'after' : 'open') : 'before';
    if (state !== lastState) {
      lastState = state;
      var line = '';
      if (state === 'before') line = 'Opening Night: ' + fmtOpen(oT);
      else if (state === 'open') line = 'Now Open';
      else line = 'See you next Navidad';
      if (openLine) openLine.textContent = line;
      if (status) status.textContent = state === 'before' ? 'Opens ' + fmtOpen(oT) : line;
      if (wrap) wrap.hidden = state !== 'before';
    }
    if (state === 'before') {
      var t = Math.max(0, Math.floor((oT - now) / 1000));
      if (elD) elD.textContent = pad(Math.floor(t / 86400));
      if (elH) elH.textContent = pad(Math.floor(t % 86400 / 3600));
      if (elM) elM.textContent = pad(Math.floor(t % 3600 / 60));
      if (elS) elS.textContent = pad(t % 60);
    }
  }
  tick();
  var timer = setInterval(tick, 1000);
  document.addEventListener('visibilitychange', function () {
    document.documentElement.classList.toggle('paused', document.hidden);
    if (!document.hidden) tick();
  });

  /* ---------- reserve / inquire links ---------- */
  $$('[data-reserve-link]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
  });
  $$('[data-act]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var act = btn.getAttribute('data-act');
      var host = btn.closest('[data-card]');
      var soon = host ? $('.soon', host) : null;
      if (act === 'book' && NB.reserveUrl) { window.open(NB.reserveUrl, '_blank', 'noopener'); return; }
      if (act === 'inquire' && NB.email) { window.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'); return; }
      if (soon) { soon.textContent = btn.getAttribute('data-soon') || 'Opening soon'; soon.hidden = false; }
      if (act === 'inquire' && !host) {
        var r = $('#reserve'); if (r && r.scrollIntoView) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      }
    });
  });

  /* ---------- menu ---------- */
  var mb = $('.menu-btn'), menu = $('#menu');
  function setMenu(open) {
    if (!mb || !menu) return;
    menu.hidden = !open;
    mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    mb.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (mb && menu) {
    mb.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 800) setMenu(false); });
  }

  /* ---------- flags ---------- */
  var fl = $('[data-flags]'), fname = $('[data-flag-name]');
  var defaultName = fname ? fname.textContent : '';
  if (fl && NB.flags) {
    NB.flags.forEach(function (f, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'banner'; b.style.setProperty('--i', i);
      b.innerHTML = '<span class="gem"></span><img src="' + root + 'assets/flags/' + f.code + '.' + f.ext + '" alt="' + f.name + ' flag" width="96" height="64">';
      function show() { if (fname) fname.textContent = f.name; }
      b.addEventListener('click', show);
      b.addEventListener('focus', show);
      b.addEventListener('mouseenter', show);
      fl.appendChild(b);
    });
    fl.addEventListener('mouseleave', function () { if (fname) fname.textContent = defaultName; });
  }

  /* ---------- hours + location ---------- */
  var hl = $('[data-hours]');
  if (hl && NB.hours) {
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var l = document.createElement('span'); l.className = 'lead'; l.setAttribute('aria-hidden', 'true');
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(l); li.appendChild(t); hl.appendChild(li);
    });
  }
  var cl = $('[data-closed]'); if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  var ven = $('[data-venue]');
  if (ven) ven.textContent = 'Hosted at ' + (NB.venue || 'our holiday home') + ', ' + (NB.area || 'New York City') + '.';
  var adr = $('[data-address]'); if (adr && NB.address) adr.textContent = NB.address;
  var area = $('[data-area]'); if (area && NB.area) area.textContent = NB.area;
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var am = $('[data-apple]'), gm = $('[data-google]');
    if (am) am.href = 'https://maps.apple.com/?q=' + q;
    if (gm) gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }

  /* ---------- crown tap ---------- */
  $$('.crown-btn').forEach(function (btn, n) {
    btn.addEventListener('click', function () {
      btn.classList.remove('tilt'); void btn.offsetWidth; btn.classList.add('tilt');
      if (reduce) return;
      for (var i = 0; i < 8; i++) {
        var s = document.createElement('span'); s.className = 'sp';
        var ang = (Math.PI * 2 * i / 8) + Math.random() * .5, dist = 46 + Math.random() * 34;
        s.style.setProperty('--dx', Math.round(Math.cos(ang) * dist) + 'px');
        s.style.setProperty('--dy', Math.round(Math.sin(ang) * dist * .8 - 10) + 'px');
        s.style.animationDelay = (i * 22) + 'ms';
        btn.appendChild(s);
        (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1100); })(s);
      }
    });
  });

  /* ---------- reveals ---------- */
  $$('.scroll').forEach(function (sc) {
    var bd = $('.scroll-body', sc);
    if (bd) sc.style.setProperty('--h', bd.offsetHeight + 'px');
  });
  window.addEventListener('resize', function () {
    $$('.scroll').forEach(function (sc) { var bd = $('.scroll-body', sc); if (bd) sc.style.setProperty('--h', bd.offsetHeight + 'px'); });
  });
  var targets = $$('.rv, .scroll');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(function (t) { t.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var bd = e.target.classList.contains('scroll') ? $('.scroll-body', e.target) : null;
        if (bd) e.target.style.setProperty('--h', bd.offsetHeight + 'px');
        e.target.classList.add('in'); io.unobserve(e.target);
      });
    }, { threshold: .15, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  }

  window.__nbOK = true;
  void timer;
})();
