/* Noche Buena x094: deco travel poster of New York */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- the skyline ---------- */
  var BACK = 'M0 104L30 94L60 102L100 86L130 98L170 82L210 94L250 78L290 96L330 90L370 100L400 92V130H0Z';
  var BUILD = [
    { s: ['M0 78H40V130H0Z', 'M6 64H34V78H6Z'], w: [[4, 82, 32, 44], [9, 67, 22, 10]] },
    { s: ['M52 62H92V130H52Z', 'M58 42H86V62H58Z', 'M58 42Q72 6 86 42Z', 'M71 14L72 1L73 14Z'], w: [[56, 66, 32, 60], [62, 44, 20, 16]] },
    { s: ['M108 72H160V130H108Z', 'M116 50H152V72H116Z', 'M123 34H145V50H123Z', 'M129 22H139V34H129Z', 'M132.5 3H135.5V22H132.5Z'], w: [[112, 76, 44, 50], [120, 54, 28, 16], [126, 38, 16, 10]] },
    { s: ['M176 54L184 46H198L206 54V130H176Z'], w: [[180, 58, 22, 68]] },
    { s: ['M232 130V56L250 4L268 56V130Z'], w: [[238, 62, 24, 62]] },
    { s: ['M280 68H320V130H280Z', 'M288 54H312V68H288Z'], w: [[284, 72, 32, 54], [292, 57, 16, 9]] },
    { s: ['M330 82H364V130H330Z', 'M342 74H352V82H342Z'], w: [[334, 86, 26, 40]] },
    { s: ['M370 60H400V130H370Z', 'M376 50H394V60H376Z'], w: [[374, 64, 22, 62]] }
  ];
  function rng(seed) { var s = seed; return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
  function skylineSvg(label) {
    var r = rng(11), n = 0;
    var o = '<svg class="sky" viewBox="0 0 400 130" role="img" aria-label="' + esc(label) + '" focusable="false"><path class="back" d="' + BACK + '"/>';
    BUILD.forEach(function (b, bi) {
      o += '<g data-b="' + bi + '">';
      b.s.forEach(function (d) { o += '<path class="bd" d="' + d + '"/>'; });
      b.w.forEach(function (a) {
        var cols = Math.max(1, Math.floor(a[2] / 7)), rows = Math.max(1, Math.floor(a[3] / 9));
        var ox = a[0] + (a[2] - cols * 7) / 2 + 1.7, oy = a[1] + (a[3] - rows * 9) / 2 + 2;
        for (var rr = 0; rr < rows; rr++) {
          for (var cc = 0; cc < cols; cc++) {
            o += '<rect class="w' + (r() < 0.28 ? ' on' : '') + '" x="' + (ox + cc * 7) + '" y="' + (oy + rr * 9) + '" width="3.6" height="4.8" style="--n:' + (n++) + '"/>';
          }
        }
      });
      o += '</g>';
    });
    return o + '</svg>';
  }

  var skyState = null; /* the interactive skyline of the page */
  function initSkyline() {
    $$('[data-skyline]').forEach(function (host) {
      var live = host.getAttribute('data-skyline') !== 'static';
      host.innerHTML = skylineSvg(live ? 'New York skyline. Tap a building to light its windows.' : 'New York skyline');
      if (!live) { var s0 = $('svg', host); if (s0) { s0.setAttribute('aria-hidden', 'true'); s0.removeAttribute('role'); } return; }
      if (skyState) return;
      var svg = $('svg', host);
      var wins = $$('.w', svg).map(function (el) {
        var g = el.parentNode;
        return { el: el, x: +el.getAttribute('x') + 1.8, y: +el.getAttribute('y') + 2.4, b: +g.getAttribute('data-b') };
      });
      var litEl = $('[data-lit]'), toast = $('[data-toast]'), toastT = null, down = false, celebrated = false;
      function count() { var c = 0; wins.forEach(function (w) { if (w.on) c++; }); return c; }
      function setWin(w, on, delay) {
        w.on = on;
        w.el.style.transitionDelay = delay + 'ms';
        w.el.classList.toggle('on', on);
      }
      wins.forEach(function (w) { w.on = w.el.classList.contains('on'); });
      function update() {
        var c = count();
        if (litEl) litEl.textContent = c + ' of ' + wins.length + ' windows lit';
        var all = c / wins.length >= 0.85;
        root.classList.toggle('city-lit', all);
        if (all && !celebrated) {
          celebrated = true;
          if (toast) {
            toast.classList.add('show');
            clearTimeout(toastT);
            toastT = setTimeout(function () { toast.classList.remove('show'); }, 3200);
          }
        }
        if (c / wins.length < 0.5) celebrated = false;
      }
      function toggleBuilding(bi) {
        var ws = wins.filter(function (w) { return w.b === bi; }).sort(function (a, b) { return b.y - a.y; });
        var allOn = ws.every(function (w) { return w.on; });
        ws.forEach(function (w, i) { setWin(w, !allOn, i * 22); });
        update();
      }
      function paint(e) {
        var rc = svg.getBoundingClientRect();
        if (!rc.width) return;
        var vx = (e.clientX - rc.left) / rc.width * 400, vy = (e.clientY - rc.top) / rc.height * 130;
        var changed = false;
        wins.forEach(function (w) {
          var dx = w.x - vx, dy = w.y - vy;
          if (!w.on && dx * dx + dy * dy < 300) { setWin(w, true, 0); changed = true; }
        });
        if (changed) update();
      }
      svg.addEventListener('pointerdown', function (e) {
        down = true;
        var g = e.target && e.target.closest ? e.target.closest('[data-b]') : null;
        if (g) toggleBuilding(+g.getAttribute('data-b'));
        try { svg.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      });
      svg.addEventListener('pointermove', function (e) { if (down) paint(e); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { svg.addEventListener(n, function () { down = false; }); });
      var all = $('[data-lightall]');
      if (all) all.addEventListener('click', function () {
        var allOn = wins.every(function (w) { return w.on; });
        var order = wins.slice().sort(function (a, b) { return b.y - a.y; });
        order.forEach(function (w, i) { setWin(w, !allOn, Math.min(i * 10, 700)); });
        update();
      });
      skyState = { wins: wins };
      update();
    });
  }

  /* ---------- split-flap cells ---------- */
  var CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  function flapRow(el, text) {
    text = String(text).toUpperCase();
    el.setAttribute('aria-label', text);
    el.innerHTML = '';
    var cells = [];
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i), sp = ch === ' ';
      var c = document.createElement('span');
      c.className = 'fl' + (sp ? ' sp' : '');
      c.setAttribute('aria-hidden', 'true');
      c.textContent = reduce ? (sp ? '' : ch) : ' ';
      el.appendChild(c);
      cells.push({ el: c, ch: sp ? '' : ch, fixed: reduce || sp || !/[A-Z0-9]/.test(ch) });
      if (!reduce && !/[A-Z0-9 ]/.test(ch)) c.textContent = ch;
    }
    el._cells = cells;
  }
  function flapRun(el) {
    var cells = el._cells;
    if (!cells || el._ran) return;
    el._ran = true;
    if (reduce) return;
    var t = 0;
    var iv = setInterval(function () {
      t++;
      var done = true;
      cells.forEach(function (c, i) {
        if (c.fixed) return;
        if (t >= 6 + i) {
          c.el.textContent = c.ch; c.fixed = true;
          if (c.el.animate) c.el.animate([{ transform: 'rotateX(-80deg)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.23,1,.32,1)' });
        } else {
          done = false;
          c.el.textContent = CH.charAt(Math.floor(Math.random() * CH.length));
        }
      });
      if (done) clearInterval(iv);
    }, 55);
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
    var tz = 'America/New_York';
    var dd = d.toLocaleDateString('en-US', { timeZone: tz, weekday: 'long', month: 'long', day: 'numeric' });
    var tt = d.toLocaleTimeString('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }).replace(':00', '');
    return dd + ' at ' + tt;
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function initSplash() {
    var cd = $('[data-cd]');
    if (!cd) return;
    var st = $('[data-state]'), op = $('[data-opening]'), wrap = $('[data-cdwrap]');
    var groups = { d: $('[data-u="d"]'), h: $('[data-u="h"]'), m: $('[data-u="m"]'), s: $('[data-u="s"]') };
    if (op) op.textContent = fmtOpen();
    Object.keys(groups).forEach(function (k) {
      var g = groups[k];
      if (!g) return;
      g.innerHTML = '<span class="fl" aria-hidden="true">0</span><span class="fl" aria-hidden="true">0</span>';
      g._c = g.children; g._v = '';
    });
    function put(k, str, anim) {
      var g = groups[k];
      if (!g || g._v === str) return;
      for (var i = 0; i < 2; i++) {
        var ch = str.charAt(i) || '0';
        if (g._v === '' || g._v.charAt(i) !== ch) {
          g._c[i].textContent = ch;
          if (anim && !reduce && g._c[i].animate) g._c[i].animate([{ transform: 'rotateX(-80deg)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)' });
        }
      }
      g._v = str;
    }
    var timer = null;
    function tick() {
      if (document.hidden) return;
      var p = phase();
      if (p !== 'before') {
        if (wrap) wrap.hidden = true;
        if (st) { st.hidden = false; st.textContent = p === 'open' ? 'Now Open' : 'See you next Navidad'; }
        if (timer) { clearInterval(timer); timer = null; }
        return;
      }
      var s = Math.max(0, Math.floor((Date.parse(NB.openingDate) - Date.now()) / 1000));
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      put('d', pad2(d), true); put('h', pad2(h), true); put('m', pad2(m), true); put('s', pad2(s), true);
    }
    tick();
    timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
  }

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

  /* ---------- hours: the departures board ---------- */
  function initHours() {
    var list = $('[data-hours]');
    if (!list || !NB.hours || !NB.hours.length) return;
    list.innerHTML = '';
    var rows = [];
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('div'); a.className = 'frow';
      var b = document.createElement('div'); b.className = 'frow';
      li.appendChild(a); li.appendChild(b);
      list.appendChild(li);
      flapRow(a, h.day); flapRow(b, h.time);
      rows.push(li);
    });
    function runLi(li) { $$('.frow', li).forEach(flapRun); }
    if (reduce || !('IntersectionObserver' in window)) { rows.forEach(runLi); }
    else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { runLi(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.4 });
      rows.forEach(function (li, i) { io.observe(li); });
      setTimeout(function () { rows.forEach(runLi); }, 12000);
    }
    var cl = $('[data-closed]');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  }

  /* ---------- reserve + inquire + maps ---------- */
  function showSoon(btn, msg) {
    var card = btn.closest('.ticket');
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
    var q = NB.mapsQuery, maps = $('[data-maps]');
    if (maps && q) {
      maps.hidden = false;
      var ap = $('[data-apple]', maps), go = $('[data-google]', maps);
      if (ap) ap.href = 'https://maps.apple.com/?q=' + encodeURIComponent(q);
      if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.hidden = false; ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); }
  }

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

  function run() {
    initSkyline();
    initSplash();
    initStatus();
    initNav();
    initFacts();
    initHours();
    initReserve();
    initReveal();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
