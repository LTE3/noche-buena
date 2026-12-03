/* Noche Buena x001: the bellows. Shared by the entrance and home pages. */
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

  /* ---------- tiny reed sound (only ever after a tap or drag) ---------- */
  var AC = null;
  function ctx() {
    if (!AC) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (C) { try { AC = new C(); } catch (e) { AC = null; } }
    }
    if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (e2) {} }
    return AC;
  }
  function note(f, len) {
    var a = ctx(); if (!a) return;
    len = len || 0.7;
    try {
      var o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(), lp = a.createBiquadFilter(), t = a.currentTime;
      o.type = 'sawtooth'; o2.type = 'triangle';
      o.frequency.value = f; o2.frequency.value = f * 1.007;
      lp.type = 'lowpass'; lp.frequency.value = 1500;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.07, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(a.destination);
      o.start(t); o2.start(t); o.stop(t + len + 0.05); o2.stop(t + len + 0.05);
    } catch (e) {}
  }
  var NOTES = [262, 294, 330, 349, 392, 440, 494, 523, 587];

  /* ---------- the accordion engine: a spring on --s ---------- */
  var acc = $('#acc'), eng = null;
  if (acc) {
    var cur = 0.7, vel = 0, tgt = 0.7, rest = parseFloat(acc.getAttribute('data-s')) || 0.7;
    var dragging = false, sx = 0, s0 = 0, moved = 0, raf = 0, inView = true, forced = null;
    cur = tgt = rest;
    var apply = function () { acc.style.setProperty('--s', cur.toFixed(4)); };
    var frame = function (t) {
      raf = 0;
      if (forced !== null) tgt = forced;
      else if (!dragging) tgt = rest + 0.05 * Math.sin(t / 1100);
      vel += (tgt - cur) * 0.12;
      vel *= 0.8;
      cur += vel;
      if (cur < 0.3) { cur = 0.3; vel = 0; }
      if (cur > 1) { cur = 1; vel = 0; }
      apply();
      if (inView && !D.hidden && !RM) raf = requestAnimationFrame(frame);
    };
    var start = function () { if (!raf && inView && !D.hidden && !RM) raf = requestAnimationFrame(frame); };
    apply();
    if (!RM) {
      start();
      D.addEventListener('visibilitychange', start);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { inView = es[0].isIntersecting; start(); }).observe(acc);
      }
    }
    var kick = function (d) { vel += d; if (RM) { cur = Math.max(.3, Math.min(1, cur + d * 3)); apply(); } else start(); };
    eng = { kick: kick, stretchTo: function (v) { forced = v; if (RM) { cur = v; apply(); } else start(); } };

    /* drag the bellows (home only) */
    if (acc.getAttribute('data-drag')) {
      var grips = $$('.acc-m, .acc-r', acc);
      grips.forEach(function (g) {
        g.addEventListener('pointerdown', function (e) {
          dragging = true; sx = e.clientX; s0 = cur; moved = 0;
          try { g.setPointerCapture(e.pointerId); } catch (er) {}
          start();
        });
        g.addEventListener('pointermove', function (e) {
          if (!dragging) return;
          var w = acc.clientWidth || 300, dx = e.clientX - sx;
          moved = Math.max(moved, Math.abs(dx));
          tgt = Math.max(0.3, Math.min(1, s0 + dx / (w * 0.38)));
          if (RM) { cur = tgt; apply(); }
        });
        var up = function () {
          if (!dragging) return;
          dragging = false;
          if (moved > 16) { note(262, .9); note(330, .9); note(392, .9); }
          if (RM) { cur = rest; apply(); } else start();
        };
        g.addEventListener('pointerup', up);
        g.addEventListener('pointercancel', up);
      });
    }

    /* flags are the buttons */
    var cap = $('#flagname');
    $$('.fl', acc).forEach(function (b) {
      b.addEventListener('click', function () {
        var n = parseInt(b.getAttribute('data-n'), 10) || 0;
        note(NOTES[n % NOTES.length], .75);
        if (cap) cap.textContent = b.getAttribute('aria-label') + '!';
        kick(n % 2 ? -0.07 : 0.07);
        b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
      });
    });
  }

  /* ---------- entrance: pull the bellows open, then go ---------- */
  var enter = $('#enter');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (RM || !eng) return;
      e.preventDefault();
      var href = enter.getAttribute('href');
      eng.stretchTo(1);
      eng.kick(0.1);
      note(262, 1); note(330, 1); note(392, 1);
      setTimeout(function () { window.location.href = href; }, 700);
    });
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

  function setFold(f, open, anim) {
    f.classList.toggle('open', open);
    var h = $('.fold-h', f);
    if (h) h.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (anim && !RM) { f.classList.remove('flex'); void f.offsetWidth; f.classList.add('flex'); }
  }
  $$('.fold').forEach(function (f) {
    var h = $('.fold-h', f);
    if (h) h.addEventListener('click', function () { setFold(f, !f.classList.contains('open'), true); });
  });

  /* reserve + inquire wiring (before the generic anchor handler) */
  function showStat(el) {
    var host = el.parentNode, s = host && $('.stat', host);
    if (s) s.hidden = false;
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
    else if (a.hasAttribute('data-soon')) {
      a.addEventListener('click', function (e) { e.preventDefault(); showStat(a); });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: large party inquiry')); }
    else { a.addEventListener('click', function (e) { e.preventDefault(); showStat(a); }); }
  });

  /* package list from config */
  var pkg = $('[data-pkg]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = NB.packageIncludes.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
  }

  /* hours */
  var hl = $('[data-hours]');
  if (hl && NB.hours) {
    var today = '';
    try { today = new Date().toLocaleDateString('en-US', { weekday: 'long', timeZone: 'America/New_York' }); } catch (e) {}
    hl.innerHTML = NB.hours.map(function (h) {
      return '<li><span class="dd">' + esc(h.day) + '</span><span class="ln"></span><span class="tt">' + esc(h.time) + '</span>' +
        (h.day === today ? '<span class="today">Today</span>' : '') + '</li>';
    }).join('');
  }
  var cl = $('[data-closed]');
  if (cl) cl.textContent = NB.closedLine || '';

  /* location */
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

  /* in-page links open the matching fold */
  $$('a[href^="#"]').forEach(function (a) {
    if (a.hasAttribute('data-soon')) return;
    var href = a.getAttribute('href');
    if (!href || href.length < 2) return;
    a.addEventListener('click', function (e) {
      var t = D.getElementById(href.slice(1));
      if (!t) return;
      e.preventDefault();
      closeMenu();
      if (t.classList.contains('fold') && !t.classList.contains('open')) setFold(t, true, true);
      t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
      try { history.replaceState(null, '', href); } catch (er) {}
    });
  });
  if (location.hash.length > 1) {
    var lt = D.getElementById(location.hash.slice(1));
    if (lt && lt.classList.contains('fold')) setFold(lt, true, false);
  }

  window.__nbok = 1;
})();
