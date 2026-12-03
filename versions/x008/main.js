/* Noche Buena x008: a music box.
   A brass cylinder with pins turns; each pin plucks a comb tooth (a flag);
   a tiny dancer spins faster the more the spring is wound. */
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

  /* ---------- the tune: nine lanes, one per flag. Pairs of [lane, length in eighths]. ---------- */
  var MEL = [
    [4,3],[5,1],[4,2],[2,6], [4,3],[5,1],[4,2],[2,6],
    [8,4],[8,2],[6,6], [7,4],[7,2],[4,6],
    [5,4],[5,2],[7,3],[6,1],[5,2], [4,3],[5,1],[4,2],[2,6],
    [5,4],[5,2],[7,3],[6,1],[5,2], [4,3],[5,1],[4,2],[2,6],
    [8,4],[8,2],[8,3],[8,1],[6,6], [7,4],[7,2],[7,3],[4,1],[2,2],[4,4],
    [3,6],[1,3],[0,9]
  ];
  var NOTES = [], LOOP = 0;
  (function () {
    var t = 0;
    for (var i = 0; i < MEL.length; i++) { NOTES.push({ lane: MEL[i][0], t: t }); t += MEL[i][1]; }
    LOOP = t + 6;
  })();
  var FREQ = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5, 1174.66];

  /* ---------- audio ---------- */
  var ac = null, audioOn = false;
  function ensureAudio() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; }
    }
    if (ac && ac.state === 'suspended') { try { ac.resume(); } catch (e2) { /* ignore */ } }
    return !!ac;
  }
  function note(lane, vol) {
    if (!ac || !audioOn) return;
    try {
      var t = ac.currentTime, f = FREQ[lane] || 660, v = vol || 1;
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.15 * v, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 1.5);
      var o2 = ac.createOscillator(), g2 = ac.createGain();
      o2.type = 'sine'; o2.frequency.value = f * 2.76;
      g2.gain.setValueAtTime(0.0001, t);
      g2.gain.exponentialRampToValueAtTime(0.045 * v, t + 0.003);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o2.connect(g2); g2.connect(ac.destination); o2.start(t); o2.stop(t + 0.4);
    } catch (e) { /* ignore */ }
  }
  function syncMute() {
    qa('[data-mute]').forEach(function (b) {
      b.setAttribute('aria-pressed', audioOn ? 'true' : 'false');
      b.textContent = audioOn ? 'Sound on' : 'Sound off';
    });
  }

  /* ---------- the dancer ---------- */
  var dN = 0, dancers = [];
  function dancerSVG() {
    var n = ++dN;
    return '<svg viewBox="0 0 100 170" aria-hidden="true"><defs>' +
      '<linearGradient id="sk' + n + '" x1="0" x2="1"><stop offset="0" stop-color="#E8394D"/><stop offset=".55" stop-color="#B3111F"/><stop offset="1" stop-color="#6a0814"/></linearGradient>' +
      '<linearGradient id="gd' + n + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3C8"/><stop offset=".5" stop-color="#E8AD48"/><stop offset="1" stop-color="#A86A1E"/></linearGradient></defs>' +
      '<g class="fig">' +
      '<path d="M44 128 L42 156 M56 128 L58 156" stroke="#E8B58C" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="41" cy="158" rx="7" ry="3.2" fill="url(#gd' + n + ')"/><ellipse cx="59" cy="158" rx="7" ry="3.2" fill="url(#gd' + n + ')"/>' +
      '<path d="M42 76 C30 92 12 112 7 134 Q19 142 28 134 Q38 144 50 135 Q62 144 72 134 Q81 142 93 134 C88 112 70 92 58 76 Z" fill="url(#sk' + n + ')"/>' +
      '<path d="M50 80 C46 100 40 118 36 136 M50 80 C54 100 60 118 64 136 M44 80 C34 100 24 118 18 135 M56 80 C66 100 76 118 82 135" stroke="rgba(255,255,255,.17)" stroke-width="1.6" fill="none"/>' +
      '<path d="M10 124 Q22 132 30 124 Q40 134 50 125 Q60 134 70 124 Q78 132 90 124" stroke="rgba(255,233,168,.55)" stroke-width="1.6" fill="none"/>' +
      '<path d="M7 134 Q19 142 28 134 Q38 144 50 135 Q62 144 72 134 Q81 142 93 134" stroke="url(#gd' + n + ')" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
      '<path d="M41 52 Q50 57 59 52 L58 78 Q50 82 42 78 Z" fill="#B3111F" stroke="url(#gd' + n + ')" stroke-width="1.6"/>' +
      '<rect x="41" y="74" width="18" height="5" rx="2" fill="url(#gd' + n + ')"/>' +
      '<path d="M58 54 C71 48 78 34 71 16" stroke="#E8B58C" stroke-width="4.6" fill="none" stroke-linecap="round"/><circle cx="71" cy="14" r="2.8" fill="#E8B58C"/>' +
      '<path d="M42 54 C30 64 22 82 17 100" stroke="#E8B58C" stroke-width="4.6" fill="none" stroke-linecap="round"/><circle cx="17" cy="101" r="2.8" fill="#E8B58C"/>' +
      '<rect x="47" y="44" width="6" height="9" rx="2" fill="#E8B58C"/>' +
      '<g data-faceb><circle cx="50" cy="35" r="10.6" fill="#2a1210"/></g>' +
      '<g data-facef><circle cx="50" cy="35" r="9.6" fill="#EDBE98"/><path d="M40.2 33 Q50 19 59.8 33 Q54 27.5 50 28 Q46 27.5 40.2 33Z" fill="#2a1210"/><circle cx="46.4" cy="36.5" r="1" fill="#3a1a14"/><circle cx="53.6" cy="36.5" r="1" fill="#3a1a14"/><path d="M47.4 40.6 Q50 42.8 52.6 40.6" stroke="#B3111F" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>' +
      '<circle cx="50" cy="22.5" r="6" fill="#2a1210"/>' +
      '<circle cx="59" cy="24" r="4.2" fill="#D8283A"/><circle cx="59" cy="24" r="1.6" fill="#FFE9A8"/>' +
      '</g></svg>';
  }
  function mountDancers() {
    qa('[data-dancer]').forEach(function (box) {
      box.innerHTML = dancerSVG();
      var fig = box.querySelector('.fig');
      if (fig) dancers.push({ box: box, fig: fig, mode: box.getAttribute('data-mode') || 'spin', face: 'front', c: 2 });
    });
  }
  function applyDancer(d, theta) {
    var c = Math.cos(theta);
    if (Math.abs(c) < 0.05) c = c < 0 ? -0.05 : 0.05;
    if (Math.abs(c - d.c) < 0.004) return;
    d.c = c;
    d.fig.setAttribute('transform', 'translate(50 0) scale(' + c.toFixed(3) + ' 1) translate(-50 0)');
    var f = c >= 0 ? 'front' : 'back';
    if (f !== d.face) { d.face = f; d.box.setAttribute('data-face', f); }
  }

  /* ---------- the cylinder (canvas) ---------- */
  var THC = 1.1, KTH = 0.2;
  function laneX(i, W) { return (0.09 + 0.1025 * i) * W; }
  function Roll(cv) {
    var ctx = cv.getContext && cv.getContext('2d');
    var W = 0, H = 0, Hc = 0, cyl = null;
    var amp = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    var flash = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    function size() {
      var r = cv.getBoundingClientRect();
      if (!r.width || !r.height || !ctx) return false;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height; Hc = H - 15;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cyl = null;
      return true;
    }
    function draw(T, now) {
      if (!ctx || !W) return;
      var cy = Hc / 2, R = Hc / 2;
      ctx.clearRect(0, 0, W, H);
      if (!cyl) {
        cyl = ctx.createLinearGradient(0, 0, 0, Hc);
        cyl.addColorStop(0, '#4a2c0c'); cyl.addColorStop(0.16, '#a8741e'); cyl.addColorStop(0.4, '#f3cf78');
        cyl.addColorStop(0.5, '#fff2bf'); cyl.addColorStop(0.64, '#d9a441'); cyl.addColorStop(0.86, '#8a5a18'); cyl.addColorStop(1, '#4a2c0c');
      }
      ctx.fillStyle = cyl; ctx.fillRect(0, 0, W, Hc);
      ctx.strokeStyle = 'rgba(70,36,6,.2)'; ctx.lineWidth = 1; ctx.beginPath();
      for (var g = 0; g <= 9; g++) { var gx = Math.round((0.09 + 0.1025 * (g - 0.5)) * W) + 0.5; ctx.moveTo(gx, 0); ctx.lineTo(gx, Hc); }
      ctx.stroke();
      var yc = cy + R * Math.sin(THC);
      var base = Math.floor(T / LOOP) * LOOP;
      for (var k = -1; k <= 1; k++) {
        for (var n = 0; n < NOTES.length; n++) {
          var dt = base + k * LOOP + NOTES[n].t - T;
          if (dt < -0.9 || dt > 13) continue;
          var th = THC - dt * KTH;
          if (th < -1.45) continue;
          var x = laneX(NOTES[n].lane, W), y = cy + R * Math.sin(th);
          var sc = Math.max(0.35, Math.cos(th));
          var r = 2.7;
          var hot = dt < 0.25 && dt > -0.5;
          ctx.fillStyle = 'rgba(40,18,4,.45)';
          ctx.beginPath(); ctx.ellipse(x + 1.3, y + 1.6 * sc, r, r * sc, 0, 0, 6.2832); ctx.fill();
          ctx.fillStyle = hot ? '#ffffff' : '#fff4cc';
          ctx.beginPath(); ctx.ellipse(x, y, r, r * sc, 0, 0, 6.2832); ctx.fill();
          ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = 1; ctx.stroke();
        }
      }
      /* shade the far edge so it reads as a drum */
      var sh = ctx.createLinearGradient(0, 0, 0, Hc * 0.3);
      sh.addColorStop(0, 'rgba(30,10,2,.45)'); sh.addColorStop(1, 'rgba(30,10,2,0)');
      ctx.fillStyle = sh; ctx.fillRect(0, 0, W, Hc * 0.3);
      /* comb */
      ctx.fillStyle = '#6e430f'; ctx.fillRect(0, H - 6, W, 6);
      for (var i = 0; i < 9; i++) {
        var tx = laneX(i, W), wob = amp[i] * Math.sin(now * 0.06 + i) * 2.6;
        ctx.beginPath();
        ctx.moveTo(tx - 3 + wob, yc + 1); ctx.lineTo(tx + 3 + wob, yc + 1); ctx.lineTo(tx + 3, H - 3); ctx.lineTo(tx - 3, H - 3); ctx.closePath();
        var tg = ctx.createLinearGradient(tx - 3, 0, tx + 3, 0);
        tg.addColorStop(0, '#B97A22'); tg.addColorStop(0.45, '#FFF0B8'); tg.addColorStop(1, '#C98A32');
        ctx.fillStyle = tg; ctx.fill();
        if (flash[i] > 0.02) {
          ctx.fillStyle = 'rgba(255,243,200,' + (flash[i] * 0.8).toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(tx, yc, 6 + 6 * (1 - flash[i]), 0, 6.2832); ctx.fill();
        }
      }
    }
    function pluck(i, a) { amp[i] = a; flash[i] = 1; }
    function decay(dt) {
      var f = Math.exp(-dt / 260), f2 = Math.exp(-dt / 160);
      for (var i = 0; i < 9; i++) { amp[i] *= f; flash[i] *= f2; }
    }
    return { size: size, draw: draw, pluck: pluck, decay: decay };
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

  /* ---------- shared engine ---------- */
  var wound = 0, boost = 0, T = 1.5, thetaS = 0, thetaN = 0, nextIdx = 0, nextLoop = 0;
  var roll = null, flags = [], keyAngle = 0, capEl = null;
  var drum = null, lastScroll = 0, lastDrum = -1;

  function advancePointer() {
    /* put the pointer on the first note not yet played */
    nextLoop = Math.floor(T / LOOP);
    nextIdx = 0;
    while (nextIdx < NOTES.length && nextLoop * LOOP + NOTES[nextIdx].t < T) nextIdx++;
    if (nextIdx >= NOTES.length) { nextIdx = 0; nextLoop++; }
  }
  function ring(lane, silent) {
    if (roll) roll.pluck(lane, 1);
    if (flags[lane]) flags[lane].amp = 1;
    if (!silent) note(lane, 1);
  }
  function wind() {
    ensureAudio();
    audioOn = !!ac;
    wound = 1; boost = Math.max(boost, 0.9);
    keyAngle += 180;
    qa('[data-keyart]').forEach(function (g) { g.style.transform = 'rotate(' + keyAngle + 'deg)'; });
    syncMute();
  }
  function spin() { boost = 1; }

  function bindControls() {
    qa('[data-key]').forEach(function (b) { b.addEventListener('click', wind); });
    qa('[data-spin]').forEach(function (b) { b.addEventListener('click', spin); });
    qa('[data-mute]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!audioOn) { ensureAudio(); audioOn = !!ac; } else audioOn = false;
        syncMute();
      });
    });
    qa('.cf').forEach(function (b) {
      var lane = parseInt(b.getAttribute('data-lane'), 10) || 0;
      flags[lane] = { el: b, amp: 0 };
      b.addEventListener('click', function () {
        ensureAudio(); if (ac) audioOn = true; syncMute();
        ring(lane, false);
        var img = b.querySelector('img');
        if (capEl && img) capEl.textContent = img.getAttribute('alt');
        if (RM && roll) roll.draw(T, performance.now());
      });
    });
  }

  function frameLoop() {
    var last = performance.now();
    function frame(now) {
      var dt = now - last; last = now;
      if (dt > 100 || dt < 0) dt = 16;
      wound = Math.max(0, wound - dt / 50000);
      boost *= Math.exp(-dt / 1400);
      var speed = 0.38 + 0.62 * wound;
      T += dt / 1000 * 3 * speed;
      thetaS += 6.2832 * (0.2 + 0.45 * wound + 2.2 * boost) * dt / 1000;
      var sy = window.pageYOffset || 0, dy = Math.abs(sy - lastScroll); lastScroll = sy;
      thetaN += 6.2832 * (0.28 * dt / 1000 + Math.min(dy, 120) * 0.02);
      /* pluck every pin that reached the comb */
      var guard = 0;
      while (guard++ < 6 && nextLoop * LOOP + NOTES[nextIdx].t <= T) {
        ring(NOTES[nextIdx].lane, !(audioOn && wound > 0.03));
        nextIdx++;
        if (nextIdx >= NOTES.length) { nextIdx = 0; nextLoop++; }
      }
      if (nextLoop * LOOP < T - LOOP * 1.5) advancePointer();
      if (roll) { roll.decay(dt); roll.draw(T, now); }
      for (var i = 0; i < flags.length; i++) {
        var f = flags[i]; if (!f) continue;
        if (f.amp > 0.02) {
          f.amp *= Math.exp(-dt / 420);
          var a = f.amp * 13 * Math.sin(now * 0.021 + i);
          f.el.style.transform = 'rotate(' + a.toFixed(2) + 'deg) scale(' + (1 + 0.06 * f.amp).toFixed(3) + ')';
        } else if (f.amp !== 0) { f.amp = 0; f.el.style.transform = ''; }
      }
      for (var j = 0; j < dancers.length; j++) applyDancer(dancers[j], dancers[j].mode === 'scroll' ? thetaN : thetaS);
      if (drum) {
        var off = -((sy * 1.4) % 48);
        if (off !== lastDrum) { lastDrum = off; drum.style.transform = 'translateY(' + off.toFixed(1) + 'px)'; }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    D.addEventListener('visibilitychange', function () { last = performance.now(); });
  }

  function startEngine() {
    mountDancers();
    var cv = q('[data-roll]');
    roll = cv ? Roll(cv) : null;
    capEl = q('[data-cap]');
    drum = q('[data-drum]');
    bindControls();
    syncMute();
    if (roll) roll.size();
    window.addEventListener('resize', function () { if (roll && roll.size() && RM) roll.draw(T, 0); });
    if (RM) {
      dancers.forEach(function (d) { applyDancer(d, 0.3); });
      if (roll) { roll.size(); roll.draw(T, 0); }
      /* canvas can have zero size until fonts/layout settle */
      setTimeout(function () { if (roll && roll.size()) roll.draw(T, 0); }, 400);
      return;
    }
    advancePointer();
    frameLoop();
  }

  /* ---------- splash ---------- */
  function splash() {
    renderCountdown();
    setInterval(renderCountdown, 1000);
    startEngine();
  }

  /* ---------- home ---------- */
  function parseHour() { return 0; }
  function home() {
    renderCountdown();
    setInterval(renderCountdown, 1000);

    /* hours */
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

    /* reserve + inquire */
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

    /* location */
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

    /* menu */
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

    /* reveals + a soft chime as each track arrives */
    var targets = qa('[data-r]');
    var chimeLane = { 0: 4, 1: 2, 2: 5, 3: 7 }, pistaN = 0;
    function show(el, delay) {
      el.style.transitionDelay = delay + 'ms';
      el.classList.add('in');
      setTimeout(function () { el.style.transitionDelay = ''; }, delay + 900);
      if (el.classList.contains('pista')) {
        var lane = chimeLane[pistaN % 4]; pistaN++;
        if (audioOn && !RM) note(lane, 0.6);
      }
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

    startEngine();
  }

  if (isHome) home(); else splash();
})();
