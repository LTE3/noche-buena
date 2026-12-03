/* Noche Buena v48: matchbook. Strike a match, the page lights up. */
(function () {
  'use strict';
  clearTimeout(window.__nbFS);
  var NB = window.NB || {};
  var D = document, R = D.documentElement, B = D.body;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FLAME = '<svg viewBox="0 0 40 64" aria-hidden="true"><use href="#fl"/></svg>';

  function $(s, c) { return (c || D).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- dates, countdown, status ---------- */
  var openAt = NB.openingDate ? new Date(NB.openingDate).getTime() : NaN;
  var closeAt = NB.closingDate ? new Date(NB.closingDate).getTime() : NaN;
  function phase(now) {
    if (!isNaN(openAt) && now < openAt) return 'before';
    if (!isNaN(closeAt) && now >= closeAt) return 'after';
    return 'open';
  }
  function openDateText() {
    if (isNaN(openAt)) return '';
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric' }).format(new Date(openAt));
    } catch (e) { return ''; }
  }
  function setText(sel, t) { $$(sel).forEach(function (e) { e.textContent = t; }); }

  var cdTimer = null;
  function tick() {
    var now = Date.now(), ph = phase(now);
    var grid = $('[data-cd-grid]'), msg = $('[data-cd-msg]'), dt = $('[data-open-date]');
    if (grid) {
      if (ph === 'before') {
        var s = Math.max(0, Math.floor((openAt - now) / 1000));
        setText('[data-cd-d]', pad(Math.floor(s / 86400)));
        setText('[data-cd-h]', pad(Math.floor(s % 86400 / 3600)));
        setText('[data-cd-m]', pad(Math.floor(s % 3600 / 60)));
        setText('[data-cd-s]', pad(s % 60));
        grid.hidden = false;
        if (msg) msg.hidden = true;
        if (dt) { var t = openDateText(); dt.textContent = t ? t + ' • New York time' : ''; dt.hidden = !t; }
      } else {
        grid.hidden = true;
        if (dt) dt.hidden = true;
        if (msg) { msg.hidden = false; msg.textContent = ph === 'open' ? 'Now Open' : 'See you next Navidad'; }
        setText('[data-cd-label]', '');
      }
    }
    var st = $('[data-status]');
    if (st) {
      var d = openDateText();
      st.textContent = ph === 'open' ? 'Now Open' : ph === 'after' ? 'See you next Navidad' : (d ? 'Opens ' + d : 'Opening night soon');
    }
  }
  function startClock() {
    tick();
    if (cdTimer || !($('[data-cd-grid]'))) return;
    cdTimer = setInterval(tick, 1000);
  }
  function stopClock() { clearInterval(cdTimer); cdTimer = null; }

  /* ---------- sparks and strike gesture ---------- */
  function sparks(host, x, y, n) {
    if (reduce || !host) return;
    for (var i = 0; i < n; i++) {
      var s = D.createElement('i');
      s.className = 'sp';
      var a = -Math.PI * (0.08 + Math.random() * 0.84), dist = 30 + Math.random() * 70;
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.setProperty('--dx', (Math.cos(a) * dist).toFixed(1) + 'px');
      s.style.setProperty('--dy', (Math.sin(a) * dist + 14).toFixed(1) + 'px');
      host.appendChild(s);
      (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 800); })(s);
    }
  }

  // Pointer drag across a strip (or tap / keyboard click) calls onStrike({x,y}) relative to host.
  function attachStrike(el, tip, host, onStrike) {
    if (!el) return;
    var down = false, sx = 0, fired = false;
    function rel(e) {
      var r = host.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    function setTip(e) {
      if (!tip) return;
      var r = el.getBoundingClientRect();
      var x = Math.max(24, Math.min(r.width - 14, e.clientX - r.left));
      tip.style.transform = 'translate3d(' + (x - 64) + 'px,0,0)';
      tip.classList.add('on');
    }
    function hideTip() { if (tip) tip.classList.remove('on'); }
    el.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      down = true; fired = false; sx = e.clientX;
      setTip(e);
      try { el.setPointerCapture(e.pointerId); } catch (x) {}
    });
    el.addEventListener('pointermove', function (e) {
      if (!down) return;
      setTip(e);
      if (!fired && Math.abs(e.clientX - sx) > 56) { fired = true; onStrike(rel(e)); }
    });
    function up() { down = false; hideTip(); }
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('click', function (e) {
      e.preventDefault();
      if (fired) { fired = false; return; }
      var r = el.getBoundingClientRect(), h = host.getBoundingClientRect();
      onStrike({ x: r.left - h.left + r.width / 2, y: r.top - h.top + r.height / 2 });
    });
  }

  /* ---------- ENTRANCE ---------- */
  var book = $('[data-book]');
  if (book) {
    var striker = $('[data-striker]'), flame = $('[data-flame]'), wash = $('[data-wash]');
    var struck = false;
    var href = striker ? striker.getAttribute('href') : 'home/';
    startClock();
    attachStrike(striker, $('[data-tip]'), book, function (pt) {
      if (struck) return;
      struck = true;
      var w = book.getBoundingClientRect().width || 1;
      var fx = Math.max(24, Math.min(w - 24, pt.x));
      if (flame) flame.style.left = fx + 'px';
      if (wash) wash.style.setProperty('--fx', (fx / w * 100).toFixed(1) + '%');
      book.classList.add('lit');
      B.classList.add('lit-page');
      sparks(book, fx, pt.y, 14);
      setTimeout(function () { window.location.href = href; }, reduce ? 0 : 1000);
    });
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) { struck = false; book.classList.remove('lit'); B.classList.remove('lit-page'); }
    });
  }

  /* ---------- HOME ---------- */
  if (B.classList.contains('page-home')) {
    // dusk lifts: the room is lit
    var lightRoom = function () { R.classList.add('lit'); };
    if (reduce) lightRoom(); else requestAnimationFrame(function () { requestAnimationFrame(lightRoom); });

    startClock();

    // nav
    var bar = $('[data-bar]'), burger = $('[data-burger]');
    function closeNav() { if (bar) { bar.classList.remove('open'); } if (burger) burger.setAttribute('aria-expanded', 'false'); }
    if (bar && burger) {
      burger.addEventListener('click', function () {
        var o = bar.classList.toggle('open');
        burger.setAttribute('aria-expanded', o ? 'true' : 'false');
      });
      $$('.links a', bar).forEach(function (a) { a.addEventListener('click', closeNav); });
      D.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });
      D.addEventListener('click', function (e) { if (!bar.contains(e.target)) closeNav(); });
    }

    // reserve links
    $$('[data-reserve-link]').forEach(function (a) { a.setAttribute('href', NB.reserveUrl ? NB.reserveUrl : '#reserve'); });
    $$('[data-reserve-btn]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var card = a.closest('[data-card]'), n = card && $('[data-note]', card);
        if (n) n.hidden = false;
      });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Private event inquiry')); return; }
      var inReserve = !!a.closest('#reserve');
      a.addEventListener('click', function (e) {
        if (inReserve) {
          e.preventDefault();
          var card = a.closest('[data-card]'), n = card && $('[data-note]', card);
          if (n) n.hidden = false;
        } else {
          var c2 = a.closest('[data-card]'), n2 = c2 && $('[data-note]', c2);
          if (n2) n2.hidden = false;
        }
      });
    });

    // package list from config
    var pl = $('[data-package-list]');
    if (pl && NB.packageIncludes && NB.packageIncludes.length) {
      pl.innerHTML = NB.packageIncludes.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    }

    // hours coasters
    var hw = $('[data-hours]');
    if (hw && NB.hours && NB.hours.length) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
      var live = phase(Date.now()) === 'open';
      hw.innerHTML = NB.hours.map(function (h) {
        var now = live && h.day === today;
        return '<div class="coaster"><svg class="co-star" aria-hidden="true"><use href="#star"/></svg><span class="co-d">' + esc(h.day) + '</span><span class="co-t">' + esc(h.time) + '</span>' + (now ? '<span class="tonight">Tonight</span>' : '') + '</div>';
      }).join('');
    }
    if (NB.closedLine) setText('[data-closed]', NB.closedLine);

    // location
    if (NB.venue) setText('[data-venue]', NB.venue);
    if (NB.address) setText('[data-address]', NB.address);
    if (NB.area) setText('[data-area]', NB.area);
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      maps.innerHTML = '<a class="btn btn--ghost" href="https://maps.apple.com/?q=' + q + '" rel="noopener">Apple Maps</a><a class="btn" href="https://www.google.com/maps/search/?api=1&query=' + q + '" rel="noopener">Google Maps</a>';
      maps.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      ig.setAttribute('href', 'https://instagram.com/' + encodeURIComponent(NB.instagram));
      ig.textContent = '@' + NB.instagram;
      ig.hidden = false;
    }

    // matches
    var matches = $$('.match'), inside = $('[data-inside]'), readout = $('[data-readout]');
    var matchTimers = [];
    function lightAll(base, step) {
      matches.forEach(function (m, i) {
        matchTimers.push(setTimeout(function () { m.classList.add('lit'); }, base + i * step));
      });
    }
    function relightAll() {
      matchTimers.forEach(clearTimeout); matchTimers = [];
      matches.forEach(function (m) { m.classList.remove('lit'); });
      lightAll(150, 110);
    }
    function flash() {
      var b = $('[data-burst]');
      if (!b || reduce) return;
      b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
    }
    if (reduce) { matches.forEach(function (m) { m.classList.add('lit'); }); }
    else if (inside && 'IntersectionObserver' in window) {
      var mo = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { lightAll(420, 130); mo.disconnect(); } });
      }, { threshold: 0.3 });
      mo.observe(inside);
    } else { lightAll(300, 120); }

    matches.forEach(function (m) {
      m.addEventListener('click', function () {
        if (readout) readout.innerHTML = '<b>' + esc(m.getAttribute('data-name')) + '</b>, lit.';
        m.classList.remove('lit');
        setTimeout(function () { m.classList.add('lit'); }, 90);
        if (inside) {
          var r = m.getBoundingClientRect(), h = inside.getBoundingClientRect();
          sparks(inside, r.left - h.left + r.width / 2, r.top - h.top + 34, 8);
        }
      });
    });
    attachStrike($('[data-hstrike]'), $('[data-htip]'), inside || B, function (pt) {
      relightAll(); flash();
      sparks(inside, pt.x, pt.y, 14);
    });

    // mini-match lightlines
    $$('[data-lightline]').forEach(function (ll) {
      var n = parseInt(ll.getAttribute('data-n'), 10) || 9, minis = [];
      for (var i = 0; i < n; i++) {
        var m = D.createElement('i');
        m.className = 'mm';
        m.style.setProperty('--fd', (1 + (i % 5) * 0.12).toFixed(2) + 's');
        m.innerHTML = '<span class="mf">' + FLAME + '</span>';
        ll.appendChild(m); minis.push(m);
      }
      function go() { minis.forEach(function (m, i) { setTimeout(function () { m.classList.add('lit'); }, i * 90); }); }
      if (reduce || !('IntersectionObserver' in window)) { minis.forEach(function (m) { m.classList.add('lit'); }); return; }
      var o = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { go(); o.disconnect(); } });
      }, { threshold: 0.6 });
      o.observe(ll);
    });

    // reveals
    var rv = $$('.rv');
    if (reduce || !('IntersectionObserver' in window)) rv.forEach(function (e) { e.classList.add('in'); });
    else {
      var ro = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      rv.forEach(function (e) { ro.observe(e); });
    }
  }

  /* ---------- pause loops when the tab is hidden ---------- */
  D.addEventListener('visibilitychange', function () {
    if (D.hidden) { B.classList.add('paused'); stopClock(); }
    else { B.classList.remove('paused'); startClock(); }
  });
})();
