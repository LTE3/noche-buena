/* Noche Buena x138: rose garden. Roses bloom on tap and on scroll, a gold stem grows down the page. */
window.__nbOK = true;
(function () {
  'use strict';
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { /* keep the page alive */ } }

  /* ---------- shared defs: one petal, four gradients ---------- */
  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<g id="nbPetal"><path d="M100 104C70 98 60 56 78 32C90 16 110 16 122 32C140 56 130 98 100 104Z" stroke="#3a0510" stroke-opacity=".6" stroke-width="1"/>' +
    '<path d="M80 31C92 18 108 18 120 31" fill="none" stroke="#ffd0d6" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M100 100C97 80 97 58 100 40" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="1.6" stroke-linecap="round"/></g>' +
    '<linearGradient id="nbP1" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#4a0714"/><stop offset=".6" stop-color="#8e0f26"/><stop offset="1" stop-color="#c5162f"/></linearGradient>' +
    '<linearGradient id="nbP2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#6a0b20"/><stop offset=".6" stop-color="#b3122a"/><stop offset="1" stop-color="#e23550"/></linearGradient>' +
    '<linearGradient id="nbP3" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#8e0f26"/><stop offset=".6" stop-color="#d41e3c"/><stop offset="1" stop-color="#f4586c"/></linearGradient>' +
    '<linearGradient id="nbP4" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#b3122a"/><stop offset=".6" stop-color="#e83a54"/><stop offset="1" stop-color="#ff8a9a"/></linearGradient>' +
    '<radialGradient id="nbCore"><stop offset="0" stop-color="#2a0309"/><stop offset="1" stop-color="#7a0c1e"/></radialGradient>' +
    '</defs></svg>';

  function ring(n, off, sc, grad) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var a = (off + i * 360 / n).toFixed(1);
      s += '<use href="#nbPetal" fill="url(#' + grad + ')" transform="rotate(' + a + ' 100 100) translate(100 100) scale(' + sc + ') translate(-100 -100)"/>';
    }
    return s;
  }
  function roseSVG() {
    return '<svg class="rose" viewBox="0 0 200 200" aria-hidden="true" focusable="false">' +
      '<g class="lay l1">' + ring(7, 0, 1, 'nbP1') + '</g>' +
      '<g class="lay l2">' + ring(6, 25, 0.8, 'nbP2') + '</g>' +
      '<g class="lay l3">' + ring(5, 10, 0.58, 'nbP3') + '</g>' +
      '<g class="lay l4">' + ring(3, 40, 0.36, 'nbP4') +
      '<circle cx="100" cy="100" r="7" fill="url(#nbCore)"/>' +
      '<path d="M100 94a6 6 0 1 1-6 6" fill="none" stroke="#ffc0c8" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/></g>' +
      '</svg>';
  }
  function bouquetHTML() {
    return '<span class="bouq">' +
      '<span class="slot2 b1" style="transform:rotate(-14deg)">' + roseSVG() + '</span>' +
      '<span class="slot2 b2" style="transform:rotate(14deg)">' + roseSVG() + '</span>' +
      '<span class="slot2 b3">' + roseSVG() + '</span>' +
      '<svg class="ribbon" viewBox="0 0 70 26" aria-hidden="true" focusable="false">' +
      '<path d="M35 13C28 3 10 1 6 8C2 16 18 20 35 13Z" fill="#e8b04a"/><path d="M35 13C42 3 60 1 64 8C68 16 52 20 35 13Z" fill="#f6d27a"/>' +
      '<path d="M33 16L24 25M37 16L46 25" stroke="#c98a32" stroke-width="3" stroke-linecap="round"/><circle cx="35" cy="13" r="5" fill="#c98a32"/></svg>' +
      '</span>';
  }
  safe(function () {
    document.body.insertAdjacentHTML('afterbegin', DEFS);
    $$('[data-rose]').forEach(function (el) {
      el.innerHTML = el.getAttribute('data-rose') === 'bouquet' ? bouquetHTML() : roseSVG();
    });
  });

  /* ---------- falling petals ---------- */
  safe(function () {
    var box = $('[data-petals]');
    if (!box || reduce) return;
    var n = window.innerWidth < 600 ? 9 : 16;
    for (var i = 0; i < n; i++) {
      var t = 9 + Math.random() * 8;
      var p = document.createElement('i');
      p.className = 'pt' + (Math.random() < 0.18 ? ' g' : '');
      p.style.setProperty('--l', (Math.random() * 96).toFixed(1) + '%');
      p.style.setProperty('--w', (9 + Math.random() * 10).toFixed(1) + 'px');
      p.style.setProperty('--t', t.toFixed(1) + 's');
      p.style.setProperty('--dl', (-Math.random() * t).toFixed(1) + 's');
      p.style.setProperty('--dx', ((Math.random() - 0.5) * 120).toFixed(0) + 'px');
      p.style.setProperty('--rot', (360 + Math.random() * 540).toFixed(0) + 'deg');
      box.appendChild(p);
    }
  });

  /* ---------- splash: tap the bud, it blooms, you walk in ---------- */
  safe(function () {
    var link = $('[data-bloom]');
    if (!link) return;
    var going = false;
    link.addEventListener('click', function (e) {
      if (going || reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
      e.preventDefault();
      going = true;
      link.classList.add('open');
      var href = link.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 950);
    });
  });

  /* ---------- countdown ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(ms, opts) {
    try { return new Intl.DateTimeFormat('en-US', opts).format(new Date(ms)); } catch (e) { return ''; }
  }
  function phase() {
    var now = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    if (isNaN(o)) return { s: 'pre', o: 0, left: 0 };
    if (now < o) return { s: 'pre', o: o, left: o - now };
    if (!isNaN(c) && now >= c) return { s: 'post', o: o, left: 0 };
    return { s: 'open', o: o, left: 0 };
  }
  function tickCountdown() {
    var ph = phase();
    $$('[data-cd]').forEach(function (w) {
      var label = $('[data-cd-label]', w), units = $('[data-cd-units]', w), date = $('[data-cd-date]', w);
      if (ph.s === 'pre') {
        var t = Math.floor(ph.left / 1000);
        var vals = { d: Math.floor(t / 86400), h: pad(Math.floor((t % 86400) / 3600)), m: pad(Math.floor((t % 3600) / 60)), s: pad(t % 60) };
        Object.keys(vals).forEach(function (k) { var e = $('[data-cd-' + k + ']', w); if (e) e.textContent = vals[k]; });
        if (label) label.textContent = 'Opening Night';
        if (units) units.hidden = false;
        if (date) date.textContent = fmt(ph.o, { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET';
      } else if (ph.s === 'open') {
        if (label) label.textContent = 'Now Open';
        if (units) units.hidden = true;
        if (date) date.textContent = 'Feliz Navidad, la casa is open.';
      } else {
        if (label) label.textContent = 'See you next Navidad';
        if (units) units.hidden = true;
        if (date) date.textContent = 'Thank you for celebrating with us.';
      }
    });
    $$('[data-open-line]').forEach(function (e) {
      if (ph.s === 'pre') e.textContent = 'Opens ' + fmt(ph.o, { timeZone: 'America/New_York', month: 'short', day: 'numeric' }) + ' • Thursday to Sunday';
      else if (ph.s === 'open') e.textContent = 'Now Open • Thursday to Sunday';
      else e.textContent = 'See you next Navidad';
    });
  }
  safe(function () {
    tickCountdown();
    setInterval(function () { if (!document.hidden) tickCountdown(); }, 1000);
  });

  /* ---------- flags: nine roses wake up, tap one for a shower of petals ---------- */
  function burst(slot) {
    if (!slot || reduce) return;
    for (var i = 0; i < 8; i++) {
      var a = (i / 8) * 6.283 + Math.random() * 0.5;
      var d = 36 + Math.random() * 40;
      var p = document.createElement('i');
      p.className = 'bp';
      p.style.setProperty('--x', Math.round(Math.cos(a) * d) + 'px');
      p.style.setProperty('--y', Math.round(Math.sin(a) * d - 10) + 'px');
      p.style.setProperty('--r', Math.round(Math.random() * 360 - 180) + 'deg');
      slot.appendChild(p);
      (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1000); })(p);
    }
  }
  safe(function () {
    var tiles = $$('.tile');
    var cap = $('[data-flag-cap]');
    var base = cap ? cap.textContent : '';
    tiles.forEach(function (tl, i) {
      var rose = $('.rose', tl), slot = $('.slot', tl);
      if (rose) setTimeout(function () { rose.classList.add('bloomed'); }, reduce ? 0 : 700 + i * 110);
      tl.addEventListener('click', function () {
        if (rose) {
          rose.classList.remove('pop');
          void rose.getBoundingClientRect();
          rose.classList.add('pop');
        }
        burst(slot);
        if (cap) cap.textContent = tl.getAttribute('data-name') || base;
      });
      if (rose) rose.addEventListener('animationend', function () { rose.classList.remove('pop'); });
    });
  });

  /* ---------- reserve + inquire wiring ---------- */
  function showSoon(el) {
    var box = el.closest('article') || el.parentNode;
    var s = box && $('[data-soon]', box);
    if (s) s.hidden = false;
  }
  safe(function () {
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) {
        a.setAttribute('href', NB.reserveUrl);
        a.removeAttribute('target');
      } else if (a.getAttribute('data-reserve') === 'card') {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'), gg = $('[data-google]');
      if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
      if (gg) gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    }
    $$('[data-ig]').forEach(function (a) {
      if (NB.instagram) { a.href = 'https://instagram.com/' + NB.instagram; a.hidden = false; }
    });
    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
    var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  });

  /* ---------- hours ---------- */
  safe(function () {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        li.className = 'petal-tile';
        var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(t);
        list.appendChild(li);
      });
    }
    var cl = $('[data-closed]');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  });

  /* ---------- menu ---------- */
  safe(function () {
    var btn = $('#menuBtn'), menu = $('#menu');
    if (!btn || !menu) return;
    function setMenu(o) {
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      btn.classList.toggle('open', o);
      menu.hidden = !o;
    }
    btn.addEventListener('click', function () { setMenu(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setMenu(false); btn.focus(); }
    });
  });

  /* ---------- scroll reveal (roses bloom as their section arrives) ---------- */
  safe(function () {
    var els = $$('.rv');
    if (!els.length) return;
    if (!window.IntersectionObserver) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (e) { io.observe(e); });
  });

  /* ---------- the gold stem grows with the scroll ---------- */
  safe(function () {
    var garden = $('.garden'), stem = $('.stem i');
    if (!garden || !stem) return;
    if (reduce) { stem.style.transform = 'none'; return; }
    var ticking = false;
    function upd() {
      ticking = false;
      var r = garden.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      var p = (vh * 0.85 - r.top) / Math.max(1, r.height);
      if (r.bottom <= vh + 4) p = 1;
      p = Math.max(0, Math.min(1, p));
      stem.style.setProperty('--grow', p.toFixed(3));
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    upd();
  });
})();
