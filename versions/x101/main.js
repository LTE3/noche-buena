/* Noche Buena x101: the words fill themselves into a grid */
(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { /* keep the page usable */ } }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function letterCell(ch, i, gold) {
    var c = el('i', 'c l' + (gold ? ' g' : ''));
    c.style.setProperty('--o', i);
    c.appendChild(el('b', 'ch', ch));
    return c;
  }
  function fillCells(host, str, gold) {
    host.textContent = '';
    var wrap = el('span', 'cells');
    wrap.setAttribute('aria-hidden', 'true');
    var i = 0;
    str.split('').forEach(function (ch) {
      if (ch === ' ') { wrap.appendChild(el('span', 'sp')); return; }
      wrap.appendChild(letterCell(ch, i++, gold));
    });
    host.appendChild(wrap);
  }

  /* ---------- crossword words (section headings, card answers, footer) ---------- */
  safe(function () {
    $$('[data-word]').forEach(function (host) {
      var word = (host.getAttribute('data-word') || '').toUpperCase();
      var label = host.getAttribute('data-label');
      if (label) host.setAttribute('aria-label', label);
      fillCells(host, word, host.tagName === 'H2');
    });
  });

  /* ---------- reveals ---------- */
  safe(function () {
    var items = $$('.rv, .word');
    if (!('IntersectionObserver' in window) || reduce) {
      items.forEach(function (n) { n.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (n) { io.observe(n); });
  });
  root.classList.add('nb-ok');

  /* ---------- menu ---------- */
  safe(function () {
    var btn = $('[data-menu-btn]'), menu = $('[data-menu]');
    if (!btn || !menu) return;
    function set(open) {
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function () { set(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
    document.addEventListener('click', function (e) {
      if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) set(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) set(false); });
  });

  /* ---------- reserve + inquire buttons ---------- */
  function scrollToReserve() {
    var t = $('#reserve');
    if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  safe(function () {
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); return; }
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var n = a.nextElementSibling;
        if (n && n.classList.contains('soon')) { n.hidden = false; } else { scrollToReserve(); }
      });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry')); return; }
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var n = a.nextElementSibling;
        if (n && n.classList.contains('soon')) n.hidden = false; else scrollToReserve();
      });
    });
  });

  /* ---------- package perks from config ---------- */
  safe(function () {
    var ul = $('[data-pkg]');
    if (!ul || !NB.packageIncludes || !NB.packageIncludes.length) return;
    ul.textContent = '';
    NB.packageIncludes.forEach(function (t) { ul.appendChild(el('li', '', t)); });
  });

  /* ---------- hours ---------- */
  safe(function () {
    var ul = $('[data-hours]');
    if (!ul || !NB.hours || !NB.hours.length) return;
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { }
    ul.textContent = '';
    NB.hours.forEach(function (h) {
      var isToday = h.day === today;
      var li = el('li', 'hrow');
      li.appendChild(el('span', 'sr', h.day + ': '));
      var cells = el('span', 'cells');
      cells.setAttribute('aria-hidden', 'true');
      h.day.slice(0, 3).toUpperCase().split('').forEach(function (ch, i) { cells.appendChild(letterCell(ch, i, isToday)); });
      li.appendChild(cells);
      li.appendChild(el('span', 'htime', h.time));
      if (isToday) li.appendChild(el('span', 'tonight', 'Today'));
      ul.appendChild(li);
    });
    var cl = $('[data-closed]');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  });

  /* ---------- location ---------- */
  safe(function () {
    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var a = $('[data-address]'); if (a && NB.address) a.textContent = NB.address;
    var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
    var ab = $('[data-area-badge]'); if (ab && NB.area) ab.textContent = NB.area;
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]', maps), go = $('[data-google]', maps);
      if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
      if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }
  });

  /* ---------- flags type their names into the answer strip ---------- */
  safe(function () {
    var list = $('[data-flags]'), strip = $('[data-answer]');
    if (!list || !strip) return;
    var buttons = $$('.flag', list);
    var timer = null;
    function show(name) {
      strip.textContent = '';
      var i = 0;
      name.split(' ').forEach(function (w) {
        var g = el('span', 'aw');
        w.toUpperCase().split('').forEach(function (ch) { g.appendChild(letterCell(ch, i++, true)); });
        strip.appendChild(g);
      });
      strip.setAttribute('aria-label', name);
    }
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        buttons.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        show(b.getAttribute('data-name') || '');
      });
    });
  });

  /* ---------- countdown ---------- */
  safe(function () {
    var box = $('[data-countdown]');
    if (!box) return;
    var row = $('[data-cd-row]', box), dateEl = $('[data-open-date]', box), stateEl = $('[data-state]', box), label = $('.count-label', box);
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    var hosts = { d: $('[data-cd="d"]', box), h: $('[data-cd="h"]', box), m: $('[data-cd="m"]', box), s: $('[data-cd="s"]', box) };

    function openingText() {
      try {
        var parts = {};
        new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })
          .formatToParts(open).forEach(function (p) { parts[p.type] = p.value; });
        var time = parts.hour + (parts.minute !== '00' ? ':' + parts.minute : '') + ' ' + (parts.dayPeriod || '');
        return parts.weekday + ', ' + parts.month + ' ' + parts.day + ' • ' + time.trim();
      } catch (e) { return ''; }
    }
    function put(host, str) {
      if (!host) return;
      if (host.children.length !== str.length) {
        host.textContent = '';
        str.split('').forEach(function () { host.appendChild(letterCell('0', 0, false)); });
      }
      for (var i = 0; i < str.length; i++) host.children[i].firstChild.textContent = str.charAt(i);
    }
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    function tick() {
      if (document.hidden) return;
      var now = new Date();
      if (isNaN(open.getTime())) { if (box) box.hidden = true; return; }
      if (now < open) {
        var t = Math.floor((open - now) / 1000);
        put(hosts.d, pad(Math.floor(t / 86400)));
        put(hosts.h, pad(Math.floor(t % 86400 / 3600)));
        put(hosts.m, pad(Math.floor(t % 3600 / 60)));
        put(hosts.s, pad(t % 60));
        if (dateEl) dateEl.textContent = openingText();
      } else {
        if (row) row.hidden = true;
        if (dateEl) dateEl.hidden = true;
        if (label) label.hidden = !(now < close);
        if (stateEl) { stateEl.hidden = false; stateEl.textContent = now < close ? 'Now Open' : 'See you next Navidad'; }
      }
    }
    tick();
    var iv = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
    window.addEventListener('pagehide', function () { clearInterval(iv); });
  });
})();
