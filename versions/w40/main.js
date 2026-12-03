/* Noche Buena, carnival masks. Shared by the entrance and home pages. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document;
  var root = doc.documentElement;
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ================= masks, drawn here once ================= */
  var STYLES = [
    { name: 'Vejigante',      f1: '#d3213d', f2: '#8f0c22', g1: '#f9e1a0', g2: '#b8812a', ac: '#7d0a1f', cls: 'has-horns' },
    { name: 'Colombina',      f1: '#f9e1a0', f2: '#d9a13a', g1: '#fff3c8', g2: '#b8812a', ac: '#c8102e', cls: 'has-fea' },
    { name: 'Diablo Cojuelo', f1: '#8f0c22', f2: '#3a0612', g1: '#f2c14e', g2: '#8a5c18', ac: '#f2c14e', cls: 'has-horns' },
    { name: 'Arlequin',       f1: '#c8102e', f2: '#7d0a1f', g1: '#f2c14e', g2: '#b8812a', ac: '#fff3c8', cls: 'has-full' },
    { name: 'Rey Momo',       f1: '#f2c14e', f2: '#c98f2f', g1: '#fff3c8', g2: '#a06a14', ac: '#c8102e', cls: 'has-crown' }
  ];
  var FACE = 'M160 34 C235 34 298 52 304 104 C308 150 282 196 248 224 C222 244 190 252 160 252 C130 252 98 244 72 224 C38 196 12 150 16 104 C22 52 85 34 160 34 Z';
  var EYE_L = 'M30 96 C66 84 112 80 148 106 C130 134 92 140 64 128 C44 120 34 108 30 96 Z';
  var EYE_R = 'M290 96 C254 84 208 80 172 106 C190 134 228 140 256 128 C276 120 286 108 290 96 Z';
  var uid = 0;

  function varsFor(s) {
    return '--f1:' + s.f1 + ';--f2:' + s.f2 + ';--g1:' + s.g1 + ';--g2:' + s.g2 + ';--ac:' + s.ac;
  }
  function eye(side, u) {
    var L = side === 'l';
    var path = L ? EYE_L : EYE_R;
    var cx = L ? 92 : 228;
    return '<g clip-path="url(#e' + side + u + ')">' +
      '<path d="' + path + '" fill="#14040a"/>' +
      '<ellipse cx="' + cx + '" cy="110" rx="66" ry="36" fill="#fbf1dc"/>' +
      '<g class="pup" data-side="' + side + '">' +
      '<circle cx="' + cx + '" cy="111" r="17" style="fill:var(--ac)"/>' +
      '<circle cx="' + cx + '" cy="111" r="9" fill="#14040a"/>' +
      '<circle cx="' + (cx - 5) + '" cy="105" r="3.2" fill="#fff" opacity=".9"/>' +
      '</g></g>' +
      '<path d="' + path + '" fill="none" stroke="url(#g' + u + ')" stroke-width="4" stroke-linejoin="round"/>';
  }
  function maskSVG(si) {
    var s = STYLES[si];
    var u = 'm' + (++uid);
    return '<svg class="mk-svg ' + s.cls + '" viewBox="0 0 320 270" aria-hidden="true" focusable="false" style="' + varsFor(s) + '">' +
      '<defs>' +
      '<linearGradient id="f' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--f1)"/><stop offset="1" style="stop-color:var(--f2)"/></linearGradient>' +
      '<linearGradient id="g' + u + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--g1)"/><stop offset=".55" style="stop-color:var(--g2)"/><stop offset="1" style="stop-color:var(--g1)"/></linearGradient>' +
      '<clipPath id="c' + u + '"><path d="' + FACE + '"/></clipPath>' +
      '<clipPath id="el' + u + '"><path d="' + EYE_L + '"/></clipPath>' +
      '<clipPath id="er' + u + '"><path d="' + EYE_R + '"/></clipPath>' +
      '<pattern id="p' + u + '" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M11 1 L21 11 L11 21 L1 11Z" style="fill:var(--g1)" opacity=".92"/><path d="M11 6 L16 11 L11 16 L6 11Z" style="fill:var(--ac)"/></pattern>' +
      '</defs>' +
      /* horns */
      '<g class="horns">' +
      '<path d="M70 66 C24 70 -2 38 12 2 C18 28 44 42 92 42 Z" fill="url(#g' + u + ')"/>' +
      '<path d="M250 66 C296 70 322 38 308 2 C302 28 276 42 228 42 Z" fill="url(#g' + u + ')"/>' +
      '<path d="M30 40 C46 46 62 50 80 52 M286 40 C270 46 254 50 236 52 M18 22 C34 34 52 42 74 46 M302 22 C286 34 268 42 246 46" stroke="#5a3408" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".55"/>' +
      '</g>' +
      /* crown */
      '<g class="crowng"><path d="M96 48 L108 6 L128 40 L144 0 L160 38 L176 0 L192 40 L212 6 L224 48 Z" fill="url(#g' + u + ')" stroke="#5a3408" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<circle cx="108" cy="14" r="4" fill="#c8102e"/><circle cx="144" cy="9" r="4.5" fill="#c8102e"/><circle cx="176" cy="9" r="4.5" fill="#c8102e"/><circle cx="212" cy="14" r="4" fill="#c8102e"/></g>' +
      /* feather */
      '<g class="fea"><path d="M236 52 C262 20 284 6 312 4 C300 22 296 40 270 62 Z" style="fill:var(--ac)"/><path d="M240 54 C264 28 286 14 308 8" stroke="#fff3c8" stroke-width="2" fill="none"/>' +
      '<path d="M250 58 C268 34 288 24 316 22 C302 40 290 54 262 68 Z" fill="url(#g' + u + ')" opacity=".95"/></g>' +
      /* face */
      '<path d="' + FACE + '" fill="url(#f' + u + ')"/>' +
      '<g clip-path="url(#c' + u + ')">' +
      '<rect x="0" y="38" width="320" height="26" fill="url(#p' + u + ')" opacity=".95"/>' +
      '<rect class="patfull" x="0" y="64" width="320" height="200" fill="url(#p' + u + ')" opacity=".5"/>' +
      '<ellipse cx="160" cy="80" rx="150" ry="40" fill="#fff" opacity=".07"/>' +
      '</g>' +
      '<path d="' + FACE + '" fill="none" stroke="url(#g' + u + ')" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="' + FACE + '" fill="none" style="stroke:var(--g1)" stroke-width="4" stroke-linecap="round" stroke-dasharray="0 10" transform="translate(160 143) scale(.93) translate(-160 -143)"/>' +
      /* cheek filigree */
      '<g fill="none" stroke="url(#g' + u + ')" stroke-width="4" stroke-linecap="round">' +
      '<path d="M44 160 C58 196 96 214 126 206 C108 198 92 184 84 164"/><path d="M276 160 C262 196 224 214 194 206 C212 198 228 184 236 164"/>' +
      '<path d="M60 150 C70 170 92 178 104 172 M260 150 C250 170 228 178 216 172"/></g>' +
      '<g fill="url(#g' + u + ')"><circle cx="44" cy="160" r="4.5"/><circle cx="276" cy="160" r="4.5"/><circle cx="84" cy="164" r="3.5"/><circle cx="236" cy="164" r="3.5"/><circle cx="126" cy="206" r="3.5"/><circle cx="194" cy="206" r="3.5"/></g>' +
      /* eyes */
      eye('l', u) + eye('r', u) +
      '<path d="M20 90 C58 54 120 54 156 88 M300 90 C262 54 200 54 164 88" fill="none" stroke="url(#g' + u + ')" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M26 86 C60 62 112 62 148 86 M294 86 C260 62 208 62 172 86" fill="none" style="stroke:var(--ac)" stroke-width="2" stroke-linecap="round" opacity=".8"/>' +
      /* brow jewel */
      '<path d="M160 40 L172 58 L160 76 L148 58 Z" fill="url(#g' + u + ')" stroke="#5a3408" stroke-width="1.4"/><circle cx="160" cy="58" r="5" fill="#c8102e"/><circle cx="158.5" cy="56.5" r="1.6" fill="#fff" opacity=".8"/>' +
      /* nose */
      '<path d="M160 92 C152 128 146 170 128 198 C146 210 174 210 192 198 C174 170 168 128 160 92 Z" fill="url(#g' + u + ')" stroke="#5a3408" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<path d="M158 110 C154 140 150 166 140 188" stroke="#fff" stroke-width="2.4" fill="none" opacity=".45" stroke-linecap="round"/>' +
      /* smile */
      '<path d="M104 228 Q160 252 216 228" fill="none" stroke="url(#g' + u + ')" stroke-width="5" stroke-linecap="round"/>' +
      '<g fill="url(#g' + u + ')"><circle cx="104" cy="228" r="4"/><circle cx="216" cy="228" r="4"/><circle cx="160" cy="241" r="3.4"/></g>' +
      '</svg>';
  }
  function ribbonSVG() {
    return '<svg viewBox="0 0 30 150" aria-hidden="true" focusable="false"><path d="M4 0 H26 V132 L15 116 L4 132 Z" fill="#c8102e"/><path d="M4 0 H12 V124 L4 132 Z" fill="#8f0c22"/>' +
      '<path d="M9 0 V120 M21 0 V120" stroke="#f2c14e" stroke-width="2.4"/><path d="M4 0 H26 V132 L15 116 L4 132 Z" fill="none" stroke="#f2c14e" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  }

  /* ================= build masks ================= */
  var masks = [];
  var io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.__m.vis = e.isIntersecting; });
    }, { rootMargin: '120px 0px 120px 0px' });
  }
  function initMasks(scope) {
    $$('.mkw[data-mask]', scope).forEach(function (el) {
      if (el.__m) return;
      var si = parseInt(el.getAttribute('data-mask'), 10) || 0;
      var ribs = el.hasAttribute('data-rib');
      var html = '';
      if (ribs) html += '<span class="rib rl">' + ribbonSVG() + '</span><span class="rib rr">' + ribbonSVG() + '</span>';
      html += '<div class="mk"><div class="fl">' + maskSVG(si) + '</div></div>';
      el.innerHTML = html;
      var m = {
        el: el, si: si, mk: $('.mk', el), fl: $('.fl', el),
        pL: $('.pup[data-side="l"]', el), pR: $('.pup[data-side="r"]', el),
        ribs: $$('.rib', el), vis: !io, busy: false,
        ph: Math.random() * 6.28,
        c: { rx: 0, ry: 0, rz: 0, px: 0, py: 0, ra: 0, rb: 0 }
      };
      el.__m = m;
      masks.push(m);
      if (io) io.observe(el);
      if (el.hasAttribute('data-swap')) {
        el.setAttribute('role', 'button');
        el.setAttribute('tabindex', '0');
        el.setAttribute('aria-label', 'Swap mask');
        el.addEventListener('click', function () { swap(m); });
        el.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); swap(m); }
        });
      }
    });
  }

  function applyStyle(m, si) {
    var svg = $('.mk-svg', m.el);
    if (!svg) return;
    var s = STYLES[si];
    svg.setAttribute('style', varsFor(s));
    svg.setAttribute('class', 'mk-svg ' + s.cls);
    m.si = si;
    $$('[data-maskname]').forEach(function (n) { if (n.__for === m.el) n.textContent = s.name; });
  }
  function sparks(m) {
    var host = m.el;
    for (var i = 0; i < 8; i++) {
      var sp = doc.createElement('span');
      sp.className = 'spark';
      host.appendChild(sp);
      var a = (i / 8) * Math.PI * 2 + Math.random() * 0.4;
      var d = 70 + Math.random() * 50;
      if (sp.animate) {
        var an = sp.animate([
          { transform: 'translate(-50%,-50%) rotate(45deg) scale(.4)', opacity: 1 },
          { transform: 'translate(' + (Math.cos(a) * d - 6) + 'px,' + (Math.sin(a) * d - 6) + 'px) rotate(225deg) scale(1)', opacity: 0 }
        ], { duration: 650, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' });
        an.onfinish = (function (n) { return function () { if (n.parentNode) n.parentNode.removeChild(n); }; })(sp);
      } else if (sp.parentNode) { sp.parentNode.removeChild(sp); }
    }
  }
  function swap(m) {
    if (m.busy) return;
    m.busy = true;
    var next = (m.si + 1) % STYLES.length;
    if (reduce || !m.fl.animate) {
      applyStyle(m, next); m.busy = false; return;
    }
    var a = m.fl.animate([{ transform: 'rotateY(0deg) scale(1)' }, { transform: 'rotateY(90deg) scale(.94)' }],
      { duration: 170, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' });
    a.onfinish = function () {
      applyStyle(m, next);
      sparks(m);
      var b = m.fl.animate([{ transform: 'rotateY(-90deg) scale(.94)' }, { transform: 'rotateY(0deg) scale(1)' }],
        { duration: 330, easing: 'cubic-bezier(.23,1,.32,1)' });
      a.cancel();
      b.onfinish = function () { m.busy = false; };
    };
  }
  initMasks(doc);
  // hero label follows the hero mask
  var heroMask = $('#hero .mkw[data-mask]') || $('.mkw[data-swap]');
  $$('[data-maskname]').forEach(function (n) {
    n.__for = heroMask ? heroMask.parentNode && heroMask : null;
    if (heroMask && heroMask.__m) n.textContent = STYLES[heroMask.__m.si].name;
  });

  /* ================= plumes behind the nine flags ================= */
  var crown = $('.crown');
  if (crown) {
    var items = $$('li', crown);
    var bx = 200, by = 216;
    var out = '<svg class="plumes" viewBox="0 0 400 190" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="plR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f0c22"/><stop offset=".5" stop-color="#e0243f"/><stop offset="1" stop-color="#8f0c22"/></linearGradient>' +
      '<linearGradient id="plG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8812a"/><stop offset=".5" stop-color="#f9e1a0"/><stop offset="1" stop-color="#b8812a"/></linearGradient></defs>';
    items.forEach(function (li, i) {
      var x = parseFloat(li.style.left) / 100 * 400;
      var y = parseFloat(li.style.top) / 100 * 190;
      var dx = x - bx, dy = y - by;
      var L = Math.sqrt(dx * dx + dy * dy);
      var ang = Math.atan2(dx, -dy) * 180 / Math.PI;
      var w = 13 + (i % 2) * 3;
      var g = '<g transform="translate(' + bx + ' ' + by + ') rotate(' + ang.toFixed(1) + ')">' +
        '<path d="M0 0 C' + (-w) + ' ' + (-L * 0.25).toFixed(1) + ' ' + (-w - 6) + ' ' + (-L * 0.72).toFixed(1) + ' 0 ' + (-L).toFixed(1) +
        ' C' + (w + 6) + ' ' + (-L * 0.72).toFixed(1) + ' ' + w + ' ' + (-L * 0.25).toFixed(1) + ' 0 0Z" fill="url(#' + (i % 2 ? 'plG' : 'plR') + ')" stroke="' + (i % 2 ? '#8a5c18' : '#5a0615') + '" stroke-width="1"/>' +
        '<path d="M0 -8 L0 ' + (-L + 6).toFixed(1) + '" stroke="' + (i % 2 ? '#8a5c18' : '#5a0615') + '" stroke-width="1.6"/>';
      for (var k = 26; k < L - 16; k += 13) {
        g += '<path d="M0 ' + (-k) + ' L' + (-9) + ' ' + (-k - 11) + ' M0 ' + (-k) + ' L9 ' + (-k - 11) + '" stroke="' + (i % 2 ? '#8a5c18' : '#5a0615') + '" stroke-width="1" opacity=".45" fill="none"/>';
      }
      out += g + '</g>';
    });
    out += '</svg>';
    crown.insertAdjacentHTML('afterbegin', out);
  }

  /* ================= the pointer / scroll loop ================= */
  var px = 0, py = 0, lastInput = -99999, lastY = window.pageYOffset || 0, sv = 0;
  function setPointer(x, y) { px = x; py = y; lastInput = performance.now(); }
  window.addEventListener('pointermove', function (e) { setPointer(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener('pointerdown', function (e) { setPointer(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener('touchstart', function (e) { var t = e.touches[0]; if (t) setPointer(t.clientX, t.clientY); }, { passive: true });
  window.addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) setPointer(t.clientX, t.clientY); }, { passive: true });

  var running = false, raf = 0;
  function lerp(a, b, k) { return a + (b - a) * k; }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    var vw = window.innerWidth, vh = window.innerHeight;
    var sy = window.pageYOffset || 0;
    sv = lerp(sv, sy - lastY, 0.22);
    lastY = sy;
    var active = (t - lastInput) < 4500;
    var nod = clamp(-sv * 0.9, -16, 16);
    for (var i = 0; i < masks.length; i++) {
      var m = masks[i];
      if (!m.vis) continue;
      var r = m.el.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var tx, ty;
      if (active) {
        tx = clamp((px - cx) / (vw * 0.45), -1, 1);
        ty = clamp((py - cy) / (vh * 0.45), -1, 1);
      } else {
        tx = Math.sin(t / 1700 + m.ph) * 0.75;
        ty = Math.sin(t / 2300 + m.ph * 1.7) * 0.4;
      }
      ty = clamp(ty + sv / 38, -1, 1);
      var pos = (cy - vh / 2) / vh;
      var trx = -ty * 9 + nod;
      var try_ = tx * 17;
      var trz = pos * 9 + tx * 3;
      var c = m.c;
      c.rx = lerp(c.rx, trx, 0.14);
      c.ry = lerp(c.ry, try_, 0.14);
      c.rz = lerp(c.rz, trz, 0.14);
      c.px = lerp(c.px, tx * 14, 0.2);
      c.py = lerp(c.py, ty * 7, 0.2);
      m.mk.style.transform = 'rotateX(' + c.rx.toFixed(2) + 'deg) rotateY(' + c.ry.toFixed(2) + 'deg) rotateZ(' + c.rz.toFixed(2) + 'deg)';
      var pt = 'translate(' + c.px.toFixed(2) + 'px,' + c.py.toFixed(2) + 'px)';
      if (m.pL) m.pL.style.transform = pt;
      if (m.pR) m.pR.style.transform = pt;
      for (var j = 0; j < m.ribs.length; j++) {
        var dir = j ? 1 : -1;
        var swing = -c.ry * 1.1 * dir * -1 - sv * 0.5 * dir;
        var ang = dir * 9 + swing * 0.6 + Math.sin(t / 900 + j * 2 + m.ph) * 3;
        m.ribs[j].style.transform = 'rotate(' + ang.toFixed(2) + 'deg)';
      }
    }
  }
  function start() { if (!running && !reduce && masks.length) { running = true; raf = requestAnimationFrame(frame); } }
  function stop() { running = false; cancelAnimationFrame(raf); }
  doc.addEventListener('visibilitychange', function () {
    if (doc.hidden) stop(); else { lastY = window.pageYOffset || 0; start(); }
  });
  start();

  /* ================= reveals ================= */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { rio.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* ================= menu ================= */
  var burger = $('.burger');
  var menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    root.classList.toggle('menu-open', open);
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 820) setMenu(false); });
  }

  /* ================= facts from config ================= */
  var NY = 'America/New_York';
  function fmtOpening() {
    try {
      return new Intl.DateTimeFormat('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: NY
      }).format(new Date(NB.openingDate));
    } catch (e) { return ''; }
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function setText(list, t) { list.forEach(function (el) { el.textContent = t; }); }
  var cdWrap = $('[data-count]');
  var cdEls = {};
  ['d', 'h', 'm', 's'].forEach(function (k) { cdEls[k] = $('[data-cd="' + k + '"]'); });
  var openLines = $$('[data-openline]');
  var statuses = $$('[data-status]');
  function tick() {
    var now = Date.now();
    var o = Date.parse(NB.openingDate);
    var c = Date.parse(NB.closingDate);
    if (isNaN(o)) return;
    if (now < o) {
      var left = Math.max(0, Math.floor((o - now) / 1000));
      if (cdEls.d) cdEls.d.textContent = Math.floor(left / 86400);
      if (cdEls.h) cdEls.h.textContent = pad(Math.floor((left % 86400) / 3600));
      if (cdEls.m) cdEls.m.textContent = pad(Math.floor((left % 3600) / 60));
      if (cdEls.s) cdEls.s.textContent = pad(left % 60);
      if (cdWrap) cdWrap.hidden = false;
      setText(openLines, 'Opening night: ' + fmtOpening());
      setText(statuses, 'Opening night: ' + fmtOpening());
    } else if (!isNaN(c) && now >= c) {
      if (cdWrap) cdWrap.hidden = true;
      setText(openLines, 'See you next Navidad');
      setText(statuses, 'See you next Navidad');
    } else {
      if (cdWrap) cdWrap.hidden = true;
      setText(openLines, 'Now Open');
      setText(statuses, 'Now Open');
    }
  }
  tick();
  setInterval(function () { if (!doc.hidden) tick(); }, 1000);

  var hoursList = $('[data-hours]');
  if (hoursList && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: NY }).format(new Date()); } catch (e) {}
    var live = Date.now() >= Date.parse(NB.openingDate) && Date.now() < Date.parse(NB.closingDate);
    hoursList.innerHTML = '';
    NB.hours.forEach(function (row, i) {
      var li = doc.createElement('li');
      var isToday = live && row.day === today;
      if (isToday) li.className = 'today';
      li.innerHTML = '<span class="mkw tiny" data-mask="' + (i % STYLES.length) + '" aria-hidden="true"></span>' +
        '<span class="day"></span><span class="time"></span>';
      $('.day', li).textContent = row.day;
      $('.time', li).textContent = row.time;
      if (isToday) {
        var tag = doc.createElement('em');
        tag.className = 'tonight';
        tag.textContent = 'Tonight';
        $('.day', li).appendChild(tag);
      }
      hoursList.appendChild(li);
    });
    initMasks(hoursList);
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;

  var pkg = $('[data-pkg]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = '';
    NB.packageIncludes.forEach(function (t) {
      var li = doc.createElement('li');
      li.textContent = t;
      pkg.appendChild(li);
    });
  }

  setText($$('[data-venue]'), NB.venue || 'our room');
  setText($$('[data-address]'), NB.address || 'Address coming soon');
  setText($$('[data-area]'), NB.area || 'New York City');
  var maps = $('[data-maps]');
  if (maps) {
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]', maps), gg = $('[data-google]', maps);
      if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
      if (gg) gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    } else { maps.hidden = true; }
  }
  var ig = $('[data-ig]');
  if (ig) {
    if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; } else { ig.hidden = true; }
  }

  /* ================= reserve buttons ================= */
  function showSoon(card) {
    if (!card) return;
    var n = $('[data-soon]', card);
    if (n) n.hidden = false;
  }
  $$('[data-reserve]').forEach(function (a) {
    var kind = a.getAttribute('data-reserve');
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
    } else {
      a.setAttribute('href', '#reserve');
      if (kind === 'card') {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a.closest('.sc')); });
      }
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: large party inquiry'));
    } else {
      a.setAttribute('href', '#reserve');
      a.addEventListener('click', function () { showSoon($('.sc-3')); });
    }
  });

  window.__nbReady = true;
})();
