/* Noche Buena v57: sparklers at midnight. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  var body = document.body;
  var page = body.getAttribute('data-page') || '';
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function guard(fn) { try { fn(); } catch (e) { /* keep the page alive */ } }

  /* ================= sparkler canvas ================= */
  var fx = (function () {
    if (reduce) return null;
    var cv = $('#fx');
    if (!cv || !cv.getContext) return null;
    var ctx = cv.getContext('2d');
    if (!ctx) return null;

    var MAX = 230;
    var W = 0, H = 0;
    var P = [], T = [], L = [], em = [];
    var raf = 0, last = 0, lastMove = 0, hx = 0, hy = 0, wr = null, sy = 72;
    var scrollMode = page === 'home';

    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 120); });

    function sp(x, y, spd, z, life) {
      if (P.length >= MAX) return;
      var a = Math.random() * 6.2832, s = spd * (0.3 + Math.random() * 0.9);
      P.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - spd * 0.2, l: 0,
               m: life * (0.55 + Math.random() * 0.8), z: z * (0.6 + Math.random() * 0.7), h: Math.random() });
    }
    function spN(x, y, n, spd, z, life) {
      var k = Math.floor(n);
      if (Math.random() < n - k) k++;
      while (k-- > 0) sp(x, y, spd, z, life);
    }
    function glow(x, y, r) {
      var g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,248,220,.95)');
      g.addColorStop(0.3, 'rgba(255,214,120,.5)');
      g.addColorStop(1, 'rgba(232,173,72,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function line(x1, y1, x2, y2, w, col) {
      ctx.strokeStyle = col; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }

    function frame(t) {
      raf = requestAnimationFrame(frame);
      var dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      var f = dt * 60, i, p, b, a;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';

      /* emitters: flag sparklers, hour sparklers, lit reserve sparklers */
      for (i = 0; i < em.length; i++) {
        var r = em[i].getAttribute('data-emit');
        if (!r) continue;
        b = em[i].getBoundingClientRect();
        if (b.width === 0 || b.bottom < 0 || b.top > H || b.right < 0 || b.left > W) continue;
        spN(b.left + b.width / 2, b.top + b.height / 2, parseFloat(r) * f, 170, 1.3, 0.55);
      }

      /* the wordmark being written */
      if (wr) {
        var wp = (t - wr.t0 - 180) / 1250;
        if (wp > 1) { wr = null; }
        else if (wp >= 0) {
          b = wr.el.getBoundingClientRect();
          var wx = b.left + b.width * (0.03 + 0.94 * wp);
          var wy = b.top + b.height * (0.58 + 0.1 * Math.sin(wp * 20));
          spN(wx, wy, 3.2 * f, 200, 1.5, 0.6);
          glow(wx, wy, 20);
        }
      }

      /* scroll sparkler burning down its wire (home page) */
      if (scrollMode) {
        var max = Math.max(1, root.scrollHeight - H);
        var pr = Math.min(1, Math.max(0, (window.pageYOffset || 0) / max));
        var y0 = 72, y1 = H - 28, ty = y0 + pr * (y1 - y0);
        var dy = ty - sy;
        sy += dy * Math.min(1, 0.25 * f);
        var sx = W < 860 ? 8 : 18;
        line(sx, y0, sx, sy, 1, 'rgba(190,150,110,.28)');
        line(sx, sy, sx, y1, 3, 'rgba(201,138,50,.8)');
        line(sx - 0.6, sy, sx - 0.6, y1, 1, 'rgba(255,230,160,.35)');
        glow(sx, sy, 16);
        spN(sx + 1, sy, (0.25 + Math.min(2.2, Math.abs(dy) * 0.25)) * f, 190, 1.4, 0.55);
      }

      /* tap-lit sparklers */
      for (i = L.length - 1; i >= 0; i--) {
        var s = L[i], q = (t - s.t0) / s.dur;
        if (q >= 1) { spN(s.x, s.y + s.len, 14, 300, 1.6, 0.8); L.splice(i, 1); continue; }
        var ly = s.y + s.len * q;
        line(s.x, s.y, s.x, ly, 1.2, 'rgba(200,190,170,.45)');
        line(s.x, ly, s.x, s.y + s.len, 3, 'rgba(201,138,50,.85)');
        line(s.x, s.y + s.len, s.x, s.y + s.len + 44, 1.6, 'rgba(225,218,204,.7)');
        glow(s.x, ly, 20);
        spN(s.x, ly, 3 * f, 230, 1.5, 0.55);
      }

      /* the finger or cursor trail */
      while (T.length && t - T[0].t > 650) T.shift();
      for (i = 1; i < T.length; i++) {
        a = 1 - (t - T[i].t) / 650;
        if (a <= 0) continue;
        line(T[i - 1].x, T[i - 1].y, T[i].x, T[i].y, 7 * a, 'rgba(232,173,72,' + (0.14 * a).toFixed(3) + ')');
        line(T[i - 1].x, T[i - 1].y, T[i].x, T[i].y, 0.8 + 2.4 * a, 'rgba(255,226,150,' + (0.9 * a).toFixed(3) + ')');
      }
      if (T.length && t - lastMove < 220) { glow(hx, hy, 18); spN(hx, hy, 0.5 * f, 140, 1.2, 0.45); }

      /* sparks */
      for (i = P.length - 1; i >= 0; i--) {
        p = P[i];
        p.l += dt;
        if (p.l >= p.m) { P[i] = P[P.length - 1]; P.pop(); continue; }
        p.vy += 300 * dt;
        var d = Math.exp(-2.2 * dt);
        p.vx *= d; p.vy *= d;
        p.x += p.vx * dt; p.y += p.vy * dt;
        a = 1 - p.l / p.m;
        ctx.strokeStyle = 'rgba(255,' + ((205 + p.h * 45) | 0) + ',' + ((110 + p.h * 90) | 0) + ',' + a.toFixed(2) + ')';
        ctx.lineWidth = p.z * (0.5 + a * 0.5);
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04); ctx.stroke();
      }
    }

    function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    start();

    return {
      refresh: function () { em = $$('[data-emit],[data-emit-lazy]'); },
      move: function (x, y, reset) {
        var now = performance.now();
        if (reset) T.length = 0;
        var lp = T[T.length - 1];
        var dist = lp ? Math.sqrt((x - lp.x) * (x - lp.x) + (y - lp.y) * (y - lp.y)) : 0;
        if (lp && dist < 3) return;
        T.push({ x: x, y: y, t: now });
        if (T.length > 40) T.shift();
        hx = x; hy = y; lastMove = now;
        spN(x, y, Math.min(4, dist / 6), 150, 1.2, 0.5);
      },
      light: function (x, y) {
        L.push({ x: x, y: y, t0: performance.now(), dur: 5200, len: 84 });
        if (L.length > 5) L.shift();
        spN(x, y, 10, 260, 1.5, 0.6);
      },
      burst: function (x, y, n) { spN(x, y, n, 260, 1.5, 0.7); },
      write: function (el) { wr = { el: el, t0: performance.now() }; }
    };
  })();

  if (fx) {
    guard(function () {
      fx.refresh();
      document.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'mouse' || e.pointerType === 'pen') fx.move(e.clientX, e.clientY, false);
      }, { passive: true });
      document.addEventListener('touchstart', function (e) {
        var t = e.touches[0]; if (t) fx.move(t.clientX, t.clientY, true);
      }, { passive: true });
      document.addEventListener('touchmove', function (e) {
        var t = e.touches[0]; if (t) fx.move(t.clientX, t.clientY, false);
      }, { passive: true });
      document.addEventListener('pointerdown', function (e) {
        if (e.target && e.target.closest && e.target.closest('a,button,input,textarea,select,label,.nav,.panel')) return;
        fx.light(e.clientX, e.clientY);
      });
      var wm = $('.wm');
      if (wm) fx.write(wm);
    });
  }

  /* ================= countdown + opening state ================= */
  function fmtDate(d) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })
        .format(d).replace(':00', '');
    } catch (e) { return d.toDateString(); }
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  guard(function () {
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    var cd = $('[data-cd]'), label = $('[data-cd-label]'), dateEl = $('[data-cd-date]'), now = $('[data-cd-now]');
    var line = $('[data-open-line]');
    var dEl = $('[data-cd-d]'), hEl = $('[data-cd-h]'), mEl = $('[data-cd-m]'), sEl = $('[data-cd-s]');
    function tick() {
      var t = new Date(), state;
      if (isNaN(open.getTime())) state = 'soon';
      else if (t < open) state = 'before';
      else if (isNaN(close.getTime()) || t < close) state = 'open';
      else state = 'after';
      if (cd) cd.hidden = state !== 'before';
      if (dateEl) { dateEl.hidden = state !== 'before'; if (state === 'before') dateEl.textContent = fmtDate(open); }
      if (label) label.hidden = state !== 'before';
      if (now) {
        now.hidden = state === 'before' || state === 'soon';
        now.textContent = state === 'open' ? 'Now Open' : 'See you next Navidad';
      }
      if (line) {
        line.hidden = false;
        if (state === 'before') line.textContent = 'Opening night: ' + fmtDate(open);
        else if (state === 'open') line.textContent = 'Now Open';
        else if (state === 'after') line.textContent = 'See you next Navidad';
        else line.hidden = true;
      }
      if (state === 'before' && dEl) {
        var s = Math.max(0, Math.floor((open - t) / 1000));
        dEl.textContent = Math.floor(s / 86400);
        hEl.textContent = pad(Math.floor(s % 86400 / 3600));
        mEl.textContent = pad(Math.floor(s % 3600 / 60));
        sEl.textContent = pad(s % 60);
      }
    }
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  });

  /* ================= nav ================= */
  guard(function () {
    var burger = $('.burger'), panel = $('#panel');
    if (!burger || !panel) return;
    function set(o) {
      panel.classList.toggle('open', o);
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
      burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
      panel.setAttribute('aria-hidden', o ? 'false' : 'true');
    }
    set(false);
    burger.addEventListener('click', function () { set(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    document.addEventListener('click', function (e) {
      if (panel.classList.contains('open') && !panel.contains(e.target) && !burger.contains(e.target)) set(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) set(false); });
  });

  /* ================= facts from config ================= */
  guard(function () {
    $$('[data-nb]').forEach(function (el) {
      var v = NB[el.getAttribute('data-nb')];
      if (v) el.textContent = v;
    });
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;

    var hrs = $('[data-hours]');
    if (hrs && NB.hours && NB.hours.length) {
      var rows = NB.hours.map(function (h) {
        var m = /(\d+)(?::\d+)?\s*(AM|PM)\s*[–\-]\s*(\d+)(?::\d+)?\s*(AM|PM)/i.exec(h.time || '');
        var dur = 0;
        if (m) {
          var a = (parseInt(m[1], 10) % 12) + (/pm/i.test(m[2]) ? 12 : 0);
          var z = (parseInt(m[3], 10) % 12) + (/pm/i.test(m[4]) ? 12 : 0);
          dur = (z - a + 24) % 24;
        }
        return { day: h.day, time: h.time, dur: dur };
      });
      var longest = rows.reduce(function (mx, r) { return Math.max(mx, r.dur); }, 0);
      hrs.innerHTML = '';
      rows.forEach(function (r, i) {
        var pct = longest && r.dur ? Math.max(35, Math.round(r.dur / longest * 100)) : 100;
        var li = document.createElement('li');
        li.className = 'burn rv';
        li.style.setProperty('--d', i);
        li.innerHTML = '<div class="burn-top"><span class="burn-day"></span><span class="burn-time"></span></div>' +
          '<div class="burn-bar" style="--w:' + pct + '%"><i class="burn-w"></i><i class="burn-h" data-emit=".05"><svg class="rays" viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0-11V-5M0 5V11M-11 0H-5M5 0H11M-8-8L-4-4M4 4L8 8M8-8L4-4M-4 4L-8 8"/></svg></i></div>';
        $('.burn-day', li).textContent = r.day;
        $('.burn-time', li).textContent = r.time;
        hrs.appendChild(li);
      });
    }

    var maps = $('[data-maps]');
    if (maps) {
      if (NB.mapsQuery) {
        var q = encodeURIComponent(NB.mapsQuery);
        var am = $('[data-map-apple]'), gm = $('[data-map-google]');
        if (am) am.href = 'https://maps.apple.com/?q=' + q;
        if (gm) gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
        maps.hidden = false;
      } else { maps.hidden = true; }
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }
    var em = $('[data-mail]');
    if (em && NB.email) { em.href = 'mailto:' + NB.email; em.hidden = false; }
  });

  /* ================= reserve buttons ================= */
  function showMsg(btn, text) {
    var box = btn.closest('[data-box]');
    var m = box && $('.msg', box);
    if (m) { m.textContent = text; m.hidden = false; }
  }
  guard(function () {
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
      else if (a.closest('[data-box]')) {
        a.addEventListener('click', function (e) { e.preventDefault(); showMsg(a, 'Reservations open soon. La casa will light up here first.'); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry')); }
      else {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          showMsg(a, 'Our inquiry line opens soon. Reserve a table above and mention your group.');
        });
      }
    });
  });

  /* ================= reserve sparklers to light ================= */
  guard(function () {
    var opts = $$('.opt');
    opts.forEach(function (opt) {
      var btn = $('.opt-light', opt), glow = $('.spk-glow', opt), lt = $('[data-lt]', opt);
      if (!btn) return;
      function set(on) {
        opt.classList.toggle('is-lit', on);
        btn.setAttribute('aria-expanded', on ? 'true' : 'false');
        if (lt) lt.textContent = on ? 'Blow it out' : 'Light it';
        if (glow) {
          if (on) glow.setAttribute('data-emit', glow.getAttribute('data-emit-lazy') || '.5');
          else glow.removeAttribute('data-emit');
        }
        if (on && fx && glow) {
          var b = glow.getBoundingClientRect();
          fx.burst(b.left + b.width / 2, b.top + b.height / 2, 18);
        }
      }
      opt._set = set;
      set(false);
      btn.addEventListener('click', function () { set(!opt.classList.contains('is-lit')); });
    });
    var sec = $('#reserve');
    if (sec && opts.length && 'IntersectionObserver' in window) {
      var done = false;
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting && !done) {
            done = true; io.disconnect();
            setTimeout(function () { if (opts[0]._set) opts[0]._set(true); }, 700);
          }
        });
      }, { threshold: 0.3 });
      io.observe(sec);
    }
  });

  /* ================= scroll reveals ================= */
  guard(function () {
    var els = $$('.rv');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (e) { io.observe(e); });
  });

  if (fx) fx.refresh();
  window.__nbReady = true;
})();
