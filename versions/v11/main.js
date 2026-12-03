/* Noche Buena v11 "Domino" */
(function () {
  'use strict';
  window.__nb = true;
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- pips as SVG halves ---------- */
  var POS = {
    1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]],
    4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
    6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]]
  };
  function pipsHalf(n) {
    var s = '<svg viewBox="0 0 22 22" aria-hidden="true" focusable="false">';
    (POS[n] || []).forEach(function (p) {
      s += '<circle cx="' + (5.5 + p[0] * 5.5) + '" cy="' + (5.5 + p[1] * 5.5) + '" r="2.1" fill="#1b1f1c"/>';
    });
    return s + '</svg>';
  }
  $$('.ft-pp[data-pip]').forEach(function (el) { el.innerHTML = pipsHalf(+el.getAttribute('data-pip')); });

  /* ---------- the toppling chain ---------- */
  var HALVES = [[6, 6], [5, 3], [4, 2], [1, 6], [3, 3], [5, 1], [2, 6], [4, 4], [0, 3], [6, 5], [2, 2]];
  var chains = $$('[data-chain]');
  chains.forEach(function (c) {
    var n = +c.getAttribute('data-n') || 11, h = '', i, a;
    for (i = 0; i < n; i++) {
      a = HALVES[i % HALVES.length];
      h += '<span class="ct" style="--i:' + i + '">' + pipsHalf(a[0]) + pipsHalf(a[1]) + '</span>';
    }
    c.innerHTML = h;
  });

  function ripple() {
    var fl = $$('#flags .ft');
    fl.forEach(function (f, i) {
      f.style.animationDelay = (i * 55) + 'ms';
      f.classList.remove('bump');
      void f.offsetWidth;
      f.classList.add('bump');
    });
    setTimeout(function () { fl.forEach(function (f) { f.classList.remove('bump'); f.style.animationDelay = ''; }); }, 1200);
  }

  function topple(c) {
    if (c._busy) return;
    var n = c.children.length;
    var fallMs = (n - 1) * 70 + 520;
    if (reduce) { c.classList.toggle('down'); return; }
    c._busy = true;
    function fall() {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          c.classList.remove('rising');
          c.classList.add('down');
          setTimeout(function () { if ($('#flags')) ripple(); }, fallMs - 120);
          setTimeout(function () { c._busy = false; }, fallMs + 80);
        });
      });
    }
    if (c.classList.contains('down')) {
      c.classList.add('rising');
      c.classList.remove('down');
      setTimeout(fall, 400);
    } else { fall(); }
  }
  chains.forEach(function (c) {
    c.addEventListener('click', function () { topple(c); });
    if (!reduce) setTimeout(function () { topple(c); }, 650);
  });

  /* ---------- dot-matrix digits made of pips ---------- */
  var BM = {
    '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111',
    '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001001001001',
    '8': '111101111101111', '9': '111101111001111'
  };
  $$('.dg').forEach(function (dg) {
    var i, h = '';
    for (i = 0; i < 15; i++) h += '<span></span>';
    dg.innerHTML = h;
  });
  function setDigit(dg, ch) {
    if (dg._v === ch) return;
    var m = BM[ch] || BM['0'], s = dg.children, i;
    for (i = 0; i < 15; i++) s[i].className = m.charAt(i) === '1' ? 'on' : '';
    if (dg._init && !reduce) { dg.classList.remove('tick'); void dg.offsetWidth; dg.classList.add('tick'); }
    dg._v = ch; dg._init = 1;
  }
  function setTile(t, val) {
    var s = (val < 10 ? '0' : '') + val, h = $$('.dg', t);
    if (h.length === 2) { setDigit(h[0], s.charAt(0)); setDigit(h[1], s.charAt(1)); }
  }

  /* ---------- time helpers ---------- */
  function fmt(d, o) {
    try { o.timeZone = 'America/New_York'; return new Intl.DateTimeFormat('en-US', o).format(d); }
    catch (e) { return ''; }
  }
  function phase() {
    var o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate), n = Date.now();
    if (isNaN(o)) return { s: 'soon' };
    if (n < o) return { s: 'before', diff: o - n, open: new Date(o) };
    if (!isNaN(c) && n >= c) return { s: 'after' };
    return { s: 'open' };
  }
  function openText(d) { return fmt(d, { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric' }); }

  /* ---------- splash countdown ---------- */
  var cd = $('#cd');
  if (cd) {
    var msg = $('#cd-msg'), lab = $('#cd-label'), dt = $('#cd-date'), sr = $('#cd-sr');
    var units = { d: $('[data-unit="d"]'), h: $('[data-unit="h"]'), m: $('[data-unit="m"]'), s: $('[data-unit="s"]') };
    var timer = null;
    var tickCd = function () {
      var p = phase();
      if (p.s === 'before') {
        var t = Math.floor(p.diff / 1000), d = Math.min(99, Math.floor(t / 86400)), h = Math.floor(t % 86400 / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
        cd.hidden = false; if (msg) msg.hidden = true;
        if (lab) { lab.hidden = false; lab.textContent = 'Opening Night'; }
        if (dt) { dt.hidden = false; dt.textContent = openText(p.open); }
        if (units.d) setTile(units.d, d); if (units.h) setTile(units.h, h);
        if (units.m) setTile(units.m, m); if (units.s) setTile(units.s, s);
        if (sr && s === 0) sr.textContent = d + ' days, ' + h + ' hours, ' + m + ' minutes until opening night';
      } else {
        cd.hidden = true;
        if (lab) lab.hidden = true; if (dt) dt.hidden = true;
        if (msg) {
          msg.hidden = false;
          var w = $('.cd-w', msg);
          if (w) w.textContent = p.s === 'open' ? 'Now Open' : p.s === 'after' ? 'See you next Navidad' : 'Opening soon';
        }
        if (timer) { clearInterval(timer); timer = null; }
      }
    };
    var start = function () { tickCd(); if (!timer && phase().s === 'before') timer = setInterval(tickCd, 1000); };
    start();
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (timer) { clearInterval(timer); timer = null; } } else { start(); }
    });
  }

  /* ---------- home: opening status chip ---------- */
  var st = $('#status-t');
  if (st) {
    var p0 = phase();
    st.textContent = p0.s === 'before' ? 'Opening night: ' + openText(p0.open)
      : p0.s === 'open' ? 'Now Open' : p0.s === 'after' ? 'See you next Navidad' : 'Opening soon';
  }

  /* ---------- menu ---------- */
  var burger = $('.burger'), menu = $('#menu');
  function setMenu(o) {
    if (!burger || !menu) return;
    menu.classList.toggle('open', o); burger.classList.toggle('open', o);
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !menu.contains(e.target) && !burger.contains(e.target)) setMenu(false);
    });
  }

  /* ---------- reveals ---------- */
  $$('[data-stagger]').forEach(function (g) {
    $$('.rv', g).forEach(function (el, i) { el.style.setProperty('--d', (i * 90) + 'ms'); });
  });
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- flag tiles ---------- */
  var cap = $('#flagcap');
  var capDefault = cap ? cap.textContent : '';
  $$('#flags .ft').forEach(function (li) {
    var b = $('.ft-btn', li);
    if (!b) return;
    b.addEventListener('click', function () {
      var on = !li.classList.contains('flipped');
      $$('#flags .ft.flipped').forEach(function (o) {
        o.classList.remove('flipped'); var ob = $('.ft-btn', o); if (ob) ob.setAttribute('aria-pressed', 'false');
      });
      if (on) li.classList.add('flipped');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (cap) cap.textContent = on ? (li.getAttribute('data-name') || '') : capDefault;
    });
  });

  /* ---------- reserve tiles: flip ---------- */
  function setInert(el, v) { if (!el) return; if (v) el.setAttribute('inert', ''); else el.removeAttribute('inert'); el.setAttribute('aria-hidden', v ? 'true' : 'false'); }
  $$('.rtile').forEach(function (t) {
    var front = $('.rt-front', t), back = $('.rt-back', t), un = $('.rt-unflip', t);
    if (!front || !back) return;
    function set(f) {
      t.classList.toggle('flipped', f);
      setInert(front, f); setInert(back, !f);
      front.setAttribute('aria-expanded', f ? 'true' : 'false');
    }
    set(false);
    front.addEventListener('click', function () { set(true); });
    front.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(true); } });
    if (un) un.addEventListener('click', function () { set(false); setTimeout(function () { front.focus({ preventScroll: true }); }, 60); });
  });

  /* ---------- buttons that follow the BRIEF rules ---------- */
  function showState(host, text) {
    var s = host && $('.state', host);
    if (!s) return;
    s.textContent = text; s.hidden = false;
  }
  $$('[data-act]').forEach(function (b) {
    b.addEventListener('click', function () {
      var act = b.getAttribute('data-act'), host = b.closest('[data-host]');
      if (act === 'reserve') {
        if (NB.reserveUrl) { window.open(NB.reserveUrl, '_blank', 'noopener'); return; }
        showState(host, 'Reservations open soon.');
      } else {
        if (NB.email) { window.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'); return; }
        showState(host, 'Inquiries open soon. Check back here.');
        if (!b.closest('#reserve')) { var r = $('#reserve'); if (r) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
      }
    });
  });
  $$('[data-reserve-link]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (NB.reserveUrl) { e.preventDefault(); window.open(NB.reserveUrl, '_blank', 'noopener'); }
    });
  });

  /* ---------- hours scoreboard ---------- */
  var rows = $('#hours-rows');
  if (rows && NB.hours && NB.hours.length) {
    var today = fmt(new Date(), { weekday: 'long' });
    var wob = [[0, 1], [1, -1], [0, 0], [-1, 1], [1, 0]];
    var html = '';
    NB.hours.forEach(function (h, i) {
      var n = i + 1, path = '', k;
      for (k = 0; k < n && k < 5; k++) {
        var x = 10 + k * 14 + wob[k][0];
        path += 'M' + x + ' 4 L' + (x + wob[k][1]) + ' 26 ';
      }
      var isToday = today && h.day === today;
      html += '<div class="hr' + (isToday ? ' today' : '') + '"><span class="d">' + h.day + (isToday ? '<small>Tonight</small>' : '') +
        '</span><svg class="tally" viewBox="0 0 70 30" aria-hidden="true"><path d="' + path + '"/></svg><span class="tm">' + h.time + '</span></div>';
    });
    if (NB.closedLine) html += '<div class="hr closed">' + NB.closedLine + '</div>';
    rows.innerHTML = html;
  }

  /* ---------- location ---------- */
  $$('[data-venue]').forEach(function (e) { if (NB.venue) e.textContent = NB.venue; });
  $$('[data-area]').forEach(function (e) { if (NB.area) e.textContent = NB.area; });
  $$('[data-address]').forEach(function (e) { if (NB.address) e.textContent = NB.address; });
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var am = $('#map-apple'), gm = $('#map-google');
    if (am) { am.href = 'https://maps.apple.com/?q=' + q; am.hidden = false; }
    if (gm) { gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gm.hidden = false; }
  }
  var ig = $('#ig');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }
})();
