/* Noche Buena x092 : knit sweater. Shared by the entrance and home pages. */
(function () {
  'use strict';
  window.__nbOK = true;
  var NB = window.NB || {};
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) { if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]); }
    if (parent) parent.appendChild(e);
    return e;
  }

  /* ---------- countdown (entrance) ---------- */
  function initCountdown() {
    var box = $('[data-cd]');
    if (!box) return;
    var nums = $('[data-cd-nums]'), msg = $('[data-cd-msg]');
    var eD = $('[data-cd-d]'), eH = $('[data-cd-h]'), eM = $('[data-cd-m]'), eS = $('[data-cd-s]');
    var open = Date.parse(NB.openingDate), close = Date.parse(NB.closingDate);
    var dateStr = '';
    try {
      dateStr = new Date(open).toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' });
    } catch (e) { dateStr = ''; }
    function tick() {
      if (document.hidden) return;
      var now = Date.now();
      if (isNaN(open)) { if (nums) nums.hidden = true; if (msg) msg.textContent = 'Opening night, coming soon'; return; }
      if (now < open) {
        var s = Math.floor((open - now) / 1000);
        var d = Math.floor(s / 86400); s -= d * 86400;
        var h = Math.floor(s / 3600); s -= h * 3600;
        var m = Math.floor(s / 60); s -= m * 60;
        if (nums) nums.hidden = false;
        if (eD) eD.textContent = pad(d);
        if (eH) eH.textContent = pad(h);
        if (eM) eM.textContent = pad(m);
        if (eS) eS.textContent = pad(s);
        if (msg) msg.textContent = dateStr ? 'Opening night: ' + dateStr : 'Opening night, coming soon';
      } else if (isNaN(close) || now < close) {
        if (nums) nums.hidden = true;
        if (msg) msg.textContent = 'Now Open';
      } else {
        if (nums) nums.hidden = true;
        if (msg) msg.textContent = 'See you next Navidad';
      }
    }
    tick();
    setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
  }

  /* ---------- the sweater: knitted row by row ---------- */
  var ROWS = 28;
  var YOKE = ['GGGGGGGGG', '..C......', '.CCC..G..', 'CCCCC.GGG', '.CCC..G..', '..C......', 'GGGGGGGGG'];
  var TREE = [
    '......C......',
    '.....GGG.....',
    '....GGCGG....',
    '.....GGG.....',
    '....GGGGG....',
    '...GGGCGGG...',
    '..GGGGGGGGG..',
    '.GGGGCGGGCGG.',
    '.....CCC.....',
    '.....CCC.....'
  ];
  var TRIES = ['GGGGGGGG', '...G....', '..GGG..C', '.GGGGG..', '...C....', '........', 'CCCCCCCC'];

  function fillFor(ch) { return ch === 'G' ? 'url(#kG)' : 'url(#kC)'; }

  function buildSweater(svg) {
    var root = $('.sw-root', svg);
    if (!root) return;
    while (root.firstChild) root.removeChild(root.firstChild);
    var clipG = el('g', { 'clip-path': 'url(#nbSil)' }, root);
    var cells = {};
    function put(r, c, ch) { (cells[r] = cells[r] || []).push([c, ch]); }
    var r, c, i, j;
    for (r = 0; r < YOKE.length; r++) {
      for (c = 2; c <= 27; c++) {
        var ch = YOKE[r].charAt((((c - 12) % 9) + 9) % 9);
        if (ch !== '.') put(6 + r, c, ch);
      }
    }
    for (i = 0; i < TREE.length; i++) {
      for (j = 0; j < TREE[i].length; j++) {
        if (TREE[i].charAt(j) !== '.') put(14 + i, 8 + j, TREE[i].charAt(j));
      }
    }
    for (r = 0; r < ROWS; r++) {
      var g = el('g', { 'class': 'row' + (r % 2 ? ' rtl' : ''), style: '--d:' + ((ROWS - 1 - r) * 48) }, clipG);
      el('rect', { x: 0, y: r * 11, width: 300, height: 11, fill: r >= 25 ? 'url(#nbRib)' : 'url(#kR)' }, g);
      (cells[r] || []).forEach(function (p) {
        el('rect', { x: 5 + p[0] * 10, y: r * 11, width: 10, height: 11, fill: fillFor(p[1]) }, g);
      });
    }
    var trim = el('g', { 'class': 'trim' }, root);
    el('polygon', { points: '18,162 8,196 48,212 57,180', fill: 'url(#nbRib)', stroke: '#2b0509', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, trim);
    el('polygon', { points: '282,162 292,196 252,212 243,180', fill: 'url(#nbRib)', stroke: '#2b0509', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, trim);
    el('path', { d: 'M105 18Q150 40 195 18', fill: 'none', stroke: '#5a0812', 'stroke-width': 13, 'stroke-linecap': 'round' }, trim);
    el('path', { d: 'M105 18Q150 40 195 18', fill: 'none', stroke: '#E0262F', 'stroke-width': 13, 'stroke-dasharray': '2.5 3', opacity: '.9' }, trim);
    var needles = el('g', { 'class': 'needles' }, root);
    var ng = el('g', { transform: 'translate(150 5)' }, needles);
    [-24, 24].forEach(function (a) {
      var n = el('g', { transform: 'rotate(' + a + ')' }, ng);
      el('rect', { x: -80, y: -3, width: 160, height: 6, rx: 3, fill: '#F6D98A' }, n);
      el('rect', { x: -80, y: -3, width: 160, height: 2, rx: 1, fill: '#FFF8DC', opacity: '.8' }, n);
      el('circle', { cx: -80, cy: 0, r: 6.5, fill: '#E3B04B', stroke: '#B8801F', 'stroke-width': 1.5 }, n);
    });
  }

  function startKnit(svg, counterEl, rowEl) {
    svg.classList.remove('knitting');
    void svg.getBoundingClientRect();
    svg.classList.add('knitting');
    if (!counterEl) return;
    if (reduce) { counterEl.textContent = String(ROWS); return; }
    var n = 0;
    counterEl.textContent = '0';
    if (rowEl) rowEl._t && clearInterval(rowEl._t);
    var t = setInterval(function () {
      n++;
      counterEl.textContent = String(n);
      if (n >= ROWS) clearInterval(t);
    }, 48);
    if (rowEl) rowEl._t = t;
  }

  function initSweaters() {
    var all = $$('[data-sweater]');
    if (!all.length) return;
    var rowN = $('#rowN'), rowc = $('#rowc'), btn = $('#reknit');
    all.forEach(function (svg, idx) {
      buildSweater(svg);
      var inSplash = !!btn && btn.contains(svg);
      if (inSplash) {
        startKnit(svg, rowN, rowc);
        btn.addEventListener('click', function () { startKnit(svg, rowN, rowc); });
      } else if ('IntersectionObserver' in window && !reduce) {
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            if (e.isIntersecting) { startKnit(svg, null, null); io.disconnect(); }
          });
        }, { threshold: 0.3 });
        io.observe(svg);
      } else {
        svg.classList.add('knitting');
      }
    });
  }

  /* ---------- home: chart-band dividers that knit in ---------- */
  function buildBand(host) {
    var w = host.clientWidth || 360;
    var cols = Math.ceil(w / 10) + 2;
    if (host._cols && host._cols >= cols) return;
    host._cols = cols;
    while (host.firstChild) host.removeChild(host.firstChild);
    var svg = el('svg', { viewBox: '0 0 ' + (cols * 10) + ' 77', preserveAspectRatio: 'xMinYMin slice' }, host);
    for (var r = 0; r < TRIES.length; r++) {
      var g = el('g', { 'class': 'brow' + (r % 2 ? ' rtl' : ''), style: '--k:' + r }, svg);
      el('rect', { x: 0, y: r * 11, width: cols * 10, height: 11, fill: 'url(#kR)' }, g);
      for (var c = 0; c < cols; c++) {
        var ch = TRIES[r].charAt(c % 8);
        if (ch !== '.') el('rect', { x: 5 + c * 10, y: r * 11, width: 10, height: 11, fill: fillFor(ch) }, g);
      }
    }
  }
  function initBands() {
    var bands = $$('[data-band]');
    if (!bands.length) return;
    bands.forEach(buildBand);
    var rt = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { bands.forEach(buildBand); }, 150);
    });
    if (reduce || !('IntersectionObserver' in window)) {
      bands.forEach(function (b) { b.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    bands.forEach(function (b) {
      io.observe(b);
      b.addEventListener('click', function () {
        b.classList.remove('in');
        void b.offsetWidth;
        b.classList.add('in');
      });
    });
  }

  /* ---------- home: yarn progress + row counter ---------- */
  function initProgress() {
    var bar = $('#threadBar'), pill = $('#rowPill');
    if (!bar && !pill) return;
    var ticking = false;
    function update() {
      ticking = false;
      var doc = document.documentElement;
      var y = window.pageYOffset || doc.scrollTop || 0;
      var max = Math.max(1, doc.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, y / max));
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      if (pill) pill.textContent = String(Math.floor(y / 11) + 1);
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- home: reserve + inquire wiring ---------- */
  function showState(id, text) {
    var card = id ? document.getElementById(id) : null;
    var st = card ? $('.rstate', card) : null;
    if (!st) return;
    st.textContent = text;
    st.hidden = false;
  }
  function initReserve() {
    var url = NB.reserveUrl;
    $$('.js-reserve').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
        a.removeAttribute('target');
      } else if (a.getAttribute('data-soon')) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          showState(a.getAttribute('data-soon'), 'Reservations open soon. The needles are almost ready.');
        });
      }
    });
    $$('.js-inq').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else {
        var soon = a.getAttribute('data-soon');
        if (soon) {
          a.addEventListener('click', function (e) {
            e.preventDefault();
            showState(soon, 'Email inquiries open soon. Check back shortly.');
          });
        }
      }
    });
  }

  function initFacts() {
    var list = $('#hoursList');
    if (list && NB.hours && NB.hours.length) {
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        var s = document.createElement('i'); s.className = 'sym';
        var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
        li.appendChild(s); li.appendChild(d); li.appendChild(t); list.appendChild(li);
      });
    }
    var cl = $('#closedLine');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;
    var v = $('#venueLine');
    if (v && NB.venue) v.textContent = 'Hosted at ' + NB.venue + ', ' + (NB.area || 'New York City') + '.';
    var a = $('#addrLine');
    if (a && NB.address) a.textContent = NB.address;
    var maps = $('#maps');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('#mapApple'), go = $('#mapGoogle');
      if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
      if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    }
    var ig = $('#igLink');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }
  }

  /* ---------- home: menu ---------- */
  function initMenu() {
    var btn = $('#menuBtn'), panel = $('#panel');
    if (!btn || !panel) return;
    function set(open) {
      panel.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function () { set(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    document.addEventListener('click', function (e) {
      if (panel.classList.contains('open') && !panel.contains(e.target) && !btn.contains(e.target)) set(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 820) set(false); });
  }

  /* ---------- home: flag patches ---------- */
  function initFlags() {
    $$('.patch').forEach(function (b) {
      b.addEventListener('click', function () {
        b.classList.remove('pop');
        void b.offsetWidth;
        b.classList.add('pop');
      });
      b.addEventListener('animationend', function () { b.classList.remove('pop'); });
    });
  }

  /* ---------- home: scroll reveals ---------- */
  function initReveal() {
    var items = $$('.rv');
    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach(function (e) { e.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (e) { io.observe(e); });
  }

  /* ---------- entrance: go ---------- */
  function initEnter() {
    var link = $('#enter'), stage = $('#stage');
    if (!link || !stage) return;
    link.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      stage.classList.add('going');
      window.setTimeout(function () { window.location.href = link.getAttribute('href'); }, reduce ? 0 : 300);
    });
  }

  function init() {
    initCountdown();
    initEnter();
    initSweaters();
    initBands();
    initProgress();
    initReserve();
    initFacts();
    initMenu();
    initFlags();
    initReveal();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
