/* Noche Buena x093: sampler, stitched in X by X */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- 5x7 pixel alphabet (each filled pixel becomes one X) ---------- */
  var FONT = {};
  ('A:01110,10001,10001,11111,10001,10001,10001|B:11110,10001,10001,11110,10001,10001,11110|' +
   'C:01110,10001,10000,10000,10000,10001,01110|E:11111,10000,10000,11110,10000,10000,11111|' +
   'H:10001,10001,10001,11111,10001,10001,10001|N:10001,11001,10101,10101,10011,10001,10001|' +
   'O:01110,10001,10001,10001,10001,10001,01110|U:10001,10001,10001,10001,10001,10001,01110|' +
   '0:01110,10001,10011,10101,11001,10001,01110|1:00100,01100,00100,00100,00100,00100,01110|' +
   '2:01110,10001,00001,00010,00100,01000,11111|3:11110,00001,00001,01110,00001,00001,11110|' +
   '4:00010,00110,01010,10010,11111,00010,00010|5:11111,10000,11110,00001,00001,10001,01110|' +
   '6:00110,01000,10000,11110,10001,10001,01110|7:11111,00001,00010,00100,01000,01000,01000|' +
   '8:01110,10001,10001,01110,10001,10001,01110|9:01110,10001,10001,01111,00001,00010,01100')
    .split('|').forEach(function (p) { var kv = p.split(':'); FONT[kv[0]] = kv[1].split(','); });

  var MOTIFS = {
    heart: { t: 2, rows: ['.X.X.', 'XXXXX', 'XXXXX', '.XXX.', '..X..'] },
    star: { t: 1, rows: ['..X..', '.XXX.', 'XXXXX', '.XXX.', '.X.X.'] },
    crown: { t: 0, rows: ['X.X.X', 'XXXXX', 'XXXXX', 'YYYYY'] },
    pin: { t: 1, rows: ['..XXXXX..', '.XXXXXXX.', 'XXXX.XXXX', 'XXX...XXX', 'XXXX.XXXX', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'] }
  };

  function parseRows(rows, def, dc, dr) {
    var out = [];
    for (var r = 0; r < rows.length; r++) {
      for (var c = 0; c < rows[r].length; c++) {
        var ch = rows[r].charAt(c);
        var t = ch === 'X' || ch === '1' ? def : ch === 'Y' ? 1 : ch === 'W' ? 0 : ch === 'R' ? 2 : -1;
        if (t >= 0) out.push({ c: c + dc, r: r + dr, t: t });
      }
    }
    return out;
  }
  function textCells(str, c0, r0, tone) {
    var cells = [], c = c0;
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      if (ch === ' ') { c += 3; continue; }
      var g = FONT[ch];
      if (!g) continue;
      cells = cells.concat(parseRows(g, tone, c, r0));
      c += 6;
    }
    return { cells: cells, cols: c - 1 - c0 };
  }
  function sortCells(cells) { return cells.sort(function (a, b) { return a.r - b.r || a.c - b.c; }); }
  function cellStr(k, i) {
    var x = k.c * 10, y = k.r * 10;
    return '<g class="x t' + k.t + '" style="--i:' + i + '"><path class="b" d="M' + (x + 1.6) + ' ' + (y + 1.6) + 'L' + (x + 8.4) + ' ' + (y + 8.4) +
      '"/><path class="f" d="M' + (x + 8.4) + ' ' + (y + 1.6) + 'L' + (x + 1.6) + ' ' + (y + 8.4) + '"/></g>';
  }
  function svgStr(cells, cols, rows, cls) {
    var s = '<svg class="stitch ' + cls + '" viewBox="0 0 ' + (cols * 10) + ' ' + (rows * 10) + '" aria-hidden="true" focusable="false">';
    for (var i = 0; i < cells.length; i++) s += cellStr(cells[i], i);
    return s + '</svg>';
  }

  /* ---------- opening state ---------- */
  function phase() {
    var now = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    if (isNaN(o) || now < o) return 'before';
    if (isNaN(c) || now < c) return 'open';
    return 'closed';
  }
  function fmtOpen() {
    var d = new Date(NB.openingDate);
    if (isNaN(d.getTime())) return '';
    var o = { timeZone: 'America/New_York' };
    var dd = d.toLocaleDateString('en-US', { timeZone: o.timeZone, weekday: 'long', month: 'long', day: 'numeric' });
    var tt = d.toLocaleTimeString('en-US', { timeZone: o.timeZone, hour: 'numeric', minute: '2-digit' }).replace(':00', '');
    return dd + ' at ' + tt;
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- wordmark ---------- */
  function initWordmark() {
    var host = $('[data-wordmark]');
    if (!host) return;
    var a = textCells('NOCHE', 0, 0, 0);
    var b = textCells('BUENA', 0, 9, 1);
    var cols = Math.max(a.cols, b.cols);
    var cells = sortCells(a.cells.concat(b.cells));
    host.insertAdjacentHTML('beforeend', svgStr(cells, cols, 16, reduce ? 'still' : ''));
    root.classList.add('ready');
  }

  /* ---------- splash countdown (stitched digits) ---------- */
  function initSplash() {
    var cd = $('[data-cd]');
    if (!cd) return;
    var st = $('[data-state]'), op = $('[data-opening]');
    var groups = { d: $('[data-u="d"]'), h: $('[data-u="h"]'), m: $('[data-u="m"]'), s: $('[data-u="s"]') };
    var tones = { d: 0, h: 0, m: 0, s: 1 };
    if (op) op.textContent = fmtOpen();
    function put(k, str, anim) {
      var el = groups[k];
      if (!el || el._v === str) return;
      el._v = str;
      var t = textCells(str, 0, 0, tones[k]);
      el.innerHTML = svgStr(t.cells, t.cols, 7, (anim && !reduce ? 'fast' : 'still'));
    }
    var timer = null;
    function tick() {
      if (document.hidden) return;
      var p = phase();
      if (p !== 'before') {
        cd.hidden = true;
        if (op) op.hidden = true;
        if (st) { st.hidden = false; st.textContent = p === 'open' ? 'Now Open' : 'See you next Navidad'; }
        if (timer) { clearInterval(timer); timer = null; }
        return;
      }
      var s = Math.max(0, Math.floor((Date.parse(NB.openingDate) - Date.now()) / 1000));
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      put('d', pad2(d), false); put('h', pad2(h), false); put('m', pad2(m), false); put('s', pad2(s), true);
    }
    tick();
    timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
  }

  /* ---------- home: status line ---------- */
  function initStatus() {
    var el = $('[data-status]');
    if (!el) return;
    function set() {
      var p = phase();
      if (p === 'open') el.textContent = 'Now Open';
      else if (p === 'closed') el.textContent = 'See you next Navidad';
      else {
        var days = Math.max(0, Math.ceil((Date.parse(NB.openingDate) - Date.now()) / 86400000));
        el.textContent = 'Opening night: ' + fmtOpen() + (days > 0 ? ' (' + days + (days === 1 ? ' day' : ' days') + ' to go)' : '');
      }
    }
    set();
    setInterval(function () { if (!document.hidden) set(); }, 60000);
  }

  /* ---------- nav ---------- */
  function initNav() {
    var b = $('[data-burger]'), m = $('[data-menu]');
    if (!b || !m) return;
    function set(o) {
      m.classList.toggle('open', o);
      b.setAttribute('aria-expanded', o ? 'true' : 'false');
      b.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
      m.setAttribute('aria-hidden', o ? 'false' : 'true');
    }
    b.addEventListener('click', function () { set(!m.classList.contains('open')); });
    $$('a', m).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 820) set(false); });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var els = $$('.rv');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- small motifs ---------- */
  function initMotifs() {
    $$('[data-motif]').forEach(function (el) {
      var m = MOTIFS[el.getAttribute('data-motif')];
      if (!m) return;
      var cells = sortCells(parseRows(m.rows, m.t, 0, 0));
      var cols = m.rows[0].length;
      el.innerHTML = svgStr(cells, cols, m.rows.length, 'still');
    });
  }

  /* ---------- hours as a stitch chart ---------- */
  function to24(h, ap) { h = h % 12; return /pm/i.test(ap) ? h + 12 : h; }
  function hr12(h) { h = h % 24; var ap = h >= 12 ? 'PM' : 'AM'; var x = h % 12; return (x === 0 ? 12 : x) + ' ' + ap; }
  function initHours() {
    var list = $('[data-hours]');
    if (!list || !NB.hours || !NB.hours.length) return;
    var re = /(\d{1,2})(?::\d\d)?\s*(AM|PM)\s*[–—-]\s*(\d{1,2})(?::\d\d)?\s*(AM|PM)/i;
    var rows = NB.hours.map(function (h) {
      var mm = re.exec(h.time), s = null, e = null;
      if (mm) { s = to24(+mm[1], mm[2]); e = to24(+mm[3], mm[4]); if (e <= s) e += 24; }
      return { day: h.day, time: h.time, s: s, e: e };
    });
    var ok = rows.every(function (r) { return r.s !== null; });
    var base = 0, n = 0;
    if (ok) {
      base = Math.min.apply(null, rows.map(function (r) { return r.s; }));
      n = Math.max.apply(null, rows.map(function (r) { return r.e; })) - base;
    }
    var html = '';
    rows.forEach(function (r) {
      html += '<li><div class="row"><span class="day">' + esc(r.day) + '</span><span class="time">' + esc(r.time) + '</span></div>';
      if (ok) {
        html += '<div class="bar" aria-hidden="true" style="--n:' + n + '">';
        for (var j = 0; j < n; j++) {
          var on = base + j >= r.s && base + j < r.e;
          html += '<i' + (on ? ' class="on"' : '') + ' style="--i:' + j + '"></i>';
        }
        html += '</div>';
      }
      html += '</li>';
    });
    list.innerHTML = html;
    var key = $('[data-hours-key]');
    if (key) {
      if (ok) { key.hidden = false; key.textContent = 'Each X is one hour of the night, from ' + hr12(base) + ' to ' + hr12(base + n) + '.'; }
      else key.hidden = true;
    }
    var cl = $('[data-closed]');
    if (cl) { if (NB.closedLine) cl.textContent = NB.closedLine; }
  }

  /* ---------- reserve + inquire + maps ---------- */
  function showSoon(btn, msg) {
    var card = btn.closest('.pat');
    var box = card ? $('.soon', card) : null;
    if (!box) return;
    box.textContent = msg;
    box.hidden = false;
  }
  function initReserve() {
    var url = NB.reserveUrl;
    var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
    $$('[data-reserve]').forEach(function (a) { if (url) a.setAttribute('href', url); });
    $$('[data-inquire]').forEach(function (a) { if (mail) a.setAttribute('href', mail); });
    $$('[data-soon]').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        var inquire = a.hasAttribute('data-inquire');
        if (inquire ? mail : url) return;
        ev.preventDefault();
        showSoon(a, inquire ? 'Our inquiry email is coming soon. Check back shortly.' : 'Reservations open soon. Check back shortly.');
      });
    });
    var q = NB.mapsQuery;
    var maps = $('[data-maps]');
    if (maps && q) {
      maps.hidden = false;
      var ap = $('[data-apple]', maps), go = $('[data-google]', maps);
      if (ap) ap.href = 'https://maps.apple.com/?q=' + encodeURIComponent(q);
      if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.hidden = false; ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); }
  }

  /* ---------- facts ---------- */
  function initFacts() {
    $$('[data-fact]').forEach(function (el) {
      var v = NB[el.getAttribute('data-fact')];
      if (v) el.textContent = v;
    });
    var pk = $('[data-package]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) {
      pk.innerHTML = NB.packageIncludes.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    }
  }

  /* ---------- the sampler pad: tap or drag to stitch ---------- */
  var SEED = [
    '........Y........', '........Y........', '.......YYY.......', '.......YWY.......',
    '..YYYYYYWYYYYYY..', '.......YWY.......', '.......YYY.......', '........Y........',
    '........Y........', 'R.R.R.R.R.R.R.R.R', '.R.R.R.R.R.R.R.R.'
  ];
  function initPad() {
    var svg = $('[data-pad]');
    if (!svg) return;
    var layer = $('[data-layer]', svg);
    if (!layer) return;
    var COLS = 17, ROWS = 11, tone = 1, mode = null, map = {}, mine = 0, drawn = false;
    var countEl = $('[data-count]');
    function setCount() { if (countEl) countEl.textContent = mine + (mine === 1 ? ' stitch' : ' stitches') + ' by you'; }
    function drop(k) {
      var o = map[k];
      if (!o) return;
      if (o.el && o.el.parentNode) o.el.parentNode.removeChild(o.el);
      if (o.own) mine--;
      delete map[k];
    }
    function put(c, r, t, own, i) {
      var k = c + ',' + r;
      drop(k);
      layer.insertAdjacentHTML('beforeend', cellStr({ c: c, r: r, t: t }, i || 0));
      map[k] = { el: layer.lastElementChild, t: t, own: own };
      if (own) mine++;
    }
    function seed(animate) {
      var cells = sortCells(parseRows(SEED, 1, 0, 0));
      cells.forEach(function (k, i) { put(k.c, k.r, k.t, false, animate ? i * 2 : 0); });
    }
    function reset() {
      layer.innerHTML = ''; map = {}; mine = 0;
      seed(false);
      setCount();
    }
    function cellAt(e) {
      var rc = svg.getBoundingClientRect();
      if (!rc.width || !rc.height) return null;
      var c = Math.floor((e.clientX - rc.left) / rc.width * COLS);
      var r = Math.floor((e.clientY - rc.top) / rc.height * ROWS);
      if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return null;
      return [c, r];
    }
    function apply(p) {
      var k = p[0] + ',' + p[1];
      if (mode === 'erase') { drop(k); }
      else if (!(map[k] && map[k].t === tone)) { put(p[0], p[1], tone, true, 0); }
      setCount();
    }
    svg.addEventListener('pointerdown', function (e) {
      var p = cellAt(e);
      if (!p) return;
      var o = map[p[0] + ',' + p[1]];
      mode = o && o.t === tone ? 'erase' : 'draw';
      apply(p);
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    svg.addEventListener('pointermove', function (e) {
      if (!mode) return;
      var p = cellAt(e);
      if (p) apply(p);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) {
      svg.addEventListener(n, function () { mode = null; });
    });
    $$('[data-tone]').forEach(function (b) {
      b.addEventListener('click', function () {
        tone = +b.getAttribute('data-tone');
        $$('[data-tone]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      });
    });
    var rs = $('[data-reset]');
    if (rs) rs.addEventListener('click', reset);
    function first() { if (drawn) return; drawn = true; seed(!reduce); setCount(); }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (es[0] && es[0].isIntersecting) { first(); io.disconnect(); }
      }, { threshold: 0.3 });
      io.observe(svg);
      setTimeout(first, 6000);
    } else first();
  }

  function run() {
    initWordmark();
    initSplash();
    initStatus();
    initNav();
    initFacts();
    initHours();
    initReserve();
    initMotifs();
    initPad();
    initReveal();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
