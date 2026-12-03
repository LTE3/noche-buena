/* Noche Buena x040: shop window. Shared by the entrance and home pages. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document;
  var root = doc.documentElement;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var assets = doc.body.getAttribute('data-assets') || '';
  window.__nbok = 1;

  /* ---------- flags (home): rebuilt from config ---------- */
  var flagBox = $('[data-flags]');
  if (flagBox && NB.flags && NB.flags.length) {
    flagBox.innerHTML = '';
    var cut = Math.ceil(NB.flags.length / 2);
    [NB.flags.slice(0, cut), NB.flags.slice(cut)].forEach(function (grp) {
      var row = doc.createElement('div');
      row.className = 'string';
      grp.forEach(function (f) {
        var fig = doc.createElement('figure');
        fig.className = 'flag';
        var im = doc.createElement('img');
        im.src = assets + 'flags/' + f.code + '.' + f.ext;
        im.alt = f.name; im.width = 60; im.height = 40;
        fig.appendChild(im); row.appendChild(fig);
      });
      flagBox.appendChild(row);
    });
  }

  /* ---------- countdown ---------- */
  var openAt = new Date(NB.openingDate || 0).getTime();
  var closeAt = new Date(NB.closingDate || 0).getTime();
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function setText(sel, v) { $$(sel).forEach(function (e) { e.textContent = v; }); }
  var dateStr = '';
  try {
    dateStr = new Date(openAt).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  } catch (e) { dateStr = ''; }
  setText('[data-opendate]', dateStr ? '• ' + dateStr : '');
  var lastState = '';
  function tick() {
    var now = Date.now();
    var st = now < openAt ? 'before' : (now < closeAt ? 'open' : 'after');
    if (st !== lastState) {
      lastState = st;
      $$('[data-when]').forEach(function (e) { e.hidden = e.getAttribute('data-when') !== st; });
      root.setAttribute('data-state', st);
      updateSign();
    }
    var s = Math.max(0, Math.floor((openAt - now) / 1000));
    setText('[data-cd="d"]', pad(Math.floor(s / 86400)));
    setText('[data-cd="h"]', pad(Math.floor(s % 86400 / 3600)));
    setText('[data-cd="m"]', pad(Math.floor(s % 3600 / 60)));
    setText('[data-cd="s"]', pad(s % 60));
  }

  /* ---------- hours + open sign ---------- */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function nyNow() {
    var o = {};
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
    } catch (e) { return { day: '', min: 0 }; }
    return { day: o.weekday, min: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
  }
  function parseRange(s) {
    var m = /(\d+)(?::(\d+))?\s*(AM|PM)\D+(\d+)(?::(\d+))?\s*(AM|PM)/i.exec(s || '');
    if (!m) return null;
    function mn(h, mi, ap) { var x = parseInt(h, 10) % 12; if (/p/i.test(ap)) x += 12; return x * 60 + (parseInt(mi, 10) || 0); }
    return { a: mn(m[1], m[2], m[3]), b: mn(m[4], m[5], m[6]) };
  }
  function isOpenNow() {
    var n = nyNow(), hrs = NB.hours || [], yest = DAYS[(DAYS.indexOf(n.day) + 6) % 7];
    for (var i = 0; i < hrs.length; i++) {
      var r = parseRange(hrs[i].time); if (!r) continue;
      var end = r.b <= r.a ? r.b + 1440 : r.b;
      if (hrs[i].day === n.day && n.min >= r.a && n.min < end) return true;
      if (hrs[i].day === yest && end > 1440 && n.min < end - 1440) return true;
    }
    return false;
  }
  var hoursEl = $('[data-hours]');
  if (hoursEl) {
    var today = nyNow().day;
    (NB.hours || []).forEach(function (h) {
      var li = doc.createElement('li');
      if (h.day === today) li.className = 'today';
      var d = doc.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var t = doc.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(t); hoursEl.appendChild(li);
    });
  }
  setText('[data-closed]', NB.closedLine || '');
  var sign = $('#sign');
  function updateSign() {
    if (!sign) return;
    var main = $('[data-sign-main]', sign), sub = $('[data-sign-sub]', sign);
    var st = root.getAttribute('data-state');
    var open = st === 'open' && isOpenNow();
    sign.classList.toggle('is-open', open);
    if (!main || !sub) return;
    if (open) { main.textContent = 'Abierto'; sub.textContent = 'Come on in, we are open'; }
    else if (st === 'before') { main.textContent = 'Cerrado'; sub.textContent = dateStr ? 'Opening night ' + dateStr : 'Opening night soon'; }
    else if (st === 'after') { main.textContent = 'Cerrado'; sub.textContent = 'See you next Navidad'; }
    else { main.textContent = 'Cerrado'; sub.textContent = 'Back Thursday evening'; }
  }
  if (sign) {
    sign.addEventListener('click', function () {
      sign.classList.remove('swing-on'); void sign.offsetWidth; sign.classList.add('swing-on');
    });
  }

  /* ---------- reserve + inquire + maps ---------- */
  function showSoon(a, e) {
    var card = a.closest('[data-card]');
    var n = card ? $('.soon', card) : null;
    if (n) { e.preventDefault(); n.hidden = false; }
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
    else { a.setAttribute('href', '#reserve'); if (a.closest('[data-card]')) a.addEventListener('click', function (e) { showSoon(a, e); }); }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event at Noche Buena'));
    else { a.setAttribute('href', '#reserve'); a.addEventListener('click', function (e) { showSoon(a, e); }); }
  });
  var pk = $('[data-package-list]');
  if (pk && NB.packageIncludes && NB.packageIncludes.length) {
    pk.innerHTML = '';
    NB.packageIncludes.forEach(function (t) { var li = doc.createElement('li'); li.textContent = t; pk.appendChild(li); });
  }
  setText('[data-venue]', NB.venue || '');
  setText('[data-address]', NB.address || '');
  setText('[data-area]', NB.area || '');
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    $$('[data-maps]').forEach(function (a) {
      a.href = a.getAttribute('data-maps') === 'apple' ? 'https://maps.apple.com/?q=' + q : 'https://www.google.com/maps/search/?api=1&query=' + q;
      a.hidden = false;
    });
  }
  if (NB.instagram) {
    $$('[data-ig]').forEach(function (a) { a.href = 'https://instagram.com/' + NB.instagram; a.hidden = false; });
  }

  /* ---------- menu ---------- */
  var nav = $('.nav'), burger = $('#menuBtn');
  function setMenu(o) {
    if (!nav || !burger) return;
    nav.classList.toggle('open', o);
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- scroll reveal ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    rv.forEach(function (e) { io.observe(e); });
  } else { rv.forEach(function (e) { e.classList.add('in'); }); }

  /* ---------- signature: breath on the glass ---------- */
  function fogInit(cv) {
    var ctx = cv.getContext && cv.getContext('2d');
    if (!ctx) return;
    var w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var last = null, until = 0, raf = 0, frame = 0, wiped = false;
    function paint() {
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      var g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#4d0e1c'); g.addColorStop(1, '#2c0710');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,225,215,.07)';
      for (var i = 0; i < 160; i++) {
        ctx.beginPath(); ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 2.2 + 0.4, 0, 6.2832); ctx.fill();
      }
      var hz = ctx.createRadialGradient(w / 2, h * 0.55, 10, w / 2, h * 0.55, Math.max(w, h) * 0.6);
      hz.addColorStop(0, 'rgba(255,230,220,.14)'); hz.addColorStop(1, 'rgba(255,230,220,0)');
      ctx.fillStyle = hz; ctx.fillRect(0, 0, w, h);
    }
    function size() {
      var r = cv.getBoundingClientRect();
      var nw = Math.round(r.width), nh = Math.round(r.height);
      if (!nw || !nh || (Math.abs(nw - w) < 3 && Math.abs(nh - h) < 120 && w)) return;
      w = nw; h = nh;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint();
    }
    function markWiped() {
      if (wiped) return; wiped = true; root.classList.add('wiped');
    }
    function wipe(x, y) {
      if (!w) return;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      var sx = last ? last.x : x, sy = last ? last.y : y;
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 58;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(x + 0.01, y); ctx.stroke();
      ctx.strokeStyle = '#000'; ctx.lineWidth = 42;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(x + 0.01, y); ctx.stroke();
      last = { x: x, y: y };
      until = performance.now() + 9000;
      if (!raf && !doc.hidden) raf = requestAnimationFrame(loop);
    }
    function loop(now) {
      raf = 0;
      if (doc.hidden) return;
      frame++;
      if (frame % 2 === 0) {
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.03;
        ctx.fillStyle = '#3a0a14'; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1;
      }
      if (now < until) raf = requestAnimationFrame(loop);
    }
    doc.addEventListener('visibilitychange', function () {
      if (!doc.hidden && performance.now() < until && !raf) raf = requestAnimationFrame(loop);
    });
    function rel(cx, cy) { var r = cv.getBoundingClientRect(); return { x: cx - r.left, y: cy - r.top }; }
    cv.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var p = rel(e.clientX, e.clientY); wipe(p.x, p.y); markWiped();
    });
    cv.addEventListener('pointerleave', function () { last = null; });
    function touch(e) {
      var t = e.touches && e.touches[0]; if (!t) return;
      var p = rel(t.clientX, t.clientY); wipe(p.x, p.y); markWiped();
    }
    cv.addEventListener('touchstart', function (e) { last = null; touch(e); }, { passive: true });
    cv.addEventListener('touchmove', touch, { passive: true });
    cv.addEventListener('touchend', function () { last = null; }, { passive: true });
    size();
    window.addEventListener('resize', size);
    // a first swipe, so people see what the glass does
    setTimeout(function () {
      if (wiped || !w) return;
      var pts = [], n = 22;
      for (var i = 0; i <= n; i++) {
        var t = i / n;
        pts.push({ x: w * (0.14 + 0.72 * t), y: h * (0.52 + 0.1 * Math.sin(t * 6.2832 * 1.2)) });
      }
      var k = 0;
      last = null;
      (function step() {
        if (k >= pts.length || wiped) { last = null; return; }
        wipe(pts[k].x, pts[k].y); k++;
        setTimeout(step, 28);
      })();
    }, 1300);
  }
  if (!RM) { $$('canvas[data-fog]').forEach(fogInit); }

  tick();
  setInterval(tick, 1000);
  root.classList.add('ready');
})();
