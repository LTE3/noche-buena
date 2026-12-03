/* Noche Buena, red birds in winter. Shared by the entrance and home pages. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document;
  var root = doc.documentElement;
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  /* ---------- art: one definition of each bird, used everywhere ---------- */
  var C_BODY =
    '<g class="bb-body">' +
    '<path d="M60 50 L97 72 Q99 76 94 78 L56 64 Z" fill="#7d0a1f"/>' +
    '<ellipse cx="54" cy="52" rx="31" ry="21" transform="rotate(14 54 52)" fill="url(#gCB)"/>' +
    '<ellipse cx="44" cy="61" rx="15" ry="8" fill="#ee4a5e" opacity=".5"/>' +
    '<path d="M44 46 Q70 38 84 62 Q62 72 40 58 Z" fill="url(#gCW)"/>' +
    '<path d="M52 52 Q68 50 78 60 M50 57 Q64 58 72 64" stroke="#5a0615" stroke-width="1.2" fill="none" opacity=".6" stroke-linecap="round"/>' +
    '<path d="M48 72 V82 M60 71 V82 M43 83 H52 M55 83 H64" stroke="#6b3a14" stroke-width="2.4" stroke-linecap="round" fill="none"/>' +
    '</g>';
  var C_HEAD =
    '<g class="bb-head">' +
    '<circle cx="30" cy="32" r="16" fill="url(#gCB)"/>' +
    '<path d="M26 19 Q30 2 50 6 Q38 12 40 24 Z" fill="#c8102e"/>' +
    '<path d="M14 34 Q18 24 30 27 Q34 34 30 44 Q20 46 14 40 Z" fill="#1a0509"/>' +
    '<path class="bb-low" d="M16 38 L4 42 L16 44 Z" fill="#d98a22"/>' +
    '<path d="M16 32 L3 38 L16 38 Z" fill="#f2a93b"/>' +
    '<circle cx="24" cy="32" r="1.8" fill="#fbf1dc"/>' +
    '</g>';
  var G_BODY =
    '<g>' +
    '<path d="M60 50 L96 70 Q98 74 93 76 L56 63 Z" fill="#b8812a"/>' +
    '<ellipse cx="54" cy="52" rx="31" ry="21" transform="rotate(14 54 52)" fill="url(#gGB)"/>' +
    '<ellipse cx="44" cy="62" rx="15" ry="7" fill="#fff0bd" opacity=".55"/>' +
    '<path d="M44 46 Q70 38 84 62 Q62 72 40 58 Z" fill="url(#gGW)"/>' +
    '<path d="M52 52 Q68 50 78 60 M50 57 Q64 58 72 64" stroke="#7a4d12" stroke-width="1.2" fill="none" opacity=".55" stroke-linecap="round"/>' +
    '<path d="M48 72 V82 M60 71 V82 M43 83 H52 M55 83 H64" stroke="#6b3a14" stroke-width="2.4" stroke-linecap="round" fill="none"/>' +
    '</g>';
  var G_HEAD =
    '<g>' +
    '<circle cx="30" cy="32" r="16" fill="url(#gGB)"/>' +
    '<path d="M28 17 Q32 6 42 10 Q36 14 38 20 Z" fill="#e0a83a"/>' +
    '<path d="M16 32 L4 37 L16 39 Z" fill="#d9402a"/>' +
    '<circle cx="24" cy="31" r="2" fill="#2a0510"/><circle cx="23.4" cy="30.4" r=".7" fill="#fbf1dc"/>' +
    '<circle cx="22" cy="38" r="3.6" fill="#f08a3c" opacity=".35"/>' +
    '</g>';

  var SPRITE =
    '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="gCB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0243f"/><stop offset=".55" stop-color="#b50f2a"/><stop offset="1" stop-color="#86091f"/></linearGradient>' +
    '<linearGradient id="gCW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a30f26"/><stop offset="1" stop-color="#620718"/></linearGradient>' +
    '<linearGradient id="gGB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe7a8"/><stop offset=".55" stop-color="#f2c14e"/><stop offset="1" stop-color="#c98f2f"/></linearGradient>' +
    '<linearGradient id="gGW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9a13a"/><stop offset="1" stop-color="#8a5c18"/></linearGradient>' +
    '<linearGradient id="gBr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9e1a0"/><stop offset=".5" stop-color="#d9a13a"/><stop offset="1" stop-color="#8a5c18"/></linearGradient>' +
    '<radialGradient id="gBe" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff7a8a"/><stop offset=".5" stop-color="#d3213d"/><stop offset="1" stop-color="#7d0a1f"/></radialGradient>' +
    '<radialGradient id="gMoon" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fff6d6"/><stop offset=".6" stop-color="#f9e1a0"/><stop offset="1" stop-color="#d9a13a"/></radialGradient>' +
    '<radialGradient id="gHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f9e1a0" stop-opacity=".35"/><stop offset="1" stop-color="#f9e1a0" stop-opacity="0"/></radialGradient>' +
    '<symbol id="cardinal" viewBox="0 0 100 90">' + C_BODY + C_HEAD + '</symbol>' +
    '<symbol id="songbird" viewBox="0 0 100 90">' + G_BODY + G_HEAD + '</symbol>' +
    '<symbol id="berries" viewBox="0 0 60 40">' +
    '<path d="M4 34 Q22 30 30 18 M30 18 Q40 8 54 8 M30 18 Q34 28 46 32" stroke="url(#gBr)" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="14" cy="26" rx="7" ry="3" transform="rotate(-30 14 26)" fill="#2f6f3d"/>' +
    '<circle cx="30" cy="16" r="6" fill="url(#gBe)"/><circle cx="28" cy="14" r="1.5" fill="#fff" opacity=".7"/>' +
    '<circle cx="45" cy="9" r="5" fill="url(#gBe)"/><circle cx="43.6" cy="7.6" r="1.2" fill="#fff" opacity=".7"/>' +
    '<circle cx="46" cy="31" r="5.5" fill="url(#gBe)"/><circle cx="44.4" cy="29.4" r="1.3" fill="#fff" opacity=".7"/>' +
    '</symbol>' +
    '</defs></svg>';

  var sprite = doc.createElement('div');
  sprite.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
  sprite.innerHTML = SPRITE;
  if (doc.body) doc.body.insertBefore(sprite, doc.body.firstChild);

  function birdHTML(kind) {
    return '<span class="pb"><svg class="bsv" viewBox="0 0 100 90" aria-hidden="true" focusable="false"><use href="#' +
      (kind === 'g' ? 'songbird' : 'cardinal') + '"></use></svg></span>';
  }
  $$('.slot[data-b]').forEach(function (s) { s.innerHTML = birdHTML(s.getAttribute('data-b')); });
  $$('[data-bigbird]').forEach(function (b) {
    b.innerHTML = '<svg class="bb" viewBox="0 0 100 90" aria-hidden="true" focusable="false">' + C_BODY + C_HEAD + '</svg>';
  });

  /* ---------- reveals (with failsafe in the page head) ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { rio.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- menu ---------- */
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

  /* ---------- facts from config ---------- */
  var NY = 'America/New_York';
  function fmtOpening() {
    try {
      return new Intl.DateTimeFormat('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: NY
      }).format(new Date(NB.openingDate));
    } catch (e) { return ''; }
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  var cdWrap = $('[data-count]');
  var cdEls = {};
  ['d', 'h', 'm', 's'].forEach(function (k) { cdEls[k] = $('[data-cd="' + k + '"]'); });
  var openLines = $$('[data-openline]');
  var statuses = $$('[data-status]');
  function setText(list, t) { list.forEach(function (el) { el.textContent = t; }); }
  function tick() {
    var now = Date.now();
    var o = Date.parse(NB.openingDate);
    var c = Date.parse(NB.closingDate);
    if (isNaN(o)) return;
    if (now < o) {
      var left = Math.max(0, Math.floor((o - now) / 1000));
      var d = Math.floor(left / 86400);
      var h = Math.floor((left % 86400) / 3600);
      var m = Math.floor((left % 3600) / 60);
      var s = left % 60;
      if (cdEls.d) cdEls.d.textContent = d;
      if (cdEls.h) cdEls.h.textContent = pad(h);
      if (cdEls.m) cdEls.m.textContent = pad(m);
      if (cdEls.s) cdEls.s.textContent = pad(s);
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

  // hours
  var hoursList = $('[data-hours]');
  if (hoursList && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: NY }).format(new Date()); } catch (e) {}
    var live = Date.now() >= Date.parse(NB.openingDate) && Date.now() < Date.parse(NB.closingDate);
    var pos = [14, 52, 30, 66, 40];
    hoursList.innerHTML = '';
    NB.hours.forEach(function (row, i) {
      var li = doc.createElement('li');
      var isToday = live && row.day === today;
      if (isToday) li.className = 'today';
      li.style.setProperty('--p', pos[i % pos.length] + '%');
      li.innerHTML = '<span class="day"></span><span class="pline"><span class="slot" data-b="' + (i % 2 ? 'g' : 'c') +
        '"></span></span><span class="time"></span>';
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
    $$('.slot[data-b]', hoursList).forEach(function (s) { s.innerHTML = birdHTML(s.getAttribute('data-b')); });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;

  // package list
  var pkg = $('[data-pkg]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = '';
    NB.packageIncludes.forEach(function (t) {
      var li = doc.createElement('li');
      li.textContent = t;
      pkg.appendChild(li);
    });
  }

  // location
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

  /* ---------- reserve buttons ---------- */
  function showSoon(card) {
    if (!card) return;
    var n = $('[data-soon]', card);
    if (n) { n.hidden = false; }
  }
  $$('[data-reserve]').forEach(function (a) {
    var kind = a.getAttribute('data-reserve');
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
    } else {
      a.setAttribute('href', '#reserve');
      if (kind === 'card') {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a.closest('.bh')); });
      }
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: large party inquiry'));
    } else {
      a.setAttribute('href', '#reserve');
      a.addEventListener('click', function () { showSoon($('.bh-3')); });
    }
  });

  /* ---------- the singing cardinal ---------- */
  var actx = null;
  function chirp() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!actx) actx = new AC();
      if (actx.state === 'suspended') actx.resume();
      var t = actx.currentTime;
      [[1900, 0], [2500, 0.11], [2100, 0.21], [2800, 0.31]].forEach(function (p) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(p[0], t + p[1]);
        o.frequency.exponentialRampToValueAtTime(p[0] * 1.25, t + p[1] + 0.08);
        g.gain.setValueAtTime(0.0001, t + p[1]);
        g.gain.exponentialRampToValueAtTime(0.05, t + p[1] + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + p[1] + 0.09);
        o.connect(g); g.connect(actx.destination);
        o.start(t + p[1]); o.stop(t + p[1] + 0.1);
      });
    } catch (e) {}
  }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function spawnNote(host, i) {
    var n = doc.createElementNS(SVGNS, 'svg');
    n.setAttribute('viewBox', '0 0 20 28');
    n.setAttribute('class', 'note');
    n.setAttribute('aria-hidden', 'true');
    n.innerHTML = '<ellipse cx="7" cy="22" rx="6" ry="4.4" transform="rotate(-20 7 22)" fill="#f9e1a0" stroke="#b8812a" stroke-width="1"/>' +
      '<path d="M12.5 20 V3 Q16 7 19 11" stroke="#f2c14e" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    host.appendChild(n);
    var dx = (Math.random() * 90 - 45) - 10;
    var dy = -(70 + Math.random() * 50);
    var rot = Math.random() * 50 - 25;
    if (n.animate) {
      var a = n.animate([
        { transform: 'translate(0,0) rotate(0deg) scale(.7)', opacity: 0 },
        { opacity: 1, offset: 0.18 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + rot + 'deg) scale(1)', opacity: 0 }
      ], { duration: 1500 + i * 120, delay: i * 130, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'both' });
      a.onfinish = function () { if (n.parentNode) n.parentNode.removeChild(n); };
    } else {
      setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 1200);
    }
  }
  function sing(host, stage) {
    if (host.__singing) return;
    host.__singing = true;
    host.classList.add('singing');
    if (stage) {
      stage.classList.remove('bob'); void stage.offsetWidth; stage.classList.add('bob');
      setTimeout(function () { stage.classList.remove('bob'); }, 800);
    }
    chirp();
    var count = reduce ? 2 : 5;
    for (var i = 0; i < count; i++) spawnNote(host, i);
    setTimeout(function () { host.classList.remove('singing'); host.__singing = false; }, 1500);
  }
  $$('[data-sing]').forEach(function (b) {
    b.addEventListener('click', function () { sing(b, b.closest('.stage')); });
  });
  // sing once by itself shortly after arrival (silent notes only), so people see it can
  var firstBird = $('[data-sing]');
  if (firstBird && !reduce) {
    setTimeout(function () {
      if (firstBird.__singing) return;
      firstBird.__singing = true;
      firstBird.classList.add('singing');
      for (var i = 0; i < 3; i++) spawnNote(firstBird, i);
      setTimeout(function () { firstBird.classList.remove('singing'); firstBird.__singing = false; }, 1400);
    }, 1900);
  }

  /* ---------- small birds hop and turn their heads ---------- */
  var awake = !doc.hidden;
  doc.addEventListener('visibilitychange', function () { awake = !doc.hidden; });
  var pbs = $$('.pb');
  function wild(pb) {
    var wait = 1800 + Math.random() * 4200;
    setTimeout(function () {
      if (awake && pb.__vis !== false) {
        var sv = pb.firstElementChild;
        if (Math.random() < 0.45) {
          pb.classList.toggle('flip');
        } else if (sv) {
          sv.classList.remove('hop'); void sv.offsetWidth; sv.classList.add('hop');
        }
      }
      wild(pb);
    }, wait);
  }
  if (!reduce) {
    if ('IntersectionObserver' in window) {
      var vio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.target.__vis = e.isIntersecting; });
      });
      pbs.forEach(function (p) { p.__vis = false; vio.observe(p); });
    }
    pbs.forEach(wild);
  }

  /* ---------- the scout cardinal flies to a new branch per section ---------- */
  var scout = $('[data-scout]');
  if (scout && !reduce && 'IntersectionObserver' in window) {
    var side = 0, current = '', flying = false;
    var W = 62;
    function xFor(sd) { return sd ? Math.max(0, window.innerWidth - W - 22) : 0; }
    function place() { scout.style.transform = 'translateX(' + xFor(side) + 'px)'; }
    place();
    window.addEventListener('resize', place);
    function flyTo(id) {
      if (flying || id === current) { current = id; return; }
      var first = current === '';
      current = id;
      if (first) return;
      flying = true;
      var from = xFor(side);
      side = side ? 0 : 1;
      var to = xFor(side);
      scout.classList.remove('land');
      scout.classList.toggle('face-r', to > from);
      scout.classList.add('flying');
      var done = function () {
        scout.style.transform = 'translateX(' + to + 'px)';
        scout.classList.remove('flying');
        scout.classList.toggle('face-r', side === 0);
        void scout.offsetWidth;
        scout.classList.add('land');
        flying = false;
      };
      if (scout.animate) {
        var an = scout.animate([
          { transform: 'translate(' + from + 'px,0)' },
          { transform: 'translate(' + ((from + to) / 2) + 'px,-110px)', offset: 0.5 },
          { transform: 'translate(' + to + 'px,0)' }
        ], { duration: 950, easing: 'cubic-bezier(.23,1,.32,1)' });
        an.onfinish = done;
      } else { done(); }
    }
    scout.classList.add('face-r');
    var secs = $$('main section[id]');
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) flyTo(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    secs.forEach(function (s) { sio.observe(s); });
  }

  /* ---------- done ---------- */
  window.__nbReady = true;
})();
