/* Noche Buena, butterfly house. Vanilla JS, no dependencies. */
(function () {
  'use strict';

  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- scroll reveals (first, so a later error can never hide content) ---------- */
  function initReveal() {
    var els = $$('.rv');
    if (!els.length) { return; }
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }
  try { initReveal(); } catch (e) { $$('.rv').forEach(function (el) { el.classList.add('in'); }); }
  window.__nbOk = true;

  /* ---------- butterfly drawing ---------- */
  var uid = 0;
  var PAL = {
    red:  ['#f0505a', '#8a0d1b', '#f1c25c', '#fbe7b2'],
    gold: ['#fde7a6', '#b9791f', '#7a0f1a', '#fff6dc'],
    wine: ['#c4182c', '#3d0610', '#e6b04a', '#f8dc92']
  };

  function bfly(kind) {
    var p = PAL[kind] || PAL.red;
    var u = 'bf' + (++uid);
    var wing =
      '<path d="M97 68C88 34 58 6 26 8C6 9 2 34 16 50C30 66 62 72 97 72Z" fill="url(#g' + u + ')" stroke="' + p[2] + '" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M97 74C74 74 48 80 40 100C33 120 54 136 72 124C88 114 97 96 97 74Z" fill="url(#g' + u + ')" stroke="' + p[2] + '" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M97 70C70 50 44 30 20 20M97 70C70 62 44 58 18 46M97 80C74 94 58 108 50 124" fill="none" stroke="' + p[2] + '" stroke-width="1.1" opacity=".55"/>' +
      '<ellipse cx="46" cy="32" rx="24" ry="9" transform="rotate(-28 46 32)" fill="#fff" opacity=".16"/>' +
      '<circle cx="30" cy="28" r="5" fill="' + p[3] + '"/><circle cx="44" cy="49" r="3.4" fill="' + p[3] + '"/>' +
      '<circle cx="58" cy="102" r="5" fill="' + p[3] + '"/><circle cx="68" cy="119" r="3" fill="' + p[3] + '"/>';
    return '<svg class="bf" viewBox="0 0 200 140" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="g' + u + '" x1="0" y1="0" x2="1" y2=".8"><stop offset="0" stop-color="' + p[0] + '"/><stop offset="1" stop-color="' + p[1] + '"/></linearGradient></defs>' +
      '<g class="bf-w">' + wing + '</g>' +
      '<g transform="translate(200 0) scale(-1 1)"><g class="bf-w">' + wing + '</g></g>' +
      '<path d="M98 36C92 20 84 12 78 10M102 36C108 20 116 12 122 10" fill="none" stroke="' + p[2] + '" stroke-width="1.6" stroke-linecap="round"/>' +
      '<circle cx="78" cy="10" r="2.2" fill="' + p[2] + '"/><circle cx="122" cy="10" r="2.2" fill="' + p[2] + '"/>' +
      '<ellipse cx="100" cy="72" rx="4.6" ry="31" fill="#1a0508" stroke="' + p[2] + '" stroke-width="1.2"/>' +
      '<circle cx="100" cy="39" r="5.4" fill="#1a0508" stroke="' + p[2] + '" stroke-width="1.2"/>' +
      '<path d="M96 62h8M95.6 72h8.8M96 82h8" stroke="' + p[2] + '" stroke-width="1" opacity=".7"/>' +
      '</svg>';
  }

  function initButterflies() {
    $$('[data-bfly]').forEach(function (el) {
      el.innerHTML = bfly(el.getAttribute('data-bfly'));
      if (el.hasAttribute('data-scroll-bf') && !reduce) {
        var svg = $('svg', el);
        if (svg) { svg.classList.add('ctl'); }
      }
    });
  }

  /* wings that open as the visitor scrolls past */
  function initScrollWings() {
    var els = $$('[data-scroll-bf]');
    if (!els.length || reduce) { return; }
    var ticking = false;
    function update() {
      ticking = false;
      var vh = window.innerHeight || 800;
      els.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var mid = r.top + r.height / 2;
        var p = 1 - Math.abs(mid - vh * 0.5) / (vh * 0.62);
        p = Math.max(0, Math.min(1, p));
        var e = p * p * (3 - 2 * p);
        el.style.setProperty('--open', (0.14 + 0.86 * e).toFixed(3));
      });
    }
    function onScroll() {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ---------- sky of drifting butterflies in the hero ---------- */
  function initSky() {
    var sky = $('[data-sky]');
    if (!sky || reduce) { return; }
    var kinds = ['gold', 'red', 'gold', 'wine', 'red', 'gold'];
    var spots = [[6, 8], [82, 14], [10, 46], [86, 52], [18, 84], [74, 88]];
    kinds.forEach(function (k, i) {
      var d = document.createElement('span');
      d.className = 'drift';
      d.style.left = spots[i][0] + '%';
      d.style.top = spots[i][1] + '%';
      d.style.setProperty('--s', (22 + (i % 3) * 8) + 'px');
      d.style.setProperty('--t', (11 + i * 2.3) + 's');
      d.style.setProperty('--dl', (-i * 1.7) + 's');
      d.style.setProperty('--dx', ((i % 2 ? -1 : 1) * (18 + i * 4)) + 'px');
      d.style.setProperty('--dy', (-24 - i * 6) + 'px');
      d.style.setProperty('--fp', (2.4 + i * 0.4) + 's');
      d.innerHTML = bfly(k);
      sky.appendChild(d);
    });
  }

  /* ---------- signature: tap a flag butterfly, or tap anywhere to release one ---------- */
  function initFlutter() {
    $$('.fly').forEach(function (li) {
      var btn = $('[data-fly]', li);
      if (!btn) { return; }
      btn.addEventListener('click', function () {
        li.classList.remove('go');
        void li.offsetWidth;
        li.classList.add('go');
        window.setTimeout(function () { li.classList.remove('go'); }, 1550);
      });
    });

    if (reduce) { return; }
    var layer = document.createElement('div');
    layer.id = 'release';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    var kinds = ['red', 'gold', 'wine'];
    var n = 0;
    document.addEventListener('pointerdown', function (e) {
      if (e.target && e.target.closest && e.target.closest('a,button,input,textarea,select,.top')) { return; }
      var b = document.createElement('span');
      b.className = 'rel';
      b.style.left = e.clientX + 'px';
      b.style.top = e.clientY + 'px';
      b.style.setProperty('--sx', (Math.random() * 120 - 60).toFixed(0) + 'px');
      b.innerHTML = bfly(kinds[n++ % kinds.length]);
      layer.appendChild(b);
      while (layer.children.length > 12) { layer.removeChild(layer.firstChild); }
      window.setTimeout(function () { if (b.parentNode) { b.parentNode.removeChild(b); } }, 3300);
    }, { passive: true });
  }

  /* ---------- countdown ---------- */
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function initCountdown() {
    var wrap = $('[data-cd-wrap]');
    var msg = $('[data-cd-msg]');
    var dateEl = $('[data-open-date]');
    var statuses = $$('[data-status]');
    if (!wrap && !statuses.length) { return; }
    var open = new Date(NB.openingDate);
    var close = new Date(NB.closingDate);
    if (isNaN(open.getTime())) { return; }
    var dateText = '';
    try {
      dateText = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(open);
    } catch (e) { dateText = ''; }
    if (dateEl && dateText) { dateEl.textContent = dateText + ' ET'; }

    var nd = $('[data-d]'), nh = $('[data-h]'), nm = $('[data-m]'), ns = $('[data-s]');
    var timer = null;

    function tick() {
      var now = Date.now();
      var diff = open.getTime() - now;
      var phase = diff > 0 ? 'before' : (now < close.getTime() ? 'open' : 'after');
      if (wrap) { wrap.hidden = phase !== 'before'; }
      var text = phase === 'before' ? (dateText ? 'Opening night ' + dateText : 'Opening night soon')
        : (phase === 'open' ? 'Now Open' : 'See you next Navidad');
      if (msg) {
        msg.hidden = phase === 'before';
        msg.textContent = phase === 'open' ? 'Now Open' : 'See you next Navidad';
      }
      statuses.forEach(function (s) { s.textContent = text; });
      if (phase === 'before') {
        var t = Math.floor(diff / 1000);
        if (nd) { nd.textContent = pad(Math.floor(t / 86400)); }
        if (nh) { nh.textContent = pad(Math.floor((t % 86400) / 3600)); }
        if (nm) { nm.textContent = pad(Math.floor((t % 3600) / 60)); }
        if (ns) { ns.textContent = pad(t % 60); }
      }
    }
    function start() { if (!timer) { tick(); timer = window.setInterval(tick, 1000); } }
    function stop() { if (timer) { window.clearInterval(timer); timer = null; } }
    document.addEventListener('visibilitychange', function () { if (document.hidden) { stop(); } else { start(); } });
    start();
  }

  /* ---------- nav ---------- */
  function initNav() {
    var top = $('[data-top]');
    var tgl = $('[data-nav-toggle]');
    var panel = $('[data-nav-panel]');
    if (!top || !tgl) { return; }
    function setOpen(o) {
      top.classList.toggle('open', o);
      tgl.setAttribute('aria-expanded', o ? 'true' : 'false');
    }
    tgl.addEventListener('click', function () { setOpen(!top.classList.contains('open')); });
    if (panel) {
      $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setOpen(false); } });
    document.addEventListener('click', function (e) {
      if (top.classList.contains('open') && !top.contains(e.target)) { setOpen(false); }
    });
  }

  /* ---------- reserve buttons ---------- */
  function showSoon(a) {
    var n = a.parentNode ? $('[data-soon]', a.parentNode) : null;
    if (n) { n.hidden = false; }
  }
  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
      } else if (a.getAttribute('data-reserve') === 'card') {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else if (a.getAttribute('data-inquire') === 'card') {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
  }

  /* ---------- facts from config ---------- */
  function parseHour(h, ap) {
    var n = parseInt(h, 10) % 12;
    return /pm/i.test(ap) ? n + 12 : n;
  }
  function initFacts() {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      var re = /(\d{1,2})(?::\d{2})?\s*(AM|PM)\s*[–—-]\s*(\d{1,2})(?::\d{2})?\s*(AM|PM)/i;
      var rows = NB.hours.map(function (h) {
        var m = re.exec(h.time || '');
        var len = 9;
        if (m) {
          var a = parseHour(m[1], m[2]), b = parseHour(m[3], m[4]);
          if (b <= a) { b += 24; }
          len = b - a;
        }
        return { day: h.day, time: h.time, len: len };
      });
      var max = rows.reduce(function (x, r) { return Math.max(x, r.len); }, 1);
      list.innerHTML = '';
      rows.forEach(function (r) {
        var li = document.createElement('li');
        var d = document.createElement('span'); d.className = 'hr-day'; d.textContent = r.day;
        var t = document.createElement('span'); t.className = 'hr-time'; t.textContent = r.time;
        var bar = document.createElement('span'); bar.className = 'hr-bar';
        var i = document.createElement('i'); i.style.setProperty('--w', (r.len / max).toFixed(2));
        bar.appendChild(i);
        li.appendChild(d); li.appendChild(t); li.appendChild(bar);
        list.appendChild(li);
      });
    }
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) { closed.textContent = NB.closedLine; }

    var v = $('[data-venue]'); if (v && NB.venue) { v.textContent = NB.venue; }
    var ar = $('[data-area]'); if (ar && NB.area) { ar.textContent = NB.area; }
    var ad = $('[data-address]'); if (ad && NB.address) { ad.textContent = NB.address; }

    var q = NB.mapsQuery;
    var mw = $('[data-maps-wrap]');
    if (mw) {
      mw.hidden = !q;
      if (q) {
        var ap = $('[data-maps="apple"]', mw), go = $('[data-maps="google"]', mw);
        if (ap) { ap.href = 'https://maps.apple.com/?q=' + encodeURIComponent(q); }
        if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q); }
      }
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
      ig.hidden = false;
    }
  }

  /* ---------- splash enter: wings spread, then in ---------- */
  function initEnter() {
    var a = $('[data-enter]');
    if (!a) { return; }
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0 || reduce) { return; }
      e.preventDefault();
      document.body.classList.add('leaving');
      var href = a.getAttribute('href');
      window.setTimeout(function () { window.location.href = href; }, 520);
    });
  }

  function safe(fn) { try { fn(); } catch (e) { /* keep the rest of the page alive */ } }
  safe(initButterflies);
  safe(initScrollWings);
  safe(initSky);
  safe(initFlutter);
  safe(initCountdown);
  safe(initNav);
  safe(initReserve);
  safe(initFacts);
  safe(initEnter);
})();
