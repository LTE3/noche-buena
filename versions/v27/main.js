/* Noche Buena v27 Discoteca: shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOK = true;

  var NB = window.NB || {};
  var doc = document;
  var root = doc.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { /* keep the rest of the page alive */ } }

  doc.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', doc.hidden);
  });

  /* ---------- drifting mirror-ball light spots ---------- */
  function spots() {
    var host = $('[data-spots]');
    if (!host) return;
    var pal = ['#8b3dff', '#ff2fa0', '#2e86ff', '#dfe3ee'];
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    for (var i = 0; i < 18; i++) {
      var d = doc.createElement('i');
      d.className = 'dot';
      var s = 14 + rnd() * 44;
      d.style.cssText = 'width:' + s.toFixed(0) + 'px;height:' + s.toFixed(0) + 'px;left:' + (rnd() * 96).toFixed(1) + '%;top:' + (rnd() * 96).toFixed(1) + '%;' +
        '--c:' + pal[i % 4] + ';--o:' + (0.14 + rnd() * 0.26).toFixed(2) + ';' +
        '--x:' + Math.round((rnd() - 0.5) * 80) + 'vw;--y:' + Math.round((rnd() - 0.5) * 60) + 'vh;' +
        'animation-duration:' + (30 + rnd() * 50).toFixed(1) + 's;animation-delay:-' + (rnd() * 60).toFixed(1) + 's';
      host.appendChild(d);
    }
  }

  /* ---------- the mirror ball, drawn facet by facet on canvas ---------- */
  var HUES = [268, 322, 214, 230];
  var SAT = [92, 94, 94, 14];

  function makeBall(btn) {
    var canvas = $('canvas', btn);
    var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
    if (!ctx) return;
    var BANDS = 11, SEGS = 22, BASE = 0.28;
    var facets = [];
    var i, j;
    for (i = 0; i < BANDS; i++) {
      for (j = 0; j < SEGS; j++) {
        var h = Math.abs(Math.sin((i * 12.9898 + j * 78.233) * 43758.5453)) % 1;
        facets.push({
          la0: -Math.PI / 2 + Math.PI * i / BANDS, la1: -Math.PI / 2 + Math.PI * (i + 1) / BANDS,
          lo0: 2 * Math.PI * j / SEGS, lo1: 2 * Math.PI * (j + 1) / SEGS,
          h: h, p: Math.floor(h * 4) % 4, v: 0.5 + ((h * 97) % 1)
        });
      }
    }
    var size = 0, rot = 0, omega = BASE, last = 0, raf = 0, running = false, onScreen = true;
    var LX = -0.5, LY = 0.55, LZ = 0.67;

    function resize() {
      var w = canvas.clientWidth || 180;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = w;
      canvas.width = canvas.height = Math.round(w * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(t) {
      ctx.clearRect(0, 0, size, size);
      var R = size / 2 - 2, cx = size / 2, cy = size / 2;
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = 'rgba(4,2,12,.6)';
      var stars = [];
      for (var k = 0; k < facets.length; k++) {
        var f = facets[k];
        var lo0 = f.lo0 + rot, lo1 = f.lo1 + rot;
        var mla = (f.la0 + f.la1) / 2, mlo = (lo0 + lo1) / 2;
        var cz = Math.cos(mla) * Math.cos(mlo);
        if (cz <= 0.01) continue;
        var nx = Math.cos(mla) * Math.sin(mlo), ny = Math.sin(mla);
        var diff = Math.max(0, nx * LX + ny * LY + cz * LZ);
        var sp = reduce ? 0 : Math.pow(Math.max(0, Math.sin(t * 0.0021 * f.v + f.h * 40)), 28);
        var light = 10 + 50 * Math.pow(diff, 1.1) + 40 * sp;
        light *= 0.55 + 0.45 * cz;
        if (SAT[f.p] < 20) light += 6;
        ctx.fillStyle = 'hsl(' + HUES[f.p] + ' ' + SAT[f.p] + '% ' + Math.min(96, light).toFixed(1) + '%)';
        ctx.beginPath();
        ctx.moveTo(cx + R * Math.cos(f.la0) * Math.sin(lo0), cy - R * Math.sin(f.la0));
        ctx.lineTo(cx + R * Math.cos(f.la0) * Math.sin(lo1), cy - R * Math.sin(f.la0));
        ctx.lineTo(cx + R * Math.cos(f.la1) * Math.sin(lo1), cy - R * Math.sin(f.la1));
        ctx.lineTo(cx + R * Math.cos(f.la1) * Math.sin(lo0), cy - R * Math.sin(f.la1));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        if (sp > 0.55 && cz > 0.25) stars.push([cx + R * Math.cos(mla) * Math.sin(mlo), cy - R * Math.sin(mla), sp]);
      }
      /* roundness: darken the limb, add a soft specular */
      ctx.globalCompositeOperation = 'source-atop';
      var g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.05, cx, cy, R);
      g.addColorStop(0, 'rgba(255,255,255,.28)');
      g.addColorStop(0.35, 'rgba(255,255,255,0)');
      g.addColorStop(0.8, 'rgba(0,0,0,.2)');
      g.addColorStop(1, 'rgba(0,0,0,.6)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = 1.2;
      for (var q = 0; q < stars.length; q++) {
        var st = stars[q], L = 3 + 9 * st[2];
        ctx.strokeStyle = 'rgba(255,255,255,' + Math.min(1, st[2]).toFixed(2) + ')';
        ctx.beginPath();
        ctx.moveTo(st[0] - L, st[1]); ctx.lineTo(st[0] + L, st[1]);
        ctx.moveTo(st[0], st[1] - L); ctx.lineTo(st[0], st[1] + L);
        ctx.stroke();
      }
    }

    function frame(ts) {
      raf = 0;
      if (!running) return;
      var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
      last = ts;
      omega = BASE + (omega - BASE) * Math.exp(-dt / 1.6);
      rot += omega * dt;
      draw(ts);
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (reduce || running || doc.hidden || !onScreen) return;
      running = true; last = 0;
      raf = requestAnimationFrame(frame);
    }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }

    resize();
    draw(0);
    if (window.ResizeObserver) {
      new ResizeObserver(function () { resize(); draw(performance.now()); }).observe(canvas);
    } else {
      window.addEventListener('resize', function () { resize(); draw(0); });
    }
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) stop(); else start(); });
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) {
        onScreen = es[0].isIntersecting;
        if (onScreen) start(); else stop();
      }).observe(btn);
    }
    start();

    btn.addEventListener('click', function () {
      if (reduce) { rot += 0.5; draw(0); } else { omega = Math.min(omega + 5, 10); start(); }
      btn.classList.remove('tap');
      void btn.offsetWidth;
      btn.classList.add('tap');
      var hint = $('[data-hint]');
      if (hint) hint.classList.add('gone');
      window.dispatchEvent(new CustomEvent('nb:spin'));
    });
  }

  /* ---------- countdown ---------- */
  function countdown() {
    var rootEl = $('[data-countdown]');
    var lines = $$('[data-opening-line]');
    var msg = $('[data-open-msg]');
    if (!rootEl && !lines.length && !msg) return;
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    if (isNaN(open.getTime())) return;
    var fd, ft;
    try {
      fd = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(open);
      ft = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(open);
    } catch (e) { fd = ''; ft = ''; }
    var cells = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { cells[k] = $('[data-cd="' + k + '"]'); });
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    function setLines(t) { lines.forEach(function (l) { l.textContent = t; }); }
    function tick() {
      var now = Date.now(), diff = open.getTime() - now;
      if (diff > 0) {
        if (rootEl) rootEl.hidden = false;
        if (msg) msg.hidden = true;
        var s = Math.floor(diff / 1000);
        var vals = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
        for (var k in cells) { if (cells[k]) cells[k].textContent = pad(vals[k]); }
        setLines('Opening night • ' + fd + ' • ' + ft);
      } else {
        if (rootEl) rootEl.hidden = true;
        var text = now < close.getTime() ? 'Now Open' : 'See you next Navidad';
        if (msg) { msg.hidden = false; msg.textContent = text; }
        setLines(text);
      }
    }
    tick();
    setInterval(function () { if (!doc.hidden) tick(); }, 1000);
  }

  /* ---------- the dance floor ---------- */
  function floor() {
    var fl = $('[data-floor]');
    if (!fl) return;
    var tiles = $$('.tile', fl);
    if (tiles.length < 25) return;
    var flagsCfg = NB.flags || [];
    var flagEls = $$('.flag', fl);
    flagEls.forEach(function (el, i) {
      var c = flagsCfg[i], img = $('img', el);
      if (c && img) {
        img.alt = c.name;
        el.setAttribute('data-flag', c.name);
        el.setAttribute('aria-label', c.name);
      }
    });
    var pal = ['#ff2fa0', '#9a4dff', '#2e86ff', '#e6e9f5'];
    var counts = $$('[data-count]').map(function (c) { return $$('span', c); });
    var isFlag = tiles.map(function (t) { return t.classList.contains('flag'); });
    var seq = [0, 1, 2, 3, 4, 3, 2, 1], ring = [2, 1, 0, 1, 2, 1, 0, 1];
    var step = 0, cycle = 0, timer = 0, burst = false, inView = true, burstTimer = 0;

    function pattern(p, r, c, s) {
      switch (p) {
        case 0: return r === seq[s];
        case 1: return r + c === s;
        case 2: return (r + c) % 2 === s % 2;
        case 3: return Math.max(Math.abs(r - 2), Math.abs(c - 2)) === ring[s];
        default: return c === seq[s];
      }
    }
    function apply() {
      var rest = step === 3 || step === 7;
      for (var i = 0; i < tiles.length; i++) {
        var r = Math.floor(i / 5), c = i % 5;
        var on = rest ? !isFlag[i] : pattern(cycle % 5, r, c, step);
        if (on) tiles[i].style.setProperty('--c', pal[(r + c + cycle + step) % 4]);
        tiles[i].classList.toggle('on', on);
      }
      counts.forEach(function (spans) {
        spans.forEach(function (sp, n) { sp.classList.toggle('now', n === step); });
      });
      step = (step + 1) % 8;
      if (step === 0) cycle++;
    }
    function beat() {
      if (!burst) apply();
      timer = setTimeout(beat, 560);
    }
    function go() {
      if (reduce || timer || doc.hidden || !inView) return;
      beat();
    }
    function halt() { clearTimeout(timer); timer = 0; }

    if (reduce) { cycle = 2; step = 0; apply(); return; }
    go();
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) halt(); else go(); });
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) {
        inView = es[0].isIntersecting;
        if (inView) go(); else halt();
      }).observe(fl);
    }

    var cap = $('[data-cap]');
    flagEls.forEach(function (el) {
      el.addEventListener('click', function () {
        if (cap) cap.textContent = el.getAttribute('data-flag') || '';
        el.style.setProperty('--c', pal[Math.floor(Math.random() * 3)]);
        el.classList.add('hold');
        setTimeout(function () { el.classList.remove('hold'); }, 900);
      });
    });
    window.addEventListener('nb:spin', function () {
      burst = true;
      tiles.forEach(function (t, i) {
        t.style.setProperty('--c', pal[(Math.floor(i / 5) + i % 5) % 4]);
        t.classList.add('on');
      });
      clearTimeout(burstTimer);
      burstTimer = setTimeout(function () { burst = false; }, 1100);
    });
  }

  /* ---------- nav ---------- */
  function nav() {
    var header = $('[data-nav]');
    var burger = $('[data-burger]');
    var menu = $('[data-menu]');
    if (!header || !burger || !menu) return;
    function setOpen(o) {
      header.classList.toggle('open', o);
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
      burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function (e) { e.stopPropagation(); setOpen(!header.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    doc.addEventListener('click', function (e) { if (!header.contains(e.target)) setOpen(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setOpen(false); });
  }

  /* ---------- reveals ---------- */
  function reveal() {
    var els = $$('.rv');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- reserve buttons ---------- */
  function reserve() {
    $$('[data-reserve]').forEach(function (btn) {
      var kind = btn.getAttribute('data-reserve');
      var holder = btn.closest('[data-holder]') || btn.parentNode;
      var status = $('[data-status]', holder);
      if (kind === 'large') {
        if (NB.email) {
          btn.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena private event inquiry');
          return;
        }
      } else if (NB.reserveUrl) {
        btn.href = NB.reserveUrl;
        btn.target = '_blank';
        btn.rel = 'noopener';
        return;
      }
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        if (status) {
          status.hidden = false;
          status.textContent = kind === 'large' ? 'Inquiries open soon. Check back here.' : 'Reservations open soon. Check back here.';
        }
      });
    });
  }

  /* ---------- hours, location, footer ---------- */
  function facts() {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { }
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = doc.createElement('li');
        li.className = 'sl-row' + (h.day === today ? ' today' : '');
        var d = doc.createElement('span'); d.className = 'sl-day'; d.textContent = h.day;
        var tag = doc.createElement('span'); tag.className = 'sl-tag'; tag.textContent = 'Tonight';
        var t = doc.createElement('span'); t.className = 'sl-time'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(tag); li.appendChild(t);
        list.appendChild(li);
      });
    }
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;

    var v = $('[data-loc-venue]'); if (v && NB.venue) v.textContent = 'Hosted at ' + NB.venue;
    var a = $('[data-loc-address]'); if (a && NB.address) a.textContent = NB.address;
    var ar = $('[data-loc-area]'); if (ar && NB.area) ar.textContent = NB.area;
    var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : '';
    var ap = $('[data-maps-apple]'), gg = $('[data-maps-google]');
    if (ap) { if (q) ap.href = 'https://maps.apple.com/?q=' + q; else ap.hidden = true; }
    if (gg) { if (q) gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q; else gg.hidden = true; }
    var ig = $('[data-ig]');
    if (ig) {
      if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; } else ig.hidden = true;
    }
  }

  safe(spots);
  safe(function () { $$('[data-ball]').forEach(makeBall); });
  safe(countdown);
  safe(floor);
  safe(nav);
  safe(reveal);
  safe(reserve);
  safe(facts);
})();
