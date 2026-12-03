/* Noche Buena v10: La Bodega. Shared by the entrance and home pages. */
(function () {
  'use strict';

  if (window.__nbFS) { clearTimeout(window.__nbFS); }

  var NB = window.NB || {};
  var html = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var assets = (document.body && document.body.getAttribute('data-assets')) || '../../assets';
  var TZ = 'America/New_York';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------- awning: striped stripes that ripple ---------- */
  function buildAwning(el) {
    var w = el.clientWidth || window.innerWidth || 390;
    var n = Math.max(8, Math.min(44, Math.round(w / 34)));
    if (el.getAttribute('data-n') === String(n)) { return; }
    el.setAttribute('data-n', String(n));
    var out = '';
    for (var i = 0; i < n; i++) {
      out += '<span class="awn-s ' + (i % 2 ? 'g' : 'r') + '" style="--i:' + i + '"></span>';
    }
    el.innerHTML = out;
    el.classList.add('built');
  }

  var gustTimer = null;
  function gust() {
    if (reduce) { return; }
    $$('[data-awning]').forEach(function (el) { el.classList.add('gust'); });
    clearTimeout(gustTimer);
    gustTimer = setTimeout(function () {
      $$('[data-awning]').forEach(function (el) { el.classList.remove('gust'); });
    }, 1700);
  }

  function initAwnings() {
    var list = $$('[data-awning]');
    if (!list.length) { return; }
    list.forEach(function (el) {
      buildAwning(el);
      el.addEventListener('pointerdown', gust);
    });
    var rt = null;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { list.forEach(buildAwning); }, 150);
    });
    var lastY = window.pageYOffset || 0;
    var busy = false;
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset || 0;
      if (!busy && y < 700 && Math.abs(y - lastY) > 70) {
        busy = true;
        gust();
        setTimeout(function () { busy = false; }, 2200);
      }
      lastY = y;
    }, { passive: true });
  }

  /* ---------- window: lights, flags, shelf ---------- */
  function initLights() {
    var colors = ['#ff4d4d', '#46e08c', '#F6EBD6'];
    $$('[data-lights]').forEach(function (el) {
      var n = 14, out = '';
      for (var i = 0; i < n; i++) {
        var y = 2 + Math.round(8 * Math.sin(Math.PI * i / (n - 1)));
        out += '<i style="--i:' + i + ';--c:' + colors[i % 3] + ';--y:' + y + 'px"></i>';
      }
      el.innerHTML = out;
    });
  }

  function initFlags() {
    var flags = NB.flags || [];
    $$('[data-flags]').forEach(function (ul) {
      var out = '';
      flags.forEach(function (f, i) {
        out += '<li><span class="flag-sw" style="--i:' + i + '"><img src="' + assets + '/flags/' + f.code + '.' + f.ext +
          '" alt="' + f.name + '" width="60" height="40"></span></li>';
      });
      ul.innerHTML = out;
    });
  }

  function bottle(x, h, body, cap, label) {
    var y = 100 - h;
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<rect x="7.5" y="' + (h * 0.06) + '" width="7" height="' + (h * 0.36) + '" rx="2" fill="' + body + '"/>' +
      '<rect x="0" y="' + (h * 0.32) + '" width="22" height="' + (h * 0.68) + '" rx="6" fill="' + body + '"/>' +
      '<rect x="6" y="0" width="10" height="7" rx="1.5" fill="' + cap + '"/>' +
      '<rect x="2" y="' + (h * 0.55) + '" width="18" height="' + (h * 0.24) + '" rx="2" fill="' + label + '"/>' +
      '<rect x="5" y="' + (h * 0.61) + '" width="12" height="2.5" fill="' + body + '" opacity=".55"/>' +
      '<rect x="3.5" y="' + (h * 0.38) + '" width="3" height="' + (h * 0.55) + '" rx="1.5" fill="#fff" opacity=".28"/>' +
      '</g>';
  }

  function shelfSVG() {
    var s = '<svg viewBox="0 0 320 112" focusable="false" aria-hidden="true">';
    /* bottles */
    s += bottle(6, 66, '#1E7A4C', '#F6EBD6', '#F6EBD6');
    s += bottle(34, 54, '#B3191F', '#F6EBD6', '#F6EBD6');
    s += bottle(62, 74, '#EDE0C5', '#B3191F', '#B3191F');
    s += bottle(90, 58, '#17693F', '#B3191F', '#F6EBD6');
    /* farolito (paper-bag lantern) */
    s += '<path d="M126 100L130 60h30l4 40z" fill="#F6EBD6"/>' +
      '<rect x="128" y="55" width="34" height="7" rx="2" fill="#E1D2B2"/>' +
      '<ellipse class="glow" cx="145" cy="82" rx="11" ry="15" fill="#FFE7B0"/>' +
      '<path d="M126 100L130 60h6L132 100z" fill="#fff" opacity=".35"/>';
    /* tree */
    s += '<g transform="translate(212 0)">' +
      '<rect x="-4" y="92" width="8" height="9" fill="#5B3A22"/>' +
      '<polygon points="0,38 -22,70 22,70" fill="#17693F"/>' +
      '<polygon points="0,52 -27,86 27,86" fill="#1E7A4C"/>' +
      '<polygon points="0,66 -32,97 32,97" fill="#17693F"/>' +
      '<polygon points="0,38 -9,56 0,52" fill="#fff" opacity=".18"/>' +
      '<circle cx="-8" cy="62" r="3.2" fill="#B3191F"/><circle cx="9" cy="76" r="3.2" fill="#F6EBD6"/>' +
      '<circle cx="-14" cy="88" r="3.2" fill="#F6EBD6"/><circle cx="14" cy="92" r="3.2" fill="#B3191F"/>' +
      '<circle cx="2" cy="48" r="2.6" fill="#B3191F"/>' +
      '<polygon points="0,30 2.2,35.5 8,36 3.6,39.8 5,45.5 0,42.5 -5,45.5 -3.6,39.8 -8,36 -2.2,35.5" fill="#F6EBD6"/>' +
      '</g>';
    /* poinsettia in a pot */
    var cx = 280, cy = 62, k;
    s += '<path d="M265 100L269 80h22l4 20z" fill="#EDE0C5"/><rect x="266" y="78" width="28" height="5" rx="2" fill="#D8C8A6"/>';
    for (k = 0; k < 5; k++) {
      s += '<ellipse cx="' + cx + '" cy="' + (cy - 10) + '" rx="5" ry="15" transform="rotate(' + (36 + k * 72) + ' ' + cx + ' ' + cy + ')" fill="#17693F"/>';
    }
    for (k = 0; k < 8; k++) {
      s += '<ellipse cx="' + cx + '" cy="' + (cy - 9) + '" rx="6" ry="13" transform="rotate(' + (k * 45) + ' ' + cx + ' ' + cy + ')" fill="#B3191F"/>';
    }
    for (k = 0; k < 8; k++) {
      s += '<ellipse cx="' + cx + '" cy="' + (cy - 7) + '" rx="2" ry="8" transform="rotate(' + (22 + k * 45) + ' ' + cx + ' ' + cy + ')" fill="#D4333A"/>';
    }
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#F6EBD6"/><circle cx="' + (cx - 2) + '" cy="' + (cy - 1) + '" r="1.4" fill="#fff"/>';
    /* the shelf plank */
    s += '<rect x="0" y="100" width="320" height="10" rx="2" fill="#5B3A22"/><rect x="0" y="100" width="320" height="3" fill="#7A5232"/>';
    s += '</svg>';
    return s;
  }

  function initShelves() {
    $$('[data-shelf]').forEach(function (el) { el.innerHTML = shelfSVG(); });
  }

  /* ---------- time: New York clock, hours, open or closed ---------- */
  var DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

  function parseTimes(str) {
    var re = /(\d{1,2})(?::(\d{2}))?\s*([AaPp])\.?\s*[Mm]/g, m, out = [];
    while ((m = re.exec(String(str || '')))) {
      var h = (+m[1]) % 12;
      if (/p/i.test(m[3])) { h += 12; }
      out.push(h * 60 + (+m[2] || 0));
    }
    return out;
  }

  function windows() {
    var w = [];
    (NB.hours || []).forEach(function (r) {
      var di = DAYS.indexOf(String(r.day || '').toLowerCase());
      var t = parseTimes(r.time);
      if (di < 0 || t.length < 2) { return; }
      var o = t[0], c = t[1];
      if (c <= o) { c += 1440; }
      w.push({ s: di * 1440 + o, e: di * 1440 + c, day: di });
    });
    return w;
  }

  function nyParts(d) {
    var f = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
    var o = {};
    f.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    var di = DAYS.indexOf(String(o.weekday).toLowerCase());
    return { day: di, min: (di < 0 ? 0 : di) * 1440 + ((+o.hour) % 24) * 60 + (+o.minute || 0), name: String(o.weekday || '') };
  }

  function fmtClock(mins) {
    mins = ((mins % 1440) + 1440) % 1440;
    var h = Math.floor(mins / 60), m = mins % 60;
    var ap = h >= 12 ? 'PM' : 'AM';
    var h12 = h % 12 || 12;
    return h12 + (m ? ':' + pad(m) : '') + ' ' + ap;
  }

  function fmtDate(d) {
    try {
      return d.toLocaleString('en-US', { timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    } catch (e) { return ''; }
  }

  function dayName(i) { var n = DAYS[i] || ''; return n.charAt(0).toUpperCase() + n.slice(1); }

  function status() {
    var now = new Date();
    var op = new Date(NB.openingDate), cl = new Date(NB.closingDate);
    if (!isNaN(op) && now < op) {
      return { open: false, detail: 'Opening night: ' + fmtDate(op) };
    }
    if (!isNaN(cl) && now >= cl) {
      return { open: false, detail: 'See you next Navidad' };
    }
    var w = windows();
    if (!w.length) { return { open: false, detail: 'See the hours below' }; }
    var p = nyParts(now), t = p.min, i, a, tt;
    for (i = 0; i < w.length; i++) {
      for (a = 0; a < 2; a++) {
        tt = t + a * 10080;
        if (tt >= w[i].s && tt < w[i].e) {
          return { open: true, detail: 'Open until ' + fmtClock(w[i].e) };
        }
      }
    }
    var best = null, bestD = 99999;
    w.forEach(function (x) {
      var d = (((x.s - t) % 10080) + 10080) % 10080;
      if (d > 0 && d < bestD) { bestD = d; best = x; }
    });
    if (best) {
      return { open: false, detail: 'Next: ' + dayName(best.day) + ' at ' + fmtClock(best.s) };
    }
    return { open: false, detail: 'See the hours below' };
  }

  /* ---------- countdown (entrance) ---------- */
  function initCountdown() {
    var live = $('[data-cd-live]');
    if (!live) { return; }
    var cells = {};
    $$('[data-cd]').forEach(function (b) { cells[b.getAttribute('data-cd')] = b; });
    var openEl = $('[data-cd-open]'), afterEl = $('[data-cd-after]'), dateEl = $('[data-open-date]');
    var op = new Date(NB.openingDate), cl = new Date(NB.closingDate);
    if (dateEl && !isNaN(op)) { dateEl.textContent = fmtDate(op); }
    var timer = null;

    function tick() {
      var now = Date.now();
      if (isNaN(op)) { live.hidden = true; return; }
      if (now < op.getTime()) {
        var s = Math.floor((op.getTime() - now) / 1000);
        var d = Math.floor(s / 86400); s -= d * 86400;
        var h = Math.floor(s / 3600); s -= h * 3600;
        var m = Math.floor(s / 60); s -= m * 60;
        if (cells.d) { cells.d.textContent = pad(d); }
        if (cells.h) { cells.h.textContent = pad(h); }
        if (cells.m) { cells.m.textContent = pad(m); }
        if (cells.s) { cells.s.textContent = pad(s); }
        live.hidden = false;
        if (openEl) { openEl.hidden = true; }
        if (afterEl) { afterEl.hidden = true; }
      } else if (isNaN(cl) || now < cl.getTime()) {
        live.hidden = true;
        if (openEl) { openEl.hidden = false; }
        if (afterEl) { afterEl.hidden = true; }
      } else {
        live.hidden = true;
        if (openEl) { openEl.hidden = true; }
        if (afterEl) { afterEl.hidden = false; }
      }
    }
    function start() { tick(); clearInterval(timer); timer = setInterval(tick, 1000); }
    start();
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { clearInterval(timer); } else { start(); }
    });
  }

  /* ---------- gate (entrance) ---------- */
  function initGate() {
    var enter = $('[data-enter]'), shop = $('#shopfront');
    if (!enter || !shop) { return; }
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) { return; }
      if (reduce) { return; }
      e.preventDefault();
      if (shop.classList.contains('up')) { return; }
      shop.classList.add('up');
      var href = enter.href;
      setTimeout(function () { window.location.href = href; }, 1050);
    });
    window.addEventListener('pageshow', function (ev) {
      if (ev.persisted) { shop.classList.remove('up'); }
    });
  }

  /* ---------- nav (home) ---------- */
  function initNav() {
    var burger = $('.burger'), menu = $('#menu'), nav = $('.nav');
    if (!burger || !menu) { return; }
    function setOpen(o) {
      menu.classList.toggle('open', o);
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
      burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () { setOpen(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) { setOpen(false); burger.focus(); }
    });
    document.addEventListener('pointerdown', function (e) {
      if (menu.classList.contains('open') && nav && !nav.contains(e.target)) { setOpen(false); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 820) { setOpen(false); } });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var els = $$('.reveal');
    if (!els.length) { return; }
    if (!('IntersectionObserver' in window) || reduce) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- hours board + door sign + status chips (home) ---------- */
  var signState = null;     /* what the sign currently shows */
  var signRevealed = false; /* has the first flip happened */
  var signTruth = 'closed';

  function setSign(state, instant) {
    var sign = $('[data-doorsign]');
    if (!sign) { return; }
    var inner = $('.ds-inner', sign);
    if (instant && inner) {
      inner.style.transition = 'none';
      sign.setAttribute('data-state', state);
      void inner.offsetWidth;
      inner.style.transition = '';
    } else {
      sign.setAttribute('data-state', state);
    }
    signState = state;
    sign.setAttribute('aria-label', 'Door sign: ' + (state === 'open' ? 'Abierto, we are open.' : 'Cerrado, we are closed.') + ' Tap to swing it.');
  }

  function renderStatus() {
    var st = status();
    signTruth = st.open ? 'open' : 'closed';
    var head = st.open ? 'Abierto' : 'Cerrado';
    var text = head + ' • ' + st.detail;
    $$('[data-status]').forEach(function (el) {
      el.setAttribute('data-open', st.open ? 'true' : 'false');
      var t = $('[data-status-text]', el);
      if (t) { t.textContent = text; }
    });
    $$('[data-live]').forEach(function (el) {
      el.setAttribute('data-open', st.open ? 'true' : 'false');
      var t = $('[data-live-text]', el);
      if (t) { t.textContent = text; }
    });
    if (signRevealed) { setSign(signTruth, false); }
  }

  function initHours() {
    var board = $('[data-hours]');
    if (board) {
      var today = '';
      try { today = nyParts(new Date()).name.toLowerCase(); } catch (e) { today = ''; }
      var out = '';
      (NB.hours || []).forEach(function (r) {
        var isToday = String(r.day).toLowerCase() === today;
        out += '<div class="row"' + (isToday ? ' data-today' : '') + '><dt><span>' + r.day + '</span></dt><dd>' + r.time + '</dd></div>';
      });
      board.innerHTML = out;
    }
    var closed = $('[data-closed]');
    if (closed) {
      if (NB.closedLine) { closed.textContent = NB.closedLine; } else { closed.hidden = true; }
    }

    var sign = $('[data-doorsign]');
    renderStatus();
    setInterval(function () { if (!document.hidden) { renderStatus(); } }, 30000);
    if (!sign) { return; }

    /* the sign starts on the wrong side, then turns over to tell the truth */
    var swing = $('[data-swing]');
    if (reduce) {
      signRevealed = true;
      setSign(signTruth, true);
    } else {
      setSign(signTruth === 'open' ? 'closed' : 'open', true);
      var done = false;
      var reveal = function () {
        if (done) { return; }
        done = true;
        setTimeout(function () { signRevealed = true; setSign(signTruth, false); }, 450);
      };
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) { if (en.isIntersecting) { reveal(); io.disconnect(); } });
        }, { threshold: 0.45 });
        io.observe(sign);
      } else { reveal(); }
    }

    sign.addEventListener('click', function () {
      if (!swing || reduce) { return; }
      swing.classList.remove('kick');
      void swing.offsetWidth;
      swing.classList.add('kick');
    });
    if (swing) {
      swing.addEventListener('animationend', function (e) {
        if (e.animationName === 'kick') { swing.classList.remove('kick'); }
      });
    }
  }

  /* ---------- reserve buttons ---------- */
  function showMsg(msg) {
    if (!msg) { return; }
    msg.hidden = false;
    msg.style.animation = 'none';
    void msg.offsetWidth;
    msg.style.animation = '';
  }

  function initReserve() {
    $$('[data-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var kind = btn.getAttribute('data-action');
        if (kind === 'table' || kind === 'package') {
          if (NB.reserveUrl) { window.open(NB.reserveUrl, '_blank', 'noopener'); return; }
          showMsg($('.tag-msg', btn.parentNode));
          return;
        }
        /* large parties + private parties inquire */
        if (NB.email) {
          window.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena private event inquiry');
          return;
        }
        if (kind === 'inquire') {
          var r = $('#reserve');
          if (r && r.scrollIntoView) { r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
        }
        showMsg($('#msg-large'));
      });
    });
    $$('[data-reserve-link]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
    });
  }

  /* ---------- location + footer facts ---------- */
  function initFacts() {
    $$('[data-nb]').forEach(function (el) {
      var v = NB[el.getAttribute('data-nb')];
      if (v) { el.textContent = v; }
    });
    var addr = $('[data-nb-address]');
    if (addr) { addr.textContent = NB.address || 'Coming soon'; }
    var hasMap = !!NB.mapsQuery;
    var maps = $('[data-maps]'), soon = $('[data-soon]');
    if (maps) { maps.hidden = !hasMap; }
    if (soon) { soon.hidden = hasMap; }
    if (hasMap) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-map="apple"]'), gg = $('[data-map="google"]');
      if (ap) { ap.setAttribute('href', 'https://maps.apple.com/?q=' + q); }
      if (gg) { gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q); }
    }
    var ig = $('[data-instagram]');
    if (ig && NB.instagram) {
      ig.setAttribute('href', 'https://instagram.com/' + String(NB.instagram).replace(/^@/, ''));
      ig.setAttribute('target', '_blank');
      ig.setAttribute('rel', 'noopener');
      ig.hidden = false;
    }
  }

  /* ---------- pause ambient loops when the tab is hidden ---------- */
  document.addEventListener('visibilitychange', function () {
    html.classList.toggle('paused', document.hidden);
  });

  /* ---------- go ---------- */
  initAwnings();
  initLights();
  initFlags();
  initShelves();
  initCountdown();
  initGate();
  initNav();
  initReveal();
  initHours();
  initReserve();
  initFacts();
})();
