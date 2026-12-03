/* Noche Buena w07: snow globe. Shake, glass highlights, music-box key, countdown, hours, reserve wiring. */
(function () {
  'use strict';
  window.__nbOK = true;

  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var root = document.documentElement;

  /* ---------- scroll reveals ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    rv.forEach(function (el) { rio.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- nav ---------- */
  var burger = $('[data-burger]');
  var panel = $('[data-panel]');
  function closePanel() {
    if (!burger || !panel) return;
    panel.hidden = true;
    burger.setAttribute('aria-expanded', 'false');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') === 'true';
      if (open) { closePanel(); } else { panel.hidden = false; burger.setAttribute('aria-expanded', 'true'); }
    });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', closePanel); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) closePanel(); });
  }

  /* ---------- config fills ---------- */
  $$('[data-nb]').forEach(function (el) {
    var v = NB[el.getAttribute('data-nb')];
    if (v) el.textContent = v;
  });

  var nyDay = '';
  try { nyDay = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { nyDay = ''; }
  var hoursList = $('[data-hours]');
  if (hoursList && NB.hours && NB.hours.length) {
    hoursList.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      if (h.day === nyDay) li.className = 'today';
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(t); hoursList.appendChild(li);
    });
  }

  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var am = $('[data-apple]', maps), gm = $('[data-google]', maps);
    if (am) am.href = 'https://maps.apple.com/?q=' + q;
    if (gm) gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    ig.href = 'https://instagram.com/' + String(NB.instagram).replace(/^@/, '');
    ig.hidden = false;
  }

  /* ---------- reserve wiring ---------- */
  function showSoon(a) {
    var wrap = a.closest('[data-soonwrap]');
    var s = wrap ? $('.soon', wrap) : null;
    if (s) s.hidden = !s.hidden;
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.href = NB.reserveUrl; a.removeAttribute('target');
    } else if (a.hasAttribute('data-soon')) {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: large party or private event');
    } else {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });

  /* ---------- countdown ---------- */
  var oT = new Date(NB.openingDate).getTime();
  var cT = new Date(NB.closingDate).getTime();
  var cd = $('[data-cd]');
  var cdLabel = $('[data-cdlabel]');
  var cdDate = $('[data-opendate]');
  var statusEls = $$('[data-status]');
  var elD = $('[data-d]'), elH = $('[data-h]'), elM = $('[data-m]'), elS = $('[data-s]');
  var openText = '';
  try {
    openText = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(oT));
  } catch (e) { openText = ''; }
  function two(n) { return n < 10 ? '0' + n : String(n); }
  function tickCd() {
    var now = Date.now();
    var state = isNaN(oT) ? 'open' : (now < oT ? 'before' : ((isNaN(cT) || now < cT) ? 'open' : 'after'));
    if (state === 'before') {
      var diff = oT - now;
      if (elD) elD.textContent = two(Math.floor(diff / 864e5));
      if (elH) elH.textContent = two(Math.floor(diff % 864e5 / 36e5));
      if (elM) elM.textContent = two(Math.floor(diff % 36e5 / 6e4));
      if (elS) elS.textContent = two(Math.floor(diff % 6e4 / 1e3));
      if (cd) cd.hidden = false;
      if (cdLabel) cdLabel.textContent = 'Opening night';
      if (cdDate) cdDate.textContent = openText;
      statusEls.forEach(function (s) { s.textContent = openText ? 'Opening night: ' + openText : 'Opening night soon'; });
    } else if (state === 'open') {
      if (cd) cd.hidden = true;
      if (cdLabel) cdLabel.textContent = 'Now Open';
      if (cdDate) cdDate.textContent = 'Thursday to Sunday. Come on in.';
      statusEls.forEach(function (s) { s.textContent = 'Now Open'; });
    } else {
      if (cd) cd.hidden = true;
      if (cdLabel) cdLabel.textContent = 'See you next Navidad';
      if (cdDate) cdDate.textContent = 'Gracias for a beautiful season.';
      statusEls.forEach(function (s) { s.textContent = 'See you next Navidad'; });
    }
  }
  tickCd();
  setInterval(tickCd, 1000);

  /* ---------- snow globes ---------- */
  var globes = [];
  var raf = 0, last = 0;

  function sizeGlobe(g) {
    var w = Math.max(60, g.sphere.offsetWidth || 120);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    g.cv.width = Math.round(w * dpr);
    g.cv.height = Math.round(w * dpr);
    g.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.w = w;
  }
  function spawnTop(g, p) {
    var R = g.w / 2;
    p.x = R + (Math.random() * 2 - 1) * R * 0.35;
    p.y = R - R * (0.8 + Math.random() * 0.1);
    p.vx = 0; p.vy = 0; p.rest = 0;
  }
  function placeRest(g, p) {
    var R = g.w / 2;
    var gy = g.w * g.ground + Math.random() * g.w * 0.05;
    var dy = gy - R;
    var half = Math.sqrt(Math.max(0, R * R - dy * dy)) * 0.9;
    p.y = gy; p.x = R + (Math.random() * 2 - 1) * half;
    p.vx = 0; p.vy = 0; p.gv = gy;
    p.rest = 1500 + Math.random() * 6000;
  }
  function initGlobe(g) {
    g.p = [];
    for (var i = 0; i < g.n; i++) {
      var p = { x: 0, y: 0, vx: 0, vy: 0, r: 1 + Math.random() * 1.9, m: 0.6 + Math.random() * 0.8, ph: Math.random() * 6.28, w: 0.6 + Math.random() * 1.2, rest: 0, gv: 0 };
      if (RM || i % 2 === 0) { placeRest(g, p); } else { spawnTop(g, p); p.y += Math.random() * g.w * 0.6; }
      g.p.push(p);
    }
  }
  function stepGlobe(g, dt) {
    var w = g.w, R = w / 2, sc = w / 300, E = g.energy, air = 0;
    var t = performance.now() / 1000;
    var drag = Math.pow(0.985, dt);
    for (var i = 0; i < g.p.length; i++) {
      var p = g.p[i];
      if (p.rest > 0) {
        if (!RM) { p.rest -= dt * 16.7; if (p.rest <= 0) spawnTop(g, p); }
        continue;
      }
      air++;
      var dx = p.x - R, dy = p.y - R, d = Math.sqrt(dx * dx + dy * dy) || 1;
      if (E > 0.02) {
        var s = E * 0.03 * p.m * dt;
        p.vx += (-dy / d) * s + (Math.random() - 0.5) * E * 0.12 * dt;
        p.vy += (dx / d) * s + (Math.random() - 0.5) * E * 0.12 * dt - E * 0.006 * dt;
      }
      p.vy += 0.0045 * p.m * dt;
      p.vx *= drag; p.vy *= drag;
      if (!RM) p.x += Math.sin(t * p.w + p.ph) * 0.12 * dt * sc * (1 - Math.min(1, E));
      p.x += p.vx * dt * sc * 3; p.y += p.vy * dt * sc * 3;
      dx = p.x - R; dy = p.y - R; d = Math.sqrt(dx * dx + dy * dy) || 1;
      var lim = R - p.r * sc - 2;
      if (d > lim) {
        var nx = dx / d, ny = dy / d;
        p.x = R + nx * lim; p.y = R + ny * lim;
        var dot = p.vx * nx + p.vy * ny;
        if (dot > 0) { p.vx -= 1.5 * dot * nx; p.vy -= 1.5 * dot * ny; }
      }
      var gy = p.gv || (w * g.ground + 4);
      if (p.y >= gy && p.vy > -0.2) {
        placeRest(g, p);
      }
    }
    g.energy = E * Math.pow(0.99, dt);
    if (g.energy < 0.02) g.energy = 0;
    g.live = !RM || g.energy > 0 || air > 0;
  }
  function drawGlobe(g) {
    var ctx = g.ctx, sc = g.w / 300;
    ctx.clearRect(0, 0, g.w, g.w);
    ctx.fillStyle = 'rgba(255,255,255,0.93)';
    ctx.beginPath();
    for (var i = 0; i < g.p.length; i++) {
      var p = g.p[i], r = p.r * sc * 1.1;
      ctx.moveTo(p.x + r, p.y);
      ctx.arc(p.x, p.y, r, 0, 6.2832);
    }
    ctx.fill();
  }
  function tick(now) {
    var dt = Math.min(2.5, (now - last) / 16.667);
    last = now;
    var any = false;
    for (var i = 0; i < globes.length; i++) {
      var g = globes[i];
      if (!g.visible) continue;
      stepGlobe(g, dt);
      drawGlobe(g);
      if (g.live) any = true;
    }
    raf = any && !document.hidden ? requestAnimationFrame(tick) : 0;
  }
  function kick() {
    if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function wobble(g) {
    if (RM) return;
    g.sphere.classList.remove('shaking');
    void g.sphere.offsetWidth;
    g.sphere.classList.add('shaking');
  }
  function shake(g, power) {
    g.energy = Math.min(1.3, g.energy + power);
    for (var i = 0; i < g.p.length; i++) {
      var p = g.p[i];
      if (p.rest > 0) { p.rest = 0; p.vy = -(1.2 + Math.random() * 2.6); p.vx = (Math.random() - 0.5) * 2.4; p.y -= 3; }
      else { p.vx += (Math.random() - 0.5) * 1.6; p.vy += (Math.random() - 0.5) * 1.6; }
    }
    g.live = true;
    kick();
  }
  function shakeAllVisible(power) {
    globes.forEach(function (g) { if (g.visible) { shake(g, power); wobble(g); } });
  }

  var permAsked = false;
  function askMotion() {
    if (permAsked) return;
    permAsked = true;
    try {
      if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
        var r = DeviceMotionEvent.requestPermission();
        if (r && r.catch) r.catch(function () {});
      }
    } catch (e) { /* ignore */ }
  }

  $$('[data-globe]').forEach(function (el) {
    var sphere = $('.sphere', el), cv = $('canvas.flakes', el), hit = $('.hit', el);
    if (!sphere || !cv || !cv.getContext) return;
    var g = {
      el: el, sphere: sphere, cv: cv, ctx: cv.getContext('2d'),
      n: Math.min(parseInt(el.getAttribute('data-flakes'), 10) || 40, 120),
      ground: parseFloat(el.getAttribute('data-ground')) || 0.78,
      energy: 0, visible: false, live: true, w: 0, p: []
    };
    sizeGlobe(g); initGlobe(g); drawGlobe(g);
    globes.push(g);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          g.visible = e.isIntersecting;
          if (g.visible) { drawGlobe(g); kick(); }
        });
      }, { threshold: 0.05 }).observe(el);
    } else { g.visible = true; kick(); }

    if (hit) {
      var down = false, lx = 0, ly = 0;
      hit.addEventListener('click', function () { shake(g, 0.9); wobble(g); askMotion(); });
      hit.addEventListener('pointerdown', function (e) { down = true; lx = e.clientX; ly = e.clientY; });
      var up = function () { down = false; sphere.style.setProperty('--px', '0px'); sphere.style.setProperty('--py', '0px'); };
      hit.addEventListener('pointerup', up);
      hit.addEventListener('pointercancel', up);
      hit.addEventListener('pointerleave', up);
      hit.addEventListener('pointermove', function (e) {
        var rc = sphere.getBoundingClientRect();
        var nx = ((e.clientX - rc.left) / rc.width - 0.5) * 2;
        var ny = ((e.clientY - rc.top) / rc.height - 0.5) * 2;
        sphere.style.setProperty('--px', (nx * 12).toFixed(1) + 'px');
        sphere.style.setProperty('--py', (ny * 8).toFixed(1) + 'px');
        if (down) {
          var sp = Math.abs(e.clientX - lx) + Math.abs(e.clientY - ly);
          lx = e.clientX; ly = e.clientY;
          if (sp > 8) shake(g, Math.min(0.1, sp * 0.004));
        }
      });
    }
  });

  var rz = 0;
  window.addEventListener('resize', function () {
    clearTimeout(rz);
    rz = setTimeout(function () {
      globes.forEach(function (g) { sizeGlobe(g); initGlobe(g); drawGlobe(g); });
    }, 200);
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (raf) { cancelAnimationFrame(raf); raf = 0; } } else { kick(); }
  });

  /* glass highlights: slide with scroll and with tilt */
  var sTick = false;
  window.addEventListener('scroll', function () {
    if (sTick) return;
    sTick = true;
    requestAnimationFrame(function () {
      sTick = false;
      root.style.setProperty('--tilt', Math.sin(window.scrollY / 240).toFixed(3));
    });
  }, { passive: true });
  window.addEventListener('deviceorientation', function (e) {
    if (e.gamma == null) return;
    var v = Math.max(-1, Math.min(1, e.gamma / 35));
    root.style.setProperty('--tilt2', v.toFixed(3));
  });

  /* shake the phone */
  var lastMag = 0, lastShake = 0;
  window.addEventListener('devicemotion', function (e) {
    var a = e.accelerationIncludingGravity;
    if (!a) return;
    var m = Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0);
    var d = Math.abs(m - lastMag);
    lastMag = m;
    var now = Date.now();
    if (d > 28 && now - lastShake > 700) { lastShake = now; shakeAllVisible(0.85); }
  });

  /* ---------- music box key ---------- */
  var MEL = [[330,1],[330,1],[330,2],[330,1],[330,1],[330,2],[330,1],[392,1],[262,1.5],[294,0.5],[330,4],
             [349,1],[349,1],[349,1],[349,1],[349,1],[330,1],[330,1],[330,0.5],[330,0.5],[330,1],[294,1],[294,1],[330,1],[294,2],[392,2],[262,3]];
  var ac = null, playing = false, stopTimer = 0, swirlTimer = 0;
  var keys = $$('[data-key]');

  function setKeys(on) {
    keys.forEach(function (k) {
      k.classList.toggle('winding', on);
      k.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function note(f, t, d) {
    var o = ac.createOscillator(), o2 = ac.createOscillator(), gn = ac.createGain();
    o.type = 'sine'; o2.type = 'triangle';
    o.frequency.value = f; o2.frequency.value = f * 2;
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.exponentialRampToValueAtTime(0.16, t + 0.012);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.5);
    o.connect(gn); o2.connect(gn); gn.connect(ac.destination);
    o.start(t); o2.start(t); o.stop(t + d + 0.55); o2.stop(t + d + 0.55);
  }
  function stopMusic() {
    playing = false;
    clearTimeout(stopTimer); clearInterval(swirlTimer);
    setKeys(false);
    if (ac) { try { ac.close(); } catch (e) { /* ignore */ } ac = null; }
  }
  function startMusic() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { return; }
    try {
      ac = new AC();
      if (ac.state === 'suspended' && ac.resume) ac.resume();
      var beat = 0.3, t = ac.currentTime + 0.08;
      MEL.forEach(function (n) { note(n[0], t, n[1] * beat * 0.85); t += n[1] * beat; });
      var total = (t - ac.currentTime) * 1000;
      playing = true; setKeys(true);
      shakeAllVisible(0.5);
      swirlTimer = setInterval(function () { globes.forEach(function (g) { if (g.visible) shake(g, 0.22); }); }, 1300);
      stopTimer = setTimeout(stopMusic, total + 600);
    } catch (e) { stopMusic(); }
  }
  keys.forEach(function (k) {
    k.addEventListener('click', function () { if (playing) { stopMusic(); } else { startMusic(); } });
  });
})();
