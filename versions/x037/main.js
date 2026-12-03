/* Noche Buena x037: night taxi. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  window.__nbok = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function setText(sel, v) { var el = $(sel); if (el) el.textContent = v; }

  /* ---------- countdown (splash) ---------- */
  var cd = $('[data-cd]');
  function showState(st) {
    $$('[data-show]').forEach(function (el) { el.hidden = el.getAttribute('data-show') !== st; });
  }
  function tick() {
    if (!cd) return;
    var now = Date.now();
    var o = Date.parse(NB.openingDate);
    var c = Date.parse(NB.closingDate);
    if (isNaN(o)) { showState('pre'); return; }
    if (now < o) {
      showState('pre');
      var s = Math.max(0, Math.floor((o - now) / 1000));
      setText('[data-cd-d]', pad(Math.floor(s / 86400)));
      setText('[data-cd-h]', pad(Math.floor((s % 86400) / 3600)));
      setText('[data-cd-m]', pad(Math.floor((s % 3600) / 60)));
      setText('[data-cd-s]', pad(s % 60));
    } else if (isNaN(c) || now < c) {
      showState('open');
    } else {
      showState('post');
    }
  }
  if (cd) {
    try {
      var od = new Date(NB.openingDate);
      if (!isNaN(od.getTime())) {
        var fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(od);
        setText('[data-cd-date]', 'Doors open ' + fmt + ' ET');
      }
    } catch (e) { /* keep fallback text */ }
    tick();
    setInterval(tick, 1000);
  }

  /* honk the cab on the splash */
  var cab = $('[data-honk]');
  if (cab) {
    cab.addEventListener('click', function () {
      cab.classList.add('honk');
      setTimeout(function () { cab.classList.remove('honk'); }, 750);
    });
  }

  /* ---------- reserve buttons ---------- */
  var url = NB.reserveUrl;
  $$('[data-reserve]').forEach(function (a) {
    if (url) {
      a.setAttribute('href', url);
    } else if (a.closest && a.closest('.ride')) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var note = a.parentNode ? a.parentNode.querySelector('[data-soon]') : null;
        if (note) note.hidden = false;
      });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
  });

  /* ---------- facts from config ---------- */
  $$('[data-nb]').forEach(function (el) {
    var v = NB[el.getAttribute('data-nb')];
    if (v) el.textContent = v;
  });
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.textContent = h.day;
      var t = document.createElement('b'); t.textContent = h.time;
      li.appendChild(d); li.appendChild(t); hoursEl.appendChild(li);
    });
  }
  if (NB.closedLine) setText('[data-closed]', NB.closedLine);
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-map="apple"]'), gg = $('[data-map="google"]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (gg) { gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gg.hidden = false; }
  }

  /* ---------- menu ---------- */
  var btn = $('[data-menu-btn]'), menu = $('[data-menu]');
  function closeMenu() {
    if (!btn || !menu) return;
    menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Open menu');
  }
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var open = menu.hidden;
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 760) closeMenu(); });
  }

  /* ---------- scroll reveals ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- the route: a gold dot rides down the page as you scroll ---------- */
  var route = $('.route'), dot = $('[data-route]');
  if (route && dot) {
    var ticking = false;
    var update = function () {
      ticking = false;
      var max = Math.max(1, root.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, (window.pageYOffset || root.scrollTop) / max));
      var track = Math.max(0, route.clientHeight - 16);
      dot.style.setProperty('--y', (p * track).toFixed(1) + 'px');
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- signature: tap the roof light to hail la casa ---------- */
  var hero = $('#hero'), lamp = $('[data-roof]'), hint = $('[data-hint]');
  if (hero && lamp) {
    var touched = false;
    var isOn = function () { return !hero.classList.contains('is-off'); };
    var setOn = function (on) {
      hero.classList.toggle('is-off', !on);
      lamp.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (hint && touched) hint.textContent = on ? 'On duty. La casa is open for you.' : 'Off duty. Tap the light to hail again.';
    };
    hero.classList.add('is-off');
    setTimeout(function () { setOn(true); }, 450);
    var flip = function () { touched = true; setOn(!isOn()); };
    lamp.addEventListener('click', flip);
    var sign = $('.roof-sign');
    if (sign) sign.addEventListener('click', flip);
  }
})();
