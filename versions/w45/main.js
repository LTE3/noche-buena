/* Noche Buena w45: folded paper. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbok = 1;

  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---- countdown ---- */
  var cd = $('[data-cd]');
  if (cd) {
    var openAt = new Date(NB.openingDate).getTime();
    var closeAt = new Date(NB.closingDate).getTime();
    var elS = $('[data-cd-state]', cd), elD = $('[data-cd-d]', cd), elH = $('[data-cd-h]', cd),
        elM = $('[data-cd-m]', cd), elSec = $('[data-cd-s]', cd), elDate = $('[data-cd-date]', cd);
    var dateText = '';
    try {
      dateText = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(new Date(openAt));
    } catch (e) { dateText = ''; }

    var tick = function () {
      var now = Date.now();
      if (isNaN(openAt) || now >= openAt) {
        if (!isNaN(closeAt) && now >= closeAt) {
          cd.setAttribute('data-state', 'after');
          if (elS) elS.textContent = 'See you next Navidad';
        } else {
          cd.setAttribute('data-state', 'open');
          if (elS) elS.textContent = 'Now Open';
        }
        return;
      }
      cd.setAttribute('data-state', 'before');
      var s = Math.floor((openAt - now) / 1000);
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      if (elS) elS.textContent = 'Opening night';
      if (elD) elD.textContent = pad(d);
      if (elH) elH.textContent = pad(h);
      if (elM) elM.textContent = pad(m);
      if (elSec) elSec.textContent = pad(s);
      if (elDate) elDate.textContent = dateText;
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---- pause ambient loops when the tab is hidden ---- */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* ---- scroll to a section ---- */
  function scrollToId(id) {
    var el = document.getElementById(id);
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---- menu ---- */
  var burger = $('[data-burger]'), panel = $('[data-panel]');
  if (burger && panel) {
    var setNav = function (open) {
      panel.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    burger.addEventListener('click', function () { setNav(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });
    document.addEventListener('click', function (e) {
      if (panel.classList.contains('open') && !panel.contains(e.target) && !burger.contains(e.target)) setNav(false);
    });
  }

  /* ---- reserve buttons ---- */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var host = a.parentNode;
        var p = host.querySelector('.soon');
        if (!p) {
          p = document.createElement('p');
          p.className = 'soon';
          p.setAttribute('role', 'status');
          p.textContent = 'Reservations open soon. Gracias for your patience.';
          host.appendChild(p);
        }
      });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
    } else {
      a.addEventListener('click', function (e) { e.preventDefault(); scrollToId('reserve'); });
    }
  });

  /* ---- envelopes: tap to unfold ---- */
  $$('[data-env]').forEach(function (env) {
    var btn = $('.env-btn', env), letter = $('.letter', env), hint = $('.env-hint', env);
    if (!btn || !letter) return;
    letter.hidden = true;
    btn.addEventListener('click', function () {
      var open = !env.classList.contains('open');
      env.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      letter.hidden = !open;
      if (hint) hint.textContent = open ? 'Tap to close' : 'Tap to open';
    });
  });

  /* ---- config-driven facts ---- */
  var hl = $('[data-hours]');
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'day'; d.textContent = h.day;
      var t = document.createElement('span'); t.className = 'time'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(t); hl.appendChild(li);
    });
  }
  var cl = $('[data-closed]');
  if (cl && NB.closedLine) cl.textContent = NB.closedLine;

  var pk = $('[data-package]');
  if (pk && NB.packageIncludes && NB.packageIncludes.length) {
    pk.innerHTML = '';
    NB.packageIncludes.forEach(function (x) {
      var li = document.createElement('li'); li.textContent = x; pk.appendChild(li);
    });
  }

  $$('[data-area]').forEach(function (e) { if (NB.area) e.textContent = NB.area; });
  $$('[data-venue]').forEach(function (e) { if (NB.venue) e.textContent = NB.venue; });
  $$('[data-address]').forEach(function (e) { if (NB.address) e.textContent = NB.address; });
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]', maps), gg = $('[data-google]', maps);
    if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + q);
    if (gg) gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    ig.setAttribute('href', 'https://instagram.com/' + NB.instagram);
    ig.textContent = 'Instagram @' + NB.instagram;
    ig.hidden = false;
  }

  /* ---- scroll reveal ---- */
  var rv = $$('.rv');
  if (rv.length) {
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      rv.forEach(function (el) { io.observe(el); });
    } else {
      rv.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ---- signature: paper folds with scroll in crease steps; pinwheels turn with scroll ---- */
  var folds = $$('.fold, .bloom');
  var spins = $$('[data-spin]');
  var queued = false;
  function update() {
    queued = false;
    var vh = window.innerHeight || 800;
    folds.forEach(function (el) {
      var top = el.getBoundingClientRect().top;
      var p = (vh * 0.97 - top) / (vh * 0.34);
      p = p < 0 ? 0 : (p > 1 ? 1 : p);
      p = Math.round(p * 4) / 4;
      if (top < 0) p = 1;
      if (el._p !== p) { el._p = p; el.style.setProperty('--p', p); }
    });
    var y = window.pageYOffset || 0;
    spins.forEach(function (el) {
      var k = parseFloat(el.getAttribute('data-spin')) || 0.2;
      el.style.setProperty('--sp', (y * k).toFixed(1) + 'deg');
    });
  }
  function request() {
    if (!queued) { queued = true; window.requestAnimationFrame(update); }
  }
  if (!reduce && (folds.length || spins.length)) {
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
  }
})();
