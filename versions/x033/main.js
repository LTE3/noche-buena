/* Noche Buena x033: vintage labels that peel and stick. Shared by splash and home. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var doc = document;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- countdown ---------- */
  function initCountdown() {
    var box = $('[data-cd]');
    if (!box) return;
    var open = new Date(NB.openingDate).getTime();
    var close = new Date(NB.closingDate).getTime();
    var grid = $('[data-cd-grid]', box), label = $('[data-cd-label]', box), dateEl = $('[data-open-date]', box);
    var el = { d: $('[data-d]', box), h: $('[data-h]', box), m: $('[data-m]', box), s: $('[data-s]', box) };
    if (dateEl && !isNaN(open)) {
      try {
        dateEl.textContent = new Date(open).toLocaleString('en-US', {
          timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
        }) + ' ET';
      } catch (e) { dateEl.textContent = ''; }
    }
    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    function set(k, v) { if (el[k]) el[k].textContent = v; }
    function tick() {
      var now = Date.now();
      if (isNaN(open)) return;
      if (now < open) {
        var t = Math.floor((open - now) / 1000);
        set('d', pad(Math.floor(t / 86400)));
        set('h', pad(Math.floor(t % 86400 / 3600)));
        set('m', pad(Math.floor(t % 3600 / 60)));
        set('s', pad(t % 60));
        if (grid) grid.hidden = false;
        if (label) label.textContent = 'Opening night';
        if (dateEl) dateEl.hidden = false;
      } else {
        if (grid) grid.hidden = true;
        if (dateEl) dateEl.hidden = true;
        if (label) label.textContent = now < close ? 'Now Open' : 'See you next Navidad';
      }
    }
    tick();
    setInterval(function () { if (!doc.hidden) tick(); }, 1000);
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) tick(); });
  }

  /* ---------- nav ---------- */
  function initNav() {
    var btn = $('[data-menu-btn]'), panel = $('[data-menu]');
    if (!btn || !panel) return;
    function setOpen(o) {
      panel.classList.toggle('open', o);
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      doc.body.classList.toggle('menu-open', o);
    }
    btn.addEventListener('click', function () { setOpen(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 860) setOpen(false); });
  }

  /* ---------- facts from config ---------- */
  function soonFor(a, e) {
    var card = a.closest('[data-card]');
    var note = card && $('[data-soon]', card);
    if (note) { e.preventDefault(); note.hidden = false; }
  }
  function initFacts() {
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) a.setAttribute('href', NB.reserveUrl);
      else a.addEventListener('click', function (e) { soonFor(a, e); });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: private event inquiry'));
      else a.addEventListener('click', function (e) { soonFor(a, e); });
    });
    var hl = $('[data-hours]');
    if (hl && NB.hours && NB.hours.length) {
      var today = '';
      try { today = new Date().toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long' }); } catch (e) { today = ''; }
      hl.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = doc.createElement('li');
        var a = doc.createElement('span'), b = doc.createElement('i'), c = doc.createElement('span');
        a.className = 'd'; a.textContent = h.day;
        b.className = 'dots'; b.setAttribute('aria-hidden', 'true');
        c.className = 't'; c.textContent = h.time;
        li.appendChild(a); li.appendChild(b); li.appendChild(c);
        if (h.day === today) li.className = 'today';
        hl.appendChild(li);
      });
    }
    var cl = $('[data-closed]');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;
    var pk = $('[data-package-line]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) pk.textContent = NB.packageIncludes.join(' • ');
    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
    var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'), go = $('[data-google]');
      if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + q);
      if (go) go.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
      maps.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.setAttribute('href', 'https://instagram.com/' + NB.instagram); ig.hidden = false; }
  }

  /* ---------- reveals: labels stick on as they arrive ---------- */
  function initReveals() {
    var els = $$('.rv');
    if (!els.length) return;
    els.forEach(function (el, i) { el.style.setProperty('--r', (i % 3) * 80 + 'ms'); });
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- signature: peel a label off, stick it anywhere ---------- */
  function initPeel() {
    var stage = $('[data-stage]');
    var items = $$('[data-peel]');
    if (!stage || !items.length) return;
    var countEl = $('[data-stuck]');

    function updateCount() {
      var n = 0;
      items.forEach(function (it) { if (it.__free) n++; });
      if (countEl) countEl.textContent = n;
    }
    function place(el, x, y, r) {
      var sw = stage.clientWidth, sh = stage.clientHeight;
      var w = el.offsetWidth, h = el.offsetHeight;
      x = Math.max(0, Math.min(sw - w, x));
      y = Math.max(0, Math.min(sh - h, y));
      el.__x = x; el.__y = y;
      if (r != null) el.__r = r;
      el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + (el.__r || 0) + 'deg)';
    }
    function free(el) {
      if (el.__free) return;
      var r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
      el.__home = el.parentNode; el.__next = el.nextSibling;
      el.style.width = r.width + 'px'; el.style.height = r.height + 'px';
      el.classList.add('free');
      stage.appendChild(el);
      el.__free = true; el.__r = 0;
      place(el, r.left - s.left, r.top - s.top, 0);
    }
    function smack(el) {
      el.classList.remove('smack');
      void el.offsetWidth;
      el.classList.add('smack');
    }

    items.forEach(function (el) {
      var down = false, ox = 0, oy = 0, pid = null;
      el.addEventListener('pointerdown', function (e) {
        if (e.button > 0) return;
        e.preventDefault();
        free(el);
        var r = el.getBoundingClientRect();
        ox = e.clientX - r.left; oy = e.clientY - r.top;
        down = true; pid = e.pointerId;
        try { el.setPointerCapture(pid); } catch (err) { /* ignore */ }
        el.classList.remove('smack', 'hint');
        el.classList.add('lifted');
        updateCount();
      });
      el.addEventListener('pointermove', function (e) {
        if (!down || e.pointerId !== pid) return;
        var s = stage.getBoundingClientRect();
        place(el, e.clientX - s.left - ox, e.clientY - s.top - oy, null);
        if (e.clientY > window.innerHeight - 60) window.scrollBy(0, 14);
        else if (e.clientY < 80) window.scrollBy(0, -14);
      });
      function end() {
        if (!down) return;
        down = false;
        el.classList.remove('lifted');
        place(el, el.__x, el.__y, Math.round((Math.random() * 10 - 5) * 10) / 10);
        smack(el);
      }
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); scatterOne(el); }
      });
    });

    function scatterOne(el) {
      free(el);
      var s = stage.getBoundingClientRect();
      var w = el.offsetWidth;
      var x = 10 + Math.random() * Math.max(10, stage.clientWidth - w - 20);
      var y = window.innerHeight * (0.22 + Math.random() * 0.5) - s.top;
      el.classList.remove('hint');
      place(el, x, y, Math.round((Math.random() * 16 - 8) * 10) / 10);
      smack(el);
      updateCount();
    }
    function reset() {
      items.forEach(function (el) {
        if (!el.__free) return;
        el.__free = false;
        el.classList.remove('free', 'lifted', 'smack');
        el.style.transform = ''; el.style.width = ''; el.style.height = '';
        var home = el.__home;
        if (home) home.insertBefore(el, el.__next && el.__next.parentNode === home ? el.__next : null);
        smack(el);
      });
      updateCount();
    }
    var sc = $('[data-scatter]');
    if (sc) sc.addEventListener('click', function () { items.forEach(scatterOne); });
    var pa = $('[data-peelall]');
    if (pa) pa.addEventListener('click', reset);

    if (!reduce) {
      items.forEach(function (el, i) { el.style.setProperty('--hd', (1.2 + i * 0.35) + 's'); el.classList.add('hint'); });
    }
    updateCount();
  }

  initCountdown();
  initNav();
  initFacts();
  initReveals();
  initPeel();
})();
