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

  function finish() { if (window.__nbFs) clearTimeout(window.__nbFs); }

  /* ---------- countdown / state ---------- */
  var openT = new Date(NB.openingDate).getTime();
  var closeT = new Date(NB.closingDate).getTime();
  function fmt(d) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d) + ' ET';
    } catch (e) { return d.toDateString(); }
  }
  $$('[data-cd-date]').forEach(function (el) { if (!isNaN(openT)) el.textContent = fmt(new Date(openT)); });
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

  /* ---------- splash: the lid swings up ---------- */
  var chest = $('[data-chest]');
  var enter = $('[data-enter]');
  if (enter && chest && !reduce) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      chest.classList.add('opening');
      setTimeout(function () { window.location.href = enter.getAttribute('href'); }, 620);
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
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('b'); a.textContent = h.day;
      var dots = document.createElement('i');
      var b = document.createElement('span'); b.textContent = h.time;
      li.appendChild(a); li.appendChild(dots); li.appendChild(b);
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

  /* ---------- the nine drawers ---------- */
  var list = $('[data-drawers]'), cap = $('[data-dcap]');
  var DEFAULT_CAP = 'Pull a drawer to see its country';
  var drawers = [];
  function closeAll(except) {
    drawers.forEach(function (d) {
      if (d.li === except) return;
      d.li.classList.remove('open');
      d.btn.setAttribute('aria-expanded', 'false');
    });
  }
  if (list && NB.flags) {
    NB.flags.forEach(function (f) {
      var li = document.createElement('li');
      li.className = 'drawer';
      var inner = document.createElement('div');
      inner.className = 'interior';
      var nm = document.createElement('span');
      nm.textContent = f.name;
      inner.appendChild(nm);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dfront lac';
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', f.name);
      btn.innerHTML = '<span class="enamel"><img src="' + assets + f.code + '.' + f.ext + '" alt="" width="120" height="80" decoding="async"></span><span class="pull" aria-hidden="true"></span>';
      btn.addEventListener('click', function () {
        var isOpen = li.classList.contains('open');
        closeAll(li);
        if (isOpen) {
          li.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
          if (cap) cap.textContent = DEFAULT_CAP;
        } else {
          li.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
          if (cap) cap.textContent = f.name;
        }
      });
      li.appendChild(inner);
      li.appendChild(btn);
      list.appendChild(li);
      drawers.push({ li: li, btn: btn });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeAll(null); if (cap) cap.textContent = DEFAULT_CAP; }
    });
  }

  /* ---------- gloss follows pointer over lacquer ---------- */
  if (!reduce && window.matchMedia && window.matchMedia('(hover:hover)').matches) {
    var raf = 0, px = 30;
    document.addEventListener('pointermove', function (e) {
      px = Math.round((e.clientX / Math.max(1, window.innerWidth)) * 100);
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        document.documentElement.style.setProperty('--gx', px + '%');
      });
    }, { passive: true });
  }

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
})();
