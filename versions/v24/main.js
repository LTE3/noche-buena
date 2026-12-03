/* Noche Buena v24: ponche. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var isHome = !!document.getElementById('hero');

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------- countdown / open state ---------- */
  function fmtDate(d) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(d);
    } catch (e) { return d.toDateString(); }
  }
  var cd = $('[data-cd]');
  var pill = $('[data-open-pill]');
  function tick() {
    var o = new Date(NB.openingDate).getTime();
    var c = new Date(NB.closingDate).getTime();
    var now = Date.now();
    if (isNaN(o)) { if (cd) cd.hidden = true; return; }
    if (now < o) {
      var t = Math.floor((o - now) / 1000);
      if (cd) {
        cd.hidden = false;
        var vals = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
        $$('[data-u]', cd).forEach(function (el) {
          var k = el.getAttribute('data-u');
          el.textContent = k === 'd' ? String(vals.d) : pad(vals[k]);
        });
      }
      if (pill) { pill.hidden = false; pill.textContent = 'Opening night: ' + fmtDate(new Date(o)); }
    } else if (isNaN(c) || now < c) {
      if (cd) cd.hidden = true;
      if (pill) { pill.hidden = false; pill.textContent = 'Now Open'; }
    } else {
      if (cd) cd.hidden = true;
      if (pill) { pill.hidden = false; pill.textContent = 'See you next Navidad'; }
    }
  }
  if (cd || pill) {
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- pot: tap to stir (fruit swirls and hops) ---------- */
  var pot = $('#pot');
  if (pot) {
    var stirTimer = 0;
    pot.addEventListener('click', function () {
      pot.classList.remove('stir');
      void pot.getBoundingClientRect();
      pot.classList.add('stir');
      clearTimeout(stirTimer);
      stirTimer = setTimeout(function () { pot.classList.remove('stir'); }, 1900);
    });
  }

  if (!isHome) { root.classList.add('ready'); return; }

  /* ---------- home only ---------- */
  var flagBase = '../../../assets/flags/';

  // nav menu
  var burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) {
      if (!menu.hidden && !menu.contains(e.target) && !burger.contains(e.target)) setMenu(false);
    });
  }

  // reserve links go to NB.reserveUrl when set
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = '_blank'; a.rel = 'noopener'; }
  });

  // the shelf: nine mugs, one per flag
  var shelves = $('#shelves');
  var note = $('#shelfNote');
  var flags = (NB.flags && NB.flags.length) ? NB.flags : [];
  var ladleSvg = '<svg class="ladle-svg" viewBox="0 0 64 56" aria-hidden="true"><path d="M14 38L58 6" stroke="#6B3217" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M14 38L58 6" stroke="#C98048" stroke-width="4.5" stroke-linecap="round" fill="none"/><path d="M3 34C3 48 25 52 27 36Z" fill="#8A4824" stroke="#C98048" stroke-width="2.4" stroke-linejoin="round"/></svg>';
  var mugSvg = '<svg class="ms" viewBox="0 0 80 84" aria-hidden="true">' +
    '<path d="M63 28H70C83 28 83 56 70 58H62" fill="none" stroke="#8A4824" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M8 16H64V58C64 74 54 80 44 80H28C18 80 8 74 8 58Z" fill="url(#gClayH)"/>' +
    '<path d="M9 69C26 74 46 74 63 69" stroke="#FF8A1F" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
    '<path d="M14 24V58" stroke="#FFE2B8" stroke-opacity=".32" stroke-width="4" stroke-linecap="round"/>' +
    '<ellipse cx="36" cy="16" rx="28" ry="6" fill="#3B0F1E" stroke="#E3A06A" stroke-opacity=".85" stroke-width="1.5"/>' +
    '<ellipse class="surf" cx="36" cy="16.6" rx="25" ry="4.4" fill="#D1412A"/>' +
    '</svg>';
  var mugSteam = '<span class="msteam" aria-hidden="true">' +
    '<svg class="wisp" style="left:26%;--t:3.6s;--d:0s" viewBox="0 0 40 122"><use href="#wp"/></svg>' +
    '<svg class="wisp" style="left:46%;--t:4.2s;--d:-1.6s;--dx:-4px" viewBox="0 0 40 122"><use href="#wp"/></svg></span>';

  function say(msg) { if (note) note.textContent = msg; }
  function countFull() { return $$('.mug.is-full', shelves).length; }
  function fillMug(btn) {
    btn.classList.add('is-full');
    btn.setAttribute('aria-pressed', 'true');
    var n = countFull(), name = btn.getAttribute('data-name');
    say(n === flags.length ? 'Todos llenos. La casa is full. Salud!' : name + ' is poured. ' + n + ' of ' + flags.length + ' mugs full.');
  }
  function onMug(btn) {
    var name = btn.getAttribute('data-name');
    if (btn.classList.contains('is-full')) {
      btn.classList.remove('is-full');
      btn.setAttribute('aria-pressed', 'false');
      say(name + ' emptied. Pour another, ' + countFull() + ' of ' + flags.length + ' full.');
      return;
    }
    if (btn._busy) return;
    if (reduce) { fillMug(btn); return; }
    btn._busy = true;
    btn.classList.remove('pouring');
    void btn.getBoundingClientRect();
    btn.classList.add('pouring');
    setTimeout(function () { fillMug(btn); }, 760);
    setTimeout(function () { btn.classList.remove('pouring'); btn._busy = false; }, 1400);
  }

  if (shelves && flags.length) {
    var groups = [flags.slice(0, 5), flags.slice(5)];
    groups.forEach(function (g) {
      if (!g.length) return;
      var mugs = '', names = '';
      g.forEach(function (f) {
        var n = esc(f.name);
        mugs += '<div class="cell"><button class="mug" type="button" data-name="' + n + '" aria-pressed="false" aria-label="' + n + ': tap to ladle ponche">' +
          mugSvg +
          '<img class="mflag" src="' + flagBase + esc(f.code) + '.' + esc(f.ext) + '" alt="' + n + ' flag" width="60" height="40">' +
          mugSteam +
          '<span class="ladle">' + ladleSvg + '</span><span class="stream"></span></button></div>';
        names += '<div class="cell"><span class="mname">' + n + '</span></div>';
      });
      var shelf = document.createElement('div');
      shelf.className = 'shelf';
      shelf.innerHTML = '<div class="row mugs">' + mugs + '</div><div class="board"></div><div class="row names">' + names + '</div>';
      shelves.appendChild(shelf);
    });
    $$('.mug', shelves).forEach(function (b) { b.addEventListener('click', function () { onMug(b); }); });
  }

  // reserve: three mugs you fill
  var cards = $$('[data-card]');
  cards.forEach(function (card) {
    var cup = $('.cupbtn', card), state = $('.rstate', card), act = $('[data-act]', card);
    function setFull(v) {
      card.classList.toggle('is-full', v);
      if (cup) cup.setAttribute('aria-pressed', v ? 'true' : 'false');
    }
    card._setFull = setFull;
    function show(msg) { if (state) { state.hidden = false; state.textContent = msg; } }
    if (cup) cup.addEventListener('click', function () { setFull(!card.classList.contains('is-full')); });
    if (act) act.addEventListener('click', function () {
      setFull(true);
      var kind = act.getAttribute('data-act');
      if (kind === 'inquire') {
        if (NB.email) { window.location.href = 'mailto:' + NB.email; return; }
        show('Email inquiries open soon. Your mug is filled and waiting.');
      } else {
        if (NB.reserveUrl) { window.open(NB.reserveUrl, '_blank', 'noopener'); return; }
        show('Reservations open soon. Your mug is filled and waiting.');
      }
    });
  });
  var priv = $('#privInquire');
  if (priv) {
    if (NB.email) { priv.href = 'mailto:' + NB.email; }
    else priv.addEventListener('click', function () {
      var last = cards[cards.length - 1];
      if (last && last._setFull) setTimeout(function () { last._setFull(true); }, 500);
    });
  }

  // hours, each night as a level in the pot
  var list = $('#hoursList');
  if (list && NB.hours) {
    var html = '';
    NB.hours.forEach(function (h) {
      var m = String(h.time).match(/(\d+)\s*(AM|PM)/gi);
      var lvl = 0.8;
      if (m && m.length >= 2) {
        var conv = function (s) {
          var p = /(\d+)\s*(AM|PM)/i.exec(s), hr = parseInt(p[1], 10) % 12;
          return /PM/i.test(p[2]) ? hr + 12 : hr;
        };
        var a = conv(m[0]), b = conv(m[1]);
        if (b <= a) b += 24;
        lvl = Math.max(0.15, Math.min(1, (b - a) / 9));
      }
      html += '<li class="hrow" style="--lvl:' + lvl.toFixed(2) + '"><span class="day">' + esc(h.day) + '</span><span class="time">' + esc(h.time) + '</span><span class="gauge" aria-hidden="true"><span class="lvl"></span></span></li>';
    });
    list.innerHTML = html;
  }
  var closed = $('#closedLine');
  if (closed) closed.textContent = NB.closedLine || '';

  // location
  var v = $('#locVenue'), ar = $('#locArea'), ad = $('#locAddr');
  if (v && NB.venue) v.textContent = NB.venue;
  if (ar && NB.area) ar.textContent = NB.area;
  if (ad) ad.textContent = NB.address || '';
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ma = $('#mapApple'), mg = $('#mapGoogle');
    if (ma) { ma.href = 'https://maps.apple.com/?q=' + q; ma.hidden = false; }
    if (mg) { mg.href = 'https://www.google.com/maps/search/?api=1&query=' + q; mg.hidden = false; }
  }
  var ig = $('#igLink');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.target = '_blank'; ig.rel = 'noopener'; ig.hidden = false; }

  // scroll reveals
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }
  root.classList.add('ready');
})();
