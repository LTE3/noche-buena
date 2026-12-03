/* Noche Buena, tassels and fringe. Shared by the entrance and home pages. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- countdown ---------- */
  function initCountdown() {
    var root = $('[data-countdown]');
    if (!root) return;
    var open = new Date(NB.openingDate).getTime();
    var close = new Date(NB.closingDate).getTime();
    var units = $('[data-cd-units]', root);
    var msg = $('[data-cd-msg]', root);
    var dateEl = $('[data-open-date]', root);
    var label = $('.cd-label', root);
    var els = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { els[k] = $('[data-cd="' + k + '"]', root); });
    if (dateEl && !isNaN(open)) {
      try {
        dateEl.textContent = new Date(open).toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' });
      } catch (e) { dateEl.textContent = ''; }
    }
    var timer = null;
    function tick() {
      var now = Date.now();
      if (now < open) {
        var t = Math.floor((open - now) / 1000);
        var d = Math.floor(t / 86400), h = Math.floor((t % 86400) / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
        if (els.d) els.d.textContent = pad(d);
        if (els.h) els.h.textContent = pad(h);
        if (els.m) els.m.textContent = pad(m);
        if (els.s) els.s.textContent = pad(s);
      } else {
        if (units) units.hidden = true;
        if (dateEl) dateEl.hidden = true;
        if (msg) {
          msg.hidden = false;
          if (now < close) { msg.textContent = 'Now Open'; if (label) label.textContent = 'Tonight'; }
          else { msg.textContent = 'See you next Navidad'; if (label) label.textContent = 'Gracias'; }
        }
        if (timer) { clearInterval(timer); timer = null; }
      }
    }
    tick();
    timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (timer) { clearInterval(timer); timer = null; } }
      else { tick(); if (!timer && Date.now() < open) timer = setInterval(tick, 1000); }
    });
  }

  /* ---------- build tassels and fringe ---------- */
  function tasselSvg(kind) {
    var fill = kind === 'red' ? 'url(#tgR)' : 'url(#tgG)';
    var line = kind === 'red' ? 'rgba(0,0,0,.4)' : 'rgba(60,30,0,.35)';
    return '<svg viewBox="0 0 24 52" aria-hidden="true" focusable="false">' +
      '<rect x="11" y="0" width="2" height="7" fill="#e0ac45"/>' +
      '<circle cx="12" cy="12" r="5" fill="url(#tgH)"/>' +
      '<rect x="8" y="16" width="8" height="4" rx="1.5" fill="#f7d98a" stroke="#a87420" stroke-width=".6"/>' +
      '<path d="M7 20h10l5 31H2z" fill="' + fill + '"/>' +
      '<path d="M8.5 21 5 51M12 21v30M15.5 21 19 51M10 21 8 51M14 21l2 30" stroke="' + line + '" stroke-width=".7" fill="none"/>' +
      '<path d="M4 25q8 3 16 0" stroke="#f7d98a" stroke-width="1.2" fill="none" opacity=".8"/>' +
      '</svg>';
  }
  function buildTassels() {
    $$('[data-tassel]').forEach(function (el) {
      if (el.firstChild) return;
      el.innerHTML = tasselSvg(el.getAttribute('data-tassel'));
    });
  }

  var fringes = [];
  function buildFringe(fr) {
    var w = fr.clientWidth || window.innerWidth;
    var n = Math.max(8, Math.floor(w / 9));
    fr.innerHTML = '';
    var frag = document.createDocumentFragment();
    var strands = [];
    for (var i = 0; i < n; i++) {
      var s = document.createElement('i');
      s._k = 0.7 + 0.3 * Math.sin(i * 1.7);
      strands.push(s);
      frag.appendChild(s);
    }
    fr.appendChild(frag);
    fr.classList.add('built');
    fr._s = strands;
  }
  function initFringe() {
    $$('[data-fringe]').forEach(function (fr) {
      buildFringe(fr);
      fr._vis = true;
      fringes.push(fr);
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.target._vis = e.isIntersecting; });
      }, { rootMargin: '80px 0px 80px 0px' });
      fringes.forEach(function (f) { io.observe(f); });
    }
    var lastW = window.innerWidth, t = null;
    window.addEventListener('resize', function () {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      clearTimeout(t);
      t = setTimeout(function () { fringes.forEach(buildFringe); wake(); }, 200);
    });
  }

  /* ---------- the signature: swing physics ---------- */
  var items = [];
  var fr0 = { ang: 0, vel: 0 };
  var pending = 0, lastY = window.pageYOffset || 0;
  var running = false, lastT = 0, ambient = false, clock = 0;
  var MAXA = 16;

  function collectItems() {
    var seen = [];
    var list = $$('[data-sw]').concat($$('.tt'));
    list.forEach(function (el, i) {
      if (seen.indexOf(el) !== -1) return;
      seen.push(el);
      var isTt = el.classList.contains('tt');
      var f = (isTt ? 1.5 : 0.8) + Math.random() * (isTt ? 0.9 : 0.5);
      var w = 2 * Math.PI * f;
      items.push({
        el: el, ang: 0, vel: 0,
        k: w * w,
        c: 2 * 0.1 * w,
        g: (isTt ? 2.1 : 1.1) * (i % 2 ? 1 : -1),
        ph: Math.random() * 6.28
      });
    });
  }

  function wake() {
    if (reduce || running) return;
    running = true;
    lastT = performance.now();
    requestAnimationFrame(frame);
  }

  function frame(now) {
    var dt = Math.min(0.033, (now - lastT) / 1000 || 0.016);
    lastT = now;
    clock += dt;
    var imp = pending; pending = 0;
    var energy = 0;
    var steps = 2, h = dt / steps, s, i;

    for (i = 0; i < items.length; i++) {
      var it = items[i];
      it.vel += imp * it.g * 2.2;
      for (s = 0; s < steps; s++) {
        var amb = ambient ? Math.sin(clock * 1.4 + it.ph) * it.k * 0.9 : 0;
        var acc = -it.k * it.ang - it.c * it.vel + amb;
        it.vel += acc * h;
        it.ang += it.vel * h;
      }
      it.ang = clamp(it.ang, -MAXA, MAXA);
      var e = Math.abs(it.ang) + Math.abs(it.vel) * 0.02;
      energy += e;
      if (e < 0.02 && !ambient) { it.ang = 0; it.vel = 0; it.el.style.transform = ''; }
      else it.el.style.transform = 'rotate(' + it.ang.toFixed(2) + 'deg)';
    }

    fr0.vel += imp * 2.4;
    for (s = 0; s < steps; s++) {
      var fa = ambient ? Math.sin(clock * 1.1) * 40 : 0;
      fr0.vel += (-55 * fr0.ang - 3.2 * fr0.vel + fa) * h;
      fr0.ang += fr0.vel * h;
    }
    fr0.ang = clamp(fr0.ang, -MAXA, MAXA);
    var fe = Math.abs(fr0.ang) + Math.abs(fr0.vel) * 0.02;
    energy += fe;
    var rest = fe < 0.02 && !ambient;
    if (rest) { fr0.ang = 0; fr0.vel = 0; }
    for (i = 0; i < fringes.length; i++) {
      var fr = fringes[i];
      if (!fr._vis && !ambient) continue;
      var st = fr._s || [];
      for (var j = 0; j < st.length; j++) {
        if (rest) { st[j].style.transform = ''; continue; }
        var r = fr0.ang * st[j]._k + Math.sin(clock * 7 + j * 0.55) * fr0.ang * 0.12;
        st[j].style.transform = 'rotate(' + r.toFixed(2) + 'deg)';
      }
    }

    if (ambient || energy > 0.05 || pending) requestAnimationFrame(frame);
    else running = false;
  }

  function kickAt(el, clientX) {
    var rect = el.getBoundingClientRect();
    var dir = clientX >= rect.left + rect.width / 2 ? -1 : 1;
    var nowMs = Date.now();
    for (var i = 0; i < items.length; i++) {
      if (items[i].el === el) {
        if (nowMs - (items[i].t || 0) > 250) { items[i].vel += dir * 140; items[i].t = nowMs; }
        break;
      }
    }
    wake();
  }

  function initPhysics() {
    collectItems();
    if (reduce) return;
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset || 0;
      var d = y - lastY;
      lastY = y;
      pending += clamp(d, -80, 80);
      wake();
    }, { passive: true });
    document.addEventListener('pointerdown', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var fr = t.closest('.fr');
      if (fr) { fr0.vel += (e.clientX > window.innerWidth / 2 ? -1 : 1) * 260; wake(); return; }
      var el = t.closest('.tt') || t.closest('[data-sw]');
      if (el) kickAt(el, e.clientX);
    });
    if (window.matchMedia && window.matchMedia('(hover:hover)').matches) {
      document.addEventListener('pointerover', function (e) {
        var t = e.target;
        if (!t || !t.closest || e.pointerType === 'touch') return;
        var el = t.closest('.tt') || t.closest('[data-sw]');
        if (el) kickAt(el, e.clientX);
      });
    }
    if (document.body.classList.contains('splash')) { ambient = true; }
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && ambient) wake();
    });
    wake();
  }

  /* ---------- menu ---------- */
  function initMenu() {
    var btn = $('[data-menu-btn]'), menu = $('[data-menu]');
    if (!btn || !menu) return;
    function set(open) {
      menu.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    }
    btn.addEventListener('click', function () { set(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    var pull = $('[data-menu-close]', menu);
    if (pull) pull.addEventListener('click', function () { set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) set(false); });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var els = $$('[data-reveal]');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(function (i) { i.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (i) { io.observe(i); });
  }

  /* ---------- facts from config ---------- */
  function initFacts() {
    var list = $('[data-hours]');
    if (list && NB.hours) {
      var today = '';
      try { today = new Date().toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long' }).toLowerCase(); } catch (e) {}
      NB.hours.forEach(function (h, i) {
        var li = document.createElement('li');
        li.className = String(h.day).toLowerCase() === today ? 'today' : '';
        li.setAttribute('data-sw', 'plaque');
        var b = document.createElement('b'); b.textContent = h.day;
        var sp = document.createElement('span'); sp.textContent = h.time;
        li.appendChild(b); li.appendChild(sp);
        li.style.transitionDelay = (i * 60) + 'ms';
        list.appendChild(li);
      });
      list.setAttribute('data-reveal', '');
    }
    var closed = $('[data-closed]');
    if (closed) closed.textContent = NB.closedLine || '';
    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var a = $('[data-address]'); if (a && NB.address) a.textContent = NB.address;
    var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
    var pk = $('[data-package-list]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) {
      pk.innerHTML = '';
      NB.packageIncludes.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; pk.appendChild(li); });
    }
    var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : '';
    $$('[data-map]').forEach(function (m) {
      if (!q) { m.hidden = true; return; }
      m.href = m.getAttribute('data-map') === 'apple' ? 'https://maps.apple.com/?q=' + q : 'https://www.google.com/maps/search/?api=1&query=' + q;
      m.target = '_blank'; m.rel = 'noopener'; m.hidden = false;
    });
    var ig = $('[data-ig]');
    if (ig) {
      if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; ig.target = '_blank'; ig.rel = 'noopener'; }
      else ig.hidden = true;
    }
    $$('[data-reserve-link]').forEach(function (a2) {
      if (NB.reserveUrl) { a2.href = NB.reserveUrl; a2.setAttribute('data-live', '1'); }
    });
    $$('[data-inquire]').forEach(function (a2) {
      if (NB.email) { a2.href = 'mailto:' + NB.email; a2.setAttribute('data-live', '1'); }
    });
    $$('[data-card-btn]').forEach(function (a2) {
      a2.addEventListener('click', function (e) {
        if (a2.getAttribute('data-live')) return;
        e.preventDefault();
        var note = a2.parentNode ? $('[data-soon]', a2.parentNode) : null;
        if (note) note.hidden = false;
      });
    });
  }

  initCountdown();
  initFacts();
  buildTassels();
  initFringe();
  initMenu();
  initReveal();
  initPhysics();
})();
