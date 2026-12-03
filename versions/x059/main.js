(function () {
  'use strict';
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  window.__nbok = true;
  var uid = 0;

  /* ---------- the car: red 1950s convertible, gold chrome, driver in a Santa hat ---------- */
  function carSVG() {
    var u = ++uid;
    var G = 'url(#cg' + u + ')', R = 'url(#cr' + u + ')';
    function wheel(cx) {
      var s = '<g class="wh"><circle cx="' + cx + '" cy="100" r="24" fill="#0b0204"/><circle cx="' + cx + '" cy="100" r="19" fill="#f8e7c9"/><circle cx="' + cx + '" cy="100" r="14" fill="#1a0508"/><circle cx="' + cx + '" cy="100" r="11" fill="' + G + '"/>';
      for (var a = 0; a < 6; a++) {
        var r = a * Math.PI / 3;
        s += '<line x1="' + cx + '" y1="100" x2="' + (cx + Math.cos(r) * 10).toFixed(1) + '" y2="' + (100 + Math.sin(r) * 10).toFixed(1) + '" stroke="#7a4a10" stroke-width="1.6"/>';
      }
      return s + '<circle cx="' + cx + '" cy="100" r="3" fill="#c4162a"/></g>';
    }
    return '<svg viewBox="0 0 430 140" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="cg' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3cf"/><stop offset=".42" stop-color="#f6ce7c"/><stop offset=".55" stop-color="#b07a2a"/><stop offset=".75" stop-color="#e8ad48"/><stop offset="1" stop-color="#f6ce7c"/></linearGradient>' +
      '<linearGradient id="cr' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e53244"/><stop offset=".35" stop-color="#c4162a"/><stop offset="1" stop-color="#7d0a18"/></linearGradient>' +
      '<linearGradient id="cb' + u + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff3cf" stop-opacity=".8"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></linearGradient></defs>' +
      '<ellipse cx="190" cy="126" rx="175" ry="7" fill="#000" opacity=".5"/>' +
      '<ellipse class="puff" cx="24" cy="112" rx="9" ry="7" fill="#f8e7c9"/><ellipse class="puff p2" cx="16" cy="108" rx="7" ry="6" fill="#f8e7c9"/>' +
      '<polygon class="beam" points="338,80 430,52 430,118" fill="url(#cb' + u + ')"/>' +
      '<g class="carbody">' +
      '<path d="M30 100 L27 80 L36 50 Q52 62 84 66 L196 66 L214 64 L300 60 Q334 60 342 76 L346 92 Q347 100 338 100 Z" fill="' + R + '"/>' +
      '<path d="M30 92 L346 90 L346 100 L30 100Z" fill="#7d0a18" opacity=".55"/>' +
      '<path d="M38 56 Q56 66 86 69 L200 69 L300 63 Q330 63 338 76" fill="none" stroke="#ff8a96" stroke-width="1.6" opacity=".7"/>' +
      '<path d="M150 66 L152 46 Q158 40 172 42 L178 66Z" fill="#f8e7c9"/>' +
      '<path d="M160 66 Q162 48 170 48 Q181 48 183 66Z" fill="#2a0a10"/>' +
      '<circle cx="171" cy="40" r="8" fill="#2a0a10"/>' +
      '<path d="M161 36 Q166 15 184 25 L178 36Z" fill="#d9202f"/><rect x="160" y="33" width="22" height="5" rx="2.5" fill="#fff3cf" transform="rotate(-8 171 36)"/><circle cx="185" cy="25" r="4.2" fill="#fff3cf"/>' +
      '<path d="M44 88 Q180 76 330 84 L334 88 Q180 84 54 96Z" fill="' + G + '"/>' +
      '<path d="M30 64 L34 52 L41 61Z" fill="#ffb347"/><ellipse cx="31" cy="78" rx="3" ry="6" fill="#ffb347"/>' +
      '<ellipse cx="82" cy="100" rx="29" ry="29" fill="#120306"/><ellipse cx="278" cy="100" rx="29" ry="29" fill="#120306"/>' +
      '<path d="M212 64 L196 36" stroke="' + G + '" stroke-width="3.5" stroke-linecap="round" fill="none"/>' +
      '<path d="M210 63 L197 40 L201 40 L214 62Z" fill="#f8e7c9" opacity=".3"/>' +
      '<ellipse cx="197" cy="55" rx="3" ry="10" fill="none" stroke="' + G + '" stroke-width="2" transform="rotate(20 197 55)"/>' +
      '<g transform="translate(268 58)"><path d="M0 0 C-16 -17 -23 -2 -14 3 C-8 6 -2 3 0 0Z" fill="' + G + '"/><path d="M0 0 C16 -17 23 -2 14 3 C8 6 2 3 0 0Z" fill="' + G + '"/><circle r="3.6" fill="#fff3cf"/></g>' +
      '<circle cx="336" cy="78" r="7.5" fill="' + G + '"/><circle cx="337" cy="78" r="4.5" fill="#fffbe8"/>' +
      '<rect x="338" y="86" width="9" height="8" rx="2" fill="' + G + '"/>' +
      '<rect x="330" y="95" width="23" height="7" rx="3.5" fill="' + G + '"/><rect x="18" y="95" width="28" height="7" rx="3.5" fill="' + G + '"/>' +
      wheel(82) + wheel(278) +
      '</g></svg>';
  }

  /* ---------- New York skyline ---------- */
  function skyline(el) {
    var u = ++uid;
    var ws = [30, 44, 26, 52, 36, 60, 28, 46, 34, 40], hs = [46, 78, 60, 92, 54, 104, 68, 86, 58, 96];
    var back = '', front = '', x = -10, i = 0, bw, bh;
    while (x < 1210) {
      bw = ws[i % 10] + (i * 7) % 11; bh = hs[(i * 3 + 1) % 10] * 0.8 + 14;
      back += '<rect x="' + x + '" y="' + (120 - bh) + '" width="' + bw + '" height="' + bh + '"/>';
      x += bw - 4; i++;
    }
    x = 0; i = 0;
    while (x < 1200) {
      bw = ws[(i + 4) % 10] + (i * 5) % 9; bh = hs[(i * 7 + 2) % 10] * 0.7 + 6;
      if (x > 540 && x < 640) { x += bw; i++; continue; }
      front += '<rect x="' + x + '" y="' + (120 - bh) + '" width="' + bw + '" height="' + bh + '"/>';
      x += bw + 2; i++;
    }
    var tower = '<rect x="584" y="46" width="34" height="74"/><rect x="590" y="26" width="22" height="22"/><rect x="595" y="12" width="12" height="16"/><rect x="600" y="2" width="2.4" height="12"/>';
    return '<svg viewBox="0 0 1200 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><defs>' +
      '<pattern id="sw' + u + '" width="9" height="11" patternUnits="userSpaceOnUse"><rect x="3" y="3" width="2.6" height="3.6" fill="#f6ce7c"/></pattern></defs>' +
      '<g fill="#3d0b17">' + back + '</g><g fill="#1c0409">' + front + tower + '</g>' +
      '<g class="win" fill="url(#sw' + u + ')">' + front + tower + '</g>' +
      '<circle cx="601" cy="3" r="2.6" fill="#f6ce7c"/></svg>';
  }
  $$('[data-skyline]').forEach(function (el) { el.innerHTML = skyline(el); });

  /* ---------- signature: the cruise-in, and the horn ---------- */
  $$('[data-car]').forEach(function (car) { car.innerHTML = carSVG(); });
  $$('[data-carwrap]').forEach(function (w) {
    var car = $('[data-car]', w);
    setTimeout(function () { w.classList.remove('arr'); }, 1500);
    var t;
    function rev() {
      w.classList.remove('arr', 'rev');
      void w.offsetWidth;
      w.classList.add('rev');
      clearTimeout(t);
      t = setTimeout(function () { w.classList.remove('rev'); }, 1100);
    }
    if (car) {
      car.addEventListener('click', rev);
      car.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); rev(); } });
    }
  });

  /* mini car rides the lane under the nav as you scroll */
  var mini = $('[data-mini]');
  if (mini) {
    mini.innerHTML = carSVG();
    var tk = false;
    var place = function () {
      tk = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      mini.style.transform = 'translate3d(' + (p * (window.innerWidth - 50)).toFixed(1) + 'px,0,0)';
    };
    window.addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(place); } }, { passive: true });
    window.addEventListener('resize', place);
    place();
  }

  /* ---------- countdown ---------- */
  var cdEls = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function tick() {
    var now = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    var state = (isNaN(o) || now < o) ? 'before' : (now < c ? 'open' : 'closed');
    $$('[data-when]').forEach(function (el) { el.hidden = el.getAttribute('data-when') !== state; });
    if (state === 'before') {
      var s = Math.max(0, Math.floor((o - now) / 1000));
      if (cdEls.d) cdEls.d.textContent = pad(Math.floor(s / 86400));
      if (cdEls.h) cdEls.h.textContent = pad(Math.floor(s % 86400 / 3600));
      if (cdEls.m) cdEls.m.textContent = pad(Math.floor(s % 3600 / 60));
      if (cdEls.s) cdEls.s.textContent = pad(s % 60);
    }
  }
  if ($('[data-when]')) {
    var od = $('[data-opendate]');
    if (od && NB.openingDate) {
      try {
        od.textContent = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(NB.openingDate)) + ' (New York time)';
      } catch (e) { od.textContent = ''; }
    }
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- reserve wiring, hours, location ---------- */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
    else if (a.hasAttribute('data-soon')) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var msg = a.parentNode.querySelector('.soon');
        if (msg) msg.hidden = false;
      });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
  });
  var pack = $('[data-pack]');
  if (pack && NB.packageIncludes && NB.packageIncludes.length) {
    pack.innerHTML = NB.packageIncludes.map(function (t) { return '<li>' + String(t).replace(/</g, '&lt;') + '</li>'; }).join('');
  }
  var hl = $('[data-hours]');
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = NB.hours.map(function (h) {
      return '<li><span class="day">' + h.day + '</span><span class="tm">' + h.time + '</span></li>';
    }).join('');
  }
  var cl = $('[data-closedline]'); if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  var mp = $('[data-maps]');
  if (mp && NB.mapsQuery) {
    mp.hidden = false;
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go = $('[data-google]');
    if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
    if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.hidden = false; var il = $('[data-iglink]'); if (il) il.href = 'https://www.instagram.com/' + NB.instagram; }

  /* ---------- menu ---------- */
  var bar = $('#bar'), burger = $('#burger'), panel = $('#panel');
  function setMenu(open) {
    if (!bar || !burger || !panel) return;
    bar.classList.toggle('open', open);
    panel.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- scroll reveals ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }
})();
