/* Noche Buena | w50 | Caleidoscopio: mirrored ruby glass and gold shards */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* ---------------- kaleidoscope engine ---------------- */
  var PAL = ['#5a0614', '#7a0a1e', '#8f0f26', '#b3162a', '#c4182f', '#e63a4c', '#ff6b78', '#e3b04c', '#f6d98a', '#fff0bd', '#a8701c', '#3a0610'];
  function mulberry(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var tilt = { x: 0, y: 0, tx: 0, ty: 0 };

  function Kal(canvas, o) {
    this.cv = canvas;
    this.cx = canvas.getContext('2d');
    this.o = o;
    this.N = o.segs;
    this.W = Math.PI * 2 / this.N;
    this.rng = mulberry(o.seed || 7);
    this.sh = [];
    this.spin = 0; this.spinT = 0;
    this.band = -1;
    this.on = true;
    this.pts = new Float32Array(o.count * 8);
    var i;
    for (i = 0; i < o.count; i++) { this.sh.push(this.make()); }
    this.size();
  }
  Kal.prototype.make = function () {
    var r = this.rng, W = this.W, p = r(), c;
    if (p < 0.55) { c = Math.floor(r() * 7); } else if (p < 0.86) { c = 7 + Math.floor(r() * 4); } else { c = r() < 0.5 ? 9 : 11; }
    var rr = 0.06 + r() * 0.92, aa = r() * W;
    return { r: rr, a: aa, tr: rr, ta: aa, s: 0.06 + r() * 0.16, n: r() < 0.5 ? 3 : 4, rot: r() * 6.28, c: c, ph: r() * 6.28, sp: 0.15 + r() * 0.4, st: r() < 0.3 };
  };
  Kal.prototype.size = function () {
    var cv = this.cv, o = this.o, w, h;
    if (o.fixed) {
      w = Math.max(160, Math.round(window.innerWidth * o.scale));
      h = Math.max(160, Math.round(window.innerHeight * o.scale));
    } else {
      var r = cv.getBoundingClientRect();
      var d = Math.min(window.devicePixelRatio || 1, 2) * o.scale;
      w = Math.max(120, Math.round(r.width * d)); h = Math.max(120, Math.round(r.height * d));
    }
    cv.width = w; cv.height = h;
  };
  Kal.prototype.reshuffle = function () {
    var r = this.rng, W = this.W;
    this.sh.forEach(function (s) { s.tr = 0.06 + r() * 0.92; s.ta = r() * W; });
  };
  Kal.prototype.twist = function () {
    this.spinT += Math.PI / 3;
    this.reshuffle();
  };
  Kal.prototype.draw = function (t, sy) {
    var x = this.cx, cv = this.cv, o = this.o, w = cv.width, h = cv.height, N = this.N, W = this.W, sh = this.sh, i, k;
    var R = o.fixed ? Math.hypot(w, h) / 2 : w / 2;
    var band = Math.floor(sy / 650);
    if (band !== this.band) { if (this.band !== -1) { this.reshuffle(); } this.band = band; }
    this.spin += (this.spinT - this.spin) * 0.06;
    var rot = t * (o.speed || 0.03) + sy * 0.0011 + this.spin + tilt.x * 0.5;
    var pts = this.pts;
    for (i = 0; i < sh.length; i++) {
      var s = sh[i];
      s.r += (s.tr - s.r) * 0.035; s.a += (s.ta - s.a) * 0.035;
      var rr = (s.r + 0.05 * Math.sin(t * s.sp + s.ph)) * R * (o.reach || 1);
      var aa = s.a + 0.05 * Math.cos(t * s.sp * 0.8 + s.ph);
      var px = Math.cos(aa) * rr, py = Math.sin(aa) * rr;
      var sz = s.s * R * (1 + 0.22 * Math.sin(t * s.sp * 1.3 + s.ph)), rt = s.rot + t * 0.12 * s.sp, b = i * 8, v;
      for (v = 0; v < s.n; v++) {
        var ang = rt + v * (Math.PI * 2 / s.n), rad = sz * (v % 2 ? 0.55 : 1);
        pts[b + v * 2] = px + Math.cos(ang) * rad;
        pts[b + v * 2 + 1] = py + Math.sin(ang) * rad;
      }
    }
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = 1;
    x.fillStyle = o.base || '#2a0508';
    x.fillRect(0, 0, w, h);
    x.translate(w / 2 + tilt.x * R * 0.05, h / 2 + tilt.y * R * 0.05);
    x.rotate(rot);
    for (k = 0; k < N; k++) {
      x.save();
      if (k & 1) { x.rotate((k + 1) * W); x.scale(1, -1); } else { x.rotate(k * W); }
      x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R * 1.1, 0, W); x.closePath(); x.clip();
      x.globalAlpha = o.alpha;
      for (i = 0; i < sh.length; i++) {
        var q = sh[i], bb = i * 8, n = q.n, j;
        x.fillStyle = PAL[q.c];
        x.beginPath();
        x.moveTo(pts[bb], pts[bb + 1]);
        for (j = 1; j < n; j++) { x.lineTo(pts[bb + j * 2], pts[bb + j * 2 + 1]); }
        x.closePath();
        x.fill();
        if (q.st) { x.strokeStyle = 'rgba(255,240,189,.35)'; x.lineWidth = Math.max(1, R * 0.004); x.stroke(); }
      }
      x.restore();
    }
    x.setTransform(1, 0, 0, 1, 0, 0);
  };

  var engines = [];
  var bgCv = $('#bgK');
  if (bgCv && bgCv.getContext) {
    var bright = bgCv.getAttribute('data-level') === 'splash';
    engines.push(new Kal(bgCv, { segs: 12, count: bright ? 22 : 16, alpha: bright ? 0.9 : 0.75, scale: 0.5, fixed: true, seed: 11, speed: 0.03 }));
  }
  var discCv = $('#discK');
  var disc = null;
  if (discCv && discCv.getContext) {
    disc = new Kal(discCv, { segs: 10, count: 15, alpha: 0.92, scale: 1, fixed: false, seed: 23, speed: 0.05, reach: 1 });
    engines.push(disc);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { disc.on = es[0].isIntersecting; }).observe(discCv);
    }
  }

  /* ring, lens spin */
  var ringRot = $('#ringRot');
  var glass = $('#glass');
  var ringT = 0, ringC = 0, lastRing = null;
  var lensFaces = $$('.lens');
  var lensBase = lensFaces.map(function () { return 0; });
  var lensOn = lensFaces.map(function () { return true; });
  if ('IntersectionObserver' in window) {
    var lio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { var ix = lensFaces.indexOf(en.target); if (ix > -1) { lensOn[ix] = en.isIntersecting; } });
    });
    lensFaces.forEach(function (l) { lio.observe(l); });
  }

  var last = 0, t0 = performance.now(), running = false;
  function frame(ts) {
    running = true;
    if (document.hidden) { running = false; return; }
    if (ts - last >= 33) {
      last = ts;
      tilt.x += (tilt.tx - tilt.x) * 0.08; tilt.y += (tilt.ty - tilt.y) * 0.08;
      var t = (ts - t0) / 1000, sy = window.pageYOffset || 0;
      engines.forEach(function (e) { if (e.on) { e.draw(t, sy); } });
      if (ringRot) {
        ringC += (ringT - ringC) * 0.08;
        var deg = (ringC + sy * 0.06).toFixed(2);
        if (deg !== lastRing) { ringRot.style.setProperty('--rot', deg + 'deg'); lastRing = deg; }
      }
      lensFaces.forEach(function (l, ix) {
        if (!lensOn[ix]) { return; }
        var f1 = l.firstElementChild, f2 = f1 && f1.nextElementSibling;
        var a = lensBase[ix] + sy * 0.05 + t * 3;
        if (f1) { f1.style.transform = 'rotate(' + a.toFixed(1) + 'deg)'; }
        if (f2) { f2.style.transform = 'rotate(' + (-a * 1.4).toFixed(1) + 'deg)'; }
      });
    }
    requestAnimationFrame(frame);
  }
  function start() { if (!running && !reduce) { requestAnimationFrame(frame); } }
  function stillFrame() {
    var sy = window.pageYOffset || 0;
    engines.forEach(function (e) { e.draw(4, sy); });
  }
  engines.forEach(function (e) { if (reduce) { e.draw(4, 0); } });
  if (!reduce) { start(); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { start(); } });

  var rz = 0;
  window.addEventListener('resize', function () {
    clearTimeout(rz);
    rz = setTimeout(function () {
      engines.forEach(function (e) { e.size(); });
      if (reduce) { stillFrame(); }
    }, 200);
  });

  /* tilt and pointer */
  window.addEventListener('deviceorientation', function (e) {
    if (e.gamma == null || e.beta == null) { return; }
    tilt.tx = Math.max(-1, Math.min(1, e.gamma / 40));
    tilt.ty = Math.max(-1, Math.min(1, (e.beta - 45) / 40));
  });
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') { return; }
    tilt.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    tilt.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  /* twist on tap */
  function twistAll() {
    engines.forEach(function (e) { e.twist(); });
    ringT += 40;
    if (reduce) { engines.forEach(function (e) { e.draw(4, window.pageYOffset || 0); }); }
  }
  if (glass) { glass.addEventListener('click', twistAll); }
  $$('.lens').forEach(function (l, ix) {
    l.addEventListener('click', function () {
      lensBase[ix] += 90;
      engines.forEach(function (e) { e.twist(); });
    });
  });
  var splash = $('#splash');
  if (splash) {
    splash.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a,button')) { return; }
      twistAll();
    });
  }
  var enter = $('#enter');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) { return; }
      e.preventDefault();
      twistAll(); twistAll();
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, reduce ? 0 : 520);
    });
  }

  /* ---------------- reveals ---------------- */
  var targets = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------------- countdown / status ---------------- */
  function fmtDate(d) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d);
    } catch (e) { return d.toDateString(); }
  }
  var open = new Date(NB.openingDate || ''), close = new Date(NB.closingDate || '');
  var cd = $('#cd'), label = $('#cdLabel'), when = $('#when'), status = $('#status');
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function tick() {
    if (document.hidden || isNaN(open.getTime())) { return; }
    var now = new Date(), ms = open - now;
    if (ms > 0) {
      var s = Math.floor(ms / 1000);
      var vals = { d: Math.floor(s / 86400), h: pad(Math.floor(s % 86400 / 3600)), m: pad(Math.floor(s % 3600 / 60)), s: pad(s % 60) };
      if (cd) { cd.hidden = false; $$('[data-u]', cd).forEach(function (b) { b.textContent = vals[b.getAttribute('data-u')]; }); }
      if (label) { label.textContent = 'Opening Night'; }
      if (when) { when.textContent = fmtDate(open) + ' (New York time)'; }
      if (status) { status.textContent = 'Opening night: ' + fmtDate(open); }
    } else if (!isNaN(close.getTime()) && now < close) {
      if (cd) { cd.hidden = true; }
      if (label) { label.textContent = 'Now Open'; }
      if (when) { when.textContent = 'La casa is open. Thursday to Sunday.'; }
      if (status) { status.textContent = 'Now Open'; }
    } else {
      if (cd) { cd.hidden = true; }
      if (label) { label.textContent = 'See you next Navidad'; }
      if (when) { when.textContent = 'Gracias for a beautiful season.'; }
      if (status) { status.textContent = 'See you next Navidad'; }
    }
  }
  tick();
  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', tick);

  /* ---------------- nav menu ---------------- */
  var burger = $('#burger'), menu = $('#menu');
  function setMenu(openIt) {
    if (!burger || !menu) { return; }
    burger.setAttribute('aria-expanded', openIt ? 'true' : 'false');
    burger.setAttribute('aria-label', openIt ? 'Close menu' : 'Open menu');
    menu.hidden = !openIt;
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); } });
  }

  /* ---------------- reserve wiring ---------------- */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else if (a.getAttribute('data-reserve') === 'card') {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var s = a.parentNode.parentNode.querySelector('.soon');
        if (s) { s.hidden = false; }
      });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email);
    } else {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var s = a.parentNode.parentNode.querySelector('.soon');
        if (s) { s.hidden = false; }
      });
    }
  });

  /* ---------------- hours, address, maps, instagram ---------------- */
  var hl = $('#hoursList');
  if (hl && NB.hours) {
    hl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var d = document.createElement('div'); d.className = 'shard';
      var b = document.createElement('b'); b.textContent = h.day;
      var s = document.createElement('span'); s.textContent = h.time;
      d.appendChild(b); d.appendChild(s); hl.appendChild(d);
    });
  }
  var cl = $('#closedLine'); if (cl && NB.closedLine) { cl.textContent = NB.closedLine; }
  var ven = $('#venue'); if (ven && NB.venue) { ven.textContent = NB.venue; }
  var adr = $('#address'); if (adr && NB.address) { adr.textContent = NB.address; }
  var area = $('#area'); if (area && NB.area) { area.textContent = NB.area; }
  var maps = $('#maps');
  if (maps) {
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var am = $('#mapApple'), gm = $('#mapGoogle');
      if (am) { am.href = 'https://maps.apple.com/?q=' + q; }
      if (gm) { gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q; }
      maps.hidden = false;
    } else { maps.hidden = true; }
  }
  var ig = $('#ig');
  if (ig) {
    if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; } else { ig.hidden = true; }
  }
})();
