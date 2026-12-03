/* Noche Buena x002: the record crate. Shared by the entrance and home pages. */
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

  /* ---------- sound: only after a tap or drag ---------- */
  var AC = null, noiseBuf = null;
  function ctx() {
    if (!AC) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (C) { try { AC = new C(); } catch (e) { AC = null; } }
    }
    if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (e2) {} }
    return AC;
  }
  function noise(a) {
    if (!noiseBuf) {
      noiseBuf = a.createBuffer(1, a.sampleRate * 1, a.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return noiseBuf;
  }
  /* the thup of a sleeve flipping past */
  var lastThup = 0;
  function thup() {
    var now = Date.now(); if (now - lastThup < 70) return; lastThup = now;
    var a = ctx(); if (!a) return;
    try {
      var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
      s.buffer = noise(a); f.type = 'bandpass'; f.frequency.value = 700 + Math.random() * 500; f.Q.value = 1.2;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
      s.connect(f); f.connect(g); g.connect(a.destination); s.start(t, Math.random() * 0.5, 0.09);
    } catch (e) {}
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
  /* needle drop: a little crackle, then a chord */
  function needle() {
    var a = ctx(); if (!a) return;
    try {
      var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
      s.buffer = noise(a); f.type = 'highpass'; f.frequency.value = 2500;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      s.connect(f); f.connect(g); g.connect(a.destination); s.start(t);
    } catch (e) {}
    note(262, 1); note(330, 1); note(392, 1);
  }
  var NOTES = [262, 294, 330, 349, 392, 440, 494, 523, 587];

  /* ---------- entrance: pull the record out, then go ---------- */
  var enters = $$('[data-enter]'), stage = $('#stage');
  enters.forEach(function (en) {
    en.addEventListener('click', function (e) {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!stage) return;
      e.preventDefault();
      var href = en.getAttribute('href');
      if (RM) { window.location.href = href; return; }
      stage.classList.add('go');
      needle();
      setTimeout(function () { window.location.href = href; }, 800);
    });
  });

  /* ---------- the crate: flip through the sleeves ---------- */
  var crate = $('#crate');
  if (crate) {
    var sls = $$('.sl', crate), idx = 0, pressed = false;
    var npImg = $('#npflag'), npName = $('#npname'), npNo = $('#npno'), npBox = $('.np');
    var spines = $('.spines', crate);
    var setIdx = function (i, sound) {
      i = Math.max(0, Math.min(sls.length - 1, i));
      if (i === idx && sls[idx].classList.contains('act')) return;
      idx = i;
      sls.forEach(function (s, k) {
        s.style.setProperty('--d', String(k - idx));
        s.classList.toggle('act', k === idx);
        s.setAttribute('aria-pressed', k === idx ? 'true' : 'false');
      });
      var im = $('img', sls[idx]);
      if (im && npImg) {
        npImg.src = im.getAttribute('src'); npImg.alt = im.getAttribute('alt') || '';
        if (npName) npName.textContent = im.getAttribute('alt') || '';
        if (npNo) npNo.textContent = 'Track ' + (idx + 1) + ' of ' + sls.length;
        if (!RM && npBox) {
          var c = $('.np-cover', npBox), n = $('.np-txt', npBox);
          [c, n].forEach(function (el) { if (el) { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); } });
        }
      }
      if (sound) thup();
    };
    sls.forEach(function (s, k) { s.style.setProperty('--d', String(k - idx)); });

    var idxFromX = function (x) {
      var r = spines.getBoundingClientRect();
      var f = (x - r.left) / (r.width || 1);
      return Math.max(0, Math.min(sls.length - 1, Math.floor(f * sls.length)));
    };
    crate.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button) return;
      pressed = true;
      setIdx(idxFromX(e.clientX), true);
    });
    crate.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse' || pressed) setIdx(idxFromX(e.clientX), true);
    });
    var rel = function () { pressed = false; };
    crate.addEventListener('pointerup', rel);
    crate.addEventListener('pointercancel', rel);
    crate.addEventListener('pointerleave', rel);

    sls.forEach(function (s, k) {
      s.addEventListener('click', function () {
        setIdx(k, false); note(NOTES[k % NOTES.length], 0.8);
      });
      s.addEventListener('keydown', function (e) {
        var to = -1;
        if (e.key === 'ArrowRight') to = k + 1;
        else if (e.key === 'ArrowLeft') to = k - 1;
        if (to < 0 || to >= sls.length) return;
        e.preventDefault(); sls[to].focus(); setIdx(to, true);
      });
    });
    var pv = $('#prev'), nx = $('#next');
    if (pv) pv.addEventListener('click', function () { setIdx((idx + sls.length - 1) % sls.length, true); });
    if (nx) nx.addEventListener('click', function () { setIdx((idx + 1) % sls.length, true); });
  }

  /* ---------- home page ---------- */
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
      return '<li><span class="no">A' + (i + 1) + '</span><span>' + esc(h.day) + (h.day === today ? '<span class="today">Tonight</span>' : '') + '</span><span class="tm">' + esc(h.time) + '</span></li>';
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

  $$('a[href^="#"]').forEach(function (a) {
    if (a.hasAttribute('data-soon')) return;
    var href = a.getAttribute('href');
    if (!href || href.length < 2) return;
    a.addEventListener('click', function (e) {
      var t = D.getElementById(href.slice(1));
      if (!t) return;
      e.preventDefault();
      closeMenu();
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
