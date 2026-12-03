/* Noche Buena, photo booth concept. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var NY = 'America/New_York';
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { /* keep the rest of the page alive */ } }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------- reserve links ---------- */
  safe(function () {
    qa('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
    });
  });

  /* ---------- countdown ---------- */
  safe(function () {
    var cd = qa('[data-cd]'), st = qa('[data-cd-state]'), dt = qa('[data-open-date]'), bf = qa('[data-before]');
    if (!cd.length && !st.length) return;
    var o = new Date(NB.openingDate), c = new Date(NB.closingDate);
    var fmt;
    try {
      fmt = new Intl.DateTimeFormat('en-US', { timeZone: NY, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(o);
    } catch (e) { fmt = o.toDateString(); }
    dt.forEach(function (el) { el.textContent = fmt; });
    var timer = null;
    function put(k, v) { qa('[data-cd-n="' + k + '"]').forEach(function (el) { el.textContent = v; }); }
    function tick() {
      var now = Date.now(), diff = o.getTime() - now;
      if (diff > 0) {
        var s = Math.floor(diff / 1000);
        put('d', pad(Math.floor(s / 86400))); put('h', pad(Math.floor(s % 86400 / 3600)));
        put('m', pad(Math.floor(s % 3600 / 60))); put('s', pad(s % 60));
        cd.forEach(function (el) { el.hidden = false; });
        bf.forEach(function (el) { el.hidden = false; });
        st.forEach(function (el) { el.textContent = 'Opening Night'; });
      } else {
        cd.forEach(function (el) { el.hidden = true; });
        bf.forEach(function (el) { el.hidden = true; });
        st.forEach(function (el) { el.textContent = now < c.getTime() ? 'Now Open' : 'See you next Navidad'; });
      }
    }
    function start() { if (!timer) { tick(); timer = setInterval(tick, 1000); } }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    start();
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  });

  /* ---------- splash: curtains part, then in ---------- */
  safe(function () {
    var a = q('[data-enter]'), cur = q('[data-curtains]');
    if (!a || !cur) return;
    a.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      cur.classList.add('open');
      var href = a.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 520);
    });
  });

  /* ---------- nav ---------- */
  safe(function () {
    var nav = q('[data-nav]'), btn = q('[data-burger]'), panel = q('[data-panel]');
    if (!nav || !btn || !panel) return;
    function set(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      panel.hidden = !open;
    }
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
    qa('a', panel).forEach(function (l) { l.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) set(false); });
  });

  /* ---------- hours, location, bullets, inquire ---------- */
  safe(function () {
    qa('[data-hours]').forEach(function (ul) {
      if (!NB.hours || !NB.hours.length) return;
      ul.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li'), d = document.createElement('span'), t = document.createElement('span');
        d.className = 'd'; d.textContent = h.day; t.className = 't'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(t); ul.appendChild(li);
      });
    });
    qa('[data-closed]').forEach(function (el) { if (NB.closedLine) el.textContent = NB.closedLine; });
    qa('[data-venue]').forEach(function (el) { if (NB.venue) el.textContent = NB.venue; });
    qa('[data-address]').forEach(function (el) { if (NB.address) el.textContent = NB.address; });
    qa('[data-area]').forEach(function (el) { if (NB.area) el.textContent = NB.area; });
    var mq = NB.mapsQuery;
    qa('[data-map]').forEach(function (a) {
      if (!mq) { a.hidden = true; return; }
      a.hidden = false;
      a.href = a.getAttribute('data-map') === 'apple'
        ? 'https://maps.apple.com/?q=' + encodeURIComponent(mq)
        : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(mq);
    });
    qa('[data-nomap]').forEach(function (el) { el.hidden = !!mq; });
    qa('[data-ig]').forEach(function (a) {
      if (!NB.instagram) { a.hidden = true; return; }
      a.hidden = false; a.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
    });
    qa('[data-pkg]').forEach(function (ul) {
      if (!NB.packageIncludes || !NB.packageIncludes.length) return;
      ul.innerHTML = '';
      NB.packageIncludes.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    });
    qa('[data-inquire]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (NB.email) { window.location.href = 'mailto:' + NB.email; return; }
        var note = b.parentNode && b.parentNode.querySelector('[data-inq-note]');
        if (note) note.hidden = false;
      });
    });
  });

  /* ---------- scroll reveals ---------- */
  safe(function () {
    var items = qa('[data-rv]');
    if (!items.length) return;
    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    items.forEach(function (el) { io.observe(el); });
  });

  /* ---------- signature: the photo booth ---------- */
  safe(function () {
    var snapBtn = q('[data-snap]'), out = q('[data-out]'), flash = q('[data-flash]');
    var holder = q('[data-frames]'), status = q('[data-status]');
    if (!snapBtn || !out || !holder) return;
    var pips = qa('[data-pip]');
    var base = document.body.getAttribute('data-assets') || '';
    var FLAGS = (NB.flags && NB.flags.length) ? NB.flags : [];
    var SKIN = ['#F3CDA6', '#DDA070', '#B97A4E', '#8A5634', '#5E3822'];
    var HAIR = ['#1b0a08', '#3a1b10', '#6b3a1d', '#c8902f', '#111111'];
    var CLOTH = ['#C1121F', '#E3A93C', '#F7E8D0', '#7A0A16', '#2b0508'];
    var BG = ['#7A0A16', '#34060B', '#B27A22', '#5a0a14', '#8E0B1A', '#2d0509'];
    var PROPS = ['santa', 'antlers', 'stars', 'mustache', 'crown', 'santa', 'none'];
    var timers = [], busy = false;

    function rnd(n) { return Math.floor(Math.random() * n); }
    function pick(a) { return a[rnd(a.length)]; }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function starPts(cx, cy, r) {
      var p = [], i, a, rr;
      for (i = 0; i < 10; i++) {
        a = -Math.PI / 2 + i * Math.PI / 5; rr = i % 2 ? r * 0.45 : r;
        p.push((cx + Math.cos(a) * rr).toFixed(1) + ',' + (cy + Math.sin(a) * rr).toFixed(1));
      }
      return p.join(' ');
    }
    function prop(kind) {
      switch (kind) {
        case 'santa':
          return '<path d="M-13 37 Q-12 15 6 9 Q11 22 14 37z" fill="#C1121F"/><rect x="-14.5" y="33" width="29" height="7" rx="3.5" fill="#FFF4E0"/><circle cx="7" cy="9" r="4.2" fill="#FFF4E0"/>';
        case 'antlers':
          return '<g stroke="#6b3a1d" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M-8 33 L-12 21 M-12 21 L-17 19 M-12 21 L-12 14"/><path d="M8 33 L12 21 M12 21 L17 19 M12 21 L12 14"/></g>';
        case 'stars':
          return '<polygon points="' + starPts(-5.5, 45, 6.2) + '" fill="#F8D88A" stroke="#B27A22" stroke-width=".8"/><polygon points="' + starPts(5.5, 45, 6.2) + '" fill="#F8D88A" stroke="#B27A22" stroke-width=".8"/><path d="M-1 44 L1 44" stroke="#B27A22" stroke-width="1.2"/>';
        case 'mustache':
          return '<path d="M-8 53 Q-4 48.5 0 51.5 Q4 48.5 8 53 Q4 55.5 0 53.5 Q-4 55.5 -8 53z" fill="#2a1008"/>';
        case 'crown':
          return '<path d="M-9 34 L-10 21 L-4 27 L0 18 L4 27 L10 21 L9 34z" fill="#F4C95D" stroke="#B27A22" stroke-width="1"/>';
      }
      return '';
    }
    function person(cx, tilt, kind) {
      var s = pick(SKIN), h = pick(HAIR), c = pick(CLOTH), wink = rnd(4) === 0, grin = rnd(2) === 0;
      var g = '<g transform="translate(' + cx + ' 0) rotate(' + tilt + ' 0 62)">';
      g += '<ellipse cx="0" cy="82" rx="22" ry="17" fill="' + c + '"/>';
      g += '<rect x="-4.5" y="54" width="9" height="12" fill="' + s + '"/>';
      g += '<circle cx="0" cy="45" r="12.5" fill="' + s + '"/>';
      g += '<path d="M-12.8 43 Q-12 29.5 0 29.5 Q12 29.5 12.8 43 Q6 36.5 0 36.5 Q-6 36.5 -12.8 43z" fill="' + h + '"/>';
      if (kind !== 'stars') {
        g += '<circle cx="-4.6" cy="45" r="1.6" fill="#1c0307"/>';
        g += wink ? '<path d="M2.6 45 L6.6 45" stroke="#1c0307" stroke-width="1.5" stroke-linecap="round"/>' : '<circle cx="4.6" cy="45" r="1.6" fill="#1c0307"/>';
      }
      g += grin ? '<path d="M-5 50 Q0 58 5 50z" fill="#5b0e12"/>' : '<path d="M-4.6 51 Q0 55 4.6 51" fill="none" stroke="#1c0307" stroke-width="1.4" stroke-linecap="round"/>';
      g += '<circle cx="-8" cy="50" r="2.4" fill="#E0505A" opacity=".35"/><circle cx="8" cy="50" r="2.4" fill="#E0505A" opacity=".35"/>';
      g += prop(kind) + '</g>';
      return g;
    }
    function sparkle(x, y, r, fill) { return '<polygon points="' + starPts(x, y, r) + '" fill="' + fill + '" opacity=".8"/>'; }
    function frameSvg(i) {
      var bg = pick(BG), svg = '<svg viewBox="0 0 100 76" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">';
      svg += '<rect width="100" height="76" fill="' + bg + '"/>';
      svg += '<rect y="50" width="100" height="26" fill="#000" opacity=".18"/>';
      svg += sparkle(10 + rnd(10), 40 + rnd(14), 3 + rnd(2), '#FBE3A0') + sparkle(80 + rnd(14), 14 + rnd(12), 2.6, '#FFF4E0') + sparkle(48 + rnd(10), 10 + rnd(8), 2, '#FBE3A0');
      if (i === 3) {
        svg += '<rect width="100" height="76" fill="#1c0307"/><rect x="4" y="4" width="92" height="68" fill="none" stroke="#E3A93C" stroke-width="1.2"/>';
        svg += '<polygon points="' + starPts(50, 15, 7) + '" fill="#F8D88A"/>';
        svg += '<text x="50" y="40" text-anchor="middle" font-family="Abril Fatface,Georgia,serif" font-size="17" fill="#F8D88A">Noche</text>';
        svg += '<text x="50" y="57" text-anchor="middle" font-family="Abril Fatface,Georgia,serif" font-size="17" fill="#F8D88A">Buena</text>';
        svg += '<text x="50" y="68" text-anchor="middle" font-family="Space Mono,monospace" font-size="4.6" letter-spacing="1" fill="#F7E8D0">THU - SUN - NYC</text>';
        return svg + '</svg>';
      }
      var left = pick(PROPS), right = pick(PROPS);
      svg += person(31 + rnd(5), -4 + rnd(8), left) + person(68 - rnd(5), -4 + rnd(8), right);
      if (FLAGS.length) {
        var f = pick(FLAGS), left2 = rnd(2) === 0, x = left2 ? 3 : 71, tr = left2 ? -6 : 6;
        svg += '<g transform="rotate(' + tr + ' ' + (x + 13) + ' 11)"><rect x="' + (x - 1.5) + '" y="1.5" width="29" height="19" fill="#FFF4E0"/>';
        svg += '<image href="' + base + 'flags/' + f.code + '.' + f.ext + '" x="' + x + '" y="3" width="26" height="16" preserveAspectRatio="xMidYMid slice"/></g>';
      }
      return svg + '</svg>';
    }
    function build() {
      var html = '', i;
      for (i = 0; i < 4; i++) html += '<div class="fr" data-fr>' + frameSvg(i) + '</div>';
      holder.innerHTML = html;
    }
    function popFlash() {
      if (reduce || !flash) return;
      flash.classList.remove('pop'); void flash.offsetWidth; flash.classList.add('pop');
    }
    function retract(instant) {
      clearTimers();
      out.classList.remove('drop');
      if (instant || reduce) { out.classList.remove('show'); return; }
      later(function () { out.classList.remove('show'); }, 820);
    }
    function snap() {
      if (busy) return;
      busy = true;
      if (out.classList.contains('show')) retract(true);
      build();
      pips.forEach(function (p) { p.classList.remove('lit'); });
      var frames = qa('[data-fr]', holder), gap = reduce ? 0 : 560, i;
      for (i = 0; i < 4; i++) (function (n) {
        later(function () {
          popFlash();
          if (frames[n]) frames[n].classList.add('on');
          if (pips[n]) pips[n].classList.add('lit');
        }, n * gap + (reduce ? 0 : 150));
      })(i);
      later(function () {
        out.classList.add('show'); void out.offsetWidth; out.classList.add('drop');
        if (status) status.textContent = 'Your photo strip is ready.';
        later(function () { busy = false; pips.forEach(function (p) { p.classList.remove('lit'); }); }, reduce ? 0 : 900);
      }, 4 * gap + (reduce ? 0 : 420));
    }
    snapBtn.addEventListener('click', snap);
    var x = q('[data-out-x]'), again = q('[data-again]');
    if (x) x.addEventListener('click', function () { retract(false); if (status) status.textContent = 'Strip put away.'; });
    if (again) again.addEventListener('click', function () { busy = false; snap(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && out.classList.contains('show')) retract(false); });
    document.addEventListener('visibilitychange', function () { if (document.hidden && busy) { clearTimers(); busy = false; flash && flash.classList.remove('pop'); } });
  });

  window.__nbReady = true;
})();
