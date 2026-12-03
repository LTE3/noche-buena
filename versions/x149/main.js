/* Noche Buena, tinsel concept. Shared by the entrance and home pages.
   Every strand is a small pendulum: swipe through it, scroll past it, tap a flag. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function text(el, t) { if (el) { el.textContent = t; } }

  root.classList.add('ready');

  /* ---------- menu ---------- */
  var burger = $('[data-burger]'), panel = $('[data-panel]');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    if (burger) { burger.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); } });
    doc.addEventListener('click', function (e) {
      if (root.classList.contains('menu-open') && !panel.contains(e.target) && !burger.contains(e.target)) { setMenu(false); }
    });
  }

  /* ---------- scroll reveals ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    rv.forEach(function (el) { rio.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- facts from NB ---------- */
  var hourEls = $$('[data-hours] .hour');
  if (NB.hours && NB.hours.length) {
    hourEls.forEach(function (li, i) {
      var h = NB.hours[i];
      if (!h) { return; }
      text($('b', li), h.day);
      text($('span', li), h.time);
    });
  }
  text($('[data-closed]'), NB.closedLine || '');
  text($('[data-venue]'), NB.venue || '');
  text($('[data-address]'), NB.address || '');
  text($('[data-area]'), NB.area || 'New York City');

  var mq = NB.mapsQuery;
  $$('[data-map]').forEach(function (a) {
    if (!mq) { a.hidden = true; return; }
    a.href = a.getAttribute('data-map') === 'apple'
      ? 'https://maps.apple.com/?q=' + encodeURIComponent(mq)
      : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(mq);
  });
  var mapsBox = $('[data-maps]');
  if (mapsBox && !mq) { mapsBox.hidden = true; }

  var ig = $('[data-ig]');
  if (ig) {
    if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; } else { ig.hidden = true; }
  }

  /* package contents, only if the config offers them */
  var pk = $('[data-package]');
  if (pk && NB.packageIncludes && NB.packageIncludes.length) {
    pk.innerHTML = '';
    NB.packageIncludes.forEach(function (t) { var li = doc.createElement('li'); li.textContent = t; pk.appendChild(li); });
  }

  /* ---------- reserve buttons ---------- */
  $$('[data-reserve-top]').forEach(function (a) { if (NB.reserveUrl) { a.href = NB.reserveUrl; } });
  $$('[data-reserve]').forEach(function (a) {
    var kind = a.getAttribute('data-reserve');
    var card = a.closest ? a.closest('.card') : null;
    var soon = card ? $('.soon', card) : null;
    if (kind === 'large') {
      if (NB.email) { a.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event'); }
      else { a.addEventListener('click', function (e) { e.preventDefault(); if (soon) { soon.hidden = false; } }); }
    } else if (NB.reserveUrl) {
      a.href = NB.reserveUrl;
    } else {
      a.addEventListener('click', function (e) { e.preventDefault(); if (soon) { soon.hidden = false; } });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Private party inquiry'); }
  });

  /* ---------- countdown ---------- */
  var cdWrap = $('[data-cd-wrap]'), cdLines = $$('[data-cd-line]');
  function fmtDate(d) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d) + ' ET';
    } catch (e) { return d.toDateString(); }
  }
  function setLine(t) { cdLines.forEach(function (el) { el.textContent = t; }); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function tickCd() {
    if (doc.hidden) { return; }
    var open = new Date(NB.openingDate).getTime(), close = new Date(NB.closingDate).getTime(), now = Date.now();
    if (isNaN(open)) { setLine('Opening night coming soon'); if (cdWrap) { cdWrap.hidden = true; } return; }
    if (now < open) {
      var s = Math.floor((open - now) / 1000);
      var parts = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.keys(parts).forEach(function (k) { text($('[data-cd="' + k + '"]'), k === 'd' ? String(parts[k]) : pad(parts[k])); });
      if (cdWrap) { cdWrap.hidden = false; }
      setLine('Opening Night: ' + fmtDate(new Date(open)));
    } else if (!isNaN(close) && now >= close) {
      if (cdWrap) { cdWrap.hidden = true; }
      setLine('See you next Navidad');
    } else {
      if (cdWrap) { cdWrap.hidden = true; }
      setLine('Now Open');
    }
  }
  if (cdWrap || cdLines.length) { tickCd(); setInterval(tickCd, 1000); }

  /* ---------- the tinsel curtain on the entrance ---------- */
  var cur = $('[data-curtain]');
  if (cur) {
    var W = cur.clientWidth || window.innerWidth, H = cur.clientHeight || 240;
    var n = clamp(Math.round(W / 18), 14, 44);
    for (var i = 0; i < n; i++) {
      var h = doc.createElement('div');
      var hasBall = Math.random() < 0.34;
      var len = Math.round(26 + Math.random() * Math.max(10, H - (hasBall ? 70 : 40)));
      h.className = 'hang cur-hang';
      h.setAttribute('data-sway', '');
      h.style.setProperty('--x', ((i + 0.5 + (Math.random() - 0.5) * 0.5) / n * 100).toFixed(2) + '%');
      h.style.setProperty('--len', len + 'px');
      h.style.setProperty('--d', (Math.random() * 4).toFixed(2) + 's');
      h.style.setProperty('--p', (2.8 + Math.random() * 2.8).toFixed(2) + 's');
      var st = doc.createElement('i');
      st.className = Math.random() < 0.38 ? 'strand r' : 'strand';
      h.appendChild(st);
      if (hasBall) { var b = doc.createElement('span'); b.className = 'ball'; h.appendChild(b); }
      cur.appendChild(h);
    }
  }

  /* ---------- the pendulum system ---------- */
  var sw = [];
  function addSway(el) {
    var len = parseFloat(el.style.getPropertyValue('--len')) || 100;
    var heavy = el.hasAttribute('data-heavy');
    sw.push({
      el: el, th: 0, om: 0, w: 0,
      k: 14 + 1200 / (len + 40), c: heavy ? 1.6 : 0.9,
      ph: Math.random() * 6.28, a: heavy ? 0.7 : 2.4,
      vis: true, noptr: heavy, sign: Math.random() < 0.5 ? -1 : 1
    });
  }
  $$('[data-sway]').forEach(addSway);

  if (!reduce && sw.length) {
    if ('IntersectionObserver' in window) {
      var vio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { for (var q = 0; q < sw.length; q++) { if (sw[q].el === e.target) { sw[q].vis = e.isIntersecting; } } });
      }, { rootMargin: '80px' });
      sw.forEach(function (s) { vio.observe(s.el); });
    }

    var segs = [], lastP = null;
    var pmove = function (x, y) {
      if (lastP) {
        var dx = x - lastP.x, dy = y - lastP.y;
        if (dx * dx + dy * dy > 4) { segs.push([lastP.x, lastP.y, x, y]); if (segs.length > 10) { segs.shift(); } }
      }
      lastP = { x: x, y: y };
    };
    doc.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') { pmove(e.clientX, e.clientY); } }, { passive: true });
    doc.addEventListener('touchstart', function (e) { var t = e.touches[0]; if (t) { lastP = { x: t.clientX, y: t.clientY }; } }, { passive: true });
    doc.addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) { pmove(t.clientX, t.clientY); } }, { passive: true });

    var lastY = window.pageYOffset;
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset, d = y - lastY; lastY = y;
      if (Math.abs(d) < 2) { return; }
      d = clamp(d, -60, 60);
      sw.forEach(function (s) { if (s.vis) { s.om = clamp(s.om + d * (s.noptr ? 0.12 : 0.35) * s.sign, -220, 220); } });
    }, { passive: true });

    var applySegs = function () {
      if (!segs.length) { return; }
      var list = segs; segs = [];
      var rects = sw.map(function (s) { return (s.noptr || !s.vis) ? null : s.el.getBoundingClientRect(); });
      list.forEach(function (g) {
        var dx = g[2] - g[0], dy = g[3] - g[1];
        var steps = Math.min(14, Math.ceil(Math.sqrt(dx * dx + dy * dy) / 10)) || 1;
        for (var a = 0; a < sw.length; a++) {
          var r = rects[a]; if (!r) { continue; }
          for (var j = 0; j <= steps; j++) {
            var px = g[0] + dx * j / steps, py = g[1] + dy * j / steps;
            if (px >= r.left - 8 && px <= r.right + 8 && py >= r.top && py <= r.bottom) {
              sw[a].om = clamp(sw[a].om + clamp(dx * 2.2, -140, 140), -240, 240);
              break;
            }
          }
        }
      });
    };

    var running = false, tPrev = 0;
    var frame = function (t) {
      if (doc.hidden) { running = false; return; }
      var dt = Math.min(0.033, (t - tPrev) / 1000 || 0.016); tPrev = t;
      var time = t / 1000;
      applySegs();
      for (var i2 = 0; i2 < sw.length; i2++) {
        var s = sw[i2];
        if (!s.vis) { continue; }
        var f = -s.k * s.th - s.c * s.om + s.k * s.a * (Math.sin(time * 0.7 + s.ph) + 0.5 * Math.sin(time * 1.7 + s.ph * 2.1));
        s.om += f * dt;
        s.th = clamp(s.th + s.om * dt, -38, 38);
        if (Math.abs(s.th - s.w) > 0.02) { s.el.style.transform = 'rotate(' + s.th.toFixed(2) + 'deg)'; s.w = s.th; }
      }
      requestAnimationFrame(frame);
    };
    var start = function () { if (!running && !doc.hidden) { running = true; tPrev = performance.now(); requestAnimationFrame(frame); } };
    doc.addEventListener('visibilitychange', start);
    start();
  }

  /* ---------- flags: tap to swing, sparkle and name ---------- */
  function sparkle(host) {
    if (reduce || !host.animate) { return; }
    for (var i3 = 0; i3 < 8; i3++) {
      var sp = doc.createElement('i');
      sp.className = 'spark';
      host.appendChild(sp);
      var ang = (i3 / 8) * 6.283 + Math.random() * 0.6, dist = 26 + Math.random() * 22;
      var anim = sp.animate([
        { transform: 'translate(0,0) scale(.5)', opacity: 1 },
        { transform: 'translate(' + (Math.cos(ang) * dist).toFixed(1) + 'px,' + (Math.sin(ang) * dist).toFixed(1) + 'px) scale(1.1)', opacity: 0 }
      ], { duration: 650, easing: 'cubic-bezier(.23,1,.32,1)' });
      (function (node) { anim.onfinish = function () { if (node.parentNode) { node.parentNode.removeChild(node); } }; })(sp);
    }
  }
  $$('[data-flagbtn]').forEach(function (b) {
    b.addEventListener('click', function () {
      text($('#flagname'), b.getAttribute('data-name') || '');
      var hang = b.closest ? b.closest('.hang') : null;
      sw.forEach(function (s) { if (s.el === hang) { s.om = clamp(s.om + (Math.random() < 0.5 ? -1 : 1) * 140, -240, 240); } });
      sparkle(b);
    });
  });

  /* ---------- failsafe: never leave anything hidden ---------- */
  setTimeout(function () { $$('.rv').forEach(function (el) { if (!el.classList.contains('in') && el.getBoundingClientRect().top < window.innerHeight * 1.5) { el.classList.add('in'); } }); }, 3500);
})();
