(function () {
  'use strict';
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var isHome = document.body.getAttribute('data-page') === 'home';
  var assets = isHome ? '../../../assets/flags/' : '../../assets/flags/';

  function finish() { if (window.__nbFs) clearTimeout(window.__nbFs); }

  /* ---------- countdown / state ---------- */
  var openT = new Date(NB.openingDate).getTime();
  var closeT = new Date(NB.closingDate).getTime();
  function fmt(d) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d) + ' ET';
    } catch (e) { return d.toDateString(); }
  }
  $$('[data-cd-date]').forEach(function (el) { el.textContent = fmt(new Date(openT)); });
  function tick() {
    var now = Date.now();
    var st = now < openT ? 'before' : (now < closeT ? 'open' : 'after');
    $$('[data-show]').forEach(function (el) { el.hidden = el.getAttribute('data-show') !== st; });
    if (st === 'before') {
      var s = Math.max(0, Math.floor((openT - now) / 1000));
      var v = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
      Object.keys(v).forEach(function (k) {
        $$('[data-cd="' + k + '"]').forEach(function (el) { el.textContent = pad(v[k]); });
      });
    }
  }
  tick();
  setInterval(function () { if (!document.hidden) tick(); }, 1000);

  /* ---------- splash: the bus pulls away ---------- */
  var enter = $('[data-enter]');
  if (enter && !reduce) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      document.body.classList.add('depart');
      setTimeout(function () { window.location.href = enter.getAttribute('href'); }, 420);
    });
  }
  if (!isHome) { finish(); return; }

  /* ---------- facts from config ---------- */
  var hasUrl = !!NB.reserveUrl;
  function soonFor(a) { var c = a.closest('[data-card]'); return c ? $('[data-soon]', c) : null; }
  $$('[data-reserve]').forEach(function (a) {
    if (hasUrl) { a.setAttribute('href', NB.reserveUrl); return; }
    a.addEventListener('click', function (e) {
      var soon = soonFor(a);
      if (soon) { e.preventDefault(); soon.hidden = false; }
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event')); return; }
    a.addEventListener('click', function (e) {
      var soon = soonFor(a);
      if (soon) { e.preventDefault(); soon.hidden = false; }
    });
  });
  $$('[data-venue]').forEach(function (el) { if (NB.venue) el.textContent = NB.venue; });
  $$('[data-address]').forEach(function (el) { if (NB.address) el.textContent = NB.address; });
  $$('[data-area]').forEach(function (el) { if (NB.area) el.textContent = NB.area; });
  $$('[data-closed]').forEach(function (el) { if (NB.closedLine) el.textContent = NB.closedLine; });
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    $$('[data-maps]').forEach(function (a) {
      a.hidden = false;
      a.href = a.getAttribute('data-maps') === 'apple' ? 'https://maps.apple.com/?q=' + q : 'https://www.google.com/maps/search/?api=1&query=' + q;
      a.target = '_blank'; a.rel = 'noopener';
    });
  }
  if (NB.instagram) {
    $$('[data-ig]').forEach(function (a) { a.hidden = false; a.href = 'https://instagram.com/' + NB.instagram; a.target = '_blank'; a.rel = 'noopener'; });
  }
  var hrs = $('[data-hours]');
  if (hrs && NB.hours) {
    hrs.innerHTML = '';
    NB.hours.forEach(function (h) {
      var row = document.createElement('div');
      row.className = 'trow';
      var a = document.createElement('span'); a.textContent = h.day;
      var b = document.createElement('span'); b.textContent = h.time;
      row.appendChild(a); row.appendChild(b);
      hrs.appendChild(row);
    });
  }
  var pkg = $('[data-pkg]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = '';
    NB.packageIncludes.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; pkg.appendChild(li); });
  }

  /* ---------- nav ---------- */
  var burger = $('[data-burger]'), panel = $('[data-panel]');
  function setMenu(open) {
    if (!burger || !panel) return;
    panel.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- the party bus ---------- */
  var led = $('[data-led]'), rig = $('[data-rig]'), roof = $('[data-roof]');
  var DEFAULT_LED = 'ALL ABOARD * FELIZ NAVIDAD';
  var ledTimer = 0;
  function setLed(text, hold) {
    if (!led) return;
    led.textContent = text;
    clearTimeout(ledTimer);
    ledTimer = setTimeout(function () { led.textContent = DEFAULT_LED; }, hold || 3200);
  }

  var up = $('[data-deck="up"]'), low = $('[data-deck="low"]');
  var wins = [];
  if (up && low && NB.flags) {
    NB.flags.forEach(function (f, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'win';
      b.innerHTML = '<img src="' + assets + f.code + '.' + f.ext + '" alt="' + f.name + '" width="120" height="80" decoding="async">';
      b.addEventListener('click', function () {
        wins.forEach(function (w) { w.classList.remove('lit'); });
        b.classList.add('lit');
        setLed('NEXT STOP: ' + f.name.toUpperCase(), 3000);
        setTimeout(function () { b.classList.remove('lit'); }, 1400);
      });
      wins.push(b);
      (i < 5 ? up : low).appendChild(b);
    });
    var door = document.createElement('div');
    door.className = 'door';
    door.setAttribute('aria-hidden', 'true');
    door.innerHTML = '<i></i><i></i>';
    low.appendChild(door);
  }

  var GIFTS = [
    [3, 0, 56, '#f0b84a', '#c41a2c'], [22, 0, 50, '#f6e7cf', '#c41a2c'], [41, 0, 58, '#c41a2c', '#f8d98b'],
    [61, 0, 50, '#8a0c1c', '#f0b84a'], [79, 0, 54, '#f0b84a', '#8a0c1c'],
    [12, 46, 48, '#c41a2c', '#f6e7cf'], [50, 48, 46, '#f6e7cf', '#8a0c1c'], [30, 84, 44, '#f0b84a', '#c41a2c']
  ];
  var gifts = [], delivered = 0;
  function tossGift(g, idx) {
    if (g.getAttribute('data-busy')) return;
    g.setAttribute('data-busy', '1');
    var dir = Math.random() < 0.5 ? -1 : 1;
    g.style.setProperty('--tx', (dir * (70 + Math.random() * 90)).toFixed(0) + 'px');
    g.style.setProperty('--rot', (dir * (180 + Math.random() * 180)).toFixed(0) + 'deg');
    g.classList.remove('hop', 'back');
    g.classList.add('toss');
    delivered += 1;
    setLed(delivered >= 8 ? 'ALL DELIVERED! FELIZ NAVIDAD' : 'GIFTS DELIVERED: ' + delivered, 3200);
    var wait = reduce ? 200 : 950;
    setTimeout(function () {
      g.style.visibility = 'hidden';
      g.classList.remove('toss');
      setTimeout(function () {
        g.style.visibility = '';
        g.classList.add('back');
        setTimeout(function () { g.classList.remove('back'); g.removeAttribute('data-busy'); if (delivered >= 8) delivered = 0; }, reduce ? 50 : 520);
      }, 900);
    }, wait);
  }
  if (roof) {
    GIFTS.forEach(function (c, i) {
      var g = document.createElement('button');
      g.type = 'button';
      g.className = 'gift';
      g.setAttribute('aria-label', 'Toss a gift off the roof');
      g.style.cssText = 'left:' + c[0] + '%;bottom:' + c[1] + 'px;width:' + c[2] + 'px;height:' + c[2] + 'px;z-index:' + (c[1] ? 2 : 1) + ';--k:' + i + ';--box:' + c[3] + ';--rib:' + c[4];
      g.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><use href="#gift"/></svg>';
      g.addEventListener('click', function () { tossGift(g, i); });
      roof.appendChild(g);
      gifts.push(g);
    });
  }

  var honkBtn = $('[data-honk]'), honkTimer = 0;
  if (honkBtn && rig) {
    honkBtn.addEventListener('click', function () {
      rig.classList.remove('honk'); void rig.offsetWidth; rig.classList.add('honk');
      gifts.forEach(function (g) {
        if (g.getAttribute('data-busy')) return;
        g.classList.remove('hop'); void g.offsetWidth; g.classList.add('hop');
      });
      setLed('BEEP BEEP! ALL ABOARD', 2600);
      clearTimeout(honkTimer);
      honkTimer = setTimeout(function () {
        rig.classList.remove('honk');
        gifts.forEach(function (g) { g.classList.remove('hop'); });
      }, 1300);
    });
  }

  /* ---------- reveals ---------- */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }
  finish();
})();
