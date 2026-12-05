/* Noche Buena y14: Nine ornaments. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- countdown / status ---------- */
  var opens = Date.parse(NB.openingDate || '');
  var closes = Date.parse(NB.closingDate || '');
  var live = $('[data-cd-live]');
  var msg = $('[data-cd-msg]');
  var status = $('[data-status]');
  var statusDefault = status ? status.textContent : '';
  var dateEl = $('[data-open-date]');
  var cd = {};
  $$('[data-cd]').forEach(function (el) { cd[el.getAttribute('data-cd')] = el; });

  if (dateEl && !isNaN(opens)) {
    try {
      dateEl.textContent = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens));
    } catch (e) { dateEl.hidden = true; }
  }

  function tick() {
    var now = Date.now();
    var state = 'before';
    if (!isNaN(opens) && now >= opens) state = 'open';
    if (!isNaN(closes) && now >= closes) state = 'closed';
    if (state === 'before') {
      var t = isNaN(opens) ? 0 : Math.max(0, Math.floor((opens - now) / 1000));
      var parts = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
      Object.keys(cd).forEach(function (k) { if (cd[k]) cd[k].textContent = pad(parts[k]); });
      if (live) live.hidden = false;
      if (msg) msg.hidden = true;
      if (status) status.textContent = statusDefault;
    } else {
      var text = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (live) live.hidden = true;
      if (msg) { msg.hidden = false; msg.textContent = text; }
      if (status) status.textContent = text;
    }
  }
  if (live || status) {
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- pause ambient loops when the tab is hidden ---------- */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* ---------- home page only from here ---------- */
  if (!$('#hero')) return;

  /* ---------- the nine ornaments: damped pendulums ---------- */
  var tree = $('[data-tree]');
  var cap = $('[data-cap]');
  var capDefault = cap ? cap.textContent : '';
  var orns = $$('[data-orn]').map(function (el, i) {
    return { el: el, sw: $('[data-sw]', el), glint: $('[data-glint]', el), ang: 0, vel: 0, i: i, ping: 0 };
  });
  var running = false, last = 0;

  function frame(ts) {
    var dt = Math.min(0.032, (ts - last) / 1000 || 0.016);
    last = ts;
    var busy = false;
    orns.forEach(function (o) {
      if (Math.abs(o.ang) < 0.04 && Math.abs(o.vel) < 0.15) {
        if (o.ang !== 0) { o.ang = 0; o.vel = 0; o.sw.style.transform = ''; }
        return;
      }
      busy = true;
      /* spring toward zero with light damping: roughly a 1.6s period, settles in ~4s */
      var k = 62, c = 1.5;
      o.vel += (-k * o.ang - c * o.vel) * dt;
      o.ang += o.vel * dt;
      o.sw.style.transform = 'rotate(' + o.ang.toFixed(2) + 'deg)';
    });
    if (busy && !document.hidden) { requestAnimationFrame(frame); }
    else { running = false; if (busy) { orns.forEach(function (o) { o.ang = 0; o.vel = 0; o.sw.style.transform = ''; }); } }
  }
  function kick() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }
  function glint(o) {
    if (!o.glint || !o.glint.animate) return;
    o.glint.animate(
      [{ transform: 'translateX(-60%) rotate(18deg)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'translateX(420%) rotate(18deg)', opacity: 0 }],
      { duration: 900, easing: 'cubic-bezier(.23,1,.32,1)' }
    );
  }
  function sparkle(o) {
    o.el.classList.remove('ping');
    void o.el.offsetWidth;
    o.el.classList.add('ping');
  }
  function say(text) {
    if (!cap) return;
    cap.textContent = text;
    cap.classList.remove('swap');
    void cap.offsetWidth;
    cap.classList.add('swap');
  }
  function swing(o, power, dir) {
    if (reduce) return;
    o.vel += dir * power;
    kick();
  }
  function touch(o, dir) {
    swing(o, 95, dir);
    /* neighbours stir a little, like a branch passing it on */
    orns.forEach(function (n) {
      if (n === o) return;
      var dx = (parseFloat(n.el.style.getPropertyValue('--x')) - parseFloat(o.el.style.getPropertyValue('--x')));
      var dy = (parseFloat(n.el.style.getPropertyValue('--y')) - parseFloat(o.el.style.getPropertyValue('--y')));
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d < 32) swing(n, 26 * (1 - d / 32), dx >= 0 ? 1 : -1);
    });
    if (!reduce) { glint(o); sparkle(o); }
    say(o.el.getAttribute('data-name') || '');
  }
  orns.forEach(function (o) {
    o.el.addEventListener('click', function (e) {
      var r = o.el.getBoundingClientRect();
      var dir = e.clientX && e.clientX < r.left + r.width / 2 ? 1 : -1;
      if (!e.clientX) dir = (o.i % 2) ? 1 : -1;
      touch(o, dir);
    });
    /* mouse brushes past: a gentle nudge, once per entry */
    o.el.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse') return;
      swing(o, 45, o.i % 2 ? 1 : -1);
      glint(o);
      say(o.el.getAttribute('data-name') || '');
    });
  });
  if (tree && cap) {
    tree.addEventListener('pointerleave', function () { cap.textContent = capDefault; cap.classList.remove('swap'); });
  }
  /* a first, quiet swing once the tree has dropped in, to show they move */
  if (!reduce && orns.length) {
    setTimeout(function () {
      if (document.hidden) return;
      swing(orns[3], 55, 1);
      swing(orns[0], 30, -1);
      swing(orns[8], 30, 1);
      glint(orns[3]);
    }, 1500);
  }

  /* ---------- menu ---------- */
  var burger = $('.burger');
  var panel = $('#menu');
  function setMenu(open) {
    if (!burger || !panel) return;
    panel.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setMenu(false); });
  }

  /* ---------- scroll reveals (once) ---------- */
  var targets = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('in'); });
  }

  /* ---------- hours from config ---------- */
  var list = $('[data-hours]');
  if (list && NB.hours && NB.hours.length) {
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'h-day'; d.textContent = h.day;
      var i = document.createElement('i'); i.className = 'h-lead';
      var t = document.createElement('span'); t.className = 'h-time'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(i); li.appendChild(t);
      list.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed) { if (NB.closedLine) closed.textContent = NB.closedLine; else closed.hidden = true; }

  /* ---------- package perks from config ---------- */
  var pkg = $('[data-package]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = '';
    NB.packageIncludes.forEach(function (p) {
      var li = document.createElement('li');
      li.textContent = p;
      pkg.appendChild(li);
    });
  }

  /* ---------- location from config ---------- */
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go = $('[data-google]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + q; go.hidden = false; }
  }
  if (NB.instagram) {
    var ig = $('[data-ig]'), igw = $('[data-ig-wrap]');
    if (ig && igw) { ig.href = 'https://instagram.com/' + NB.instagram; igw.hidden = false; }
  }

  /* ---------- reserve + inquire ---------- */
  var url = NB.reserveUrl || '';
  var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
  function msgFor(a) {
    var scope = a.closest('.opt') || a.parentNode;
    return scope ? $('[data-msg]', scope) : null;
  }
  $$('[data-reserve]').forEach(function (a) {
    if (url) { a.setAttribute('href', url); return; }
    a.addEventListener('click', function (e) {
      var m = msgFor(a);
      if (!m) return; /* hero button: falls through to #reserve */
      e.preventDefault();
      m.hidden = false;
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (mail) { a.setAttribute('href', mail); return; }
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var m = msgFor(a);
      if (m) m.hidden = false;
    });
  });
})();
