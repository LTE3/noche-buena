/* Noche Buena z36: cotton candy sky. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- countdown / status ---------- */
  var opens = Date.parse(NB.openingDate || '');
  var closes = Date.parse(NB.closingDate || '');
  var live = $('[data-cd-live]');
  var msg = $('[data-cd-msg]');
  var status = $('[data-status]');
  var dateEl = $('[data-open-date]');
  var cd = {};
  $$('[data-cd]').forEach(function (el) { cd[el.getAttribute('data-cd')] = el; });

  var longDate = '', shortDate = '';
  if (!isNaN(opens)) {
    try {
      longDate = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens));
      shortDate = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens));
    } catch (e) { longDate = ''; shortDate = ''; }
  }
  if (dateEl) { if (longDate) dateEl.textContent = longDate; else dateEl.hidden = true; }

  function tick() {
    var now = Date.now();
    var state = 'before';
    if (!isNaN(opens) && now >= opens) state = 'open';
    if (!isNaN(closes) && now >= closes) state = 'closed';
    if (state === 'before') {
      var t = isNaN(opens) ? 0 : Math.max(0, Math.floor((opens - now) / 1000));
      var parts = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
      Object.keys(cd).forEach(function (k) { if (cd[k] && parts[k] !== undefined) cd[k].textContent = pad(parts[k]); });
      if (live) live.hidden = false;
      if (msg) msg.hidden = true;
      if (status) status.textContent = shortDate ? 'Opening night: ' + shortDate : 'Opening night coming soon';
    } else {
      var text = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (live) live.hidden = true;
      if (msg) { msg.hidden = false; msg.textContent = text; }
      if (status) status.textContent = text;
    }
  }
  if (live || status) {
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- pause ambient loops when the tab is hidden ---------- */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* ---------- signature: tap the balloon ----------
     The burner flares, the balloon lifts, a burst of stars flies out.
     On the home page the balloon also drifts up as you scroll. */
  var balloon = $('[data-balloon]');
  var burst = $('[data-burst]');
  var fireTimer = 0;
  var starColors = ['#FFC8DD', '#fff', '#A9DEF9', '#CDB4DB', '#FF9EC7'];

  function makeStar(color) {
    var s = document.createElement('span');
    s.className = 'spark';
    s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 1.5l3 7.3 7.8.6-6 5.1 1.9 7.6L12 17.9 5.3 22.1l1.9-7.6-6-5.1 7.8-.6z" fill="' + color + '" stroke="#1B2A5C" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    return s;
  }
  function throwStars() {
    if (!burst || reduce || typeof burst.animate !== 'function') return;
    while (burst.children.length > 30) burst.removeChild(burst.firstChild);
    var n = 11;
    for (var i = 0; i < n; i++) {
      var el = makeStar(starColors[i % starColors.length]);
      burst.appendChild(el);
      var a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
      var dist = 70 + Math.random() * 80;
      var dx = Math.cos(a) * dist;
      var dy = Math.sin(a) * dist - 40;
      var rot = (Math.random() * 240 - 120) | 0;
      var anim = el.animate([
        { transform: 'translate(-50%,-50%) scale(.6) rotate(0deg)', opacity: 1, offset: 0 },
        { transform: 'translate(calc(-50% + ' + (dx * 0.8).toFixed(1) + 'px),calc(-50% + ' + (dy * 0.8).toFixed(1) + 'px)) scale(1) rotate(' + (rot * 0.7) + 'deg)', opacity: 1, offset: 0.6 },
        { transform: 'translate(calc(-50% + ' + dx.toFixed(1) + 'px),calc(-50% + ' + (dy + 24).toFixed(1) + 'px)) scale(.9) rotate(' + rot + 'deg)', opacity: 0, offset: 1 }
      ], { duration: 900 + Math.random() * 300, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
      anim.onfinish = (function (node) { return function () { if (node.parentNode) node.parentNode.removeChild(node); }; })(el);
    }
  }
  if (balloon) {
    balloon.addEventListener('click', function () {
      balloon.classList.add('fire', 'fired');
      clearTimeout(fireTimer);
      fireTimer = setTimeout(function () { balloon.classList.remove('fire'); }, 900);
      throwStars();
    });
  }

  var stageEl = $('[data-stage]');
  if (stageEl && $('#hero') && !reduce) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.pageYOffset || 0;
        stageEl.style.setProperty('--sc', Math.min(y * 0.22, 90).toFixed(1));
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- home page only from here ---------- */
  if (!$('#hero')) return;

  /* menu */
  var burger = $('.burger');
  var panel = $('#menu');
  function setMenu(open) {
    if (!burger || !panel) return;
    panel.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) setMenu(false); });
  }

  /* scroll reveals (once) */
  var targets = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('in'); });
  }

  /* hours from config */
  var list = $('[data-hours]');
  if (list && NB.hours && NB.hours.length) {
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'hday'; d.textContent = h.day;
      var i = document.createElement('i'); i.className = 'hdots';
      var t = document.createElement('span'); t.className = 'htime'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(i); li.appendChild(t);
      list.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed) { if (NB.closedLine) closed.textContent = NB.closedLine; else closed.hidden = true; }

  /* package perks from config */
  var pkg = $('[data-package]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = '';
    NB.packageIncludes.forEach(function (p) {
      var li = document.createElement('li');
      li.textContent = p;
      pkg.appendChild(li);
    });
  }

  /* location from config */
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go = $('[data-google]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + q; go.hidden = false; }
  }
  if (NB.instagram) {
    var ig = $('[data-ig]'), igw = $('[data-ig-wrap]');
    if (ig && igw) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); igw.hidden = false; }
  }

  /* reserve links: same tab when NB.reserveUrl is set, else the page scrolls or a quiet inline note shows */
  var url = NB.reserveUrl || '';
  var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
  $$('[data-reserve]').forEach(function (a) {
    if (url) { a.setAttribute('href', url); a.removeAttribute('target'); return; }
    var box = a.closest('[data-box]');
    if (!box) return;
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var m = $('[data-msg]', box);
      if (m) m.hidden = false;
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (mail) { a.setAttribute('href', mail); return; }
    var box = a.closest('[data-box]');
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var m = $('[data-msg]', box || document);
      if (m) m.hidden = false;
    });
  });
})();
