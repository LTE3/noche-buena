/* Noche Buena, "Road signs". Shared by the entrance and home pages. Every query is guarded. */
(function () {
  'use strict';
  window.__nbOK = true;
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------- countdown (entrance) ---------- */
  function initCountdown() {
    var cells = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    var pre = $$('[data-cd-pre]');
    var msg = $('[data-cd-msg]');
    var dateEl = $('[data-cd-date]');
    if (!cells.d || !NB.openingDate) { return; }
    var open = new Date(NB.openingDate).getTime();
    var close = new Date(NB.closingDate).getTime();
    if (isNaN(open)) { return; }
    if (dateEl) {
      try {
        dateEl.textContent = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
        }).format(new Date(open)) + ' (New York time)';
      } catch (e) { dateEl.textContent = ''; }
    }
    var last = {};
    function put(k, v) {
      var el = cells[k];
      if (!el || last[k] === v) { return; }
      last[k] = v;
      el.textContent = v;
    }
    function showPre(on) {
      pre.forEach(function (el) { el.hidden = !on; });
    }
    function tick() {
      if (document.hidden) { return; }
      var now = Date.now();
      if (now < open) {
        showPre(true);
        if (msg) { msg.hidden = true; }
        var diff = Math.floor((open - now) / 1000);
        put('d', pad(Math.floor(diff / 86400)));
        put('h', pad(Math.floor(diff % 86400 / 3600)));
        put('m', pad(Math.floor(diff % 3600 / 60)));
        put('s', pad(diff % 60));
      } else {
        showPre(false);
        if (msg) {
          msg.hidden = false;
          msg.textContent = (!isNaN(close) && now >= close) ? 'See you next Navidad' : 'Now Open';
        }
      }
    }
    tick();
    setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
  }

  /* ---------- reserve buttons ---------- */
  function showSoon(el) {
    var card = el.closest ? el.closest('[data-card]') : null;
    var s = card ? $('.soon', card) : null;
    if (s) { s.hidden = false; }
  }
  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
      } else if (a.hasAttribute('data-soon')) {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else {
        a.addEventListener('click', function () { showSoon(a); });
      }
    });
  }

  /* ---------- hours, location, footer ---------- */
  function initFacts() {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      list.textContent = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        var d = document.createElement('span'); d.className = 'hours__d'; d.textContent = h.day;
        var dot = document.createElement('i');
        var t = document.createElement('span'); t.className = 'hours__t'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(dot); li.appendChild(t);
        list.appendChild(li);
      });
    }
    var cl = $('[data-closed]');
    if (cl && NB.closedLine) { cl.textContent = NB.closedLine; }
    var v = $('[data-venue]'); if (v && NB.venue) { v.textContent = NB.venue; }
    var ar = $('[data-area]'); if (ar && NB.area) { ar.textContent = NB.area; }
    var ad = $('[data-address]'); if (ad && NB.address) { ad.textContent = NB.address; }
    var maps = $('[data-maps]');
    var nomap = $('[data-nomap]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]', maps), gg = $('[data-google]', maps);
      if (ap) { ap.setAttribute('href', 'https://maps.apple.com/?q=' + q); }
      if (gg) { gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q); }
      maps.hidden = false;
      if (nomap) { nomap.hidden = true; }
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      var link = $('[data-ig-link]', ig);
      if (link) { link.setAttribute('href', 'https://instagram.com/' + NB.instagram); ig.hidden = false; }
    }
  }

  /* ---------- menu ---------- */
  function initMenu() {
    var btn = $('.burger'), panel = $('#menu');
    if (!btn || !panel) { return; }
    function set(open) {
      panel.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function () { set(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });
    document.addEventListener('click', function (e) {
      if (panel.classList.contains('open') && !panel.contains(e.target) && !btn.contains(e.target)) { set(false); }
    });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var items = $$('.rv');
    if (!items.length) { return; }
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- signature: the NEXT EXIT sign ---------- */
  function initExit() {
    var el = $('[data-exit]');
    if (!el) { return; }
    var ids = ['hero', 'about', 'reserve', 'hours', 'location'];
    var secs = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (secs.length < 2) { return; }
    var nName = $('[data-exit-num]', el), tName = $('[data-exit-name]', el), dName = $('[data-exit-dist]', el);
    var labels = { about: 'About', reserve: 'Reserve', hours: 'Hours', location: 'Location' };
    var nums = { about: 'Exit 1', reserve: 'Exit 2', hours: 'Exit 3', location: 'Exit 4' };
    var target = null, shownId = '', shownDist = '', ticking = false;

    function dist(dy, vh) {
      if (dy < vh * 0.2) { return 'NOW'; }
      var q = Math.round(dy / (vh * 0.55)); /* quarter miles */
      q = Math.min(Math.max(q, 1), 8);
      var whole = Math.floor(q / 4), r = q % 4;
      var f = r === 1 ? '1/4' : r === 2 ? '1/2' : r === 3 ? '3/4' : '';
      return (whole ? whole + (f ? ' ' : '') : '') + f + ' MI';
    }
    function update() {
      ticking = false;
      var vh = window.innerHeight || 800;
      var cur = 0;
      for (var i = 0; i < secs.length; i++) {
        if (secs[i].getBoundingClientRect().top <= vh * 0.4) { cur = i; }
      }
      var next = secs[cur + 1];
      var id, nameTxt, numTxt, d;
      if (!next) {
        id = 'top'; target = null; nameTxt = 'Back to start'; numTxt = 'End of road'; d = 'UP';
      } else {
        id = next.id; target = next; nameTxt = labels[id] || id; numTxt = nums[id] || 'Exit';
        d = dist(next.getBoundingClientRect().top - vh * 0.08, vh);
      }
      if (id !== shownId) {
        shownId = id;
        if (nName) { nName.textContent = numTxt; }
        if (tName) { tName.textContent = nameTxt; }
        el.classList.toggle('up', id === 'top');
        el.setAttribute('href', next ? '#' + id : '#hero');
        if (!reduce) {
          el.classList.remove('bump');
          void el.offsetWidth;
          el.classList.add('bump');
        }
      }
      if (d !== shownDist) { shownDist = d; if (dName) { dName.textContent = d; } }
    }
    function req() { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    el.addEventListener('click', function (e) {
      e.preventDefault();
      var beh = reduce ? 'auto' : 'smooth';
      if (target) { target.scrollIntoView({ behavior: beh, block: 'start' }); }
      else { window.scrollTo({ top: 0, behavior: beh }); }
    });
    update();
  }

  function init() {
    initCountdown();
    initReserve();
    initFacts();
    initMenu();
    initReveal();
    initExit();
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
