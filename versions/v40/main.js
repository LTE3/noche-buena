/* Noche Buena v40: nine flags, nine colour worlds */
(function () {
  'use strict';
  window.__nbReady = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  var NAVY = '#0A0F22';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var F = [
    { c: 'do', n: 'República Dominicana', bg: '#002D62' },
    { c: 'pr', n: 'Puerto Rico', bg: '#BF0A1E' },
    { c: 'cu', n: 'Cuba', bg: '#002A8F' },
    { c: 'jm', n: 'Jamaica', bg: '#0D0D0D' },
    { c: 'co', n: 'Colombia', bg: '#FCD116' },
    { c: 'mx', n: 'México', bg: '#F7F1E3' },
    { c: 've', n: 'Venezuela', bg: '#B8102A' },
    { c: 'hn', n: 'Honduras', bg: '#F3F8FD' },
    { c: 'sv', n: 'El Salvador', bg: '#0F47AF' }
  ];
  var LIGHTS = ['#E3283E', '#FFFFFF', '#3C7BFF', '#FED100', '#FFD83A', '#19A84C', '#E3283E', '#2FA0FF', '#FFFFFF'];

  /* ---------- flag geometry (viewBox 0 0 300 200) ---------- */
  function R(x, y, w, h, f) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"/>'; }
  function star(cx, cy, r, fill) {
    var p = [], i, a, rr;
    for (i = 0; i < 10; i++) {
      a = (Math.PI / 5) * i - Math.PI / 2;
      rr = i % 2 ? r * 0.382 : r;
      p.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1));
    }
    return '<polygon points="' + p.join(' ') + '" fill="' + fill + '"/>';
  }
  function stripes(n, a, b, h) {
    var s = '', i;
    for (i = 0; i < n; i++) { s += R(0, i * h, 300, h + 0.5, i % 2 ? b : a); }
    return s;
  }
  var GEO = {
    'do': function () {
      return R(0, 0, 150, 100, '#002D62') + R(150, 0, 150, 100, '#CE1126') + R(0, 100, 150, 100, '#CE1126') + R(150, 100, 150, 100, '#002D62') +
        R(130, 0, 40, 200, '#fff') + R(0, 80, 300, 40, '#fff') +
        '<circle cx="150" cy="100" r="20" fill="#CE1126"/><circle cx="150" cy="100" r="12" fill="#002D62"/>' + star(150, 100, 7, '#fff');
    },
    'pr': function () {
      return stripes(5, '#ED2939', '#fff', 40) + '<polygon points="0,0 135,100 0,200" fill="#0050F0"/>' + star(44, 100, 32, '#fff');
    },
    'cu': function () {
      return stripes(5, '#002A8F', '#fff', 40) + '<polygon points="0,0 135,100 0,200" fill="#CF142B"/>' + star(44, 100, 32, '#fff');
    },
    'jm': function () {
      return R(0, 0, 300, 200, '#0D0D0D') +
        '<path d="M0 0L300 200M300 0L0 200" stroke="#009B3A" stroke-width="60"/>' +
        '<path d="M0 0L300 200M300 0L0 200" stroke="#FED100" stroke-width="44"/>';
    },
    'co': function () { return R(0, 0, 300, 100, '#FCD116') + R(0, 100, 300, 50, '#003893') + R(0, 150, 300, 50, '#CE1126'); },
    'mx': function () {
      return R(0, 0, 80, 200, '#006847') + R(80, 0, 90, 200, '#F4EFE6') + R(170, 0, 130, 200, '#CE1126') +
        '<circle cx="125" cy="100" r="31" fill="none" stroke="#006847" stroke-width="7" stroke-dasharray="7 4"/>' +
        '<circle cx="125" cy="100" r="20" fill="#B98A4D"/><circle cx="125" cy="92" r="8" fill="#7A4E1D"/>';
    },
    've': function () {
      var s = R(0, 0, 300, 67, '#FFCC00') + R(0, 67, 300, 66, '#00247D') + R(0, 133, 300, 67, '#CF142B'), i, a;
      for (i = 0; i < 8; i++) {
        a = (190 + i * (160 / 7)) * Math.PI / 180;
        s += star(150 + 40 * Math.cos(a), 130 + 40 * Math.sin(a), 7.5, '#fff');
      }
      return s;
    },
    'hn': function () {
      return R(0, 0, 300, 200, '#fff') + R(0, 0, 300, 67, '#0073CF') + R(0, 133, 300, 67, '#0073CF') +
        star(150, 100, 11, '#0073CF') + star(118, 88, 11, '#0073CF') + star(182, 88, 11, '#0073CF') +
        star(118, 112, 11, '#0073CF') + star(182, 112, 11, '#0073CF');
    },
    'sv': function () {
      return R(0, 0, 300, 200, '#fff') + R(0, 0, 300, 67, '#0F47AF') + R(0, 133, 300, 67, '#0F47AF') +
        '<circle cx="150" cy="100" r="26" fill="#fff" stroke="#2E7D32" stroke-width="5" stroke-dasharray="5 3"/>' +
        '<polygon points="150,82 136,112 164,112" fill="#D9A800"/>';
    }
  };
  function geoSvg(code) {
    return '<svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' + GEO[code]() + '</svg>';
  }
  function baubleSvg(code, id) {
    var pres = (code === 'pr' || code === 'cu') ? 'xMinYMid slice' : 'xMidYMid slice';
    return '<svg class="orb" viewBox="0 38 120 134" aria-hidden="true" focusable="false">' +
      '<defs><clipPath id="c' + id + '"><circle cx="60" cy="116" r="54"/></clipPath>' +
      '<radialGradient id="s' + id + '" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>' +
      '<rect x="49" y="38" width="22" height="14" rx="3" fill="#D6DAE4"/><rect x="45" y="48" width="30" height="8" rx="3" fill="#A9B0C2"/><rect x="49" y="40" width="22" height="3" fill="#fff" opacity=".6"/>' +
      '<g clip-path="url(#c' + id + ')"><svg x="6" y="62" width="108" height="108" viewBox="0 0 300 200" preserveAspectRatio="' + pres + '">' + GEO[code]() + '</svg>' +
      '<circle cx="60" cy="116" r="54" fill="url(#s' + id + ')"/></g>' +
      '<ellipse cx="38" cy="90" rx="10" ry="18" fill="#fff" opacity=".4" transform="rotate(35 38 90)"/>' +
      '<circle cx="60" cy="116" r="53" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.5"/></svg>';
  }

  /* ---------- builders ---------- */
  function buildGarland() {
    var g = $('[data-garland]');
    if (!g) return;
    var lens = [26, 60, 34, 74, 22, 66, 38, 56, 30], h = '';
    F.forEach(function (f, i) {
      h += '<div class="bb" data-bauble="' + f.c + '" style="--len:' + lens[i] + 'px;--i:' + i + '"></div>';
    });
    g.innerHTML = h;
  }
  function buildBaubles() {
    var uid = 0;
    $$('[data-bauble]').forEach(function (el) {
      var code = el.getAttribute('data-bauble');
      if (!GEO[code]) return;
      uid++;
      el.insertAdjacentHTML('afterbegin', '<i class="string"></i>' + baubleSvg(code, code + uid));
      el.addEventListener('pointerdown', function () {
        el.classList.remove('ring');
        void el.offsetWidth;
        el.classList.add('ring');
      });
    });
  }
  function buildGeo() {
    $$('[data-geo]').forEach(function (el) {
      var code = el.getAttribute('data-geo');
      if (GEO[code]) el.insertAdjacentHTML('afterbegin', geoSvg(code));
    });
  }
  function buildLights() {
    var box = $('[data-lights]');
    if (!box) return;
    var n = 19, h = '<svg viewBox="0 0 100 56" preserveAspectRatio="none"><path d="M0 4Q50 52 100 4"/></svg>', i, t, y;
    for (i = 0; i < n; i++) {
      t = (i + 0.5) / n;
      y = 2 * (1 - t) * t * 52 + (1 - t) * (1 - t) * 4 + t * t * 4;
      h += '<i style="left:' + (t * 100).toFixed(2) + '%;top:' + (y + 1).toFixed(1) + 'px;--c:' + LIGHTS[i % LIGHTS.length] + ';--dl:' + (-(i % 5) * 0.5).toFixed(1) + 's"></i>';
    }
    box.innerHTML = h;
  }

  /* ---------- band wipes ---------- */
  function makeWipe(band, idx) {
    var type = band.getAttribute('data-wipe') || 'bars';
    var w = document.createElement('div'), h = '', k;
    w.className = 'wipe';
    w.setAttribute('aria-hidden', 'true');
    w.style.setProperty('--c', idx === 0 ? NAVY : F[idx - 1].bg);
    if (type === 'bars') {
      for (k = 0; k < 5; k++) h += '<i class="' + (k % 2 ? 'dn' : 'up') + '" style="--k:' + k + ';left:' + (k * 19.85) + '%"></i>';
    } else if (type === 'stripes') {
      for (k = 0; k < 5; k++) h += '<i class="' + (k % 2 ? 'rt' : 'lf') + '" style="--k:' + k + ';top:' + (k * 19.85) + '%"></i>';
    } else if (type === 'tri') {
      h = '<i class="t1"></i><i class="t2" style="--k:1"></i>';
    } else {
      h = '<i class="q1"></i><i class="q2" style="--k:1"></i><i class="q3" style="--k:1"></i><i class="q4" style="--k:2"></i>';
    }
    w.innerHTML = h;
    band.appendChild(w);
    return w;
  }

  function initBands() {
    var bands = $$('.band[data-flag]');
    if (!bands.length) return;
    var hasIO = 'IntersectionObserver' in window;
    if (reduce || !hasIO) {
      bands.forEach(function (b) { b.classList.add('in'); });
    } else {
      var wipes = bands.map(function (b, i) { return makeWipe(b, i); });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var b = e.target;
          b.classList.add('in');
          io.unobserve(b);
          var w = wipes[bands.indexOf(b)];
          if (w) setTimeout(function () { if (w.parentNode) w.parentNode.removeChild(w); }, 1800);
        });
      }, { rootMargin: '0px 0px -22% 0px', threshold: 0 });
      bands.forEach(function (b) { io.observe(b); });
    }

    /* rail tracking */
    var links = $$('.rail a'), pill = $('[data-rail-name]');
    function setActive(i) {
      links.forEach(function (a, j) {
        if (j === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      if (pill) {
        if (i < 0) { pill.classList.remove('show'); return; }
        pill.innerHTML = '<b>' + (i < 9 ? '0' : '') + (i + 1) + '</b>' + F[i].n;
        pill.classList.add('show');
      }
    }
    if (hasIO) {
      var io2 = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          setActive(e.target.id === 'hero' ? -1 : bands.indexOf(e.target));
        });
      }, { rootMargin: '-50% 0px -50% 0px', threshold: 0 });
      var hero = $('#hero');
      if (hero) io2.observe(hero);
      bands.forEach(function (b) { io2.observe(b); });
    }
  }

  /* ---------- nav ---------- */
  function initNav() {
    var burger = $('.burger'), panel = $('#panel');
    if (!burger || !panel) return;
    function set(open) {
      panel.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () { set(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  }

  /* ---------- reserve actions ---------- */
  function showStatus(name) {
    var s = $('[data-status="' + name + '"]');
    if (s) s.hidden = false;
  }
  function initActions() {
    $$('[data-act]').forEach(function (el) {
      var act = el.getAttribute('data-act');
      if (act === 'table' || act === 'package') {
        if (NB.reserveUrl) {
          var a = document.createElement('a');
          a.className = el.className;
          a.textContent = el.textContent;
          a.href = NB.reserveUrl;
          a.target = '_blank';
          a.rel = 'noopener';
          el.parentNode.replaceChild(a, el);
        } else {
          el.addEventListener('click', function () { showStatus(act); });
        }
      } else {
        if (NB.email) {
          el.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent(act === 'large' ? 'Large party inquiry' : 'Private party inquiry'));
        } else {
          el.addEventListener('click', function () { showStatus(act); });
        }
      }
    });
  }

  /* ---------- hours + location ---------- */
  function nyWeekday() {
    try { return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); }
    catch (e) { return ''; }
  }
  function initFacts() {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      var now = Date.now(), inSeason = now >= new Date(NB.openingDate).getTime() && now < new Date(NB.closingDate).getTime();
      var today = nyWeekday().toLowerCase(), h = '';
      NB.hours.forEach(function (r) {
        var isToday = inSeason && r.day.toLowerCase() === today;
        h += '<li' + (isToday ? ' class="today"' : '') + '><span class="d">' + r.day + (isToday ? '<em>Tonight</em>' : '') + '</span><span class="t">' + r.time + '</span></li>';
      });
      list.innerHTML = h;
    }
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;
    var v = $('[data-venue]'), ad = $('[data-address]'), ar = $('[data-area]');
    if (v && NB.venue) v.textContent = NB.venue;
    if (ad && NB.address) ad.textContent = NB.address;
    if (ar && NB.area) ar.textContent = NB.area;
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery), ap = $('[data-apple]'), gg = $('[data-google]');
      if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
      if (gg) { gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gg.hidden = false; }
    }
    var ig = $('[data-insta]');
    if (ig && NB.instagram) { ig.href = 'https://www.instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }
  }

  /* ---------- countdown ---------- */
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtDate(d) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d) + ' ET';
    } catch (e) { return d.toDateString(); }
  }
  function initCountdown() {
    var wrap = $('[data-cd-wrap]'), lines = $$('[data-open-line]'), lab = $('[data-cd-label]');
    if (!wrap && !lines.length) return;
    var o = new Date(NB.openingDate).getTime(), c = new Date(NB.closingDate).getTime();
    if (isNaN(o) || isNaN(c)) { if (wrap) wrap.hidden = true; return; }
    var u = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { u[k] = $('[data-u="' + k + '"]'); });
    function tick() {
      var now = Date.now(), state = now < o ? 'before' : (now < c ? 'open' : 'after'), diff, text;
      if (wrap) wrap.hidden = state !== 'before';
      if (lab) lab.hidden = state !== 'before';
      if (state === 'before') {
        diff = Math.max(0, Math.floor((o - now) / 1000));
        if (u.d) u.d.textContent = pad(Math.floor(diff / 86400));
        if (u.h) u.h.textContent = pad(Math.floor(diff % 86400 / 3600));
        if (u.m) u.m.textContent = pad(Math.floor(diff % 3600 / 60));
        if (u.s) u.s.textContent = pad(diff % 60);
        text = fmtDate(new Date(o));
      } else {
        text = state === 'open' ? 'Now Open' : 'See you next Navidad';
      }
      lines.forEach(function (l) { l.textContent = text; });
    }
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- splash enter ---------- */
  function initEnter() {
    var a = $('[data-enter]'), cur = $('[data-curtain]');
    if (!a) return;
    if (cur) {
      cur.innerHTML = LIGHTS.map(function (c, i) { return '<i style="--c:' + c + ';--k:' + i + '"></i>'; }).join('');
    }
    a.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1 || !cur) return;
      e.preventDefault();
      root.classList.add('leaving');
      setTimeout(function () { window.location.href = a.getAttribute('href'); }, 850);
    });
    window.addEventListener('pageshow', function () { root.classList.remove('leaving'); });
  }

  /* ---------- go ---------- */
  document.addEventListener('visibilitychange', function () { root.classList.toggle('paused', document.hidden); });
  try { buildGarland(); } catch (e) {}
  try { buildBaubles(); buildGeo(); buildLights(); } catch (e) {}
  try { initBands(); } catch (e) { $$('.band').forEach(function (b) { b.classList.add('in'); }); }
  initNav();
  initActions();
  initFacts();
  initCountdown();
  initEnter();
})();
