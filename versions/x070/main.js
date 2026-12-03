(function () {
  'use strict';
  var D = document, NB = window.NB || {};
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function q(s, r) { return (r || D).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function nyFmt(d, o) { try { return d.toLocaleString('en-US', Object.assign({ timeZone: 'America/New_York' }, o)); } catch (e) { return ''; } }

  /* ---------- countdown ---------- */
  (function () {
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    var wrap = q('[data-cdwrap]'), status = q('[data-status]');
    var el = { d: q('[data-cd="d"]'), h: q('[data-cd="h"]'), m: q('[data-cd="m"]'), s: q('[data-cd="s"]') };
    if (!status && !wrap) return;
    var timer = null;
    function tick() {
      var now = Date.now();
      if (isNaN(open.getTime())) { if (wrap) wrap.hidden = true; return; }
      if (now < open.getTime()) {
        var t = Math.floor((open.getTime() - now) / 1000);
        if (el.d) el.d.textContent = Math.floor(t / 86400);
        if (el.h) el.h.textContent = pad(Math.floor(t % 86400 / 3600));
        if (el.m) el.m.textContent = pad(Math.floor(t % 3600 / 60));
        if (el.s) el.s.textContent = pad(t % 60);
        if (wrap) wrap.hidden = false;
        if (status) status.textContent = 'Opening night: ' + nyFmt(open, { weekday: 'long', month: 'long', day: 'numeric' }) + ' at ' + nyFmt(open, { hour: 'numeric', minute: '2-digit' });
      } else if (!isNaN(close.getTime()) && now < close.getTime()) {
        if (wrap) wrap.hidden = true;
        if (status) status.textContent = 'Now Open';
      } else {
        if (wrap) wrap.hidden = true;
        if (status) status.textContent = 'See you next Navidad';
      }
    }
    function start() { if (!timer) { tick(); timer = setInterval(tick, 1000); } }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    D.addEventListener('visibilitychange', function () { D.hidden ? stop() : start(); });
    start();
  })();

  /* ---------- hours ---------- */
  (function () {
    var box = q('[data-hours]');
    if (box && NB.hours && NB.hours.length) {
      var today = nyFmt(new Date(), { weekday: 'long' });
      box.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = D.createElement('li');
        if (h.day === today) li.className = 'today';
        li.innerHTML = '<span class="day"></span><span class="dots" aria-hidden="true"></span><span class="time"></span>';
        li.firstChild.textContent = h.day;
        li.lastChild.textContent = h.time;
        box.appendChild(li);
      });
    }
    var c = q('[data-closed]');
    if (c && NB.closedLine) c.textContent = NB.closedLine;
  })();

  /* ---------- reserve, inquire, location bits ---------- */
  qa('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
    else {
      a.addEventListener('click', function (e) {
        var card = a.closest('.card'), s = card && q('.soon', card);
        if (s) { e.preventDefault(); s.hidden = false; }
      });
    }
  });
  qa('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); }
    else {
      a.addEventListener('click', function (e) {
        var card = a.closest('.card, .pane'), s = card && q('.soon', card);
        e.preventDefault();
        if (s) s.hidden = false;
      });
    }
  });
  (function () {
    var v = q('[data-venue]'), ad = q('[data-address]'), ar = q('[data-area]');
    if (v && NB.venue) v.textContent = NB.venue;
    if (ad && NB.address) ad.textContent = NB.address;
    if (ar && NB.area) ar.textContent = NB.area;
    var m = q('[data-maps]');
    if (m) {
      if (NB.mapsQuery) {
        var enc = encodeURIComponent(NB.mapsQuery);
        var a = q('[data-map="apple"]', m), g = q('[data-map="google"]', m);
        if (a) a.href = 'https://maps.apple.com/?q=' + enc;
        if (g) g.href = 'https://www.google.com/maps/search/?api=1&query=' + enc;
        m.hidden = false;
      } else m.hidden = true;
    }
    var ig = q('[data-ig]');
    if (ig) { if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; } else ig.hidden = true; }
    var pk = q('[data-package]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) {
      pk.innerHTML = '';
      NB.packageIncludes.forEach(function (t) { var li = D.createElement('li'); li.textContent = t; pk.appendChild(li); });
    }
  })();

  /* ---------- nav ---------- */
  (function () {
    var bar = q('[data-bar]'), btn = q('[data-nav-btn]');
    if (!bar || !btn) return;
    function set(o) { bar.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
    btn.addEventListener('click', function () { set(!bar.classList.contains('open')); });
    qa('[data-nav-panel] a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  })();

  /* ---------- reveal ---------- */
  (function () {
    var els = qa('[data-r]');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
    els.forEach(function (e) { io.observe(e); });
  })();

  /* ---------- SIGNATURE: laying and burnishing the gold leaf ---------- */
  (function () {
    var word = q('[data-word]');
    if (!word) return;
    var L = qa('.l', word), hint = q('[data-hint]');
    var B = L.map(function () { return reduce ? 1 : 0.42; });
    var finished = false;
    function paint(i) { L[i].style.setProperty('--b', B[i].toFixed(3)); }
    L.forEach(function (_, i) { paint(i); });
    if (reduce) { if (hint) hint.hidden = true; return; }
    function glint(i) { L[i].classList.remove('glint'); void L[i].offsetWidth; L[i].classList.add('glint'); }
    function check() {
      if (finished) return;
      for (var i = 0; i < B.length; i++) if (B[i] < 1) return;
      finished = true;
      if (hint) hint.textContent = 'Gilded. Feliz Navidad.';
    }
    function bump(i, amt) {
      if (B[i] >= 1) return;
      B[i] = Math.min(1, B[i] + amt); paint(i);
      if (B[i] >= 1) { glint(i); check(); }
    }
    function rub(e) {
      var x = e.clientX, y = e.clientY;
      L.forEach(function (el, i) {
        if (B[i] >= 1) return;
        var r = el.getBoundingClientRect();
        if (Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) < r.height * 0.6) bump(i, 0.17);
      });
    }
    word.addEventListener('pointermove', rub);
    word.addEventListener('pointerdown', rub);
    var start = 0, last = 0;
    function frame(ts) {
      if (finished) return;
      if (!start) { start = ts; last = ts; }
      var dt = Math.min(60, ts - last); last = ts;
      var el = ts - start;
      for (var i = 0; i < B.length; i++) {
        if (B[i] < 1 && el > 1700 + i * 180) bump(i, dt * 0.0011);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  /* ---------- flags: tap to name and glint ---------- */
  (function () {
    var out = q('[data-flagname]'), def = out ? out.textContent : '';
    qa('.fr').forEach(function (b) {
      b.addEventListener('click', function () {
        var img = q('img', b);
        if (out && img) out.textContent = img.alt;
        b.classList.remove('glint'); void b.offsetWidth; b.classList.add('glint');
      });
    });
    if (out) out.setAttribute('data-def', def);
  })();

  window.__nbOk = 1;
})();
