/* Noche Buena v14 - El Mapa. Vanilla JS, no dependencies. Reads facts from window.NB. */
(function () {
  'use strict';
  window.__nbReady = true;

  var NB = window.NB || {};
  var doc = document;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = doc.body.getAttribute('data-root') || '../../';
  var NY = { lat: 40.7128, lon: -74.006, x: 308, y: 14 };
  var DIRS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];

  /* Nine countries, in the owner's order. dot = true place on the chart, pin = where the flag stands,
     ctl = control point that bends the route. Chart units: viewBox 0 -14 440 444. */
  var C = [
    { code: 'do', name: 'Dominican Republic', ext: 'webp', cap: 'Santo Domingo', lat: 18.4861, lon: -69.9312, dot: [352, 257], pin: [340, 291], ctl: [405, 120], es: true },
    { code: 'pr', name: 'Puerto Rico', ext: 'svg', cap: 'San Juan', lat: 18.4655, lon: -66.1057, dot: [394, 260], pin: [410, 288], ctl: [432, 120], es: true },
    { code: 'cu', name: 'Cuba', ext: 'svg', cap: 'Havana', lat: 23.1136, lon: -82.3666, dot: [216, 210], pin: [230, 247], ctl: [190, 90], es: true },
    { code: 'jm', name: 'Jamaica', ext: 'svg', cap: 'Kingston', lat: 17.9712, lon: -76.7936, dot: [277, 264], pin: [277, 297], ctl: [252, 150], es: false },
    { code: 'co', name: 'Colombia', ext: 'svg', cap: 'Bogotá', lat: 4.711, lon: -74.0721, dot: [307, 408], pin: [336, 410], ctl: [330, 210], es: true },
    { code: 'mx', name: 'Mexico', ext: 'webp', cap: 'Mexico City', lat: 19.4326, lon: -99.1332, dot: [32, 248], pin: [58, 306], ctl: [70, 30], es: true },
    { code: 've', name: 'Venezuela', ext: 'svg', cap: 'Caracas', lat: 10.4806, lon: -66.9036, dot: [386, 346], pin: [388, 378], ctl: [350, 170], es: true },
    { code: 'hn', name: 'Honduras', ext: 'svg', cap: 'Tegucigalpa', lat: 14.0723, lon: -87.1921, dot: [163, 307], pin: [192, 280], ctl: [150, 130], es: true },
    { code: 'sv', name: 'El Salvador', ext: 'webp', cap: 'San Salvador', lat: 13.6929, lon: -89.2182, dot: [141, 311], pin: [118, 343], ctl: [95, 120], es: true }
  ];
  var byCode = {};
  C.forEach(function (c) { byCode[c.code] = c; });
  // let config override names / file types if it lists them
  (NB.flags || []).forEach(function (f) {
    var c = byCode[f.code];
    if (c) { c.name = f.name || c.name; c.ext = f.ext || c.ext; }
  });
  var flagSrc = function (c) { return root + 'assets/flags/' + c.code + '.' + c.ext; };

  /* ---------- geo helpers ---------- */
  var RAD = Math.PI / 180;
  function bearing(a, b) {
    var f1 = a.lat * RAD, f2 = b.lat * RAD, dl = (b.lon - a.lon) * RAD;
    var y = Math.sin(dl) * Math.cos(f2);
    var x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl);
    return (Math.atan2(y, x) / RAD + 360) % 360;
  }
  function miles(a, b) {
    var f1 = a.lat * RAD, f2 = b.lat * RAD, df = f2 - f1, dl = (b.lon - a.lon) * RAD;
    var h = Math.sin(df / 2) * Math.sin(df / 2) + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) * Math.sin(dl / 2);
    return 3958.8 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  }
  function dirName(b) { return DIRS[Math.round(b / 22.5) % 16]; }

  /* ---------- the chart ---------- */
  var LAND_MAIN = 'M0 -14 H352 L352 2 L346 8 L338 10 L326 12 L316 13 L308 15 L306 26 L296 44 L292 62 L292 75 L262 96 L231 110 L227 129 L236 150 L241 178 L231 186 L222 175 L212 156 L203 137 L187 135 L163 129 L141 142 L110 134 L79 140 L53 156 L53 177 L46 218 L65 251 L84 263 L121 257 L127 233 L143 228 L167 229 L163 253 L152 281 L154 289 L177 288 L207 297 L201 330 L205 352 L220 363 L244 358 L269 368 L292 347 L299 341 L335 326 L334 345 L349 337 L386 346 L418 345 L440 344 V430 H272 L275 419 L272 396 L266 380 L252 376 L240 384 L228 382 L203 368 L180 352 L160 325 L159 317 L143 316 L121 308 L93 288 L77 286 L55 288 L23 277 L0 270 Z';
  var LAND_CUBA = 'M188 222 L200 214 L216 208 L226 209 L242 212 L253 215 L265 220 L275 225 L286 230 L298 237 L306 240 L295 244 L280 243 L267 245 L255 238 L242 226 L238 221 L225 220 L215 219 L200 224 Z';
  var LAND_HISP = 'M305 262 L312 252 L316 244 L330 242 L352 244 L368 250 L372 258 L365 262 L352 262 L342 266 L330 266 L322 260 L314 268 L306 268 Z';
  var LAND_PR = 'M381 258 L392 256 L402 258 L400 264 L390 266 L382 264 Z';
  var LAND_JM = 'M259 262 Q262 257 270 257 Q280 258 285 262 Q283 268 275 269 Q265 268 259 262 Z';
  var LAND_ALL = LAND_MAIN + ' ' + LAND_CUBA + ' ' + LAND_HISP + ' ' + LAND_PR + ' ' + LAND_JM;
  var HILLS = 'M12 200 l4 -7 l4 7 M22 214 l4 -7 l4 7 M10 228 l4 -7 l4 7 M28 268 l4 -7 l4 7 M50 270 l4 -7 l4 7 M110 284 l4 -7 l4 7 M14 40 l4 -7 l4 7 M22 58 l4 -7 l4 7 M8 76 l4 -7 l4 7 M255 80 l4 -7 l4 7 M240 96 l4 -7 l4 7 M270 70 l4 -7 l4 7 M300 372 l4 -7 l4 7 M316 362 l4 -7 l4 7 M322 380 l4 -7 l4 7 M344 372 l4 -7 l4 7 M362 356 l4 -7 l4 7 M420 358 l4 -7 l4 7 M300 392 l4 -7 l4 7';

  function chartSvg() {
    var routes = '', dots = '', leaders = '';
    C.forEach(function (c, i) {
      c.d = 'M' + c.dot[0] + ' ' + c.dot[1] + ' Q' + c.ctl[0] + ' ' + c.ctl[1] + ' ' + NY.x + ' ' + (NY.y + 3);
      routes += '<g class="route" data-code="' + c.code + '" style="--i:' + i + '"><path class="rc" d="' + c.d + '" pathLength="1"/><path class="rl" d="' + c.d + '" pathLength="1"/></g>';
      leaders += '<line class="leader" x1="' + c.dot[0] + '" y1="' + c.dot[1] + '" x2="' + c.pin[0] + '" y2="' + c.pin[1] + '"/>';
      dots += '<circle class="dot" data-code="' + c.code + '" cx="' + c.dot[0] + '" cy="' + c.dot[1] + '" r="3.4" style="--i:' + i + '"/>';
    });
    var s = '';
    s += '<svg class="map-svg" viewBox="0 -14 440 444" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Hand-drawn chart of the Caribbean and Latin America with nine red routes sailing to a star on New York">';
    s += '<defs>';
    s += '<radialGradient id="seaG" cx="58%" cy="22%" r="95%"><stop offset="0" stop-color="#1c6e4c"/><stop offset=".5" stop-color="#0f4833"/><stop offset="1" stop-color="#06241a"/></radialGradient>';
    s += '<linearGradient id="landG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3e9cf"/><stop offset="1" stop-color="#d9c698"/></linearGradient>';
    s += '<pattern id="waveP" width="28" height="16" patternUnits="userSpaceOnUse"><path d="M0 8q7-6 14 0t14 0" fill="none" stroke="#cfe8d6" stroke-opacity=".11" stroke-width="1"/></pattern>';
    s += '<pattern id="stipP" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".6" fill="#8a7648" fill-opacity=".35"/><circle cx="5" cy="5" r=".5" fill="#8a7648" fill-opacity=".3"/></pattern>';
    s += '</defs>';
    s += '<rect x="0" y="-14" width="440" height="444" fill="url(#seaG)"/>';
    s += '<rect x="0" y="-14" width="440" height="444" fill="url(#waveP)"/>';
    s += '<path class="grat" d="M22 -14V430M132 -14V430M242 -14V430M352 -14V430M0 22H440M0 132H440M0 242H440M0 352H440"/>';
    // land
    s += '<path class="shore" d="' + LAND_ALL + '"/>';
    s += '<path class="land" d="' + LAND_ALL + '"/>';
    s += '<path class="stip" d="' + LAND_ALL + '"/>';
    [[268, 188, 4, 2], [282, 196, 3.5, 1.8], [292, 205, 3, 1.6], [262, 176, 2.6, 1.4], [273, 181, 2, 1.2]].forEach(function (e) {
      s += '<ellipse class="land" cx="' + e[0] + '" cy="' + e[1] + '" rx="' + e[2] + '" ry="' + e[3] + '"/>';
    });
    [[410, 270], [416, 280], [420, 292], [424, 304], [428, 316], [431, 329], [435, 341]].forEach(function (p) {
      s += '<circle class="land" cx="' + p[0] + '" cy="' + p[1] + '" r="2.4"/>';
    });
    s += '<path class="hill" d="' + HILLS + '"/>';
    // labels
    s += '<text class="lbl-land" x="64" y="46">ESTADOS UNIDOS</text>';
    s += '<text class="lbl-ny" x="296" y="6" text-anchor="end">NUEVA YORK</text>';
    s += '<text class="lbl-sea" x="92" y="196">Golfo de México</text>';
    s += '<text class="lbl-sea" x="220" y="328">Mar Caribe</text>';
    s += '<text class="lbl-sea" x="12" y="362">Océano Pacífico</text>';
    // galleon
    s += '<g transform="translate(26 372)" aria-hidden="true">';
    s += '<path d="M-4 40 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="#f4e8ce" stroke-opacity=".45" stroke-width="1.2"/>';
    s += '<path d="M30 28 V3" stroke="#f4e8ce" stroke-width="1.4"/>';
    s += '<path d="M30 6 Q47 12 44 25 H30 Z" fill="#f4e8ce" stroke="#06241a" stroke-width=".8"/>';
    s += '<path d="M30 9 Q15 14 17 25 H30 Z" fill="#e4d4ab" stroke="#06241a" stroke-width=".8"/>';
    s += '<path d="M30 3 l10 3.4 l-10 3.4 Z" fill="#ec4046"/>';
    s += '<path d="M6 29 H56 L50 38 Q31 43 12 38 Z" fill="#7a1219" stroke="#f4e8ce" stroke-width="1" stroke-linejoin="round"/>';
    s += '<path d="M8 32 H54" stroke="#f4e8ce" stroke-opacity=".6" stroke-width=".8"/>';
    s += '</g>';
    // routes under pins
    s += '<g class="leaders" aria-hidden="true">' + leaders + '</g>';
    s += '<g class="routes">' + routes + '</g>';
    s += dots;
    // ship
    s += '<g class="ship" style="opacity:0" aria-hidden="true"><circle r="4" fill="#f4e8ce" stroke="#c8202b" stroke-width="1.8"/><animateMotion class="ship-mo" dur="3.4s" repeatCount="indefinite" begin="indefinite" path="M0 0 L0 0"/></g>';
    // new york star
    s += '<g class="ny-star-g" transform="translate(' + NY.x + ' ' + NY.y + ')" aria-hidden="true">';
    s += '<circle class="ny-ring" r="9"/>';
    s += '<path class="ny-star" d="M0 -15 L3.2 -3.2 L15 0 L3.2 3.2 L0 15 L-3.2 3.2 L-15 0 L-3.2 -3.2 Z" fill="#ec4046" stroke="#f4e8ce" stroke-width="1.2" stroke-linejoin="round"/>';
    s += '<path d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2 Z" transform="rotate(45)" fill="#8e1119"/>';
    s += '<circle r="2.2" fill="#f4e8ce"/>';
    s += '</g>';
    s += '</svg>';
    return s;
  }

  function pinsHtml(interactive) {
    var out = '';
    C.forEach(function (c, i) {
      var left = (c.pin[0] / 440 * 100).toFixed(2), top = ((c.pin[1] + 14) / 444 * 100).toFixed(2);
      var tag = interactive ? 'button' : 'span';
      out += '<' + tag + ' class="pin" data-code="' + c.code + '"' + (interactive ? ' type="button" aria-pressed="false"' : '') +
        ' style="left:' + left + '%;top:' + top + '%;--i:' + i + '"><span class="pin-drop"><span class="pin-in"><img src="' + flagSrc(c) +
        '" alt="' + c.name + '" width="34" height="23" decoding="async"></span></span></' + tag + '>';
    });
    return out;
  }

  /* ---------- map controller ---------- */
  var mapEl = $('[data-map]');
  var interactive = !!mapEl && mapEl.getAttribute('data-map') === 'home';
  var wrapEl = mapEl ? $('[data-map-wrap]', mapEl) : null;
  var sel = null, svg = null, shipMo = null, shipG = null;
  var panel = {
    flag: $('[data-sel-flag]'), k: $('[data-sel-k]'), name: $('[data-sel-name]'),
    phrase: $('[data-sel-phrase]'), meta: $('[data-sel-meta]'), star: $('[data-sel-star]')
  };

  function setPanel(c) {
    if (!panel.name) return;
    if (!c) {
      if (panel.flag) panel.flag.hidden = true;
      if (panel.star) panel.star.hidden = false;
      if (panel.k) panel.k.textContent = 'The chart';
      panel.name.textContent = 'Tap a flag';
      if (panel.phrase) { panel.phrase.textContent = ''; panel.phrase.hidden = true; }
      if (panel.meta) panel.meta.textContent = 'Follow its red route across the water to New York.';
      return;
    }
    var mi = Math.round(miles(c, NY) / 10) * 10;
    var b = bearing(c, NY);
    if (panel.flag) { panel.flag.src = flagSrc(c); panel.flag.alt = c.name; panel.flag.hidden = false; }
    if (panel.star) panel.star.hidden = true;
    if (panel.k) panel.k.textContent = 'Route to New York';
    panel.name.textContent = c.name;
    if (panel.phrase) {
      panel.phrase.hidden = false;
      panel.phrase.textContent = c.es ? 'Feliz Navidad' : 'Merry Christmas';
      panel.phrase.setAttribute('lang', c.es ? 'es' : 'en');
    }
    if (panel.meta) panel.meta.textContent = c.cap + ' to New York, about ' + mi.toLocaleString('en-US') + ' miles as the crow flies, heading ' + dirName(b) + '.';
  }

  function select(code, force) {
    if (!svg) return;
    if (!force && sel === code) code = null;
    sel = code;
    var c = code ? byCode[code] : null;
    if (code) mapEl.setAttribute('data-sel', code); else mapEl.removeAttribute('data-sel');
    $$('.route', svg).forEach(function (r) { r.classList.toggle('on', r.getAttribute('data-code') === code); });
    $$('.dot', svg).forEach(function (r) { r.classList.toggle('on', r.getAttribute('data-code') === code); });
    $$('.pin', mapEl).forEach(function (p) {
      var on = p.getAttribute('data-code') === code;
      p.classList.toggle('on', on);
      if (p.tagName === 'BUTTON') p.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('.lg').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-code') === code ? 'true' : 'false'); });
    setPanel(c);
    if (shipG && shipMo && !reduce) {
      if (c) {
        shipMo.setAttribute('path', c.d);
        shipG.style.opacity = '1';
        if (shipMo.beginElement) { try { shipMo.beginElement(); } catch (e) { /* ignore */ } }
      } else {
        shipG.style.opacity = '0';
        if (shipMo.endElement) { try { shipMo.endElement(); } catch (e) { /* ignore */ } }
      }
    }
  }

  function initMap() {
    if (!mapEl || !wrapEl) return;
    wrapEl.innerHTML = chartSvg() + '<div class="pins">' + pinsHtml(interactive) + '</div>';
    svg = $('.map-svg', wrapEl);
    shipG = svg ? $('.ship', svg) : null;
    shipMo = svg ? $('.ship-mo', svg) : null;
    if (interactive) {
      $$('.pin', wrapEl).forEach(function (p) {
        p.addEventListener('click', function () { select(p.getAttribute('data-code')); });
      });
      $$('.lg').forEach(function (b) {
        b.addEventListener('click', function () { select(b.getAttribute('data-code')); });
      });
      setPanel(null);
    } else if (!reduce) {
      // entrance page: the routes take turns to light up
      var idx = 0, timer = 0;
      var step = function () {
        if (doc.hidden) return;
        select(C[idx % C.length].code, true);
        idx++;
      };
      setTimeout(function () {
        step();
        timer = setInterval(step, 2600);
      }, 2300);
      doc.addEventListener('visibilitychange', function () {
        if (!svg || !svg.pauseAnimations) return;
        if (doc.hidden) svg.pauseAnimations(); else svg.unpauseAnimations();
      });
      void timer;
    }
    if (interactive) {
      doc.addEventListener('visibilitychange', function () {
        if (!svg || !svg.pauseAnimations) return;
        if (doc.hidden) svg.pauseAnimations(); else svg.unpauseAnimations();
      });
    }
  }

  /* ---------- opening-night countdown ---------- */
  function fmtDate(d) {
    try {
      var day = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(d);
      var time = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(d);
      return day + ' · ' + time;
    } catch (e) { return ''; }
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function initCountdown() {
    var openAt = new Date(NB.openingDate || ''), closeAt = new Date(NB.closingDate || '');
    var grid = $('[data-cd-grid]'), msg = $('[data-cd-msg]'), dateEl = $('[data-open-date]'), label = $('[data-cd-label]');
    var status = $('[data-status]');
    var cells = { d: $('[data-d]'), h: $('[data-h]'), m: $('[data-m]'), s: $('[data-s]') };
    if (isNaN(openAt.getTime())) { if (grid) grid.hidden = true; return; }
    if (dateEl) dateEl.textContent = fmtDate(openAt);
    function tick() {
      var now = Date.now(), o = openAt.getTime(), c = closeAt.getTime();
      var state = now < o ? 'before' : (isNaN(c) || now < c ? 'open' : 'closed');
      if (grid) grid.hidden = state !== 'before';
      if (dateEl) dateEl.hidden = state !== 'before';
      if (msg) { msg.hidden = state === 'before'; msg.textContent = state === 'open' ? 'Now Open' : 'See you next Navidad'; }
      if (label) label.hidden = state !== 'before' && !!msg;
      if (status) {
        status.textContent = state === 'before' ? 'Opening Night · ' + fmtDate(openAt) : (state === 'open' ? 'Now Open' : 'See you next Navidad');
      }
      if (state === 'before') {
        var t = Math.max(0, Math.floor((o - now) / 1000));
        if (cells.d) cells.d.textContent = pad(Math.floor(t / 86400));
        if (cells.h) cells.h.textContent = pad(Math.floor(t % 86400 / 3600));
        if (cells.m) cells.m.textContent = pad(Math.floor(t % 3600 / 60));
        if (cells.s) cells.s.textContent = pad(t % 60);
      }
    }
    tick();
    setInterval(function () { if (!doc.hidden) tick(); }, 1000);
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) tick(); });
  }

  /* ---------- nav ---------- */
  function initNav() {
    var btn = $('[data-menu-btn]'), menu = $('[data-menu]');
    if (!btn || !menu) return;
    function set(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.hidden = !open;
    }
    btn.addEventListener('click', function () { set(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900 && !menu.hidden) set(false); });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var items = $$('.rv');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) { items.forEach(function (n) { n.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (n) { io.observe(n); });
  }

  /* ---------- hours as a tide table ---------- */
  function parseTimes(s) {
    var re = /(\d{1,2})(?::(\d{2}))?\s*([AaPp])\.?[Mm]/g, m, out = [];
    while ((m = re.exec(s || ''))) {
      var h = (+m[1]) % 12;
      if (/p/i.test(m[3])) h += 12;
      out.push(h + (m[2] ? (+m[2]) / 60 : 0));
    }
    return out.length >= 2 ? out : null;
  }
  function hourLabel(h) {
    var x = Math.round(h) % 24, ap = x >= 12 ? 'PM' : 'AM', n = x % 12 === 0 ? 12 : x % 12;
    return n + ' ' + ap;
  }
  function initHours() {
    var list = $('[data-tide]'), axis = $('[data-axis]'), closed = $('[data-closed]');
    if (!list) return;
    var rows = (NB.hours || []).map(function (r) {
      var t = parseTimes(r.time), o = null, c = null;
      if (t) { o = t[0]; c = t[1]; if (c <= o) c += 24; }
      return { day: r.day, time: r.time, o: o, c: c };
    });
    var valid = rows.filter(function (r) { return r.o !== null; });
    var minO = valid.length ? Math.min.apply(null, valid.map(function (r) { return r.o; })) : 0;
    var maxC = valid.length ? Math.max.apply(null, valid.map(function (r) { return r.c; })) : 1;
    var total = Math.ceil(maxC - minO) + 1;
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
    list.innerHTML = '';
    rows.forEach(function (r, i) {
      var li = doc.createElement('li');
      var d = doc.createElement('span'); d.className = 'd'; d.textContent = r.day;
      if (r.day === today) { var tg = doc.createElement('span'); tg.className = 'today-tag'; tg.textContent = 'Today'; d.appendChild(tg); }
      var t = doc.createElement('span'); t.className = 't'; t.textContent = r.time;
      li.appendChild(d); li.appendChild(t);
      if (r.o !== null) {
        var bar = doc.createElement('span'); bar.className = 'bar-t'; bar.setAttribute('aria-hidden', 'true');
        var f = doc.createElement('span'); f.className = 'tide';
        f.style.setProperty('--l', ((r.o - minO) / total * 100).toFixed(2) + '%');
        f.style.setProperty('--w', ((r.c - r.o) / total * 100).toFixed(2) + '%');
        f.style.setProperty('--r', i);
        bar.appendChild(f); li.appendChild(bar);
      }
      list.appendChild(li);
    });
    if (axis && valid.length) {
      axis.innerHTML = '';
      for (var k = 0; k <= total; k += 3) {
        var s = doc.createElement('span');
        s.style.left = (k / total * 100).toFixed(2) + '%';
        s.textContent = hourLabel(minO + k);
        axis.appendChild(s);
      }
    } else if (axis) { axis.hidden = true; }
    if (closed) {
      closed.innerHTML = '';
      if (NB.closedLine) {
        var b = doc.createElement('b'); b.textContent = 'Low tide';
        closed.appendChild(b); closed.appendChild(doc.createTextNode(NB.closedLine));
      } else closed.hidden = true;
    }
  }

  /* ---------- compass rose (location) ---------- */
  function initCompass() {
    var host = $('[data-compass]');
    if (!host) return;
    var cx = 180, cy = 180, R = [84, 108, 132];
    var pt = function (a, r) { var t = a * RAD; return [cx + r * Math.sin(t), cy - r * Math.cos(t)]; };
    var f = function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); };
    var s = '<svg viewBox="0 0 360 360" aria-hidden="true">';
    s += '<circle cx="180" cy="180" r="152" fill="rgba(7,34,23,.55)" stroke="#f4e8ce" stroke-width="1.6"/>';
    s += '<circle cx="180" cy="180" r="146" fill="none" stroke="#f4e8ce" stroke-opacity=".5" stroke-dasharray="2 4"/>';
    for (var a = 0; a < 360; a += 10) {
      var p1 = pt(a, a % 90 === 0 ? 138 : 143), p2 = pt(a, 152);
      s += '<line x1="' + p1[0].toFixed(1) + '" y1="' + p1[1].toFixed(1) + '" x2="' + p2[0].toFixed(1) + '" y2="' + p2[1].toFixed(1) + '" stroke="#f4e8ce" stroke-opacity=".6" stroke-width="1"/>';
    }
    var list = C.map(function (c) { return { c: c, b: bearing(NY, c) }; }).sort(function (x, y) { return x.b - y.b; });
    var flags = '';
    list.forEach(function (it, i) {
      var r = R[i % 3], p = pt(it.b, r), q1 = pt(it.b, 78), q2 = pt(it.b, r - 12);
      s += '<line x1="' + q1[0].toFixed(1) + '" y1="' + q1[1].toFixed(1) + '" x2="' + q2[0].toFixed(1) + '" y2="' + q2[1].toFixed(1) + '" stroke="#f4e8ce" stroke-opacity=".4" stroke-dasharray="2 3"/>';
      flags += '<img class="cflag" src="' + flagSrc(it.c) + '" alt="' + it.c.name + '" width="28" height="19" loading="lazy" style="left:' + (p[0] / 360 * 100).toFixed(2) + '%;top:' + (p[1] / 360 * 100).toFixed(2) + '%">';
    });
    // the rose itself (turns to settle when revealed)
    s += '<g class="rose">';
    var pts = [[45, 46], [135, 46], [225, 46], [315, 46], [0, 74], [90, 74], [180, 74], [270, 74]];
    pts.forEach(function (it) {
      var a0 = it[0], rr = it[1], card = a0 % 90 === 0;
      var tip = pt(a0, rr), vl = pt(a0 - 22.5, 16), vr = pt(a0 + 22.5, 16);
      var left, right;
      if (!card) { left = '#6aa98a'; right = '#3f7d5d'; }
      else if (a0 === 0) { left = '#ec4046'; right = '#a3121b'; }
      else { left = '#f4e8ce'; right = '#c9b88f'; }
      s += '<polygon points="180,180 ' + f(vl) + ' ' + f(tip) + '" fill="' + left + '" stroke="#06241a" stroke-width=".7" stroke-linejoin="round"/>';
      s += '<polygon points="180,180 ' + f(tip) + ' ' + f(vr) + '" fill="' + right + '" stroke="#06241a" stroke-width=".7" stroke-linejoin="round"/>';
    });
    s += '<circle cx="180" cy="180" r="5" fill="#f4e8ce" stroke="#06241a" stroke-width="1"/>';
    s += '</g>';
    [['N', 0], ['E', 90], ['S', 180], ['W', 270]].forEach(function (l) {
      var p = pt(l[1], 168);
      s += '<text x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" text-anchor="middle" dominant-baseline="central"' + (l[0] === 'N' ? ' style="fill:#ff8f87"' : '') + '>' + l[0] + '</text>';
    });
    s += '</svg>';
    host.innerHTML = s + flags;
  }

  /* ---------- reserve / inquire buttons ---------- */
  function initActions() {
    var reserveSec = $('#reserve');
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) {
        a.setAttribute('href', NB.reserveUrl);
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener');
      } else {
        a.setAttribute('href', '#reserve');
        var msg = a.getAttribute('data-soon');
        var card = a.closest('.ticket');
        var note = card ? $('.soon', card) : null;
        if (card && note && msg) {
          a.addEventListener('click', function (e) {
            e.preventDefault();
            note.textContent = msg;
            note.hidden = false;
          });
        }
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email);
      } else {
        a.setAttribute('href', '#reserve');
        a.addEventListener('click', function (e) {
          e.preventDefault();
          if (reserveSec) reserveSec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
          var note = $('[data-card="large"] .soon');
          if (note) { note.textContent = 'Inquiries open soon.'; note.hidden = false; }
        });
      }
    });
  }

  /* ---------- location + footer facts ---------- */
  function initFacts() {
    var set = function (sel, v) { var n = $(sel); if (n && v) n.textContent = v; };
    set('[data-venue]', NB.venue);
    set('[data-area]', NB.area);
    set('[data-address]', NB.address);
    var mb = $('[data-mapbtns]');
    if (mb && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var apple = $('[data-apple]'), google = $('[data-google]');
      if (apple) apple.href = 'https://maps.apple.com/?q=' + q;
      if (google) google.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      mb.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }
  }

  initMap();
  initCountdown();
  initNav();
  initHours();
  initCompass();
  initActions();
  initFacts();
  initReveal();
})();
