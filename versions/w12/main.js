/* Noche Buena w12: channel changes, dials, countdown, reveals */
(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var isSplash = document.body.classList.contains('splash');

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------- sound: tiny dial click and a short hiss, only after a tap ---------- */
  var ac = null, muted = false;
  function ctx() {
    try {
      if (!ac) { var C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); }
      if (ac && ac.state === 'suspended') ac.resume();
    } catch (e) { ac = null; }
    return ac;
  }
  function burstSound(ms, freq, vol, curve) {
    if (muted) return;
    var a = ctx(); if (!a) return;
    try {
      var n = Math.max(1, Math.floor(a.sampleRate * ms / 1000));
      var buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, curve);
      var src = a.createBufferSource(); src.buffer = buf;
      var f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
      var g = a.createGain(); g.gain.value = vol;
      src.connect(f); f.connect(g); g.connect(a.destination); src.start();
    } catch (e) {}
  }
  function click() { burstSound(32, 2200, 0.22, 3); }
  function hiss() { burstSound(300, 3200, 0.07, 1.2); }

  /* ---------- on-screen display ---------- */
  var osd = $('[data-osd]'), osdN = $('[data-osd-n]'), osdT = $('[data-osd-t]'), osdTimer = 0;
  function showOsd(n, t) {
    if (!osd || !osdN || !osdT) return;
    osdN.textContent = n; osdT.textContent = t || '';
    osd.classList.add('on');
    clearTimeout(osdTimer);
    osdTimer = setTimeout(function () { osd.classList.remove('on'); }, 1500);
  }

  /* ---------- channel change: static, roll, jump ---------- */
  var stat = $('[data-static]'), busy = false;
  function burst(mid, done) {
    hiss();
    if (reduce || !stat || busy) { if (mid) mid(); if (done) done(); return; }
    busy = true;
    stat.classList.add('on');
    setTimeout(function () { if (mid) mid(); }, 150);
    setTimeout(function () { stat.classList.remove('on'); busy = false; if (done) done(); }, 500);
  }
  function wiggle() {
    var a = $('.antenna');
    if (!a || reduce) return;
    a.classList.remove('wig'); void a.offsetWidth; a.classList.add('wig');
  }

  var order = ['hero', 'about', 'reserve', 'hours', 'location'];
  var cur = 'hero', ready = false;
  function setCurrent(id, announce) {
    var el = document.getElementById(id);
    if (!el) return;
    var changed = id !== cur;
    cur = id;
    $$('[data-ch-link]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-ch-link') === id); });
    if ((changed || announce) && ready) showOsd('CH ' + (el.getAttribute('data-ch') || ''), el.getAttribute('data-name') || '');
  }
  function tuneTo(id) {
    var el = document.getElementById(id);
    if (!el) return;
    click(); wiggle();
    burst(function () {
      el.scrollIntoView();
      try { history.replaceState(null, '', '#' + id); } catch (e) {}
      setCurrent(id, true);
    });
  }
  $$('[data-tune]').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      var h = a.getAttribute('href') || '';
      if (h.charAt(0) !== '#') return;
      ev.preventDefault();
      setMenu(false);
      tuneTo(h.slice(1));
    });
  });

  /* ---------- menu ---------- */
  var burger = $('[data-burger]'), panel = $('[data-panel]');
  function setMenu(open) {
    if (!burger || !panel) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.classList.toggle('open', open);
    panel.hidden = !open;
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { click(); setMenu(panel.hidden); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !panel.contains(e.target) && !burger.contains(e.target)) setMenu(false);
    });
  }

  /* ---------- dials ---------- */
  var screen = $('[data-screen]');
  function retitle() {
    var t = $('.title');
    if (!t || reduce) return;
    t.classList.remove('again'); void t.offsetWidth; t.classList.add('again');
  }
  function glitch() {
    if (!screen || reduce) return;
    screen.classList.remove('glitch'); void screen.offsetWidth; screen.classList.add('glitch');
  }
  $$('[data-dial]').forEach(function (d) {
    var deg = 0, knob = $('.knob', d), kind = d.getAttribute('data-dial');
    d.addEventListener('click', function () {
      deg += 60;
      if (knob) knob.style.transform = 'rotate(' + deg + 'deg)';
      if (kind === 'vol') {
        muted = !muted;
        d.setAttribute('aria-pressed', muted ? 'true' : 'false');
        if (!muted) click();
        showOsd('VOL', muted ? 'Mute' : 'On');
        return;
      }
      click(); wiggle();
      if (isSplash) {
        burst(function () {
          if (screen) {
            var n = (parseInt(screen.getAttribute('data-card') || '1', 10) % 3) + 1;
            screen.setAttribute('data-card', String(n));
            showOsd('CH 0' + n, ['', 'Noche Buena', 'Gran Estreno', 'Especial'][n]);
          }
          retitle();
        });
      } else {
        var i = order.indexOf(cur);
        tuneTo(order[(i + 1) % order.length]);
      }
    });
  });

  /* ---------- flags as channel idents ---------- */
  var ident = $('[data-ident]');
  $$('[data-flag]').forEach(function (b, i) {
    b.addEventListener('click', function () {
      click();
      $$('[data-flag]').forEach(function (x) { x.classList.remove('sel'); });
      b.classList.add('sel');
      if (ident) ident.textContent = 'CH 0' + (i + 1) + ' • ' + (b.getAttribute('data-name') || '');
      glitch(); retitle();
    });
  });

  /* ---------- enter (splash) ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (ev) {
      if (reduce || !stat || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
      ev.preventDefault();
      var href = enter.getAttribute('href');
      click();
      burst(null, function () { window.location.href = href; });
    });
  }

  /* ---------- reserve / inquire wiring ---------- */
  var url = NB.reserveUrl || '';
  $$('[data-reserve]').forEach(function (a) {
    if (url) { a.setAttribute('href', url); return; }
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      var li = a.closest('.listing');
      var s = li ? $('.soon', li) : null;
      if (s) { s.hidden = false; } else { tuneTo('reserve'); }
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); return; }
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      var box = a.closest('.listing, .mini');
      var s = box ? $('.soon', box) : null;
      if (s) s.hidden = false;
    });
  });

  /* ---------- facts from config ---------- */
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
    while (hoursEl.firstChild) hoursEl.removeChild(hoursEl.firstChild);
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var dots = document.createElement('span'); dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true');
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(dots); li.appendChild(t);
      if (today && h.day === today) {
        li.className = 'today';
        var tn = document.createElement('span'); tn.className = 'tn'; tn.textContent = 'Today';
        li.appendChild(tn);
      }
      hoursEl.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var mw = $('[data-maps]'), ma = $('[data-map-apple]'), mg = $('[data-map-google]');
    if (ma) ma.setAttribute('href', 'https://maps.apple.com/?q=' + q);
    if (mg) mg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
    if (mw) mw.hidden = false;
  }
  var ig = $('[data-insta]');
  if (ig && NB.instagram) {
    ig.setAttribute('href', 'https://instagram.com/' + NB.instagram);
    ig.textContent = '@' + NB.instagram;
    ig.hidden = false;
  }

  /* ---------- countdown ---------- */
  function fmtDate(iso) {
    try {
      var dt = new Date(iso);
      var a = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(dt);
      var b = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(dt);
      return a + ' • ' + b + ' ET';
    } catch (e) { return ''; }
  }
  var openDateText = NB.openingDate ? fmtDate(NB.openingDate) : '';
  function tick() {
    if (document.hidden) return;
    var now = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    var state = 'before';
    if (!isNaN(o) && now >= o) state = (!isNaN(c) && now >= c) ? 'after' : 'open';
    $$('[data-cd-wrap]').forEach(function (w) { w.hidden = state !== 'before'; });
    var line = state === 'before' ? ('Opening night' + (openDateText ? ': ' + openDateText : '')) : state === 'open' ? 'Now Open' : 'See you next Navidad';
    $$('[data-open-line]').forEach(function (el) { el.textContent = line; });
    if (state !== 'before') return;
    var s = Math.max(0, Math.floor((o - now) / 1000));
    var vals = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
    $$('[data-cd]').forEach(function (el) { var k = el.getAttribute('data-cd'); el.textContent = pad(vals[k] || 0); });
  }
  tick();
  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
    if (!document.hidden) tick();
  });

  /* ---------- reveals and current channel ---------- */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rvs.forEach(function (el) { io.observe(el); });

    var secs = order.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (secs.length > 1) {
      var io2 = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) setCurrent(e.target.id, false); });
      }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
      secs.forEach(function (s) { io2.observe(s); });
    }
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- power on: a brief burst of static ---------- */
  if (stat && !reduce) {
    stat.classList.add('on');
    setTimeout(function () { stat.classList.remove('on'); }, 380);
  }
  setTimeout(function () { ready = true; }, 1200);
  window.__nbReady = true;
})();
