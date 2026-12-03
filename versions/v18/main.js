/* Noche Buena v18: Velitas. Shared by the entrance and the home page. */
(function () {
  'use strict';
  if (window.__nbFS) { clearTimeout(window.__nbFS); }

  var doc = document, root = doc.documentElement, body = doc.body;
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var base = body.getAttribute('data-base') || '';

  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rnd(i) { var x = Math.sin(i * 12.9898 + 7.233) * 43758.5453; return x - Math.floor(x); }
  function safe(fn) { try { fn(); } catch (e) { /* decoration must never break the page */ } }
  function vis(el) { return el.ownerSVGElement ? true : el.offsetParent !== null; }

  /* ---------- shared SVG paint (gradients) ---------- */
  var DEFS =
    '<svg class="defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>' +
    '<radialGradient id="nbPr" cx=".5" cy=".55" r=".62"><stop offset="0" stop-color="#ff8a66"/><stop offset=".42" stop-color="#d42f3a"/><stop offset="1" stop-color="#6a0b17"/></radialGradient>' +
    '<radialGradient id="nbPg" cx=".5" cy=".55" r=".62"><stop offset="0" stop-color="#8bf0b8"/><stop offset=".42" stop-color="#26a367"/><stop offset="1" stop-color="#0a4a2b"/></radialGradient>' +
    '<linearGradient id="nbCap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46574c"/><stop offset="1" stop-color="#16211a"/></linearGradient>' +
    '<radialGradient id="nbCardR" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#8d1623"/><stop offset="1" stop-color="#46060f"/></radialGradient>' +
    '<radialGradient id="nbCardG" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#12603a"/><stop offset="1" stop-color="#07331f"/></radialGradient>' +
    '<radialGradient id="nbGlowR" cx=".5" cy=".3" r=".7"><stop offset="0" stop-color="#d33a42" stop-opacity=".7"/><stop offset=".6" stop-color="#b92833" stop-opacity=".4"/><stop offset="1" stop-color="#b92833" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="nbGlowG" cx=".5" cy=".3" r=".7"><stop offset="0" stop-color="#1e8050" stop-opacity=".6"/><stop offset=".6" stop-color="#17703f" stop-opacity=".4"/><stop offset="1" stop-color="#17703f" stop-opacity="0"/></radialGradient>' +
    '</defs></svg>';
  body.insertAdjacentHTML('afterbegin', DEFS);

  var FLAME =
    '<svg viewBox="0 0 24 36" aria-hidden="true" focusable="false">' +
    '<path class="f-o" d="M12 1C14.5 10 20.5 15 20.5 24a8.5 8.5 0 0 1-17 0C3.5 15 9.5 10 12 1Z"/>' +
    '<path class="f-i" d="M12 15C13.6 19.5 16 21.5 16 25.5a4 4 0 0 1-8 0C8 21.5 10.4 19.5 12 15Z"/></svg>';

  safe(function () {
    $$('[data-flame]').forEach(function (el) { el.innerHTML = FLAME; });
  });

  /* ---------- farol (paper lantern) ---------- */
  var BODY = 'M24 26C7 54 7 90 24 119H76C93 90 93 54 76 26Z';
  function lanternHTML(o) {
    var t = o.tone === 'g' ? 'g' : 'r';
    var win = '';
    if (o.flag) { win = '<img src="' + esc(o.flag.src) + '" alt="' + esc(o.flag.name) + '" width="60" height="40" decoding="async">'; }
    else if (o.word != null) { win = '<span class="lt-word' + (String(o.word).length > 2 && /^\d/.test(o.word) ? ' long' : '') + '">' + esc(o.word) + '</span>'; }
    return '<i class="lt-halo"></i>' +
      '<svg class="lt-art" viewBox="0 0 100 140" aria-hidden="true" focusable="false">' +
      '<path d="M50 0V12" stroke="#d8cfba" stroke-opacity=".55" stroke-width="1.2" fill="none"/>' +
      '<circle cx="50" cy="12" r="3" fill="none" stroke="#a9bcae" stroke-width="1.4"/>' +
      '<path d="M30 15H70L76 26H24Z" fill="url(#nbCap)"/>' +
      '<path d="' + BODY + '" fill="url(#nbP' + t + ')"/>' +
      '<path d="M37 26C25 56 25 89 37 119M63 26C75 56 75 89 63 119M50 26V119" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="1"/>' +
      '<path d="M24 26C9 54 9 90 24 119" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.6"/>' +
      '<rect x="20" y="54" width="60" height="40" rx="2.5" fill="#f4e8d0"/>' +
      '<path d="M26 119H74L69 127H31Z" fill="url(#nbCap)"/>' +
      '<path d="M50 127V133M46 140L47.5 133H52.5L54 140Z" fill="#d8cfba" stroke="#d8cfba" stroke-opacity=".7" stroke-width="1"/>' +
      '</svg>' +
      '<span class="lt-win">' + win + '</span>' +
      '<svg class="lt-veil" viewBox="0 0 100 140" aria-hidden="true" focusable="false">' +
      '<g fill="#030c07"><path d="' + BODY + '"/><path d="M30 15H70L76 26H24Z"/><path d="M26 119H74L69 127H31Z"/></g></svg>';
  }

  safe(function () {
    $$('[data-lt]').forEach(function (el, i) {
      el.setAttribute('data-tone', el.getAttribute('data-tone') || 'r');
      el.innerHTML = lanternHTML({ tone: el.getAttribute('data-tone'), word: el.getAttribute('data-word') });
      el.style.setProperty('--sd', (5.4 + rnd(i + 3) * 2.6).toFixed(2) + 's');
      el.style.setProperty('--sl', (-rnd(i + 8) * 5).toFixed(2) + 's');
      el.style.setProperty('--hd', (3.6 + rnd(i + 1) * 2).toFixed(2) + 's');
    });
  });

  /* nine flag lanterns */
  safe(function () {
    var host = $('#flagRow');
    var flags = NB.flags || [];
    if (!host || !flags.length) { return; }
    var rows = [[], []];
    flags.forEach(function (f, i) {
      var src = base + 'assets/flags/' + f.code + '.' + f.ext;
      var tone = i % 2 ? 'g' : 'r';
      var h =
        '<div class="hang" style="--sd:' + (5 + rnd(i + 2) * 3).toFixed(2) + 's;--sl:-' + (rnd(i + 5) * 5).toFixed(2) + 's">' +
        '<button type="button" class="lt farol" data-light data-tone="' + tone + '" data-name="' + esc(f.name) + '" aria-label="' + esc(f.name) + ' flag lantern" style="--hd:' + (3.6 + rnd(i) * 2).toFixed(2) + 's">' +
        lanternHTML({ tone: tone, flag: { src: src, name: f.name } }) + '</button></div>';
      rows[i < 5 ? 0 : 1].push(h);
    });
    host.innerHTML = '<div class="lrow">' + rows[0].join('') + '</div><div class="lrow">' + rows[1].join('') + '</div>';
  });

  /* ---------- candles ---------- */
  function candleHTML() {
    return '<i class="halo"></i><i class="fl"><i class="flame">' + FLAME + '</i></i><i class="wick"></i><i class="wax"></i>';
  }
  function mkCandle(kind, i, o) {
    o = o || {};
    var s = doc.createElement('span');
    s.className = 'candle k-' + kind;
    s.setAttribute('data-light', '');
    var r = rnd(i + 1), r2 = rnd(i + 40);
    var h = o.h;
    if (!h) {
      if (kind === 'taper') { h = 52 + r * 34; }
      else if (kind === 'pillar') { h = 30 + r * 44; }
      else if (kind === 'tiny') { h = 12; }
      else { h = 22 + r * 12; }
    }
    s.style.setProperty('--h', Math.round(h) + 'px');
    s.style.setProperty('--fd', (1.7 + r2 * 1.5).toFixed(2) + 's');
    s.style.setProperty('--fdl', (r * 0.9).toFixed(2) + 's');
    s.style.setProperty('--hd', (2.8 + r2 * 1.6).toFixed(2) + 's');
    s.innerHTML = candleHTML();
    return s;
  }

  var PATTERN = ['pillar', 'jar-r', 'taper', 'pillar', 'taper', 'jar-g', 'pillar', 'taper', 'jar-r', 'pillar', 'jar-g', 'taper'];
  safe(function () {
    $$('[data-sill]').forEach(function (sill, si) {
      var n = parseInt(sill.getAttribute('data-n'), 10) || 8;
      var kinds = (sill.getAttribute('data-kinds') || '').split(',').filter(Boolean);
      if (!kinds.length) { kinds = PATTERN; }
      for (var i = 0; i < n; i++) { sill.appendChild(mkCandle(kinds[(i + si) % kinds.length], i + si * 17)); }
    });
  });

  /* what to expect: each item gets its own small velita */
  safe(function () {
    $$('.bul').forEach(function (b, i) { b.appendChild(mkCandle('tiny', i + 90)); });
  });

  /* the closed nights: snuffed candles with a thread of smoke */
  safe(function () {
    $$('[data-out]').forEach(function (host) {
      var n = parseInt(host.getAttribute('data-out'), 10) || 3;
      for (var i = 0; i < n; i++) {
        var c = mkCandle('pillar', i + 60, { h: 18 });
        c.removeAttribute('data-light');
        c.className += ' out';
        c.setAttribute('aria-hidden', 'true');
        host.appendChild(c);
      }
    });
  });

  /* hours: the candle burns as tall as the night is long */
  function nightLength(t) {
    var m = /(\d{1,2})(?::\d\d)?\s*(AM|PM)\s*[–—-]\s*(\d{1,2})(?::\d\d)?\s*(AM|PM)/i.exec(t || '');
    if (!m) { return 8; }
    function h24(h, ap) { h = (+h) % 12; return ap.toUpperCase() === 'PM' ? h + 12 : h; }
    var a = h24(m[1], m[2]), b = h24(m[3], m[4]);
    if (b <= a) { b += 24; }
    return b - a;
  }
  safe(function () {
    var host = $('#nights');
    if (!host) { return; }
    var hours = NB.hours || [];
    hours.forEach(function (row, i) {
      var parts = String(row.time || '').split(/\s*[–—-]\s*/);
      var col = doc.createElement('div');
      col.className = 'night';
      col.innerHTML =
        '<div class="wickarea"></div><div class="ledgebar"></div>' +
        '<div class="nlabel"><span class="day">' + esc(row.day) + '</span>' +
        '<span class="t1">' + esc(parts[0] || '') + '</span>' +
        (parts[1] ? '<span class="t2">to ' + esc(parts[1]) + '</span>' : '') + '</div>';
      var len = nightLength(row.time);
      col.firstChild.appendChild(mkCandle('pillar', i + 120, { h: 34 + len * 11 }));
      host.appendChild(col);
    });
    var cl = $('#closedLine');
    if (cl) { cl.textContent = NB.closedLine || ''; }
  });

  /* ---------- the street: windows that light up ---------- */
  safe(function () {
    var g = $('#streetG');
    if (!g) { return; }
    var B = [{ x: 0, w: 92, h: 96 }, { x: 96, w: 70, h: 122 }, { x: 170, w: 104, h: 84 }, { x: 278, w: 66, h: 134 },
             { x: 348, w: 96, h: 104 }, { x: 448, w: 76, h: 118 }, { x: 528, w: 72, h: 90 }];
    var out = '', n = 0;
    B.forEach(function (b, bi) {
      var top = 160 - b.h;
      out += '<rect x="' + b.x + '" y="' + top + '" width="' + b.w + '" height="' + b.h + '" fill="#0a1912" stroke="rgba(246,236,216,.09)"/>';
      out += '<rect x="' + (b.x - 2) + '" y="' + top + '" width="' + (b.w + 4) + '" height="5" fill="#10281b"/>';
      var cols = Math.max(2, Math.floor((b.w - 12) / 22)), rows = Math.floor((b.h - 22) / 30), sp = (b.w - 12) / cols;
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          n++;
          var wx = b.x + 6 + c * sp + (sp - 11) / 2, wy = top + 16 + r * 30;
          var q = rnd(n + bi * 9);
          var tone = q < 0.2 ? ' wr' : (q < 0.4 ? ' wg' : '');
          out += '<rect class="win' + tone + '" x="' + wx.toFixed(1) + '" y="' + wy + '" width="11" height="16" rx="1.5" style="--wd:' +
            (3 + rnd(n * 3) * 4).toFixed(1) + 's;--wl:' + (rnd(n * 5) * 1.5).toFixed(2) + 's"/>';
        }
      }
    });
    out += '<rect x="0" y="160" width="600" height="10" fill="#0d2217"/>';
    out += '<path d="M0 18Q300 70 600 18" fill="none" stroke="rgba(246,236,216,.35)" stroke-width="1"/>';
    for (var i = 1; i <= 7; i++) {
      var t = i / 8, x = 600 * t, y = (1 - t) * (1 - t) * 18 + 2 * (1 - t) * t * 70 + t * t * 18;
      var cls = i % 2 ? 'sl-r' : 'sl-g';
      out += '<circle class="' + cls + ' sl-h" cx="' + x.toFixed(1) + '" cy="' + (y + 8).toFixed(1) + '" r="15"/>';
      out += '<ellipse class="' + cls + '" cx="' + x.toFixed(1) + '" cy="' + (y + 8).toFixed(1) + '" rx="5.5" ry="7.5"/>';
    }
    g.innerHTML = out;
  });

  /* ---------- lighting engine ---------- */
  var tallyEls = $$('[data-tally]');
  var tallyPill = $('#tally');
  var lastLit = 0;

  function sync() {
    var all = $$('[data-light]').filter(vis);
    var lit = all.filter(function (e) { return e.classList.contains('lit'); }).length;
    tallyEls.forEach(function (t) { t.textContent = lit; });
    if (tallyPill && lit !== lastLit) {
      tallyPill.classList.remove('bump'); void tallyPill.offsetWidth; tallyPill.classList.add('bump');
    }
    lastLit = lit;
    $$('[data-pool]').forEach(function (sec) {
      var items = $$('[data-light]', sec).filter(vis);
      var l = items.filter(function (e) { return e.classList.contains('lit'); }).length;
      sec.style.setProperty('--k', items.length ? (l / items.length).toFixed(3) : '0');
    });
  }

  function light(el) {
    if (!el || el.classList.contains('lit')) { return false; }
    el.classList.add('lit');
    var b = el.querySelector('.lc-light');
    if (b) {
      b.setAttribute('aria-pressed', 'true');
      var tx = b.querySelector('.lc-txt');
      if (tx) { tx.textContent = 'Lit'; }
    }
    if (el.hasAttribute('data-light')) { sync(); }
    return true;
  }

  function lightGroup(g) {
    var items = g.hasAttribute('data-light') ? [g] : $$('[data-light]:not([data-manual]), .win', g);
    items = items.filter(vis);
    var start = parseInt(g.getAttribute('data-start'), 10) || 0;
    var step = parseInt(g.getAttribute('data-step'), 10) || 130;
    items.forEach(function (it, i) {
      if (reduce) { light(it); }
      else { setTimeout(function () { light(it); }, start + i * step); }
    });
  }

  function pluck(el) {
    el.classList.remove('pluck'); void el.offsetWidth; el.classList.add('pluck');
  }

  var cap = $('#flagCap');
  var capDefault = cap ? cap.textContent : '';
  var flagRow = $('#flagRow');
  if (flagRow) {
    ['click', 'focusin'].forEach(function (ev) {
      flagRow.addEventListener(ev, function (e) {
        var f = e.target.closest ? e.target.closest('.farol') : null;
        if (f && cap) { cap.textContent = f.getAttribute('data-name') || capDefault; }
      });
    });
    flagRow.addEventListener('mouseover', function (e) {
      var f = e.target.closest ? e.target.closest('.farol') : null;
      if (f && cap) { cap.textContent = f.getAttribute('data-name') || capDefault; }
    });
    flagRow.addEventListener('mouseleave', function () { if (cap) { cap.textContent = capDefault; } });
  }

  doc.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-light], .win') : null;
    if (!t) { return; }
    if (t.classList.contains('farol')) { pluck(t); }
    light(t);
  });

  /* reveal + light on scroll */
  var groups = $$('[data-lightgroup]');
  var revs = $$('.rv');
  if ('IntersectionObserver' in window) {
    var ioL = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { ioL.unobserve(e.target); lightGroup(e.target); }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
    groups.forEach(function (g) { ioL.observe(g); });
    var ioR = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); ioR.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    revs.forEach(function (r) { ioR.observe(r); });
  } else {
    groups.forEach(lightGroup);
    revs.forEach(function (r) { r.classList.add('in'); });
  }
  sync();

  var rz;
  window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(sync, 200); });

  /* ---------- pause when hidden ---------- */
  var tickFn = null, timer = null;
  function startTimer() { if (tickFn && !timer) { tickFn(); timer = setInterval(tickFn, 1000); } }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  doc.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', doc.hidden);
    if (doc.hidden) { stopTimer(); } else { startTimer(); }
  });

  /* ---------- opening status ---------- */
  function status() {
    var o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate), n = Date.now();
    if (isNaN(o)) { return { s: 'unknown' }; }
    if (n < o) { return { s: 'before', o: o, left: o - n }; }
    if (!isNaN(c) && n >= c) { return { s: 'after' }; }
    return { s: 'open' };
  }
  function fmtDate(ms) {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(ms));
    } catch (e) { return ''; }
  }

  /* ---------- page: entrance ---------- */
  if (body.getAttribute('data-page') === 'splash') {
    safe(function () {
      var row = $('#cdRow'), msg = $('#cdMsg'), msgT = $('#cdMsgT'), msgS = $('#cdMsgS'), dateEl = $('#cdDate');
      function setNum(k, v) {
        var w = $('[data-cd="' + k + '"] .lt-word');
        if (!w) { return; }
        var s = String(v);
        if (w.textContent !== s) { w.textContent = s; }
        w.classList.toggle('long', s.length > 2);
      }
      tickFn = function () {
        var st = status();
        if (st.s === 'before') {
          var t = Math.floor(st.left / 1000);
          setNum('d', Math.floor(t / 86400));
          setNum('h', Math.floor(t % 86400 / 3600));
          setNum('m', Math.floor(t % 3600 / 60));
          setNum('s', t % 60);
          if (row) { row.hidden = false; }
          if (msg) { msg.hidden = true; }
          if (dateEl) { dateEl.hidden = false; $('.when', dateEl).textContent = fmtDate(st.o); }
        } else if (st.s === 'open' || st.s === 'after') {
          if (row) { row.hidden = true; }
          if (dateEl) { dateEl.hidden = true; }
          if (msg) {
            msg.hidden = false;
            if (msgT) { msgT.textContent = st.s === 'open' ? 'Now Open' : 'See you next Navidad'; }
            if (msgS) { msgS.textContent = st.s === 'open' ? 'La casa is lit. Come in.' : 'The candles are resting.'; }
          }
        } else {
          if (row) { row.hidden = true; }
          if (dateEl) { dateEl.hidden = true; }
        }
      };
      startTimer();
    });
  }

  /* ---------- page: home ---------- */
  if (body.getAttribute('data-page') === 'home') {
    /* nav */
    safe(function () {
      var nav = $('#nav'), burger = $('#burger');
      if (!nav || !burger) { return; }
      function setMenu(o) {
        nav.classList.toggle('open', o);
        burger.setAttribute('aria-expanded', o ? 'true' : 'false');
        burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
      }
      burger.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
      $$('#panel a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
      doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); } });
      doc.addEventListener('click', function (e) { if (nav.classList.contains('open') && !nav.contains(e.target)) { setMenu(false); } });
    });

    /* opening line in the hero */
    safe(function () {
      var el = $('#openLine');
      if (!el) { return; }
      tickFn = function () {
        var st = status();
        if (st.s === 'before') { el.textContent = 'Opening night: ' + fmtDate(st.o); }
        else if (st.s === 'open') { el.textContent = 'Now Open'; }
        else if (st.s === 'after') { el.textContent = 'See you next Navidad'; }
        else { el.textContent = ''; }
      };
      startTimer();
    });

    /* reserve buttons */
    safe(function () {
      $$('[data-action]').forEach(function (a) {
        var act = a.getAttribute('data-action');
        var card = a.closest ? a.closest('.lcard') : null;
        var soon = card ? $('.soon', card) : null;
        if (act === 'reserve') {
          if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); }
          return;
        }
        if (act === 'table' || act === 'package') {
          if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
        } else if (act === 'large' || act === 'inquire') {
          if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry')); return; }
        }
        if (act === 'inquire') { return; } /* default href scrolls to #reserve */
        a.addEventListener('click', function (e) {
          e.preventDefault();
          if (soon) {
            soon.hidden = false;
            soon.textContent = act === 'large' ? 'Inquiries open soon. We will light the way.' : 'Reservations open soon. We will light the way.';
          }
        });
      });
    });

    /* location facts from config */
    safe(function () {
      var v = $('#venue'), a = $('#addr'), b = $('#locBadges'), btns = $('#locBtns'), ig = $('#igLink');
      if (v) { v.innerHTML = NB.venue ? 'Hosted at <strong>' + esc(NB.venue) + '</strong>.' : 'Venue details coming soon.'; }
      if (a) { a.textContent = NB.address || 'Address coming soon'; }
      if (b) {
        var h = '';
        if (NB.area) { h += '<li>' + esc(NB.area) + '</li>'; }
        h += '<li>Neighborhood and transit coming soon</li>';
        b.innerHTML = h;
      }
      if (btns) {
        if (NB.mapsQuery) {
          var q = encodeURIComponent(NB.mapsQuery);
          btns.innerHTML =
            '<a class="btn btn-line" href="https://maps.apple.com/?q=' + q + '" target="_blank" rel="noopener">Apple Maps</a>' +
            '<a class="btn btn-line" href="https://www.google.com/maps/search/?api=1&query=' + q + '" target="_blank" rel="noopener">Google Maps</a>';
        } else { btns.hidden = true; }
      }
      if (ig) {
        if (NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.textContent = 'Instagram'; }
        else { ig.hidden = true; }
      }
    });
  }
})();
