/* Noche Buena x145: gold rain on red umbrellas */
(function () {
  'use strict';
  if (window.__nbFail) clearTimeout(window.__nbFail);
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------- reserve + inquire links ---------- */
  function showSoon(el) {
    var st = el.closest ? el.closest('.stall') : null;
    var note = st ? $('.stall__soon', st) : null;
    if (note) note.hidden = false;
    return !!note;
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else {
      a.addEventListener('click', function (e) { if (showSoon(a)) e.preventDefault(); });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email);
    } else {
      a.addEventListener('click', function (e) { if (showSoon(a)) e.preventDefault(); });
    }
  });

  /* ---------- countdown ---------- */
  (function () {
    var roots = $$('[data-countdown]');
    var shorts = $$('[data-cd-short]');
    if (!roots.length && !shorts.length) return;
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    var fmt = null, fmtShort = null;
    try {
      fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
      fmtShort = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric' });
    } catch (e) { fmt = null; }
    function tick() {
      var now = Date.now();
      var state = isNaN(open.getTime()) || now < open.getTime() ? 'before' : (now < close.getTime() ? 'open' : 'after');
      var diff = Math.max(0, Math.floor((open.getTime() - now) / 1000));
      if (isNaN(diff)) diff = 0;
      var d = Math.floor(diff / 86400), h = Math.floor(diff % 86400 / 3600), m = Math.floor(diff % 3600 / 60), s = diff % 60;
      roots.forEach(function (r) {
        var cells = $('[data-cd-cells]', r), st = $('[data-cd-status]', r), dt = $('[data-cd-date]', r), lb = $('[data-cd-label]', r);
        if (state === 'before') {
          if (cells) cells.hidden = false;
          if (st) st.hidden = true;
          if (lb) lb.hidden = false;
          if (dt) { dt.hidden = false; dt.textContent = fmt && !isNaN(open.getTime()) ? fmt.format(open) + ' ET' : 'Date coming soon'; }
          var e;
          if ((e = $('[data-d]', r))) e.textContent = pad(d);
          if ((e = $('[data-h]', r))) e.textContent = pad(h);
          if ((e = $('[data-m]', r))) e.textContent = pad(m);
          if ((e = $('[data-s]', r))) e.textContent = pad(s);
        } else {
          if (cells) cells.hidden = true;
          if (lb) lb.hidden = true;
          if (dt) dt.hidden = true;
          if (st) { st.hidden = false; st.textContent = state === 'open' ? 'Now Open' : 'See you next Navidad'; }
        }
      });
      shorts.forEach(function (p) {
        if (state === 'before') {
          p.textContent = 'Opening night ' + (fmtShort && !isNaN(open.getTime()) ? fmtShort.format(open) + ' • ' : '') + d + 'd ' + pad(h) + 'h ' + pad(m) + 'm';
        } else {
          p.textContent = state === 'open' ? 'Now Open' : 'See you next Navidad';
        }
      });
    }
    tick();
    setInterval(tick, 1000);
  })();

  /* ---------- menu ---------- */
  (function () {
    var burger = $('.burger'), panel = $('#panel');
    if (!burger || !panel) return;
    function set(o) {
      panel.hidden = !o;
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    }
    burger.addEventListener('click', function () { set(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  })();

  /* ---------- scroll reveals ---------- */
  (function () {
    var els = $$('.rv');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    els.forEach(function (e) { io.observe(e); });
  })();

  /* ---------- hours from config ---------- */
  (function () {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      var re = /(\d{1,2})(?::\d\d)?\s*(AM|PM)\s*[–\-]\s*(\d{1,2})(?::\d\d)?\s*(AM|PM)/i;
      function to24(h, ap) { h = parseInt(h, 10) % 12; return /pm/i.test(ap) ? h + 12 : h; }
      var spans = NB.hours.map(function (x) {
        var m = re.exec(x.time || '');
        if (!m) return 0;
        var len = (to24(m[3], m[4]) - to24(m[1], m[2]) + 24) % 24;
        return len || 24;
      });
      var max = Math.max.apply(null, spans.concat([1]));
      list.innerHTML = '';
      NB.hours.forEach(function (x, i) {
        var li = document.createElement('li');
        var d = document.createElement('span'); d.className = 'd'; d.textContent = x.day;
        var t = document.createElement('span'); t.className = 't'; t.textContent = x.time;
        li.appendChild(d); li.appendChild(t);
        if (spans[i]) {
          var bar = document.createElement('i'); bar.className = 'bar';
          var b = document.createElement('b'); b.style.setProperty('--r', (spans[i] / max).toFixed(3));
          bar.appendChild(b); li.appendChild(bar);
        }
        list.appendChild(li);
      });
    }
    var cl = $('[data-closed]');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  })();

  /* ---------- location from config ---------- */
  (function () {
    var v = $('[data-venue]'), a = $('[data-address]'), ar = $('[data-area]');
    if (v && NB.venue) v.textContent = NB.venue;
    if (a && NB.address) a.textContent = NB.address;
    if (ar && NB.area) ar.textContent = NB.area;
    var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : '';
    var ap = $('[data-maps="apple"]'), gg = $('[data-maps="google"]');
    if (q && ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (q && gg) { gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gg.hidden = false; }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.textContent = '@' + NB.instagram; ig.hidden = false; }
  })();

  /* ---------- rain engine ---------- */
  var Rain = (function () {
    var cv = $('canvas[data-rain]');
    if (!cv || !cv.getContext) return null;
    var ctx = cv.getContext('2d');
    if (!ctx) return null;
    var W = 0, H = 0, dpr = 1, base = [], extra = [], parts = [], shields = [], run = false, last = 0, wantBase = 100;
    var WIND = 0.14;
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function mk(isExtra, anywhere) {
      var v = rnd(420, 820), r = Math.random();
      return { x: rnd(-60, W + 60), y: anywhere ? rnd(-20, H) : rnd(-160, -10), v: v, l: v * rnd(0.03, 0.042), t: r < 0.14 ? 2 : (r < 0.56 ? 1 : 0), ex: !!isExtra };
    }
    function collect() { shields = $$('[data-shield]'); }
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      wantBase = Math.min(170, Math.round(W * H / (W < 700 ? 2900 : 8500)));
      while (base.length < wantBase) base.push(mk(false, true));
      if (base.length > wantBase) base.length = wantBase;
      if (reduce) drawStatic();
    }
    var rects = [];
    function measure() {
      rects.length = 0;
      for (var i = 0; i < shields.length; i++) {
        var el = shields[i], b = el.getBoundingClientRect();
        if (b.width < 3 || b.height < 3 || b.bottom < 0 || b.top > H) continue;
        var kind = el.getAttribute('data-shield');
        rects.push({ l: b.left, r: b.right, t: b.top, b: b.bottom, m: kind === 'dry' ? 2 : (kind === 'flat' ? 1 : 0) });
      }
    }
    function splash(x, y, s) {
      var rx = (s.r - s.l) / 2, cx = s.l + rx;
      var nx = s.m === 0 ? (x - cx) / rx : (Math.random() - 0.5) * 2;
      var dir = nx < 0 ? -1 : 1;
      for (var i = 0; i < 3 && parts.length < 220; i++) {
        parts.push({ x: x, y: y, vx: dir * rnd(30, 120) + nx * 110, vy: -rnd(90, 260), life: 1 });
      }
    }
    function step(list, dt) {
      for (var i = list.length - 1; i >= 0; i--) {
        var d = list[i];
        d.y += d.v * dt; d.x += d.v * WIND * dt;
        var dead = d.y > H + 30;
        if (!dead) {
          for (var k = 0; k < rects.length; k++) {
            var s = rects[k];
            if (d.x < s.l || d.x > s.r || d.y < s.t || d.y > s.b) continue;
            if (s.m === 2) { dead = true; break; }
            if (s.m === 1) { splash(d.x, d.y, s); dead = true; break; }
            var rx = (s.r - s.l) / 2, nx = (d.x - s.l - rx) / rx, ny = (d.y - s.b) / (s.b - s.t);
            if (nx * nx + ny * ny < 1) { splash(d.x, d.y, s); dead = true; break; }
          }
        }
        if (dead) {
          if (d.ex) { list.splice(i, 1); }
          else { d.y = rnd(-160, -10); d.x = rnd(-60, W + 60); }
        }
      }
    }
    var tones = [
      { c: '#f8dc92', a: 0.5, w: 1.3 },
      { c: '#e0a93b', a: 0.5, w: 1.2 },
      { c: '#fff3c4', a: 0.85, w: 2 }
    ];
    function drawList(lists) {
      for (var t = 0; t < 3; t++) {
        ctx.strokeStyle = tones[t].c; ctx.globalAlpha = tones[t].a; ctx.lineWidth = tones[t].w;
        ctx.beginPath();
        for (var j = 0; j < lists.length; j++) {
          var L = lists[j];
          for (var i = 0; i < L.length; i++) {
            var d = L[i];
            if (d.t !== t) continue;
            ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * WIND, d.y - d.l);
          }
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    function drawStatic() {
      ctx.clearRect(0, 0, W, H);
      drawList([base]);
    }
    function frame(t) {
      if (!run) return;
      var dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      measure();
      step(base, dt); step(extra, dt);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 2.2;
        if (p.life <= 0 || p.y > H + 10) parts.splice(i, 1);
      }
      ctx.clearRect(0, 0, W, H);
      drawList([base, extra]);
      ctx.fillStyle = '#fff3c4';
      for (var j = 0; j < parts.length; j++) {
        var q = parts[j];
        ctx.globalAlpha = Math.max(0, q.life) * 0.9;
        ctx.fillRect(q.x - 1, q.y - 1, 2.2, 2.2);
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    function start() {
      if (run || reduce) return;
      run = true; last = performance.now();
      requestAnimationFrame(frame);
    }
    size(); collect();
    window.addEventListener('resize', function () { size(); collect(); });
    setTimeout(collect, 600);
    document.addEventListener('visibilitychange', function () { if (document.hidden) run = false; else start(); });
    start();
    return {
      burst: function (n) {
        if (reduce) return;
        for (var i = 0; i < n && extra.length < 120; i++) extra.push(mk(true, false));
      }
    };
  })();
  window.NBRain = Rain || { burst: function () {} };

  /* ---------- umbrellas (home) ---------- */
  (function () {
    var hint = $('[data-hint]');
    $$('[data-umb]').forEach(function (u) {
      var name = u.getAttribute('data-name') || 'This';
      u.addEventListener('click', function () {
        var shut = u.classList.toggle('is-shut');
        u.setAttribute('aria-pressed', shut ? 'false' : 'true');
        u.setAttribute('aria-label', name + (shut ? ' umbrella, closed. Tap to open' : ' umbrella, open. Tap to close'));
        if (hint) hint.textContent = shut ? name + ': cerrado. The gold falls straight through.' : name + ': abierto. Dry as a bone.';
        window.NBRain.burst(shut ? 26 : 10);
      });
    });
  })();

  /* ---------- splash: the big umbrella follows you ---------- */
  (function () {
    var big = $('[data-big]');
    if (!big) return;
    big.addEventListener('click', function () {
      big.classList.remove('wob'); void big.offsetWidth; big.classList.add('wob');
      window.NBRain.burst(60);
    });
    if (reduce) return;
    var tx = 0, cx = 0, raf = 0;
    function frame() {
      cx += (tx - cx) * 0.12;
      big.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,0,0) rotate(' + (cx * 0.16).toFixed(2) + 'deg)';
      if (Math.abs(tx - cx) > 0.05) raf = requestAnimationFrame(frame); else raf = 0;
    }
    function move(x) {
      var w = window.innerWidth, lim = Math.min(30, w * 0.07);
      tx = Math.max(-1, Math.min(1, (x - w / 2) / (w / 2))) * lim;
      if (!raf) raf = requestAnimationFrame(frame);
    }
    window.addEventListener('pointermove', function (e) { move(e.clientX); }, { passive: true });
    window.addEventListener('pointerdown', function (e) { move(e.clientX); }, { passive: true });
  })();
})();
