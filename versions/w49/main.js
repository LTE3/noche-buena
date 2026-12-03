/* Noche Buena | w49 | El Balcon: ironwork, lamps, shutters, flags */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* ---- shared gradients for the gold ironwork ---- */
  (function () {
    var d = document.createElement('div');
    d.className = 'defs';
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<svg width="0" height="0" focusable="false"><defs>' +
      '<linearGradient id="goldR" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="44"><stop offset="0" stop-color="#fbe6a2"/><stop offset=".5" stop-color="#e3b04c"/><stop offset="1" stop-color="#a8701c"/></linearGradient>' +
      '<linearGradient id="goldL" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="92"><stop offset="0" stop-color="#fbe6a2"/><stop offset=".5" stop-color="#e3b04c"/><stop offset="1" stop-color="#a8701c"/></linearGradient>' +
      '<linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1c0"/><stop offset="1" stop-color="#e58a2a"/></linearGradient>' +
      '</defs></svg>';
    document.body.insertBefore(d, document.body.firstChild);
  })();

  /* ---- ironwork rails that draw themselves ---- */
  function scroll(m, dir, y) {
    // a C-scroll that leaves the centre baluster and curls up into a spiral
    var s = dir, a = m + s * 18;
    return 'M' + m + ' ' + (y - 2) +
      ' C' + (m + s * 8) + ' ' + (y - 2) + ' ' + (m + s * 18) + ' ' + (y - 8) + ' ' + a + ' ' + (y - 17) +
      ' C' + (a - s * 1) + ' ' + (y - 25) + ' ' + (m + s * 8) + ' ' + (y - 25) + ' ' + (m + s * 9) + ' ' + (y - 19) +
      ' C' + (m + s * 10) + ' ' + (y - 14) + ' ' + (m + s * 15) + ' ' + (y - 15) + ' ' + (m + s * 14) + ' ' + (y - 19);
  }
  function buildIron(el) {
    var w = Math.round(el.clientWidth);
    if (w < 60) { return; }
    if (el.getAttribute('data-w') === String(w)) { return; }
    el.setAttribute('data-w', String(w));
    var n = Math.max(2, Math.round(w / 52)), step = w / n, p = [], fins = [], i, x, m;
    p.push('M0 5H' + w);
    p.push('M0 9H' + w);
    p.push('M0 40H' + w);
    for (i = 0; i < n; i++) {
      x = i * step; m = x + step / 2;
      p.push('M' + m + ' 9V40');
      p.push(scroll(m, -1, 38));
      p.push(scroll(m, 1, 38));
      p.push('M' + x + ' 9V40');
      fins.push('<circle class="fin" cx="' + m + '" cy="9" r="3.4"/>');
      fins.push('<path class="fin" d="M' + x + ' 0L' + (x + 4) + ' 5L' + x + ' 10L' + (x - 4) + ' 5Z"/>');
    }
    p.push('M' + w + ' 9V40');
    var out = '<svg viewBox="0 0 ' + w + ' 44" preserveAspectRatio="none" aria-hidden="true" focusable="false">';
    for (i = 0; i < p.length; i++) {
      out += '<path class="draw" pathLength="1" d="' + p[i] + '" style="transition-delay:' + Math.round(i * 22) + 'ms"/>';
    }
    out += fins.join('') + '</svg>';
    el.innerHTML = out;
  }
  var ironEls = $$('.iron');
  ironEls.forEach(buildIron);
  var rt = 0;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      ironEls.forEach(function (el) {
        var was = el.classList.contains('in');
        buildIron(el);
        if (was) { el.classList.add('in'); }
      });
    }, 200);
  });

  /* ---- lamps ---- */
  $$('.lamp').forEach(function (el) {
    var flip = el.getAttribute('data-lamp') === 'r';
    el.innerHTML = '<span class="glow"></span>' +
      '<svg viewBox="0 0 48 92" aria-hidden="true" focusable="false"' + (flip ? ' style="transform:scaleX(-1)"' : '') + '>' +
      '<path d="M2 6H30" fill="none" stroke="url(#goldL)" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M3 6C3 28 22 30 22 14C22 8 15 8 15 13" fill="none" stroke="url(#goldL)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M30 6V16" stroke="url(#goldL)" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M20 26L30 16L40 26Z" fill="url(#goldL)"/>' +
      '<path d="M22 26H38L36 60H24Z" fill="url(#glass)" stroke="#a8701c" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M30 28V58M23 43H37" stroke="#7a4c10" stroke-width="1.2"/>' +
      '<ellipse class="flame" cx="30" cy="46" rx="4.2" ry="7" fill="#fff6d8"/>' +
      '<path d="M21 60H39L36 68H24Z" fill="url(#goldL)"/>' +
      '<circle cx="30" cy="72" r="2.6" fill="url(#goldL)"/></svg>';
  });

  /* ---- reveals ---- */
  var targets = $$('.rv,.iron,.lamp,.win');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- shutters: tap to toggle ---- */
  $$('.win').forEach(function (w, idx) {
    w.style.setProperty('--d', idx);
    $$('.shut', w).forEach(function (s) {
      s.addEventListener('click', function () {
        w.classList.toggle('in');
        s.setAttribute('aria-expanded', w.classList.contains('in') ? 'true' : 'false');
      });
    });
  });

  /* ---- countdown / status ---- */
  function fmtDate(d) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d);
    } catch (e) { return d.toDateString(); }
  }
  var open = new Date(NB.openingDate || ''), close = new Date(NB.closingDate || '');
  var cd = $('#cd'), label = $('#cdLabel'), when = $('#when'), status = $('#status');
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function tick() {
    if (document.hidden) { return; }
    var now = new Date(), ms = open - now;
    if (isNaN(open.getTime())) { return; }
    if (ms > 0) {
      var s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
      if (cd) {
        cd.hidden = false;
        var vals = { d: d, h: pad(h), m: pad(m), s: pad(sec) };
        $$('[data-u]', cd).forEach(function (b) { b.textContent = vals[b.getAttribute('data-u')]; });
      }
      if (label) { label.textContent = 'Opening Night'; }
      if (when) { when.textContent = fmtDate(open) + ' (New York time)'; }
      if (status) { status.textContent = 'Opening night: ' + fmtDate(open); }
    } else if (!isNaN(close.getTime()) && now < close) {
      if (cd) { cd.hidden = true; }
      if (label) { label.textContent = 'Now Open'; }
      if (when) { when.textContent = 'La casa is open. Thursday to Sunday.'; }
      if (status) { status.textContent = 'Now Open'; }
    } else {
      if (cd) { cd.hidden = true; }
      if (label) { label.textContent = 'See you next Navidad'; }
      if (when) { when.textContent = 'Gracias for a beautiful season.'; }
      if (status) { status.textContent = 'See you next Navidad'; }
    }
  }
  tick();
  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', tick);

  /* ---- door: swing open then go in ---- */
  var door = $('#enter');
  if (door) {
    door.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) { return; }
      e.preventDefault();
      door.classList.add('opening');
      var href = door.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, reduce ? 0 : 560);
    });
    window.addEventListener('pageshow', function () { door.classList.remove('opening'); });
  }

  /* ---- nav menu ---- */
  var burger = $('#burger'), menu = $('#menu');
  function setMenu(openIt) {
    if (!burger || !menu) { return; }
    burger.setAttribute('aria-expanded', openIt ? 'true' : 'false');
    burger.setAttribute('aria-label', openIt ? 'Close menu' : 'Open menu');
    if (openIt) { menu.hidden = false; } else { menu.hidden = true; }
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); } });
  }

  /* ---- reserve wiring ---- */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else if (a.getAttribute('data-reserve') === 'card') {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var s = a.parentNode.querySelector('.soon');
        if (s) { s.hidden = false; }
      });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email);
    } else {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var s = a.parentNode.querySelector('.soon');
        if (s) { s.hidden = false; }
      });
    }
  });

  /* ---- hours, address, maps, instagram ---- */
  var hl = $('#hoursList');
  if (hl && NB.hours) {
    hl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.textContent = h.day;
      var b = document.createElement('span'); b.textContent = h.time;
      li.appendChild(a); li.appendChild(b); hl.appendChild(li);
    });
  }
  var cl = $('#closedLine'); if (cl && NB.closedLine) { cl.textContent = NB.closedLine; }
  var ven = $('#venue'); if (ven && NB.venue) { ven.textContent = NB.venue; }
  var adr = $('#address'); if (adr && NB.address) { adr.textContent = NB.address; }
  var area = $('#area'); if (area && NB.area) { area.textContent = NB.area; }
  var maps = $('#maps');
  if (maps) {
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var am = $('#mapApple'), gm = $('#mapGoogle');
      if (am) { am.href = 'https://maps.apple.com/?q=' + q; }
      if (gm) { gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q; }
      maps.hidden = false;
    } else { maps.hidden = true; }
  }
  var ig = $('#ig');
  if (ig) {
    if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; } else { ig.hidden = true; }
  }
})();
