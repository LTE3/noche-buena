/* Noche Buena, the turning wheel. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  window.__nbok = 1;

  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var isHome = !!$('#hero');

  /* ---------- countdown (both pages) ---------- */
  var cdBox = $('[data-cd]');
  var cdLabel = $('[data-cd-label]');
  var cdDate = $('[data-cd-date]');
  var cdD = $('[data-d]'), cdH = $('[data-h]'), cdM = $('[data-m]'), cdS = $('[data-s]');
  var openT = NB.openingDate ? new Date(NB.openingDate).getTime() : NaN;
  var closeT = NB.closingDate ? new Date(NB.closingDate).getTime() : NaN;
  var cdTimer = null;

  function openText() {
    try {
      return new Date(openT).toLocaleString('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit'
      });
    } catch (e) { return ''; }
  }
  function tick() {
    var now = Date.now();
    if (isNaN(openT)) { return; }
    if (now < openT) {
      var left = Math.floor((openT - now) / 1000);
      if (cdBox) { cdBox.hidden = false; }
      if (cdD) { cdD.textContent = pad(Math.floor(left / 86400)); }
      if (cdH) { cdH.textContent = pad(Math.floor((left % 86400) / 3600)); }
      if (cdM) { cdM.textContent = pad(Math.floor((left % 3600) / 60)); }
      if (cdS) { cdS.textContent = pad(left % 60); }
      if (cdLabel) { cdLabel.textContent = 'Opening night'; }
      if (cdDate) { cdDate.textContent = openText(); }
    } else if (isNaN(closeT) || now < closeT) {
      if (cdBox) { cdBox.hidden = true; }
      if (cdLabel) { cdLabel.textContent = 'Now Open'; }
      if (cdDate) { cdDate.textContent = 'Thursday to Sunday'; }
    } else {
      if (cdBox) { cdBox.hidden = true; }
      if (cdLabel) { cdLabel.textContent = 'See you next Navidad'; }
      if (cdDate) { cdDate.textContent = ''; }
    }
  }
  function startCd() { tick(); if (!cdTimer) { cdTimer = setInterval(tick, 1000); } }
  function stopCd() { if (cdTimer) { clearInterval(cdTimer); cdTimer = null; } }
  startCd();
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { stopCd(); } else { startCd(); }
  });

  /* ---------- splash: the wheel opens, then go in ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1 || reduce) { return; }
      e.preventDefault();
      document.body.classList.add('go');
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 560);
    });
    window.addEventListener('pageshow', function () { document.body.classList.remove('go'); });
  }

  if (!isHome) { return; }

  /* ---------- nav ---------- */
  var bar = $('[data-bar]');
  var burger = $('[data-burger]');
  function setOpen(o) {
    if (!bar || !burger) { return; }
    if (o) { bar.classList.add('open'); } else { bar.classList.remove('open'); }
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  }
  if (burger && bar) {
    burger.addEventListener('click', function () { setOpen(!bar.classList.contains('open')); });
    $$('.links a', bar).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setOpen(false); } });
    document.addEventListener('click', function (e) {
      if (bar.classList.contains('open') && !bar.contains(e.target)) { setOpen(false); }
    });
  }

  /* ---------- reserve buttons ---------- */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
  });
  $$('[data-act]').forEach(function (a) {
    var act = a.getAttribute('data-act');
    var soon = a.parentNode ? a.parentNode.querySelector('.soon') : null;
    if (act === 'reserve' && NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
    if (act === 'inquire' && NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      return;
    }
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (soon) { soon.hidden = false; }
    });
  });

  /* ---------- hours list + location from config ---------- */
  var hl = $('[data-hours]');
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var s = document.createElement('span'); s.textContent = h.day;
      var i = document.createElement('i');
      var b = document.createElement('b'); b.textContent = h.time;
      li.appendChild(s); li.appendChild(i); li.appendChild(b);
      hl.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) { closed.textContent = NB.closedLine; }
  var elVenue = $('[data-venue]'), elAddr = $('[data-address]'), elArea = $('[data-area]');
  if (elVenue && NB.venue) { elVenue.textContent = NB.venue; }
  if (elAddr && NB.address) { elAddr.textContent = NB.address; }
  if (elArea && NB.area) { elArea.textContent = NB.area; }
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-maps="apple"]'), gg = $('[data-maps="google"]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (gg) { gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gg.hidden = false; }
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }

  /* ---------- scroll reveals ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- the week as a dial ---------- */
  (function dial() {
    var svg = $('[data-dial]');
    if (!svg || !NB.hours || !NB.hours.length) { return; }
    var NS = 'http://www.w3.org/2000/svg';
    var days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    var abbr = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    var times = {};
    NB.hours.forEach(function (h) { times[String(h.day).toLowerCase()] = h.time; });
    var cx = 120, cy = 120, ro = 112, ri = 72, gap = 1.6;
    function pt(r, deg) {
      var a = (deg - 90) * Math.PI / 180;
      return (cx + r * Math.cos(a)).toFixed(2) + ' ' + (cy + r * Math.sin(a)).toFixed(2);
    }
    function mk(tag, attrs, text) {
      var el = document.createElementNS(NS, tag);
      for (var k in attrs) { if (Object.prototype.hasOwnProperty.call(attrs, k)) { el.setAttribute(k, attrs[k]); } }
      if (text) { el.textContent = text; }
      return el;
    }
    var segs = [];
    var rows = hl ? $$('li', hl) : [];
    var tDay = mk('text', { 'class': 'dc-day', x: cx, y: 108 }, '');
    var tTime = mk('text', { 'class': 'dc-time', x: cx, y: 133 }, '');
    var tSub = mk('text', { 'class': 'dc-sub', x: cx, y: 152 }, 'Tap a day');

    function select(i) {
      segs.forEach(function (s, j) { if (j === i) { s.classList.add('sel'); } else { s.classList.remove('sel'); } });
      var t = times[days[i].toLowerCase()];
      tDay.textContent = abbr[i];
      tTime.textContent = t ? t : 'Closed';
      rows.forEach(function (li) {
        var sp = li.querySelector('span');
        if (sp && sp.textContent.toLowerCase() === days[i].toLowerCase()) { li.classList.add('sel'); } else { li.classList.remove('sel'); }
      });
    }

    for (var i = 0; i < 7; i++) {
      (function (i) {
        var a0 = i * 360 / 7 + gap, a1 = (i + 1) * 360 / 7 - gap;
        var isOpen = !!times[days[i].toLowerCase()];
        var d = 'M' + pt(ro, a0) + ' A' + ro + ' ' + ro + ' 0 0 1 ' + pt(ro, a1) +
          ' L' + pt(ri, a1) + ' A' + ri + ' ' + ri + ' 0 0 0 ' + pt(ri, a0) + ' Z';
        var p = mk('path', {
          'class': 'seg' + (isOpen ? ' open' : ''), d: d, tabindex: '0', role: 'button',
          'aria-label': days[i] + ': ' + (isOpen ? times[days[i].toLowerCase()] : 'closed')
        });
        p.addEventListener('click', function () { select(i); });
        p.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i); }
        });
        svg.appendChild(p);
        segs.push(p);
        var mid = (a0 + a1) / 2;
        var pos = pt((ro + ri) / 2, mid).split(' ');
        svg.appendChild(mk('text', {
          'class': 'dl' + (isOpen ? '' : ' closed'), x: pos[0], y: (parseFloat(pos[1]) + 3.5).toFixed(2)
        }, abbr[i]));
      })(i);
    }
    svg.appendChild(tDay); svg.appendChild(tTime); svg.appendChild(tSub);

    var today = 3;
    try {
      var wd = new Date().toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'long' });
      var k = days.indexOf(wd);
      if (k >= 0) { today = k; }
    } catch (e) { /* keep default */ }
    var openToday = !!times[days[today].toLowerCase()];
    select(openToday ? today : 3);
  })();

  /* ---------- the signature: the wheel of signs ---------- */
  var READ = [
    { n: 'Dominican Republic', t: 'Pernil on the table, merengue in the room, and a party that runs past midnight.' },
    { n: 'Puerto Rico', t: 'Parrandas: neighbors with guitars and cuatros knock on your door, singing.' },
    { n: 'Cuba', t: 'Lechón asado, congrí and yuca, the whole familia around one long table.' },
    { n: 'Jamaica', t: 'Sorrel poured cold, rich black cake, and a Christmas Eve full of music.' },
    { n: 'Colombia', t: 'Velitas lit in the street, then buñuelos and natilla at the novena.' },
    { n: 'Mexico', t: 'Posadas with piñatas, hot ponche, and tamales passed around.' },
    { n: 'Venezuela', t: 'Hallacas wrapped by the whole family, with gaitas on the radio.' },
    { n: 'Honduras', t: 'Tamales on the table, ponche in the cup, and fireworks at midnight.' },
    { n: 'El Salvador', t: 'Pan con pavo, tamales, and fireworks over the rooftops at midnight.' }
  ];

  var wheel = $('[data-wheel]');
  var orbit = $('[data-orbit]');
  if (wheel && orbit) {
    var items = $$('[data-sign]', orbit);
    var N = items.length;
    if (N > 0) {
      var rn = $('[data-rn]'), rt = $('[data-rt]');
      var reading = rn ? rn.parentNode : null;
      var STEP = 360 / N, ang = 0, sel = -1, R = 0, anim = null, raf = 0;
      var lastTap = -99999, onScreen = true;

      var size = function () { R = wheel.clientWidth * 0.4; };
      var render = function () {
        orbit.style.transform = 'rotate(' + ang.toFixed(3) + 'deg)';
        for (var i = 0; i < N; i++) {
          var th = i * STEP;
          items[i].style.transform = 'translate(-50%,-50%) rotate(' + th + 'deg) translateY(' +
            (-R).toFixed(2) + 'px) rotate(' + (-(th + ang)).toFixed(3) + 'deg)';
        }
      };
      var setSel = function (i, animate) {
        sel = i;
        items.forEach(function (li, j) {
          var b = li.querySelector('.sg');
          if (b) { if (j === i) { b.classList.add('on'); } else { b.classList.remove('on'); } }
        });
        var r = READ[i] || { n: '', t: '' };
        if (rn) { rn.textContent = r.n; }
        if (rt) { rt.textContent = r.t; }
        if (reading && animate && !reduce) {
          reading.classList.remove('swap');
          void reading.offsetWidth;
          reading.classList.add('swap');
        }
      };
      var ease = function (p) {
        var c1 = 1.1, c3 = c1 + 1, x = p - 1;
        return 1 + c3 * x * x * x + c1 * x * x;
      };
      var loop = function (t) {
        if (!anim) { raf = 0; return; }
        var p = (t - anim.t0) / anim.dur;
        if (p < 0) { p = 0; }
        if (p >= 1) {
          ang = anim.to % 360;
          anim = null; raf = 0;
          render();
          return;
        }
        ang = anim.from + (anim.to - anim.from) * ease(p);
        render();
        raf = requestAnimationFrame(loop);
      };
      var goTo = function (i, mode) {
        setSel(i, true);
        var target = -(i * STEP);
        var d;
        if (mode === 'step') { d = ((((target - ang) % 360) - 360) % 360); }
        else { d = ((((target - ang) % 360) + 540) % 360) - 180; }
        if (reduce) { ang = (ang + d) % 360; render(); return; }
        anim = { from: ang, to: ang + d, t0: performance.now(), dur: 750 + Math.min(450, Math.abs(d) * 2.5) };
        if (!raf) { raf = requestAnimationFrame(loop); }
      };

      size();
      setSel(0, false);
      render();
      wheel.classList.add('ready');
      window.addEventListener('resize', function () { size(); render(); });

      orbit.addEventListener('click', function (e) {
        var node = e.target;
        while (node && node !== orbit && !(node.hasAttribute && node.hasAttribute('data-sign'))) { node = node.parentNode; }
        if (!node || node === orbit) { return; }
        var i = items.indexOf(node);
        if (i < 0) { return; }
        lastTap = performance.now();
        goTo(i, 'near');
      });

      if ('IntersectionObserver' in window) {
        var vis = new IntersectionObserver(function (es) {
          es.forEach(function (en) { onScreen = en.isIntersecting; });
        }, { threshold: 0.2 });
        vis.observe(wheel);
      }
      if (!reduce) {
        setInterval(function () {
          if (document.hidden || !onScreen || anim) { return; }
          if (performance.now() - lastTap < 9000) { return; }
          goTo((sel + 1) % N, 'step');
        }, 5200);
      }
    }
  }
})();
