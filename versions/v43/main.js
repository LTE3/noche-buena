/* Noche Buena v43: ornaments swing like pendulums (damped), highlights slide, one drops into its box. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var NY = 'America/New_York';

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ---------- pendulum engine ---------- */
  var all = [], raf = 0, last = 0, io = null;

  function lenOf(el) {
    var v = parseFloat(getComputedStyle(el).getPropertyValue('--len'));
    return isNaN(v) ? 30 : v;
  }
  function tune(o) { o.w0 = 5.2 / Math.sqrt((lenOf(o.el) + 52) / 100); }

  function apply(o) {
    var th = o.th;
    o.sw.style.transform = th ? 'rotate(' + th.toFixed(4) + 'rad)' : '';
    if (o.hl) o.hl.style.transform = 'translateX(' + (-th * 200).toFixed(1) + '%) rotate(-38deg)';
    if (o.hl2) o.hl2.style.transform = 'translateX(' + (th * 260).toFixed(1) + '%)';
  }

  function step(t) {
    raf = 0;
    if (document.hidden) { last = 0; return; }
    var dt = last ? Math.min((t - last) / 1000, 0.05) : 0.016;
    last = t;
    var active = false;
    for (var i = 0; i < all.length; i++) {
      var o = all[i];
      if (o.frozen || (!o.th && !o.w)) continue;
      var n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
      for (var k = 0; k < n; k++) {
        var a = -o.w0 * o.w0 * Math.sin(o.th) - 2 * o.z * o.w0 * o.w;
        o.w += a * h;
        o.th += o.w * h;
      }
      if (o.th > 1.05) { o.th = 1.05; o.w = -Math.abs(o.w) * 0.4; }
      if (o.th < -1.05) { o.th = -1.05; o.w = Math.abs(o.w) * 0.4; }
      if (Math.abs(o.th) < 0.0015 && Math.abs(o.w) < 0.012) { o.th = 0; o.w = 0; apply(o); }
      else { apply(o); active = true; }
    }
    if (active) raf = requestAnimationFrame(step); else last = 0;
  }
  function start() { if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(step); } }
  function kick(o, dw) {
    if (reduce || !o || o.frozen) return;
    o.w = clamp(o.w + dw, -5, 5);
    start();
  }

  function setup(el) {
    if (el._o) return;
    var sw = $('.sw', el);
    if (!sw) return;
    var idx = all.length;
    var o = { el: el, sw: sw, hl: $('.hl', el), hl2: $('.hl2', el), th: 0, w: 0, z: 0.1, w0: 4,
      frozen: false, seen: false, vis: false, sign: idx % 2 ? 1 : -1, k: (idx % 5) * 0.15 };
    el._o = o; all.push(o); tune(o);
    if (io) io.observe(el);

    var ball = $('.ballwrap', el) || el;
    el.addEventListener('click', function (e) {
      var r = ball.getBoundingClientRect(), rel;
      if (e.detail > 0 && r.width) rel = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1);
      else rel = (Math.random() < 0.5 ? -1 : 1) * 0.5;
      var dir = rel >= 0 ? 1 : -1;
      kick(o, rel * 2.4 + dir * 0.7);
      var p = el.previousElementSibling, n = el.nextElementSibling;
      if (p && p._o) kick(p._o, -dir * 0.7);
      if (n && n._o) kick(n._o, dir * 0.7);
      var nm = el.getAttribute('data-name'), plaque = $('#flagName');
      if (nm && plaque && plaque.textContent !== nm) {
        plaque.classList.add('swap');
        setTimeout(function () { plaque.textContent = nm; plaque.classList.remove('swap'); }, 130);
      }
    });
    ball.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'mouse') kick(o, (Math.random() < 0.5 ? -1 : 1) * 0.9);
    });
  }

  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var o = e.target._o;
        if (!o) return;
        o.vis = e.isIntersecting;
        if (e.isIntersecting && !o.seen) {
          o.seen = true;
          kick(o, (Math.random() < 0.5 ? -1 : 1) * (1.3 + Math.random() * 0.9));
        }
      });
    }, { threshold: 0.2 });
  }
  $$('.orn').forEach(setup);

  var lastY = window.pageYOffset || 0;
  window.addEventListener('scroll', function () {
    var y = window.pageYOffset || 0, dy = y - lastY;
    lastY = y;
    if (reduce || !dy) return;
    dy = clamp(dy, -60, 60);
    for (var i = 0; i < all.length; i++) {
      var o = all[i];
      if (o.vis && !o.frozen) kick(o, dy * 0.004 * o.sign * (0.7 + o.k));
    }
  }, { passive: true });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
  var rt = 0;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { all.forEach(tune); }, 150);
  });

  /* ---------- scroll reveals ---------- */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    rvs.forEach(function (el) { rio.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- facts from config ---------- */
  var openMs = Date.parse(NB.openingDate), closeMs = Date.parse(NB.closingDate);
  function phase() {
    var n = Date.now();
    if (isNaN(openMs) || n < openMs) return 'before';
    if (isNaN(closeMs) || n < closeMs) return 'open';
    return 'after';
  }
  function openText() {
    if (isNaN(openMs)) return 'Opening night coming soon';
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: NY, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(openMs));
    } catch (e) { return new Date(openMs).toDateString(); }
  }

  var reserveUrl = NB.reserveUrl || '';
  if (reserveUrl) $$('[data-reserve]').forEach(function (a) { a.setAttribute('href', reserveUrl); });
  var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
  var inq = $('#inquire');
  if (inq && mail) inq.setAttribute('href', mail);

  /* ---------- splash countdown ---------- */
  var cdWrap = $('#cdWrap');
  if (cdWrap) {
    var eD = $('#cdD'), eH = $('#cdH'), eM = $('#cdM'), eS = $('#cdS');
    var whenL = $('#whenLabel'), whenD = $('#whenDate'), nowEl = $('#nowOpen');
    var secOrn = eS ? eS.closest('.orn') : null, flip = 1;
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    var tick = function () {
      var ph = phase();
      if (ph === 'before') {
        var d = Math.max(0, openMs - Date.now()), s = Math.floor(d / 1000);
        if (eD) eD.textContent = Math.floor(s / 86400);
        if (eH) eH.textContent = pad(Math.floor(s % 86400 / 3600));
        if (eM) eM.textContent = pad(Math.floor(s % 3600 / 60));
        if (eS) eS.textContent = pad(s % 60);
        if (whenL) whenL.textContent = 'Opening Night';
        if (whenD) whenD.textContent = openText();
        if (secOrn && secOrn._o && !document.hidden) { flip = -flip; kick(secOrn._o, flip * 0.9); }
      } else {
        cdWrap.hidden = true;
        if (nowEl) { nowEl.hidden = false; nowEl.textContent = ph === 'open' ? 'Now Open' : 'See you next Navidad'; }
        if (whenL) whenL.textContent = ph === 'open' ? 'La casa is open' : 'Gracias, familia';
        if (whenD) whenD.textContent = '';
      }
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- home page ---------- */
  var status = $('#status');
  if (status) {
    var ph0 = phase();
    status.textContent = ph0 === 'before' ? 'Opens ' + openText() : (ph0 === 'open' ? 'Now Open' : 'See you next Navidad');
  }

  var burger = $('#burger'), menu = $('#menu');
  if (burger && menu) {
    var setMenu = function (open) {
      menu.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    if (window.matchMedia) {
      var mq = window.matchMedia('(min-width: 820px)');
      var onMq = function () { if (mq.matches) setMenu(false); };
      if (mq.addEventListener) mq.addEventListener('change', onMq);
    }
  }

  /* hours as ornaments */
  var hrs = $('#hrs');
  if (hrs && NB.hours && NB.hours.length) {
    var todayName = '';
    try { todayName = new Intl.DateTimeFormat('en-US', { timeZone: NY, weekday: 'long' }).format(new Date()); } catch (e) { }
    var isOpenPhase = phase() === 'open';
    var html = '<i class="rail" aria-hidden="true"></i>';
    NB.hours.forEach(function (h, i) {
      var parts = String(h.time).split(/\s*[–—-]\s*/);
      var on = isOpenPhase && h.day === todayName;
      html += '<div class="orn' + (on ? ' on' : '') + '" role="listitem" aria-label="' + esc(h.day + ' ' + h.time) + '">' +
        '<span class="sw" aria-hidden="true"><i class="thread"></i>' +
        '<span class="ballwrap"><svg class="glass" viewBox="0 0 100 130"><use href="#' + (i % 2 ? 'nbBodyWine' : 'nbBodyRed') + '"/><use href="#nbDeco"/></svg>' +
        '<span class="num sm">' + esc(String(h.day).slice(0, 3).toUpperCase()) + '</span><i class="hl"></i><i class="hl2"></i></span>' +
        '<span class="tag">' + (on ? '<em>Tonight</em>' : '') + '<b>' + esc(parts[0] || '') + '</b><span>' + (parts[1] ? 'to ' + esc(parts[1]) : '') + '</span></span>' +
        '</span></div>';
    });
    hrs.innerHTML = html;
    $$('.orn', hrs).forEach(setup);
  }
  var closed = $('#closed');
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;

  var pkg = $('#pkgList');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = NB.packageIncludes.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
  }

  var lv = $('#locVenue'), la = $('#locAddr'), lc = $('#locArea');
  if (lv && NB.venue) lv.textContent = NB.venue;
  if (la && NB.address) la.textContent = NB.address;
  if (lc && NB.area) lc.textContent = NB.area;
  var maps = $('#maps');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ma = $('#mapApple'), mg = $('#mapGoogle');
    if (ma) ma.setAttribute('href', 'https://maps.apple.com/?q=' + q);
    if (mg) mg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
    maps.hidden = false;
  }
  var ig = $('#ig');
  if (ig && NB.instagram) { ig.setAttribute('href', 'https://instagram.com/' + encodeURIComponent(NB.instagram)); ig.hidden = false; }

  /* reserve boxes: the ornament drops into its box */
  $$('.box').forEach(function (box) {
    var btn = $('.btn', box), st = $('.state', box), orn = $('.orn', box), kind = box.getAttribute('data-box');
    if (!btn) return;
    var o = orn ? orn._o : null, timer = 0;
    function drop() {
      if (o) { o.frozen = true; o.th = 0; o.w = 0; apply(o); }
      box.classList.add('sealed');
    }
    function reopen() {
      box.classList.remove('sealed');
      if (st) st.hidden = true;
      if (o) { o.frozen = false; kick(o, 1.2); }
    }
    box._reopen = reopen;
    btn.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
      var url = kind === 'large' ? mail : reserveUrl;
      e.preventDefault();
      clearTimeout(timer);
      drop();
      if (url) {
        timer = setTimeout(function () { window.location.href = url; }, reduce ? 0 : 640);
        setTimeout(reopen, reduce ? 800 : 2600);
      } else {
        if (st) {
          st.hidden = false;
          st.textContent = kind === 'large' ? 'Email coming soon. For now, reserve a table above.' : 'Reservations open soon. Your ornament is waiting.';
        }
        timer = setTimeout(reopen, 3800);
      }
    });
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) $$('.box').forEach(function (b) { if (b._reopen) b._reopen(); });
  });
})();
