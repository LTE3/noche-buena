/* Noche Buena x009: a lit dance floor.
   A fixed canvas of square floor tiles lights up under your finger and fades out.
   The nine flags are a 3x3 floor of their own: tap one and the light spreads. */
(function () {
  'use strict';
  window.__nbReady = true;
  var NB = window.NB || {};
  var D = document;
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var isHome = !!D.getElementById('hero');

  function q(s, r) { return (r || D).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fmt(d, o) {
    try { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: 'America/New_York' }, o)).format(d); }
    catch (e) { return ''; }
  }

  /* ---------- sound (off until the visitor taps a flag or the sound button) ---------- */
  var FREQ = [392, 440, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99, 880];
  var ac = null, audioOn = false;
  function ensureAudio() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; }
    }
    if (ac && ac.state === 'suspended') { try { ac.resume(); } catch (e2) { /* ignore */ } }
    return !!ac;
  }
  function note(i, vol) {
    if (!ac || !audioOn) return;
    try {
      var t = ac.currentTime, v = vol || 1;
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle'; o.frequency.value = FREQ[i % FREQ.length];
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.14 * v, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 1);
    } catch (e) { /* ignore */ }
  }
  function syncMute() {
    qa('[data-mute]').forEach(function (b) {
      b.setAttribute('aria-pressed', audioOn ? 'true' : 'false');
      b.textContent = audioOn ? 'Sound on' : 'Sound off';
    });
  }

  /* ---------- the floor ---------- */
  var PAL = [[179, 17, 31], [216, 40, 58], [140, 14, 28], [179, 17, 31], [232, 173, 72], [200, 60, 50]];
  var floor = null;
  function Floor(cv) {
    var ctx = cv.getContext && cv.getContext('2d');
    var W = 0, H = 0, S = 44, cols = 0, rows = 0, lv = null, col = null, dirty = true, tw = 0;
    function size() {
      if (!ctx) return;
      W = window.innerWidth; H = window.innerHeight;
      S = W >= 900 ? 56 : 44;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / S); rows = Math.ceil(H / S);
      lv = new Float32Array(cols * rows);
      col = new Uint8Array(cols * rows);
      for (var i = 0; i < col.length; i++) col[i] = ((i * 2654435761) >>> 7) % PAL.length;
      dirty = true;
    }
    function light(x, y, a) {
      if (!lv) return;
      var c = Math.floor(x / S), r = Math.floor(y / S);
      if (c < 0 || r < 0 || c >= cols || r >= rows) return;
      var i = r * cols + c;
      if (lv[i] < a) { lv[i] = a; dirty = true; }
    }
    function lightRect(rect, a) {
      var x0 = Math.floor(rect.left / S), x1 = Math.floor(rect.right / S);
      var y0 = Math.floor(rect.top / S), y1 = Math.floor(rect.bottom / S);
      for (var r = y0 - 1; r <= y1 + 1; r++) for (var c = x0 - 1; c <= x1 + 1; c++) {
        if (c < 0 || r < 0 || c >= cols || r >= rows) continue;
        var edge = (c < x0 || c > x1 || r < y0 || r > y1);
        var i = r * cols + c, v = edge ? a * 0.6 : a;
        if (lv[i] < v) { lv[i] = v; dirty = true; }
      }
    }
    function draw() {
      if (!ctx || !lv) return;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#24040a'; ctx.fillRect(0, 0, W, H);
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var i = r * cols + c, l = lv[i], x = c * S, y = r * S;
          if (l > 0.01) {
            var p = PAL[col[i]];
            ctx.fillStyle = 'rgba(' + p[0] + ',' + p[1] + ',' + p[2] + ',' + (0.1 + 0.62 * l).toFixed(3) + ')';
            ctx.fillRect(x + 1.5, y + 1.5, S - 3, S - 3);
            ctx.fillStyle = 'rgba(255,233,168,' + (0.22 * l).toFixed(3) + ')';
            ctx.fillRect(x + 1.5, y + 1.5, S - 3, 2);
          } else {
            ctx.fillStyle = (r + c) % 2 ? '#2b050b' : '#300610';
            ctx.fillRect(x + 1.5, y + 1.5, S - 3, S - 3);
          }
        }
      }
    }
    function step(dt) {
      var any = false, k = Math.exp(-dt / 520);
      for (var i = 0; i < lv.length; i++) {
        if (lv[i] > 0) { lv[i] *= k; if (lv[i] < 0.01) lv[i] = 0; any = true; }
      }
      if (any) dirty = true;
      if (!RM) {
        tw -= dt;
        if (tw <= 0) { tw = 520 + Math.random() * 520; light(Math.random() * W, Math.random() * H, 0.5); }
      }
      if (dirty) { draw(); dirty = any; }
    }
    return { size: size, light: light, lightRect: lightRect, step: step, draw: draw };
  }

  function startFloor() {
    var cv = q('[data-floor]');
    if (!cv) return;
    floor = Floor(cv);
    floor.size();
    floor.draw();
    window.addEventListener('resize', function () { floor.size(); floor.draw(); });

    function trail(x, y) {
      floor.light(x, y, 1);
      var s = window.innerWidth >= 900 ? 56 : 44;
      floor.light(x + s, y, 0.45); floor.light(x - s, y, 0.45);
      floor.light(x, y + s, 0.45); floor.light(x, y - s, 0.45);
    }
    window.addEventListener('pointermove', function (e) { trail(e.clientX, e.clientY); }, { passive: true });
    window.addEventListener('pointerdown', function (e) { trail(e.clientX, e.clientY); }, { passive: true });
    window.addEventListener('touchstart', function (e) {
      var t = e.touches[0]; if (t) trail(t.clientX, t.clientY);
    }, { passive: true });
    window.addEventListener('touchmove', function (e) {
      var t = e.touches[0]; if (t) trail(t.clientX, t.clientY);
    }, { passive: true });

    var last = performance.now();
    function frame(now) {
      var dt = now - last; last = now;
      if (dt > 100 || dt < 0) dt = 16;
      floor.step(dt);
      requestAnimationFrame(frame);
    }
    if (RM) {
      /* static: tiles light only where touched, and stay drawn once */
      window.addEventListener('pointerdown', function () { floor.step(0); }, { passive: true });
      setInterval(function () { floor.step(300); }, 300);
    } else requestAnimationFrame(frame);
  }

  /* ---------- countdown / status ---------- */
  function state() {
    var now = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    if (isNaN(o)) return { s: 'before', left: 0 };
    if (now < o) return { s: 'before', left: Math.floor((o - now) / 1000), date: new Date(o) };
    if (!isNaN(c) && now >= c) return { s: 'after', left: 0 };
    return { s: 'open', left: 0 };
  }
  function setCd(k, v) {
    qa('[data-cd="' + k + '"]').forEach(function (e) { var t = pad(v); if (e.textContent !== t) e.textContent = t; });
  }
  var lastStatus = '';
  function renderCountdown() {
    var st = state();
    if (st.s === 'before') {
      var s = st.left;
      setCd('d', Math.floor(s / 86400)); setCd('h', Math.floor(s % 86400 / 3600));
      setCd('m', Math.floor(s % 3600 / 60)); setCd('s', s % 60);
    }
    var txt;
    if (st.s === 'before') {
      var when = fmt(st.date, { weekday: 'long', month: 'long', day: 'numeric' });
      txt = isHome ? 'Opening night, ' + when : 'Opening Night • ' + when;
    } else if (st.s === 'open') txt = 'Now Open';
    else txt = 'See you next Navidad';
    if (txt !== lastStatus) {
      lastStatus = txt;
      qa('[data-status]').forEach(function (e) { e.textContent = txt; });
      qa('[data-cd-wrap]').forEach(function (e) { e.classList.toggle('off', st.s !== 'before'); });
    }
  }

  /* ---------- flag floor (3x3) ---------- */
  function flagFloor() {
    var tiles = qa('.ft'), cap = q('[data-cap]'), timers = [];
    function clear() {
      timers.forEach(function (t) { clearTimeout(t); }); timers = [];
      tiles.forEach(function (b) { b.classList.remove('lit'); b.classList.remove('near'); });
    }
    function tap(i) {
      clear();
      var r0 = Math.floor(i / 3), c0 = i % 3;
      tiles.forEach(function (b, j) {
        var d = Math.max(Math.abs(Math.floor(j / 3) - r0), Math.abs(j % 3 - c0));
        if (d === 0) { b.classList.add('lit'); return; }
        timers.push(setTimeout(function () { b.classList.add('near'); }, d * 110));
      });
      timers.push(setTimeout(clear, 1100));
      if (floor) {
        tiles.forEach(function (b, j) {
          var d = Math.max(Math.abs(Math.floor(j / 3) - r0), Math.abs(j % 3 - c0));
          timers.push(setTimeout(function () { floor.lightRect(b.getBoundingClientRect(), d === 0 ? 1 : 0.7); }, d * 110));
        });
      }
      note(i, 1);
    }
    tiles.forEach(function (b) {
      var i = parseInt(b.getAttribute('data-t'), 10) || 0;
      b.addEventListener('click', function () {
        ensureAudio(); if (ac) audioOn = true; syncMute();
        var img = b.querySelector('img');
        if (cap && img) cap.textContent = img.getAttribute('alt');
        tap(i);
      });
    });
    qa('[data-mute]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!audioOn) { ensureAudio(); audioOn = !!ac; } else audioOn = false;
        syncMute();
      });
    });
    syncMute();
  }

  /* ---------- splash ---------- */
  function splash() {
    renderCountdown();
    setInterval(renderCountdown, 1000);
    startFloor();
  }

  /* ---------- home ---------- */
  function home() {
    renderCountdown();
    setInterval(renderCountdown, 1000);

    var ul = q('[data-hours]');
    if (ul && NB.hours) {
      var today = fmt(new Date(), { weekday: 'long' });
      ul.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = D.createElement('li');
        li.className = 'hr' + (h.day === today ? ' today' : '');
        li.innerHTML = '<span class="d"></span><span class="t"></span>';
        li.querySelector('.d').textContent = h.day;
        li.querySelector('.t').textContent = h.time;
        ul.appendChild(li);
      });
    }
    var cl = q('[data-closed]');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;

    qa('[data-rlink]').forEach(function (a) { if (NB.reserveUrl) a.setAttribute('href', NB.reserveUrl); });
    function soon(a) {
      var c = a.closest('[data-card]'), s = c && c.querySelector('[data-soon]');
      if (s) s.hidden = false;
    }
    qa('[data-rcard]').forEach(function (a) {
      if (NB.reserveUrl) a.setAttribute('href', NB.reserveUrl);
      else a.addEventListener('click', function (e) { e.preventDefault(); soon(a); });
    });
    qa('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); return; }
      if (a.getAttribute('data-inquire') === 'card') a.addEventListener('click', function (e) { e.preventDefault(); soon(a); });
    });

    var v = q('[data-venue]'), ad = q('[data-address]'), ar = q('[data-area]');
    if (v && NB.venue) v.textContent = NB.venue;
    if (ad && NB.address) ad.textContent = NB.address;
    if (ar && NB.area) ar.textContent = NB.area;
    if (NB.mapsQuery) {
      var enc = encodeURIComponent(NB.mapsQuery);
      var ap = q('[data-map="apple"]'), go = q('[data-map="google"]');
      if (ap) { ap.href = 'https://maps.apple.com/?q=' + enc; ap.hidden = false; }
      if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + enc; go.hidden = false; }
    }
    var ig = q('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }

    var burger = q('[data-burger]'), panel = q('[data-panel]');
    function closeMenu() {
      if (!panel || !burger) return;
      panel.hidden = true; burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu');
    }
    if (burger && panel) {
      burger.addEventListener('click', function () {
        var open = panel.hidden;
        panel.hidden = !open;
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      });
      qa('a', panel).forEach(function (a) { a.addEventListener('click', closeMenu); });
      D.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
      window.addEventListener('resize', function () { if (window.innerWidth >= 900) closeMenu(); });
    }

    /* reveals: each block fades up, and lights the floor under it */
    var targets = qa('[data-r]');
    function show(el, delay) {
      el.style.transitionDelay = delay + 'ms';
      el.classList.add('in');
      setTimeout(function () { el.style.transitionDelay = ''; }, delay + 900);
      if (floor && !RM) floor.lightRect(el.getBoundingClientRect(), 0.55);
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        var k = 0;
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          io.unobserve(en.target);
          show(en.target, k++ * 60);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      targets.forEach(function (e) { io.observe(e); });
    } else targets.forEach(function (e) { e.classList.add('in'); });

    startFloor();
    flagFloor();
  }

  if (isHome) home(); else splash();
})();
