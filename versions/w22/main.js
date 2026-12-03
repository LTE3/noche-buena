/* Noche Buena w22 "El Bombo": lottery drum, balls, countdown, reserve wiring */
(function () {
  'use strict';
  window.__nbOK = true;

  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { if (window.console) console.warn('nb:', e && e.message); } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- scroll reveals (once) ---------- */
  safe(function () {
    var els = $$('.rv');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (e) { e.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  });

  /* ---------- the drum ---------- */
  function Drum(cv, count) {
    var ctx = cv.getContext('2d');
    if (!ctx) return null;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, R = 0, r = 0, cx = 0, cy = 0, G = 0;
    var balls = [], sprites = {};
    var theta = 0, omega = 0, idle = 0.9;
    var running = false, onScreen = true, raf = 0, last = 0, gold = null;
    var n = Math.max(6, Math.min(count || 22, 26));
    var TAU = Math.PI * 2;

    function sprite(kind) {
      var s = Math.ceil(r * 2 * dpr) + 2;
      var c = document.createElement('canvas');
      c.width = s; c.height = s;
      var g = c.getContext('2d');
      var m = s / 2, rad = m - 1;
      var gr = g.createRadialGradient(m * 0.7, m * 0.6, rad * 0.1, m, m, rad);
      if (kind === 'red') {
        gr.addColorStop(0, '#ff8d86'); gr.addColorStop(0.35, '#d9283f'); gr.addColorStop(1, '#5a0716');
      } else {
        gr.addColorStop(0, '#fff6cf'); gr.addColorStop(0.35, '#eebb5c'); gr.addColorStop(1, '#7a4c0e');
      }
      g.fillStyle = gr; g.beginPath(); g.arc(m, m, rad, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath();
      g.ellipse(m * 0.66, m * 0.54, rad * 0.22, rad * 0.13, -0.6, 0, TAU); g.fill();
      return c;
    }

    function setup() {
      W = cv.clientWidth || 230;
      H = Math.round(W * 1.12);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      cv.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = W * 0.455; cx = W / 2; cy = R + W * 0.04;
      r = R * 0.135 * (n > 22 ? 1 : 1.06);
      G = W * 3.6;
      sprites = { red: sprite('red'), gold: sprite('gold') };
      gold = ctx.createLinearGradient(0, 0, W, H);
      gold.addColorStop(0, '#F6CE7C'); gold.addColorStop(0.45, '#E8AD48');
      gold.addColorStop(0.72, '#A8731F'); gold.addColorStop(1, '#F6CE7C');
      balls = [];
      var used = {};
      for (var i = 0; i < n; i++) {
        var num;
        do { num = 1 + Math.floor(Math.random() * 90); } while (used[num]);
        used[num] = 1;
        var a = Math.random() * Math.PI + 0.2, d = Math.random() * (R - r * 2) * 0.85;
        balls.push({
          x: Math.cos(a) * d * 0.9, y: Math.sin(a) * d * 0.9 + R * 0.1,
          vx: (Math.random() - 0.5) * 60, vy: 0, rot: Math.random() * TAU,
          kind: i % 2 ? 'gold' : 'red', num: num
        });
      }
    }

    function step(dt) {
      var i, j, b, a, d, nx, ny, vn, tx, ty, vt, dv;
      var lim = R - r - 3;
      for (i = 0; i < balls.length; i++) {
        b = balls[i];
        b.vy += G * dt;
        b.vx *= 1 - 0.15 * dt; b.vy *= 1 - 0.15 * dt;
        b.x += b.vx * dt; b.y += b.vy * dt;
        d = Math.sqrt(b.x * b.x + b.y * b.y);
        if (d > lim) {
          nx = b.x / d; ny = b.y / d;
          b.x = nx * lim; b.y = ny * lim;
          vn = b.vx * nx + b.vy * ny;
          if (vn > 0) { b.vx -= 1.35 * vn * nx; b.vy -= 1.35 * vn * ny; }
          tx = -ny; ty = nx;
          vt = b.vx * tx + b.vy * ty;
          dv = (omega * R - vt) * Math.min(1, 5 * dt);
          b.vx += dv * tx; b.vy += dv * ty;
        }
        b.rot += (b.vx * dt) / r * 0.6;
      }
      for (i = 0; i < balls.length; i++) {
        a = balls[i];
        for (j = i + 1; j < balls.length; j++) {
          b = balls[j];
          var dx = b.x - a.x, dy = b.y - a.y, dd = Math.sqrt(dx * dx + dy * dy), min = r * 2;
          if (dd < min && dd > 0.0001) {
            nx = dx / dd; ny = dy / dd;
            var ov = (min - dd) / 2;
            a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
            var rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (rel < 0) {
              var imp = -(1.4) * rel / 2;
              a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny;
            }
          }
        }
      }
      theta += omega * dt;
      omega += (idle - omega) * (1 - Math.exp(-dt * 0.55));
    }

    function draw() {
      var i, b, k;
      ctx.clearRect(0, 0, W, H);
      /* stand */
      ctx.save();
      ctx.lineCap = 'round'; ctx.strokeStyle = gold; ctx.lineWidth = W * 0.032;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - W * 0.27, H - 8);
      ctx.moveTo(cx, cy); ctx.lineTo(cx + W * 0.27, H - 8); ctx.stroke();
      ctx.fillStyle = gold; ctx.fillRect(cx - W * 0.36, H - 9, W * 0.72, 7);
      ctx.restore();
      ctx.save();
      ctx.translate(cx, cy);
      /* glass back */
      var bg = ctx.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.1, 0, 0, R);
      bg.addColorStop(0, 'rgba(255,224,160,.16)'); bg.addColorStop(1, 'rgba(40,2,10,.62)');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
      /* balls */
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '700 ' + Math.round(r * 0.66) + 'px "Barlow Condensed",Arial Narrow,sans-serif';
      for (i = 0; i < balls.length; i++) {
        b = balls[i];
        ctx.drawImage(sprites[b.kind], b.x - r, b.y - r, r * 2, r * 2);
        ctx.fillStyle = '#F7E6C8';
        ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.56, 0, TAU); ctx.fill();
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
        ctx.fillStyle = '#7a0a1c'; ctx.fillText(String(b.num), 0, r * 0.04);
        ctx.restore();
      }
      /* cage: rim, rings, spokes */
      ctx.strokeStyle = gold; ctx.lineWidth = W * 0.024;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
      ctx.save(); ctx.rotate(theta);
      ctx.lineWidth = Math.max(1.4, W * 0.007); ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.arc(0, 0, R * 0.62, 0, TAU); ctx.stroke();
      for (k = 0; k < 10; k++) {
        ctx.save(); ctx.rotate(k * TAU / 10);
        ctx.beginPath(); ctx.moveTo(R * 0.08, 0); ctx.lineTo(R * 0.99, 0); ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      for (k = 0; k < 20; k++) {
        ctx.save(); ctx.rotate(k * TAU / 20);
        ctx.fillStyle = k % 2 ? '#F6CE7C' : '#C1122F';
        ctx.beginPath(); ctx.arc(R, 0, W * 0.012, 0, TAU); ctx.fill();
        ctx.restore();
      }
      /* crank */
      ctx.lineWidth = W * 0.026; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R * 0.34, 0); ctx.stroke();
      ctx.fillStyle = '#C1122F'; ctx.beginPath(); ctx.arc(R * 0.34, 0, W * 0.036, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(R * 0.34 - W * 0.01, -W * 0.01, W * 0.01, 0, TAU); ctx.fill();
      ctx.restore();
      ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(0, 0, W * 0.032, 0, TAU); ctx.fill();
      ctx.restore();
    }

    function frame(t) {
      raf = 0;
      if (!running) return;
      var dt = Math.min(0.033, ((t - last) / 1000) || 0.016);
      last = t;
      step(dt / 2); step(dt / 2);
      draw();
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (running || reduce) return;
      running = true; last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }
    function update() { if (onScreen && !document.hidden) start(); else stop(); }

    function settle(steps) { for (var i = 0; i < steps; i++) step(1 / 60); draw(); }

    function kick() {
      omega = Math.max(omega, 6.8);
      for (var i = 0; i < balls.length; i++) {
        balls[i].vy -= G * (0.1 + Math.random() * 0.25);
        balls[i].vx += (Math.random() - 0.5) * G * 0.25;
      }
      if (reduce) { settle(90); }
    }

    setup();
    settle(160);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { onScreen = en[0].isIntersecting; update(); }).observe(cv);
    }
    document.addEventListener('visibilitychange', update);
    var w0 = W, rt = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        if (cv.clientWidth && cv.clientWidth !== w0) { w0 = cv.clientWidth; setup(); settle(120); }
      }, 200);
    });
    update();
    return { kick: kick };
  }

  safe(function () {
    var luckyEl = $('[data-lucky]');
    var timer = 0;
    function lucky(n) {
      if (!luckyEl) return;
      var b = $('b', luckyEl);
      if (b) b.textContent = pad(n || (1 + Math.floor(Math.random() * 90)));
      luckyEl.classList.remove('roll');
      void luckyEl.offsetWidth;
      if (!reduce) luckyEl.classList.add('roll');
    }
    $$('[data-drum]').forEach(function (cv) {
      var drum = Drum(cv, parseInt(cv.getAttribute('data-balls'), 10) || 22);
      if (!drum) return;
      function spin() {
        drum.kick();
        if (luckyEl) { clearTimeout(timer); timer = setTimeout(function () { lucky(); }, reduce ? 0 : 900); }
      }
      cv.addEventListener('click', spin);
      cv.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); spin(); }
      });
    });
    if (luckyEl) setTimeout(function () { lucky(24); }, 700);
  });

  /* ---------- countdown as lottery balls ---------- */
  safe(function () {
    var wraps = $$('[data-cd]');
    if (!wraps.length) return;
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    if (isNaN(open.getTime())) { wraps.forEach(function (w) { w.hidden = true; }); return; }
    var dateText = '';
    try {
      dateText = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(open) + ' ET';
    } catch (e) { dateText = ''; }
    var lastState = '';

    function tick() {
      var now = Date.now(), state = now < open.getTime() ? 'pre' : (!isNaN(close.getTime()) && now >= close.getTime() ? 'post' : 'open');
      wraps.forEach(function (w) {
        var balls = $('[data-cd-balls]', w), label = $('[data-cd-label]', w), date = $('[data-cd-date]', w);
        if (state === 'pre') {
          var s = Math.floor((open.getTime() - now) / 1000);
          var parts = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
          $$('[data-u]', w).forEach(function (el) {
            var k = el.getAttribute('data-u'), v = pad(parts[k]);
            if (el.textContent !== v) el.textContent = v;
          });
          if (balls) balls.hidden = false;
          if (label) label.textContent = 'Opening Night';
          if (date) date.textContent = dateText;
        } else {
          if (balls) balls.hidden = true;
          if (label) label.textContent = state === 'open' ? 'Now Open' : 'See you next Navidad';
          if (date) date.textContent = state === 'open' ? 'Feliz Navidad, la casa is open.' : '';
        }
      });
      lastState = state;
      return state;
    }
    var st = tick();
    if (st === 'pre') {
      var iv = setInterval(function () {
        if (document.hidden) return;
        if (tick() !== 'pre') clearInterval(iv);
      }, 1000);
    }
  });

  /* ---------- menu ---------- */
  safe(function () {
    var btn = $('[data-menu-btn]'), panel = $('[data-menu]');
    if (!btn || !panel) return;
    function set(o) {
      panel.hidden = !o;
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function () { set(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  });

  /* ---------- flag balls on the rack ---------- */
  safe(function () {
    var board = $('[data-flagname]');
    $$('.fball').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.fball.pick').forEach(function (o) { o.classList.remove('pick'); });
        void b.offsetWidth;
        b.classList.add('pick');
        if (board) board.textContent = 'Nº ' + b.getAttribute('data-n') + ' • ' + b.getAttribute('data-flag');
      });
    });
  });

  /* ---------- reserve + inquire wiring ---------- */
  safe(function () {
    var url = NB.reserveUrl || '';
    $$('[data-reserve]').forEach(function (a) {
      if (url) { a.setAttribute('href', url); a.removeAttribute('target'); return; }
      if (a.hasAttribute('data-ticket')) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var card = a.closest('.tkt'), soon = card && $('[data-soon]', card);
          if (soon) soon.hidden = false;
        });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); return; }
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var host = a.closest('.tkt') || a.closest('.private'), soon = host && $('[data-soon]', host);
        if (soon) soon.hidden = false;
      });
    });
  });

  /* ---------- facts from config ---------- */
  safe(function () {
    var v = $('[data-venue]'), ar = $('[data-area]'), ad = $('[data-address]');
    if (v && NB.venue) v.textContent = NB.venue;
    if (ar && NB.area) ar.textContent = NB.area;
    if (ad && NB.address) ad.textContent = NB.address;
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]', maps), go = $('[data-google]', maps);
      if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
      if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.textContent = '@' + NB.instagram; ig.hidden = false; }

    var pk = $('[data-package]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) {
      pk.innerHTML = '';
      NB.packageIncludes.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; pk.appendChild(li); });
    }

    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li'); li.className = 'hrow' + (h.day === today ? ' today' : '');
        var ball = document.createElement('span'); ball.className = 'ball gold';
        var b = document.createElement('b'); b.textContent = String(h.day).slice(0, 3).toUpperCase(); ball.appendChild(b);
        var s = document.createElement('strong'); s.textContent = h.day;
        var em = document.createElement('em'); em.textContent = h.time;
        li.appendChild(ball); li.appendChild(s); li.appendChild(em);
        list.appendChild(li);
      });
    }
    var cl = $('[data-closed]');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  });
})();
