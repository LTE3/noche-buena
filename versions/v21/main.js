/* Noche Buena v21: Flores de Papel. Paper flowers that bloom petal by petal; tap one and petals drift. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var q = function (s, r) { return (r || document).querySelector(s); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- palettes: [outer, middle, inner] ---------- */
  var PAL = [
    ['#FF3D8B', '#FF72A8', '#FFB8D0'], /* 0 hot pink */
    ['#D81B8C', '#F04BA6', '#FF9BCB'], /* 1 magenta */
    ['#E5233B', '#FF5160', '#FFA08F'], /* 2 red */
    ['#FF8A2B', '#FFA95A', '#FFD2A0'], /* 3 orange */
    ['#FFF0DC', '#FFD6BE', '#FFB0C6'], /* 4 cream */
    ['#A8105F', '#D8307F', '#FF78AE'], /* 5 deep magenta */
    ['#FF5A7A', '#FF8FA4', '#FFD0D8'], /* 6 coral rose */
    ['#C4163F', '#EE3E63', '#FF9AAE']  /* 7 crimson */
  ];
  var FLAG_PAL = [0, 3, 2, 1, 4, 7, 5, 6, 3];

  /* ---------- the paper flower ---------- */
  function rng(seed) {
    var s = (seed * 9301 + 49297) % 233280;
    return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  }
  var P_BODY = 'M0,-4 C-30,-18 -40,-58 -26,-80 C-20,-92 -8,-91 -4,-84 Q0,-92 4,-84 C8,-91 20,-92 26,-80 C40,-58 30,-18 0,-4 Z';
  var P_HL = 'M-2,-12 C-18,-26 -22,-56 -14,-76 C-8,-62 -4,-34 -2,-12 Z';
  var P_CR = 'M0,-8 Q-8,-44 -16,-72 M0,-8 Q1,-44 0,-78 M0,-8 Q9,-44 17,-72';

  function flowerSVG(pal, n, seed, ring) {
    var r = rng(seed || 1), idx = 0;
    var sc = ring ? [1, 0.82, 0.64] : [1, 0.76, 0.52];
    var cnt = [n, n, Math.max(5, n - 2)];
    var s = '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false"><g transform="translate(100 100)">';
    for (var L = 0; L < 3; L++) {
      var off = L === 1 ? 180 / cnt[L] : (L === 2 ? 90 / cnt[L] : 0);
      for (var i = 0; i < cnt[L]; i++) {
        var a = (360 / cnt[L]) * i + off + (r() - 0.5) * 6;
        var k = sc[L] * (0.95 + r() * 0.1);
        var d = Math.round(idx * 26); idx++;
        s += '<g transform="rotate(' + a.toFixed(1) + ') scale(' + k.toFixed(3) + ')"><g class="pt" style="--d:' + d + 'ms">' +
          '<path d="' + P_BODY + '" fill="' + pal[L] + '" stroke="rgba(43,7,22,.35)" stroke-width="1.2"/>' +
          '<path d="' + P_HL + '" fill="#fff" opacity=".17"/>' +
          '<path d="' + P_CR + '" fill="none" stroke="rgba(43,7,22,.2)" stroke-width="1.1" stroke-linecap="round"/>' +
          '</g></g>';
      }
    }
    if (ring) {
      s += '<circle r="50" fill="#FFF0DC"/><circle r="46" fill="none" stroke="' + pal[0] + '" stroke-width="2.4" stroke-dasharray="1.5 5" stroke-linecap="round"/>';
    } else {
      s += '<circle r="14" fill="#FFD2A0"/>';
      for (var j = 0; j < 8; j++) {
        var an = j * Math.PI / 4;
        s += '<circle cx="' + (Math.cos(an) * 8).toFixed(1) + '" cy="' + (Math.sin(an) * 8).toFixed(1) + '" r="3.2" fill="' + pal[0] + '"/>';
      }
      s += '<circle r="4" fill="#FF8A2B"/>';
    }
    return s + '</g></svg>';
  }

  var mounted = 0;
  function mount(el) {
    if (el.getAttribute('data-m')) return;
    el.setAttribute('data-m', '1');
    mounted++;
    var pi = (parseInt(el.getAttribute('data-pal'), 10) || 0) % PAL.length;
    var n = parseInt(el.getAttribute('data-petals'), 10) || 9;
    var ring = !!q('.core', el);
    el.insertAdjacentHTML('afterbegin', flowerSVG(PAL[pi], n, mounted * 7 + pi, ring));
    el.style.setProperty('--sd', (-Math.random() * 7).toFixed(2) + 's');
  }

  /* ---------- build dynamic content ---------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  var wall = q('[data-flags]');
  if (wall && NB.flags) {
    var base = wall.getAttribute('data-base') || '';
    NB.flags.forEach(function (f, i) {
      var li = el('li', 'flag-cell');
      var b = el('div', 'bloom');
      b.setAttribute('data-pal', FLAG_PAL[i % FLAG_PAL.length]);
      b.setAttribute('data-petals', '9');
      b.style.setProperty('--o', (350 + i * 70) + 'ms');
      var core = el('div', 'core');
      var img = document.createElement('img');
      img.src = base + '/' + f.code + '.' + f.ext;
      img.alt = f.name;
      img.width = 60; img.height = 40;
      core.appendChild(img);
      b.appendChild(core);
      li.appendChild(b);
      li.appendChild(el('span', 'fl-name', f.name));
      wall.appendChild(li);
    });
  }

  var hrs = q('[data-hours]');
  if (hrs && NB.hours) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'America/New_York' }).format(new Date()); } catch (e1) {}
    var hp = [0, 3, 1, 2];
    NB.hours.forEach(function (h, i) {
      var li = el('li', 'rv' + (h.day === today ? ' today' : ''));
      li.style.setProperty('--rd', (i * 80) + 'ms');
      var m = el('span', 'mini bloom'); m.setAttribute('data-pal', hp[i % 4]); m.setAttribute('data-petals', '6'); m.setAttribute('aria-hidden', 'true');
      li.appendChild(m);
      li.appendChild(el('span', 'day', h.day));
      li.appendChild(el('span', 'time', h.time));
      if (h.day === today) li.appendChild(el('span', 'tonight', 'Tonight'));
      hrs.appendChild(li);
    });
  }
  var closed = q('[data-closed]');
  if (closed) closed.textContent = NB.closedLine || '';

  var sub = q('[data-subline]');
  if (sub && NB.subline) sub.textContent = NB.subline;

  var venue = q('[data-venue]'), area = q('[data-area]'), addr = q('[data-address]');
  if (venue) venue.textContent = NB.venue || NB.area || 'New York City';
  if (area) area.textContent = NB.area || '';
  if (addr) addr.textContent = NB.address || 'Address coming soon';
  var maps = q('[data-maps]');
  if (maps && NB.mapsQuery) {
    var enc = encodeURIComponent(NB.mapsQuery);
    var ap = q('[data-apple]'), go = q('[data-google]');
    if (ap) ap.href = 'https://maps.apple.com/?q=' + enc;
    if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + enc;
    maps.hidden = false;
  }
  var ig = q('[data-ig]');
  if (ig && NB.instagram) {
    var ia = el('a', '', '@' + NB.instagram);
    ia.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
    ia.target = '_blank'; ia.rel = 'noopener';
    ig.appendChild(ia); ig.hidden = false;
  }
  var edge = q('[data-edge]');
  if (edge) {
    for (var e2 = 0; e2 < 17; e2++) {
      var eb = el('div', 'bloom');
      eb.setAttribute('data-pal', [0, 3, 2, 1, 7, 5, 6][e2 % 7]);
      eb.setAttribute('data-petals', '8');
      edge.appendChild(eb);
    }
  }

  qa('.bloom').forEach(mount);

  /* ---------- reveal on scroll: blooms open, blocks rise ---------- */
  function show(t) { t.classList.add(t.classList.contains('bloom') ? 'open' : 'in'); }
  var targets = qa('.rv, .bloom');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -5% 0px' });
    targets.forEach(function (t) { io.observe(t); });
    setTimeout(function () { targets.forEach(function (t) { if (!t.classList.contains('open') && !t.classList.contains('in')) { var r = t.getBoundingClientRect(); if (r.top < window.innerHeight && r.bottom > 0) show(t); } }); }, 1200);
  } else {
    targets.forEach(show);
  }

  /* ---------- petals drift when a flower is tapped ---------- */
  var live = 0;
  function drift(x, y, pal) {
    var layer = q('#drift');
    if (reduce || !layer || live > 70 || !Element.prototype.animate) return;
    var n = 10;
    for (var i = 0; i < n; i++) {
      var d = document.createElement('i');
      d.className = 'dp';
      d.style.backgroundColor = pal[i % 3];
      d.style.left = (x - 7) + 'px';
      d.style.top = (y - 10) + 'px';
      layer.appendChild(d);
      live++;
      var ang = Math.random() * Math.PI * 2;
      var burst = 30 + Math.random() * 80;
      var bx = Math.cos(ang) * burst, by = Math.sin(ang) * burst * 0.6 - 24;
      var fall = 180 + Math.random() * 260;
      var sway = (Math.random() < 0.5 ? -1 : 1) * (22 + Math.random() * 46);
      var rot = (Math.random() * 2 - 1) * 560;
      var dur = 1800 + Math.random() * 1200;
      var anim = d.animate([
        { transform: 'translate(0,0) rotate(0deg) scale(.6)', opacity: 0, offset: 0, easing: 'cubic-bezier(.23,1,.32,1)' },
        { transform: 'translate(' + bx + 'px,' + by + 'px) rotate(' + (rot * 0.3) + 'deg) scale(1)', opacity: 1, offset: 0.16, easing: 'ease-in-out' },
        { transform: 'translate(' + (bx + sway) + 'px,' + (by + fall * 0.55) + 'px) rotate(' + (rot * 0.65) + 'deg) scale(1)', opacity: 1, offset: 0.62, easing: 'ease-in-out' },
        { transform: 'translate(' + (bx - sway * 0.6) + 'px,' + (by + fall) + 'px) rotate(' + rot + 'deg) scale(.95)', opacity: 0, offset: 1 }
      ], { duration: dur, fill: 'forwards' });
      (function (node) {
        anim.onfinish = function () { live--; if (node.parentNode) node.parentNode.removeChild(node); };
      })(d);
    }
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    var b = t && t.closest ? t.closest('.bloom') : null;
    if (!b) return;
    var r = b.getBoundingClientRect();
    var x = e.clientX || (r.left + r.width / 2), y = e.clientY || (r.top + r.height / 2);
    var pi = (parseInt(b.getAttribute('data-pal'), 10) || 0) % PAL.length;
    drift(x, y, PAL[pi]);
    var svg = q('svg', b);
    if (svg && svg.animate && !reduce) {
      svg.animate([
        { transform: 'rotate(0deg) scale(1)' },
        { transform: 'rotate(14deg) scale(1.07)', offset: 0.35 },
        { transform: 'rotate(0deg) scale(1)' }
      ], { duration: 620, easing: 'cubic-bezier(.23,1,.32,1)' });
    }
  });

  /* ---------- countdown (entrance) ---------- */
  var cd = q('[data-cd]');
  if (cd) {
    var openAt = new Date(NB.openingDate), closeAt = new Date(NB.closingDate);
    var label = q('[data-open-label]'), state = q('[data-state]'), dateEl = q('[data-open-date]');
    var u = {};
    qa('[data-u]', cd).forEach(function (n) { u[n.getAttribute('data-u')] = n; });
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    if (dateEl && !isNaN(openAt)) {
      try {
        dateEl.textContent = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York', timeZoneName: 'short' }).format(openAt);
      } catch (e3) { dateEl.textContent = ''; }
    }
    var timer = null;
    var tick = function () {
      var now = new Date();
      if (isNaN(openAt)) { cd.hidden = true; return; }
      if (now < openAt) {
        var s = Math.floor((openAt - now) / 1000);
        if (u.d) u.d.textContent = pad(Math.floor(s / 86400));
        if (u.h) u.h.textContent = pad(Math.floor(s % 86400 / 3600));
        if (u.m) u.m.textContent = pad(Math.floor(s % 3600 / 60));
        if (u.s) u.s.textContent = pad(s % 60);
        return;
      }
      cd.hidden = true;
      if (label) label.hidden = true;
      if (dateEl) dateEl.hidden = true;
      if (state) {
        state.hidden = false;
        state.textContent = (!isNaN(closeAt) && now >= closeAt) ? 'See you next Navidad' : 'Now Open';
      }
      if (timer) { clearInterval(timer); timer = null; }
    };
    tick();
    timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (timer) { clearInterval(timer); timer = null; } }
      else if (!timer && !cd.hidden) { tick(); timer = setInterval(tick, 1000); }
    });
  }

  /* ---------- nav ---------- */
  var burger = q('.burger'), menu = q('#menu');
  if (burger && menu) {
    var setMenu = function (o) {
      menu.classList.toggle('open', o);
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
      burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    };
    burger.addEventListener('click', function (e) { e.stopPropagation(); setMenu(!menu.classList.contains('open')); });
    menu.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) { if (menu.classList.contains('open') && !menu.contains(e.target) && !burger.contains(e.target)) setMenu(false); });
  }

  /* ---------- reserve wiring (easy to swap for the real flow) ---------- */
  qa('a[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; }
  });
  function soon(key) {
    qa('[data-soon]').forEach(function (n) { n.hidden = n.getAttribute('data-soon') !== key; });
    var n = q('[data-soon="' + key + '"]');
    if (n) { n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); }
  }
  qa('[data-act]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var act = btn.getAttribute('data-act');
      if (act === 'large' || act === 'private') {
        if (NB.email) { location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'); return; }
        soon('large');
        if (act === 'private') {
          var rs = q('#reserve');
          if (rs && rs.scrollIntoView) rs.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        }
        return;
      }
      if (NB.reserveUrl) { location.href = NB.reserveUrl; return; }
      soon(act);
    });
  });

  window.__nb = 1; /* reached only if everything above ran; the page head shows all content otherwise */
})();
