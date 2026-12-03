/* Noche Buena x043: golden torch. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* scroll reveals (once) */
  var rv = qa('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }
  window.__nb = true;

  /* countdown */
  var cd = q('[data-countdown]');
  if (cd) {
    var opening = new Date(NB.openingDate), closing = new Date(NB.closingDate);
    var elState = q('[data-cd-state]', cd), elDate = q('[data-cd-date]', cd), elDigits = q('[data-cd-digits]', cd);
    var parts = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { parts[k] = q('[data-cd="' + k + '"]', cd); });
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    var fmt = function (d) {
      try {
        return d.toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }) +
          ' at ' + d.toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' });
      } catch (e) { return ''; }
    };
    var tick = function () {
      var now = Date.now(), t = opening.getTime() - now;
      if (isNaN(opening.getTime())) { if (elDigits) elDigits.hidden = true; return; }
      if (t > 0) {
        if (elDigits) elDigits.hidden = false;
        var s = Math.floor(t / 1000);
        if (parts.d) parts.d.textContent = pad(Math.floor(s / 86400));
        if (parts.h) parts.h.textContent = pad(Math.floor(s % 86400 / 3600));
        if (parts.m) parts.m.textContent = pad(Math.floor(s % 3600 / 60));
        if (parts.s) parts.s.textContent = pad(s % 60);
        if (elState) elState.textContent = 'Opening Night';
        if (elDate) elDate.textContent = fmt(opening);
      } else if (now < closing.getTime()) {
        if (elDigits) elDigits.hidden = true;
        if (elState) elState.textContent = 'Now Open';
        if (elDate) elDate.textContent = 'Feliz Navidad, la casa is open';
      } else {
        if (elDigits) elDigits.hidden = true;
        if (elState) elState.textContent = 'See you next Navidad';
        if (elDate) elDate.textContent = '';
      }
    };
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* reserve buttons */
  qa('[data-reserve]').forEach(function (a) {
    var k = a.getAttribute('data-reserve');
    if (k === 'large') { if (NB.email) a.setAttribute('href', 'mailto:' + NB.email); return; }
    if (k === 'nav') return;
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
    if (k === 'hero') return;
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var s = a.parentNode ? q('[data-soon]', a.parentNode) : null;
      if (s) s.hidden = false;
    });
  });

  /* hours */
  var hl = q('[data-hours]');
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span');
      a.textContent = h.day; b.className = 't'; b.textContent = h.time;
      li.appendChild(a); li.appendChild(b); hl.appendChild(li);
    });
  }
  var cl = q('[data-closed]');
  if (cl && NB.closedLine) cl.textContent = NB.closedLine;

  /* location */
  qa('[data-venue]').forEach(function (el) { if (NB.venue) el.textContent = NB.venue; });
  qa('[data-address]').forEach(function (el) { if (NB.address) el.textContent = NB.address; });
  qa('[data-area]').forEach(function (el) { if (NB.area) el.textContent = NB.area; });
  var mq = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : '';
  qa('[data-maps]').forEach(function (el) {
    el.hidden = !mq;
    if (mq) el.setAttribute('href', el.hasAttribute('data-apple') ? 'https://maps.apple.com/?q=' + mq : 'https://www.google.com/maps/search/?api=1&query=' + mq);
  });
  qa('[data-ig]').forEach(function (el) {
    if (NB.instagram) { el.hidden = false; el.setAttribute('href', 'https://instagram.com/' + NB.instagram); } else el.hidden = true;
  });

  /* menu */
  var mb = q('.menu-btn'), pn = q('#panel');
  if (mb && pn) {
    var setMenu = function (o) { mb.setAttribute('aria-expanded', o ? 'true' : 'false'); pn.hidden = !o; root.classList.toggle('menu-open', o); };
    mb.addEventListener('click', function () { setMenu(pn.hidden); });
    qa('a', pn).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* splash torch: tap to flare */
  var sT = q('#sTorch');
  if (sT) {
    sT.addEventListener('click', function () {
      sT.classList.remove('flare'); void sT.offsetWidth; sT.classList.add('flare');
    });
  }

  /* SIGNATURE: carry the torch. The light follows it; the flags glow when it is near. */
  var torch = q('#torch'), light = q('#light');
  if (torch && light) {
    var flags = qa('.flag'), X = 0, Y = 0, busy = false, tour = !RM, dragging = false, ox = 0, oy = 0;
    var rest = function () { return { x: window.innerWidth - 36, y: window.innerHeight - 100 }; };
    var flagsLit = function () {
      busy = false;
      flags.forEach(function (f) {
        var r = f.getBoundingClientRect();
        var dx = r.left + r.width / 2 - X, dy = r.top + r.height / 2 - Y;
        var l = 1 - (Math.sqrt(dx * dx + dy * dy) - 50) / 240;
        f.style.setProperty('--lit', clamp(l, 0, 1).toFixed(2));
      });
    };
    var place = function () {
      var tw = torch.offsetWidth, th = torch.offsetHeight, lw = light.offsetWidth;
      torch.style.transform = 'translate3d(' + (X - tw / 2) + 'px,' + (Y - th * 0.31) + 'px,0)';
      light.style.transform = 'translate3d(' + (X - lw / 2) + 'px,' + (Y - lw / 2) + 'px,0)';
      if (!busy) { busy = true; requestAnimationFrame(flagsLit); }
    };
    var hint = q('#hint');
    var carried = function () {
      tour = false; root.classList.add('carried');
      if (hint) hint.hidden = true;
    };

    var r0 = rest(); X = r0.x; Y = r0.y; place();

    if (tour) {
      var fl = q('.flags'), startT = 0, T = 3400;
      var fr = fl ? fl.getBoundingClientRect() : null;
      var sx = fr ? fr.left + 24 : 60, ex = fr ? fr.right - 24 : window.innerWidth - 60;
      var sy = fr ? fr.top + fr.height / 2 : 220;
      X = sx; Y = sy; place();
      var step = function (ts) {
        if (!tour) return;
        if (!startT) startT = ts;
        var p = clamp((ts - startT) / T, 0, 1), rs = rest(), x, y;
        if (p < 0.66) {
          var a = p / 0.66, e1 = a * a * (3 - 2 * a);
          x = sx + (ex - sx) * e1; y = sy + Math.sin(a * Math.PI * 2) * 10;
        } else {
          var b = (p - 0.66) / 0.34, e2 = 1 - Math.pow(1 - b, 3);
          x = ex + (rs.x - ex) * e2; y = sy + (rs.y - sy) * e2;
        }
        X = x; Y = y; place();
        if (p < 1) requestAnimationFrame(step);
      };
      setTimeout(function () { if (tour) requestAnimationFrame(step); }, 700);
    }

    torch.addEventListener('pointerdown', function (e) {
      dragging = true; carried();
      try { torch.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      ox = X - e.clientX; oy = Y - e.clientY;
      torch.classList.add('held');
    });
    torch.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      X = clamp(e.clientX + ox, 16, window.innerWidth - 16);
      Y = clamp(e.clientY + oy, 30, window.innerHeight - 20);
      place();
    });
    var drop = function () { dragging = false; torch.classList.remove('held'); };
    torch.addEventListener('pointerup', drop);
    torch.addEventListener('pointercancel', drop);
    torch.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, -30], ArrowDown: [0, 30] }[e.key];
      if (!d) return;
      e.preventDefault(); carried();
      X = clamp(X + d[0], 16, window.innerWidth - 16); Y = clamp(Y + d[1], 30, window.innerHeight - 20); place();
    });
    window.addEventListener('scroll', function () { if (!busy) { busy = true; requestAnimationFrame(flagsLit); } }, { passive: true });
    window.addEventListener('resize', function () {
      X = clamp(X, 16, window.innerWidth - 16); Y = clamp(Y, 30, window.innerHeight - 20); place();
    });
  }
})();
