/* Noche Buena, w13: a rooftop party. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document, root = doc.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function setText(sel, txt) { $$(sel).forEach(function (el) { if (txt) el.textContent = txt; }); }

  /* ---------- stars: they come out with scroll (home) or with time (entrance) ---------- */
  function initStars() {
    var host = $('[data-stars]');
    if (!host) return;
    var r = rng(77), n = window.innerWidth < 600 ? 70 : 130, stars = [], i;
    for (i = 0; i < n; i++) {
      var el = doc.createElement('i');
      var big = r() < 0.12;
      var size = big ? 2.4 + r() * 1.4 : 0.9 + r() * 1.7;
      el.className = 'star' + (big ? ' big' : '');
      el.style.left = (r() * 100).toFixed(2) + '%';
      el.style.top = (r() * 100).toFixed(2) + '%';
      el.style.width = el.style.height = size.toFixed(1) + 'px';
      el.style.setProperty('--o', (0.5 + r() * 0.5).toFixed(2));
      el.style.animationDelay = (r() * 5).toFixed(1) + 's';
      host.appendChild(el);
      stars.push({ el: el, t: big ? r() * 0.25 : r(), on: false });
    }
    function setP(p) {
      p = Math.max(0, Math.min(1, p));
      root.style.setProperty('--np', p.toFixed(3));
      for (var k = 0; k < stars.length; k++) {
        var on = p >= stars[k].t;
        if (on !== stars[k].on) { stars[k].on = on; stars[k].el.classList.toggle('on', on); }
      }
    }
    if (host.getAttribute('data-stars') === 'time') {
      if (reduce) { setP(1); return; }
      var p = 0.15;
      setP(p);
      var timer = setInterval(function () {
        p += 0.05; setP(p);
        if (p >= 1) clearInterval(timer);
      }, 220);
      doc.addEventListener('pointerdown', function () { p = Math.min(1, p + 0.12); setP(p); });
    } else {
      var ticking = false;
      var onScroll = function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          ticking = false;
          var max = Math.max(1, root.scrollHeight - window.innerHeight);
          setP(0.18 + 0.82 * (window.pageYOffset / max));
        });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      if (reduce) setP(1); else setP(0.18);
      onScroll();
    }
  }

  /* ---------- gold bulb strings: they sway and light in sequence ---------- */
  function buildBulbs(el) {
    var w = el.clientWidth || window.innerWidth;
    var sag = +el.getAttribute('data-sag') || 28;
    var gap = +el.getAttribute('data-gap') || (w < 600 ? 40 : 54);
    var n = Math.max(4, Math.round(w / gap));
    var h = sag + 8 + 32;
    var out = '<svg class="bulbs-svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">';
    out += '<path d="M0 8 Q' + (w / 2) + ' ' + (8 + 2 * sag) + ' ' + w + ' 8" fill="none" stroke="#12030a" stroke-width="2.4"/>';
    for (var i = 0; i < n; i++) {
      var t = (i + 0.5) / n;
      var x = (w * t).toFixed(1);
      var y = (8 + 4 * sag * t * (1 - t)).toFixed(1);
      var red = i % 3 === 2;
      out += '<g transform="translate(' + x + ' ' + y + ')">' +
        '<rect x="-3.2" y="-1" width="6.4" height="8" rx="1.2" fill="#2b1810"/>' +
        '<path d="M-4.2 6 H4.2 C9.6 12 10.5 20.5 0 25 C-10.5 20.5 -9.6 12 -4.2 6Z" fill="url(#gBulbOff)"/>' +
        '<g class="b-lit" style="--i:' + i + '"><circle cx="0" cy="15" r="19" fill="url(#' + (red ? 'gGlowR' : 'gGlowG') + ')"/>' +
        '<path d="M-4.2 6 H4.2 C9.6 12 10.5 20.5 0 25 C-10.5 20.5 -9.6 12 -4.2 6Z" fill="url(#' + (red ? 'gBulbR' : 'gBulbG') + ')"/></g></g>';
    }
    el.innerHTML = out + '</svg>';
    el.setAttribute('data-w', w);
  }
  function initBulbs() {
    var els = $$('[data-bulbs]');
    els.forEach(function (el) {
      buildBulbs(el);
      el.addEventListener('click', function () {
        el.classList.add('surge');
        setTimeout(function () { el.classList.remove('surge'); }, 1800);
      });
    });
    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        els.forEach(function (el) {
          if (Math.abs((el.clientWidth || 0) - (+el.getAttribute('data-w') || 0)) > 30) buildBulbs(el);
        });
      }, 200);
    });
  }

  /* ---------- red paper lanterns ---------- */
  function initLanterns() {
    var svg = '<svg viewBox="0 0 60 112" aria-hidden="true">' +
      '<line x1="30" y1="0" x2="30" y2="15" stroke="#12030a" stroke-width="1.6"/>' +
      '<rect x="17" y="14" width="26" height="7" rx="2" fill="url(#gGold)"/>' +
      '<path d="M15 21 C-1 34 -1 68 15 82 H45 C61 68 61 34 45 21Z" fill="url(#gLant)"/>' +
      '<path d="M30 21 V82 M22 21 C13 40 13 63 22 82 M38 21 C47 40 47 63 38 82" stroke="#5a0610" stroke-opacity=".55" stroke-width="1.2" fill="none"/>' +
      '<ellipse cx="30" cy="50" rx="13" ry="22" fill="url(#gGlowG)" opacity=".5"/>' +
      '<path d="M12 40 C20 44 40 44 48 40" stroke="#E4AE45" stroke-opacity=".55" stroke-width="1" fill="none"/>' +
      '<path d="M12 62 C20 66 40 66 48 62" stroke="#E4AE45" stroke-opacity=".55" stroke-width="1" fill="none"/>' +
      '<rect x="17" y="81" width="26" height="7" rx="2" fill="url(#gGold)"/>' +
      '<path d="M30 88 V99" stroke="#E4AE45" stroke-width="1.4"/>' +
      '<path d="M30 97 L25 109 M30 97 V110 M30 97 L35 109" stroke="#E4AE45" stroke-width="1.6" stroke-linecap="round"/></svg>';
    $$('.lant').forEach(function (el) { el.innerHTML = svg; });
  }

  /* ---------- far skyline, water towers, the far train ---------- */
  function skylineSVG() {
    var r = rng(2026), out = '', x, i, j, w, h, k;
    function windows(bx, by, bw, bh, prob) {
      var s = '';
      for (var wx = bx + 6; wx < bx + bw - 8; wx += 11) {
        for (var wy = by + 8; wy < by + bh - 10; wy += 13) {
          if (r() < prob) s += '<rect x="' + wx + '" y="' + wy + '" width="4" height="5" fill="#F8DA95" opacity="' + (0.35 + r() * 0.5).toFixed(2) + '"/>';
        }
      }
      return s;
    }
    out += '<svg viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">';
    out += '<g fill="#3b0914" opacity=".95">';
    x = -10;
    while (x < 1210) { w = 40 + Math.floor(r() * 50); h = 70 + Math.floor(r() * 70); out += '<rect x="' + x + '" y="' + (240 - h) + '" width="' + w + '" height="' + h + '"/>'; out += windows(x, 240 - h, w, h, 0.12).replace(/fill="#F8DA95"/g, 'fill="#F8DA95"'); x += w + 2; }
    out += '</g><g fill="#240409">';
    x = 10;
    while (x < 1210) { w = 46 + Math.floor(r() * 60); h = 90 + Math.floor(r() * 80); out += '<rect x="' + x + '" y="' + (240 - h) + '" width="' + w + '" height="' + h + '"/>'; out += windows(x, 240 - h, w, h, 0.2); x += w + 6 + Math.floor(r() * 10); }
    out += '</g>';
    /* viaduct and train */
    out += '<rect x="0" y="214" width="1200" height="5" fill="#0e0206"/>';
    for (k = 20; k < 1200; k += 90) out += '<rect x="' + k + '" y="219" width="5" height="22" fill="#0e0206"/>';
    out += '<g class="train">';
    for (i = 0; i < 5; i++) {
      var cx = i * 74;
      out += '<rect x="' + cx + '" y="201" width="70" height="13" rx="3" fill="#1b0509"/><rect x="' + cx + '" y="201" width="70" height="2" fill="#E4AE45" opacity=".55"/>';
      for (j = 0; j < 5; j++) out += '<rect x="' + (cx + 6 + j * 12.5) + '" y="205" width="8" height="5" fill="#F8DA95" opacity=".9"/>';
    }
    out += '<circle cx="372" cy="208" r="2.6" fill="#FFF6D2"/></g>';
    /* a stepped spire */
    out += '<g transform="translate(595 240)"><path d="M-34 0 V-96 H-26 V-120 H-18 V-138 H-10 V-156 H-4 V-186 H4 V-156 H10 V-138 H18 V-120 H26 V-96 H34 V0Z" fill="#14030a"/>' +
      '<path d="M-26 -120 H26 M-18 -138 H18 M-10 -156 H10" stroke="#E4AE45" stroke-opacity=".55" stroke-width="1.4"/>' +
      '<path d="M0 -186 V-208" stroke="#14030a" stroke-width="2"/><circle class="blink" cx="0" cy="-209" r="2.8" fill="#ff3b4a"/></g>';
    function tower(tx, s) {
      var t = '<g transform="translate(' + tx + ' 240) scale(' + s + ')">';
      t += '<path d="M-26 0 L-26 -62 M-9 0 L-9 -62 M9 0 L9 -62 M26 0 L26 -62" stroke="#12030a" stroke-width="3.2"/>';
      t += '<path d="M-26 -10 L9 -40 M26 -10 L-9 -40 M-26 -40 L9 -62 M26 -40 L-9 -62" stroke="#12030a" stroke-width="1.5"/>';
      t += '<rect x="-33" y="-66" width="66" height="5" fill="#12030a"/>';
      t += '<path d="M-28 -66 V-114 Q0 -121 28 -114 V-66Z" fill="url(#gBarrel)"/>';
      t += '<path d="M-18 -66 V-117 M-9 -66 V-119 M0 -66 V-120 M9 -66 V-119 M18 -66 V-117" stroke="#000" stroke-opacity=".4" stroke-width="1"/>';
      t += '<rect x="-29" y="-78" width="58" height="3" fill="#0c0204"/><rect x="-29" y="-94" width="58" height="3" fill="#0c0204"/><rect x="-29" y="-109" width="58" height="3" fill="#0c0204"/>';
      t += '<path d="M-31 -114 L0 -141 L31 -114Z" fill="#12030a"/><path d="M-30 -115 L0 -140" stroke="#E4AE45" stroke-opacity=".5" stroke-width="1.6"/>';
      t += '<path d="M-27 -68 V-113" stroke="#ff9a4c" stroke-opacity=".45" stroke-width="1.6"/>';
      t += '<path d="M0 -141 V-150" stroke="#12030a" stroke-width="2"/></g>';
      return t;
    }
    out += tower(470, 1) + tower(722, 0.86) + tower(180, 0.7) + tower(990, 0.92) + tower(1110, 0.6);
    out += '</svg>';
    return out;
  }
  function initSkyline() { $$('[data-skyline]').forEach(function (el) { el.innerHTML = skylineSVG(); }); }

  /* ---------- the clothesline: nine flags, pegged ---------- */
  function initFlags() {
    var host = $('[data-flags]');
    var flags = NB.flags || [];
    if (!host || !flags.length) return;
    var base = host.getAttribute('data-base') || '';
    var label = $('[data-flagname]');
    var def = label ? label.textContent : '';
    var split = Math.ceil(flags.length / 2);
    var rows = [flags.slice(0, split), flags.slice(split)];
    var html = '', idx = 0;
    rows.forEach(function (row) {
      var sag = 14, n = row.length;
      html += '<div class="line"><svg class="cord" height="' + (sag + 6) + '" viewBox="0 0 100 ' + (sag + 6) + '" preserveAspectRatio="none" aria-hidden="true"><path d="M0 3 Q50 ' + (3 + 2 * sag) + ' 100 3"/></svg><div class="row">';
      row.forEach(function (f, i) {
        var t = (i + 0.5) / n;
        var mt = Math.round(1 + 4 * sag * t * (1 - t));
        html += '<div class="fl" style="margin-top:' + mt + 'px;--i:' + idx + '"><button class="flag" type="button" data-name="' + esc(f.name) + '" aria-label="' + esc(f.name) + '">' +
          '<img src="' + esc(base + f.code + '.' + f.ext) + '" alt="' + esc(f.name) + '" width="60" height="40" decoding="async">' +
          '<span class="peg l"></span><span class="peg r"></span></button></div>';
        idx++;
      });
      html += '</div></div>';
    });
    host.innerHTML = html;
    var resetT;
    $$('.flag', host).forEach(function (b) {
      b.addEventListener('click', function () {
        if (label) label.textContent = b.getAttribute('data-name');
        b.classList.remove('wave');
        void b.offsetWidth;
        b.classList.add('wave');
        setTimeout(function () { b.classList.remove('wave'); }, 950);
        clearTimeout(resetT);
        resetT = setTimeout(function () { if (label) label.textContent = def; }, 4000);
      });
    });
    if (!reduce) {
      setInterval(function () {
        if (doc.hidden) return;
        host.classList.add('gust');
        setTimeout(function () { host.classList.remove('gust'); }, 2200);
      }, 8000);
    }
  }

  /* ---------- countdown and opening status ---------- */
  function fmt(d, long) {
    try {
      var o = long ? { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' } : { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' };
      o.timeZone = 'America/New_York';
      return new Intl.DateTimeFormat('en-US', o).format(d).replace(':00', '');
    } catch (e) { return d.toDateString(); }
  }
  function initCountdown() {
    var op = new Date(NB.openingDate), cl = new Date(NB.closingDate);
    var o = op.getTime(), c = cl.getTime();
    if (isNaN(o)) return;
    var cells = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    var live = $('[data-cd-live]'), msg = $('[data-cd-msg]'), dateEl = $('[data-open-date]'), status = $('[data-status-text]');
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    function tick() {
      var now = Date.now();
      if (now < o) {
        var diff = Math.floor((o - now) / 1000);
        if (cells.d) cells.d.textContent = pad(Math.floor(diff / 86400));
        if (cells.h) cells.h.textContent = pad(Math.floor(diff % 86400 / 3600));
        if (cells.m) cells.m.textContent = pad(Math.floor(diff % 3600 / 60));
        if (cells.s) cells.s.textContent = pad(diff % 60);
        if (live) live.hidden = false;
        if (msg) msg.hidden = true;
        if (dateEl) dateEl.textContent = fmt(op, true);
        if (status) status.textContent = 'Opening night: ' + fmt(op, false);
      } else if (!isNaN(c) && now < c) {
        if (live) live.hidden = true;
        if (msg) { msg.hidden = false; msg.textContent = 'Now Open'; }
        if (dateEl) dateEl.textContent = 'La casa is open. Come up.';
        if (status) status.textContent = 'Now Open';
      } else {
        if (live) live.hidden = true;
        if (msg) { msg.hidden = false; msg.textContent = 'See you next Navidad'; }
        if (dateEl) dateEl.textContent = 'Thank you for the parranda.';
        if (status) status.textContent = 'See you next Navidad';
      }
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- nav ---------- */
  function initNav() {
    var btn = $('[data-menu-btn]'), panel = $('[data-menu]');
    if (!btn || !panel) return;
    function set(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      panel.classList.toggle('open', open);
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    doc.addEventListener('click', function (e) { if (panel.classList.contains('open') && !panel.contains(e.target)) set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 880) set(false); });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var els = $$('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- reserve buttons ---------- */
  function showNote(a) {
    var host = a.parentNode, note = host ? $('[data-soon]', host) : null;
    if (!note) return false;
    note.hidden = false;
    return true;
  }
  function initReserve() {
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
      else {
        a.addEventListener('click', function (e) { if (showNote(a)) e.preventDefault(); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: large party or private event'));
      } else if (a.hasAttribute('data-inline')) {
        a.addEventListener('click', function (e) { if (showNote(a)) e.preventDefault(); });
      }
    });
    var pk = $('[data-package]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) {
      pk.innerHTML = NB.packageIncludes.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    }
  }

  /* ---------- hours ---------- */
  function initHours() {
    var host = $('[data-hours]');
    if (!host) return;
    var hrs = NB.hours || [], today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { }
    host.innerHTML = hrs.map(function (h, i) {
      var on = h.day === today;
      return '<li class="' + (on ? 'today' : '') + '"><span class="hr-bulb" style="--i:' + i + '" aria-hidden="true"></span>' +
        '<span class="hr-day">' + esc(h.day) + (on ? '<span class="hr-tag">Tonight</span>' : '') + '</span>' +
        '<span class="hr-time">' + esc(h.time) + '</span></li>';
    }).join('');
    setText('[data-closed]', NB.closedLine);
  }

  /* ---------- location and footer ---------- */
  function initLocation() {
    setText('[data-venue]', NB.venue);
    setText('[data-area]', NB.area);
    setText('[data-address]', NB.address);
    var maps = $('[data-maps]');
    if (maps) {
      if (NB.mapsQuery) {
        var q = encodeURIComponent(NB.mapsQuery);
        var ap = $('[data-apple]', maps), gg = $('[data-google]', maps);
        if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
        if (gg) gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
        maps.hidden = false;
        var soonLine = $('[data-addr-soon]');
        if (soonLine) soonLine.hidden = true;
      } else { maps.hidden = true; }
    }
    $$('[data-ig]').forEach(function (a) {
      if (NB.instagram) { a.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); a.hidden = false; }
      else a.hidden = true;
    });
  }

  function initVisibility() {
    doc.addEventListener('visibilitychange', function () { root.classList.toggle('paused', doc.hidden); });
  }

  [initSkyline, initLanterns, initBulbs, initStars, initFlags, initCountdown, initNav, initReveal, initReserve, initHours, initLocation, initVisibility].forEach(function (fn) {
    try { fn(); } catch (e) { if (window.console && console.warn) console.warn('nb init', e); }
  });
  window.__nbReady = true;
})();
