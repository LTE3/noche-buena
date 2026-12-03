/* Noche Buena v53: bells that swing, clappers that move opposite, gold rings on tap, a peal on scroll. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var NB = window.NB || {};
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  /* ---------- reveals first, so a later failure never hides content ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }
  window.__nb = true;

  /* ---------- the bell drawing ---------- */
  function bellSVG() {
    return '<svg class="bellsvg" viewBox="0 0 100 128" aria-hidden="true" focusable="false">' +
      '<g class="clap"><path d="M50 20V104" stroke="#6b4210" stroke-width="2" fill="none"/><circle cx="50" cy="107" r="6.5" fill="url(#gS)"/></g>' +
      '<path d="M50 15C37 15 31 28 29 47C27 67 20 79 13 95H87C80 79 73 67 71 47C69 28 63 15 50 15Z" fill="url(#gB)"/>' +
      '<path d="M24 66C40 73 60 73 76 66" stroke="#a8741e" stroke-opacity=".7" stroke-width="1.6" fill="none"/>' +
      '<path d="M20 79C38 86 62 86 80 79" stroke="#a8741e" stroke-opacity=".6" stroke-width="1.4" fill="none"/>' +
      '<path d="M39 24C34 38 34 56 28 78" stroke="#fffbe0" stroke-opacity=".75" stroke-width="3.2" stroke-linecap="round" fill="none"/>' +
      '<path d="M66 38C68 58 73 72 79 88" stroke="#6b4210" stroke-opacity=".35" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<path d="M10 93H90Q95 93 95 98.5Q95 104 90 104H10Q5 104 5 98.5Q5 93 10 93Z" fill="url(#gR)"/>' +
      '<path d="M12 95.5H88" stroke="#fff6c8" stroke-opacity=".7" stroke-width="1.4"/>' +
      '<circle cx="50" cy="8" r="5" fill="none" stroke="url(#gD)" stroke-width="2.6"/>' +
      '<rect x="44" y="12" width="12" height="7" rx="2.5" fill="url(#gD)"/>' +
      '<path d="M54 31C61 29 68 33 70 38C63 40 56 37 54 31Z" fill="#2f6b3f"/>' +
      '<path d="M46 31C39 29 32 33 30 38C37 40 44 37 46 31Z" fill="#2f6b3f"/>' +
      '<path d="M48 29L36 53L45 47L47 56Z" fill="url(#vel)" stroke="#4a0610" stroke-width=".8"/>' +
      '<path d="M52 29L64 53L55 47L53 56Z" fill="url(#vel)" stroke="#4a0610" stroke-width=".8"/>' +
      '<path d="M50 27C41 12 23 13 25 26C27 35 43 34 50 27Z" fill="url(#vel)" stroke="#4a0610" stroke-width=".8"/>' +
      '<path d="M50 27C59 12 77 13 75 26C73 35 57 34 50 27Z" fill="url(#vel)" stroke="#4a0610" stroke-width=".8"/>' +
      '<ellipse cx="50" cy="27" rx="5.5" ry="5" fill="#8e0f1e" stroke="#4a0610" stroke-width=".8"/>' +
      '<path d="M32 20C36 16 42 17 45 22" stroke="#ff9aa6" stroke-opacity=".75" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M68 20C64 16 58 17 55 22" stroke="#ff9aa6" stroke-opacity=".75" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '</svg>';
  }

  var bells = [];
  var flagPitch = [659, 740, 880, 988, 1109, 1319, 1480, 1760, 1976];
  $$('[data-bell]').forEach(function (el) {
    var r = el.getAttribute('data-rope');
    if (r !== null) el.style.setProperty('--rope', r + 'px');
    var w = el.getAttribute('data-w');
    if (w) el.style.setProperty('--w', w + 'px');
    if (el.tagName === 'BUTTON') {
      el.setAttribute('type', 'button');
      var lab = el.getAttribute('data-label');
      if (lab && !el.getAttribute('aria-label')) el.setAttribute('aria-label', lab);
    }
    el.insertAdjacentHTML('afterbegin', '<i class="rope"></i>' + bellSVG());
    bells.push(el);
  });
  $$('.flg').forEach(function (el, i) { if (!el.getAttribute('data-pitch')) el.setAttribute('data-pitch', flagPitch[i % flagPitch.length]); });

  /* ---------- sound: soft synthesized bell, only on a tap ---------- */
  var ac = null, soundOn = true;
  try { if (localStorage.getItem('nb53sound') === 'off') soundOn = false; } catch (e) {}
  function chime(f) {
    if (!soundOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      var t = ac.currentTime, m = ac.createGain();
      m.gain.value = 0.14; m.connect(ac.destination);
      [[1, 0.9, 2.2], [2.01, 0.5, 1.6], [2.76, 0.35, 1.2], [4.07, 0.2, 0.8], [5.4, 0.12, 0.5]].forEach(function (p) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.value = f * p[0];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(p[1], t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + p[2]);
        o.connect(g); g.connect(m); o.start(t); o.stop(t + p[2] + 0.05);
      });
    } catch (e) {}
  }

  /* ---------- ringing ---------- */
  function ring(el, amp) {
    if (!el) return;
    if (reduce) {
      el.classList.add('lit'); clearTimeout(el._l);
      el._l = setTimeout(function () { el.classList.remove('lit'); }, 450);
      return;
    }
    var w = el.getBoundingClientRect().width || 60;
    var base = w < 45 ? 16 : (w < 80 ? 12 : 9);
    el.style.setProperty('--amp', (base * (amp || 1)).toFixed(1));
    el.classList.remove('ring'); void el.offsetWidth; el.classList.add('ring');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('ring'); }, 2700);
  }
  function pulse(el) {
    var stage = el.closest ? el.closest('.stage') : null;
    if (!stage || reduce) return;
    var sr = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
    var x = r.left + r.width / 2 - sr.left, y = r.bottom - r.height * 0.18 - sr.top;
    var ps = Math.max(64, r.width * 1.15);
    for (var i = 0; i < 3; i++) {
      var p = doc.createElement('span');
      p.className = 'pulse';
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.style.setProperty('--ps', ps + 'px');
      p.style.animationDelay = (i * 150) + 'ms';
      p.addEventListener('animationend', function (e) { if (e.target.parentNode) e.target.parentNode.removeChild(e.target); });
      stage.appendChild(p);
    }
  }
  doc.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-ring]') : null;
    if (!b) return;
    ring(b, 1); pulse(b);
    chime(parseFloat(b.getAttribute('data-pitch')) || 520);
    var n = b.getAttribute('data-name'), out = $('#flagname');
    if (n && out) out.textContent = n;
  });
  $$('[data-chime]').forEach(function (a) { a.addEventListener('click', function () { chime(440); }); });

  /* ---------- the peal: a wave of ringing, left to right ---------- */
  function pealList(list, gap, amp) {
    list.forEach(function (el, i) { setTimeout(function () { ring(el, amp); }, i * gap); });
  }
  function pealVisible() {
    var vw = window.innerWidth, vh = window.innerHeight, n = 0;
    bells.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw || n > 36) return;
      n++;
      setTimeout(function () { ring(el, 0.5 + Math.random() * 0.25); }, Math.max(0, r.left) / vw * 650);
    });
  }
  var lastY = window.pageYOffset, lastT = 0, tick = false;
  window.addEventListener('scroll', function () {
    if (tick) return; tick = true;
    requestAnimationFrame(function () {
      tick = false;
      var y = window.pageYOffset, now = Date.now();
      if (Math.abs(y - lastY) > 460 && now - lastT > 1500 && !doc.hidden) { lastY = y; lastT = now; pealVisible(); }
    });
  }, { passive: true });
  if (!reduce) {
    var firstRow = $$('.bellrow .hang');
    if (firstRow.length) setTimeout(function () { pealList(firstRow, 130, 0.8); }, 900);
  }

  /* ---------- nav menu ---------- */
  var burger = $('.burger'), menu = $('#menu');
  function setMenu(o) {
    if (!burger || !menu) return;
    menu.hidden = !o;
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    burger.classList.toggle('on', o);
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) setMenu(false); });
    doc.addEventListener('click', function (e) { if (!menu.hidden && !(e.target.closest && e.target.closest('.nav'))) setMenu(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setMenu(false); });
  }

  /* ---------- reserve wiring ---------- */
  var url = NB.reserveUrl;
  $$('[data-reserve]').forEach(function (a) { if (url) a.setAttribute('href', url); });
  $$('[data-reserve-card]').forEach(function (a) {
    if (url) return;
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var s = a.parentNode.querySelector('[data-soon]'); if (s) s.hidden = false;
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); return; }
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var s = a.parentNode.querySelector('[data-soon]'); if (s) s.hidden = false;
    });
  });
  var pkg = $('[data-pkg]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = '';
    NB.packageIncludes.forEach(function (t) { var li = doc.createElement('li'); li.textContent = t; pkg.appendChild(li); });
  }

  /* ---------- hours, location ---------- */
  var hl = $('[data-hours]');
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = doc.createElement('li');
      li.innerHTML = '<svg class="mb" viewBox="0 0 20 24" aria-hidden="true"><use href="#b-mini"/></svg><span class="d"></span><span class="lead-line"></span><span class="t"></span>';
      $('.d', li).textContent = h.day; $('.t', li).textContent = h.time;
      hl.appendChild(li);
    });
  }
  var cl = $('[data-closed]'); if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  var ve = $('[data-venue]'); if (ve && NB.venue) ve.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  var mp = $('[data-maps]');
  if (mp && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var am = $('[data-map="apple"]'), gm = $('[data-map="google"]');
    if (am) am.setAttribute('href', 'https://maps.apple.com/?q=' + q);
    if (gm) gm.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
    mp.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.setAttribute('href', 'https://instagram.com/' + NB.instagram); ig.hidden = false; }

  var sb = $('[data-sound]');
  function paintSound() { if (sb) sb.textContent = 'Bell sound: ' + (soundOn ? 'on' : 'off'); }
  if (sb) {
    paintSound();
    sb.addEventListener('click', function () {
      soundOn = !soundOn; paintSound();
      try { localStorage.setItem('nb53sound', soundOn ? 'on' : 'off'); } catch (e) {}
    });
  }

  /* ---------- the countdown: a bell about to strike ---------- */
  var cds = $$('[data-cd]'), stats = $$('[data-status]');
  var openD = NB.openingDate ? new Date(NB.openingDate) : null;
  var closeD = NB.closingDate ? new Date(NB.closingDate) : null;
  var prev = '', fmt = null;
  try { fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (e) {}
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function setN(c, k, v, flip) {
    var el = $('[data-n="' + k + '"]', c); if (!el) return;
    var t = pad(v);
    if (el.textContent !== t) {
      el.textContent = t;
      if (flip && !reduce) { el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip'); }
    }
  }
  function count() {
    if (!openD || isNaN(openD)) return;
    var now = new Date();
    var st = now < openD ? 'before' : (closeD && now >= closeD ? 'after' : 'open');
    var s = Math.max(0, Math.floor((openD - now) / 1000));
    var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    var dateTxt = fmt ? 'Opens ' + fmt.format(openD) + ' ET' : '';
    cds.forEach(function (c) {
      var wrap = $('[data-cd-wrap]', c), msg = $('[data-cd-msg]', c), dt = $('[data-cd-date]', c);
      if (wrap) wrap.hidden = st !== 'before';
      if (dt) { dt.hidden = st !== 'before'; dt.textContent = dateTxt; }
      if (msg) { msg.hidden = st === 'before'; msg.textContent = st === 'open' ? 'Now Open' : 'See you next Navidad'; }
      if (st === 'before') { setN(c, 'd', d); setN(c, 'h', h); setN(c, 'm', m); setN(c, 's', sec, true); }
    });
    stats.forEach(function (el) {
      el.textContent = st === 'before' ? dateTxt : (st === 'open' ? 'Now Open' : 'See you next Navidad');
    });
    if (st === 'before') {
      var cb = $$('.cdbell');
      if (s <= 10 && s > 0) cb.forEach(function (b) { ring(b, 0.5 + (10 - s) * 0.1); });
      else if (sec === 0 && s > 0) cb.forEach(function (b) { ring(b, 0.6); });
    } else if (prev === 'before') {
      $$('.cdbell').forEach(function (b) { ring(b, 1.8); pulse(b); });
    }
    prev = st;
  }
  count();
  setInterval(function () { if (!doc.hidden) count(); }, 1000);
})();
