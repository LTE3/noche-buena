/* Noche Buena x031: studded oranges. Shared by splash and home. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var doc = document;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var D = Math.PI / 180, TAU = Math.PI * 2;

  /* ---------- countdown ---------- */
  function initCountdown() {
    var box = $('[data-cd]');
    if (!box) return;
    var open = new Date(NB.openingDate).getTime();
    var close = new Date(NB.closingDate).getTime();
    var grid = $('[data-cd-grid]', box), label = $('[data-cd-label]', box), dateEl = $('[data-open-date]', box);
    var el = { d: $('[data-d]', box), h: $('[data-h]', box), m: $('[data-m]', box), s: $('[data-s]', box) };
    if (dateEl && !isNaN(open)) {
      try {
        dateEl.textContent = new Date(open).toLocaleString('en-US', {
          timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
        }) + ' ET';
      } catch (e) { dateEl.textContent = ''; }
    }
    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    function set(k, v) { if (el[k]) el[k].textContent = v; }
    function tick() {
      var now = Date.now();
      if (isNaN(open)) { return; }
      if (now < open) {
        var t = Math.floor((open - now) / 1000);
        set('d', pad(Math.floor(t / 86400)));
        set('h', pad(Math.floor(t % 86400 / 3600)));
        set('m', pad(Math.floor(t % 3600 / 60)));
        set('s', pad(t % 60));
        if (grid) grid.hidden = false;
        if (label) label.textContent = 'Opening night';
        if (dateEl) dateEl.hidden = false;
      } else if (now < close) {
        if (grid) grid.hidden = true;
        if (dateEl) dateEl.hidden = true;
        if (label) label.textContent = 'Now Open';
      } else {
        if (grid) grid.hidden = true;
        if (dateEl) dateEl.hidden = true;
        if (label) label.textContent = 'See you next Navidad';
      }
    }
    tick();
    setInterval(function () { if (!doc.hidden) tick(); }, 1000);
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) tick(); });
  }

  /* ---------- nav ---------- */
  function initNav() {
    var btn = $('[data-menu-btn]'), panel = $('[data-menu]');
    if (!btn || !panel) return;
    function setOpen(o) {
      panel.classList.toggle('open', o);
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      doc.body.classList.toggle('menu-open', o);
    }
    btn.addEventListener('click', function () { setOpen(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 860) setOpen(false); });
  }

  /* ---------- facts from config ---------- */
  function initFacts() {
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) {
        a.setAttribute('href', NB.reserveUrl);
      } else {
        a.addEventListener('click', function (e) {
          var card = a.closest('[data-card]');
          var note = card && $('[data-soon]', card);
          if (note) { e.preventDefault(); note.hidden = false; }
        });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: private event inquiry'));
      } else {
        a.addEventListener('click', function (e) {
          var card = a.closest('[data-card]');
          var note = card && $('[data-soon]', card);
          if (note) { e.preventDefault(); note.hidden = false; }
        });
      }
    });
    var hl = $('[data-hours]');
    if (hl && NB.hours && NB.hours.length) {
      var today = '';
      try { today = new Date().toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long' }); } catch (e) { today = ''; }
      hl.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = doc.createElement('li');
        var a = doc.createElement('span'), b = doc.createElement('i'), c = doc.createElement('span');
        a.className = 'd'; a.textContent = h.day;
        b.className = 'dots'; b.setAttribute('aria-hidden', 'true');
        c.className = 't'; c.textContent = h.time;
        li.appendChild(a); li.appendChild(b); li.appendChild(c);
        if (h.day === today) li.className = 'today';
        hl.appendChild(li);
      });
    }
    var cl = $('[data-closed]');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;
    var pk = $('[data-package-list]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) {
      pk.innerHTML = '';
      NB.packageIncludes.forEach(function (t) { var li = doc.createElement('li'); li.textContent = t; pk.appendChild(li); });
    }
    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
    var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'), go = $('[data-google]');
      if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + q);
      if (go) go.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
      maps.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      ig.setAttribute('href', 'https://instagram.com/' + NB.instagram);
      ig.hidden = false;
    }
  }

  /* ---------- reveals ---------- */
  function initReveals() {
    var els = $$('.rv');
    if (!els.length) return;
    els.forEach(function (el, i) { el.style.setProperty('--r', (i % 3) * 70 + 'ms'); });
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- the pomander: a sphere you stud with cloves ---------- */
  var P = {
    quarters: function () {
      var a = [], m, l;
      for (m = 0; m < 4; m++) for (l = -72; l <= 72; l += 18) a.push([l * D, m * 90 * D]);
      return a;
    },
    diamonds: function () {
      var a = [], r = 0, l, n, i, off;
      for (l = -60; l <= 60; l += 20, r++) {
        n = Math.max(4, Math.round(12 * Math.cos(l * D)));
        off = (r % 2) * (Math.PI / n);
        for (i = 0; i < n; i++) a.push([l * D, off + i * TAU / n]);
      }
      return a;
    },
    spiral: function () {
      var a = [], N = 84, i;
      for (i = 0; i < N; i++) a.push([Math.asin(1 - 2 * (i + 0.5) / N), i * 2.39996]);
      return a;
    },
    belts: function () {
      var a = [];
      [-48, -24, 0, 24, 48].forEach(function (l) {
        var n = Math.round(14 * Math.cos(l * D)), i;
        for (i = 0; i < n; i++) a.push([l * D, i * TAU / n]);
      });
      return a;
    }
  };

  function Pomander(cv, o) {
    var ctx = cv.getContext && cv.getContext('2d');
    if (!ctx) return null;
    var cloves = [], yaw = o.yaw == null ? 0.6 : o.yaw, vel = 0, drag = false;
    var W = 0, R = 0, cx = 0, cy = 0, dpr = 0, raf = 0, inView = true, last = 0;
    var TILT = 0.32, ct = Math.cos(TILT), st = Math.sin(TILT);
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var tex = [], i;
    for (i = 0; i < 240; i++) tex.push([Math.asin(2 * rnd() - 1), rnd() * TAU, rnd()]);

    function proj(lat, lon, r) {
      var lr = lon + yaw, cl = Math.cos(lat);
      var x = cl * Math.sin(lr), y = Math.sin(lat), z = cl * Math.cos(lr);
      var y2 = y * ct - z * st, z2 = y * st + z * ct;
      return { x: cx + R * r * x, y: cy - R * r * y2, z: z2 };
    }
    function changed() { if (o.onChange) o.onChange(cloves.length); }

    function drawClove(c) {
      var e = c.e, ease = 1 - Math.pow(1 - e, 3), d = 0.55 * (1 - ease);
      var base = proj(c.lat, c.lon, 1 + d), head = proj(c.lat, c.lon, 1.14 + d);
      ctx.globalAlpha = Math.min(1, e * 5);
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#4b2711';
      ctx.lineWidth = Math.max(1.2, R * 0.03 * (0.5 + c.z * 0.5));
      ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(head.x, head.y); ctx.stroke();
      var hr = R * 0.052 * (0.75 + 0.25 * c.z);
      ctx.save();
      ctx.translate(head.x, head.y);
      ctx.rotate(Math.atan2(head.y - cy, head.x - cx));
      ctx.scale(Math.max(0.45, c.z), 1);
      ctx.fillStyle = '#5a3216';
      for (var k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.arc(Math.cos(k * 1.5708) * hr * 0.78, Math.sin(k * 1.5708) * hr * 0.78, hr * 0.52, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = '#8a5a28';
      ctx.beginPath(); ctx.arc(0, 0, hr * 0.62, 0, TAU); ctx.fill();
      ctx.fillStyle = '#e0b060';
      ctx.beginPath(); ctx.arc(-hr * 0.15, -hr * 0.15, hr * 0.26, 0, TAU); ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    function draw(now) {
      if (!W) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, W);
      ctx.fillStyle = 'rgba(0,0,0,.30)';
      ctx.beginPath(); ctx.ellipse(cx, cy + R * 1.03, R * 0.8, R * 0.11, 0, 0, TAU); ctx.fill();
      var g = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.45, R * 0.08, cx, cy, R * 1.03);
      g.addColorStop(0, '#ffc766'); g.addColorStop(0.35, '#ee8a2c'); g.addColorStop(0.75, '#bf3d1b'); g.addColorStop(1, '#6e1410');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
      ctx.fillStyle = 'rgb(80,16,6)';
      var j, t, p, s;
      for (j = 0; j < tex.length; j++) {
        t = tex[j]; p = proj(t[0], t[1], 1);
        if (p.z > 0.08) {
          ctx.globalAlpha = 0.18 * p.z;
          s = (0.7 + t[2]) * R * 0.012 * (0.4 + p.z);
          ctx.fillRect(p.x, p.y, s * 1.4, s);
        }
      }
      ctx.globalAlpha = 1;
      var g2 = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R);
      g2.addColorStop(0, 'rgba(40,0,0,0)'); g2.addColorStop(1, 'rgba(40,0,0,.45)');
      ctx.fillStyle = g2; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      var g3 = ctx.createRadialGradient(cx - R * 0.42, cy - R * 0.5, 0, cx - R * 0.42, cy - R * 0.5, R * 0.38);
      g3.addColorStop(0, 'rgba(255,240,200,.5)'); g3.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.fillStyle = g3; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      ctx.restore();

      /* stem dimple and a tiny leaf at the top */
      var pole = proj(Math.PI / 2, 0, 1), u = R / 90;
      ctx.fillStyle = 'rgba(60,14,4,.55)';
      ctx.beginPath(); ctx.ellipse(pole.x, pole.y + u, 9 * u, 3.2 * u, 0, 0, TAU); ctx.fill();
      ctx.save();
      ctx.translate(pole.x, pole.y);
      ctx.rotate(-0.55);
      ctx.fillStyle = '#2f6b3a';
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(11 * u, -11 * u, 26 * u, -3 * u);
      ctx.quadraticCurveTo(12 * u, 6 * u, 0, 0); ctx.fill();
      ctx.restore();

      var list = [], c;
      for (j = 0; j < cloves.length; j++) {
        c = cloves[j];
        var age = (now - c.t0) / c.dur;
        if (age <= 0) continue;
        p = proj(c.lat, c.lon, 1);
        if (p.z <= 0.02) continue;
        c.z = p.z; c.e = Math.min(1, age);
        list.push(c);
      }
      list.sort(function (a, b) { return a.z - b.z; });
      for (j = 0; j < list.length; j++) drawClove(list[j]);
    }

    function size() {
      var w = Math.round(cv.getBoundingClientRect().width);
      if (!w) return;
      var nd = Math.min(2, window.devicePixelRatio || 1);
      if (w === W && nd === dpr) return;
      W = w; dpr = nd;
      cv.width = Math.round(w * dpr); cv.height = Math.round(w * dpr);
      R = w * 0.4; cx = w / 2; cy = w * 0.55;
      draw(performance.now());
    }

    function add(lat, lon, delay, instant) {
      if (cloves.length >= 260) return false;
      for (var k = 0; k < cloves.length; k++) {
        var c = cloves[k];
        var dot = Math.sin(lat) * Math.sin(c.lat) + Math.cos(lat) * Math.cos(c.lat) * Math.cos(lon - c.lon);
        if (dot > 0.985) return false;
      }
      cloves.push({ lat: lat, lon: lon, t0: instant ? -1e9 : performance.now() + (delay || 0), dur: instant ? 1 : 520, z: 0, e: 0 });
      changed();
      return true;
    }
    function clear() { cloves.length = 0; changed(); if (!raf) draw(performance.now()); }
    function stud(name, animate) {
      var gen = P[name]; if (!gen) return;
      cloves.length = 0;
      var pts = gen(), step = animate ? Math.min(30, 1500 / pts.length) : 0;
      for (var k = 0; k < pts.length; k++) add(pts[k][0], pts[k][1], k * step, !animate);
      changed();
      if (!raf) draw(performance.now());
    }

    function tapAt(e) {
      var r = cv.getBoundingClientRect();
      var x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * W / r.height;
      var dx = (x - cx) / R, dy = (cy - y) / R, r2 = dx * dx + dy * dy;
      if (r2 > 1.04) return;
      if (r2 > 1) r2 = 1;
      var z = Math.sqrt(1 - r2);
      var yy = dy * ct + z * st, zz = -dy * st + z * ct;
      add(Math.asin(Math.max(-1, Math.min(1, yy))), Math.atan2(dx, zz) - yaw, 0);
    }

    if (o.live) {
      var lx = 0, lt = 0, moved = 0, pid = null;
      cv.addEventListener('pointerdown', function (e) {
        drag = true; pid = e.pointerId; lx = e.clientX; lt = e.timeStamp; moved = 0; vel = 0;
        try { cv.setPointerCapture(pid); } catch (err) { /* ignore */ }
      });
      cv.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== pid) return;
        var dx = e.clientX - lx; lx = e.clientX; moved += Math.abs(dx);
        var dt = Math.max(8, e.timeStamp - lt); lt = e.timeStamp;
        yaw += dx / R; vel = Math.max(-0.01, Math.min(0.01, (dx / R) / dt));
      });
      var up = function (e, tap) {
        if (!drag) return;
        drag = false;
        if (e.timeStamp - lt > 80) vel = 0;
        if (reduce) vel = 0;
        if (tap && moved < 6) tapAt(e);
      };
      cv.addEventListener('pointerup', function (e) { up(e, true); });
      cv.addEventListener('pointercancel', function (e) { up(e, false); });
      cv.addEventListener('keydown', function (e) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          add((Math.random() - 0.5) * 1.6, -yaw + (Math.random() - 0.5) * 2, 0);
        } else if (e.key === 'ArrowLeft') { yaw -= 0.25; }
        else if (e.key === 'ArrowRight') { yaw += 0.25; }
      });
    }

    function frame(now) {
      raf = 0;
      if (!inView || doc.hidden) return;
      var dt = Math.min(48, now - (last || now)); last = now;
      if (!drag) {
        if (!reduce) { yaw += 0.00009 * dt + vel * dt; }
        vel *= Math.pow(0.93, dt / 16);
        if (Math.abs(vel) < 1e-6) vel = 0;
      }
      draw(now);
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && o.live && inView && !doc.hidden) { last = 0; raf = requestAnimationFrame(frame); } }

    size();
    if ('ResizeObserver' in window) { new ResizeObserver(size).observe(cv); }
    else { window.addEventListener('resize', size); }
    if (o.live) {
      doc.addEventListener('visibilitychange', start);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { inView = es[0].isIntersecting; if (inView) start(); }).observe(cv);
      }
      start();
    }
    return { stud: stud, clear: clear, add: add, count: function () { return cloves.length; }, nudge: function (v) { vel = v; } };
  }

  function initPomanders() {
    var heroPm = null;
    $$('[data-pomander]').forEach(function (cv) {
      var live = cv.hasAttribute('data-live');
      var isHero = cv.id === 'heroOrange';
      var countEl = $('[data-count]'), capEl = $('[data-caption]');
      var pm = Pomander(cv, {
        live: live,
        yaw: parseFloat(cv.getAttribute('data-yaw') || '0.6'),
        onChange: isHero ? function (n) {
          if (countEl) countEl.textContent = n;
          if (capEl) capEl.textContent = n === 0 ? 'An empty orange. Tap it to add a clove.' :
            n < 20 ? 'Keep going.' : n < 60 ? 'Now it smells like Navidad.' : 'Pomander de Navidad, done.';
        } : null
      });
      if (!pm) return;
      var pat = cv.getAttribute('data-pattern');
      if (pat) pm.stud(pat, live && !reduce);
      if (isHero) heroPm = pm;
    });
    if (heroPm) {
      var chips = $$('[data-pattern-btn]');
      chips.forEach(function (b) {
        b.addEventListener('click', function () {
          heroPm.stud(b.getAttribute('data-pattern-btn'), !reduce);
          chips.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        });
      });
      var clr = $('[data-clear]');
      if (clr) clr.addEventListener('click', function () {
        heroPm.clear(); heroPm.nudge(reduce ? 0 : 0.006);
        chips.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      });
    }
  }

  initCountdown();
  initNav();
  initFacts();
  initReveals();
  initPomanders();
})();
