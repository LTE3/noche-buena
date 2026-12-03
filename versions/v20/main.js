/* Noche Buena v20 : El Tejido. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  window.__nbReady = true;

  /* ---------- flags as sewn patches (home) ---------- */
  var fl = $('#flags');
  if (fl && NB.flags) {
    var base = document.body.getAttribute('data-assets') || '../../../assets';
    NB.flags.forEach(function (f, i) {
      var li = document.createElement('li');
      li.className = 'flag patch rv';
      li.style.setProperty('--i', i);
      li.style.setProperty('--sd', (i * 70) + 'ms');
      var img = document.createElement('img');
      img.src = base + '/flags/' + f.code + '.' + f.ext;
      img.alt = f.name;
      img.width = 90; img.height = 60;
      img.decoding = 'async';
      var nm = document.createElement('span');
      nm.className = 'flag-name';
      nm.textContent = f.name;
      li.appendChild(img); li.appendChild(nm);
      fl.appendChild(li);
    });
  }

  /* ---------- embroidered headings ---------- */
  $$('.stitch').forEach(function (h) {
    var t = h.getAttribute('data-t') || h.textContent;
    var n = t.length, w = n * 24 + 16;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + w + ' 64');
    svg.setAttribute('width', w);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    [['#1a0305', '#1a0305', 6, null, 50], ['url(#satin)', 'none', 0, null, 46], ['none', '#8f1019', 1.2, '3.5 3', 46]].forEach(function (L) {
      var x = document.createElementNS(NS, 'text');
      x.setAttribute('x', 8); x.setAttribute('y', L[4]);
      x.setAttribute('textLength', n * 24);
      x.setAttribute('lengthAdjust', 'spacingAndGlyphs');
      x.setAttribute('font-family', "'Rozha One',Georgia,serif");
      x.setAttribute('font-size', 44);
      x.setAttribute('fill', L[0]);
      if (L[1] !== 'none') { x.setAttribute('stroke', L[1]); x.setAttribute('stroke-width', L[2]); x.setAttribute('stroke-linejoin', 'round'); }
      if (L[3]) x.setAttribute('stroke-dasharray', L[3]);
      x.textContent = t;
      svg.appendChild(x);
    });
    h.textContent = '';
    var s = document.createElement('span');
    s.className = 'sr'; s.textContent = t;
    h.appendChild(s); h.appendChild(svg);
  });

  /* ---------- stitch spans on every patch ---------- */
  $$('.patch').forEach(function (el) {
    ['t', 'r', 'b', 'l'].forEach(function (k) {
      var i = document.createElement('i');
      i.className = 'st st-' + k;
      i.setAttribute('aria-hidden', 'true');
      i.appendChild(document.createElement('b'));
      el.appendChild(i);
    });
  });

  /* ---------- fringe that sways ---------- */
  var fringes = $$('[data-fringe]');
  var lastW = 0;
  var cols = ['#f5ebdd', '#d6232f', '#f5ebdd', '#2e9a5c', '#ffffff', '#d6232f', '#2e9a5c'];
  function buildFringe() {
    fringes.forEach(function (el) {
      var w = el.clientWidth || window.innerWidth;
      var n = Math.floor(w / 9) + 1;
      var h = +el.getAttribute('data-h') || 26;
      el.textContent = '';
      var frag = document.createDocumentFragment();
      for (var i = 0; i < n; i++) {
        var s = document.createElement('span');
        s.className = 'fr';
        s.style.setProperty('--c', cols[i % cols.length]);
        s.style.setProperty('--h', (h + (i * 7) % 9) + 'px');
        s.style.setProperty('--d', (-i * 0.14).toFixed(2) + 's');
        frag.appendChild(s);
      }
      el.appendChild(frag);
    });
    lastW = window.innerWidth;
  }
  buildFringe();
  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { if (window.innerWidth !== lastW) buildFringe(); }, 200);
  });
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* ---------- reveal on scroll ---------- */
  var targets = $$('.rv, .wv, .patch');
  var io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- countdown ---------- */
  var cds = $$('[data-cd]');
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var dateStr = '';
  try {
    dateStr = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
    }).format(new Date(NB.openingDate)) + ' ET';
  } catch (e) { dateStr = ''; }
  function tick() {
    var now = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    cds.forEach(function (w) {
      var u = $('[data-cd-units]', w), lab = $('[data-cd-label]', w), dt = $('[data-cd-date]', w);
      if (!u || !lab || !dt) return;
      if (isNaN(o)) { u.hidden = true; lab.textContent = 'Opening Night'; dt.textContent = 'Date coming soon'; return; }
      if (now < o) {
        var s = Math.floor((o - now) / 1000);
        var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sc = s % 60;
        u.hidden = false;
        var set = function (k, v) { var el = $('[data-cd-' + k + ']', w); if (el) el.textContent = pad(v); };
        set('d', d); set('h', h); set('m', m); set('s', sc);
        lab.textContent = 'Opening Night';
        dt.textContent = dateStr;
      } else if (isNaN(c) || now < c) {
        u.hidden = true; lab.textContent = 'Now Open'; dt.textContent = 'Feliz Navidad, la casa is open.';
      } else {
        u.hidden = true; lab.textContent = 'See you next Navidad'; dt.textContent = 'Gracias for the parranda.';
      }
    });
  }
  var timer = null;
  function startTimer() { if (cds.length && !timer) { tick(); timer = setInterval(tick, 1000); } }
  function stopTimer() { clearInterval(timer); timer = null; }
  startTimer();
  document.addEventListener('visibilitychange', function () { if (document.hidden) stopTimer(); else startTimer(); });

  /* ---------- nav ---------- */
  var burger = $('#burger'), panel = $('#panel');
  function setMenu(open) {
    if (!burger || !panel) return;
    panel.hidden = !open;
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 820) setMenu(false); });
  }

  /* ---------- reserve links and buttons ---------- */
  $$('[data-reserve]').forEach(function (a) { if (NB.reserveUrl) a.setAttribute('href', NB.reserveUrl); });
  $$('[data-act]').forEach(function (a) {
    var act = a.getAttribute('data-act');
    var url = '';
    if (act === 'table' || act === 'package') url = NB.reserveUrl || '';
    else if (NB.email) url = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: ' + (act === 'large' ? 'large party' : 'private event'));
    if (url) {
      a.setAttribute('href', url);
      if (url.indexOf('mailto:') !== 0) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
      return;
    }
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var card = a.closest('.felt');
      var msg = card && $('.soon', card);
      if (msg) msg.hidden = false;
    });
  });

  /* ---------- hours as woven bars ---------- */
  function span(t) {
    var m = /(\d{1,2})(?::\d\d)?\s*(AM|PM)\s*\S+\s*(\d{1,2})(?::\d\d)?\s*(AM|PM)/i.exec(t || '');
    if (!m) return null;
    var h = function (n, ap) { n = (+n) % 12; return ap.toUpperCase() === 'PM' ? n + 12 : n; };
    var d = h(m[3], m[4]) - h(m[1], m[2]);
    if (d <= 0) d += 24;
    return d;
  }
  var hl = $('#hours-list');
  if (hl && NB.hours) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
    NB.hours.forEach(function (r, i) {
      var li = document.createElement('li');
      li.className = 'hrow' + (r.day === today ? ' today' : '');
      li.style.setProperty('--i', i);
      var d = document.createElement('span'); d.className = 'd'; d.textContent = r.day;
      if (r.day === today) { var tg = document.createElement('em'); tg.className = 'tag-today'; tg.textContent = 'Today'; d.appendChild(tg); }
      var t = document.createElement('span'); t.className = 't'; t.textContent = r.time;
      var bar = document.createElement('span'); bar.className = 'bar'; bar.setAttribute('aria-hidden', 'true');
      var fill = document.createElement('i');
      var hrs = span(r.time);
      fill.style.setProperty('--w', (hrs ? Math.min(100, hrs / 9 * 100) : 100).toFixed(1) + '%');
      bar.appendChild(fill);
      li.appendChild(d); li.appendChild(t); li.appendChild(bar);
      hl.appendChild(li);
      if (io) io.observe(li); else li.classList.add('in');
    });
  }
  var cl = $('#closed-line'); if (cl && NB.closedLine) cl.textContent = NB.closedLine;

  /* ---------- location ---------- */
  var v = $('#venue'); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $('#address'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('#area'); if (ar && NB.area) ar.textContent = NB.area;
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var mb = $('#map-btns'), ap = $('#apple'), go = $('#google'), ms = $('#map-soon');
    if (mb && ap && go) {
      ap.href = 'https://maps.apple.com/?q=' + q;
      go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      mb.hidden = false;
    }
    if (ms) ms.hidden = true;
  }
  var ig = $('#ig');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.textContent = '@' + NB.instagram; ig.hidden = false; }
})();
