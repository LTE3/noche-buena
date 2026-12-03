/* Noche Buena v28: bulbs, strings, patterns, countdown */
(function () {
  'use strict';
  var D = document, H = D.documentElement, NB = window.NB || {};
  var COL = { r: '#ff3b3b', b: '#3d8bff', y: '#ffd43b', g: '#34d27b', o: '#ff8c2a', p: '#ff5fae' };
  var uid = 0;

  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- bulbs ---------- */
  function fillBulb(el, code, i) {
    if (!COL[code]) { code = 'r'; }
    el.style.setProperty('--c', COL[code]);
    el.style.setProperty('--k', String(i % 3));
    el.style.setProperty('--r', ((uid++ * 0.6180339) % 1).toFixed(3));
    el.style.setProperty('--i', String(Math.min(i, 24)));
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<span class="cap"></span><span class="glass"><span class="lit"><span class="pulse"></span></span><span class="hl"></span></span>';
  }

  function hydrate(root) {
    var counts = new Map();
    $$('.bulb[data-c]', root).forEach(function (el) {
      if (el.firstChild) { return; }
      var g = el.closest('.hang,.bl,.mini,.menu') || H;
      var n = counts.get(g) || 0;
      counts.set(g, n + 1);
      fillBulb(el, el.getAttribute('data-c'), n);
    });
  }

  function makeBulb(code, i, cls) {
    var el = D.createElement('i');
    el.className = 'bulb' + (cls ? ' ' + cls : '');
    fillBulb(el, code, i);
    return el;
  }

  /* ---------- swag strings ---------- */
  function buildString(el) {
    var W = el.clientWidth;
    if (!W) { return; }
    el.__w = W;
    var depth = parseFloat(el.getAttribute('data-depth')) || 16;
    var s = parseFloat(el.getAttribute('data-s')) || 1;
    var pal = el.getAttribute('data-pal') || 'rbyopbyop';
    var off = parseInt(el.getAttribute('data-off'), 10) || 0;
    var swW = parseFloat(el.getAttribute('data-swag')) || 180;
    var n = Math.max(1, Math.round(W / swW));
    var sw = W / n;
    var per = Math.max(2, Math.round(sw / 48));
    var y0 = 7;
    var h = Math.ceil(y0 + depth + 46 * s + 4);
    el.style.height = h + 'px';
    el.textContent = '';
    var NS = 'http://www.w3.org/2000/svg';
    var svg = D.createElementNS(NS, 'svg');
    svg.setAttribute('width', W);
    svg.setAttribute('height', h);
    svg.setAttribute('aria-hidden', 'true');
    var d = '', pins = '';
    var k, j;
    for (k = 0; k < n; k++) {
      var x0 = k * sw;
      d += 'M' + x0.toFixed(1) + ' ' + y0 + 'Q' + (x0 + sw / 2).toFixed(1) + ' ' + (y0 + 2 * depth) + ' ' + (x0 + sw).toFixed(1) + ' ' + y0;
    }
    for (k = 0; k <= n; k++) { pins += '<circle cx="' + (k * sw).toFixed(1) + '" cy="' + y0 + '" r="3.4" fill="#8a6f55"/>'; }
    svg.innerHTML = '<path d="' + d + '" fill="none" stroke="#6b5440" stroke-width="2.4" stroke-linecap="round"/>' + pins;
    el.appendChild(svg);
    var idx = 0;
    for (k = 0; k < n; k++) {
      for (j = 1; j <= per; j++) {
        var t = j / (per + 1);
        var x = k * sw + t * sw;
        var y = y0 + 4 * depth * t * (1 - t);
        var b = makeBulb(pal.charAt((idx + off) % pal.length), idx);
        b.style.left = x.toFixed(1) + 'px';
        b.style.top = (y - 3).toFixed(1) + 'px';
        b.style.setProperty('--s', String(s));
        el.appendChild(b);
        idx++;
      }
    }
  }

  /* ---------- marquee ring around the wordmark ---------- */
  function buildFrame(el) {
    var W = el.clientWidth, Hh = el.clientHeight;
    if (!W || !Hh) { return; }
    el.__w = W; el.__h = Hh;
    var R = Math.min(parseFloat(el.getAttribute('data-r')) || 18, W / 2, Hh / 2);
    var gap = parseFloat(el.getAttribute('data-gap')) || 30;
    var pal = el.getAttribute('data-pal') || 'rbyop';
    var Lt = W - 2 * R, Ls = Hh - 2 * R, A = Math.PI * R / 2;
    var P = 2 * Lt + 2 * Ls + 4 * A;
    var n = Math.max(8, Math.round(P / gap));
    var step = P / n;
    var PI = Math.PI;
    var segs = [
      { l: Lt, f: function (t) { return [R + t, 0]; } },
      { l: A, f: function (t) { var a = -PI / 2 + t / R; return [W - R + R * Math.cos(a), R + R * Math.sin(a)]; } },
      { l: Ls, f: function (t) { return [W, R + t]; } },
      { l: A, f: function (t) { var a = t / R; return [W - R + R * Math.cos(a), Hh - R + R * Math.sin(a)]; } },
      { l: Lt, f: function (t) { return [W - R - t, Hh]; } },
      { l: A, f: function (t) { var a = PI / 2 + t / R; return [R + R * Math.cos(a), Hh - R + R * Math.sin(a)]; } },
      { l: Ls, f: function (t) { return [0, Hh - R - t]; } },
      { l: A, f: function (t) { var a = PI + t / R; return [R + R * Math.cos(a), R + R * Math.sin(a)]; } }
    ];
    el.textContent = '';
    for (var i = 0; i < n; i++) {
      var dist = i * step, si = 0;
      while (si < segs.length - 1 && dist > segs[si].l) { dist -= segs[si].l; si++; }
      var p = segs[si].f(Math.max(0, Math.min(dist, segs[si].l)));
      var b = makeBulb(pal.charAt(i % pal.length), i, 'globe');
      b.style.left = p[0].toFixed(1) + 'px';
      b.style.top = p[1].toFixed(1) + 'px';
      el.appendChild(b);
    }
  }

  function layoutAll() {
    $$('.string').forEach(function (el) {
      if (!el.__w || Math.abs(el.clientWidth - el.__w) > 20) { buildString(el); }
    });
    $$('[data-frame]').forEach(function (el) {
      if (!el.__w || Math.abs(el.clientWidth - el.__w) > 6 || Math.abs(el.clientHeight - el.__h) > 6) { buildFrame(el); }
    });
  }

  /* ---------- patterns ---------- */
  function setPat(p) {
    if (p !== 'steady' && p !== 'chase' && p !== 'twinkle') { p = 'chase'; }
    H.setAttribute('data-pat', p);
    $$('[data-setpat]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-setpat') === p ? 'true' : 'false'); });
    try { localStorage.setItem('nb-pat', p); } catch (e) { /* ignore */ }
  }

  /* ---------- lighting sections ---------- */
  function light(s) {
    if (s.classList.contains('on')) { return; }
    s.classList.add('on');
    setTimeout(function () { s.classList.add('settled'); }, 2400);
  }

  /* ---------- tap a bulb ---------- */
  function swing(el) {
    el.classList.remove('tap');
    void el.offsetWidth;
    el.classList.add('tap');
  }

  /* ---------- time ---------- */
  function phase() {
    var now = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    if (isNaN(o) || now < o) { return 'before'; }
    if (!isNaN(c) && now >= c) { return 'after'; }
    return 'open';
  }
  function fmtOpen() {
    try {
      var s = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(NB.openingDate));
      return s + ' ET';
    } catch (e) { return ''; }
  }

  function initSplash() {
    var cd = $('#cd');
    if (!cd) { return; }
    var when = $('#when'), msg = $('#cdmsg'), eyebrow = $('#eyebrow');
    var timer = null;
    function tick() {
      var ph = phase();
      if (ph === 'before') {
        cd.hidden = false; msg.hidden = true;
        when.hidden = false;
        when.textContent = fmtOpen();
        var diff = Math.max(0, Date.parse(NB.openingDate) - Date.now());
        var secs = Math.floor(diff / 1000);
        var vals = { d: Math.floor(secs / 86400), h: Math.floor(secs % 86400 / 3600), m: Math.floor(secs % 3600 / 60), s: secs % 60 };
        ['d', 'h', 'm', 's'].forEach(function (k) {
          var e = $('[data-cd="' + k + '"]');
          if (e) { e.textContent = pad(vals[k]); }
        });
      } else {
        cd.hidden = true; when.hidden = true; msg.hidden = false;
        if (ph === 'open') { eyebrow.textContent = 'Feliz Navidad'; msg.textContent = 'Now Open'; }
        else { eyebrow.textContent = 'Hasta pronto'; msg.textContent = 'See you next Navidad'; }
        if (timer) { clearInterval(timer); timer = null; }
      }
    }
    function start() { if (!timer && phase() === 'before') { timer = setInterval(tick, 1000); } }
    tick(); start();
    D.addEventListener('visibilitychange', function () {
      if (D.hidden) { if (timer) { clearInterval(timer); timer = null; } }
      else { tick(); start(); }
    });
  }

  /* ---------- home ---------- */
  function renderFlags() {
    var box = $('#flags');
    if (!box || !NB.flags) { return; }
    box.textContent = '';
    NB.flags.forEach(function (f, i) {
      var cell = D.createElement('div');
      cell.className = 'cell fl';
      cell.setAttribute('role', 'listitem');
      cell.setAttribute('data-name', f.name);
      var bulb = D.createElement('i');
      bulb.className = 'bulb';
      bulb.setAttribute('data-c', 'rbyopbyop'.charAt(i % 9));
      var cord = D.createElement('span'); cord.className = 'cord';
      var btn = D.createElement('button'); btn.type = 'button'; btn.className = 'fl-btn';
      btn.style.setProperty('--i', String(i));
      var img = D.createElement('img');
      img.src = '../../../assets/flags/' + f.code + '.' + f.ext;
      img.alt = f.name; img.width = 60; img.height = 40; img.decoding = 'async';
      btn.appendChild(img);
      var nm = D.createElement('span'); nm.className = 'fl-name'; nm.textContent = f.name;
      cell.appendChild(bulb); cell.appendChild(cord); cell.appendChild(btn); cell.appendChild(nm);
      box.appendChild(cell);
    });
  }

  function renderHours() {
    var ul = $('#hlist');
    if (!ul || !NB.hours || !NB.hours.length) { return; }
    ul.textContent = '';
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { /* ignore */ }
    NB.hours.forEach(function (h) {
      var li = D.createElement('li');
      li.className = 'hrow' + (h.day === today ? ' today' : '');
      var d = D.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var t = D.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(t);
      ul.appendChild(li);
    });
    if (NB.closedLine) {
      var c = D.createElement('li'); c.className = 'hrow closed';
      var cs = D.createElement('span'); cs.className = 'd'; cs.textContent = NB.closedLine;
      c.appendChild(cs); ul.appendChild(c);
    }
  }

  function renderFacts() {
    var st = $('#status');
    if (st) {
      var ph = phase();
      st.textContent = ph === 'before' ? ('Opening night: ' + fmtOpen()) : (ph === 'open' ? 'Now Open' : 'See you next Navidad');
    }
    var v = $('#venue'); if (v && NB.venue) { v.textContent = NB.venue; }
    var a = $('#address'); if (a && NB.address) { a.textContent = NB.address; }
    var ar = $('#area'); if (ar && NB.area) { ar.textContent = NB.area; }
    var maps = $('#maps');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('#apple'), go = $('#google');
      if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; }
      if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + q; }
      maps.hidden = false;
    }
    var ig = $('#ig');
    if (ig && NB.instagram) {
      var il = $('#iglink');
      if (il) { il.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); il.textContent = '@' + NB.instagram; }
      ig.hidden = false;
    }
    $$('[data-reserve],[data-reserve-link]').forEach(function (a2) {
      if (NB.reserveUrl) { a2.href = NB.reserveUrl; a2.target = '_blank'; a2.rel = 'noopener'; }
    });
  }

  function showSoon(card) {
    var c = $('[data-card="' + card + '"]');
    if (!c) { return; }
    var s = $('.soon', c);
    if (s) { s.hidden = false; }
    c.classList.remove('picked'); void c.offsetWidth; c.classList.add('picked');
    var b = $('.bulb', c); if (b) { b.classList.remove('off'); }
  }

  function act(name) {
    var url = NB.reserveUrl, mail = NB.email;
    if ((name === 'table' || name === 'package') && url) { window.open(url, '_blank', 'noopener'); return; }
    if ((name === 'large' || name === 'large-link') && mail) {
      window.location.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Noche Buena: large party inquiry');
      return;
    }
    if (name === 'large-link') {
      var r = $('#reserve');
      if (r) { r.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      showSoon('large');
      return;
    }
    showSoon(name);
  }

  function initMenu() {
    var btn = $('.menu-btn'), panel = $('#menu');
    if (!btn || !panel) { return; }
    function set(o) {
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      panel.classList.toggle('open', o);
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(btn.getAttribute('aria-expanded') !== 'true'); });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) { set(false); } });
    D.addEventListener('click', function (e) { if (!panel.contains(e.target) && !btn.contains(e.target)) { set(false); } });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) { set(false); } });
  }

  /* ---------- init ---------- */
  function init() {
    renderFlags();
    renderHours();
    renderFacts();
    hydrate(D);
    layoutAll();

    var saved = null;
    try { saved = localStorage.getItem('nb-pat'); } catch (e) { /* ignore */ }
    setPat(saved || 'chase');

    D.addEventListener('click', function (e) {
      var pb = e.target.closest('[data-setpat]');
      if (pb) { setPat(pb.getAttribute('data-setpat')); return; }
      var ab = e.target.closest('[data-act]');
      if (ab) { act(ab.getAttribute('data-act')); return; }
      var fb = e.target.closest('.fl-btn');
      var bulb = e.target.closest('.bulb');
      if (fb) {
        var cell = fb.closest('.fl');
        if (cell) {
          var fbulb = $('.bulb', cell);
          if (fbulb) { swing(fbulb); }
          var nm = $('#flagname'); if (nm) { nm.textContent = cell.getAttribute('data-name'); }
        }
        swing(fb);
        return;
      }
      if (bulb && !bulb.closest('a,button') && !bulb.classList.contains('dead')) {
        bulb.classList.toggle('off');
        swing(bulb);
        var fc = bulb.closest('.fl');
        if (fc) { var n2 = $('#flagname'); if (n2) { n2.textContent = fc.getAttribute('data-name'); } }
      }
    });
    D.addEventListener('animationend', function (e) {
      if (e.animationName === 'swing' && e.target.classList) { e.target.classList.remove('tap'); }
    });

    D.addEventListener('visibilitychange', function () { H.classList.toggle('paused', D.hidden); });

    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layoutAll, 150); });
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(layoutAll, 120); });
      $$('.string,[data-frame]').forEach(function (el) { ro.observe(el); });
    }
    if (D.fonts && D.fonts.ready) { D.fonts.ready.then(layoutAll); }

    initMenu();
    initSplash();

    var splash = $('#splash');
    var secs = $$('.sec,.foot');
    if (splash) { setTimeout(function () { light(splash); }, 160); }
    var hero = $('#hero');
    if (hero) { setTimeout(function () { light(hero); }, 160); }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { light(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });
      secs.forEach(function (s) { if (s !== hero) { io.observe(s); } });
    } else {
      secs.forEach(light);
    }
    H.classList.add('ready');
  }

  if (D.readyState === 'loading') { D.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
