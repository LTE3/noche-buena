/* Noche Buena x106: family album. Shared by the cover (splash) and the album (home). */
(function () {
  'use strict';
  window.__nbOK = true;
  var NB = window.NB || {};
  var TZ = 'America/New_York';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- facts from config ---------- */
  $$('[data-nb]').forEach(function (el) {
    var v = NB[el.getAttribute('data-nb')];
    if (v) el.textContent = v;
  });

  /* ---------- countdown ---------- */
  var cd = $('[data-countdown]');
  if (cd) {
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    var row = $('[data-cd-row]', cd), label = $('[data-cd-label]', cd),
        dateEl = $('[data-open-date]', cd), status = $('[data-cd-status]', cd);
    var els = { d: $('[data-cd="d"]', cd), h: $('[data-cd="h"]', cd), m: $('[data-cd="m"]', cd), s: $('[data-cd="s"]', cd) };
    var pad = function (v) { return (v < 10 ? '0' : '') + v; };
    try {
      if (dateEl && !isNaN(open)) {
        dateEl.textContent = 'Doors open ' + new Intl.DateTimeFormat('en-US', {
          timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
        }).format(open) + ' ET';
      }
    } catch (e) { if (dateEl) dateEl.textContent = ''; }
    var timer = null;
    var tick = function () {
      var now = new Date();
      if (isNaN(open)) return;
      if (now < open) {
        var diff = Math.max(0, Math.floor((open - now) / 1000));
        els.d.textContent = pad(Math.floor(diff / 86400));
        els.h.textContent = pad(Math.floor(diff % 86400 / 3600));
        els.m.textContent = pad(Math.floor(diff % 3600 / 60));
        els.s.textContent = pad(diff % 60);
        return;
      }
      if (row) row.hidden = true;
      if (dateEl) dateEl.hidden = true;
      if (label) label.hidden = true;
      if (status) {
        status.hidden = false;
        status.textContent = (!isNaN(close) && now >= close) ? 'See you next Navidad' : 'Now Open';
      }
      if (timer) { clearInterval(timer); timer = null; }
    };
    timer = setInterval(function () { if (!document.hidden) tick(); }, 1000);
    tick();
  }

  /* ---------- reserve links ---------- */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else if (a.hasAttribute('data-soon')) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var msg = $('[data-soon-msg="' + a.getAttribute('data-soon') + '"]');
        if (msg) msg.hidden = false;
      });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=Noche%20Buena%20inquiry');
  });

  /* ---------- hours ---------- */
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(t);
      if (h.day === today) li.className = 'today';
      hoursEl.appendChild(li);
    });
  }

  /* ---------- maps ---------- */
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-map="apple"]', maps), go = $('[data-map="google"]', maps);
    if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
    if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    maps.hidden = false;
  }

  /* ---------- menu (contents page) ---------- */
  var btn = $('.menu-btn'), menu = $('#menu');
  if (btn && menu) {
    var setMenu = function (on) {
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
      btn.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
      document.body.classList.toggle('menu-open', on);
      if (on) {
        menu.hidden = false;
        void menu.offsetWidth;
        menu.classList.add('open');
      } else {
        menu.classList.remove('open');
        setTimeout(function () { if (!menu.classList.contains('open')) menu.hidden = true; }, 230);
      }
    };
    btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
    $$('[data-close]', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 760 && btn.getAttribute('aria-expanded') === 'true') setMenu(false); });
  }

  /* ---------- handwriting: captions write themselves, letter by letter (opacity only) ---------- */
  var writers = $$('[data-write]');
  writers.forEach(function (el) {
    var text = el.getAttribute('data-write') || el.textContent;
    el.textContent = '';
    var sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = text;
    var vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
    var k = 0;
    text.split(' ').forEach(function (word, wi, arr) {
      var w = document.createElement('span'); w.style.display = 'inline-block'; w.style.whiteSpace = 'nowrap';
      word.split('').forEach(function (ch) {
        var c = document.createElement('span'); c.className = 'c'; c.textContent = ch;
        c.style.setProperty('--k', k++);
        w.appendChild(c);
      });
      vis.appendChild(w);
      if (wi < arr.length - 1) { vis.appendChild(document.createTextNode(' ')); k++; }
    });
    el.appendChild(sr); el.appendChild(vis);
  });

  /* ---------- scroll reveals ---------- */
  var rv = $$('.rv'), wr = writers;
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        if (en.target.hasAttribute('data-write')) en.target.classList.add('written');
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
    wr.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
    wr.forEach(function (el) { el.classList.add('written'); });
  }

  /* ---------- flags: tap a print to lift it off the page ---------- */
  var prints = $$('.flags .print');
  if (prints.length) {
    var drop = function () {
      prints.forEach(function (p) { p.classList.remove('lift'); p.setAttribute('aria-pressed', 'false'); });
    };
    prints.forEach(function (p) {
      p.addEventListener('click', function (e) {
        e.stopPropagation();
        var was = p.classList.contains('lift');
        drop();
        if (!was) { p.classList.add('lift'); p.setAttribute('aria-pressed', 'true'); }
      });
    });
    document.addEventListener('click', drop);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') drop(); });
  }

  /* ---------- signature: open the album cover, then you are inside ---------- */
  var strap = $('[data-open]'), book = $('[data-book]');
  if (strap) {
    strap.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      if (reduce || !book) return;
      e.preventDefault();
      var href = strap.getAttribute('href');
      if (document.body.classList.contains('opening')) return;
      document.body.classList.add('opening');
      setTimeout(function () { window.location.href = href; }, 1050);
    });
    window.addEventListener('pageshow', function () { document.body.classList.remove('opening'); });
  }
})();
