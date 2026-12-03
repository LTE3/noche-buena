/* Noche Buena x032: bar counter from above. Shared by splash and home. */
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

  /* ---------- reveals ---------- */
  function initReveals() {
    var els = $$('.rv');
    if (!els.length) return;
    els.forEach(function (el, i) { el.style.setProperty('--r', (i % 3) * 70 + 'ms'); });
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- signature: set a glass down on the bar ---------- */
  var DRINKS = ['coq', 'san', 'pon', 'cra'];
  var round = 0;
  function initGlasses() {
    var bar = $('[data-bartop]'), layer = $('[data-glasses]');
    if (!bar || !layer) return;
    var countEl = $('[data-rounds]');
    var live = [];

    function setGlass(x, y) {
      if (live.length >= 14) {
        var old = live.shift();
        if (old && old.parentNode) old.parentNode.removeChild(old);
      }
      var kind = DRINKS[round % DRINKS.length];
      round++;
      if (countEl) countEl.textContent = round;
      var rot = Math.round(Math.random() * 360);

      var wet = doc.createElement('div');
      wet.className = 'wet';
      wet.style.left = x + 'px'; wet.style.top = y + 'px';

      var g = doc.createElement('div');
      g.className = 'glass g-' + kind;
      g.style.left = x + 'px'; g.style.top = y + 'px';
      g.innerHTML = '<span class="sh"></span><span class="body"></span><span class="gn" style="--gr:' + rot + 'deg"></span><span class="gl"></span>';

      layer.appendChild(wet);
      layer.appendChild(g);
      live.push(wet); live.push(g);
      setTimeout(function () { if (g.parentNode) g.parentNode.removeChild(g); }, reduce ? 3000 : 4300);
      setTimeout(function () {
        if (wet.parentNode) wet.parentNode.removeChild(wet);
        var ix = live.indexOf(wet); if (ix > -1) live.splice(ix, 1);
        ix = live.indexOf(g); if (ix > -1) live.splice(ix, 1);
      }, reduce ? 6000 : 15000);
    }

    doc.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('a,button,input,select,textarea,label,nav,header,[data-noglass]')) return;
      var r = bar.getBoundingClientRect();
      setGlass(e.clientX - r.left, e.clientY - r.top);
    });

    var pour = $('[data-pour]');
    if (pour) {
      pour.addEventListener('click', function () {
        var r = bar.getBoundingClientRect();
        var w = bar.clientWidth;
        var x = w * (0.18 + Math.random() * 0.64);
        var y = -r.top + window.innerHeight * (0.3 + Math.random() * 0.45);
        setGlass(x, y);
      });
    }
  }

  initCountdown();
  initNav();
  initFacts();
  initReveals();
  initGlasses();
})();
