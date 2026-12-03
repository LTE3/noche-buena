/* Noche Buena v50: cut-paper banners (papel picado).
   Builds banner rows (SVG panels cut with masks), lights them from behind, and makes them
   flutter with scroll speed. Tapping a panel sends a ripple along the row. */
(function () {
  'use strict';

  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var body = document.body;
  var ASSETS = body.getAttribute('data-assets') || '../../assets/';
  var NS = 'http://www.w3.org/2000/svg';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function mk(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }
  function p2(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------- shared paint (gradients) ---------- */
  function addDefs() {
    if ($('#nbDefs')) return;
    var d = mk('div');
    d.id = 'nbDefs';
    d.setAttribute('aria-hidden', 'true');
    d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    d.innerHTML =
      '<svg width="0" height="0" focusable="false" aria-hidden="true"><defs>' +
      '<linearGradient id="gRed1" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#ea3441"/><stop offset=".55" stop-color="#c3162a"/><stop offset="1" stop-color="#a30e1f"/></linearGradient>' +
      '<linearGradient id="gRed2" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#b61a2d"/><stop offset="1" stop-color="#730915"/></linearGradient>' +
      '<linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b0"/><stop offset=".22" stop-color="#e9b84e"/><stop offset=".45" stop-color="#fde08c"/><stop offset=".72" stop-color="#b8862b"/><stop offset="1" stop-color="#f3d27a"/></linearGradient>' +
      '<linearGradient id="gGold2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8dc84"/><stop offset=".5" stop-color="#d9a63f"/><stop offset="1" stop-color="#ecc566"/></linearGradient>' +
      '<linearGradient id="gSheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".18" stop-color="#fff" stop-opacity=".32"/><stop offset=".34" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset=".82" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>' +
      '</defs></svg>';
    body.insertBefore(d, body.firstChild);
  }
  var FILLS = { red1: 'gRed1', red2: 'gRed2', gold: 'gGold', gold2: 'gGold2' };

  /* ---------- cut patterns (black = cut away) ---------- */
  function pts(cx, cy, ro, ri, n) {
    var a = [];
    for (var i = 0; i < n * 2; i++) {
      var r = i % 2 ? ri : ro, t = Math.PI * i / n - Math.PI / 2;
      a.push((cx + r * Math.cos(t)).toFixed(1) + ',' + (cy + r * Math.sin(t)).toFixed(1));
    }
    return a.join(' ');
  }
  var CUT = {
    star: function () {
      return '<polygon points="' + pts(50, 62, 32, 13, 8) + '"/><circle cx="50" cy="62" r="5.5" fill="#fff"/><circle cx="50" cy="62" r="2"/>' +
        '<circle cx="17" cy="36" r="3"/><circle cx="83" cy="36" r="3"/><circle cx="17" cy="90" r="3"/><circle cx="83" cy="90" r="3"/>';
    },
    bell: function () {
      return '<path d="M50 31C39 31 35 42 35 54C35 68 29 74 24 83H76C71 74 65 68 65 54C65 42 61 31 50 31Z"/>' +
        '<circle cx="50" cy="27" r="3.6"/><circle cx="50" cy="91" r="5.5"/>' +
        '<path d="M36.5 62H63.5M32 74H68" stroke="#fff" stroke-width="3" fill="none"/><circle cx="50" cy="48" r="4" fill="#fff"/>';
    },
    dove: function () {
      return '<ellipse cx="52" cy="70" rx="21" ry="10" transform="rotate(-14 52 70)"/><circle cx="34" cy="58" r="7"/>' +
        '<path d="M28 56L15 60L28 63Z"/><path d="M66 72L92 86L82 75L93 70L70 66Z"/>' +
        '<path d="M42 64C37 44 54 30 82 27C71 40 66 54 58 67Z"/>' +
        '<circle cx="32" cy="56.5" r="1.8" fill="#fff"/>' +
        '<path d="M50 58C56 48 64 42 73 37M56 62C62 54 70 48 77 42" stroke="#fff" stroke-width="1.8" fill="none"/>' +
        '<path d="M30 92Q40 84 50 92T70 92" stroke="#000" stroke-width="2.4" fill="none"/>';
    },
    flower: function () {
      var s = '';
      for (var k = 0; k < 8; k++) s += '<ellipse cx="50" cy="45" rx="7" ry="16" transform="rotate(' + (k * 45) + ' 50 62)"/>';
      return s + '<circle cx="50" cy="62" r="9.5" fill="#fff"/><circle cx="50" cy="62" r="4"/>';
    },
    tree: function () {
      return '<polygon points="50,32 64,51 57,51 70,70 61,70 76,92 24,92 39,70 30,70 43,51 36,51"/><rect x="46" y="92" width="8" height="8"/><circle cx="50" cy="27" r="3.4"/>' +
        '<circle cx="46" cy="76" r="2.4" fill="#fff"/><circle cx="58" cy="82" r="2.4" fill="#fff"/><circle cx="50" cy="58" r="2.2" fill="#fff"/>';
    },
    diamond: function () {
      return '<polygon points="50,30 78,62 50,94 22,62"/><polygon points="50,42 66,62 50,82 34,62" fill="#fff"/><circle cx="50" cy="62" r="5"/>' +
        '<circle cx="14" cy="62" r="3"/><circle cx="86" cy="62" r="3"/>';
    }
  };
  function textCut(t, size) {
    return '<text x="50" y="' + (size > 60 ? 88 : 86) + '" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="900" font-size="' + (size || 80) + '">' + t + '</text>';
  }
  var SHAPE = (function () {
    var d = 'M2 6H98V112';
    for (var k = 0; k < 6; k++) d += 'L' + (90 - 16 * k) + ' 124L' + (82 - 16 * k) + ' 112';
    return d + 'Z';
  })();
  var FRAME = (function () {
    var s = '', x, y, k;
    for (x = 14; x <= 86; x += 12) s += '<circle cx="' + x + '" cy="22" r="2.2"/><circle cx="' + x + '" cy="104" r="2.2"/>';
    for (y = 34; y <= 88; y += 14) s += '<rect x="6.5" y="' + y + '" width="2.6" height="8" rx="1.3"/><rect x="90.9" y="' + y + '" width="2.6" height="8" rx="1.3"/>';
    for (k = 0; k < 6; k++) s += '<circle cx="' + (90 - 16 * k) + '" cy="115" r="1.7"/>';
    return s;
  })();

  var uid = 0;
  function makePanel(o) {
    var id = 'nbm' + (++uid);
    var inner = o.kind === 'text' ? textCut(o.text, o.size) : (CUT[o.kind] || CUT.star)();
    var svg =
      '<svg viewBox="0 0 100 128" aria-hidden="true" focusable="false"><defs>' +
      '<mask id="' + id + '" maskUnits="userSpaceOnUse" x="-2" y="0" width="104" height="130"><path d="' + SHAPE + '" fill="#fff"/><g fill="#000">' + FRAME + inner + '</g></mask></defs>' +
      '<g mask="url(#' + id + ')"><path d="' + SHAPE + '" fill="url(#' + (FILLS[o.fill] || 'gRed1') + ')"/><path d="' + SHAPE + '" fill="url(#gSheen)"/>' +
      '<path d="M34 6V124M67 6V124" stroke="#000" stroke-opacity=".08" stroke-width=".8" fill="none"/></g>' +
      '<path d="' + SHAPE + '" fill="none" stroke="#2a0509" stroke-opacity=".45" stroke-width=".8"/>' +
      '<path d="M2 6H98V15H2Z" fill="#2a0509" fill-opacity=".26"/></svg>';
    var outer = mk('div', 'panel'), pin = mk('div', 'pin'), sway = mk('div', 'sway');
    sway.innerHTML = svg;
    pin.appendChild(sway);
    outer.appendChild(pin);
    return { outer: outer, sway: sway, textEl: $('text', sway), flag: false, i: 0, live: true };
  }
  function makeFlag(f, idx) {
    var outer = mk('div', 'panel flagpanel'), pin = mk('div', 'pin'), sway = mk('div', 'sway');
    var box = mk('div', 'flagp' + (idx % 2 ? ' fr' : ''));
    var img = new Image();
    img.src = ASSETS + 'flags/' + f.code + '.' + f.ext;
    img.alt = f.name;
    img.width = 60; img.height = 40;
    img.decoding = 'async';
    box.appendChild(img);
    sway.appendChild(box);
    pin.appendChild(sway);
    outer.appendChild(pin);
    return { outer: outer, sway: sway, textEl: null, flag: true, name: f.name, i: 0, live: true };
  }

  /* ---------- rows ---------- */
  var rows = [];
  var digitEls = {};
  var flagCap = $('#flagCap');

  function buildRow(el) {
    var sag = +(el.getAttribute('data-sag') || 12);
    var word = el.getAttribute('data-word');
    var digits = el.getAttribute('data-digits');
    var fl = el.getAttribute('data-flags');
    var kinds = (el.getAttribute('data-kinds') || 'star,bell,dove,flower,tree,diamond').split(',');
    var fills = (el.getAttribute('data-fills') || 'red1,gold,red2,gold').split(',');
    var n = +(el.getAttribute('data-n') || 11);
    var i, list = [], p;

    if (fl) {
      var rg = fl.split('-'), a = +rg[0], b = +rg[1];
      for (i = a; i <= b; i++) if (NB.flags && NB.flags[i]) list.push(makeFlag(NB.flags[i], i - a));
    } else if (digits) {
      var us = digits.split(','), labs = { d: 'Days', h: 'Hours', m: 'Minutes', s: 'Seconds' };
      for (i = 0; i < us.length; i++) {
        p = makePanel({ kind: 'text', text: '00', size: 62, fill: i % 2 ? 'gold' : 'red1' });
        var lab = mk('span', 'plab'); lab.textContent = labs[us[i]] || '';
        p.outer.appendChild(lab);
        digitEls[us[i]] = p.textEl;
        list.push(p);
      }
    } else if (word) {
      for (i = 0; i < word.length; i++) list.push(makePanel({ kind: 'text', text: word.charAt(i), size: 80, fill: fills[i % fills.length] }));
    } else {
      for (i = 0; i < n; i++) list.push(makePanel({ kind: kinds[i % kinds.length], fill: fills[i % fills.length] }));
    }

    el.classList.add('row');
    el.textContent = '';
    var light = mk('div', 'light'), blob = mk('div', 'blob');
    light.appendChild(blob);
    var tmp = mk('div');
    tmp.innerHTML = '<svg class="rope" aria-hidden="true" focusable="false" viewBox="0 0 100 ' + (sag + 8) + '" preserveAspectRatio="none" style="height:' + (sag + 8) + 'px"><path d="M0 4Q50 ' + (4 + 2 * sag) + ' 100 4" fill="none" vector-effect="non-scaling-stroke"/></svg>';
    var hang = mk('div', 'hang');
    list.forEach(function (q, k) { q.outer.style.setProperty('--k', k); hang.appendChild(q.outer); });
    el.appendChild(light);
    el.appendChild(tmp.firstChild);
    el.appendChild(hang);
    el.style.paddingBottom = (sag + (digits ? 10 : 14)) + 'px';

    var r = { el: el, sag: sag, panels: list, blob: blob, seed: Math.random() * 6, rip: [], vis: false, bx: 0, W: 1, pull: null, isFlags: !!fl };
    rows.push(r);
    list.forEach(function (q) {
      q.row = r;
      q.outer.addEventListener('pointerdown', function () { ripple(r, q); });
    });
    return r;
  }

  function layoutRow(r) {
    var W = r.el.clientWidth || 1, live = [];
    r.W = W;
    r.panels.forEach(function (q) { q.live = q.outer.offsetParent !== null; if (q.live) live.push(q); });
    var n = live.length;
    live.forEach(function (q, i) {
      var w = q.outer.offsetWidth || 50;
      var cx = q.outer.offsetLeft + w / 2;
      var t = Math.max(0, Math.min(1, cx / W));
      var att = q.flag ? 3.5 : 0.11 * w;
      var y = 4 * r.sag * t * (1 - t) + 4 - att;
      q.i = i; q.cx = cx;
      q.outer.style.transform = 'translateY(' + y.toFixed(1) + 'px)';
    });
    if (!r.bx) r.bx = W * 0.2;
    if (reduce) r.blob.style.transform = 'translate3d(' + (W * 0.22).toFixed(0) + 'px,0,0)';
    return n;
  }

  function ripple(r, q) {
    if (reduce) return;
    var now = performance.now();
    r.rip.push({ i: q.i, t: now });
    if (r.rip.length > 4) r.rip.shift();
    r.pull = { x: q.cx, t: now };
    if (q.flag && flagCap) flagCap.textContent = q.name;
    kick();
  }

  /* ---------- the breeze: follows scroll speed ---------- */
  var phase = 0, lt = 0, last = 0, lastY = window.pageYOffset || 0, speed = 0, vy = 0, raf = 0;
  function frame(t) {
    raf = 0;
    if (document.hidden) return;
    var dt = Math.min(0.05, (t - last) / 1000) || 0.016;
    last = t;
    var y = window.pageYOffset || 0, dy = y - lastY;
    lastY = y;
    var inst = dy / (dt * 60);
    speed += (Math.abs(inst) - speed) * 0.12;
    vy += (inst - vy) * 0.1;
    var sp = Math.min(speed, 45);
    phase += dt * (1.3 + sp * 0.04);
    lt += dt * (0.28 + sp * 0.01);
    var amp = 1.6 + sp * 0.22;
    var bias = Math.max(-9, Math.min(9, vy * 0.12));

    for (var ri = 0; ri < rows.length; ri++) {
      var r = rows[ri];
      if (!r.vis) continue;
      var k, q, a, j;
      for (j = r.rip.length - 1; j >= 0; j--) if ((t - r.rip[j].t) > 3600) r.rip.splice(j, 1);
      for (k = 0; k < r.panels.length; k++) {
        q = r.panels[k];
        if (!q.live) continue;
        a = bias + amp * Math.sin(phase + q.i * 0.55 + r.seed);
        for (j = 0; j < r.rip.length; j++) {
          var d = Math.abs(q.i - r.rip[j].i), ag = (t - r.rip[j].t) / 1000 - d * 0.07;
          if (ag > 0) a += 16 * Math.exp(-d * 0.35) * Math.exp(-ag * 1.6) * Math.sin(ag * 14);
        }
        q.sway.style.transform = 'rotate(' + a.toFixed(2) + 'deg) skewX(' + (a * 0.3).toFixed(2) + 'deg)';
      }
      var bw = r.W * 0.55;
      var target = (Math.sin(lt + r.seed) * 0.5 + 0.5) * (r.W * 0.9) - bw * 0.3;
      if (r.pull && t - r.pull.t < 1800) target = r.pull.x - bw / 2;
      r.bx += (target - r.bx) * 0.07;
      r.blob.style.transform = 'translate3d(' + r.bx.toFixed(1) + 'px,0,0)';
    }
    raf = requestAnimationFrame(frame);
  }
  function kick() { if (!reduce && !raf && !document.hidden) raf = requestAnimationFrame(frame); }

  /* ---------- config, countdown, reserve ---------- */
  function fmtOpen() {
    var d = new Date(NB.openingDate);
    if (isNaN(d.getTime())) return '';
    var day = d.toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' });
    var tm = d.toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' });
    return day + ' at ' + tm;
  }
  function setDigit(u, v) {
    var el = digitEls[u];
    if (!el) return;
    var s = p2(v);
    if (el.textContent !== s) {
      el.textContent = s;
      el.setAttribute('font-size', s.length > 2 ? '44' : '62');
    }
  }
  function tick() {
    var now = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    var state = isNaN(o) || now < o ? 'before' : (now < c ? 'open' : 'closed');
    var wrap = $('#cdWrap'), status = $('#status'), line = $('#openLine'), chip = $('#openChip');
    if (state === 'before') {
      var diff = Math.max(0, Math.floor((o - now) / 1000));
      setDigit('d', Math.floor(diff / 86400));
      setDigit('h', Math.floor(diff % 86400 / 3600));
      setDigit('m', Math.floor(diff % 3600 / 60));
      setDigit('s', diff % 60);
      if (wrap) wrap.hidden = false;
      if (status) status.hidden = true;
      var txt = 'Opening night: ' + fmtOpen();
      if (line) { line.hidden = false; line.textContent = txt; }
      if (chip) { chip.hidden = false; chip.textContent = txt; }
    } else {
      if (wrap) wrap.hidden = true;
      var msg = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (status) { status.hidden = false; status.textContent = msg; }
      if (line) line.hidden = true;
      if (chip) { chip.hidden = false; chip.textContent = msg; }
    }
  }

  function showSoon(a, msg) {
    var box = a.closest('.bc-body, .note-card');
    var s = box && $('.soon', box);
    if (s) { s.textContent = msg; s.hidden = false; }
  }
  function wireReserve() {
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) {
        a.setAttribute('href', NB.reserveUrl);
        a.removeAttribute('target');
        if (a.hasAttribute('data-pkg')) a.textContent = 'Book the Package';
      } else if (a.hasAttribute('data-soon')) {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a, 'Reservations open soon. Check back shortly.'); });
      }
    });
    $$('[data-email]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a, 'Inquiries open soon. Check back shortly.'); });
      }
    });
  }
  function fillHome() {
    var days = $('#days');
    if (days && NB.hours) {
      NB.hours.forEach(function (h, i) {
        var d = mk('div', 'daytag ' + (i % 2 ? 'gold' : 'red') + ' rv');
        var a = mk('span', 'dt-day'), b = mk('span', 'dt-time');
        a.textContent = h.day; b.textContent = h.time;
        d.appendChild(a); d.appendChild(b);
        days.appendChild(d);
      });
    }
    var cl = $('#closedLine'); if (cl && NB.closedLine) cl.textContent = NB.closedLine;
    var v = $('#venue'); if (v && NB.venue) v.textContent = NB.venue;
    var ad = $('#address'); if (ad && NB.address) ad.textContent = NB.address;
    var ar = $('#area'); if (ar && NB.area) ar.textContent = NB.area;
    var mb = $('#maps');
    if (mb) {
      if (NB.mapsQuery) {
        var q = encodeURIComponent(NB.mapsQuery);
        var am = $('#appleMaps'), gm = $('#googleMaps');
        if (am) am.href = 'https://maps.apple.com/?q=' + q;
        if (gm) gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
        mb.hidden = false;
      } else mb.hidden = true;
    }
    var ig = $('#igLink');
    if (ig) {
      if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; } else ig.hidden = true;
    }
  }

  function wireMenu() {
    var burger = $('.burger'), menu = $('#menu');
    if (!burger || !menu) return;
    function set(o) { burger.setAttribute('aria-expanded', o ? 'true' : 'false'); menu.hidden = !o; }
    burger.addEventListener('click', function () { set(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 820) set(false); });
  }

  /* ---------- frieze for the big cut panels ---------- */
  function buildFrieze(el) {
    var kind = el.getAttribute('data-frieze') || 'star';
    var fill = FILLS[el.getAttribute('data-color')] || 'gRed1';
    var id = 'nbf' + (++uid), s = '', x, fn = CUT[kind] || CUT.star;
    for (var k = 0; k < 5; k++) {
      x = 30 + 60 * k;
      s += '<g transform="translate(' + (x - 50 * 0.78).toFixed(1) + ' ' + (50 - 62 * 0.78).toFixed(1) + ') scale(.78)">' + fn() + '</g>';
      if (k < 4) s += '<polygon points="' + (x + 30) + ',38 ' + (x + 36) + ',50 ' + (x + 30) + ',62 ' + (x + 24) + ',50"/>';
    }
    for (x = 12; x < 300; x += 14) s += '<circle cx="' + x + '" cy="86" r="2.1"/>';
    el.innerHTML =
      '<svg viewBox="0 0 300 96" aria-hidden="true" focusable="false"><defs><mask id="' + id + '" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="96"><rect width="300" height="96" fill="#fff"/><g fill="#000">' + s + '</g></mask></defs>' +
      '<g mask="url(#' + id + ')"><rect width="300" height="96" fill="url(#' + fill + ')"/><rect width="300" height="96" fill="url(#gSheen)"/></g>' +
      '<rect width="300" height="9" fill="#2a0509" fill-opacity=".26"/></svg>';
  }

  /* ---------- go ---------- */
  function init() {
    addDefs();
    $$('.frieze').forEach(buildFrieze);
    $$('[data-word],[data-digits],[data-flags],[data-kinds]').forEach(buildRow);
    fillHome();
    wireReserve();
    wireMenu();
    tick();
    setInterval(tick, 1000);

    function layoutAll() { rows.forEach(layoutRow); }
    layoutAll();
    window.addEventListener('load', layoutAll);
    var rt = 0;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layoutAll, 120); });

    if ('IntersectionObserver' in window) {
      var rio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.target._nb) e.target._nb.vis = e.isIntersecting; });
        kick();
      }, { rootMargin: '80px 0px' });
      rows.forEach(function (r) { rio.observe(r.el); });

      var rv = $$('.rv');
      if (reduce) rv.forEach(function (e) { e.classList.add('in'); });
      else {
        var vio = new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); vio.unobserve(e.target); } });
        }, { threshold: 0.12 });
        rv.forEach(function (e) { vio.observe(e); });
      }
    } else {
      rows.forEach(function (r) { r.vis = true; });
      $$('.rv').forEach(function (e) { e.classList.add('in'); });
    }

    document.addEventListener('visibilitychange', function () { if (!document.hidden) { last = performance.now(); kick(); } });
    kick();
    window.__nbReady = true;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
