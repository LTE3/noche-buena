(function () {
  'use strict';
  window.__nbReady = true;

  var NB = window.NB || {};
  var doc = document;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function q(s, c) { return (c || doc).querySelector(s); }
  function qa(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ------------------------------------------------------------ countdown */
  function initCountdown() {
    var wraps = qa('[data-cd-wrap]');
    if (!wraps.length) { return; }
    var open = Date.parse(NB.openingDate);
    var close = Date.parse(NB.closingDate);
    var dateText = '';
    try {
      dateText = new Date(open).toLocaleString('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      });
    } catch (e) { dateText = ''; }

    function tick() {
      var now = Date.now();
      wraps.forEach(function (w) {
        var row = q('[data-cd-row]', w);
        var label = q('[data-cd-label]', w);
        var dateEl = q('[data-cd-date]', w);
        if (isNaN(open) || now < open) {
          if (row) { row.hidden = false; }
          if (label) { label.textContent = 'Opening Night'; }
          if (dateEl) { dateEl.textContent = isNaN(open) ? '' : dateText; }
          if (!isNaN(open)) {
            var s = Math.max(0, Math.floor((open - now) / 1000));
            var vals = {
              d: Math.floor(s / 86400),
              h: Math.floor((s % 86400) / 3600),
              m: Math.floor((s % 3600) / 60),
              s: s % 60
            };
            Object.keys(vals).forEach(function (k) {
              var el = q('[data-cd="' + k + '"]', w);
              if (el) { el.textContent = pad(vals[k]); }
            });
          }
        } else if (isNaN(close) || now < close) {
          if (row) { row.hidden = true; }
          if (label) { label.textContent = 'Now Open'; }
          if (dateEl) { dateEl.textContent = ''; }
        } else {
          if (row) { row.hidden = true; }
          if (label) { label.textContent = 'See you next Navidad'; }
          if (dateEl) { dateEl.textContent = ''; }
        }
      });
    }
    tick();
    var timer = setInterval(tick, 1000);
    doc.addEventListener('visibilitychange', function () {
      clearInterval(timer);
      if (!doc.hidden) { tick(); timer = setInterval(tick, 1000); }
    });
  }

  /* ---------------------------------------------------------- page facts */
  function initFacts() {
    var box = q('[data-hours]');
    if (box && NB.hours && NB.hours.length) {
      box.innerHTML = '';
      NB.hours.forEach(function (h) {
        var row = doc.createElement('div'); row.className = 'hr';
        var ball = doc.createElement('span'); ball.className = 'dball sphere';
        var ab = doc.createElement('b'); ab.textContent = String(h.day || '').slice(0, 3).toUpperCase();
        ball.appendChild(ab);
        var d = doc.createElement('span'); d.className = 'hr-day'; d.textContent = h.day;
        var t = doc.createElement('span'); t.className = 'hr-time'; t.textContent = h.time;
        row.appendChild(ball); row.appendChild(d); row.appendChild(t); box.appendChild(row);
      });
    }
    qa('[data-closed]').forEach(function (el) { if (NB.closedLine) { el.textContent = NB.closedLine; } });
    qa('[data-venue]').forEach(function (el) { if (NB.venue) { el.textContent = NB.venue; } });
    qa('[data-address]').forEach(function (el) { if (NB.address) { el.textContent = NB.address; } });
    qa('[data-area]').forEach(function (el) { if (NB.area) { el.textContent = NB.area; } });

    var maps = q('[data-maps]');
    if (maps && NB.mapsQuery) {
      maps.hidden = false;
      var qs = encodeURIComponent(NB.mapsQuery);
      var a = q('[data-map="apple"]', maps), g = q('[data-map="google"]', maps);
      if (a) { a.href = 'https://maps.apple.com/?q=' + qs; }
      if (g) { g.href = 'https://www.google.com/maps/search/?api=1&query=' + qs; }
    }
    qa('[data-ig]').forEach(function (el) {
      if (NB.instagram) { el.href = 'https://instagram.com/' + NB.instagram; el.hidden = false; }
    });
    qa('[data-inquire]').forEach(function (el) {
      if (NB.email) { el.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'); }
    });
    qa('[data-reserve]').forEach(function (el) {
      var kind = el.getAttribute('data-reserve');
      if (NB.reserveUrl) {
        el.setAttribute('href', NB.reserveUrl);
      } else if (kind === 'book' || kind === 'package') {
        el.addEventListener('click', function (e) {
          e.preventDefault();
          var soon = el.parentNode ? q('.soon', el.parentNode) : null;
          if (soon) { soon.hidden = false; }
        });
      }
    });
  }

  /* ----------------------------------------------------------------- nav */
  function initNav() {
    var nav = q('[data-nav]');
    var tg = q('[data-nav-toggle]');
    if (!nav || !tg) { return; }
    function set(o) {
      nav.classList.toggle('open', o);
      tg.setAttribute('aria-expanded', o ? 'true' : 'false');
      tg.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    }
    tg.addEventListener('click', function () { set(!nav.classList.contains('open')); });
    qa('.links a', nav).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });
    doc.addEventListener('click', function (e) { if (!nav.contains(e.target)) { set(false); } });
  }

  /* --------------------------------------------------------------- reveal */
  function initReveal() {
    var els = qa('.rv');
    if (!els.length) { return; }
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      els.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight) { el.classList.add('in'); }
      });
    }, 1200);
  }

  /* --------------------------------------------------------- splash enter */
  function initEnter() {
    var a = q('[data-enter]');
    if (!a) { return; }
    var timer = 0;
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) { return; }
      var href = a.getAttribute('href');
      if (!href) { return; }
      if (reduce) { return; }
      e.preventDefault();
      if (a.classList.contains('go')) { return; }
      a.classList.add('go');
      timer = setTimeout(function () { window.location.href = href; }, 620);
    });
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) { a.classList.remove('go'); clearTimeout(timer); }
    });
  }

  /* ---------------------------------------------------------- pool table */
  function initTable() {
    var felt = q('[data-felt]');
    if (!felt) { return; }
    var cueEl = q('[data-cue]', felt);
    var stick = q('[data-stick]', felt);
    var aim = q('[data-aim]', felt);
    var brk = q('[data-break]', felt);
    var chip = q('[data-chip]');
    var ballEls = qa('[data-ball]', felt);
    if (!cueEl || !stick || !aim || !ballEls.length) { return; }

    felt.classList.add('live');
    var W = felt.clientWidth, H = felt.clientHeight, d = cueEl.offsetWidth;
    if (!(W > 0 && H > 0 && d > 0)) { felt.classList.remove('live'); return; }
    var R = d / 2;

    var bodies = ballEls.map(function (el) { return { el: el, x: 0, y: 0, vx: 0, vy: 0 }; });
    var n = bodies.length;
    var cue = { el: cueEl, x: 0, y: 0, vx: 0, vy: 0 };
    bodies.push(cue);

    ballEls.forEach(function (el, i) {
      var body = q('.ball-body', el);
      if (body) { body.style.setProperty('--k', String(i)); body.classList.add('pop'); }
    });

    var E = 0.82, ER = 0.96;
    var raf = 0, last = 0, busy = false, touched = false;

    function setChip(t) { if (chip) { chip.textContent = t; } }

    function pockets() {
      return [[0, 0], [W, 0], [0, H / 2], [W, H / 2], [0, H], [W, H]];
    }

    function rack() {
      var rows = [1, 2, 3, 2, 1], k = 0;
      var sp = d * 1.05, rh = sp * 0.88, top = d * 1.6;
      rows.forEach(function (c, ri) {
        for (var j = 0; j < c; j++) {
          if (k >= n) { return; }
          var b = bodies[k++];
          b.x = W / 2 + (j - (c - 1) / 2) * sp;
          b.y = top + ri * rh;
          b.vx = 0; b.vy = 0;
        }
      });
      cue.x = W / 2; cue.y = H - d * 1.1; cue.vx = 0; cue.vy = 0;
    }

    function render() {
      for (var i = 0; i < bodies.length; i++) {
        var b = bodies[i];
        b.el.style.transform = 'translate(' + (b.x - R).toFixed(1) + 'px,' + (b.y - R).toFixed(1) + 'px)';
      }
    }

    function anyMoving() {
      for (var i = 0; i < bodies.length; i++) {
        if (bodies[i].vx !== 0 || bodies[i].vy !== 0) { return true; }
      }
      return false;
    }

    function advance(h) {
      var i, j, b, pk = pockets(), bump = d * 0.9;
      var fr = Math.max(0, 1 - 1.5 * h);
      for (i = 0; i < bodies.length; i++) {
        b = bodies[i];
        b.x += b.vx * h; b.y += b.vy * h;
        var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
        if (sp > 0) {
          var ns = sp * fr - 45 * h * (d / 60);
          if (ns < d * 0.1) { b.vx = 0; b.vy = 0; }
          else { var sc = ns / sp; b.vx *= sc; b.vy *= sc; }
        }
        if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * E; }
        else if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx) * E; }
        if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy) * E; }
        else if (b.y > H - R) { b.y = H - R; b.vy = -Math.abs(b.vy) * E; }
        for (j = 0; j < pk.length; j++) {
          var dx = b.x - pk[j][0], dy = b.y - pk[j][1];
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < bump && dist > 0.001) {
            var nx = dx / dist, ny = dy / dist;
            b.x = pk[j][0] + nx * bump; b.y = pk[j][1] + ny * bump;
            var vn = b.vx * nx + b.vy * ny;
            if (vn < 0) { b.vx -= 1.7 * vn * nx; b.vy -= 1.7 * vn * ny; }
          }
        }
        if (b.x < R) { b.x = R; } else if (b.x > W - R) { b.x = W - R; }
        if (b.y < R) { b.y = R; } else if (b.y > H - R) { b.y = H - R; }
      }
      for (i = 0; i < bodies.length; i++) {
        for (j = i + 1; j < bodies.length; j++) {
          var a = bodies[i], c = bodies[j];
          var ddx = c.x - a.x, ddy = c.y - a.y;
          var d2 = ddx * ddx + ddy * ddy;
          if (d2 < d * d && d2 > 0.0001) {
            var dd = Math.sqrt(d2), cx = ddx / dd, cy = ddy / dd;
            var ov = (d - dd) / 2;
            a.x -= cx * ov; a.y -= cy * ov; c.x += cx * ov; c.y += cy * ov;
            var rvn = (a.vx - c.vx) * cx + (a.vy - c.vy) * cy;
            if (rvn > 0) {
              var imp = (1 + ER) * rvn / 2;
              a.vx -= imp * cx; a.vy -= imp * cy; c.vx += imp * cx; c.vy += imp * cy;
            }
          }
        }
      }
    }

    function loop(ts) {
      var dt = (ts - last) / 1000;
      if (!(dt > 0)) { dt = 0.016; }
      if (dt > 0.033) { dt = 0.033; }
      last = ts;
      for (var s = 0; s < 3; s++) { advance(dt / 3); }
      render();
      if (anyMoving()) { raf = requestAnimationFrame(loop); } else { raf = 0; }
    }

    function kick() {
      if (raf) { return; }
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }

    function settle() {
      for (var i = 0; i < 900; i++) { advance(1 / 60); if (!anyMoving()) { break; } }
      render();
    }

    var vmax = d * 34;
    function impulse(b, vx, vy) {
      var sp = Math.sqrt(vx * vx + vy * vy);
      if (sp > vmax) { vx = vx / sp * vmax; vy = vy / sp * vmax; }
      b.vx = vx; b.vy = vy;
      if (reduce) { settle(); } else { kick(); }
    }

    /* cue stick drawing */
    function placeStick(ux, uy, dist) {
      var sw = stick.offsetWidth, sh = stick.offsetHeight;
      var ox = cue.x + ux * dist, oy = cue.y + uy * dist;
      var th = Math.atan2(-uy, -ux);
      stick.style.opacity = '1';
      stick.style.transform = 'translate(' + (ox - sw).toFixed(1) + 'px,' + (oy - sh / 2).toFixed(1) + 'px) rotate(' + th.toFixed(4) + 'rad)';
    }
    function hideStick() { stick.style.opacity = '0'; }
    function placeAim(ux, uy, power) {
      var ph = Math.atan2(-uy, -ux);
      aim.style.width = (d * (1.2 + power * 3.2)).toFixed(0) + 'px';
      aim.style.transform = 'translate(' + cue.x.toFixed(1) + 'px,' + cue.y.toFixed(1) + 'px) rotate(' + ph.toFixed(4) + 'rad)';
      aim.classList.add('on');
    }
    function hideAim() { aim.classList.remove('on'); }

    function animateStick(ux, uy, from, to, ms, done) {
      if (reduce || ms <= 0) { placeStick(ux, uy, to); if (done) { done(); } return; }
      var t0 = performance.now();
      function f(now) {
        var p = Math.min(1, (now - t0) / ms);
        var e = 1 - Math.pow(1 - p, 3);
        placeStick(ux, uy, from + (to - from) * e);
        if (p < 1) { requestAnimationFrame(f); } else if (done) { done(); }
      }
      requestAnimationFrame(f);
    }

    function strike(ux, uy, power, fromDist) {
      busy = true;
      hideAim();
      animateStick(ux, uy, fromDist, R + 2, 70, function () {
        impulse(cue, -ux * power * vmax, -uy * power * vmax);
        setTimeout(function () { hideStick(); busy = false; }, 160);
      });
    }

    /* scripted break */
    function doBreak() {
      if (busy) { return; }
      touched = true;
      busy = true;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      rack();
      render();
      hideAim();
      setChip('Nine flags, one table. Tap any ball to flick it.');
      var tx = bodies[0].x - cue.x, ty = bodies[0].y - cue.y;
      var len = Math.sqrt(tx * tx + ty * ty) || 1;
      tx /= len; ty /= len;
      var ang = (Math.random() - 0.5) * 0.08;
      var cs = Math.cos(ang), sn = Math.sin(ang);
      var tdx = tx * cs - ty * sn, tdy = tx * sn + ty * cs;
      var ux = -tdx, uy = -tdy;
      var back = R + d * 1.6;
      if (reduce) {
        busy = false;
        impulse(cue, tdx * vmax * 0.95, tdy * vmax * 0.95);
        return;
      }
      animateStick(ux, uy, R + 6, back, 420, function () {
        animateStick(ux, uy, back, R + 2, 80, function () {
          impulse(cue, tdx * vmax * 0.95, tdy * vmax * 0.95);
          setTimeout(function () { hideStick(); busy = false; }, 160);
        });
      });
    }

    /* drag to aim */
    var drag = null, aimState = null;
    var maxPull = d * 2.6;
    function pull(e) {
      var rect = felt.getBoundingClientRect();
      var vx = (e.clientX - rect.left) - cue.x, vy = (e.clientY - rect.top) - cue.y;
      var len = Math.sqrt(vx * vx + vy * vy);
      if (len < 8) { aimState = null; hideStick(); hideAim(); return; }
      var cl = Math.min(len, maxPull);
      var ux = vx / len, uy = vy / len;
      var power = cl / maxPull;
      aimState = { ux: ux, uy: uy, power: power, dist: R + 6 + cl };
      placeStick(ux, uy, aimState.dist);
      placeAim(ux, uy, power);
    }
    cueEl.addEventListener('pointerdown', function (e) {
      if (busy || cue.vx !== 0 || cue.vy !== 0) { return; }
      if (e.button && e.button !== 0) { return; }
      touched = true;
      drag = e.pointerId;
      try { cueEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      e.preventDefault();
      pull(e);
    });
    cueEl.addEventListener('pointermove', function (e) {
      if (drag === null || e.pointerId !== drag) { return; }
      pull(e);
    });
    function endDrag(e, cancelled) {
      if (drag === null || e.pointerId !== drag) { return; }
      drag = null;
      var st = aimState; aimState = null;
      if (!cancelled && st && st.power >= 0.1) {
        setChip('Nice shot. Tap a flag to flick it.');
        strike(st.ux, st.uy, st.power, st.dist);
      } else {
        hideStick(); hideAim();
      }
    }
    cueEl.addEventListener('pointerup', function (e) { endDrag(e, false); });
    cueEl.addEventListener('pointercancel', function (e) { endDrag(e, true); });
    cueEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doBreak(); }
    });
    if (brk) { brk.addEventListener('click', doBreak); }

    /* flick a flag */
    ballEls.forEach(function (el, i) {
      el.addEventListener('click', function (e) {
        touched = true;
        var b = bodies[i];
        var dx, dy;
        if (e.detail === 0 || (!e.clientX && !e.clientY)) {
          var r = Math.random() * Math.PI * 2; dx = Math.cos(r); dy = Math.sin(r);
        } else {
          var rect = felt.getBoundingClientRect();
          dx = b.x - (e.clientX - rect.left); dy = b.y - (e.clientY - rect.top);
          var l = Math.sqrt(dx * dx + dy * dy);
          if (l < 2) { var r2 = Math.random() * Math.PI * 2; dx = Math.cos(r2); dy = Math.sin(r2); }
          else { dx /= l; dy /= l; }
        }
        impulse(b, dx * d * 14, dy * d * 14);
        var nm = el.getAttribute('data-name');
        if (nm) { setChip(nm + '. Tap another, or hit Break.'); }
      });
    });

    /* resize */
    var rt = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        var nW = felt.clientWidth, nH = felt.clientHeight, nd = cueEl.offsetWidth;
        if (!(nW > 0 && nH > 0 && nd > 0)) { return; }
        var sx = nW / W, sy = nH / H, sd = nd / d;
        bodies.forEach(function (b) { b.x *= sx; b.y *= sy; b.vx *= sd; b.vy *= sd; });
        W = nW; H = nH; d = nd; R = d / 2; vmax = d * 34; maxPull = d * 2.6;
        render();
      }, 120);
    });

    rack();
    render();
    if (!reduce) {
      setTimeout(function () { if (!touched) { doBreak(); } }, 1100);
    }
  }

  /* ----------------------------------------------------------------- boot */
  function boot() {
    initFacts();
    initCountdown();
    initNav();
    initReveal();
    initEnter();
    initTable();
  }
  if (doc.readyState === 'loading') { doc.addEventListener('DOMContentLoaded', boot); } else { boot(); }
})();
