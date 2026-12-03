/* Noche Buena x018: napkin sketches. Shared by the entrance and home pages. */
(function () {
  'use strict';
  if (window.__nbFS) { clearTimeout(window.__nbFS); }
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---- facts from config ---- */
  $$('[data-nb]').forEach(function (el) {
    var k = el.getAttribute('data-nb');
    if (NB[k]) { el.textContent = NB[k]; }
  });

  /* ---- countdown ---- */
  var openT = Date.parse(NB.openingDate);
  var closeT = Date.parse(NB.closingDate);
  var cdWrap = $('[data-cd-wrap]');
  var cdMsgs = $$('[data-cd-msg]');
  var cdDate = $('[data-cd-date]');
  var cdEls = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function openLabel() {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(new Date(openT));
    } catch (e) { return ''; }
  }
  function setMsg(t) { cdMsgs.forEach(function (m) { m.textContent = t; m.hidden = !t; }); }
  function put(k, v) { if (cdEls[k]) { cdEls[k].textContent = v; } }
  function tick() {
    if (isNaN(openT)) { return; }
    var now = Date.now();
    if (now < openT) {
      var s = Math.floor((openT - now) / 1000);
      put('d', pad(Math.floor(s / 86400)));
      put('h', pad(Math.floor((s % 86400) / 3600)));
      put('m', pad(Math.floor((s % 3600) / 60)));
      put('s', pad(s % 60));
      if (cdWrap) { cdWrap.hidden = false; }
      setMsg('');
      if (cdDate) { cdDate.textContent = 'Opening night: ' + openLabel() + ' (New York time)'; }
    } else {
      if (cdWrap) { cdWrap.hidden = true; }
      setMsg(!isNaN(closeT) && now >= closeT ? 'See you next Navidad' : 'Now Open');
      if (cdDate) { cdDate.textContent = ''; }
    }
  }
  tick();
  setInterval(function () { if (!document.hidden) { tick(); } }, 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { tick(); } });

  /* ---- hours, maps, instagram ---- */
  var hl = $('[data-hours]');
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var i = document.createElement('i');
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(i); li.appendChild(t);
      hl.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) { closed.textContent = NB.closedLine; }

  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var a1 = $('[data-map="apple"]', maps);
    var a2 = $('[data-map="google"]', maps);
    if (a1) { a1.href = 'https://maps.apple.com/?q=' + q; }
    if (a2) { a2.href = 'https://www.google.com/maps/search/?api=1&query=' + q; }
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    var igl = $('[data-ig-link]');
    if (igl) { igl.href = 'https://instagram.com/' + NB.instagram; }
    ig.hidden = false;
  }

  /* ---- reserve buttons ---- */
  $$('[data-reserve]').forEach(function (a) {
    var k = a.getAttribute('data-reserve');
    if (k === 'large') {
      if (NB.email) { a.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event at Noche Buena'); }
      return;
    }
    if (NB.reserveUrl) {
      a.href = NB.reserveUrl;
      a.removeAttribute('target');
      return;
    }
    if (k === 'table' || k === 'package') {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var card = a.closest('[data-card]');
        var note = card ? $('[data-soon]', card) : null;
        if (note) { note.hidden = false; }
      });
    }
  });

  /* ---- hamburger ---- */
  var tg = $('[data-nav-toggle]');
  var pn = $('[data-nav-panel]');
  function setNav(open) {
    if (!tg || !pn) { return; }
    pn.hidden = !open;
    tg.setAttribute('aria-expanded', open ? 'true' : 'false');
    tg.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (tg && pn) {
    tg.addEventListener('click', function () { setNav(pn.hidden); });
    $$('a', pn).forEach(function (l) { l.addEventListener('click', function () { setNav(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setNav(false); } });
    document.addEventListener('click', function (e) {
      if (!pn.hidden && !pn.contains(e.target) && !tg.contains(e.target)) { setNav(false); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 760) { setNav(false); } });
  }

  /* ---- reveal: napkins slide in and their pen strokes draw themselves ---- */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window && rvs.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) { return; }
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.1 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
    document.documentElement.className += ' rv-off';
  }

  /* ---- flags: tap to circle with red pen ---- */
  $$('[data-flags] .flag').forEach(function (b) {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () {
      var on = !b.classList.contains('on');
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  });

  /* ---- doodle pad ---- */
  var padEl = $('[data-pad]');
  if (padEl && padEl.getContext) {
    var ctx = padEl.getContext('2d');
    var colors = { red: '#C8102E', gold: '#B8860B' };
    var drawing = false;
    var lx = 0;
    var ly = 0;
    if (ctx) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 5;
      ctx.strokeStyle = colors.red;
      var pos = function (e) {
        var r = padEl.getBoundingClientRect();
        return { x: (e.clientX - r.left) * padEl.width / (r.width || 1), y: (e.clientY - r.top) * padEl.height / (r.height || 1) };
      };
      padEl.addEventListener('pointerdown', function (e) {
        drawing = true;
        var p = pos(e);
        lx = p.x; ly = p.y;
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 0.01, ly); ctx.stroke();
        try { padEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        e.preventDefault();
      });
      padEl.addEventListener('pointermove', function (e) {
        if (!drawing) { return; }
        var p = pos(e);
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(p.x, p.y); ctx.stroke();
        lx = p.x; ly = p.y;
      });
      var stop = function () { drawing = false; };
      padEl.addEventListener('pointerup', stop);
      padEl.addEventListener('pointercancel', stop);
      padEl.addEventListener('pointerleave', stop);
      $$('[data-pen]').forEach(function (b) {
        b.addEventListener('click', function () {
          var c = colors[b.getAttribute('data-pen')];
          if (c) { ctx.strokeStyle = c; }
          $$('[data-pen]').forEach(function (o) { o.classList.toggle('on', o === b); });
        });
      });
      var clr = $('[data-pen-clear]');
      if (clr) { clr.addEventListener('click', function () { ctx.clearRect(0, 0, padEl.width, padEl.height); }); }
    }
  }

  /* ---- entrance: fold the napkin away, then walk in ---- */
  var enter = $('[data-enter]');
  var splash = $('[data-splash]');
  if (enter && splash && !reduce) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) { return; }
      e.preventDefault();
      splash.classList.add('fold');
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 440);
    });
  }
  window.addEventListener('pageshow', function () { if (splash) { splash.classList.remove('fold'); } });
})();
