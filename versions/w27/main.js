/* Noche Buena w27: stitches that sew themselves. Vanilla JS, no deps. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document, root = doc.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var NS = 'http://www.w3.org/2000/svg';

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function pad(n, w) { n = String(n); while (n.length < w) { n = '0' + n; } return n; }

  /* ---------- countdown + status ---------- */
  function initCountdown() {
    var cd = $('[data-cd]');
    var statusEls = $$('[data-status]');
    if (!NB.openingDate) { return; }
    var open = new Date(NB.openingDate).getTime();
    var close = NB.closingDate ? new Date(NB.closingDate).getTime() : Infinity;
    var fmt = null;
    try {
      fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    } catch (e) { fmt = null; }
    var eD = $('[data-d]'), eH = $('[data-h]'), eM = $('[data-m]'), eS = $('[data-s]');

    function setStatus(html) {
      statusEls.forEach(function (el) { el.innerHTML = html; });
    }
    function tick() {
      var now = Date.now();
      if (now < open) {
        var left = Math.floor((open - now) / 1000);
        var d = Math.floor(left / 86400), h = Math.floor(left % 86400 / 3600), m = Math.floor(left % 3600 / 60), s = left % 60;
        if (cd) { cd.hidden = false; }
        if (eD) { eD.textContent = pad(d, 2); }
        if (eH) { eH.textContent = pad(h, 2); }
        if (eM) { eM.textContent = pad(m, 2); }
        if (eS) { eS.textContent = pad(s, 2); }
        setStatus('Opening night: <strong>' + (fmt ? fmt.format(new Date(open)) : 'soon') + '</strong>');
      } else if (now < close) {
        if (cd) { cd.hidden = true; }
        setStatus('<strong>Now Open</strong>');
      } else {
        if (cd) { cd.hidden = true; }
        setStatus('<strong>See you next Navidad</strong>');
      }
    }
    tick();
    var timer = setInterval(function () { if (!doc.hidden) { tick(); } }, 1000);
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) { tick(); } });
    return timer;
  }

  /* ---------- stitch engine ---------- */
  var items = [];
  var uid = 0;

  function prep(svg) {
    var vb = (svg.getAttribute('viewBox') || '0 0 300 300');
    var defs = $('defs', svg);
    if (!defs) {
      defs = doc.createElementNS(NS, 'defs');
      svg.insertBefore(defs, svg.firstChild);
    }
    var item = {
      svg: svg, paths: [], lead: null, pops: $$('.pop', svg), needle: $('.needle', svg),
      time: svg.getAttribute('data-sew') === 'time', p: -1, vb: vb
    };
    $$('path.st', svg).forEach(function (p) {
      var len = 0;
      try { len = p.getTotalLength(); } catch (e) { len = 0; }
      if (!len) { return; }
      var id = 'smk' + (++uid);
      var m = doc.createElementNS(NS, 'mask');
      m.setAttribute('id', id);
      m.setAttribute('maskUnits', 'userSpaceOnUse');
      m.setAttribute('x', '-1000'); m.setAttribute('y', '-1000');
      m.setAttribute('width', '3000'); m.setAttribute('height', '3000');
      var c = doc.createElementNS(NS, 'path');
      c.setAttribute('d', p.getAttribute('d'));
      c.setAttribute('fill', 'none');
      c.setAttribute('stroke', '#fff');
      c.setAttribute('stroke-width', '14');
      c.setAttribute('stroke-linecap', 'round');
      c.setAttribute('stroke-dasharray', len + ' ' + (len + 10));
      c.setAttribute('stroke-dashoffset', String(len));
      m.appendChild(c);
      defs.appendChild(m);
      p.setAttribute('mask', 'url(#' + id + ')');
      var rec = { p: p, c: c, len: len };
      item.paths.push(rec);
      if (p.classList.contains('lead')) { item.lead = rec; }
    });
    if (!item.lead && item.paths.length) { item.lead = item.paths[0]; }
    items.push(item);
    setP(item, 0);
    return item;
  }

  function setP(item, p) {
    p = clamp(p, 0, 1);
    if (Math.abs(p - item.p) < 0.002 && p !== 0 && p !== 1) { return; }
    item.p = p;
    item.paths.forEach(function (r) {
      r.c.setAttribute('stroke-dashoffset', String(r.len * (1 - p)));
    });
    item.pops.forEach(function (g) {
      var at = parseFloat(g.getAttribute('data-at'));
      if (isNaN(at)) { at = 0.5; }
      var k = clamp((p - at) / 0.18, 0, 1);
      g.style.opacity = String(k);
      g.style.transform = 'scale(' + (0.85 + 0.15 * k).toFixed(3) + ')';
    });
    if (item.needle && item.lead) {
      var L = item.lead.len, path = item.lead.p;
      var d = L * p;
      var a, b;
      try { a = path.getPointAtLength(Math.max(0, d - 3)); b = path.getPointAtLength(d); } catch (e) { return; }
      var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      var sc = parseFloat(item.needle.getAttribute('data-ns')) || 1.2;
      item.needle.setAttribute('transform', 'translate(' + b.x.toFixed(2) + ' ' + b.y.toFixed(2) + ') rotate(' + ang.toFixed(1) + ') scale(' + sc + ')');
      item.needle.style.opacity = (p <= 0.004 || p >= 0.996) ? '0' : '1';
    }
  }

  function revealAll(item) {
    item.paths.forEach(function (r) { r.p.removeAttribute('mask'); });
    item.pops.forEach(function (g) { g.style.opacity = '1'; g.style.transform = 'none'; });
    if (item.needle) { item.needle.style.opacity = '0'; }
  }

  function scrollProgress(el) {
    var r = el.getBoundingClientRect(), vh = window.innerHeight || 800;
    return clamp((vh * 0.9 - r.top) / (r.height * 0.7 + vh * 0.22), 0, 1);
  }

  function initSew() {
    var svgs = $$('svg.sew');
    var made = [];
    svgs.forEach(function (svg) {
      try { made.push(prep(svg)); } catch (e) { /* leave drawn */ }
    });
    if (reduce) { made.forEach(revealAll); return; }

    // timed hero hoop
    made.forEach(function (it) {
      if (!it.time) { return; }
      var start = null, dur = 1400;
      function step(ts) {
        if (start === null) { start = ts; }
        var t = clamp((ts - start) / dur, 0, 1);
        var e = 1 - Math.pow(1 - t, 3);
        setP(it, e);
        if (t < 1) { requestAnimationFrame(step); } else { setP(it, 1); }
      }
      setTimeout(function () { requestAnimationFrame(step); }, 150);
    });

    var scrolled = made.filter(function (it) { return !it.time; });
    var queued = false;
    function update() {
      queued = false;
      var vh = window.innerHeight || 800;
      scrolled.forEach(function (it) {
        var r = it.svg.getBoundingClientRect();
        if (r.bottom < -80 || r.top > vh + 80) {
          if (r.bottom < -80 && it.p < 1) { setP(it, 1); }
          return;
        }
        setP(it, scrollProgress(it.svg));
      });
      updateThread();
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();
  }

  /* ---------- scroll thread (page-long needle) ---------- */
  var thLine = null, thNeedle = null;
  function updateThread() {
    if (!thLine || !thNeedle) { return; }
    var max = Math.max(1, root.scrollHeight - window.innerHeight);
    var f = clamp((window.pageYOffset || root.scrollTop || 0) / max, 0, 1);
    var H = Math.max(60, (window.innerHeight || 800) - 56);
    var tip = 44 + f * (H - 44);
    thLine.style.transform = 'scaleY(' + (tip / H).toFixed(4) + ')';
    thNeedle.style.transform = 'translateY(' + (tip - 44).toFixed(1) + 'px)';
  }
  function initThread() {
    thLine = $('.sth-line'); thNeedle = $('.sth-needle');
    if (!reduce) { updateThread(); }
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var els = $$('.rv');
    if (!els.length) { return; }
    if (!('IntersectionObserver' in window) || reduce) {
      els.forEach(function (e) { e.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    els.forEach(function (e) { io.observe(e); });
    setTimeout(function () { root.classList.add('rv-all'); }, 3500);
  }

  /* ---------- tap to lift ---------- */
  function initLift() {
    var cap = $('#flagname');
    $$('[data-lift]').forEach(function (el) {
      el.addEventListener('click', function () {
        el.classList.remove('lifted');
        void el.offsetWidth;
        el.classList.add('lifted');
        var n = el.getAttribute('data-name');
        if (n && cap) { cap.textContent = n; }
      });
      el.addEventListener('animationend', function (e) {
        if (e.target === el) { el.classList.remove('lifted'); }
      });
    });
  }

  /* ---------- nav ---------- */
  function initNav() {
    var btn = $('.burger'), panel = $('#panel');
    if (!btn || !panel) { return; }
    function set(open) {
      panel.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function () { set(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });
    doc.addEventListener('click', function (e) {
      if (panel.classList.contains('open') && !panel.contains(e.target) && !btn.contains(e.target)) { set(false); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) { set(false); } });
  }

  /* ---------- reserve buttons, inquiries ---------- */
  function showSoon(id) {
    var el = id ? doc.getElementById(id) : null;
    if (el) { el.hidden = false; }
  }
  function initButtons() {
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) {
        a.setAttribute('href', NB.reserveUrl);
        a.removeAttribute('target');
      } else if (a.getAttribute('data-soon')) {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a.getAttribute('data-soon')); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event inquiry'));
      } else {
        a.addEventListener('click', function (e) {
          var id = a.getAttribute('data-soon');
          if (id) { e.preventDefault(); showSoon(id); }
        });
      }
    });
  }

  /* ---------- hours, location, footer ---------- */
  function initFacts() {
    var list = $('#hours-list');
    if (list && NB.hours && NB.hours.length) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = doc.createElement('li');
        if (h.day === today) { li.className = 'today'; }
        var d = doc.createElement('span'); d.className = 'day'; d.textContent = h.day;
        var dots = doc.createElement('span'); dots.className = 'dots';
        var t = doc.createElement('span'); t.className = 'time'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(dots); li.appendChild(t);
        list.appendChild(li);
      });
    }
    var closed = $('#closed');
    if (closed && NB.closedLine) { closed.textContent = NB.closedLine; }
    var v = $('#loc-venue'), ar = $('#loc-area'), ad = $('#loc-address');
    if (v && NB.venue) { v.textContent = NB.venue; }
    if (ar && NB.area) { ar.textContent = NB.area; }
    if (ad && NB.address) { ad.textContent = NB.address; }
    var ma = $('#map-apple'), mg = $('#map-google');
    if (NB.mapsQuery && ma && mg) {
      var q = encodeURIComponent(NB.mapsQuery);
      ma.href = 'https://maps.apple.com/?q=' + q;
      mg.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      ma.hidden = false; mg.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
      ig.target = '_blank';
      ig.textContent = 'Instagram @' + NB.instagram;
      ig.hidden = false;
    }
  }

  function safe(fn) { try { fn(); } catch (e) { /* never block the page */ } }

  safe(initCountdown);
  safe(initFacts);
  safe(initButtons);
  safe(initNav);
  safe(initLift);
  safe(initReveal);
  safe(initThread);
  safe(initSew);
})();
