/* Noche Buena x034: shared by splash and home */
(function () {
  'use strict';
  document.documentElement.setAttribute('data-ok', '1');
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---- reserve and inquire buttons ---- */
  function showSoon(a, e) {
    var c = a.closest('[data-card]');
    var n = c ? $('[data-soon]', c) : null;
    if (n) { e.preventDefault(); n.hidden = false; }
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
    else { a.setAttribute('href', '#reserve'); a.addEventListener('click', function (e) { showSoon(a, e); }); }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena private event')); }
    else { a.setAttribute('href', '#reserve'); a.addEventListener('click', function (e) { showSoon(a, e); }); }
  });

  /* ---- countdown ---- */
  var open = new Date(NB.openingDate).getTime();
  var close = new Date(NB.closingDate).getTime();
  var wrap = $('[data-cd-wrap]');
  var st = $('[data-cd-status]');
  var cells = {};
  ['d', 'h', 'm', 's'].forEach(function (k) { cells[k] = $('[data-cd="' + k + '"]'); });
  function dateLabel() {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(open)) + ' ET';
    } catch (e) { return ''; }
  }
  function tick() {
    if (!wrap && !st) return;
    var now = Date.now();
    if (isNaN(open)) { if (wrap) wrap.hidden = true; if (st) st.textContent = 'Opening night coming soon'; return; }
    if (now < open) {
      var t = Math.floor((open - now) / 1000);
      var v = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
      Object.keys(v).forEach(function (k) { if (cells[k]) cells[k].textContent = pad(v[k]); });
      if (wrap) wrap.hidden = false;
      if (st) st.textContent = dateLabel();
    } else if (!isNaN(close) && now >= close) {
      if (wrap) wrap.hidden = true;
      if (st) st.textContent = 'See you next Navidad';
    } else {
      if (wrap) wrap.hidden = true;
      if (st) st.textContent = 'Now Open';
    }
  }
  var timer = null;
  function startTimer() { if (!timer) timer = setInterval(tick, 1000); }
  function stopTimer() { clearInterval(timer); timer = null; }
  if (wrap || st) {
    tick(); startTimer();
    document.addEventListener('visibilitychange', function () { if (document.hidden) stopTimer(); else { tick(); startTimer(); } });
  }

  /* ---- splash: the train fills the screen, doors open, then we go ---- */
  var enter = $('[data-enter]');
  if (enter && !reduce) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      document.body.classList.add('go');
      setTimeout(function () { window.location.href = enter.getAttribute('href'); }, 950);
    });
    window.addEventListener('pageshow', function () { document.body.classList.remove('go'); });
  }

  /* ---- menu ---- */
  var btn = $('[data-menu-btn]');
  var menu = $('[data-menu]');
  if (btn && menu) {
    var setMenu = function (o) {
      menu.classList.toggle('open', o);
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    };
    btn.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---- reveals ---- */
  var rv = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  /* ---- "Now at" station chip ---- */
  var chip = $('.chip');
  var chipT = $('[data-chip]');
  var stops = $$('[data-stop]');
  if (chip && chipT && stops.length && 'IntersectionObserver' in window) {
    var current = '';
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var name = e.target.getAttribute('data-stop');
        if (name === current) return;
        current = name;
        chipT.textContent = name;
        chip.classList.remove('flip');
        void chip.offsetWidth;
        chip.classList.add('flip');
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    stops.forEach(function (s) { so.observe(s); });
  }

  /* ---- hours ---- */
  var hb = $('[data-hours]');
  if (hb && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
    hb.innerHTML = '';
    NB.hours.forEach(function (h) {
      var r = document.createElement('div');
      r.className = 'hrow' + (today === h.day ? ' today' : '');
      var a = document.createElement('span'); a.className = 'hday'; a.textContent = h.day;
      var b = document.createElement('span'); b.className = 'htime'; b.textContent = h.time;
      r.appendChild(a); r.appendChild(b); hb.appendChild(r);
    });
  }
  var cl = $('[data-closed]');
  if (cl && NB.closedLine) cl.textContent = NB.closedLine;

  /* ---- location ---- */
  function setText(sel, v) { if (!v) return; $$(sel).forEach(function (e) { e.textContent = v; }); }
  setText('[data-venue]', NB.venue);
  setText('[data-address]', NB.address);
  setText('[data-area]', NB.area);
  var maps = $('[data-maps]');
  if (maps) {
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'); var go = $('[data-google]');
      if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + q);
      if (go) go.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
    } else { maps.hidden = true; }
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.setAttribute('href', 'https://instagram.com/' + NB.instagram); ig.hidden = false; }
})();
