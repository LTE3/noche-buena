/* Noche Buena x122: glass marbles that roll and knock. Shared by the entrance and the home page. */
(function () {
  'use strict';
  try { clearTimeout(window.__nbFail); } catch (e) {}

  var NB = window.NB || {};
  var doc = document;
  var root = doc.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ---------- countdown ---------- */
  var cdTimer = null;
  function fmtOpening(ms) {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit'
      }).format(new Date(ms));
    } catch (e) { return ''; }
  }
  function initCountdown() {
    var box = $('[data-cd]');
    if (!box) return;
    var status = $('[data-cd-status]');
    var label = $('.open__label');
    var els = { d: $('[data-cd-d]'), h: $('[data-cd-h]'), m: $('[data-cd-m]'), s: $('[data-cd-s]') };
    var open = Date.parse(NB.openingDate);
    var close = Date.parse(NB.closingDate);
    var lastS = -1;
    function set(el, v) { if (el) el.textContent = v; }
    function tick() {
      var now = Date.now();
      if (!isNaN(open) && now < open) {
        var diff = Math.floor((open - now) / 1000);
        set(els.d, Math.floor(diff / 86400));
        set(els.h, pad(Math.floor((diff % 86400) / 3600)));
        set(els.m, pad(Math.floor((diff % 3600) / 60)));
        var s = diff % 60;
        set(els.s, pad(s));
        box.hidden = false;
        if (label) label.hidden = false;
        if (status) status.innerHTML = 'Doors open <strong>' + fmtOpening(open) + '</strong>';
        if (s !== lastS && els.s && !reduce) {
          var cell = els.s.closest('.cm');
          if (cell) { cell.classList.remove('tick'); void cell.offsetWidth; cell.classList.add('tick'); }
        }
        lastS = s;
      } else {
        box.hidden = true;
        if (label) label.hidden = true;
        var txt = (isNaN(close) || now < close) ? 'Now Open' : 'See you next Navidad';
        if (status) status.innerHTML = '<span class="nowopen">' + txt + '</span>';
        stop();
      }
    }
    function start() { if (!cdTimer) { tick(); cdTimer = setInterval(tick, 1000); } }
    function stop() { if (cdTimer) { clearInterval(cdTimer); cdTimer = null; } }
    start();
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) { root.classList.add('hidden-tab'); stop(); }
      else { root.classList.remove('hidden-tab'); start(); }
    });
  }

  /* ---------- splash ---------- */
  function initSplash() {
    var enter = $('[data-enter]');
    var splash = $('.splash');
    if (!enter || !splash) return;
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      if (reduce) return;
      e.preventDefault();
      if (splash.classList.contains('going')) return;
      splash.classList.add('going');
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 850);
    });
  }

  /* ---------- nav ---------- */
  function initNav() {
    var burger = $('[data-burger]');
    var menu = $('[data-menu]');
    if (!burger || !menu) return;
    function setOpen(on) {
      menu.classList.toggle('open', on);
      burger.setAttribute('aria-expanded', on ? 'true' : 'false');
      menu.setAttribute('aria-hidden', on ? 'false' : 'true');
    }
    burger.addEventListener('click', function () { setOpen(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    doc.addEventListener('click', function (e) {
      if (burger.getAttribute('aria-expanded') === 'true' && !menu.contains(e.target) && !burger.contains(e.target)) setOpen(false);
    });
  }

  /* ---------- the tray: real marble physics ---------- */
  function initTray() {
    var tray = $('#tray');
    if (!tray) return;
    var els = $$('.mb', tray);
    if (!els.length) return;
    var aimSvg = $('.aim', tray);
    var pullLine = $('.aim__pull', tray);
    var shotLine = $('.aim__shot', tray);
    var capEl = $('#mbCap');
    tray.classList.add('phys');

    var W = 0, H = 0, R = 28;
    var balls = els.map(function (el) {
      return {
        el: el, x: 0, y: 0, vx: 0, vy: 0, r: R, m: 1, roll: 0, lastKnock: 0,
        taw: el.classList.contains('mb--taw'),
        flag: el.querySelector('.mb__flag'),
        swirl: el.querySelector('.mb__swirl'),
        name: el.getAttribute('data-name') || ''
      };
    });
    var taw = null;
    balls.forEach(function (b) { if (b.taw) taw = b; });

    var running = false, awake = false, visible = true, last = 0, raf = 0;
    var aim = null;
    var gx = 0, gy = 0;
    var soundOn = false, actx = null, lastPing = 0;

    function measure() {
      W = tray.clientWidth; H = tray.clientHeight;
      R = clamp(Math.round(W / 12.8), 21, 36);
      tray.style.setProperty('--d', (R * 2) + 'px');
      balls.forEach(function (b) { b.r = R; b.m = b.taw ? 1.35 : 1; });
    }

    function render(dt) {
      for (var i = 0; i < balls.length; i++) {
        var b = balls[i];
        var sp = Math.abs(b.vx) > Math.abs(b.vy) ? b.vx : b.vy;
        b.roll += (sp * dt) / b.r;
        b.el.style.transform = 'translate3d(' + (b.x - b.r).toFixed(1) + 'px,' + (b.y - b.r).toFixed(1) + 'px,0)';
        if (b.flag) {
          var ox = clamp(-b.vx * 0.012, -4, 4), oy = clamp(-b.vy * 0.012, -4, 4);
          b.flag.style.transform = 'translate(' + ox.toFixed(1) + 'px,' + oy.toFixed(1) + 'px) rotate(' + (14 * Math.sin(b.roll)).toFixed(1) + 'deg)';
        }
        if (b.swirl) b.swirl.style.transform = 'rotate(' + b.roll.toFixed(2) + 'rad)';
      }
    }

    function rack(breakIt) {
      measure();
      var gap = 2 * R + 3;
      var y1 = H * 0.27, y2 = y1 + R * 1.85;
      var idx = 0;
      balls.forEach(function (b) {
        if (b.taw) return;
        if (idx < 5) { b.x = W / 2 + (idx - 2) * gap; b.y = y1; }
        else { b.x = W / 2 + (idx - 5 - 1.5) * gap; b.y = y2; }
        b.vx = 0; b.vy = 0; b.roll = 0;
        idx += 1;
      });
      if (taw) { taw.x = W / 2; taw.y = H - R - 16; taw.vx = 0; taw.vy = 0; taw.roll = 0; }
      render(0);
      if (breakIt && taw && !reduce) {
        setTimeout(function () {
          taw.vx = (Math.random() - 0.5) * 120;
          taw.vy = -1050;
          wake();
        }, 1000);
      }
    }

    function ping(speed) {
      if (!soundOn || !actx) return;
      var now = actx.currentTime;
      if (now - lastPing < 0.03) return;
      lastPing = now;
      try {
        var f = 1500 + Math.random() * 1400;
        var g = actx.createGain();
        g.gain.setValueAtTime(Math.min(0.09, speed / 9000), now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        g.connect(actx.destination);
        [1, 2.4].forEach(function (mul, k) {
          var o = actx.createOscillator();
          o.type = 'sine';
          o.frequency.value = f * mul;
          var gg = actx.createGain();
          gg.gain.value = k ? 0.35 : 1;
          o.connect(gg); gg.connect(g);
          o.start(now); o.stop(now + 0.2);
        });
      } catch (e) {}
    }

    function knock(a, b, speed) {
      var now = performance.now();
      [a, b].forEach(function (x) {
        if (x && now - x.lastKnock > 140) {
          x.lastKnock = now;
          x.el.classList.remove('knock');
          void x.el.offsetWidth;
          x.el.classList.add('knock');
        }
      });
      ping(speed);
    }

    function step(t) {
      if (!running) return;
      if (!visible || doc.hidden) { running = false; return; }
      var dt = Math.min(0.034, (t - last) / 1000);
      last = t;
      var sub = 2, h = dt / sub, maxv = 0, s, i, j;
      for (s = 0; s < sub; s++) {
        for (i = 0; i < balls.length; i++) {
          var b = balls[i];
          b.vx += gx * h; b.vy += gy * h;
          var damp = Math.exp(-1.15 * h);
          b.vx *= damp; b.vy *= damp;
          b.x += b.vx * h; b.y += b.vy * h;
          var hit = 0;
          if (b.x < b.r) { b.x = b.r; if (b.vx < 0) { hit = -b.vx; b.vx = -b.vx * 0.8; } }
          else if (b.x > W - b.r) { b.x = W - b.r; if (b.vx > 0) { hit = b.vx; b.vx = -b.vx * 0.8; } }
          if (b.y < b.r) { b.y = b.r; if (b.vy < 0) { hit = Math.max(hit, -b.vy); b.vy = -b.vy * 0.8; } }
          else if (b.y > H - b.r) { b.y = H - b.r; if (b.vy > 0) { hit = Math.max(hit, b.vy); b.vy = -b.vy * 0.8; } }
          if (hit > 220) ping(hit * 0.5);
        }
        for (i = 0; i < balls.length; i++) {
          for (j = i + 1; j < balls.length; j++) {
            var A = balls[i], B = balls[j];
            var dx = B.x - A.x, dy = B.y - A.y;
            var min = A.r + B.r;
            var d2 = dx * dx + dy * dy;
            if (d2 < min * min && d2 > 0.0001) {
              var d = Math.sqrt(d2);
              var nx = dx / d, ny = dy / d;
              var overlap = min - d;
              var inv = 1 / A.m + 1 / B.m;
              A.x -= nx * overlap * (1 / A.m) / inv; A.y -= ny * overlap * (1 / A.m) / inv;
              B.x += nx * overlap * (1 / B.m) / inv; B.y += ny * overlap * (1 / B.m) / inv;
              var rvn = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny;
              if (rvn < 0) {
                var jn = -(1 + 0.95) * rvn / inv;
                A.vx -= jn * nx / A.m; A.vy -= jn * ny / A.m;
                B.vx += jn * nx / B.m; B.vy += jn * ny / B.m;
                if (-rvn > 70) knock(A, B, -rvn);
              }
            }
          }
        }
      }
      for (i = 0; i < balls.length; i++) {
        var sp = Math.abs(balls[i].vx) + Math.abs(balls[i].vy);
        if (sp > maxv) maxv = sp;
      }
      render(dt);
      if (maxv < 5 && !aim && gx === 0 && gy === 0) {
        balls.forEach(function (q) { q.vx = 0; q.vy = 0; });
        running = false; awake = false;
        return;
      }
      raf = requestAnimationFrame(step);
    }

    function wake() {
      awake = true;
      if (running || !visible || doc.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(step);
    }

    function setCap(txt) { if (capEl) capEl.textContent = txt; }

    /* aiming: pull a marble back like a slingshot, let go to shoot */
    function pointIn(e) {
      var r = tray.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    function pullVec(b, e) {
      var p = pointIn(e);
      var px = p.x - b.x, py = p.y - b.y;
      var len = Math.sqrt(px * px + py * py);
      var max = 95;
      if (len > max) { px = px / len * max; py = py / len * max; len = max; }
      return { x: px, y: py, len: len };
    }
    function drawAim(b, v) {
      if (!aimSvg || !pullLine || !shotLine) return;
      pullLine.setAttribute('x1', b.x); pullLine.setAttribute('y1', b.y);
      pullLine.setAttribute('x2', b.x + v.x); pullLine.setAttribute('y2', b.y + v.y);
      shotLine.setAttribute('x1', b.x); shotLine.setAttribute('y1', b.y);
      shotLine.setAttribute('x2', b.x - v.x * 2.4); shotLine.setAttribute('y2', b.y - v.y * 2.4);
    }

    function nudge(b) {
      var a = Math.random() * Math.PI * 2;
      b.vx = Math.cos(a) * 260; b.vy = Math.sin(a) * 260;
      wake();
    }

    balls.forEach(function (b) {
      var el = b.el;
      el.addEventListener('pointerdown', function (e) {
        if (e.button > 0) return;
        aim = { b: b, id: e.pointerId };
        b.vx = 0; b.vy = 0;
        try { el.setPointerCapture(e.pointerId); } catch (err) {}
        var v = pullVec(b, e);
        drawAim(b, v);
        if (aimSvg) aimSvg.classList.add('on');
        setCap(b.taw ? 'Shooter' : b.name);
        wake();
      });
      el.addEventListener('pointermove', function (e) {
        if (!aim || aim.b !== b) return;
        drawAim(b, pullVec(b, e));
      });
      function release(e, cancelled) {
        if (!aim || aim.b !== b) return;
        var v = pullVec(b, e);
        aim = null;
        if (aimSvg) aimSvg.classList.remove('on');
        if (cancelled) { wake(); return; }
        if (v.len < 9) { nudge(b); return; }
        var f = 11;
        var vx = -v.x * f, vy = -v.y * f;
        var sp = Math.sqrt(vx * vx + vy * vy);
        if (sp > 1300) { vx = vx / sp * 1300; vy = vy / sp * 1300; }
        b.vx = vx; b.vy = vy;
        wake();
      }
      el.addEventListener('pointerup', function (e) { release(e, false); });
      el.addEventListener('pointercancel', function (e) { release(e, true); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setCap(b.taw ? 'Shooter' : b.name); nudge(b); }
      });
    });

    /* tilt (Android and anywhere the sensor fires without a prompt) */
    window.addEventListener('deviceorientation', function (e) {
      if (reduce || e.gamma == null || e.beta == null) return;
      var g = e.gamma, bt = e.beta - 55;
      var nx = Math.abs(g) < 5 ? 0 : clamp(g / 28, -1, 1) * 650;
      var ny = Math.abs(bt) < 5 ? 0 : clamp(bt / 28, -1, 1) * 650;
      var was = gx !== 0 || gy !== 0;
      gx = nx; gy = ny;
      if ((gx !== 0 || gy !== 0) && !was) wake();
    });

    /* toolbar */
    var rackBtn = $('#rack');
    if (rackBtn) rackBtn.addEventListener('click', function () { rack(true); setCap('Racked. Break!'); });
    var soundBtn = $('#sound');
    if (soundBtn) {
      soundBtn.addEventListener('click', function () {
        soundOn = !soundOn;
        if (soundOn && !actx) {
          try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (err) { actx = null; }
        }
        if (actx && actx.resume) { try { actx.resume(); } catch (err2) {} }
        soundBtn.textContent = soundOn ? 'Sound on' : 'Sound off';
        soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
        if (soundOn) ping(900);
      });
    }

    /* keep it honest: only simulate when seen */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && awake) wake();
        if (!visible) running = false;
      }, { threshold: 0.05 }).observe(tray);
    }
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden && awake) wake(); });
    var rt = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        measure();
        balls.forEach(function (b) { b.x = clamp(b.x, b.r, Math.max(b.r, W - b.r)); b.y = clamp(b.y, b.r, Math.max(b.r, H - b.r)); });
        render(0);
      }, 120);
    });

    rack(true);
    setCap('Pull a marble back, let go.');
  }

  /* ---------- the rail: a marble that rolls as you scroll ---------- */
  function initRail() {
    var run = $('.run');
    var rail = $('.rail');
    var ball = $('.rail__ball');
    if (!run || !rail || !ball) return;
    var stops = $$('.rail__stop', rail);
    var runTop = 0, runH = 0, ys = [];
    var cur = 0, target = 0, rafId = 0, flags = [];

    function layout() {
      var rr = run.getBoundingClientRect();
      runTop = rr.top + window.pageYOffset;
      runH = run.offsetHeight;
      ys = stops.map(function (s, i) {
        var t = $(s.getAttribute('data-for'));
        var y = t ? t.getBoundingClientRect().top + window.pageYOffset - runTop + 44 : 40 * (i + 1);
        s.style.transform = 'translateY(' + Math.round(y) + 'px)';
        return y;
      });
      aimTarget();
    }
    function aimTarget() {
      var y = window.pageYOffset + window.innerHeight * 0.42 - runTop;
      target = clamp(y, 0, Math.max(0, runH - 30));
    }
    function frame() {
      rafId = 0;
      cur += (target - cur) * 0.16;
      if (Math.abs(target - cur) < 0.4) cur = target;
      ball.style.transform = 'translateY(' + cur.toFixed(1) + 'px) rotate(' + (cur * 1.5).toFixed(0) + 'deg)';
      stops.forEach(function (s, i) {
        var near = Math.abs(cur + 11 - ys[i]) < 12;
        if (near && !flags[i]) {
          flags[i] = true;
          s.classList.remove('hit'); void s.offsetWidth; s.classList.add('hit');
        } else if (!near && Math.abs(cur + 11 - ys[i]) > 40) { flags[i] = false; }
      });
      if (cur !== target) rafId = requestAnimationFrame(frame);
    }
    function kick() { aimTarget(); if (!rafId) rafId = requestAnimationFrame(frame); }
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', function () { layout(); kick(); });
    window.addEventListener('load', function () { layout(); kick(); });
    layout();
    if (doc.fonts && doc.fonts.ready) { doc.fonts.ready.then(function () { layout(); kick(); }); }
    if (reduce) { cur = target; ball.style.transform = 'translateY(' + cur + 'px)'; }
    kick();
  }

  /* ---------- reserve buttons ---------- */
  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
        a.removeAttribute('target');
      } else if (a.getAttribute('data-hero') === null) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var card = a.closest('.lane');
          var st = card ? $('.lane__status', card) : null;
          if (st) st.textContent = 'Reservations open soon';
        });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: large party or private event'));
      } else {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var card = a.closest('.lane, .band');
          var st = card ? $('.lane__status, .inq-status', card) : null;
          if (st) st.textContent = 'Group inquiries open soon';
          var r = $('#reserve');
          if (r && card && !card.closest('#reserve') && r.scrollIntoView) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        });
      }
    });
  }

  /* ---------- hours as tiles ---------- */
  function spanHours(t) {
    var m = /(\d{1,2})\s*(AM|PM)\s*[–—-]\s*(\d{1,2})\s*(AM|PM)/i.exec(t || '');
    if (!m) return 8;
    var s = (parseInt(m[1], 10) % 12) + (m[2].toUpperCase() === 'PM' ? 12 : 0);
    var e = (parseInt(m[3], 10) % 12) + (m[4].toUpperCase() === 'PM' ? 12 : 0);
    var d = e - s;
    if (d <= 0) d += 24;
    return d;
  }
  function initHours() {
    var list = $('#hoursList');
    if (!list || !NB.hours || !NB.hours.length) return;
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var parts = String(h.time || '').split(/\s*[–—-]\s*/);
      var li = doc.createElement('li');
      li.className = 'tile' + (h.day === today ? ' today' : '');
      var day = doc.createElement('p');
      day.className = 'tile__day';
      var dn = doc.createElement('span');
      dn.textContent = h.day;
      day.appendChild(dn);
      if (h.day === today) { var em = doc.createElement('em'); em.textContent = 'Today'; day.appendChild(em); }
      var t1 = doc.createElement('span'); t1.className = 'tile__t'; t1.textContent = parts[0] || h.time;
      li.appendChild(day); li.appendChild(t1);
      if (parts[1]) {
        var to = doc.createElement('span'); to.className = 'tile__to'; to.textContent = 'until';
        var t2 = doc.createElement('span'); t2.className = 'tile__t'; t2.textContent = parts[1];
        li.appendChild(to); li.appendChild(t2);
      }
      var trk = doc.createElement('div');
      trk.className = 'trk';
      trk.style.setProperty('--w', (clamp(spanHours(h.time) / 10, 0.2, 1)).toFixed(2));
      trk.innerHTML = '<i></i><b></b><b></b>';
      trk.setAttribute('aria-hidden', 'true');
      li.appendChild(trk);
      list.appendChild(li);
    });
    var closed = $('#closedLine');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  }

  function initLocation() {
    var v = $('#venue'); if (v && NB.venue) v.textContent = NB.venue;
    var a = $('#address'); if (a && NB.address) a.textContent = NB.address;
    var ar = $('#area'); if (ar && NB.area) ar.textContent = NB.area;
    var maps = $('#maps');
    if (maps) {
      if (NB.mapsQuery) {
        var q = encodeURIComponent(NB.mapsQuery);
        var ap = $('#mapApple'); var gg = $('#mapGoogle');
        if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + q);
        if (gg) gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
        maps.hidden = false;
      } else { maps.hidden = true; }
    }
    var ig = $('#igLink');
    if (ig) {
      if (NB.instagram) { ig.setAttribute('href', 'https://instagram.com/' + NB.instagram); ig.hidden = false; }
      else ig.hidden = true;
    }
  }

  function initReveal() {
    var items = $$('.rv, .beads, .tiles');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  function boot() {
    initCountdown();
    initSplash();
    initNav();
    initTray();
    initRail();
    initReserve();
    initHours();
    initLocation();
    initReveal();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})();
