/* Noche Buena v58: leaded glass. Builds the rose window and mosaic frames, wires countdown, hours, reserve and menu. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document, root = doc.documentElement;
  var NS = 'http://www.w3.org/2000/svg';
  var LEAD = '#0C0102';

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function safe(f) { try { f(); } catch (e) { /* keep the page usable */ } }
  function mk(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function el(name, attrs, parent) {
    var n = doc.createElementNS(NS, name);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed; }
  function clean(s) { return String(s).replace(/\s*[–—]\s*/g, ' to '); }

  /* ---------- tap makes a pane glow ---------- */
  function glow(n) {
    if (!n) return;
    n.classList.remove('glow');
    void n.getBoundingClientRect();
    n.classList.add('glow');
    clearTimeout(n._g);
    n._g = setTimeout(function () { n.classList.remove('glow'); }, 1700);
  }
  function ripple(bit) {
    var host = bit.parentNode, cols = parseInt(host.getAttribute('data-cols'), 10) || 6;
    var kids = Array.prototype.slice.call(host.children), i = kids.indexOf(bit);
    glow(bit);
    [i - 1, i + 1, i - cols, i + cols].forEach(function (j) {
      if (j >= 0 && j < kids.length) setTimeout(function () { glow(kids[j]); }, 110);
    });
  }

  /* ---------- the rose window ---------- */
  function pol(r, deg) { var t = deg * Math.PI / 180; return [(200 + r * Math.cos(t)).toFixed(2), (200 + r * Math.sin(t)).toFixed(2)]; }
  function wedge(r1, r2, a1, a2) {
    return 'M' + pol(r2, a1) + 'A' + r2 + ' ' + r2 + ' 0 0 1 ' + pol(r2, a2) + 'L' + pol(r1, a2) + 'A' + r1 + ' ' + r1 + ' 0 0 0 ' + pol(r1, a1) + 'Z';
  }
  function petal(i, r1, r2, tip, half) {
    var m = -90 + i * 40, a1 = m - half, a2 = m + half;
    return 'M' + pol(r1, a1) + 'L' + pol(r2, a1) + 'L' + pol(tip, m) + 'L' + pol(r2, a2) + 'L' + pol(r1, a2) + 'A' + r1 + ' ' + r1 + ' 0 0 0 ' + pol(r1, a1) + 'Z';
  }
  function starPts(n, ro, ri, rot) {
    var pts = [];
    for (var k = 0; k < n * 2; k++) {
      var p = pol(k % 2 ? ri : ro, rot + k * 180 / n);
      pts.push(p.join(','));
    }
    return pts.join(' ');
  }
  var FALLBACK_NAMES = ['Dominican Republic', 'Puerto Rico', 'Cuba', 'Jamaica', 'Colombia', 'Mexico', 'Venezuela', 'Honduras', 'El Salvador'];
  function flagNames() {
    if (NB.flags && NB.flags.length === 9) return NB.flags.map(function (f) { return f.name; });
    return FALLBACK_NAMES;
  }

  function buildRose(host) {
    var svg = $('svg', host);
    if (!svg || svg.firstChild) return;
    var withFlags = host.getAttribute('data-rose') === 'flags';
    var names = flagNames();
    var defs = el('defs', null, svg);
    var G = {
      ruby: ['#E2354B', '#8E0E1F'], crimson: ['#B3122B', '#5A0814'], amber: ['#F6B94C', '#B8731A'], gold: ['#FBE29A', '#D9962F'],
      wine: ['#7A1626', '#3A0610'], garnet: ['#C62A3A', '#6E0A18'], rose: ['#F4A7A0', '#B84855'], goldline: ['#FFF1C4', '#A8701F']
    };
    Object.keys(G).forEach(function (k) {
      var g = el('linearGradient', { id: 'g-' + k, x1: '0', y1: '0', x2: '1', y2: '1' }, defs);
      el('stop', { offset: '0', 'stop-color': G[k][0] }, g);
      el('stop', { offset: '1', 'stop-color': G[k][1] }, g);
    });
    el('circle', { cx: 200, cy: 200, r: 199, fill: LEAD }, svg);

    /* outer ring: 18 mixed panes */
    var ringCols = ['ruby', 'amber', 'crimson', 'gold', 'garnet', 'rose', 'wine', 'amber', 'ruby'];
    for (var i = 0; i < 18; i++) {
      var a1 = -90 + i * 20 + 1.2, a2 = a1 + 17.6, mid = (a1 + a2) / 2 * Math.PI / 180;
      var g = el('g', { 'class': 'pn rng' }, svg);
      var d = wedge(162, 192, a1, a2);
      el('path', { d: d, fill: 'url(#g-' + ringCols[(i * 5 + Math.floor(i / 3)) % ringCols.length] + ')', stroke: LEAD, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
      el('path', { d: d, 'class': 'hl' }, g);
      g.style.setProperty('--d', (i * 30) + 'ms');
      g.style.setProperty('--sd', (((200 + 177 * Math.cos(mid)) / 400) * 1.8).toFixed(2) + 's');
    }
    el('circle', { cx: 200, cy: 200, r: 160, fill: 'none', stroke: 'url(#g-goldline)', 'stroke-width': 2.2 }, svg);

    /* nine petals, one per flag */
    var petCols = withFlags ? ['crimson', 'garnet', 'ruby'] : ['ruby', 'amber', 'crimson', 'gold', 'garnet', 'rose', 'wine', 'amber', 'ruby'];
    for (var p = 0; p < 9; p++) {
      var pg = el('g', { 'class': 'pn pet', 'data-i': p, 'data-name': names[p] }, svg);
      var pd = petal(p, 58, 144, 158, 19);
      el('path', { d: pd, fill: 'url(#g-' + petCols[p % petCols.length] + ')', stroke: LEAD, 'stroke-width': 6, 'stroke-linejoin': 'round' }, pg);
      el('path', { d: petal(p, 64, 138, 150, 16), fill: 'none', stroke: 'url(#g-goldline)', 'stroke-width': 1.4, opacity: '.85', 'class': 'ln' }, pg);
      el('path', { d: pd, 'class': 'hl' }, pg);
      pg.style.setProperty('--d', (200 + p * 60) + 'ms');
      pg.style.setProperty('--sd', (((200 + 108 * Math.cos((-90 + p * 40) * Math.PI / 180)) / 400) * 1.8).toFixed(2) + 's');
    }

    /* centre star */
    var c = el('g', { 'class': 'pn cen', 'data-name': 'Noche Buena' }, svg);
    el('circle', { cx: 200, cy: 200, r: 56, fill: 'url(#g-wine)', stroke: LEAD, 'stroke-width': 5 }, c);
    el('circle', { cx: 200, cy: 200, r: 51, fill: 'none', stroke: 'url(#g-goldline)', 'stroke-width': 1.6 }, c);
    el('circle', { cx: 200, cy: 200, r: 46, fill: '#FFC873', opacity: '.3', 'class': 'halo' }, c);
    el('polygon', { points: starPts(8, 46, 19, -90), fill: 'url(#g-gold)', stroke: LEAD, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, c);
    el('polygon', { points: starPts(4, 25, 8, -45), fill: 'url(#g-ruby)', stroke: LEAD, 'stroke-width': 2, 'stroke-linejoin': 'round' }, c);
    el('circle', { cx: 200, cy: 200, r: 5.5, fill: '#FFE9A8', stroke: LEAD, 'stroke-width': 1.5 }, c);
    el('circle', { cx: 200, cy: 200, r: 52, 'class': 'hl', 'style': 'fill:#FFE9A8' }, c);
    c.style.setProperty('--d', '900ms');
    c.style.setProperty('--sd', '.9s');

    el('circle', { cx: 200, cy: 200, r: 194, fill: 'none', stroke: 'url(#g-goldline)', 'stroke-width': 3.5, 'pointer-events': 'none' }, svg);

    setTimeout(function () { host.classList.add('in'); if (!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) host.classList.add('sweeping'); }, 80);
  }

  /* ---------- mosaic frame for arched windows ---------- */
  function buildBits(arch) {
    if ($('.bits', arch)) return;
    var w = arch.offsetWidth || 340, h = arch.offsetHeight || 520;
    var cols = w > 520 ? 9 : 6, rows = Math.max(5, Math.round(h / (w / cols)));
    var b = mk('div', 'bits');
    b.setAttribute('aria-hidden', 'true');
    b.setAttribute('data-cols', cols);
    b.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)';
    b.style.gridTemplateRows = 'repeat(' + rows + ',1fr)';
    var tones = ['c0', 'c2', 'c5', 'c7', 'c1', 'c3', 'c0', 'c4', 'c6', 'c2'];
    for (var i = 0; i < cols * rows; i++) {
      var d = mk('i', 'bit ' + tones[rnd() % tones.length]);
      d.style.setProperty('--d', (rnd() % 750) + 'ms');
      b.appendChild(d);
    }
    arch.insertBefore(b, arch.firstChild);
    var s = mk('i', 'shine');
    s.setAttribute('aria-hidden', 'true');
    s.style.setProperty('--sd', ((arch.offsetTop % 9) / 3).toFixed(1) + 's');
    arch.appendChild(s);
  }

  /* ---------- countdown ---------- */
  function initCountdown() {
    var box = $('[data-countdown]'), line = $('[data-open-line]');
    if (!box && !line) return;
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    var parts = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { parts[k] = $('[data-cd="' + k + '"]'); });
    var dateText = '';
    try {
      dateText = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(open) + ' ET';
    } catch (e) { dateText = open.toDateString(); }
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    var iv = null;
    function tick() {
      var now = Date.now();
      if (isNaN(open.getTime())) { if (box) box.hidden = true; return; }
      if (now < open.getTime()) {
        var t = Math.floor((open.getTime() - now) / 1000);
        if (box) box.hidden = false;
        if (parts.d) parts.d.textContent = pad(Math.floor(t / 86400));
        if (parts.h) parts.h.textContent = pad(Math.floor(t % 86400 / 3600));
        if (parts.m) parts.m.textContent = pad(Math.floor(t % 3600 / 60));
        if (parts.s) parts.s.textContent = pad(t % 60);
        if (line) line.textContent = 'Opening night: ' + dateText;
      } else {
        if (box) box.hidden = true;
        if (line) line.textContent = (now < close.getTime()) ? 'Now Open' : 'See you next Navidad';
      }
    }
    function start() { tick(); if (!iv) iv = setInterval(tick, 1000); }
    function stop() { if (iv) { clearInterval(iv); iv = null; } }
    start();
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) stop(); else start(); });
  }

  /* ---------- hours, location, footer facts ---------- */
  function initHours() {
    var host = $('[data-hours]');
    if (host && NB.hours && NB.hours.length) {
      host.textContent = '';
      NB.hours.forEach(function (h, i) {
        var l = mk('div', 'lanc l' + (i % 4)), g = mk('div', 'lanc-g');
        var sh = mk('i', 'shine'); sh.setAttribute('aria-hidden', 'true');
        sh.style.setProperty('--sd', (i * 0.9).toFixed(1) + 's');
        g.appendChild(sh);
        g.appendChild(mk('span', 'day', h.day));
        g.appendChild(mk('span', 'time', clean(h.time)));
        l.appendChild(g);
        l.style.transitionDelay = (i * 80) + 'ms';
        host.appendChild(l);
      });
    }
    var cl = $('[data-closed]');
    if (cl && NB.closedLine) cl.textContent = clean(NB.closedLine);
  }
  function initLocation() {
    var v = $('[data-venue]'), a = $('[data-address]'), ar = $('[data-area]');
    if (v && NB.venue) v.textContent = NB.venue;
    if (a && NB.address) a.textContent = NB.address;
    if (ar && NB.area) ar.textContent = NB.area;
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
  }

  /* ---------- reserve buttons ---------- */
  function showNote(a, msg) {
    var host = a.closest('.win-g') || a.parentNode;
    var n = $('[data-rnote]', host);
    if (!n) { n = mk('p', 'rnote'); n.setAttribute('data-rnote', ''); n.setAttribute('role', 'status'); host.appendChild(n); }
    n.textContent = msg;
    n.hidden = false;
  }
  function initReserve() {
    var url = NB.reserveUrl;
    var pk = $('[data-package]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) {
      pk.textContent = '';
      NB.packageIncludes.forEach(function (t) { pk.appendChild(mk('li', null, t)); });
    }
    $$('[data-reserve]').forEach(function (a) {
      if (url) { a.setAttribute('href', url); a.removeAttribute('target'); return; }
      if (a.getAttribute('data-reserve') === 'scroll') return;
      a.addEventListener('click', function (e) { e.preventDefault(); showNote(a, 'Reservations open soon.'); });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); return; }
      if (a.getAttribute('data-inquire') === 'scroll') return;
      a.addEventListener('click', function (e) { e.preventDefault(); showNote(a, 'Group inquiries open soon.'); });
    });
  }

  /* ---------- menu ---------- */
  function initMenu() {
    var btn = $('.burger'), menu = $('#menu');
    if (!btn || !menu) return;
    function set(open) {
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function () { set(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
    doc.addEventListener('click', function (e) { if (!menu.hidden && !e.target.closest('.top')) set(false); });
    if (window.matchMedia) {
      var mq = matchMedia('(min-width:860px)');
      var close = function (m) { if (m.matches) set(false); };
      if (mq.addEventListener) mq.addEventListener('change', close);
    }
  }

  /* ---------- taps ---------- */
  function initTaps() {
    var cap = $('[data-rosecap]');
    var idleCap = cap ? cap.textContent : '';
    function say(t) { if (cap) { cap.textContent = t; clearTimeout(cap._t); cap._t = setTimeout(function () { cap.textContent = idleCap; }, 2600); } }
    doc.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var fl = t.closest('.fl');
      if (fl) {
        glow(fl);
        var rose = fl.closest('.rose'), i = parseInt(fl.getAttribute('data-i'), 10);
        var pets = rose ? $$('.pet', rose) : [];
        if (pets[i]) glow(pets[i]);
        say(fl.getAttribute('data-name') || '');
        return;
      }
      var pn = t.closest('.pn');
      if (pn) { glow(pn); var nm = pn.getAttribute('data-name'); if (nm) say(nm); return; }
      var bit = t.closest('.bit');
      if (bit) { ripple(bit); return; }
      if (t.closest('a,button')) return;
      var ar = t.closest('.arch');
      if (ar) { glow(ar); return; }
      var w = t.closest('.win,.lanc');
      if (w) glow(w);
    });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var targets = $$('.rv,.arch,.win,.lanc');
    function show(n) { n.classList.add('in'); }
    if (!('IntersectionObserver' in window)) { targets.forEach(show); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (n) { io.observe(n); });
  }

  function boot() {
    safe(initReserve);
    safe(initHours);
    safe(initLocation);
    safe(initCountdown);
    safe(initMenu);
    safe(function () { $$('[data-rose]').forEach(buildRose); });
    safe(function () { $$('.arch').forEach(buildBits); });
    safe(initTaps);
    safe(initReveal);
    doc.addEventListener('visibilitychange', function () { root.classList.toggle('paused', doc.hidden); });
    root.classList.add('booted');
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})();
