/* Noche Buena x044: the diner. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* scroll reveals (once) */
  var rv = qa('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }
  window.__nb = true;

  /* countdown (split-flap tiles) */
  var cd = q('[data-countdown]');
  if (cd) {
    var opening = new Date(NB.openingDate), closing = new Date(NB.closingDate);
    var elState = q('[data-cd-state]', cd), elDate = q('[data-cd-date]', cd), elDigits = q('[data-cd-digits]', cd);
    var parts = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { parts[k] = q('[data-cd="' + k + '"]', cd); });
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    var setNum = function (el, v) {
      if (!el || el.textContent === v) return;
      el.textContent = v;
      if (!RM) { el.classList.remove('tk'); void el.offsetWidth; el.classList.add('tk'); }
    };
    var fmt = function (d) {
      try {
        return d.toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }) +
          ' at ' + d.toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' });
      } catch (e) { return ''; }
    };
    var tick = function () {
      var now = Date.now(), t = opening.getTime() - now;
      if (isNaN(opening.getTime())) { if (elDigits) elDigits.hidden = true; return; }
      if (t > 0) {
        if (elDigits) elDigits.hidden = false;
        var s = Math.floor(t / 1000);
        setNum(parts.d, pad(Math.floor(s / 86400)));
        setNum(parts.h, pad(Math.floor(s % 86400 / 3600)));
        setNum(parts.m, pad(Math.floor(s % 3600 / 60)));
        setNum(parts.s, pad(s % 60));
        if (elState) elState.textContent = 'Opening Night';
        if (elDate) elDate.textContent = fmt(opening);
      } else if (now < closing.getTime()) {
        if (elDigits) elDigits.hidden = true;
        if (elState) elState.textContent = 'Now Open';
        if (elDate) elDate.textContent = 'Feliz Navidad, la casa is open';
      } else {
        if (elDigits) elDigits.hidden = true;
        if (elState) elState.textContent = 'See you next Navidad';
        if (elDate) elDate.textContent = '';
      }
    };
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* reserve buttons */
  qa('[data-reserve]').forEach(function (a) {
    var k = a.getAttribute('data-reserve');
    if (k === 'large') { if (NB.email) a.setAttribute('href', 'mailto:' + NB.email); return; }
    if (k === 'nav') return;
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
    if (k === 'hero') return;
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var s = a.parentNode ? q('[data-soon]', a.parentNode) : null;
      if (s) s.hidden = false;
    });
  });

  /* hours (guest check rows) */
  var hl = q('[data-hours]');
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li'), a = document.createElement('span'), d = document.createElement('span'), b = document.createElement('span');
      a.textContent = h.day; d.className = 'dl'; b.className = 't'; b.textContent = h.time;
      li.appendChild(a); li.appendChild(d); li.appendChild(b); hl.appendChild(li);
    });
  }
  var cl = q('[data-closed]');
  if (cl && NB.closedLine) cl.textContent = NB.closedLine;

  /* location */
  qa('[data-venue]').forEach(function (el) { if (NB.venue) el.textContent = NB.venue; });
  qa('[data-address]').forEach(function (el) { if (NB.address) el.textContent = NB.address; });
  qa('[data-area]').forEach(function (el) { if (NB.area) el.textContent = NB.area; });
  var mq = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : '';
  qa('[data-maps]').forEach(function (el) {
    el.hidden = !mq;
    if (mq) el.setAttribute('href', el.hasAttribute('data-apple') ? 'https://maps.apple.com/?q=' + mq : 'https://www.google.com/maps/search/?api=1&query=' + mq);
  });
  qa('[data-ig]').forEach(function (el) {
    if (NB.instagram) { el.hidden = false; el.setAttribute('href', 'https://instagram.com/' + NB.instagram); } else el.hidden = true;
  });

  /* menu */
  var mb = q('.menu-btn'), pn = q('#panel');
  if (mb && pn) {
    var setMenu = function (o) { mb.setAttribute('aria-expanded', o ? 'true' : 'false'); pn.hidden = !o; root.classList.toggle('menu-open', o); };
    mb.addEventListener('click', function () { setMenu(pn.hidden); });
    qa('a', pn).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* SIGNATURE: the letter-board. Specials rotate, flags play on it, and visitors write their own line. */
  var board = q('#board');
  if (board) {
    var COLS = 14, ROWS = 4, cells = [], cur = [], first = true;
    board.innerHTML = '';
    for (var i = 0; i < COLS * ROWS; i++) {
      var c = document.createElement('span');
      c.className = 'cell'; c.setAttribute('aria-hidden', 'true'); c.textContent = '';
      board.appendChild(c); cells.push(c); cur.push('');
    }
    var sr = q('#boardSr');

    var layout = function (lines) {
      var out = [];
      for (var r = 0; r < ROWS; r++) {
        var s = String(lines[r] || '').slice(0, COLS), p = Math.floor((COLS - s.length) / 2);
        for (var k = 0; k < COLS; k++) out.push(k >= p && k < p + s.length ? s.charAt(k - p) : '');
      }
      return out;
    };
    var show = function (lines) {
      var chars = layout(lines), changed = [];
      cells.forEach(function (cell, idx) {
        if (cur[idx] === chars[idx]) return;
        cur[idx] = chars[idx];
        cell.classList.remove('flip');
        changed.push(idx);
      });
      void board.offsetWidth;
      changed.forEach(function (idx, n) {
        var cell = cells[idx];
        cell.textContent = chars[idx];
        if (!RM) {
          cell.style.animationDelay = Math.round(n * 10 + Math.random() * 140) + 'ms';
          cell.classList.add('flip');
        }
      });
      if (sr) sr.textContent = lines.filter(function (l) { return l; }).join('. ');
      board.setAttribute('aria-label', 'Letter board: ' + lines.filter(function (l) { return l; }).join(', '));
      first = false;
    };

    var hoursLines = function () {
      var L = [];
      (NB.hours || []).slice(0, 4).forEach(function (h) {
        var t = String(h.time).toUpperCase().replace(/\s*PM/g, 'P').replace(/\s*AM/g, 'A').replace(/\s*[–—-]\s*/g, '-');
        L.push((String(h.day).slice(0, 3).toUpperCase() + ' ' + t).slice(0, COLS));
      });
      return L;
    };
    var pages = [
      ['NOCHE BUENA', 'FELIZ NAVIDAD', 'THU TO SUN', '5PM TIL LATE'],
      null,
      ['HOLIDAY', 'COCKTAILS', '+ ZERO PROOF', 'OPTIONS'],
      ['SALSA NIGHTS', 'LIVE RHYTHM', 'OPEN FLOOR', 'ALL WELCOME'],
      ['TWO ROOMS', 'UP: THE MAIN', 'DOWN: HIDDEN', 'SPEAKEASY'],
      ['BRING YOUR', 'FAMILIA', 'STAY FOR THE', 'PARRANDA']
    ];
    var idx = 0, pauseUntil = 0;
    var dots = q('#dots'), dotEls = [];
    var getPage = function (n) { return n === 1 ? hoursLines() : pages[n]; };
    if (dots) {
      pages.forEach(function (p, n) {
        var d = document.createElement('button');
        d.type = 'button'; d.className = 'dot'; d.setAttribute('aria-label', 'Message ' + (n + 1));
        d.addEventListener('click', function () { go(n); });
        dots.appendChild(d); dotEls.push(d);
      });
    }
    var mark = function () {
      dotEls.forEach(function (d, n) { d.classList.toggle('on', n === idx); });
      qa('.sel').forEach(function (b) { b.classList.remove('on'); });
    };
    var go = function (n) {
      idx = (n + pages.length) % pages.length;
      pauseUntil = Date.now() + 20000;
      mark(); show(getPage(idx));
    };
    var prev = q('#prev'), next = q('#next');
    if (prev) prev.addEventListener('click', function () { go(idx - 1); });
    if (next) next.addEventListener('click', function () { go(idx + 1); });

    /* flags play on the board like jukebox picks */
    qa('.sel').forEach(function (b) {
      b.addEventListener('click', function () {
        var name = String(b.getAttribute('data-name') || '').toUpperCase(), lab = b.getAttribute('data-label') || '';
        var lines = name.length <= COLS ? ['NOW PLAYING', name, 'FELIZ NAVIDAD', 'SELECTION ' + lab] : ['NOW PLAYING', name.split(' ')[0], name.split(' ').slice(1).join(' '), 'SELECTION ' + lab];
        pauseUntil = Date.now() + 25000;
        mark(); b.classList.add('on'); show(lines);
      });
    });

    /* visitors write their own line */
    var form = q('#writeForm'), input = q('#boardText');
    var wrap = function (txt) {
      var words = txt.split(/\s+/).filter(Boolean), lines = [], line = '';
      words.forEach(function (w) {
        while (w.length > COLS) {
          if (line) { lines.push(line); line = ''; }
          lines.push(w.slice(0, COLS)); w = w.slice(COLS);
        }
        if (!line) line = w;
        else if ((line + ' ' + w).length <= COLS) line += ' ' + w;
        else { lines.push(line); line = w; }
      });
      if (line) lines.push(line);
      return lines.slice(0, ROWS);
    };
    if (form && input) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var t = input.value.toUpperCase().replace(/[^A-Z0-9 .,!?'&+:\-]/g, '').trim();
        if (!t) { input.focus(); return; }
        pauseUntil = Date.now() + 30000;
        mark(); show(wrap(t));
        input.blur();
      });
    }

    mark();
    setTimeout(function () { show(getPage(0)); }, RM ? 0 : 500);
    if (!RM) {
      setInterval(function () {
        if (document.hidden || Date.now() < pauseUntil) return;
        if (document.activeElement === input) return;
        idx = (idx + 1) % pages.length;
        mark(); show(getPage(idx));
      }, 7000);
    }
  }
})();
