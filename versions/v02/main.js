/* Noche Buena v02 : Evergreen Velvet
   Shared by splash and home. Reads facts from window.NB (shared/config.js, loaded first).
   Everything is wrapped so one failing block cannot take down the others. */
(function () {
  'use strict';
  var root = document.documentElement;
  root.setAttribute('data-nb', 'ready'); // tells the head failsafe that JS is running

  var NB = window.NB || {};
  var page = document.body.getAttribute('data-page');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var safe = function (fn) { try { fn(); } catch (e) { if (window.console) console.warn('nb:', e); } };

  /* ---------------- garland (signature) ---------------- */
  var uid = 0;
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var f1 = function (n) { return n.toFixed(1); };

  var GRADS = [
    ['#fff0c4', '#e8ad48', '#8a5a1a'],
    ['#f0808a', '#9b1b2a', '#45030a'],
    ['#fff8ea', '#f0dabf', '#a9895a'],
    ['#6fcf9a', '#1e6b45', '#08301f']
  ];

  function buildGarland(el) {
    var W = Math.round(el.clientWidth || window.innerWidth);
    var H = Math.round(el.clientHeight || 118);
    if (W < 40) return;
    var id = 'gl' + (uid++);
    var rnd = rng(11);
    var n = Math.max(2, Math.round(W / (W < 600 ? 150 : 200)));
    var x0 = -8, sw = (W + 16) / n, y0 = 6;
    var sag = Math.min(H * 0.3, sw * 0.28);
    var cy = y0 + 2 * sag;
    var out = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true" focusable="false"><defs>';
    GRADS.forEach(function (g, k) {
      out += '<radialGradient id="' + id + 'g' + k + '" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="' + g[0] + '"/><stop offset=".55" stop-color="' + g[1] + '"/><stop offset="1" stop-color="' + g[2] + '"/></radialGradient>';
    });
    out += '</defs>';

    for (var i = 0; i < n; i++) {
      var xa = x0 + i * sw, xb = xa + sw, xm = (xa + xb) / 2;
      var pt = function (t) {
        var u = 1 - t;
        var x = u * u * xa + 2 * u * t * xm + t * t * xb;
        var y = u * u * y0 + 2 * u * t * cy + t * t * y0;
        var dx = 2 * u * (xm - xa) + 2 * t * (xb - xm);
        var dy = 2 * u * (cy - y0) + 2 * t * (y0 - cy);
        var l = Math.sqrt(dx * dx + dy * dy) || 1;
        return { x: x, y: y, tx: dx / l, ty: dy / l };
      };
      var dark = '', light = '', count = Math.round(sw / 5.5), k;
      for (k = 0; k <= count; k++) {
        var p = pt(k / count), nx = -p.ty, ny = p.tx; // normal, points down
        var L = 9 + rnd() * 7, s = (rnd() - 0.5) * 1.5;
        dark += 'M' + f1(p.x) + ' ' + f1(p.y) + 'L' + f1(p.x + nx * L * 0.85 + p.tx * L * s) + ' ' + f1(p.y + ny * L * 0.85 + p.ty * L * s);
        L = 5 + rnd() * 4; s = (rnd() - 0.5) * 1.5;
        dark += 'M' + f1(p.x) + ' ' + f1(p.y) + 'L' + f1(p.x - nx * L + p.tx * L * s) + ' ' + f1(p.y - ny * L + p.ty * L * s);
        L = 6 + rnd() * 6; s = (rnd() - 0.5) * 2;
        light += 'M' + f1(p.x) + ' ' + f1(p.y + 1) + 'L' + f1(p.x + nx * L + p.tx * L * s) + ' ' + f1(p.y + 1 + ny * L + p.ty * L * s);
      }
      var base = 'M' + f1(xa) + ' ' + y0 + 'Q' + f1(xm) + ' ' + f1(cy) + ' ' + f1(xb) + ' ' + y0;
      out += '<g class="swag" style="--sd:' + (6 + rnd() * 3).toFixed(1) + 's;--sl:-' + (rnd() * 6).toFixed(1) + 's">' +
        '<path d="' + base + '" fill="none" stroke="#0a2c1e" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="' + dark + '" fill="none" stroke="#14532d" stroke-width="2.3" stroke-linecap="round"/>' +
        '<path d="' + light + '" fill="none" stroke="#2c8a5a" stroke-width="1.7" stroke-linecap="round"/>' +
        '<path d="' + base + '" fill="none" stroke="#1e6b45" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>';
      for (k = 0; k < 3; k++) {
        var bp = pt(0.15 + rnd() * 0.7);
        out += '<circle cx="' + f1(bp.x - bp.ty * 5) + '" cy="' + f1(bp.y + bp.tx * 5) + '" r="2.4" fill="#c4283a"/>';
      }
      var ts = sw < 150 ? [0.32, 0.68] : [0.2, 0.5, 0.8];
      for (var j = 0; j < ts.length; j++) {
        var q = pt(ts[j]);
        var kind = (i * 2 + j) % 5, isStar = kind === 4, gi = kind % 4;
        var r = (j === 1 && ts.length === 3 ? 11 : 9) + (rnd() > 0.6 ? 1 : 0);
        var span = isStar ? 2.6 * r : 2 * r;
        var maxL = H - 6 - q.y - 4 - span;
        var Lh = Math.max(8, Math.min(14 + rnd() * 16, maxL));
        var dur = (3 + rnd() * 1.8).toFixed(2), del = (-rnd() * 5).toFixed(2);
        var cxp = q.x, top = q.y;
        out += '<g class="orn hit" style="--od:' + dur + 's;--ol:' + del + 's">' +
          '<line x1="' + f1(cxp) + '" y1="' + f1(top) + '" x2="' + f1(cxp) + '" y2="' + f1(top + Lh) + '" stroke="#e8ad48" stroke-width="1.2"/>' +
          '<rect x="' + f1(cxp - 3) + '" y="' + f1(top + Lh - 1) + '" width="6" height="5" rx="1" fill="#c98a32"/>';
        if (isStar) {
          var sc = (r * 1.3) / 12;
          out += '<path transform="translate(' + f1(cxp - 12 * sc) + ' ' + f1(top + Lh + 4) + ') scale(' + sc.toFixed(3) + ')" fill="url(#' + id + 'g0)" d="M12 0c.6 7.6 3.5 10.6 12 12-8.5 1.4-11.4 4.4-12 12-.6-7.6-3.5-10.6-12-12C8.5 10.6 11.4 7.6 12 0z"/>' +
            '<circle cx="' + f1(cxp) + '" cy="' + f1(top + Lh + 4 + 12 * sc) + '" r="' + (r + 6) + '" fill="transparent"/>';
        } else {
          var by = top + Lh + 3 + r;
          out += '<circle cx="' + f1(cxp) + '" cy="' + f1(by) + '" r="' + r + '" fill="url(#' + id + 'g' + gi + ')"/>' +
            '<ellipse cx="' + f1(cxp) + '" cy="' + f1(by + r * 0.1) + '" rx="' + r + '" ry="' + f1(r * 0.28) + '" fill="none" stroke="#f6ce7c" stroke-opacity=".7"/>' +
            '<ellipse cx="' + f1(cxp - r * 0.35) + '" cy="' + f1(by - r * 0.4) + '" rx="' + f1(r * 0.22) + '" ry="' + f1(r * 0.13) + '" fill="#fff" fill-opacity=".7" transform="rotate(-30 ' + f1(cxp - r * 0.35) + ' ' + f1(by - r * 0.4) + ')"/>' +
            '<circle cx="' + f1(cxp) + '" cy="' + f1(by) + '" r="' + (r + 7) + '" fill="transparent"/>';
        }
        out += '</g>';
      }
      out += '</g>';
    }
    // bows at the junctions
    for (var b = 1; b < n; b++) {
      var bx = x0 + b * sw;
      out += '<g transform="translate(' + f1(bx) + ' ' + (y0 + 3) + ')">' +
        '<path d="M0 0C-13 -9 -16 7 0 2C16 7 13 -9 0 0Z" fill="#b2202f" stroke="#e8ad48" stroke-width=".8"/>' +
        '<path d="M-2 3L-8 15L-2 12ZM2 3L8 15L2 12Z" fill="#8f1623"/>' +
        '<circle cx="0" cy="1.2" r="3.3" fill="#e8ad48"/></g>';
    }
    out += '</svg>';
    el.innerHTML = out;
    el.setAttribute('data-w', W);
  }

  safe(function () {
    var gl = $$('[data-garland]');
    if (!gl.length) return;
    gl.forEach(buildGarland);
    var t;
    window.addEventListener('resize', function () {
      clearTimeout(t);
      t = setTimeout(function () {
        gl.forEach(function (el) {
          var w = Math.round(el.clientWidth || window.innerWidth);
          if (Math.abs(w - (+el.getAttribute('data-w') || 0)) > 24) buildGarland(el);
        });
      }, 200);
    });
    // click or tap an ornament to set it swinging hard
    gl.forEach(function (el) {
      el.addEventListener('click', function (e) {
        var o = e.target.closest ? e.target.closest('.orn') : null;
        if (!o) return;
        o.classList.remove('kick');
        void o.getBoundingClientRect();
        o.classList.add('kick');
        o.addEventListener('animationend', function h(ev) {
          if (ev.animationName !== 'pendkick') return;
          o.classList.remove('kick'); o.removeEventListener('animationend', h);
        });
      });
    });
    // home: the garland tucks away once you scroll, so it never sits on top of reading text
    if (page === 'home') {
      var nav = $('.nav [data-garland]'), tick = false;
      var upd = function () { tick = false; if (nav) nav.classList.toggle('tuck', window.scrollY > 140); };
      window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
      upd();
    }
  });

  // pause ambient CSS loops when the tab is hidden
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* ---------------- countdown / opening state ---------------- */
  safe(function () {
    var open = new Date(NB.openingDate).getTime(), close = new Date(NB.closingDate).getTime();
    if (isNaN(open)) return;
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    var label = $('[data-label]'), cells = $('[data-cells]'), status = $('[data-status]'),
        dateEl = $('[data-opendate]'), chip = $('[data-chip]');
    var dEl = $('[data-d]'), hEl = $('[data-h]'), mEl = $('[data-m]'), sEl = $('[data-s]');
    var longDate = '', shortDate = '';
    try {
      var parts = {};
      new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })
        .formatToParts(new Date(open)).forEach(function (p) { parts[p.type] = p.value; });
      longDate = parts.weekday + ', ' + parts.month + ' ' + parts.day + ' at ' + parts.hour + ':' + parts.minute + ' ' + (parts.dayPeriod || '') + ' ' + (parts.timeZoneName || '');
      longDate = longDate.replace(/\s+/g, ' ').trim();
      var m2 = {};
      new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric' })
        .formatToParts(new Date(open)).forEach(function (p) { m2[p.type] = p.value; });
      shortDate = m2.month + ' ' + m2.day;
    } catch (e) { /* older browsers: leave dates blank */ }

    var timer = null;
    function set(el, v) { if (el && el.textContent !== v) el.textContent = v; }
    function render() {
      var now = Date.now();
      if (now < open) {
        var s = Math.max(0, Math.floor((open - now) / 1000));
        set(dEl, pad(Math.floor(s / 86400))); set(hEl, pad(Math.floor(s % 86400 / 3600)));
        set(mEl, pad(Math.floor(s % 3600 / 60))); set(sEl, pad(s % 60));
        set(dateEl, longDate);
        if (chip) { chip.hidden = !shortDate; set(chip, 'Opens ' + shortDate); }
      } else {
        if (timer) { clearInterval(timer); timer = null; }
        var live = isNaN(close) || now < close;
        if (cells) cells.hidden = true;
        if (label) label.hidden = true;
        if (status) { status.hidden = false; set(status, live ? 'Now Open' : 'See you next Navidad'); }
        set(dateEl, live ? 'Thursday to Sunday, 5 PM until late' : '');
        if (dateEl && !live) dateEl.hidden = true;
        if (chip) { chip.hidden = false; set(chip, live ? 'Now Open' : 'See you next Navidad'); }
      }
    }
    render();
    if (Date.now() < open) {
      var start = function () { if (!timer) timer = setInterval(render, 1000); };
      start();
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) { clearInterval(timer); timer = null; }
        else if (Date.now() < open) { render(); start(); }
        else render();
      });
    }
  });

  if (page !== 'home') return;

  /* ---------------- home ---------------- */

  // flags
  safe(function () {
    var ul = $('[data-flags]');
    if (!ul || !NB.flags) return;
    var frag = document.createDocumentFragment();
    NB.flags.forEach(function (f, i) {
      var li = document.createElement('li');
      li.className = 'flag';
      li.style.setProperty('--fs', (5 + (i % 3) * 0.7).toFixed(1) + 's');
      li.style.setProperty('--fl', '-' + (i * 0.8).toFixed(1) + 's');
      var img = document.createElement('img');
      img.src = '../../../assets/flags/' + f.code + '.' + f.ext;
      img.alt = f.name; img.width = 90; img.height = 60;
      li.appendChild(img); frag.appendChild(li);
    });
    ul.appendChild(frag);
  });

  // menu
  safe(function () {
    var burger = $('#burger'), menu = $('#menu');
    if (!burger || !menu) return;
    function setOpen(v) {
      menu.classList.toggle('open', v);
      burger.setAttribute('aria-expanded', v ? 'true' : 'false');
      burger.setAttribute('aria-label', v ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function (e) { e.stopPropagation(); setOpen(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !menu.contains(e.target) && !burger.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) { setOpen(false); burger.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setOpen(false); });
  });

  // reserve + inquire wiring
  safe(function () {
    $$('[data-reserve-link]').forEach(function (a) {
      if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = '_blank'; a.rel = 'noopener'; }
    });
    $$('[data-book]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (NB.reserveUrl) { window.open(NB.reserveUrl, '_blank', 'noopener'); return; }
        var card = btn.closest('.card'), old = $('.soon', card);
        if (old) { old.remove(); }
        var p = document.createElement('p');
        p.className = 'soon'; p.setAttribute('role', 'status');
        p.textContent = 'Reservations open soon. Check back, or come find us on opening night.';
        btn.insertAdjacentElement('afterend', p);
      });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry');
      } else if (a.closest('.card')) {
        a.addEventListener('click', function () {
          var card = a.closest('.card');
          if ($('.soon', card)) return;
          var p = document.createElement('p');
          p.className = 'soon'; p.setAttribute('role', 'status');
          p.textContent = 'Group inquiries open soon.';
          a.insertAdjacentElement('afterend', p);
        });
      }
    });
  });

  // hours
  safe(function () {
    var ul = $('[data-hours]');
    if (ul && NB.hours) {
      NB.hours.forEach(function (h) {
        var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span');
        a.textContent = h.day; b.textContent = h.time;
        li.appendChild(a); li.appendChild(b); ul.appendChild(li);
      });
    }
    var c = $('[data-closed]');
    if (c) c.textContent = NB.closedLine || '';
  });

  // location, maps, instagram
  safe(function () {
    var v = $('[data-venue]'), a = $('[data-address]'), chips = $('[data-areachips]');
    if (v) { if (NB.venue) v.textContent = 'Hosted at ' + NB.venue; else v.hidden = true; }
    if (a) a.textContent = NB.address || 'Address coming soon';
    if (chips) {
      [NB.area, 'Neighborhood and transit details coming soon'].forEach(function (t) {
        if (!t) return;
        var s = document.createElement('span'); s.className = 'chip'; s.textContent = t; chips.appendChild(s);
      });
    }
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      $('[data-apple]', maps).href = 'https://maps.apple.com/?q=' + q;
      $('[data-google]', maps).href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      var l = $('[data-iglink]', ig);
      l.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
      l.textContent = 'Instagram @' + NB.instagram;
      ig.hidden = false;
    }
  });

  // scroll reveals (once)
  safe(function () {
    var els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  });
})();
