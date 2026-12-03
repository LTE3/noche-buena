(function () {
  'use strict';
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var isHome = document.body.getAttribute('data-page') === 'home';
  var assets = isHome ? '../../../assets/flags/' : '../../assets/flags/';

  /* ---------- countdown / state ---------- */
  var openT = new Date(NB.openingDate).getTime();
  var closeT = new Date(NB.closingDate).getTime();
  function fmt(d) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d) + ' ET';
    } catch (e) { return d.toDateString(); }
  }
  $$('[data-cd-date]').forEach(function (el) { el.textContent = fmt(new Date(openT)); });
  function tick() {
    var now = Date.now();
    var st = now < openT ? 'before' : (now < closeT ? 'open' : 'after');
    $$('[data-show]').forEach(function (el) { el.hidden = el.getAttribute('data-show') !== st; });
    if (st === 'before') {
      var s = Math.max(0, Math.floor((openT - now) / 1000));
      var v = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
      Object.keys(v).forEach(function (k) {
        $$('[data-cd="' + k + '"]').forEach(function (el) { el.textContent = pad(v[k]); });
      });
    }
  }
  tick();
  setInterval(function () { if (!document.hidden) tick(); }, 1000);

  /* ---------- splash enter: the kite lifts away ---------- */
  var enter = $('[data-enter]');
  if (enter && !reduce) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      document.body.classList.add('lift');
      setTimeout(function () { window.location.href = enter.getAttribute('href'); }, 480);
    });
  }
  if (!isHome) { finish(); return; }

  /* ---------- facts from config ---------- */
  var hasUrl = !!NB.reserveUrl;
  function soonFor(a) { var c = a.closest('[data-card]'); return c ? $('[data-soon]', c) : null; }
  $$('[data-reserve]').forEach(function (a) {
    if (hasUrl) { a.setAttribute('href', NB.reserveUrl); return; }
    a.addEventListener('click', function (e) {
      var soon = soonFor(a);
      if (soon) { e.preventDefault(); soon.hidden = false; }
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event')); return; }
    a.addEventListener('click', function (e) {
      var soon = soonFor(a);
      if (soon) { e.preventDefault(); soon.hidden = false; }
    });
  });
  $$('[data-venue]').forEach(function (el) { if (NB.venue) el.textContent = NB.venue; });
  $$('[data-address]').forEach(function (el) { if (NB.address) el.textContent = NB.address; });
  $$('[data-area]').forEach(function (el) { if (NB.area) el.textContent = NB.area; });
  $$('[data-closed]').forEach(function (el) { if (NB.closedLine) el.textContent = NB.closedLine; });
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    $$('[data-maps]').forEach(function (a) {
      a.hidden = false;
      a.href = a.getAttribute('data-maps') === 'apple' ? 'https://maps.apple.com/?q=' + q : 'https://www.google.com/maps/search/?api=1&query=' + q;
      a.target = '_blank'; a.rel = 'noopener';
    });
  }
  if (NB.instagram) {
    $$('[data-ig]').forEach(function (a) { a.hidden = false; a.href = 'https://instagram.com/' + NB.instagram; a.target = '_blank'; a.rel = 'noopener'; });
  }
  var hrs = $('[data-hours]');
  if (hrs && NB.hours) {
    hrs.innerHTML = '';
    NB.hours.forEach(function (h, i) {
      var li = document.createElement('li');
      li.className = 'rib rv';
      li.style.setProperty('--w', (100 - i * 6) + '%');
      li.style.setProperty('--d', (i * 80) + 'ms');
      var b = document.createElement('b'); b.textContent = h.day;
      var s = document.createElement('span'); s.textContent = h.time;
      li.appendChild(b); li.appendChild(s);
      hrs.appendChild(li);
    });
  }
  var pkg = $('[data-pkg]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = '';
    NB.packageIncludes.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; pkg.appendChild(li); });
  }

  /* ---------- nav ---------- */
  var burger = $('[data-burger]'), panel = $('[data-panel]');
  function setMenu(open) {
    if (!burger || !panel) return;
    panel.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- the nine kites ---------- */
  var kites = $('[data-kites]'), cap = $('[data-kcap]');
  var list = [];
  if (kites && NB.flags) {
    NB.flags.forEach(function (f, i) {
      var li = document.createElement('li');
      li.className = 'kite';
      li.style.setProperty('--n', i);
      li.innerHTML =
        '<button type="button" class="k-btn" data-f="' + (0.7 + (i % 3) * 0.25) + '">' +
        '<span class="k-sail"><img src="' + assets + f.code + '.' + f.ext + '" alt="' + f.name + '" width="92" height="92" decoding="async"></span>' +
        '<svg class="k-tail" viewBox="0 0 40 60" aria-hidden="true" focusable="false">' +
        '<path class="t1" d="M20 0 C6 12 34 20 20 32 S8 48 20 58" fill="none" stroke-width="5" stroke-linecap="round"/>' +
        '<path class="t2" d="M21 18 l-9 -6 v12z M21 18 l9 -6 v12z M19 44 l-9 -6 v12z M19 44 l9 -6 v12z"/></svg>' +
        '</button>';
      var btn = li.firstChild;
      btn.addEventListener('click', function () {
        li.classList.remove('soar'); void li.offsetWidth; li.classList.add('soar');
        if (cap) cap.textContent = f.name + ' takes flight';
        gust = 14 * (i % 2 ? 1 : -1);
        kick();
      });
      kites.appendChild(li);
      list.push({ el: btn, f: parseFloat(btn.getAttribute('data-f')), w: 0 });
    });
  }

  /* wind: pointer position and scroll speed lean every kite */
  var target = 0, gust = 0, running = false, hero = $('[data-wind]');
  function frame() {
    gust *= 0.94;
    var t = target + gust, moving = false;
    list.forEach(function (k) {
      var goal = t * k.f;
      k.w += (goal - k.w) * 0.09;
      if (Math.abs(goal - k.w) > 0.05) moving = true;
      k.el.style.transform = 'rotate(' + k.w.toFixed(2) + 'deg)';
    });
    if (moving || Math.abs(gust) > 0.1 || target !== 0) requestAnimationFrame(frame); else running = false;
  }
  function kick() { if (!running && !reduce && !document.hidden) { running = true; requestAnimationFrame(frame); } }
  if (hero && !reduce) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      target = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 2))) * 16;
      kick();
    });
    hero.addEventListener('pointerleave', function () { target = 0; kick(); });
    hero.addEventListener('pointerup', function (e) { if (e.pointerType === 'touch') { target = 0; kick(); } });
  }
  var lastY = window.scrollY;
  var prog = $('[data-progress]'), pending = false;
  function onScroll() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      var y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
      if (prog && max > 0) prog.style.transform = 'scaleY(' + Math.min(1, y / max).toFixed(4) + ')';
      if (!reduce) { gust = Math.max(-16, Math.min(16, gust + (y - lastY) * 0.35)); kick(); }
      lastY = y;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveals ---------- */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }
  finish();

  function finish() { if (window.__nbFs) clearTimeout(window.__nbFs); }
})();
