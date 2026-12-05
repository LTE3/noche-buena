/* Noche Buena y13: night city, gold and red fireworks. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------- fireworks (canvas, gold and red, skipped for reduced motion) ---------- */
  var fx = (function () {
    var cv = $('[data-fx]');
    if (reduce || !cv || !cv.getContext) return null;
    var ctx = cv.getContext('2d');
    if (!ctx) return null;
    var PAL = [
      ['#f6d98b', '#e8b547', '#fff3d6'],
      ['#ff4b57', '#d1202f', '#f6d98b'],
      ['#f6d98b', '#ff5a4d', '#e8b547'],
      ['#fff3d6', '#e8b547', '#c98a2e'],
      ['#ff4b57', '#ff7a6b', '#fff3d6']
    ];
    var W = 0, H = 0, dpr = 1, parts = [], rockets = [], flashes = [], raf = 0, last = 0, palIx = 0, lastTap = 0;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    window.addEventListener('resize', size);

    function cityTop() {
      var c = $('.city');
      var h = c ? c.getBoundingClientRect().height : 120;
      return H - h * 0.7;
    }

    function burst(x, y) {
      if (parts.length > 380) return;
      var pal = PAL[palIx++ % PAL.length];
      var small = W < 600;
      var n = small ? 42 : 66;
      var top = small ? 240 : 340;
      for (var i = 0; i < n; i++) {
        var a = (i / n) * Math.PI * 2 + rnd(-0.08, 0.08);
        var v = top * (0.5 + 0.5 * Math.random());
        parts.push({
          x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          life: rnd(1.1, 1.8), age: 0, c: pal[i % 3], w: rnd(1.2, 2.1)
        });
      }
      flashes.push({ x: x, y: y, age: 0, life: 0.35 });
      kick();
    }

    function launch() {
      if (document.hidden || rockets.length > 2) return;
      var x = rnd(W * 0.15, W * 0.85);
      var ty = rnd(Math.max(100, H * 0.14), H * 0.45);
      rockets.push({ x: x, y0: cityTop(), ty: ty, age: 0, dur: rnd(0.65, 0.9), px: x, py: cityTop() });
      kick();
    }

    function tapAt(x, y) {
      var now = Date.now();
      if (now - lastTap < 140) return;
      lastTap = now;
      burst(x, y);
    }

    function frame(t) {
      var dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      var i, p;

      for (i = flashes.length - 1; i >= 0; i--) {
        var f = flashes[i];
        f.age += dt;
        if (f.age >= f.life) { flashes.splice(i, 1); continue; }
        var fa = 1 - f.age / f.life;
        var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 90);
        g.addColorStop(0, 'rgba(255,226,160,' + (0.35 * fa).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(255,226,160,0)');
        ctx.fillStyle = g;
        ctx.fillRect(f.x - 90, f.y - 90, 180, 180);
      }

      for (i = rockets.length - 1; i >= 0; i--) {
        var r = rockets[i];
        r.age += dt;
        var u = Math.min(1, r.age / r.dur);
        var e = 1 - Math.pow(1 - u, 3);
        var y = r.y0 - (r.y0 - r.ty) * e;
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = '#fff3d6';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(r.x, y + 26 * (1 - u * 0.6)); ctx.lineTo(r.x, y); ctx.stroke();
        ctx.fillStyle = '#fff3d6';
        ctx.beginPath(); ctx.arc(r.x, y, 2, 0, 6.2832); ctx.fill();
        if (u >= 1) { rockets.splice(i, 1); burst(r.x, y); }
      }

      var k = Math.exp(-2.2 * dt);
      for (i = parts.length - 1; i >= 0; i--) {
        p = parts[i];
        p.age += dt;
        if (p.age >= p.life) { parts.splice(i, 1); continue; }
        p.vx *= k; p.vy = p.vy * k + 70 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        var left = 1 - p.age / p.life;
        ctx.globalAlpha = Math.pow(left, 1.3);
        ctx.strokeStyle = p.c;
        ctx.lineWidth = p.w;
        ctx.beginPath(); ctx.moveTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045); ctx.lineTo(p.x, p.y); ctx.stroke();
        ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.w * 0.7, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      if (parts.length || rockets.length || flashes.length) {
        raf = requestAnimationFrame(frame);
      } else {
        raf = 0;
        ctx.clearRect(0, 0, W, H);
      }
    }
    function kick() {
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }

    return { launch: launch, tapAt: tapAt, W: function () { return W; } };
  })();

  /* tap anywhere that is not a control: a burst at the finger */
  if (fx) {
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var t = e.target;
      if (t && t.closest && t.closest('a,button,input,textarea,select,label,.menu')) return;
      fx.tapAt(e.clientX, e.clientY);
    }, { passive: true });
  }

  /* ---------- countdown / status ---------- */
  var opens = Date.parse(NB.openingDate || '');
  var closes = Date.parse(NB.closingDate || '');
  var pre = $('[data-pre]');
  var status = $('[data-status]');
  var dateEl = $('[data-open-date]');
  var cd = {};
  $$('[data-cd]').forEach(function (el) { cd[el.getAttribute('data-cd')] = el; });

  if (dateEl && !isNaN(opens)) {
    try {
      dateEl.textContent = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens));
    } catch (e) { dateEl.hidden = true; }
  }

  var lastMin = -1;
  function tick() {
    var now = Date.now();
    var state = 'before';
    if (!isNaN(opens) && now >= opens) state = 'open';
    if (!isNaN(closes) && now >= closes) state = 'closed';
    if (state === 'before') {
      var t = Math.max(0, Math.floor((opens - now) / 1000));
      var parts = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
      Object.keys(cd).forEach(function (k) { if (cd[k]) cd[k].textContent = pad(parts[k]); });
      if (pre) pre.hidden = false;
      if (status) status.hidden = true;
      /* each new minute sends a rocket up (entrance page only, where the clock is shown) */
      if (fx && cd.m) {
        if (lastMin !== -1 && parts.m !== lastMin) fx.launch();
        lastMin = parts.m;
      }
    } else {
      var text = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (pre) pre.hidden = true;
      if (status) { status.hidden = false; status.textContent = text; }
    }
  }
  if (pre || status) {
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* pause ambient loops when the tab is hidden */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* opening volley, then a slow ambient rocket on the entrance */
  if (fx) {
    setTimeout(function () { fx.launch(); }, 700);
    setTimeout(function () { fx.launch(); }, 1300);
    if (!$('#hero')) {
      setInterval(function () { if (!document.hidden) fx.launch(); }, 7000);
    }
  }

  /* ---------- home page only from here ---------- */
  if (!$('#hero')) return;

  /* a rocket for every stretch of scrolling */
  if (fx) {
    var lastY = window.pageYOffset || 0, acc = 0, lastShot = 0;
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset || 0;
      acc += Math.abs(y - lastY);
      lastY = y;
      var now = Date.now();
      if (acc > 520 && now - lastShot > 700) {
        acc = 0; lastShot = now;
        fx.launch();
      }
    }, { passive: true });
  }

  /* menu */
  var burger = $('.burger');
  var panel = $('#menu');
  function setMenu(open) {
    if (!burger || !panel) return;
    panel.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(!panel.classList.contains('is-open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setMenu(false); });
  }

  /* scroll reveals (once) */
  var targets = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('in'); });
  }

  /* hours from config */
  var list = $('[data-hours]');
  if (list && NB.hours && NB.hours.length) {
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var i = document.createElement('i'); i.className = 'lead-dots';
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(i); li.appendChild(t);
      list.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed) { if (NB.closedLine) closed.textContent = NB.closedLine; else closed.hidden = true; }

  /* location from config */
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go = $('[data-google]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + q; go.hidden = false; }
  }
  if (NB.instagram) {
    var ig = $('[data-ig]'), igw = $('[data-ig-wrap]');
    if (ig && igw) { ig.href = 'https://instagram.com/' + NB.instagram; igw.hidden = false; }
  }

  /* reserve links go to NB.reserveUrl in the same tab; otherwise cards show an inline note */
  var url = NB.reserveUrl || '';
  var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
  $$('[data-reserve]').forEach(function (a) { if (url) a.setAttribute('href', url); });
  $$('[data-inquire]').forEach(function (a) { if (mail) a.setAttribute('href', mail); });
  $$('[data-reserve],[data-inquire]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var dest = a.hasAttribute('data-reserve') ? url : mail;
      if (dest) return;
      var card = a.closest('[data-card]');
      if (!card) return;
      e.preventDefault();
      var m = $('[data-msg]', card);
      if (m) m.hidden = false;
    });
  });
})();
