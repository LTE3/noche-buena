(function () {
  'use strict';
  window.__nbReady = true;

  var NB = window.NB || {};
  var D = document;
  var root = D.documentElement;
  var page = (D.body && D.body.getAttribute('data-page')) || '';
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var k = reduce ? 0.12 : 1;

  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function wait(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }
  function mk(tag, cls) { var e = D.createElement(tag); if (cls) e.className = cls; return e; }

  var flagBase = page === 'home' ? '../../../assets/flags/' : '../../assets/flags/';
  var COLORS = ['', 'b-gold', 'b-cream', 'b-wine'];

  /* ---------- shared ---------- */
  function initCountdown() {
    var box = $('[data-countdown]');
    if (!box) return;
    var grid = $('[data-cd-grid]', box), msg = $('[data-cd-msg]', box), label = $('[data-cd-label]', box);
    var els = { d: $('[data-cd="d"]', box), h: $('[data-cd="h"]', box), m: $('[data-cd="m"]', box), s: $('[data-cd="s"]', box) };
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    var fmt = '';
    try {
      fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(open) + ' ET';
    } catch (e) {}
    function tick() {
      var now = Date.now(), o = open.getTime(), c = close.getTime();
      if (isNaN(o)) {
        if (grid) grid.hidden = true;
        if (msg) msg.textContent = 'Opening night coming soon';
        return;
      }
      if (now < o) {
        var s = Math.floor((o - now) / 1000);
        var d = Math.floor(s / 86400); s -= d * 86400;
        var h = Math.floor(s / 3600); s -= h * 3600;
        var m = Math.floor(s / 60); s -= m * 60;
        if (els.d) els.d.textContent = pad(d);
        if (els.h) els.h.textContent = pad(h);
        if (els.m) els.m.textContent = pad(m);
        if (els.s) els.s.textContent = pad(s);
        if (grid) grid.hidden = false;
        if (label) label.hidden = false;
        if (msg) msg.textContent = fmt;
      } else if (!isNaN(c) && now < c) {
        if (grid) grid.hidden = true;
        if (label) label.hidden = true;
        if (msg) msg.textContent = 'Now Open';
      } else {
        if (grid) grid.hidden = true;
        if (label) label.hidden = true;
        if (msg) msg.textContent = 'See you next Navidad';
      }
    }
    tick();
    setInterval(function () { if (!D.hidden) tick(); }, 1000);
  }

  function initVisibility() {
    D.addEventListener('visibilitychange', function () {
      root.classList.toggle('is-hidden', D.hidden);
    });
  }

  /* ---------- splash ---------- */
  function initSplash() {
    var wrap = $('[data-bubbles]');
    if (wrap && !reduce) {
      var pal = [['#ff6b7d', '#a8102a'], ['#fff3b0', '#d4962f'], ['#ffffff', '#d9b98c'], ['#d04567', '#6a0c20']];
      for (var i = 0; i < 14; i++) {
        var b = mk('span', 'bub');
        var size = 14 + Math.round(Math.random() * 26);
        var c = pal[i % pal.length];
        b.style.left = (3 + Math.random() * 90) + '%';
        b.style.width = size + 'px';
        b.style.height = size + 'px';
        b.style.setProperty('--a', c[0]);
        b.style.setProperty('--b', c[1]);
        b.style.animationDuration = (9 + Math.random() * 9) + 's';
        b.style.animationDelay = (-Math.random() * 14) + 's';
        wrap.appendChild(b);
      }
    }

    var knob = $('[data-enter]');
    if (!knob) return;
    var leaving = false;
    knob.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var href = knob.getAttribute('href');
      if (!href || leaving) return;
      e.preventDefault();
      leaving = true;
      knob.classList.add('turn');
      D.body.classList.add('leaving');
      setTimeout(function () { window.location.href = href; }, reduce ? 30 : 650);
    });
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) {
        leaving = false;
        knob.classList.remove('turn');
        D.body.classList.remove('leaving');
      }
    });
  }

  /* ---------- home: page bits ---------- */
  function showNote(a, t) {
    var p = a.parentNode;
    var n = p ? p.querySelector('[data-note]') : null;
    if (n) { n.textContent = t; n.hidden = false; }
  }

  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
        a.removeAttribute('target');
      } else {
        a.setAttribute('href', '#reserve');
        if (a.hasAttribute('data-card')) {
          a.addEventListener('click', function (e) { e.preventDefault(); showNote(a, 'Reservations open soon.'); });
        }
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else {
        a.addEventListener('click', function (e) { e.preventDefault(); showNote(a, 'Email details coming soon. Check back shortly.'); });
      }
    });
  }

  function initNav() {
    var b = $('[data-burger]'), m = $('#menu');
    if (!b || !m) return;
    function set(o) {
      b.setAttribute('aria-expanded', o ? 'true' : 'false');
      m.hidden = !o;
    }
    set(false);
    b.addEventListener('click', function () { set(b.getAttribute('aria-expanded') !== 'true'); });
    $$('a', m).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 760) set(false); });
  }

  function initReveal() {
    var els = $$('.rv');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { root.classList.add('show-all'); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  function renderFacts() {
    var b = $('[data-hours]');
    if (b && NB.hours && NB.hours.length) {
      b.innerHTML = '';
      NB.hours.forEach(function (h, i) {
        var d = mk('div', 'hball hb' + ((i % 4) + 1));
        var n = mk('b'); n.textContent = h.day;
        var s = mk('span'); s.textContent = h.time;
        d.appendChild(n); d.appendChild(s); b.appendChild(d);
      });
    }
    var c = $('[data-closed]');
    if (c && NB.closedLine) c.textContent = NB.closedLine;

    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
    var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'), gg = $('[data-google]');
      if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + q);
      if (gg) gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
      maps.hidden = false;
    }
    var igw = $('[data-ig-wrap]'), ig = $('[data-ig]');
    if (igw && ig && NB.instagram) {
      ig.setAttribute('href', 'https://www.instagram.com/' + NB.instagram);
      igw.hidden = false;
    }
    var pk = $('[data-package]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) {
      pk.innerHTML = '';
      NB.packageIncludes.forEach(function (t) { var li = mk('li'); li.textContent = t; pk.appendChild(li); });
    }
  }

  /* ---------- home: the gumball machine ---------- */
  var FLAGPOS = [[37, 27], [63, 27], [24, 46], [50, 46], [76, 46], [37, 65], [63, 65], [33, 82], [67, 82]];
  var FILLPOS = [[50, 15], [25, 30], [75, 30], [12, 48], [88, 48], [50, 30], [50, 66], [18, 66], [82, 66], [50, 84]];
  var LINES = [
    function (n) { return n + ' sends a big Feliz Navidad.'; },
    function (n) { return 'Raise a glass for ' + n + '.'; },
    function (n) { return 'Save a dance for ' + n + ' tonight.'; },
    function (n) { return 'Bring the familia and toast ' + n + '.'; },
    function (n) { return 'A little Navidad, courtesy of ' + n + '.'; }
  ];

  function initMachine() {
    var machine = $('[data-machine]');
    var globe = $('[data-globe]');
    var ballsBox = $('[data-balls]');
    var dial = $('[data-dial]');
    var dialIn = $('[data-dial-in]');
    var door = $('[data-door]');
    var dish = $('[data-dish]');
    var status = $('[data-status]');
    var slip = $('[data-slip]');
    var sFlag = $('[data-slip-flag]');
    var sName = $('[data-slip-name]');
    var sMsg = $('[data-slip-msg]');
    var again = $('[data-again]');
    if (!machine || !globe || !ballsBox || !dial || !dialIn) return;

    var flags = (NB.flags || []).slice(0, FLAGPOS.length);
    var baseEl = $('.base', machine);
    var ballEls = [];
    var busy = false, last = -1, spin = 0, drop = null, lineN = 0;

    function setStatus(t) { if (status) status.textContent = t; }

    /* build the pile: plain gumballs behind, one flag gumball per country in front */
    FILLPOS.forEach(function (p, i) {
      var s = mk('span', 'ball fill ' + COLORS[(i + 1) % 4]);
      s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--x', p[0] + '%');
      s.style.setProperty('--y', p[1] + '%');
      s.style.setProperty('--z', '1');
      s.style.setProperty('--d', String(i));
      s.appendChild(mk('span', 'shell'));
      ballsBox.appendChild(s);
    });
    flags.forEach(function (f, i) {
      var p = FLAGPOS[i];
      var b = mk('button', 'ball flag ' + COLORS[i % 4]);
      b.type = 'button';
      b.setAttribute('aria-label', f.name + ' gumball. Tap to get it.');
      b.style.setProperty('--x', p[0] + '%');
      b.style.setProperty('--y', p[1] + '%');
      b.style.setProperty('--z', '3');
      b.style.setProperty('--d', String(i + 4));
      b.appendChild(mk('span', 'shell'));
      var band = mk('span', 'band');
      var img = mk('img');
      img.src = flagBase + f.code + '.' + f.ext;
      img.alt = '';
      img.width = 60; img.height = 40;
      img.decoding = 'async';
      band.appendChild(img);
      b.appendChild(band);
      b.addEventListener('click', function () { start(i); });
      ballsBox.appendChild(b);
      ballEls.push(b);
    });
    if (!reduce) {
      ballsBox.classList.add('intro');
      setTimeout(function () { ballsBox.classList.remove('intro'); }, 2000);
    }

    function rel(el) {
      var r = el.getBoundingClientRect(), m = machine.getBoundingClientRect();
      return { x: r.left - m.left, y: r.top - m.top, w: r.width, h: r.height, cx: r.left - m.left + r.width / 2, cy: r.top - m.top + r.height / 2 };
    }

    function pick() {
      var n = flags.length;
      if (n < 2) return 0;
      var i;
      do { i = Math.floor(Math.random() * n); } while (i === last);
      return i;
    }

    function clearPrize() {
      if (slip) slip.hidden = true;
      if (drop && drop.parentNode) drop.parentNode.removeChild(drop);
      drop = null;
      if (last >= 0 && ballEls[last]) {
        var b = ballEls[last];
        b.classList.remove('out');
        b.classList.add('pop');
        setTimeout(function () { b.classList.remove('pop'); }, 700);
      }
    }

    function showSlip(i) {
      var f = flags[i];
      if (!slip || !f) return;
      if (sFlag) { sFlag.src = flagBase + f.code + '.' + f.ext; sFlag.alt = f.name; }
      if (sName) sName.textContent = f.name;
      if (sMsg) sMsg.textContent = LINES[lineN % LINES.length](f.name);
      lineN++;
      slip.hidden = false;
      try {
        var r = slip.getBoundingClientRect();
        if (r.bottom > window.innerHeight || r.top < 0) slip.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
      } catch (e) {}
    }

    function tl(x, y, w, s, r) {
      return 'translate(' + (x - w / 2) + 'px,' + (y - w / 2) + 'px) scale(' + s + ') rotate(' + r + 'deg)';
    }

    function play(el, frames, dur) {
      if (el && el.animate) {
        try { el.animate(frames, { duration: dur, fill: 'none' }); } catch (e) {}
      }
      return wait(dur);
    }

    function fall(i) {
      var f = flags[i], b = ballEls[i];
      var br = rel(b), g = rel(globe), w = br.w;
      var dr = mk('div', 'drop ' + COLORS[i % 4]);
      dr.style.width = w + 'px';
      dr.style.height = w + 'px';
      dr.style.zIndex = '2';
      dr.appendChild(mk('span', 'shell h-bot'));
      dr.appendChild(mk('span', 'shell h-top'));
      var band = mk('span', 'band');
      var img = mk('img');
      img.src = flagBase + f.code + '.' + f.ext;
      img.alt = '';
      img.width = 60; img.height = 40;
      band.appendChild(img);
      dr.appendChild(band);
      machine.appendChild(dr);
      drop = dr;

      var endX = g.cx, endY = g.y + g.h + 30;
      var midX = br.cx + (endX - br.cx) * 0.6, midY = br.cy + (endY - br.cy) * 0.35;
      dr.style.transform = tl(endX, endY, w, 1, 0);
      b.classList.add('out');
      var d1 = Math.round(650 * k);
      return play(dr, [
        { transform: tl(br.cx, br.cy, w, 1, 0), easing: 'cubic-bezier(.3,0,.5,1)' },
        { transform: tl(midX, midY, w, 1, 90), offset: 0.5, easing: 'cubic-bezier(.4,0,.9,.7)' },
        { transform: tl(endX, endY, w, 1, 180) }
      ], d1).then(function () { return wait(Math.round(200 * k)); });
    }

    function emerge() {
      var dr = drop;
      if (!dr) return wait(0);
      var w = dr.offsetWidth || 56;
      var d = door ? rel(door) : null;
      var dsh = rel(dish || globe);
      var baseBottom = baseEl ? rel(baseEl).y + rel(baseEl).h : (d ? d.y + d.h + 20 : dsh.y - 50);
      var sx = d ? d.cx : dsh.cx + 80;
      var sy = d ? d.cy : baseBottom - 30;
      var cy = dsh.y + 10 - w * 0.5; // centre y of a ball resting in the dish
      var midX = dsh.cx + (sx - dsh.cx) * 0.45;
      dr.style.zIndex = '6';
      dr.style.transform = tl(dsh.cx, cy, w, 1, 0);
      if (door && door.animate && !reduce) {
        try { door.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(3px)' }, { transform: 'translateY(0)' }], { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)' }); } catch (e) {}
      }
      return play(dr, [
        { transform: tl(sx, sy, w, 0.62, 0), easing: 'cubic-bezier(.4,0,1,1)' },
        { transform: tl(sx - 4, baseBottom + w * 0.3, w, 1, -90), offset: 0.3, easing: 'cubic-bezier(.4,0,1,1)' },
        { transform: tl(midX, cy - 4, w, 1, -360), offset: 0.65, easing: 'cubic-bezier(.23,1,.32,1)' },
        { transform: tl(dsh.cx, cy, w, 1, -720) }
      ], Math.round(950 * k));
    }

    function start(idx) {
      if (busy || !flags.length) return;
      busy = true;
      clearPrize();
      var i = (typeof idx === 'number') ? idx : pick();
      last = i;
      setStatus('Here it comes...');
      spin += 360;
      dialIn.style.transform = 'rotate(' + spin + 'deg)';
      ballsBox.classList.remove('intro');
      ballsBox.classList.add('shake');
      wait(Math.round(560 * k)).then(function () {
        ballsBox.classList.remove('shake');
        return fall(i);
      }).then(function () {
        return emerge();
      }).then(function () {
        return wait(Math.round(180 * k));
      }).then(function () {
        if (drop) drop.classList.add('open');
        return wait(Math.round(520 * k));
      }).then(function () {
        showSlip(i);
        setStatus('You got ' + flags[i].name + '. Turn the handle for another.');
        busy = false;
      }).catch(function () {
        ballsBox.classList.remove('shake');
        busy = false;
      });
    }

    /* the handle: tap or press to turn, or drag it round */
    var dragging = false, moved = false, acc = 0, lastA = 0, swallowUntil = 0;
    function ang(e) {
      var r = dial.getBoundingClientRect();
      return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
    }
    function endDrag(trigger) {
      if (!dragging) return;
      dragging = false;
      dialIn.style.transition = '';
      if (trigger) {
        swallowUntil = Date.now() + 400;
        spin = 0;
        start();
        return;
      }
      if (moved) {
        swallowUntil = Date.now() + 400;
        spin = 0;
        dialIn.style.transform = 'rotate(0deg)';
      }
    }
    dial.addEventListener('pointerdown', function (e) {
      if (busy) return;
      dragging = true; moved = false; acc = 0; lastA = ang(e);
      dialIn.style.transition = 'none';
      dialIn.style.transform = 'rotate(0deg)';
      spin = 0;
      try { dial.setPointerCapture(e.pointerId); } catch (err) {}
    });
    dial.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var a = ang(e), d = a - lastA;
      if (d > 180) d -= 360;
      if (d < -180) d += 360;
      lastA = a;
      acc += d;
      if (Math.abs(acc) > 8) moved = true;
      if (moved) dialIn.style.transform = 'rotate(' + acc + 'deg)';
      if (Math.abs(acc) >= 150) endDrag(true);
    });
    dial.addEventListener('pointerup', function () { endDrag(false); });
    dial.addEventListener('pointercancel', function () { endDrag(false); });
    dial.addEventListener('click', function () {
      if (Date.now() < swallowUntil) return;
      start();
    });
    if (again) again.addEventListener('click', function () { start(); });
  }

  /* ---------- go ---------- */
  initVisibility();
  initCountdown();
  if (page === 'splash') {
    initSplash();
  } else {
    renderFacts();
    initReserve();
    initNav();
    initReveal();
    initMachine();
  }
})();
