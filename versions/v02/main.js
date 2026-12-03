/* Noche Buena v02 "Medianoche": a clock running to midnight. Vanilla JS, no deps. */
(function () {
  'use strict';
  window.__nbOK = true;

  var NB = window.NB || {};
  var doc = document, root = doc.documentElement;
  var PAGE = (doc.body && doc.body.getAttribute('data-page')) || '';
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function rot(el, deg) { el.style.transform = 'rotate(' + deg.toFixed(2) + 'deg)'; }
  function pt(r, deg) { var a = deg * Math.PI / 180; return [r * Math.sin(a), -r * Math.cos(a)]; }

  /* ------------------------------------------------------------------
     Art: the big dial (bezel, garland, face, numerals, hands)
  ------------------------------------------------------------------ */
  function dialSVG(uid) {
    var i, p, q, s = '<svg class="dial-svg" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">';
    s += '<defs>' +
      '<linearGradient id="' + uid + 'bz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8424A"/><stop offset=".5" stop-color="#A3151F"/><stop offset="1" stop-color="#5A0A11"/></linearGradient>' +
      '<radialGradient id="' + uid + 'fc" cx=".5" cy=".36" r=".78"><stop offset="0" stop-color="#27785A"/><stop offset=".6" stop-color="#0F3D2E"/><stop offset="1" stop-color="#05201A"/></radialGradient>' +
      '</defs>';
    s += '<circle r="100" fill="url(#' + uid + 'bz)"/>';
    s += '<circle r="99.1" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".8"/>';
    s += '<circle r="90" fill="none" stroke="#F5E8D0" stroke-opacity=".6" stroke-width=".7" stroke-dasharray="1.2 2.4"/>';
    s += '<circle r="80.6" fill="#2a0508"/>';
    s += '<circle r="79" fill="url(#' + uid + 'fc)"/>';
    s += '<circle r="78" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="2.4"/>';
    s += '<path d="M-52 -46 A70 70 0 0 1 24 -68" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="3" stroke-linecap="round"/>';
    var major = '', minor = '';
    for (i = 0; i < 60; i++) {
      p = pt(i % 5 ? 74 : 69, i * 6); q = pt(77, i * 6);
      var seg = 'M' + p[0].toFixed(2) + ' ' + p[1].toFixed(2) + 'L' + q[0].toFixed(2) + ' ' + q[1].toFixed(2);
      if (i % 5) minor += seg; else major += seg;
    }
    s += '<path d="' + minor + '" stroke="#F5E8D0" stroke-opacity=".55" stroke-width=".7" fill="none"/>';
    s += '<path d="' + major + '" stroke="#F5E8D0" stroke-width="1.7" stroke-linecap="round" fill="none"/>';
    for (i = 1; i <= 12; i++) {
      p = pt(61, i * 30);
      s += '<text class="num" x="' + p[0].toFixed(2) + '" y="' + p[1].toFixed(2) + '" dy=".35em" text-anchor="middle">' + i + '</text>';
    }
    /* the star of midnight on the bezel at 12 */
    s += '<g class="star12" transform="translate(0 -90)"><circle r="9.5" fill="#fff" opacity=".16"/>' +
      '<path d="M0 -8.8L2 -2 8.8 0 2 2 0 8.8-2 2-8.8 0-2-2Z" fill="#F5E8D0"/></g>';
    /* hands */
    var hh = 'M0 -46L3.6 -8 2.6 9-2.6 9-3.6-8Z', mh = 'M0 -68L2.9 -8 2.2 10-2.2 10-2.9-8Z';
    s += '<g class="hand" data-hand="h"><path d="' + hh + '" transform="translate(1.8 2.6)" fill="#000" opacity=".3"/><path d="' + hh + '" fill="#F5E8D0"/><path d="M0 -40L0 -10" stroke="#C3202B" stroke-width="1.4" stroke-linecap="round"/></g>';
    s += '<g class="hand" data-hand="m"><path d="' + mh + '" transform="translate(1.8 2.6)" fill="#000" opacity=".3"/><path d="' + mh + '" fill="#F5E8D0"/><path d="M0 -62L0 -10" stroke="#C3202B" stroke-width="1.2" stroke-linecap="round"/></g>';
    s += '<g class="hand sec" data-hand="s"><line x1="0" y1="20" x2="0" y2="-73" stroke="#FF4D57" stroke-width="1.1" stroke-linecap="round"/><circle cy="-60" r="3.3" fill="none" stroke="#FF4D57" stroke-width="1.1"/><circle r="3.6" fill="#FF4D57"/></g>';
    s += '<circle r="4.4" fill="#F5E8D0"/><circle r="1.7" fill="#C3202B"/>';
    return s + '</svg>';
  }

  /* nine flags at nine of the hour marks, tilted a little like bunting */
  function flagsHTML(path, interactive) {
    var f = NB.flags || [], n = f.length || 1, out = '';
    f.forEach(function (fl, i) {
      var a = (20 + i * (360 / n)) * Math.PI / 180;
      var x = 50 + 45 * Math.sin(a), y = 50 - 45 * Math.cos(a);
      var tilt = ((i * 37) % 7) - 3;
      var tag = interactive ? 'button type="button" data-flag="' + fl.name + '"' : 'span';
      var end = interactive ? 'button' : 'span';
      out += '<' + tag + ' class="flag" style="left:' + x.toFixed(2) + '%;top:' + y.toFixed(2) + '%;--r:' + tilt + 'deg;--n:' + i + '">' +
        '<span class="flag-in"><img src="' + path + fl.code + '.' + fl.ext + '" alt="' + fl.name + '" width="60" height="40" decoding="async"></span></' + end + '>';
    });
    return out;
  }

  /* small round clocks: nav, timeline markers, ticket stubs */
  function miniSVG(withSec) {
    var i, p, q, s = '<svg class="mini" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">';
    s += '<circle r="48" fill="#A3151F"/><circle r="48" fill="none" stroke="#F5E8D0" stroke-opacity=".55" stroke-width="1.6"/><circle r="39" fill="#0F3D2E"/>';
    for (i = 0; i < 12; i++) {
      p = pt(i % 3 ? 32 : 28, i * 30); q = pt(36, i * 30);
      s += '<path d="M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'L' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + '" stroke="#F5E8D0" stroke-width="' + (i % 3 ? 2 : 4) + '" stroke-linecap="round"/>';
    }
    s += '<g class="hand st" data-mh="h"><line y1="4" y2="-21" stroke="#F5E8D0" stroke-width="6" stroke-linecap="round"/></g>';
    s += '<g class="hand st" data-mh="m"><line y1="5" y2="-31" stroke="#F5E8D0" stroke-width="4" stroke-linecap="round"/></g>';
    if (withSec) s += '<g class="hand sec" data-hand="s"><line y1="9" y2="-33" stroke="#FF4D57" stroke-width="2" stroke-linecap="round"/></g>';
    return s + '<circle r="4.6" fill="#F5E8D0"/><circle r="1.8" fill="#C3202B"/></svg>';
  }

  /* ------------------------------------------------------------------
     Build the art into the page
  ------------------------------------------------------------------ */
  var liveH = [], liveM = [], needles = [], secs = [], flagCap = null, flagSel = null;

  $$('[data-dial]').forEach(function (el, k) {
    var inter = el.hasAttribute('data-interactive');
    el.innerHTML = dialSVG('d' + k) + '<div class="flags">' + flagsHTML(el.getAttribute('data-flags') || '', inter) + '</div>';
  });
  $$('[data-mini]').forEach(function (el) {
    var live = el.hasAttribute('data-live');
    el.innerHTML = miniSVG(live);
  });

  $$('[data-hand]').forEach(function (g) {
    var r = g.getAttribute('data-hand');
    if (r === 'h') liveH.push(g); else if (r === 'm') liveM.push(g); else if (r === 's') secs.push(g);
  });
  $$('[data-mini][data-live] [data-mh]').forEach(function (g) {
    if (g.getAttribute('data-mh') === 'h') liveH.push(g); else liveM.push(g);
  });
  $$('[data-mini][data-live] .hand.st').forEach(function (g) { g.classList.remove('st'); });

  /* ------------------------------------------------------------------
     Second hand: really ticks, in step with the wall clock
  ------------------------------------------------------------------ */
  var startSec = Math.floor(Date.now() / 1000), tmr = null;
  function tickSecs() {
    var s = Math.floor(Date.now() / 1000);
    var deg = (startSec % 60) * 6 + (s - startSec) * 6;
    for (var i = 0; i < secs.length; i++) rot(secs[i], deg);
  }

  /* ------------------------------------------------------------------
     Countdown (splash dial and home chip)
  ------------------------------------------------------------------ */
  function nyFormat(ms) {
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }).formatToParts(new Date(ms));
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      return o.weekday + ', ' + o.month + ' ' + o.day + ' • ' + o.hour + ':' + o.minute + ' ' + (o.dayPeriod || '');
    } catch (e) { return ''; }
  }
  function nyHour(ms) {
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date(ms));
      var o = {}; parts.forEach(function (p) { o[p.type] = +p.value; });
      return (o.hour % 24) + (o.minute || 0) / 60;
    } catch (e) { return 17; }
  }
  var openMs = Date.parse(NB.openingDate), closeMs = Date.parse(NB.closingDate);
  var cdWrap = $('[data-cd-wrap]'), cdState = $('[data-cd-state]'), cdLabel = $('[data-cd-label]'), cdDate = $('[data-cd-date]'), cdChip = $('[data-cd-chip]');
  var cdNums = {}; $$('[data-cd]').forEach(function (n) { cdNums[n.getAttribute('data-cd')] = n; });
  var lastChip = '', dateSet = false;
  function setTxt(el, v) { if (el && el.textContent !== v) el.textContent = v; }
  function updateCountdown() {
    if (!(cdWrap || cdChip)) return;
    var now = Date.now(), mode = 'before';
    if (!isNaN(openMs) && now >= openMs) mode = (!isNaN(closeMs) && now >= closeMs) ? 'after' : 'open';
    if (mode === 'before') {
      var diff = isNaN(openMs) ? 0 : Math.max(0, Math.floor((openMs - now) / 1000));
      var d = Math.floor(diff / 86400), h = Math.floor(diff % 86400 / 3600), m = Math.floor(diff % 3600 / 60), s = diff % 60;
      if (cdWrap) cdWrap.hidden = false;
      if (cdState) cdState.hidden = true;
      setTxt(cdNums.d, pad2(d)); setTxt(cdNums.h, pad2(h)); setTxt(cdNums.m, pad2(m)); setTxt(cdNums.s, pad2(s));
      setTxt(cdLabel, 'Opening Night');
      if (cdDate && !dateSet) { cdDate.textContent = nyFormat(openMs); dateSet = true; }
      setTxt(cdChip, 'Opens in ' + d + 'd ' + pad2(h) + 'h ' + pad2(m) + 'm');
    } else {
      var msg = mode === 'open' ? 'Now Open' : 'See you next Navidad';
      if (cdWrap) cdWrap.hidden = true;
      if (cdState) { cdState.hidden = false; setTxt(cdState, msg); }
      if (cdDate) cdDate.hidden = true;
      setTxt(cdLabel, mode === 'open' ? 'Feliz Navidad' : 'Hasta pronto');
      setTxt(cdChip, msg);
    }
  }

  /* one loop for seconds + countdown, aligned to the wall clock, asleep when hidden */
  function loop() {
    tickSecs(); updateCountdown();
    tmr = setTimeout(loop, 1000 - (Date.now() % 1000) + 8);
  }
  doc.addEventListener('visibilitychange', function () {
    clearTimeout(tmr);
    if (!doc.hidden) loop();
  });
  loop();

  /* ------------------------------------------------------------------
     SPLASH: hands rest at opening time, nothing else to do
  ------------------------------------------------------------------ */
  var skyNight = $('[data-sky-night]'), skyStars = $('[data-sky-stars]'), skyGlow = $('[data-sky-glow]');
  function setSky(p) {
    if (skyNight) skyNight.style.opacity = p.toFixed(3);
    if (skyStars) skyStars.style.opacity = Math.min(1, p * 1.5).toFixed(3);
    if (skyGlow) skyGlow.style.opacity = (1 - p).toFixed(3);
  }
  if (PAGE === 'splash') {
    var oh = isNaN(openMs) ? 17 : nyHour(openMs);
    liveH.forEach(function (g) { rot(g, (oh % 12) * 30); });
    liveM.forEach(function (g) { rot(g, (oh % 1) * 360); });
    setSky(.3);
    return;
  }

  /* ------------------------------------------------------------------
     HOME
  ------------------------------------------------------------------ */
  /* facts from config */
  $$('[data-nb]').forEach(function (el) { var v = NB[el.getAttribute('data-nb')]; if (v) el.textContent = v; });
  $$('[data-reserve]').forEach(function (a) { if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = '_blank'; a.rel = 'noopener'; } });
  $$('[data-maps]').forEach(function (a) {
    if (!NB.mapsQuery) return;
    var q = encodeURIComponent(NB.mapsQuery);
    a.href = a.getAttribute('data-maps') === 'apple' ? 'https://maps.apple.com/?q=' + q : 'https://www.google.com/maps/search/?api=1&query=' + q;
    a.target = '_blank'; a.rel = 'noopener'; a.hidden = false;
  });
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + String(NB.instagram).replace(/^@/, ''); ig.target = '_blank'; ig.rel = 'noopener'; ig.hidden = false; }
  var closedEl = $('[data-closed]'); if (closedEl) closedEl.textContent = NB.closedLine || '';

  /* menu */
  var bar = $('[data-bar]'), burger = $('[data-burger]');
  function setMenu(open) {
    if (!bar || !burger) return;
    bar.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(!bar.classList.contains('open')); });
    $$('.links a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    doc.addEventListener('click', function (e) { if (bar.classList.contains('open') && !bar.contains(e.target)) setMenu(false); });
  }

  /* flags: tap one to name it */
  flagCap = $('[data-flagcap]');
  var defaultCap = flagCap ? flagCap.textContent : '';
  $$('.flag[data-flag]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (flagSel && flagSel !== b) flagSel.classList.remove('sel');
      var on = !b.classList.contains('sel');
      b.classList.toggle('sel', on); flagSel = on ? b : null;
      if (flagCap) flagCap.textContent = on ? b.getAttribute('data-flag') : defaultCap;
    });
  });

  /* reserve buttons: real link when configured, otherwise an honest inline state */
  function reserveScroll() {
    var r = $('#reserve'); if (r) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  $$('[data-act]').forEach(function (b) {
    var act = b.getAttribute('data-act'), booking = act === 'table' || act === 'package';
    if (booking && NB.reserveUrl) { b.href = NB.reserveUrl; b.target = '_blank'; b.rel = 'noopener'; return; }
    if (!booking && NB.email) { b.href = 'mailto:' + NB.email; return; }
    b.addEventListener('click', function (e) {
      e.preventDefault();
      if (act === 'inquire-away') { reserveScroll(); return; }
      var soon = b.parentNode && b.parentNode.querySelector('.soon');
      if (soon) soon.hidden = !soon.hidden;
    });
  });

  /* ---------- the 24 hour dial of opening hours ---------- */
  function parseTimes(str) {
    var re = /(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/gi, out = [], r;
    while ((r = re.exec(String(str)))) {
      var h = (+r[1]) % 12; if (/pm/i.test(r[3])) h += 12;
      out.push(h + (+r[2] || 0) / 60);
    }
    return out;
  }
  function hLabel(h) { h = Math.round(h) % 24; var h12 = h % 12 || 12; return h12 + ' ' + (h >= 12 ? 'PM' : 'AM'); }
  function arcD(r, h0, h1) {
    var a = pt(r, h0 / 24 * 360), b = pt(r, h1 / 24 * 360), large = (h1 - h0) / 24 * 360 > 180 ? 1 : 0;
    return 'M' + a[0].toFixed(2) + ' ' + a[1].toFixed(2) + 'A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + b[0].toFixed(2) + ' ' + b[1].toFixed(2);
  }
  var h24 = $('[data-h24]'), h24Needles = [];
  if (h24) {
    var days = NB.hours || [], svg = '<svg viewBox="-110 -110 220 220" aria-hidden="true" focusable="false">', hi, p2, q2;
    var rows = [], minS = 99, maxE = 0;
    svg += '<circle r="106" fill="rgba(4,18,13,.55)" stroke="rgba(245,232,208,.25)" stroke-width="1"/>';
    for (hi = 0; hi < 24; hi++) {
      p2 = pt(hi % 3 ? 99 : 96, hi * 15); q2 = pt(103, hi * 15);
      svg += '<path class="tick' + (hi % 3 ? '' : ' big') + '" d="M' + p2[0].toFixed(2) + ' ' + p2[1].toFixed(2) + 'L' + q2[0].toFixed(2) + ' ' + q2[1].toFixed(2) + '"/>';
    }
    ['12a', '3a', '6a', '9a', '12p', '3p', '6p', '9p'].forEach(function (t, k) {
      var c = pt(89, k * 45);
      svg += '<text x="' + c[0].toFixed(2) + '" y="' + c[1].toFixed(2) + '" dy=".35em" text-anchor="middle">' + t + '</text>';
    });
    days.forEach(function (d, i) {
      var tt = parseTimes(d.time), r = 77 - i * 12;
      if (tt.length < 2) return;
      var s0 = tt[0], e0 = tt[1]; if (e0 <= s0) e0 += 24;
      minS = Math.min(minS, s0); maxE = Math.max(maxE, e0);
      svg += '<circle class="track" r="' + r + '"/>';
      svg += '<path class="arc a1" data-i="' + i + '" d="' + arcD(r, s0, Math.min(e0, 24)) + '"/>';
      if (e0 > 24) svg += '<path class="arc a2" data-i="' + i + '" d="' + arcD(r, 0, e0 - 24) + '"/>';
      var lp = pt(r, 16.1 / 24 * 360);
      svg += '<text class="dname" x="' + lp[0].toFixed(2) + '" y="' + lp[1].toFixed(2) + '" dy=".35em" text-anchor="middle">' + String(d.day).slice(0, 3) + '</text>';
    });
    svg += '<g class="hand needle-g" data-needle><line y1="6" y2="-88" stroke="#FF4D57" stroke-width="1.6" stroke-linecap="round"/><circle cy="-88" r="3.2" fill="#FF4D57"/></g><circle r="3" fill="#FF4D57"/>';
    svg += '</svg>';
    var center = minS < 99 ? '<div class="h24-c"><small>Open</small><b>' + hLabel(minS) + '</b><small>until ' + hLabel(maxE) + '</small></div>' : '';
    h24.innerHTML = svg + center;
    needles = $$('[data-needle]', h24);

    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { }
    var list = $('[data-hours-list]');
    if (list) {
      days.forEach(function (d, i) {
        var li = doc.createElement('li'), btn = doc.createElement('button');
        btn.type = 'button'; btn.setAttribute('aria-pressed', 'false'); btn.setAttribute('data-i', i);
        var dn = doc.createElement('span'); dn.className = 'dn'; dn.textContent = d.day;
        if (d.day === today) { var tg = doc.createElement('span'); tg.className = 'tonight'; tg.textContent = 'Tonight'; dn.appendChild(tg); }
        var tm = doc.createElement('span'); tm.className = 'tm'; tm.textContent = d.time;
        btn.appendChild(dn); btn.appendChild(tm); li.appendChild(btn); list.appendChild(li); rows.push(btn);
      });
      rows.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var on = btn.getAttribute('aria-pressed') !== 'true';
          rows.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
          if (on) btn.setAttribute('aria-pressed', 'true');
          $$('.arc', h24).forEach(function (a) { a.classList.toggle('dim', on && a.getAttribute('data-i') !== btn.getAttribute('data-i')); });
        });
      });
    }
  }

  /* ---------- the night advances with the scroll ---------- */
  var anchors = [[0, 16], [1e9, 26.6]], tl = $('[data-timeline]'), railFill = $('[data-railfill]'), clockTxt = $('[data-nightclock]');
  var tlTop = 0, tlH = 1, lastTxt = '', struck = false, starEls = $$('.star12'), midHead = $('.mid-head');

  function measure() {
    var vh = window.innerHeight, sy = window.pageYOffset, docH = Math.max(root.scrollHeight, doc.body.scrollHeight);
    var pts = [[0, 16]];
    $$('[data-hour]').forEach(function (el) { pts.push([el.getBoundingClientRect().top + sy, parseFloat(el.getAttribute('data-hour'))]); });
    pts.push([docH - vh * .55, 26.6]);
    for (var i = 1; i < pts.length; i++) if (pts[i][0] <= pts[i - 1][0]) pts[i][0] = pts[i - 1][0] + 1;
    anchors = pts;
    if (tl) { var r = tl.getBoundingClientRect(); tlTop = r.top + sy; tlH = r.height; }
  }
  function timeAt(y) {
    for (var i = 1; i < anchors.length; i++) {
      if (y <= anchors[i][0]) {
        var a = anchors[i - 1], b = anchors[i];
        return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]);
      }
    }
    return anchors[anchors.length - 1][1];
  }
  function clockText(t) {
    var h24v = Math.floor(t) % 24, m = Math.floor((t % 1) * 60);
    return (h24v % 12 || 12) + ':' + pad2(m) + ' ' + (h24v >= 12 ? 'PM' : 'AM');
  }
  function render() {
    var vh = window.innerHeight, sy = window.pageYOffset;
    var off = vh * .45 * Math.min(1, sy / (vh * .45));
    var y = sy + off, t = timeAt(y), i;
    var hd = (t % 12) * 30, md = (t % 1) * 360;
    for (i = 0; i < liveH.length; i++) rot(liveH[i], hd);
    for (i = 0; i < liveM.length; i++) rot(liveM[i], md);
    for (i = 0; i < needles.length; i++) rot(needles[i], (t % 24) / 24 * 360);
    setSky(clamp((t - 16.5) / 9, 0, 1));
    var mid = t >= 23.7 && t <= 24.8;
    root.classList.toggle('midnight', mid);
    for (i = 0; i < starEls.length; i++) starEls[i].style.opacity = mid ? '1' : '.8';
    if (!struck && t >= 23.9 && t <= 25 && midHead) { struck = true; midHead.classList.add('struck'); }
    var txt = mid ? 'MEDIANOCHE' : clockText(t);
    if (clockTxt && txt !== lastTxt) { clockTxt.textContent = txt; lastTxt = txt; }
    if (railFill && tl) {
      var f = clamp((y - (tlTop + 46)) / Math.max(1, tlH - 106), 0, 1);
      railFill.style.transform = 'scaleY(' + f.toFixed(4) + ')';
    }
  }
  var queued = false;
  function onScroll() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; render(); }); }
  function remeasure() { measure(); render(); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', remeasure);
  window.addEventListener('load', remeasure);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(remeasure);
  remeasure();

  /* ---------- reveals, and the static clocks setting their hour ---------- */
  function setStatic(el) {
    var t = parseFloat(el.getAttribute('data-t'));
    if (isNaN(t)) return;
    $$('[data-mh]', el).forEach(function (g) {
      rot(g, g.getAttribute('data-mh') === 'h' ? (t % 12) * 30 : (t % 1) * 360);
    });
  }
  var statics = $$('[data-mini][data-t]'), reveals = $$('.reveal');
  if (!('IntersectionObserver' in window) || reduce) {
    reveals.forEach(function (el) { el.classList.add('in'); });
    statics.forEach(setStatic);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('in');
        if (el.hasAttribute('data-t')) setStatic(el);
        io.unobserve(el);
      });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
    statics.forEach(function (el) { io.observe(el); });
  }
})();
