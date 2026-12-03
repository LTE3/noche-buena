/* Noche Buena x130: foil balloons. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbReady = true;
  var doc = document;
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var EASE = 'cubic-bezier(.23,1,.32,1)';

  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function setText(sel, val) { $$(sel).forEach(function (el) { el.textContent = val; }); }

  /* ---------- reserve / inquire / maps ---------- */
  function showSoon(a) {
    var box = a.closest('[data-box]');
    var note = box ? $('[data-soon]', box) : null;
    if (note) { note.hidden = false; }
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else if (a.hasAttribute('data-soon-btn')) {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email);
    } else {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });
  $$('[data-maps]').forEach(function (a) {
    if (!NB.mapsQuery) { a.hidden = true; return; }
    var q = encodeURIComponent(NB.mapsQuery);
    a.setAttribute('href', a.getAttribute('data-maps') === 'apple'
      ? 'https://maps.apple.com/?q=' + q
      : 'https://www.google.com/maps/search/?api=1&query=' + q);
  });
  var mapRow = $('[data-maps-row]');
  if (mapRow && !NB.mapsQuery) { mapRow.hidden = true; }
  $$('[data-ig]').forEach(function (a) {
    if (!NB.instagram) { a.hidden = true; return; }
    a.setAttribute('href', 'https://instagram.com/' + NB.instagram);
  });

  /* ---------- facts ---------- */
  setText('[data-venue]', NB.venue || '');
  setText('[data-address]', NB.address || '');
  setText('[data-area]', NB.area || 'New York City');
  setText('[data-closed]', NB.closedLine || '');

  /* ---------- hours ---------- */
  var nyDay = '';
  try { nyDay = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { nyDay = ''; }
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var row = doc.createElement('div');
      row.className = 'hrow' + (h.day === nyDay ? ' today' : '');
      var dot = doc.createElement('span');
      dot.className = 'dot';
      dot.setAttribute('aria-hidden', 'true');
      dot.textContent = String(h.day).slice(0, 3).toUpperCase();
      var full = doc.createElement('span');
      full.className = 'sr';
      full.textContent = h.day;
      var tm = doc.createElement('span');
      tm.className = 'tm';
      tm.textContent = h.time;
      if (h.day === nyDay) {
        var t = doc.createElement('em');
        t.className = 'tonight';
        t.textContent = 'Today';
        tm.insertBefore(t, tm.firstChild);
      }
      row.appendChild(dot);
      row.appendChild(full);
      row.appendChild(tm);
      hoursEl.appendChild(row);
    });
  }

  /* ---------- countdown ---------- */
  var openAt = new Date(NB.openingDate || ''), closeAt = new Date(NB.closingDate || '');
  var cd = $('[data-cd]');
  var cdLabel = $('[data-cd-label]');
  var cdDate = $('[data-cd-date]');
  var cdD = $('[data-cd-d]'), cdH = $('[data-cd-h]'), cdM = $('[data-cd-m]'), cdS = $('[data-cd-s]');
  var statusEl = $('[data-status]');
  var openFmt = '';
  try {
    openFmt = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
    }).format(openAt) + ' ET';
  } catch (e) { openFmt = ''; }
  var lastS = '';
  function tickCountdown() {
    var now = new Date();
    var valid = !isNaN(openAt.getTime());
    var state = 'before';
    if (valid && now >= openAt) { state = (!isNaN(closeAt.getTime()) && now >= closeAt) ? 'after' : 'open'; }
    if (state === 'before') {
      var s = Math.max(0, Math.floor((valid ? openAt - now : 0) / 1000));
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      if (cdD) cdD.textContent = pad(d);
      if (cdH) cdH.textContent = pad(h);
      if (cdM) cdM.textContent = pad(m);
      if (cdS && lastS !== pad(s)) {
        cdS.textContent = pad(s);
        lastS = pad(s);
        if (!reduce && cdS.animate) {
          cdS.animate([{ opacity: .4, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: EASE });
        }
      }
      if (cdLabel) cdLabel.textContent = 'Opening Night';
      if (cdDate) cdDate.textContent = openFmt;
      if (statusEl) statusEl.textContent = openFmt ? 'Opens ' + openFmt : 'Opening night coming soon';
    } else {
      if (cd) cd.hidden = true;
      if (cdLabel) cdLabel.hidden = true;
      if (cdDate) cdDate.hidden = true;
      var msg = $('[data-cd-msg]');
      var text = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (msg) { msg.hidden = false; msg.textContent = text; }
      if (statusEl) statusEl.textContent = text;
    }
  }
  if (cd || statusEl) {
    tickCountdown();
    setInterval(function () { if (!doc.hidden) tickCountdown(); }, 1000);
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) tickCountdown(); });
  }

  /* ---------- nav ---------- */
  var burger = $('[data-nav-toggle]');
  var panel = $('[data-nav-panel]');
  if (burger && panel) {
    var setMenu = function (open) {
      panel.hidden = !open;
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    burger.addEventListener('click', function () { setMenu(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- scroll reveal ---------- */
  var rvs = $$('.rv');
  if (rvs.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
      rvs.forEach(function (el) { io.observe(el); });
    } else {
      rvs.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ---------- BALLOON PHYSICS (signature) ---------- */
  var K = 70, C = 6.5, KR = 90, CR = 7;
  var bals = $$('[data-bal]').map(function (el) {
    return {
      el: el, body: $('.bal-body', el), knot: $('.knot', el), row: el.closest('[data-row]'),
      x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, drag: false, awake: false, lastHover: 0
    };
  }).filter(function (b) { return !!b.body; });

  var running = false, lastT = 0;
  var onFrame = null;

  function apply(b) {
    b.body.style.transform = 'translate3d(' + b.x.toFixed(2) + 'px,' + b.y.toFixed(2) + 'px,0) rotate(' + b.r.toFixed(2) + 'deg)';
  }
  function step(now) {
    var dt = Math.min(0.033, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;
    var any = false;
    bals.forEach(function (b) {
      if (b.drag) { any = true; apply(b); return; }
      if (!b.awake) return;
      b.vx += (-K * b.x - C * b.vx) * dt;
      b.vy += (-K * b.y - C * b.vy) * dt;
      b.vr += (-KR * b.r - CR * b.vr) * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
      if (Math.abs(b.x) < 0.05 && Math.abs(b.y) < 0.05 && Math.abs(b.r) < 0.05 &&
          Math.abs(b.vx) < 0.6 && Math.abs(b.vy) < 0.6 && Math.abs(b.vr) < 1) {
        b.x = b.y = b.r = b.vx = b.vy = b.vr = 0;
        b.awake = false;
        b.body.style.transform = '';
      } else {
        any = true;
        apply(b);
      }
    });
    if (onFrame) onFrame();
    if (any) { requestAnimationFrame(step); } else { running = false; }
  }
  function wake() {
    if (running) return;
    running = true;
    lastT = performance.now();
    requestAnimationFrame(step);
  }
  function kick(b, power) {
    if (reduce || b.drag) return;
    b.vy -= 380 * power;
    b.vx += (Math.random() - 0.5) * 140 * power;
    b.vr += (Math.random() < 0.5 ? -1 : 1) * (240 + Math.random() * 160) * power;
    b.awake = true;
    wake();
  }
  function ripple(b) {
    if (!b.row) return;
    var mates = bals.filter(function (o) { return o.row === b.row; });
    var at = mates.indexOf(b);
    mates.forEach(function (o, j) {
      var d = Math.abs(j - at);
      if (d === 0) return;
      setTimeout(function () { kick(o, 0.6 / d); }, 75 * d);
    });
  }
  function sparkle(cx, cy) {
    if (reduce) return;
    var n = 8;
    for (var i = 0; i < n; i++) {
      var s = doc.createElement('i');
      s.className = 'spark';
      doc.body.appendChild(s);
      var a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
      var dist = 34 + Math.random() * 34;
      var x1 = cx - 7 + Math.cos(a) * dist, y1 = cy - 7 + Math.sin(a) * dist - 14;
      var an = s.animate([
        { transform: 'translate(' + (cx - 7) + 'px,' + (cy - 7) + 'px) scale(.5) rotate(0deg)', opacity: 1 },
        { transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(1.1) rotate(120deg)', opacity: 1, offset: 0.5 },
        { transform: 'translate(' + x1 + 'px,' + (y1 + 14) + 'px) scale(0) rotate(200deg)', opacity: 0 }
      ], { duration: 650 + Math.random() * 250, easing: EASE });
      an.onfinish = (function (el) { return function () { if (el.parentNode) el.parentNode.removeChild(el); }; })(s);
    }
  }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  bals.forEach(function (b) {
    var sx = 0, sy = 0, moved = false, pid = null, px = 0, py = 0, pt = 0;
    b.body.addEventListener('pointerdown', function (e) {
      if (reduce) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      b.drag = true; b.awake = true; moved = false;
      sx = e.clientX; sy = e.clientY; px = 0; py = 0; pt = performance.now(); pid = e.pointerId;
      b.vx = 0; b.vy = 0; b.vr = 0;
      b.body.classList.add('drag');
      try { b.body.setPointerCapture(pid); } catch (err) { /* ignore */ }
      wake();
    });
    b.body.addEventListener('pointermove', function (e) {
      if (!b.drag || e.pointerId !== pid) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      var nx = clamp(dx * 0.9, -90, 90), ny = clamp(dy * 0.9, -70, 70);
      var now = performance.now();
      var dt = Math.max(1, now - pt) / 1000;
      b.vx = clamp((nx - px) / dt, -900, 900);
      b.vy = clamp((ny - py) / dt, -900, 900);
      px = nx; py = ny; pt = now;
      b.x = nx; b.y = ny; b.r = nx * 0.14;
    });
    function release(e) {
      if (!b.drag || (e && e.pointerId !== pid)) return;
      b.drag = false;
      b.body.classList.remove('drag');
      try { b.body.releasePointerCapture(pid); } catch (err) { /* ignore */ }
      if (!moved && e && e.type === 'pointerup') {
        b.x = 0; b.y = 0; b.r = 0;
        kick(b, 1);
        ripple(b);
        sparkle(e.clientX, e.clientY);
      } else {
        b.vr = b.vx * 0.3;
      }
      b.awake = true;
      wake();
    }
    b.body.addEventListener('pointerup', release);
    b.body.addEventListener('pointercancel', release);
    b.body.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse' || b.drag) return;
      var now = Date.now();
      if (now - b.lastHover < 600) return;
      b.lastHover = now;
      kick(b, 0.45);
    });
  });

  /* gentle gust every few seconds so the room never feels still */
  if (bals.length && !reduce) {
    setInterval(function () {
      if (doc.hidden) return;
      var pick = bals[Math.floor(Math.random() * bals.length)];
      var r = pick.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var mates = bals.filter(function (o) { return o.row === pick.row; });
      mates.forEach(function (o, j) { setTimeout(function () { kick(o, 0.4); }, j * 90); });
    }, 6500);
  }

  /* ---------- strings that tie every balloon to the entrance button ---------- */
  var strings = $('[data-strings]');
  var weight = $('[data-weight]');
  var stage = $('[data-stage]');
  if (strings && weight && stage && bals.length) {
    var NS = 'http://www.w3.org/2000/svg';
    var paths = bals.map(function (b) {
      var p = doc.createElementNS(NS, 'path');
      p.setAttribute('stroke', b.el.classList.contains('gold') ? '#f3c453' : '#ff8c94');
      strings.appendChild(p);
      return p;
    });
    var drawStrings = function () {
      var sr = stage.getBoundingClientRect();
      var wr = weight.getBoundingClientRect();
      var tx = wr.left + wr.width / 2 - sr.left;
      var ty = wr.top - sr.top + 4;
      bals.forEach(function (b, i) {
        if (!b.knot) return;
        var r = b.knot.getBoundingClientRect();
        var kx = r.left - sr.left, ky = r.top - sr.top;
        var ex = tx + ((i % 5) - 2) * 8, h = Math.max(20, ty - ky);
        paths[i].setAttribute('d', 'M' + kx.toFixed(1) + ' ' + ky.toFixed(1) +
          ' C' + kx.toFixed(1) + ' ' + (ky + h * 0.55).toFixed(1) + ' ' + ex.toFixed(1) + ' ' + (ty - h * 0.35).toFixed(1) +
          ' ' + ex.toFixed(1) + ' ' + ty.toFixed(1));
      });
    };
    onFrame = drawStrings;
    drawStrings();
    window.addEventListener('resize', drawStrings);
    window.addEventListener('load', drawStrings);
    if (doc.fonts && doc.fonts.ready) { doc.fonts.ready.then(drawStrings); }
    if (!reduce) {
      var loop = function () { drawStrings(); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  }
})();
