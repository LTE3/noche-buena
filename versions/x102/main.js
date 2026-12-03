/* Noche Buena x102: a shelf of red books with gold tooling */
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

  /* ---------- reveals ---------- */
  safe(function () {
    var items = $$('.rv');
    if (!('IntersectionObserver' in window) || reduce) {
      items.forEach(function (n) { n.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (n) { io.observe(n); });
  });
  root.classList.add('nb-ok');

  /* ---------- menu (stack of books) ---------- */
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
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry')); a.removeAttribute('target'); return; }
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

  /* ---------- hours as a table of contents ---------- */
  safe(function () {
    var ul = $('[data-hours]');
    if (!ul || !NB.hours || !NB.hours.length) return;
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { }
    ul.textContent = '';
    NB.hours.forEach(function (h) {
      var isToday = h.day === today;
      var li = el('li', isToday ? 'today' : '');
      li.appendChild(el('span', 'd', h.day));
      li.appendChild(el('span', 'lead-dots'));
      li.appendChild(el('span', 't', h.time));
      if (isToday) li.appendChild(el('span', 'tonight', 'Tonight'));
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

  /* ---------- pull a flag volume off the shelf ---------- */
  safe(function () {
    var lib = $('[data-library]'), tp = $('[data-titlepage]');
    if (!lib) return;
    var books = $$('.pull', lib);
    var flagBox = tp ? $('[data-tp-flag]', tp) : null;
    var flagImg = tp ? $('[data-tp-img]', tp) : null;
    var volEl = tp ? $('[data-tp-vol]', tp) : null;
    var nameEl = tp ? $('[data-tp-name]', tp) : null;
    function pick(b) {
      var already = b.classList.contains('out');
      books.forEach(function (o) { o.classList.remove('out'); o.setAttribute('aria-pressed', 'false'); });
      if (already) {
        if (flagBox) flagBox.hidden = true;
        if (volEl) volEl.textContent = 'Nine flags, nine volumes';
        if (nameEl) { nameEl.className = 'tp-hint'; nameEl.textContent = 'Pull one from the shelf.'; }
        return;
      }
      b.classList.add('out');
      b.setAttribute('aria-pressed', 'true');
      var name = b.getAttribute('data-name') || '';
      var img = $('img', b);
      if (flagImg && img) { flagImg.src = img.getAttribute('src'); flagImg.alt = name; }
      if (flagBox) flagBox.hidden = false;
      if (volEl) volEl.textContent = 'Volume ' + (b.getAttribute('data-vol') || '');
      if (nameEl) { nameEl.className = 'tp-name'; nameEl.textContent = name; }
      if (tp && !reduce) {
        tp.classList.remove('flip');
        void tp.offsetWidth;
        tp.classList.add('flip');
      }
    }
    books.forEach(function (b) { b.addEventListener('click', function () { pick(b); }); });
  });

  /* ---------- splash: pull the Enter plaque, then go ---------- */
  safe(function () {
    var a = $('[data-enter]');
    if (!a) return;
    a.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
      e.preventDefault();
      a.classList.add('pulled');
      var href = a.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 280);
    });
  });

  /* ---------- countdown on the spines ---------- */
  safe(function () {
    var box = $('[data-countdown]');
    if (!box) return;
    var dateEl = $('[data-open-date]', box), stateEl = $('[data-state]', box), label = $('.count-label', box);
    var row = $('.row', box), plank = $('.plank', box);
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
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    function put(k, v) { if (hosts[k]) hosts[k].textContent = pad(v); }
    function tick() {
      if (document.hidden) return;
      var now = new Date();
      if (isNaN(open.getTime())) { box.hidden = true; return; }
      if (now < open) {
        var t = Math.floor((open - now) / 1000);
        put('d', Math.floor(t / 86400));
        put('h', Math.floor(t % 86400 / 3600));
        put('m', Math.floor(t % 3600 / 60));
        put('s', t % 60);
        if (dateEl) dateEl.textContent = openingText();
      } else {
        if (row) row.hidden = true;
        if (plank) plank.hidden = true;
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
