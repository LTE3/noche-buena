(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  root.classList.add('ready');

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function mk(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- links driven by config ---------- */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else if (a.hasAttribute('data-soon')) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var card = a.closest('[data-card]');
        var note = card ? $('[data-soon-note]', card) : null;
        if (note) note.hidden = false;
      });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
  });
  var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : '';
  $$('[data-maps]').forEach(function (a) {
    if (!q) { a.hidden = true; return; }
    a.hidden = false;
    a.setAttribute('href', a.getAttribute('data-maps') === 'apple' ? 'https://maps.apple.com/?q=' + q : 'https://www.google.com/maps/search/?api=1&query=' + q);
  });
  $$('[data-ig]').forEach(function (a) {
    if (NB.instagram) { a.hidden = false; a.setAttribute('href', 'https://instagram.com/' + NB.instagram); }
  });
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var pk = $('[data-package]');
  if (pk && NB.packageIncludes && NB.packageIncludes.length) {
    pk.innerHTML = '';
    NB.packageIncludes.forEach(function (t) { pk.appendChild(mk('li', '', t)); });
  }

  /* ---------- hours (drawers) ---------- */
  var hh = $('[data-hours]');
  if (hh && NB.hours && NB.hours.length) {
    hh.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = mk('li', 'drawer');
      var holder = mk('span', 'holder');
      holder.appendChild(mk('b', '', h.day));
      holder.appendChild(mk('i', '', h.time));
      li.appendChild(holder);
      li.appendChild(mk('span', 'pull'));
      hh.appendChild(li);
    });
  }
  if (hh) {
    hh.addEventListener('click', function (e) {
      var d = e.target.closest ? e.target.closest('.drawer') : null;
      if (d) d.classList.toggle('open');
    });
  }
  var cl = $('[data-closed]'); if (cl && NB.closedLine) cl.textContent = NB.closedLine;

  /* ---------- countdown ---------- */
  var open = Date.parse(NB.openingDate), close = Date.parse(NB.closingDate);
  var line = $('[data-state-line]');
  var cds = {};
  $$('[data-cd]').forEach(function (e) { cds[e.getAttribute('data-cd')] = e; });
  var dateStr = '';
  try {
    dateStr = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(new Date(open));
  } catch (err) { dateStr = ''; }
  function tick() {
    var now = Date.now();
    var state = now < open ? 'before' : (now < close ? 'open' : 'closed');
    root.setAttribute('data-state', state);
    if (line) {
      line.textContent = state === 'before' ? 'Opening night' + (dateStr ? ': ' + dateStr : '') : (state === 'open' ? 'Now Open' : 'See you next Navidad');
    }
    if (state === 'before') {
      var t = Math.max(0, Math.floor((open - now) / 1000));
      var vals = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
      for (var k in vals) { if (cds[k]) cds[k].textContent = pad(vals[k]); }
    }
  }
  if ($('[data-state-line]') || $('[data-cd]')) {
    tick();
    var timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { clearInterval(timer); } else { tick(); timer = setInterval(tick, 1000); }
    });
  }

  /* ---------- menu ---------- */
  var mbtn = $('[data-menu-btn]'), menu = $('[data-menu]');
  function setMenu(o) {
    document.body.classList.toggle('menu-open', o);
    if (mbtn) { mbtn.setAttribute('aria-expanded', o ? 'true' : 'false'); mbtn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); }
  }
  if (mbtn && menu) {
    mbtn.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- scroll reveals ---------- */
  var rv = $$('[data-rv]');
  if (rv.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      rv.forEach(function (e) { io.observe(e); });
    } else {
      rv.forEach(function (e) { e.classList.add('in'); });
    }
  }

  /* ---------- SIGNATURE: tip the scoop, spice pours out ---------- */
  var layer = $('[data-pour]');
  function grains(x, y, kind, count, spread) {
    if (reduce || !layer || !layer.appendChild) return;
    for (var i = 0; i < count; i++) {
      var g = mk('span', 'grain g' + kind);
      g.style.left = x + 'px';
      g.style.top = y + 'px';
      layer.appendChild(g);
      if (!g.animate) { layer.removeChild(g); continue; }
      var dx = (Math.random() - 0.7) * spread;
      var dy = 90 + Math.random() * 190;
      var rot = (Math.random() - 0.5) * 540;
      var a = g.animate([
        { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
        { transform: 'translate(' + (dx * 0.5) + 'px,' + (dy * 0.35) + 'px) rotate(' + (rot * 0.4) + 'deg)', opacity: 1, offset: 0.4 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + rot + 'deg)', opacity: 0 }
      ], { duration: 800 + Math.random() * 700, delay: Math.random() * 260, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards' });
      (function (el) {
        a.onfinish = function () { if (el.parentNode) el.parentNode.removeChild(el); };
        a.oncancel = a.onfinish;
      })(g);
    }
  }

  var cells = $$('.cell');
  var timers = new Map();
  function tip(c) {
    c.classList.add('tip');
    var st = $('.stage', c) || c;
    var r = st.getBoundingClientRect();
    var kind = parseInt(c.getAttribute('data-kind'), 10) || 0;
    grains(r.left + r.width * 0.14, r.top + r.height * 0.62, kind, 16, 90);
    if (timers.has(c)) clearTimeout(timers.get(c));
    timers.set(c, setTimeout(function () { c.classList.remove('tip'); timers.delete(c); }, 1500));
  }
  cells.forEach(function (c) {
    c.addEventListener('click', function () { tip(c); });
  });
  var pa = $('[data-pourall]');
  if (pa && cells.length) {
    pa.addEventListener('click', function () {
      cells.forEach(function (c, i) {
        setTimeout(function () { tip(c); }, reduce ? 0 : i * 90);
      });
    });
  }

  /* ---------- splash: tip the big scoop, then walk in ---------- */
  var door = $('[data-enter]');
  if (door) {
    door.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      var href = door.getAttribute('href');
      door.classList.add('tipping');
      var r = door.getBoundingClientRect();
      var ox = r.left + r.width * 0.12, oy = r.top + r.height * 0.5;
      for (var k = 0; k < 3; k++) {
        (function (kind) { setTimeout(function () { grains(ox, oy, kind, 22, 140); }, kind * 140); })(k);
      }
      setTimeout(function () { window.location.href = href; }, 1000);
    });
  }
})();
