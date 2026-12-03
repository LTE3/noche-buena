/* Noche Buena x134: comet. Splash + home share this file. */
(function () {
  'use strict';
  try { clearTimeout(window.__nbT); } catch (e) {}
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* ================= comet engine (canvas, z-index 3, above content) ================= */
  var cv = null, ctx = null, W = 0, H = 0, dpr = 1;
  var comets = [], parts = [], running = false, last = 0;

  function resize() {
    if (!cv) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function setup() {
    if (reduce || cv) return;
    var c = document.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:3';
    var g = c.getContext ? c.getContext('2d') : null;
    if (!g) return;
    cv = c; ctx = g;
    document.body.appendChild(cv);
    resize();
    window.addEventListener('resize', resize);
  }
  function ease(u) { return 1 - Math.pow(1 - u, 1.8); }
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function pt(c, u) {
    var a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, d = u * u;
    return { x: a * c.x0 + b * c.cx + d * c.x1, y: a * c.y0 + b * c.cy + d * c.y1 };
  }
  var STOPS = [[0, 255, 246, 214], [0.35, 255, 214, 110], [0.7, 242, 150, 50], [1, 200, 30, 45]];
  function col(f, alpha) {
    for (var i = 1; i < STOPS.length; i++) {
      if (f <= STOPS[i][0]) {
        var p = STOPS[i - 1], q = STOPS[i], t = (f - p[0]) / (q[0] - p[0]);
        return 'rgba(' + Math.round(p[1] + (q[1] - p[1]) * t) + ',' + Math.round(p[2] + (q[2] - p[2]) * t) + ',' + Math.round(p[3] + (q[3] - p[3]) * t) + ',' + alpha.toFixed(3) + ')';
      }
    }
    return 'rgba(200,30,45,' + alpha.toFixed(3) + ')';
  }
  function spawn(x, y, vx, vy, life, size, hot) {
    if (parts.length > 220) return;
    parts.push({ x: x, y: y, vx: vx, vy: vy, life: life, max: life, s: size, hot: hot });
  }
  function launch(x0, y0, x1, y1, o) {
    if (!cv) return null;
    o = o || {};
    var dx = x1 - x0, dy = y1 - y0, dist = Math.sqrt(dx * dx + dy * dy) || 1;
    var bend = (o.bend == null ? 0.2 : o.bend) * dist, nx = -dy / dist, ny = dx / dist;
    var c = {
      x0: x0, y0: y0, x1: x1, y1: y1,
      cx: (x0 + x1) / 2 + nx * bend, cy: (y0 + y1) / 2 + ny * bend,
      t0: performance.now() + (o.delay || 0), dur: o.dur || 1300, size: o.size || 5,
      burst: !!o.burst, cb: o.cb || null, arrived: false
    };
    comets.push(c);
    start();
    return c;
  }
  function drawComet(c, now) {
    var N = 38, span = 0.38;
    var tt = (now - c.t0) / c.dur;
    if (tt < 0) return true;
    if (tt > 1 + span) return false;
    var head = pt(c, ease(clamp01(tt)));
    var k, f, u0, u1, p0, p1, w, ddx, ddy;
    ctx.lineCap = 'round';
    for (k = 0; k < N; k++) {
      var ta = tt - k * span / N, tb = tt - (k + 1) * span / N;
      if (ta <= 0) break;
      u0 = ease(clamp01(ta)); u1 = ease(clamp01(tb));
      p0 = pt(c, u0); p1 = pt(c, u1);
      ddx = p0.x - p1.x; ddy = p0.y - p1.y;
      if (ddx * ddx + ddy * ddy < 0.25) continue;
      f = k / N;
      w = c.size * 2.1 * Math.pow(1 - f, 1.15) + 0.6;
      ctx.strokeStyle = col(f, Math.pow(1 - f, 1.4) * 0.95);
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p0.x, p0.y); ctx.stroke();
    }
    var ha = tt <= 1 ? 1 : Math.max(0, 1 - (tt - 1) / 0.16);
    if (ha > 0) {
      var r = c.size * 5.5;
      var g = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, r);
      g.addColorStop(0, 'rgba(255,252,236,' + (0.95 * ha).toFixed(3) + ')');
      g.addColorStop(0.28, 'rgba(255,226,140,' + (0.6 * ha).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(242,182,61,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(head.x, head.y, r, 0, 6.2832); ctx.fill();
    }
    if (tt < 1 && Math.random() < 0.9) {
      spawn(head.x, head.y, (Math.random() - 0.5) * 40, (Math.random() - 0.3) * 40, 0.6 + Math.random() * 0.6, 0.8 + Math.random() * 1.4, Math.random() < 0.5);
    }
    if (tt >= 1 && !c.arrived) {
      c.arrived = true;
      if (c.burst) {
        for (var i = 0; i < 26; i++) {
          var ang = Math.random() * 6.2832, sp = 40 + Math.random() * 130;
          spawn(c.x1, c.y1, Math.cos(ang) * sp, Math.sin(ang) * sp, 0.7 + Math.random() * 0.7, 1 + Math.random() * 1.8, Math.random() < 0.6);
        }
      }
      if (c.cb) { try { c.cb(); } catch (e) {} }
    }
    return true;
  }
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    comets = comets.filter(function (c) { return drawComet(c, now); });
    parts = parts.filter(function (p) {
      p.life -= dt;
      if (p.life <= 0) return false;
      p.x += p.vx * dt; p.y += p.vy * dt + 14 * dt;
      p.vx *= 0.985; p.vy *= 0.985;
      var a = p.life / p.max;
      ctx.fillStyle = p.hot ? 'rgba(255,240,189,' + (a * 0.9).toFixed(3) + ')' : 'rgba(242,182,61,' + (a * 0.85).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (0.5 + a * 0.6), 0, 6.2832); ctx.fill();
      return true;
    });
    ctx.globalCompositeOperation = 'source-over';
    if (comets.length || parts.length) {
      requestAnimationFrame(frame);
    } else {
      running = false;
      ctx.clearRect(0, 0, W, H);
    }
  }
  function start() {
    if (running || !cv) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }
  function sweep(y, size, dur, o) {
    o = o || {};
    o.size = size; o.dur = dur;
    return launch(W + 50, y - H * 0.12, -90, y + H * 0.2, o);
  }
  setup();

  /* tap anywhere (not on a control): the comet lands where you tapped */
  document.addEventListener('click', function (e) {
    if (!cv || comets.length >= 4) return;
    var t = e.target;
    if (t && t.closest && t.closest('a,button,input,select,textarea,label,[role="button"]')) return;
    var x = e.clientX, y = e.clientY;
    if (!x && !y) return;
    var fromRight = x < W / 2;
    launch(fromRight ? W + 40 : -40, Math.max(-40, y - H * 0.45), x, y, { dur: 850, size: 4.5, burst: true, bend: 0.18 });
  });

  /* ================= countdown / status ================= */
  var openAt = new Date(NB.openingDate || ''), closeAt = new Date(NB.closingDate || '');
  var openOk = !isNaN(openAt.getTime()), closeOk = !isNaN(closeAt.getTime());
  var cd = { d: $$('[data-cd="d"]'), h: $$('[data-cd="h"]'), m: $$('[data-cd="m"]'), s: $$('[data-cd="s"]') };
  var whenEls = $$('[data-when]');
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function setAll(list, v) { list.forEach(function (el) { el.textContent = v; }); }
  function fmtDate() {
    if (!openOk) return 'Opening night coming soon';
    try {
      var day = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(openAt);
      var time = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(openAt);
      return day + ' at ' + time;
    } catch (e) { return 'Opening night coming soon'; }
  }
  $$('[data-open-date]').forEach(function (el) { el.textContent = fmtDate(); });
  var lastState = '';
  function tick() {
    var now = Date.now(), state = 'before';
    if (openOk && now >= openAt.getTime()) state = (closeOk && now >= closeAt.getTime()) ? 'after' : 'open';
    if (state !== lastState) {
      lastState = state;
      whenEls.forEach(function (el) { el.hidden = el.getAttribute('data-when') !== state; });
    }
    if (state === 'before' && openOk) {
      var left = Math.max(0, Math.floor((openAt.getTime() - now) / 1000));
      setAll(cd.d, pad(Math.floor(left / 86400)));
      setAll(cd.h, pad(Math.floor(left % 86400 / 3600)));
      setAll(cd.m, pad(Math.floor(left % 3600 / 60)));
      setAll(cd.s, pad(left % 60));
    }
  }
  tick();
  if (cd.s.length) setInterval(function () { if (!document.hidden) tick(); }, 1000);

  /* ================= facts from config ================= */
  $$('[data-venue]').forEach(function (el) { if (NB.venue) el.textContent = NB.venue; });
  $$('[data-area]').forEach(function (el) { if (NB.area) el.textContent = NB.area; });
  $$('[data-address]').forEach(function (el) { if (NB.address) el.textContent = NB.address; });
  var hoursList = $('[data-hours]');
  if (hoursList && NB.hours && NB.hours.length) {
    hoursList.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.className = 'day'; a.textContent = h.day;
      var c = document.createElement('span'); c.className = 'time'; c.textContent = h.time;
      li.appendChild(a); li.appendChild(c);
      hoursList.appendChild(li);
    });
  }
  if (hoursList) {
    var todayName = '';
    try { todayName = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
    $$('li', hoursList).forEach(function (li) {
      var d = $('.day', li);
      if (d && todayName && d.firstChild && d.firstChild.textContent.trim() === todayName) {
        li.classList.add('today');
        var tn = document.createElement('span'); tn.className = 'tn'; tn.textContent = 'Today';
        d.appendChild(tn);
      }
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]', maps), gg = $('[data-google]', maps);
    if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
    if (gg) gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    maps.hidden = false;
  }
  var ig = $('[data-instagram]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.textContent = 'Instagram @' + NB.instagram; ig.hidden = false; }

  /* ================= reserve wiring ================= */
  function showSoon(btn) {
    var wrap = btn.parentNode;
    var note = wrap ? $('.soon', wrap) : null;
    if (note) note.hidden = !note.hidden;
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else if (a.hasAttribute('data-soon')) {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email);
    else a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
  });

  /* ================= splash ================= */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      if (!cv) return;
      e.preventDefault();
      var r = enter.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      launch(cx, cy, -80, Math.max(-60, cy - H * 0.85), { dur: 650, size: 6, bend: -0.25 });
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 620);
    });
    setTimeout(function () { sweep(H * 0.42, 6, 1500); }, 450);
    setInterval(function () {
      if (!document.hidden && comets.length < 2) sweep(H * (0.2 + Math.random() * 0.6), 3.5, 1500);
    }, 8000);
  }

  /* ================= home ================= */
  var burger = $('.burger'), panel = $('#panel');
  function setMenu(open) {
    if (!burger || !panel) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    panel.hidden = !open;
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  var rvs = $$('.rv');
  if (rvs.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      rvs.forEach(function (el) { io.observe(el); });
    } else {
      rvs.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* flags */
  var flagEls = $$('.fl');
  var cap = $('[data-flagcap]');
  function glint(el) {
    el.classList.remove('glint');
    void el.offsetWidth;
    el.classList.add('glint');
  }
  flagEls.forEach(function (f) {
    f.addEventListener('animationend', function () { f.classList.remove('glint'); });
    f.addEventListener('click', function () {
      if (cap) cap.textContent = f.getAttribute('data-name') || '';
      if (!reduce) glint(f);
      if (cv && comets.length < 4) {
        var r = f.getBoundingClientRect();
        launch(W + 30, r.top - 120, r.left + r.width / 2, r.top + r.height / 2, { dur: 700, size: 3.5, burst: true });
      }
    });
  });
  function glintChain(delay) {
    if (reduce) return;
    flagEls.forEach(function (f, i) {
      var key = Math.floor(i / 3) + (2 - (i % 3));
      setTimeout(function () { glint(f); }, delay + key * 130);
    });
  }
  var flagZone = $('.flagzone');
  function heroSweep() {
    if (!cv || !flagZone || document.hidden) return;
    var r = flagZone.getBoundingClientRect();
    if (r.bottom < 0 || r.top > H) return;
    launch(W + 40, Math.max(-30, r.top - 160), r.left - 40, r.bottom + 30, { dur: 1500, size: 5.5, bend: 0.14 });
    glintChain(500);
  }
  if (flagZone) {
    setTimeout(heroSweep, 1000);
    setInterval(function () { if ((window.pageYOffset || 0) < 400) heroSweep(); }, 15000);
  }

  /* each section head gets a comet pass the first time it arrives */
  var sweeps = $$('[data-sweep]');
  if (sweeps.length && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        so.unobserve(en.target);
        if (!cv || comets.length > 1) return;
        var r = en.target.getBoundingClientRect();
        launch(W + 40, r.top - 40, -80, r.top + 140, { dur: 1100, size: 3.5, bend: 0.16 });
      });
    }, { threshold: 0.4 });
    sweeps.forEach(function (el) { so.observe(el); });
  }

  /* thin gold progress line under the header */
  var prog = $('.prog'), ticking = false;
  function paintProg() {
    ticking = false;
    if (!prog) return;
    var max = Math.max(1, root.scrollHeight - window.innerHeight);
    var p = Math.min(1, Math.max(0, (window.pageYOffset || 0) / max));
    prog.style.transform = 'scaleX(' + p.toFixed(3) + ')';
  }
  if (prog) {
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(paintProg); }
    }, { passive: true });
    window.addEventListener('resize', paintProg);
    paintProg();
  }
})();
