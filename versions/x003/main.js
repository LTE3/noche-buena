/* Noche Buena x003: the mixtape. Shared by the entrance and home pages. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, NB = window.NB || {};
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function esc(t) { var d = D.createElement('div'); d.textContent = t == null ? '' : String(t); return d.innerHTML; }

  D.addEventListener('visibilitychange', function () { H.classList.toggle('hid', D.hidden); });

  /* ---------- countdown ---------- */
  var openT = Date.parse(NB.openingDate || ''), closeT = Date.parse(NB.closingDate || '');
  function tick() {
    var now = Date.now(), st;
    if (isNaN(openT) || now < openT) st = 'before';
    else if (isNaN(closeT) || now < closeT) st = 'open';
    else st = 'after';
    $$('[data-when]').forEach(function (el) { el.hidden = el.getAttribute('data-when') !== st; });
    if (st === 'before' && !isNaN(openT)) {
      var s = Math.max(0, Math.floor((openT - now) / 1000));
      var v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      $$('[data-cd]').forEach(function (el) { var k = el.getAttribute('data-cd'); el.textContent = pad(v[k] || 0); });
    }
  }
  if (!isNaN(openT)) {
    var ds = '';
    try {
      ds = new Date(openT).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET';
    } catch (e) { ds = ''; }
    $$('[data-open-date]').forEach(function (el) { el.textContent = ds ? '• ' + ds : ''; });
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- sound: only after a tap ---------- */
  var AC = null, noiseBuf = null;
  function ctx() {
    if (!AC) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (C) { try { AC = new C(); } catch (e) { AC = null; } }
    }
    if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (e2) {} }
    return AC;
  }
  function note(fr, len) {
    var a = ctx(); if (!a) return;
    len = len || 0.8;
    try {
      var o = a.createOscillator(), g = a.createGain(), lp = a.createBiquadFilter(), t = a.currentTime;
      o.type = 'triangle'; o.frequency.value = fr; lp.type = 'lowpass'; lp.frequency.value = 1800;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.1, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(lp); lp.connect(g); g.connect(a.destination); o.start(t); o.stop(t + len + 0.05);
    } catch (e) {}
  }
  /* the thunk of a play button going down, then a chord */
  function clunk() {
    var a = ctx(); if (!a) return;
    try {
      if (!noiseBuf) {
        noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate);
        var d = noiseBuf.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
      s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = 500;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      s.connect(f); f.connect(g); g.connect(a.destination); s.start(t, 0, 0.14);
    } catch (e) {}
  }
  var NOTES = [262, 294, 330, 349, 392, 440, 494, 523, 587];

  /* ---------- the tape decks: reels turn, tape moves from one to the other ---------- */
  var decks = $$('[data-deck]').map(function (svg) {
    return {
      hl: $('.hl', svg), hr: $('.hr', svg), pl: $('.pl', svg), pr: $('.pr', svg),
      r0: parseFloat(svg.getAttribute('data-r0')) || 17, r1: parseFloat(svg.getAttribute('data-r1')) || 31,
      vis: true, last: -1
    };
  });
  if ('IntersectionObserver' in window) {
    var dio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        decks.forEach(function (d, i) { if (d.svg === en.target) d.vis = en.isIntersecting; });
      });
    });
    $$('[data-deck]').forEach(function (svg, i) { decks[i].svg = svg; dio.observe(svg); });
  } else {
    $$('[data-deck]').forEach(function (svg, i) { decks[i].svg = svg; });
  }

  var ang = 0, boost = 0, boostUntil = 0, lastY = window.pageYOffset || 0, vel = 0, lastT = 0, ctr = $('#ctr'), lastCtr = '';
  function progress() {
    var h = Math.max(1, (D.documentElement.scrollHeight || 1) - (window.innerHeight || 1));
    return Math.max(0, Math.min(1, (window.pageYOffset || 0) / h));
  }
  function frame(ts) {
    requestAnimationFrame(frame);
    if (D.hidden) { lastT = 0; return; }
    var dt = lastT ? Math.min(0.05, (ts - lastT) / 1000) : 0.016;
    lastT = ts;
    var y = window.pageYOffset || 0;
    var inst = dt > 0 ? Math.abs(y - lastY) / dt : 0;
    lastY = y;
    vel += (inst - vel) * Math.min(1, dt * 8);
    var now = Date.now();
    var fast = now < boostUntil ? boost : 0;
    var speed = RM ? 0 : 36 + Math.min(900, vel * 0.5) + fast;
    ang = (ang + speed * dt) % 360;
    var p = progress(), pr0 = decks.length ? 0 : 0;
    decks.forEach(function (d) {
      if (!d.vis) return;
      if (d.hl) d.hl.setAttribute('transform', 'rotate(' + ang.toFixed(1) + ')');
      if (d.hr) d.hr.setAttribute('transform', 'rotate(' + ang.toFixed(1) + ')');
      var key = Math.round(p * 100);
      if (key !== d.last) {
        d.last = key;
        var rl = d.r1 - (d.r1 - d.r0) * p, rr = d.r0 + (d.r1 - d.r0) * p;
        if (d.pl) d.pl.setAttribute('r', rl.toFixed(1));
        if (d.pr) d.pr.setAttribute('r', rr.toFixed(1));
      }
    });
    if (ctr) {
      var c = String(Math.round(p * 999));
      while (c.length < 3) c = '0' + c;
      if (c !== lastCtr) { lastCtr = c; ctr.textContent = c; }
    }
  }
  if (decks.length) requestAnimationFrame(frame);
  function ff(ms) { boost = 700; boostUntil = Date.now() + ms; }

  /* ---------- entrance: press play ---------- */
  var play = $('#play');
  if (play) {
    play.addEventListener('click', function (e) {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      var href = play.getAttribute('href');
      if (RM) { window.location.href = href; return; }
      clunk(); ff(900);
      note(262, 1); note(330, 1); note(392, 1);
      setTimeout(function () { window.location.href = href; }, 750);
    });
  }

  /* ---------- flags as stickers ---------- */
  var cap = $('#cap');
  $$('.fs').forEach(function (b, k) {
    b.addEventListener('click', function () {
      var im = $('img', b);
      note(NOTES[k % NOTES.length], 0.8);
      if (cap && im) cap.textContent = (im.getAttribute('alt') || '') + ' on track ' + (k + 1);
      if (!RM) { b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }
      ff(300);
    });
  });

  /* ---------- menu ---------- */
  var menu = $('#menu'), burger = $('.burger');
  function closeMenu() {
    if (!menu || !burger) return;
    menu.hidden = true; burger.setAttribute('aria-expanded', 'false');
  }
  if (menu && burger) {
    burger.addEventListener('click', function () {
      var open = menu.hidden;
      menu.hidden = !open; burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---------- reserve, hours, location ---------- */
  function showStat(el) {
    var host = el.parentNode, s = host && $('.stat', host);
    if (s) s.hidden = false;
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); }
    else if (a.hasAttribute('data-soon')) {
      a.addEventListener('click', function (e) { e.preventDefault(); showStat(a); });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: large party inquiry')); }
    else { a.addEventListener('click', function (e) { e.preventDefault(); showStat(a); }); }
  });

  var pkg = $('[data-pkg]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = NB.packageIncludes.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
  }

  var hl = $('[data-hours]');
  if (hl && NB.hours) {
    var today = '';
    try { today = new Date().toLocaleDateString('en-US', { weekday: 'long', timeZone: 'America/New_York' }); } catch (e3) {}
    hl.innerHTML = NB.hours.map(function (h, i) {
      return '<li><span class="no">A' + (i + 1) + '</span><span class="dd">' + esc(h.day) + (h.day === today ? '<span class="today">Tonight</span>' : '') + '</span><span class="tm">' + esc(h.time) + '</span></li>';
    }).join('');
  }
  var cl = $('[data-closed]');
  if (cl) cl.textContent = NB.closedLine || '';

  var vn = $('[data-venue]'); if (vn && NB.venue) vn.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]', maps), gg = $('[data-google]', maps);
    if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
    if (gg) gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    var iga = $('[data-ig-a]', ig);
    if (iga) { iga.href = 'https://www.instagram.com/' + encodeURIComponent(NB.instagram); iga.textContent = '@' + NB.instagram; }
    ig.hidden = false;
  }

  /* tapping a track fast-forwards the tape to that spot */
  $$('a[href^="#"]').forEach(function (a) {
    if (a.hasAttribute('data-soon')) return;
    var href = a.getAttribute('href');
    if (!href || href.length < 2) return;
    a.addEventListener('click', function (e) {
      var t = D.getElementById(href.slice(1));
      if (!t) return;
      e.preventDefault();
      closeMenu();
      ff(900);
      t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
      try { history.replaceState(null, '', href); } catch (er) {}
    });
  });

  /* scroll reveals, once */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window && !RM) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rvs.forEach(function (el) { io.observe(el); });
  } else { rvs.forEach(function (el) { el.classList.add('in'); }); }

  window.__nbok = 1;
})();
