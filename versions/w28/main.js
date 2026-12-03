/* Noche Buena | w28 | El Lazo: one continuous gold ribbon */
window.__nbReady = true;
(function () {
  'use strict';
  var d = document, root = d.documentElement, NB = window.NB || {};
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function n2(v) { return Math.round(v * 100) / 100; }
  var page = d.body.getAttribute('data-page');

  /* ---------- shared gradients ---------- */
  function ensureDefs() {
    if ($('#nbDefs')) return;
    var w = d.createElement('div');
    w.innerHTML = '<svg id="nbDefs" width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="nbG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe3a1"/><stop offset=".45" stop-color="#e8ad48"/><stop offset="1" stop-color="#b87a22"/></linearGradient>' +
      '<linearGradient id="nbI" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b57320"/><stop offset="1" stop-color="#6e420c"/></linearGradient>' +
      '<linearGradient id="nbK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe3a1"/><stop offset="1" stop-color="#c98a32"/></linearGradient>' +
      '</defs></svg>';
    if (w.firstChild) d.body.insertBefore(w.firstChild, d.body.firstChild);
  }

  /* ---------- bows ---------- */
  function lobe(cls, mirror, tf, delay, rot) {
    var inner = '<path d="M58 42C44 10 8 8 7 33C6 56 40 58 58 46Z" fill="url(#nbG)" stroke="#7c4e10" stroke-width=".9" stroke-linejoin="round"/>' +
      '<path d="M56 41C44 22 22 20 20 33C19 45 40 47 56 44Z" fill="url(#nbI)"/>' +
      '<path d="M21 22C30 15 43 20 50 33" fill="none" stroke="#fff4c8" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>';
    var g = '<g class="lp ' + cls + '" style="--d:' + delay + 's;--rot:' + rot + 'deg">' +
      (mirror ? '<g transform="matrix(-1 0 0 1 120 0)">' + inner + '</g>' : inner) + '</g>';
    return tf ? '<g transform="' + tf + '">' + g + '</g>' : g;
  }
  function bowSVG(v) {
    var fin = v === 'final', ext = (v === 'double' || v === 'grand' || fin);
    var tl = fin ? 'M55 46L24 114L38 108L46 118L63 52Z' : 'M55 46L31 94L42 90L48 100L63 52Z';
    var tr = fin ? 'M65 46L96 114L82 108L74 118L57 52Z' : 'M65 46L89 94L78 90L72 100L57 52Z';
    var s = '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">';
    s += '<path class="tail tl" d="' + tl + '" fill="url(#nbG)" stroke="#7c4e10" stroke-width=".9" stroke-linejoin="round"/>';
    s += '<path class="tail tr" d="' + tr + '" fill="url(#nbG)" stroke="#7c4e10" stroke-width=".9" stroke-linejoin="round"/>';
    if (v === 'grand') {
      s += lobe('ll', 0, 'rotate(-82 60 42) translate(60 42) scale(.6) translate(-60 -42)', 0.02, -40);
      s += lobe('lr', 1, 'rotate(82 60 42) translate(60 42) scale(.6) translate(-60 -42)', 0.02, 40);
    }
    if (ext) {
      s += lobe('ll', 0, 'rotate(-42 60 42) translate(60 42) scale(.72) translate(-60 -42)', 0.07, -34);
      s += lobe('lr', 1, 'rotate(42 60 42) translate(60 42) scale(.72) translate(-60 -42)', 0.07, 34);
    }
    s += lobe('ll', 0, '', 0.13, -34);
    s += lobe('lr', 1, '', 0.13, 34);
    s += '<g class="kn"><rect x="49" y="33" width="22" height="19" rx="6" fill="url(#nbK)" stroke="#7c4e10" stroke-width=".9"/>' +
      '<path d="M53 38C57 36 63 36 67 38" stroke="#fff4c8" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".8"/></g>';
    if (fin) {
      s += '<path d="M64 50C76 50 88 58 92 70C80 72 68 64 64 50Z" fill="#2f6b3e" stroke="#1d4a2a" stroke-width=".7"/>' +
        '<path d="M56 50C44 50 32 58 28 70C40 72 52 64 56 50Z" fill="#2f6b3e" stroke="#1d4a2a" stroke-width=".7"/>' +
        '<circle cx="60" cy="55" r="3.4" fill="#c8102e"/><circle cx="54.5" cy="58" r="3.2" fill="#c8102e"/><circle cx="65.5" cy="58" r="3.2" fill="#c8102e"/>' +
        '<circle cx="59" cy="53.8" r=".9" fill="#ffd0d0"/><circle cx="53.6" cy="56.9" r=".8" fill="#ffd0d0"/><circle cx="64.6" cy="56.9" r=".8" fill="#ffd0d0"/>';
    }
    return s + '</svg>';
  }
  function mountBows() {
    $$('[data-bow]').forEach(function (b) {
      b.classList.add('bow');
      b.innerHTML = bowSVG(b.getAttribute('data-bow'));
    });
  }
  function tie(el) {
    if (el.classList && el.classList.contains('bow')) el.classList.add('tied');
    $$('.bow', el).forEach(function (b) { b.classList.add('tied'); });
  }

  /* ---------- reveal + tie on arrival ---------- */
  function initReveal() {
    var items = $$('.reveal,.knot');
    function show(el) { el.classList.add('in'); tie(el); }
    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach(show); $$('.bow').forEach(function (b) { b.classList.add('tied'); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      // safety: anything already above the fold at load
      items.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) show(el);
      });
    }, 300);
  }

  /* ---------- nav ---------- */
  function initNav() {
    var burger = $('[data-burger]'), menu = $('[data-menu]');
    if (!burger || !menu) return;
    function set(o) {
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
      burger.classList.toggle('open', o);
      menu.classList.toggle('open', o);
      menu.setAttribute('aria-hidden', o ? 'false' : 'true');
    }
    burger.addEventListener('click', function () { set(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    d.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !menu.contains(e.target) && !burger.contains(e.target)) set(false);
    });
  }

  /* ---------- reserve + inquire ---------- */
  function showSoon(btn) {
    var box = btn.closest ? btn.closest('.card,.panel') : null;
    var s = box ? $('[data-soon]', box) : null;
    if (s) s.hidden = false;
  }
  function initReserve() {
    var url = NB.reserveUrl || '';
    $$('[data-reserve]').forEach(function (a) {
      if (url) { a.setAttribute('href', url); a.removeAttribute('target'); }
      else if (a.hasAttribute('data-soon-btn')) {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event'));
      } else {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    var pkg = $('[data-pkg]');
    if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
      pkg.innerHTML = '';
      NB.packageIncludes.forEach(function (t) { var li = d.createElement('li'); li.textContent = t; pkg.appendChild(li); });
    }
  }

  /* ---------- hours, location, footer ---------- */
  function initFacts() {
    var hl = $('[data-hours]');
    if (hl && NB.hours && NB.hours.length) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
      hl.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = d.createElement('li'); li.className = 'hr';
        var day = d.createElement('span'); day.className = 'day'; day.textContent = h.day;
        if (h.day === today) {
          li.classList.add('today');
          var chip = d.createElement('em'); chip.className = 'chip'; chip.textContent = 'Today';
          day.appendChild(chip);
        }
        var lead = d.createElement('span'); lead.className = 'lead';
        var time = d.createElement('span'); time.className = 'time'; time.textContent = h.time;
        li.appendChild(day); li.appendChild(lead); li.appendChild(time);
        hl.appendChild(li);
      });
    }
    var cl = $('[data-closed]'); if (cl && NB.closedLine) cl.textContent = NB.closedLine;
    var a = $('[data-area]'); if (a && NB.area) a.textContent = NB.area;
    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'), gg = $('[data-google]');
      if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + q);
      if (gg) gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
      maps.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.setAttribute('href', 'https://instagram.com/' + NB.instagram); ig.hidden = false; }
  }

  /* ---------- countdown (entrance) ---------- */
  function initCountdown() {
    var wrap = $('[data-cd-wrap]'); if (!wrap) return;
    var open = new Date(NB.openingDate).getTime(), close = new Date(NB.closingDate).getTime();
    var tags = $('[data-cd]'), dateEl = $('[data-cd-date]'), stateEl = $('[data-cd-state]'), label = $('[data-cd-label]');
    var U = { d: $('[data-u="d"]'), h: $('[data-u="h"]'), m: $('[data-u="m"]'), s: $('[data-u="s"]') };
    if (dateEl && !isNaN(open)) {
      try {
        dateEl.textContent = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric' }).format(new Date(open)).replace(' at ', ' • ');
      } catch (e) {}
    }
    function pad(x) { return (x < 10 ? '0' : '') + x; }
    function tick() {
      var now = Date.now();
      if (isNaN(open) || now >= open) {
        if (tags) tags.hidden = true; if (dateEl) dateEl.hidden = true;
        if (stateEl) {
          stateEl.hidden = false;
          stateEl.textContent = (!isNaN(close) && now >= close) ? 'See you next Navidad' : 'Now Open';
        }
        if (label && !isNaN(close) && now >= close) label.hidden = true;
        return;
      }
      var s = Math.floor((open - now) / 1000);
      var dd = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
      if (U.d) U.d.textContent = String(dd); if (U.h) U.h.textContent = pad(hh);
      if (U.m) U.m.textContent = pad(mm); if (U.s) U.s.textContent = pad(ss);
    }
    var timer = 0;
    function start() { tick(); if (!timer) timer = setInterval(tick, 1000); }
    function stop() { if (timer) { clearInterval(timer); timer = 0; } }
    start();
    d.addEventListener('visibilitychange', function () { if (d.hidden) stop(); else start(); });
  }

  /* ---------- the ribbon (home page) ---------- */
  function Pen(x, y) { this.x = x; this.y = y; this.cur = ['M' + n2(x) + ' ' + n2(y)]; this.out = []; }
  Pen.prototype.L = function (x, y) { this.cur.push('L' + n2(x) + ' ' + n2(y)); this.x = x; this.y = y; return this; };
  Pen.prototype.C = function (a, b, c, e, x, y) {
    this.cur.push('C' + [a, b, c, e, x, y].map(n2).join(' ')); this.x = x; this.y = y; return this;
  };
  Pen.prototype.A = function (r, sw, x, y) {
    this.cur.push('A' + n2(r) + ' ' + n2(r) + ' 0 0 ' + sw + ' ' + n2(x) + ' ' + n2(y)); this.x = x; this.y = y; return this;
  };
  Pen.prototype.S = function (x, y) {
    var dy = y - this.y;
    if (dy < 8) return this.L(x, y);
    return this.C(this.x, this.y + dy * 0.55, x, y - dy * 0.55, x, y);
  };
  Pen.prototype.cut = function () {
    if (this.cur.length > 1) this.out.push(this.cur.join(' '));
    this.cur = ['M' + n2(this.x) + ' ' + n2(this.y)];
    return this;
  };

  function initRibbon() {
    var svg = $('[data-ribbon]');
    if (!svg) return;
    var wrapEl = svg.parentNode;
    var NS = 'http://www.w3.org/2000/svg';
    var pieces = [], total = 0, samples = [], ymax = [], clipRect = null, docH = 0;
    var st = { cur: 0, target: 0, raf: 0, built: false };

    function mk(tag, attrs) {
      var e = d.createElementNS(NS, tag);
      for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
      return e;
    }
    function vh() { return window.innerHeight || root.clientHeight || 800; }

    function build() {
      var h1 = $('[data-h1]'), flags = $('[data-flags]'), ra = $('[data-rowa]'), rb = $('[data-rowb]');
      var heroEnd = $('[data-hero-end]'), wrap = $('[data-wrap]');
      var knots = $$('[data-knot]'), secs = $$('[data-edge]');
      if (!h1 || !flags || !ra || !rb || !heroEnd || !wrap || knots.length < secs.length + 1) return;

      var oldRatio = (st.built && total > 0) ? st.cur / total : 0;
      wrapEl.style.height = '0px';
      var sy = window.pageYOffset || 0;
      var vw = root.clientWidth;
      function R(el) { var r = el.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top + sy, b: r.bottom + sy, w: r.width, h: r.height }; }
      var rw = parseFloat(getComputedStyle(root).getPropertyValue('--rw')) || 26;

      var wr = R(wrap), sideL = wr.l + 14, sideR = wr.r - 14, cx = wr.l + wr.w / 2;
      var fr = R(flags), ha = R(h1), A = R(ra).t, B = R(rb).t;
      var u = ha.b + rw / 2 + 4, r1 = (A - u) / 2, r2 = (B - A) / 2;
      if (r1 < 6 || r2 < 6) return;
      var xl = fr.l + r1, xr = fr.r - r2, rho = Math.min(26, r1);

      var pen = new Pen(sideR, -40);
      pen.L(sideR, u - rho).A(rho, 1, sideR - rho, u).L(xl, u).A(r1, 0, xl, u + 2 * r1).L(xr, A)
        .A(r2, 1, xr, A + 2 * r2).L(xl, B);
      var q = Math.max(30, (xl - sideL) * 0.8);
      pen.C(xl - (xl - sideL) * 0.55, B, sideL, B, sideL, B + q);
      var he = R(heroEnd);
      pen.L(sideL, Math.max(B + q + 4, he.b + 16));
      pen.cut();

      var r = Math.round(rw * 1.1), e = r * 1.5, g = 40;
      for (var k = 0; k < knots.length; k++) {
        var kr = R(knots[k]), kc = kr.t + kr.h / 2, Xy = kc - 10;
        if (k === knots.length - 1) { pen.S(cx, Xy); break; }
        var Qy = Xy + r;
        pen.S(cx, Qy); pen.cut();
        var nx = secs[k].getAttribute('data-edge') === 'r' ? sideR : sideL;
        var sg = nx > cx ? 1 : -1, sweep = sg > 0 ? 1 : 0;
        pen.A(r, sweep, cx - sg * 2 * r, Qy).A(r, sweep, cx - sg * r, Qy - r);
        var tx = cx - sg * r;
        pen.C(tx + sg * 0.55 * (r + e), Xy, cx + sg * e, Xy + g - 0.55 * g, cx + sg * e, Xy + g);
        var sc = R(secs[k]);
        pen.S(nx, sc.t + 30);
        pen.L(nx, sc.b - 30);
        pen.cut();
      }
      pen.cut();

      // DOM
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      docH = Math.max(root.scrollHeight, d.body.scrollHeight, Math.ceil(R(d.body).b));
      wrapEl.style.height = docH + 'px';
      svg.setAttribute('width', vw); svg.setAttribute('height', docH);
      svg.setAttribute('viewBox', '0 0 ' + vw + ' ' + docH);
      var defs = mk('defs', {});
      var cp = mk('clipPath', { id: 'nbReveal', clipPathUnits: 'userSpaceOnUse' });
      clipRect = mk('rect', { x: 0, y: -80, width: vw, height: 0 });
      cp.appendChild(clipRect); defs.appendChild(cp); svg.appendChild(defs);

      var LAYERS = [
        ['rs', rw + 2, 'translate(3 5)'], ['re', rw], ['rb', rw - 3], ['rm', (rw - 3) * 0.72],
        ['rh', (rw - 3) * 0.32], ['rc', 2.4]
      ];
      pieces = []; samples = []; ymax = []; total = 0;
      pen.out.forEach(function (dstr) {
        var gEl = mk('g', {}), drawn = [];
        LAYERS.forEach(function (L) {
          var a = { d: dstr, 'class': 'rb-path ' + L[0], 'stroke-width': n2(L[1]) };
          if (L[2]) a.transform = L[2];
          var p = mk('path', a); gEl.appendChild(p); drawn.push(p);
        });
        [['rk', rw - 3], ['rl', rw - 3]].forEach(function (L) {
          gEl.appendChild(mk('path', { d: dstr, 'class': 'rb-path ' + L[0], 'stroke-width': n2(L[1]), 'clip-path': 'url(#nbReveal)' }));
        });
        svg.appendChild(gEl);
        var len = 0;
        try { len = drawn[1].getTotalLength(); } catch (err) { len = 0; }
        if (!len) { return; }
        var piece = { g: gEl, drawn: drawn, len: len, start: total, st: -1 };
        for (var s = 0; s < len; s += 10) {
          var pt = drawn[1].getPointAtLength(s);
          samples.push({ l: total + s, y: pt.y });
        }
        var pe = drawn[1].getPointAtLength(len);
        samples.push({ l: total + len, y: pe.y });
        pieces.push(piece);
        total += len;
      });
      var mx = -1e9;
      for (var i = 0; i < samples.length; i++) { mx = Math.max(mx, samples[i].y); ymax.push(mx); }

      var tgt = computeTarget();
      if (reduce) { st.target = total; st.cur = total; }
      else {
        st.target = tgt;
        st.cur = Math.min(oldRatio * total, tgt);
      }
      st.built = true;
      apply(st.cur);
    }

    function lowerBound(arr, val) {
      var lo = 0, hi = arr.length;
      while (lo < hi) { var mid = (lo + hi) >> 1; if (arr[mid] < val) lo = mid + 1; else hi = mid; }
      return lo;
    }
    function computeTarget() {
      if (!samples.length) return 0;
      var sy = window.pageYOffset || 0;
      if (sy + vh() >= docH - 6) return total;
      var y = sy + vh() * 0.82;
      var i = lowerBound(ymax, y);
      if (i >= samples.length) return total;
      return samples[i].l;
    }
    function apply(cur) {
      for (var i = 0; i < pieces.length; i++) {
        var p = pieces[i], loc = cur - p.start;
        var s = loc <= 0 ? 0 : (loc >= p.len - 0.5 ? 2 : 1);
        if (s === 0) { if (p.st !== 0) { p.g.style.display = 'none'; p.st = 0; } continue; }
        if (p.st === 0 || p.st === -1) p.g.style.display = '';
        var j;
        if (s === 2) {
          if (p.st !== 2) {
            for (j = 0; j < p.drawn.length; j++) { p.drawn[j].removeAttribute('stroke-dasharray'); p.drawn[j].removeAttribute('stroke-dashoffset'); }
            p.st = 2;
          }
        } else {
          var off = n2(p.len - loc), da = n2(p.len) + ' ' + n2(p.len + 4);
          for (j = 0; j < p.drawn.length; j++) { p.drawn[j].setAttribute('stroke-dasharray', da); p.drawn[j].setAttribute('stroke-dashoffset', off); }
          p.st = 1;
        }
      }
      if (clipRect && samples.length) {
        var lo = 0, hi = samples.length - 1;
        while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (samples[mid].l <= cur) lo = mid; else hi = mid - 1; }
        var yy = ymax[lo] || 0;
        clipRect.setAttribute('height', n2(cur >= total - 0.5 ? docH + 200 : yy + 80 + 20));
      }
    }
    function frame() {
      st.raf = 0;
      var diff = st.target - st.cur;
      if (Math.abs(diff) < 0.6) { st.cur = st.target; }
      else {
        var step = diff * 0.12;
        var mn = 1.4;
        if (Math.abs(step) < mn) step = diff > 0 ? Math.min(mn, diff) : Math.max(-mn, diff);
        st.cur += step;
      }
      apply(st.cur);
      if (st.cur !== st.target) st.raf = requestAnimationFrame(frame);
    }
    function kick() { if (!st.raf) st.raf = requestAnimationFrame(frame); }
    function onScroll() {
      if (!st.built) return;
      var t = computeTarget();
      if (t > st.target) { st.target = t; if (reduce) { st.cur = t; apply(t); } else kick(); }
    }

    build();
    kick();
    window.addEventListener('scroll', onScroll, { passive: true });
    var rt = 0;
    function rebuild() { clearTimeout(rt); rt = setTimeout(function () { build(); kick(); }, 150); }
    window.addEventListener('resize', rebuild);
    window.addEventListener('load', rebuild);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(rebuild);
    setTimeout(rebuild, 900);
  }

  /* ---------- entrance page extras ---------- */
  function initSplash() {
    setTimeout(function () { $$('.bow').forEach(function (b) { b.classList.add('tied'); }); }, 650);
  }

  /* ---------- go ---------- */
  function init() {
    ensureDefs();
    mountBows();
    initFacts();
    initReserve();
    initCountdown();
    if (page === 'home') { initNav(); initReveal(); initRibbon(); }
    else { initSplash(); }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
