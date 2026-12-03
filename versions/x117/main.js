(function () {
  'use strict';
  window.__nbReady = true;

  var NB = window.NB || {};
  var doc = document;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function q(s, c) { return (c || doc).querySelector(s); }
  function qa(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ------------------------------------------------------------ countdown */
  function initCountdown() {
    var wraps = qa('[data-cd-wrap]');
    if (!wraps.length) { return; }
    var open = Date.parse(NB.openingDate);
    var close = Date.parse(NB.closingDate);
    var dateText = '';
    try {
      dateText = new Date(open).toLocaleString('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      });
    } catch (e) { dateText = ''; }

    function tick() {
      var now = Date.now();
      wraps.forEach(function (w) {
        var row = q('[data-cd-row]', w);
        var label = q('[data-cd-label]', w);
        var dateEl = q('[data-cd-date]', w);
        if (isNaN(open) || now < open) {
          if (row) { row.hidden = false; }
          if (label) { label.textContent = 'Opening Night'; }
          if (dateEl) { dateEl.textContent = dateText; }
          if (!isNaN(open)) {
            var s = Math.max(0, Math.floor((open - now) / 1000));
            var vals = {
              d: Math.floor(s / 86400),
              h: Math.floor((s % 86400) / 3600),
              m: Math.floor((s % 3600) / 60),
              s: s % 60
            };
            Object.keys(vals).forEach(function (k) {
              var el = q('[data-cd="' + k + '"]', w);
              if (el) { el.textContent = pad(vals[k]); }
            });
          }
        } else if (isNaN(close) || now < close) {
          if (row) { row.hidden = true; }
          if (label) { label.textContent = 'Now Open'; }
          if (dateEl) { dateEl.textContent = ''; }
        } else {
          if (row) { row.hidden = true; }
          if (label) { label.textContent = 'See you next Navidad'; }
          if (dateEl) { dateEl.textContent = ''; }
        }
      });
    }
    tick();
    var timer = setInterval(tick, 1000);
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) { clearInterval(timer); } else { tick(); clearInterval(timer); timer = setInterval(tick, 1000); }
    });
  }

  /* ---------------------------------------------------------- page facts */
  function initFacts() {
    var box = q('[data-hours]');
    if (box && NB.hours && NB.hours.length) {
      box.innerHTML = '';
      NB.hours.forEach(function (h) {
        var row = doc.createElement('div'); row.className = 'hr';
        var d = doc.createElement('span'); d.className = 'hr-day'; d.textContent = h.day;
        var t = doc.createElement('span'); t.className = 'hr-time'; t.textContent = h.time;
        row.appendChild(d); row.appendChild(t); box.appendChild(row);
      });
    }
    qa('[data-closed]').forEach(function (el) { if (NB.closedLine) { el.textContent = NB.closedLine; } });
    qa('[data-venue]').forEach(function (el) { if (NB.venue) { el.textContent = NB.venue; } });
    qa('[data-address]').forEach(function (el) { if (NB.address) { el.textContent = NB.address; } });
    qa('[data-area]').forEach(function (el) { if (NB.area) { el.textContent = NB.area; } });

    var maps = q('[data-maps]');
    if (maps && NB.mapsQuery) {
      maps.hidden = false;
      var qs = encodeURIComponent(NB.mapsQuery);
      var a = q('[data-map="apple"]', maps), g = q('[data-map="google"]', maps);
      if (a) { a.href = 'https://maps.apple.com/?q=' + qs; }
      if (g) { g.href = 'https://www.google.com/maps/search/?api=1&query=' + qs; }
    }
    qa('[data-ig]').forEach(function (el) {
      if (NB.instagram) { el.href = 'https://instagram.com/' + NB.instagram; el.hidden = false; }
    });
    qa('[data-inquire]').forEach(function (el) {
      if (NB.email) { el.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'); }
    });
    qa('[data-reserve]').forEach(function (el) {
      var kind = el.getAttribute('data-reserve');
      if (NB.reserveUrl) {
        el.setAttribute('href', NB.reserveUrl);
      } else if (kind === 'book' || kind === 'package') {
        el.addEventListener('click', function (e) {
          e.preventDefault();
          var soon = el.parentNode ? q('.soon', el.parentNode) : null;
          if (soon) { soon.hidden = false; }
        });
      }
    });
  }

  /* ----------------------------------------------------------------- nav */
  function initNav() {
    var nav = q('[data-nav]');
    var tg = q('[data-nav-toggle]');
    if (!nav || !tg) { return; }
    function set(o) {
      nav.classList.toggle('open', o);
      tg.setAttribute('aria-expanded', o ? 'true' : 'false');
      tg.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    }
    tg.addEventListener('click', function () { set(!nav.classList.contains('open')); });
    qa('.links a', nav).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });
    doc.addEventListener('click', function (e) { if (!nav.contains(e.target)) { set(false); } });
  }

  /* --------------------------------------------------------------- reveal */
  function initReveal() {
    var els = qa('.rv');
    if (!els.length) { return; }
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      els.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight) { el.classList.add('in'); }
      });
    }, 1200);
  }

  /* ------------------------------------------------------------ dartboard */
  var ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  var SEC_NAME = { about: 'About', hours: 'Hours', reserve: 'Reserve', location: 'Location' };
  var DART =
    '<svg viewBox="0 0 22 92" aria-hidden="true" focusable="false">' +
    '<path d="M11 0 L12.8 13 L9.2 13 Z" fill="#D9DDE2"/>' +
    '<rect x="7.6" y="13" width="6.8" height="25" rx="2" fill="#E2B04A"/>' +
    '<rect x="7.6" y="13" width="2.4" height="25" rx="1.2" fill="#F6D58A"/>' +
    '<path d="M7.6 18h6.8M7.6 22h6.8M7.6 26h6.8M7.6 30h6.8M7.6 34h6.8" stroke="#A8741F" stroke-width=".8"/>' +
    '<rect x="10" y="38" width="2" height="14" fill="#C9CDD2"/>' +
    '<path d="M11 48 C4 60 2 78 2.5 92 L11 85 L19.5 92 C20 78 18 60 11 48 Z" fill="#B3121F"/>' +
    '<path d="M11 48 C18 60 20 78 19.5 92 L11 85 Z" fill="#D6283A"/>' +
    '<path d="M11 50 L11 85" stroke="#E2B04A" stroke-width="1.2"/>' +
    '</svg>';

  function pt(r, a) {
    var t = a * Math.PI / 180;
    return (200 + r * Math.sin(t)).toFixed(2) + ' ' + (200 - r * Math.cos(t)).toFixed(2);
  }
  function sector(r1, r2, a1, a2) {
    return 'M' + pt(r2, a1) + 'A' + r2 + ' ' + r2 + ' 0 0 1 ' + pt(r2, a2) +
      'L' + pt(r1, a2) + 'A' + r1 + ' ' + r1 + ' 0 0 0 ' + pt(r1, a1) + 'Z';
  }
  function boardArt() {
    var h = '<circle cx="200" cy="200" r="199" fill="#240510" stroke="#A8741F" stroke-width="2.5"/>';
    var wire = ' stroke="#E9C77A" stroke-width=".8" stroke-opacity=".85"';
    for (var i = 0; i < 20; i++) {
      var a1 = i * 18 - 9, a2 = a1 + 18;
      var dark = (i % 2 === 0);
      var single = dark ? '#0e0306' : '#F6E7CC';
      var ring = dark ? '#C0152A' : '#D9A441';
      h += '<path d="' + sector(26, 98, a1, a2) + '" fill="' + single + '"' + wire + '/>';
      h += '<path d="' + sector(98, 114, a1, a2) + '" fill="' + ring + '"' + wire + '/>';
      h += '<path d="' + sector(114, 148, a1, a2) + '" fill="' + single + '"' + wire + '/>';
      h += '<path d="' + sector(148, 166, a1, a2) + '" fill="' + ring + '"' + wire + '/>';
      h += '<text x="200" y="17" transform="rotate(' + (i * 18) + ' 200 200)" text-anchor="middle" dominant-baseline="central" ' +
        'font-family="Alfa Slab One, serif" font-size="19" fill="#F6D58A">' + ORDER[i] + '</text>';
    }
    h += '<circle cx="200" cy="200" r="166" fill="none"' + wire + '/>';
    h += '<circle cx="200" cy="200" r="26" fill="#C0152A"' + wire + '/>';
    h += '<circle cx="200" cy="200" r="11" fill="#F2C14E" stroke="#A8741F" stroke-width="1"/>';
    h += '<circle cx="196" cy="196" r="4" fill="#FFF3C9" fill-opacity=".7"/>';
    h += '<circle cx="200" cy="200" r="199" fill="url(#bGloss)"/>';
    return h;
  }

  function scoreAt(nx, ny) {
    var r = Math.sqrt(nx * nx + ny * ny) * 200;
    var ang = (Math.atan2(nx, -ny) * 180 / Math.PI + 360) % 360;
    var sec;
    if (ang < 90) { sec = 'hours'; } else if (ang < 180) { sec = 'location'; } else if (ang < 270) { sec = 'reserve'; } else { sec = 'about'; }
    if (r < 11) { return { label: 'Bullseye', pts: 50, sec: 'reserve' }; }
    if (r < 26) { return { label: 'Outer bull', pts: 25, sec: 'reserve' }; }
    var n = ORDER[Math.floor(((ang + 9) % 360) / 18)];
    if (r >= 166) { return { label: 'Wire', pts: 0, sec: sec }; }
    if (r >= 148) { return { label: 'Double ' + n, pts: n * 2, sec: sec }; }
    if (r >= 114) { return { label: 'Single ' + n, pts: n, sec: sec }; }
    if (r >= 98) { return { label: 'Treble ' + n, pts: n * 3, sec: sec }; }
    return { label: 'Single ' + n, pts: n, sec: sec };
  }

  function initBoard(el) {
    var art = q('[data-board-art]', el);
    var layer = q('.darts', el);
    if (!art || !layer) { return null; }
    art.innerHTML = boardArt();

    function throwAt(px, py) {
      var d = doc.createElement('span');
      d.className = 'dart';
      d.style.left = (px * 100).toFixed(2) + '%';
      d.style.top = (py * 100).toFixed(2) + '%';
      d.style.setProperty('--r', (165 + Math.random() * 40).toFixed(1) + 'deg');
      d.innerHTML = DART;
      var h = doc.createElement('span');
      h.className = 'hit';
      h.style.left = d.style.left;
      h.style.top = d.style.top;
      layer.appendChild(h);
      layer.appendChild(d);
      setTimeout(function () { if (h.parentNode) { h.parentNode.removeChild(h); } }, 1000);
      var all = qa('.dart', layer);
      if (all.length > 6) {
        var old = all[0];
        old.classList.add('out');
        setTimeout(function () { if (old.parentNode) { old.parentNode.removeChild(old); } }, 320);
      }
    }
    function throwPolar(a, r) {
      var t = a * Math.PI / 180;
      var nx = (r / 200) * Math.sin(t), ny = -(r / 200) * Math.cos(t);
      throwAt((nx + 1) / 2, (ny + 1) / 2);
      return scoreAt(nx, ny);
    }
    return { throwAt: throwAt, throwPolar: throwPolar };
  }

  function initBoards() {
    qa('[data-board]').forEach(function (el) {
      var b = initBoard(el);
      if (!b) { return; }
      var interactive = el.hasAttribute('data-interactive');
      var chip = q('[data-chip]');
      var goTimer = null;

      function go(sec) {
        clearTimeout(goTimer);
        goTimer = setTimeout(function () {
          var target = doc.getElementById(sec);
          if (target && target.scrollIntoView) { target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
        }, 900);
      }
      function report(res) {
        if (chip) {
          chip.textContent = res.label + (res.pts ? ' · ' + res.pts : '') + ' · ' + SEC_NAME[res.sec] + ' →';
        }
        go(res.sec);
      }

      if (!interactive) {
        // splash: one dart into the bull
        if (reduce) { b.throwPolar(80, 5); } else { setTimeout(function () { b.throwPolar(80, 5); }, 700); }
        return;
      }

      // opening volley, well under 1.5 s
      var volley = [[6, 106], [252, 156], [95, 8]];
      volley.forEach(function (v, i) {
        if (reduce) { b.throwPolar(v[0], v[1]); } else { setTimeout(function () { b.throwPolar(v[0], v[1]); }, 400 + i * 280); }
      });

      el.addEventListener('click', function (e) {
        var rc = el.getBoundingClientRect();
        if (!rc.width) { return; }
        var nx = ((e.clientX - rc.left) / rc.width - 0.5) * 2;
        var ny = ((e.clientY - rc.top) / rc.height - 0.5) * 2;
        if (nx * nx + ny * ny > 1) { return; }
        b.throwAt((nx + 1) / 2, (ny + 1) / 2);
        report(scoreAt(nx, ny));
      });

      var QUAD = { hours: [5, 85], location: [95, 175], reserve: [185, 265], about: [275, 355] };
      qa('[data-throw]').forEach(function (a) {
        a.addEventListener('click', function (e) {
          var sec = a.getAttribute('data-throw');
          var range = QUAD[sec];
          if (!range || !doc.getElementById(sec)) { return; }
          e.preventDefault();
          var ang = range[0] + Math.random() * (range[1] - range[0]);
          var r = 40 + Math.random() * 110;
          var res = b.throwPolar(ang, r);
          res.sec = sec;
          report(res);
        });
      });
    });
  }

  /* ----------------------------------------------------------------- go */
  initFacts();
  initCountdown();
  initNav();
  initReveal();
  initBoards();
})();
