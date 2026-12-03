/* Noche Buena | Flip book. Shared by the entrance and home pages. */
(function () {
  'use strict';
  window.__nbok = 1;
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------------- countdown ---------------- */
  function initCountdown() {
    var wrap = $('[data-cd-wrap]');
    if (!wrap) { return; }
    var msg = $('[data-cd-msg]');
    var label = $('[data-cd-label]');
    var dateEl = $('[data-cd-date]');
    var open = new Date(NB.openingDate);
    var close = new Date(NB.closingDate);
    var nums = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    if (dateEl && !isNaN(open.getTime())) {
      try {
        dateEl.textContent = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
        }).format(open) + ' ET';
      } catch (e) { dateEl.textContent = ''; }
    }
    function tick() {
      var now = Date.now();
      if (isNaN(open.getTime()) || now < open.getTime()) {
        var diff = isNaN(open.getTime()) ? 0 : Math.max(0, Math.floor((open.getTime() - now) / 1000));
        var d = Math.floor(diff / 86400), h = Math.floor(diff % 86400 / 3600), m = Math.floor(diff % 3600 / 60), s = diff % 60;
        if (nums.d) { nums.d.textContent = pad(d); }
        if (nums.h) { nums.h.textContent = pad(h); }
        if (nums.m) { nums.m.textContent = pad(m); }
        if (nums.s) { nums.s.textContent = pad(s); }
        return;
      }
      wrap.hidden = true;
      if (label) { label.hidden = true; }
      if (dateEl) { dateEl.hidden = true; }
      if (msg) {
        msg.hidden = false;
        msg.textContent = (!isNaN(close.getTime()) && now >= close.getTime()) ? 'See you next Navidad' : 'Now Open';
      }
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------------- menu, reveal, reserve, facts ---------------- */
  function initMenu() {
    var btn = $('[data-menu-btn]'), panel = $('[data-menu]');
    if (!btn || !panel) { return; }
    function set(o) { panel.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
    btn.addEventListener('click', function () { set(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });
  }

  function initReveal() {
    var els = $$('.rv');
    if (!els.length) { return; }
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
        a.removeAttribute('target');
      } else {
        a.addEventListener('click', function (e) {
          var card = a.closest('[data-card]');
          var soon = card ? $('[data-soon]', card) : null;
          if (soon) { e.preventDefault(); soon.hidden = !soon.hidden; }
        });
      }
    });
    var em = NB.email;
    $$('[data-inquire]').forEach(function (a) {
      a.setAttribute('href', em ? 'mailto:' + em + '?subject=' + encodeURIComponent('Noche Buena: large party inquiry') : '#reserve');
    });
    var pk = $('[data-package]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) {
      pk.innerHTML = '';
      NB.packageIncludes.forEach(function (t) {
        var li = document.createElement('li');
        li.textContent = t;
        pk.appendChild(li);
      });
    }
  }

  function setText(sel, txt) { var el = $(sel); if (el && txt) { el.textContent = txt; } }
  function initFacts() {
    var box = $('[data-hours]');
    if (box && NB.hours && NB.hours.length) {
      box.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(t); box.appendChild(li);
      });
    }
    setText('[data-closed]', NB.closedLine);
    setText('[data-venue]', NB.venue);
    setText('[data-address]', NB.address);
    setText('[data-area]', NB.area);
    var q = NB.mapsQuery;
    if (q) {
      var a = $('[data-map="apple"]'), g = $('[data-map="google"]');
      if (a) { a.href = 'https://maps.apple.com/?q=' + encodeURIComponent(q); a.hidden = false; }
      if (g) { g.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q); g.hidden = false; }
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }
  }

  /* ---------------- the flip book: twelve frames of one night ---------------- */
  var FRAMES = [
    { t: '5 PM', c: 'Doors open' },
    { t: '6 PM', c: 'First cocktails' },
    { t: '7 PM', c: 'The lights come on' },
    { t: '8 PM', c: 'The band tunes up' },
    { t: '9 PM', c: 'Salsa starts' },
    { t: '10 PM', c: 'The floor fills' },
    { t: '11 PM', c: 'Snow outside' },
    { t: '12 AM', c: 'Midnight toast' },
    { t: '1 AM', c: 'Downstairs opens' },
    { t: '1:30 AM', c: 'Last dance' },
    { t: '2 AM', c: 'Last call' },
    { t: 'Noche', c: 'Feliz Navidad' }
  ];
  var STARS = [[30, 80], [70, 120], [110, 70], [150, 105], [190, 82], [240, 112], [280, 74], [320, 100], [360, 70], [380, 122], [55, 135], [130, 128], [215, 70], [300, 128], [345, 135], [20, 108]];
  var BULB = ['#e3a83a', '#f7ead2', '#e63a52'];

  function quad(p0, p1, p2, u) {
    var a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
    return [a * p0[0] + b * p1[0] + c * p2[0], a * p0[1] + b * p1[1] + c * p2[1]];
  }

  function scene(i) {
    var t = i / 11, s = '';
    s += '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">';
    s += '<defs><linearGradient id="g' + i + '" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="#e3a83a" stop-opacity="0"/><stop offset="1" stop-color="#e3a83a" stop-opacity="' + (0.55 * (1 - t)).toFixed(2) + '"/></linearGradient></defs>';
    s += '<rect width="400" height="300" fill="#2a0810"/><rect width="400" height="300" fill="url(#g' + i + ')"/>';
    /* stars */
    var ns = Math.min(STARS.length, Math.round(STARS.length * t * 1.25));
    for (var k = 0; k < ns; k++) {
      s += '<circle cx="' + STARS[k][0] + '" cy="' + STARS[k][1] + '" r="' + (k % 3 === 0 ? 2.2 : 1.4) + '" fill="#f7ead2" opacity="' + (k % 2 ? 0.9 : 0.6) + '"/>';
    }
    /* moon crosses the sky */
    var mx = 50 + t * 300, my = 118 - Math.sin(Math.PI * t) * 40;
    s += '<circle cx="' + mx.toFixed(1) + '" cy="' + my.toFixed(1) + '" r="20" fill="#f7ead2" opacity=".14"/><circle cx="' + mx.toFixed(1) + '" cy="' + my.toFixed(1) + '" r="12" fill="#f7ead2"/>';
    /* building */
    s += '<rect x="0" y="150" width="400" height="150" fill="#1a080c"/><rect x="0" y="146" width="400" height="6" fill="#7d0c1c"/>';
    var lit = Math.min(6, Math.ceil(6 * t * 1.3) + 1);
    for (var w = 0; w < 6; w++) {
      var on = w < lit;
      s += '<rect x="' + (28 + w * 60) + '" y="164" width="36" height="46" rx="2" fill="' + (on ? '#f3cf7a' : '#34101a') + '" opacity="' + (on ? 0.95 : 1) + '"/>';
      if (on) { s += '<rect x="' + (45 + w * 60) + '" y="164" width="2" height="46" fill="#7a4a10" opacity=".6"/>'; }
    }
    s += '<rect x="0" y="252" width="400" height="48" fill="#0d0407"/>';
    /* garland */
    var P = [[[-10, 16], [100, 58], [200, 22]], [[200, 22], [300, 58], [410, 16]]];
    s += '<path d="M-10 16 Q100 58 200 22 Q300 58 410 16" fill="none" stroke="#a96f17" stroke-width="2"/>';
    var bi = 0;
    for (var sg = 0; sg < 2; sg++) {
      for (var u = 0.1; u < 1; u += 0.2) {
        var pt = quad(P[sg][0], P[sg][1], P[sg][2], u);
        var bright = ((bi + i) % 3 === 0);
        var col = BULB[bi % 3];
        if (bright) { s += '<circle cx="' + pt[0].toFixed(1) + '" cy="' + (pt[1] + 6).toFixed(1) + '" r="10" fill="' + col + '" opacity=".25"/>'; }
        s += '<circle cx="' + pt[0].toFixed(1) + '" cy="' + (pt[1] + 6).toFixed(1) + '" r="5" fill="' + col + '" opacity="' + (bright ? 1 : 0.35) + '"/>';
        bi++;
      }
    }
    /* snow */
    if (i >= 3) {
      var nf = (i - 2) * 3;
      for (var f = 0; f < nf; f++) {
        s += '<circle cx="' + ((f * 53 + i * 17) % 400) + '" cy="' + (70 + (f * 37 + i * 29) % 190) + '" r="' + (f % 3 === 0 ? 2.4 : 1.6) + '" fill="#fff" opacity=".85"/>';
      }
    }
    /* the dancing pair */
    var cx = 200 + Math.sin(i * 1.3) * 60, tilt = (i % 2 ? 6 : -6);
    s += '<g transform="rotate(' + tilt + ' ' + cx.toFixed(1) + ' 262)">';
    s += '<circle cx="' + (cx - 15).toFixed(1) + '" cy="206" r="8" fill="#f7ead2"/>';
    s += '<path d="M' + (cx - 15).toFixed(1) + ' 215 L' + (cx - 34).toFixed(1) + ' 262 L' + (cx + 4).toFixed(1) + ' 262 Z" fill="#b3122b"/>';
    s += '<circle cx="' + (cx + 15).toFixed(1) + '" cy="203" r="8" fill="#f7ead2"/>';
    s += '<path d="M' + (cx + 15).toFixed(1) + ' 212 L' + (cx - 4).toFixed(1) + ' 262 L' + (cx + 34).toFixed(1) + ' 262 Z" fill="#e3a83a"/>';
    s += '<path d="M' + (cx - 12).toFixed(1) + ' 228 L' + (cx + 12).toFixed(1) + ' ' + (226 + (i % 3) * 5) + '" stroke="#f7ead2" stroke-width="3" stroke-linecap="round"/>';
    s += '</g>';
    if (i === 11) {
      s += '<text x="200" y="118" text-anchor="middle" font-family="Bodoni Moda,Georgia,serif" font-style="italic" font-weight="800" font-size="38" fill="#f3cf7a" stroke="#2a0810" stroke-width="4" paint-order="stroke">Feliz Navidad</text>';
    }
    s += '</svg>';
    return s;
  }

  function initBooks() {
    var books = $$('[data-book]');
    books.forEach(function (book) {
      var stage = $('[data-stage]', book);
      if (!stage) { return; }
      var N = FRAMES.length, pages = [], idx = 0;
      var timeEl = $('[data-time]', book), capEl = $('[data-cap]', book);
      var scrub = $('[data-scrub]', book), riffleBtn = $('[data-riffle]', book);
      var prev = $('[data-prev]', book), next = $('[data-next]', book);
      var lastUser = 0, onScreen = true;

      for (var i = 0; i < N; i++) {
        var p = document.createElement('div');
        p.className = 'pg';
        p.innerHTML = scene(i);
        stage.appendChild(p);
        pages.push(p);
      }

      function touched() { lastUser = Date.now(); stage.classList.remove('hint'); }

      function layout() {
        pages.forEach(function (p, j) {
          var gone = j < idx;
          p.classList.toggle('gone', gone);
          p.style.zIndex = gone ? (j + 1) : (N - j + 1);
        });
        if (timeEl) { timeEl.textContent = FRAMES[idx].t; }
        if (capEl) { capEl.textContent = FRAMES[idx].c; }
        if (scrub) { scrub.value = idx; }
      }

      function go(n, dur) {
        n = ((n % N) + N) % N;
        stage.style.setProperty('--t', (dur || 0.62) + 's');
        idx = n;
        layout();
      }
      layout();

      /* drag, tap */
      var down = false, x0 = 0, y0 = 0, t0 = 0, moved = false, tgt = -1, prog = 0, pid = null;
      function release(commit) {
        if (!down) { return; }
        down = false;
        stage.classList.remove('drag');
        var pg = tgt >= 0 ? pages[tgt] : null;
        if (pg) { pg.style.transition = ''; pg.style.transform = ''; pg.style.filter = ''; }
        if (pg && commit && prog > 0.28) {
          go(tgt === idx ? idx + 1 : idx - 1, 0.45);
        }
        tgt = -1; prog = 0;
      }
      stage.addEventListener('pointerdown', function (e) {
        if (e.button && e.button !== 0) { return; }
        down = true; moved = false; x0 = e.clientX; y0 = e.clientY; t0 = Date.now(); tgt = -1; prog = 0; pid = e.pointerId;
        touched();
        try { stage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      });
      stage.addEventListener('pointermove', function (e) {
        if (!down || e.pointerId !== pid) { return; }
        var dx = e.clientX - x0, dy = e.clientY - y0;
        if (!moved && Math.abs(dx) < 6) { return; }
        if (!moved && Math.abs(dy) > Math.abs(dx)) { release(false); return; }
        moved = true;
        stage.classList.add('drag');
        var w = stage.getBoundingClientRect().width || 300;
        var want = dx < 0 ? idx : idx - 1;
        if (want < 0 || want > N - 1 || (dx < 0 && idx >= N - 1)) { want = -1; }
        if (want !== tgt && tgt >= 0) {
          var old = pages[tgt]; old.style.transition = ''; old.style.transform = ''; old.style.filter = '';
        }
        tgt = want;
        if (tgt < 0) { return; }
        prog = Math.min(1, Math.abs(dx) / (w * 0.9));
        var ang = (dx < 0) ? -100 * prog : -100 * (1 - prog);
        var pg = pages[tgt];
        pg.style.transition = 'none';
        pg.style.transform = 'rotateY(' + ang.toFixed(1) + 'deg)';
        pg.style.filter = 'brightness(' + (1 - 0.45 * Math.abs(ang) / 100).toFixed(2) + ')';
        pg.style.zIndex = N + 5;
      });
      stage.addEventListener('pointerup', function (e) {
        if (!down) { return; }
        if (!moved && Date.now() - t0 < 450) {
          down = false;
          go(idx + 1, 0.6);
          return;
        }
        release(true);
        layout();
      });
      stage.addEventListener('pointercancel', function () { release(false); layout(); });
      stage.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { touched(); go(idx + 1); e.preventDefault(); }
        if (e.key === 'ArrowLeft') { touched(); go(idx - 1); e.preventDefault(); }
      });

      if (next) { next.addEventListener('click', function () { touched(); go(idx + 1, 0.55); }); }
      if (prev) { prev.addEventListener('click', function () { touched(); go(idx - 1, 0.55); }); }
      if (scrub) {
        scrub.addEventListener('input', function () { touched(); go(parseInt(scrub.value, 10) || 0, 0.3); });
      }

      /* hold to riffle */
      if (riffleBtn) {
        var rt = 0;
        function stopRiffle() {
          if (rt) { clearInterval(rt); rt = 0; }
          riffleBtn.classList.remove('on');
        }
        riffleBtn.addEventListener('pointerdown', function (e) {
          touched();
          riffleBtn.classList.add('on');
          try { riffleBtn.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
          go(idx + 1, 0.14);
          stopRiffle2();
          rt = setInterval(function () { touched(); go(idx + 1, 0.14); }, 95);
          riffleBtn.classList.add('on');
        });
        function stopRiffle2() { if (rt) { clearInterval(rt); rt = 0; } }
        riffleBtn.addEventListener('pointerup', stopRiffle);
        riffleBtn.addEventListener('pointercancel', stopRiffle);
        riffleBtn.addEventListener('lostpointercapture', stopRiffle);
        riffleBtn.addEventListener('click', function (e) {
          if (e.detail === 0) { touched(); go(idx + 3, 0.2); }
        });
        document.addEventListener('visibilitychange', function () { if (document.hidden) { stopRiffle(); } });
      }

      /* the book turns by itself while it is on screen and nobody is touching it */
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; }, { threshold: 0.25 }).observe(stage);
      }
      if (!reduce) {
        setInterval(function () {
          if (document.hidden || !onScreen || down) { return; }
          if (Date.now() - lastUser < 4500) { return; }
          if (idx >= N - 1) { go(0, 0.3); } else { go(idx + 1, 0.65); }
        }, 1900);
      }
    });
  }

  initMenu();
  initReserve();
  initFacts();
  initCountdown();
  initReveal();
  initBooks();
})();
