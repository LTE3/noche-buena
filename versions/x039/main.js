/* Noche Buena x039: street signs. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  window.__nbok = true;
  var NB = window.NB || {};
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  /* ---------- signature: signs wobble on their bolt ---------- */
  function wobble(el) {
    if (reduce || !el) return;
    el.classList.remove('wob');
    void el.offsetWidth;
    el.classList.add('wob');
    setTimeout(function () { el.classList.remove('wob'); }, 950);
  }
  $$('[data-wob]').forEach(function (el) {
    el.addEventListener('click', function () { wobble(el); });
  });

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
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 760) closeMenu(); });
  }

  /* ---------- signpost links: swing, then travel to the section ---------- */
  $$('a[data-go]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = (a.getAttribute('href') || '').replace('#', '');
      var target = id ? document.getElementById(id) : null;
      closeMenu();
      if (!target) return;
      e.preventDefault();
      var go = function () {
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        if (history.replaceState) history.replaceState(null, '', '#' + id);
      };
      if (a.hasAttribute('data-wob') && !reduce) setTimeout(go, 320); else go();
    });
  });

  /* ---------- reserve buttons ---------- */
  var url = NB.reserveUrl;
  $$('[data-reserve]').forEach(function (a) {
    if (url) {
      a.setAttribute('href', url);
    } else if (a.closest && a.closest('.dir')) {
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

  /* ---------- lamp on the post follows your progress ---------- */
  var glow = $('[data-glow]');
  if (glow) {
    var ticking = false;
    var place = function () {
      ticking = false;
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, window.scrollY / max));
      var y = 60 + p * Math.max(0, window.innerHeight - 140);
      glow.style.transform = 'translateY(' + y.toFixed(0) + 'px)';
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(place); }
    }, { passive: true });
    window.addEventListener('resize', place);
    place();
  }
})();
