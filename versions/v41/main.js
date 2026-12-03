/* Noche Buena v41: Flor de Nochebuena. Poinsettias drawn bract by bract. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document, root = doc.documentElement;
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function r1(n) { return Math.round(n * 10) / 10; }

  /* ---------- shared gradients and the bract shape ---------- */
  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="gW" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1c0205"/><stop offset=".55" stop-color="#4a0710"/><stop offset="1" stop-color="#7a0c18"/></linearGradient>' +
    '<linearGradient id="gD" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2a0307"/><stop offset=".55" stop-color="#6e0912"/><stop offset="1" stop-color="#9c1220"/></linearGradient>' +
    '<linearGradient id="gM" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#5e0810"/><stop offset=".55" stop-color="#b3121f"/><stop offset="1" stop-color="#d82a2e"/></linearGradient>' +
    '<linearGradient id="gB" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#8f0e19"/><stop offset=".55" stop-color="#cf1f28"/><stop offset="1" stop-color="#f0503f"/></linearGradient>' +
    '<linearGradient id="gB2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#b3121f"/><stop offset=".55" stop-color="#e5342f"/><stop offset="1" stop-color="#ff7650"/></linearGradient>' +
    '<radialGradient id="gBead" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff3bf"/><stop offset=".35" stop-color="#f1c862"/><stop offset=".75" stop-color="#c8902f"/><stop offset="1" stop-color="#8a5a14"/></radialGradient>' +
    '<g id="bractG"><path d="M100 100C70 85 62 38 100 4C138 38 130 85 100 100Z"/>' +
    '<path d="M100 100C70 85 62 38 100 4Z" fill="#fff" fill-opacity=".14"/>' +
    '<path d="M100 100C130 85 138 38 100 4Z" fill="#000" fill-opacity=".18"/>' +
    '<path d="M100 94V16M100 80Q86 62 80 46M100 80Q114 62 120 46M100 62Q91 50 88 38M100 62Q109 50 112 38" fill="none" stroke="#000" stroke-opacity=".28" stroke-width=".9" stroke-linecap="round"/></g>' +
    '</defs></svg>';
  if (doc.body) doc.body.insertAdjacentHTML('afterbegin', DEFS);

  function bead(x, y, r, i, d) {
    return '<circle class="bd' + (i % 2 ? '' : ' s') + '" cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r +
      '" fill="url(#gBead)" stroke="rgba(80,40,0,.45)" stroke-width=".5" style="--d:' + d + 's"/>';
  }
  function ring(n, rad, size, start) {
    var h = '', i, a;
    for (i = 0; i < n; i++) {
      a = (i / n) * Math.PI * 2;
      h += bead(100 + Math.cos(a) * rad, 100 + Math.sin(a) * rad, size, i, r1(((i + start) % 7) * 0.45));
    }
    return h;
  }
  function flowerSVG(v, flag, rot) {
    var G = [['gD', 'gM', 'gB'], ['gM', 'gB', 'gB2'], ['gW', 'gD', 'gM']][v % 3];
    var layers = [{ n: 8, s: 1, off: 0 }, { n: 8, s: 0.8, off: 22.5 }, { n: 7, s: 0.55, off: 8 }];
    var h = '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false"><g transform="rotate(' + rot + ' 100 100)">';
    h += '<circle cx="100" cy="100" r="34" fill="#2a0408"/>';
    layers.forEach(function (L, li) {
      var i, a;
      for (i = 0; i < L.n; i++) {
        a = L.off + (i * 360) / L.n;
        h += '<g class="br L' + li + '" style="--a:' + r1(a) + 'deg;--i:' + i + ';--l:' + li + '">' +
          '<use href="#bractG" fill="url(#' + G[li] + ')" transform="translate(100 100) scale(' + L.s + ') translate(-100 -100)"/></g>';
      }
    });
    if (flag) {
      h += '<circle cx="100" cy="100" r="42" fill="#2a0408"/>';
      h += ring(18, 47, 3.6, 0) + ring(24, 55, 2.4, 3);
    } else {
      h += '<circle cx="100" cy="100" r="26" fill="#2a0408"/>';
      h += ring(12, 21, 5, 0) + ring(7, 12.5, 5.2, 2);
      h += bead(100, 100, 6.5, 0, 0.6);
      h += '<path class="spk" d="M100 90L102 98L110 100L102 102L100 110L98 102L90 100L98 98Z" fill="#fff6d0"/>';
    }
    return h + '</g></svg>';
  }

  /* ---------- flag garden (hero) ---------- */
  var garden = $('[data-garden]');
  if (garden && NB.flags) {
    var base = garden.getAttribute('data-flags') || '';
    NB.flags.forEach(function (f, i) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = 'bloom tap';
      b.setAttribute('data-flower', '');
      b.setAttribute('data-flag', f.code);
      b.setAttribute('data-v', String(i % 3));
      b.setAttribute('data-rot', String((i * 17) % 45));
      b.setAttribute('aria-pressed', 'false');
      b.style.setProperty('--o', i * 60 + 'ms');
      var img = doc.createElement('img');
      img.className = 'fl';
      img.src = base + f.code + '.' + f.ext;
      img.alt = f.name;
      img.width = 60; img.height = 40;
      b.appendChild(img);
      var nm = doc.createElement('span');
      nm.className = 'nm';
      nm.setAttribute('aria-hidden', 'true');
      nm.textContent = f.name;
      b.appendChild(nm);
      garden.appendChild(b);
    });
  }

  /* ---------- build every flower ---------- */
  var blooms = $$('[data-flower]');
  blooms.forEach(function (b, i) {
    var v = parseInt(b.getAttribute('data-v') || String(i % 3), 10) || 0;
    var rot = parseFloat(b.getAttribute('data-rot') || '0') || 0;
    var art = doc.createElement('span');
    art.className = 'art';
    art.setAttribute('aria-hidden', 'true');
    art.innerHTML = flowerSVG(v, b.hasAttribute('data-flag'), rot);
    b.insertBefore(art, b.firstChild);
  });

  /* unfurl once when each flower reaches the screen */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
      });
    }, { threshold: 0.01 });
    blooms.forEach(function (b) { io.observe(b); });
  } else {
    blooms.forEach(function (b) { b.classList.add('on'); });
  }

  /* tap: open wider and shed one slow petal */
  function shed(b) {
    if (reduce) return;
    if (b.querySelectorAll('.petal').length > 5) return;
    var w = b.offsetWidth || 120;
    var p = doc.createElement('span');
    p.className = 'petal';
    p.setAttribute('aria-hidden', 'true');
    p.style.setProperty('--x', r1(30 + Math.random() * 40) + '%');
    p.style.setProperty('--y', r1(18 + Math.random() * 22) + '%');
    p.style.setProperty('--w', r1(w * 0.15) + 'px');
    p.style.setProperty('--h', r1(w * 0.28) + 'px');
    p.style.setProperty('--dx', r1((Math.random() - 0.5) * w * 0.9) + 'px');
    p.style.setProperty('--fall', r1(w * (0.7 + Math.random() * 0.4)) + 'px');
    p.style.setProperty('--r', r1(140 + Math.random() * 260) + 'deg');
    p.addEventListener('animationend', function () { if (p.parentNode) p.parentNode.removeChild(p); });
    b.appendChild(p);
  }
  $$('button.bloom').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.classList.toggle('open');
      b.setAttribute('aria-pressed', open ? 'true' : 'false');
      shed(b);
    });
  });

  /* big background flowers turn a little as you scroll */
  var spins = $$('.spin');
  var tick = false;
  function spinNow() {
    tick = false;
    var y = window.pageYOffset || 0;
    spins.forEach(function (s) {
      var k = parseFloat(s.getAttribute('data-k') || '0.03');
      s.style.transform = 'rotate(' + r1(y * k) + 'deg)';
    });
  }
  if (spins.length && !reduce) {
    window.addEventListener('scroll', function () {
      if (!tick) { tick = true; window.requestAnimationFrame(spinNow); }
    }, { passive: true });
    spinNow();
  }

  /* reveals */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io2.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    rvs.forEach(function (el) { io2.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }

  doc.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', doc.hidden);
  });

  /* ---------- countdown ---------- */
  var cd = $('[data-cd]');
  var msg = $('[data-cd-msg]');
  var label = $('[data-cd-label]');
  var openEls = $$('[data-open-date]');
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  var openAt = NB.openingDate ? new Date(NB.openingDate) : null;
  var closeAt = NB.closingDate ? new Date(NB.closingDate) : null;
  if (openAt && !isNaN(openAt)) {
    var fmt = '';
    try {
      fmt = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(openAt);
    } catch (e) { fmt = ''; }
  }
  function setUnit(sel, val) { var el = $(sel); if (el) el.textContent = val; }
  function clock() {
    if (!openAt || isNaN(openAt)) return;
    var now = new Date();
    var state = now < openAt ? 'before' : (closeAt && now >= closeAt ? 'after' : 'open');
    if (state === 'before') {
      var s = Math.max(0, Math.floor((openAt - now) / 1000));
      setUnit('[data-cd-d]', pad(Math.floor(s / 86400)));
      setUnit('[data-cd-h]', pad(Math.floor((s % 86400) / 3600)));
      setUnit('[data-cd-m]', pad(Math.floor((s % 3600) / 60)));
      setUnit('[data-cd-s]', pad(s % 60));
    }
    if (cd) cd.hidden = state !== 'before';
    if (label) label.hidden = state !== 'before';
    if (msg) {
      msg.hidden = state === 'before';
      msg.textContent = state === 'open' ? 'Now Open' : 'See you next Navidad';
    }
    openEls.forEach(function (el) {
      el.hidden = state !== 'before' || !fmt;
      el.textContent = fmt ? 'Opening night: ' + fmt + ' ET' : '';
    });
  }
  if (cd || msg || openEls.length) {
    clock();
    window.setInterval(function () { if (!doc.hidden) clock(); }, 1000);
  }

  /* ---------- nav ---------- */
  var burger = $('.burger');
  var menu = $('#menu');
  var closeT = 0;
  function menuOpen(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    window.clearTimeout(closeT);
    if (open) {
      menu.hidden = false;
      window.requestAnimationFrame(function () { menu.classList.add('open'); });
    } else {
      menu.classList.remove('open');
      closeT = window.setTimeout(function () { menu.hidden = true; }, 230);
    }
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      menuOpen(burger.getAttribute('aria-expanded') !== 'true');
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { menuOpen(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') menuOpen(false); });
  }

  /* ---------- reserve buttons ---------- */
  function say(el, text) {
    var box = el.closest ? el.closest('.foil,.card') : null;
    var p = box ? $('.say', box) : null;
    if (p) { p.textContent = text; p.hidden = false; }
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) a.setAttribute('href', NB.reserveUrl);
  });
  if (!NB.reserveUrl) {
    $$('[data-say]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        say(a, 'Reservations open soon. Come back and the door will be open.');
      });
    });
  }
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email);
    } else {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var t = $('#reserve');
        if (t && t.scrollIntoView) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        var big = $('#sayLarge');
        if (big) { big.textContent = 'Email for large parties is coming soon.'; big.hidden = false; }
      });
    }
  });

  /* ---------- hours and location ---------- */
  var days = $('[data-hours]');
  if (days && NB.hours) {
    NB.hours.forEach(function (h) {
      var d = doc.createElement('div');
      d.className = 'day';
      var b = doc.createElement('b'); b.textContent = h.day;
      var s = doc.createElement('span'); s.textContent = h.time;
      d.appendChild(b); d.appendChild(s);
      days.appendChild(d);
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  var ven = $('[data-venue]'); if (ven && NB.venue) ven.textContent = NB.venue;
  var adr = $('[data-address]'); if (adr) adr.textContent = (NB.address || '') + (NB.area ? ' • ' + NB.area : '');
  var maps = $('[data-maps]');
  if (maps) {
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var am = $('[data-apple]'), gm = $('[data-google]');
      if (am) am.href = 'https://maps.apple.com/?q=' + q;
      if (gm) gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    } else { maps.hidden = true; }
  }
  var ig = $('[data-ig]');
  if (ig) {
    if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }
    else ig.hidden = true;
  }

  window.__nbOk = true;
})();
