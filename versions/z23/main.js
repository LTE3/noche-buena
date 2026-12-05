/* Noche Buena z23: hacienda courtyard. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- countdown / status ---------- */
  var opens = Date.parse(NB.openingDate || '');
  var closes = Date.parse(NB.closingDate || '');
  var live = $('[data-cd-live]');
  var msg = $('[data-cd-msg]');
  var status = $('[data-status]');
  var dateEl = $('[data-open-date]');
  var cd = {};
  $$('[data-cd]').forEach(function (el) { cd[el.getAttribute('data-cd')] = el; });

  var longDate = '', shortDate = '';
  if (!isNaN(opens)) {
    try {
      longDate = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens));
      shortDate = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens));
    } catch (e) { longDate = ''; shortDate = ''; }
  }
  if (dateEl) { if (longDate) dateEl.textContent = longDate; else dateEl.hidden = true; }

  function tick() {
    var now = Date.now();
    var state = 'before';
    if (!isNaN(opens) && now >= opens) state = 'open';
    if (!isNaN(closes) && now >= closes) state = 'closed';
    if (state === 'before') {
      var t = Math.max(0, Math.floor((opens - now) / 1000));
      var parts = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
      Object.keys(cd).forEach(function (k) { if (cd[k] && parts[k] !== undefined) cd[k].textContent = pad(parts[k]); });
      if (live) live.hidden = false;
      if (msg) msg.hidden = true;
      if (status) status.textContent = shortDate ? 'Opening night: ' + shortDate : 'Opening night coming soon';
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

  /* ---------- signature: the star pinatas answer the visitor ----------
     They sway by themselves (CSS). Tap or hover one and it swings on a damped
     spring, nudges its neighbours, and bursts a little confetti. Only transform
     and opacity change. */
  var pins = $$('[data-pin]').map(function (el) { return { el: el, a: 0, v: 0 }; });
  if (pins.length && !reduce) {
    var raf = 0, last = 0;
    var step = function (now) {
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      var active = false;
      pins.forEach(function (p) {
        if (p.a === 0 && p.v === 0) return;
        p.v += (-15.4 * p.a - 2.2 * p.v) * dt;
        p.a += p.v * dt;
        if (Math.abs(p.a) < 0.04 && Math.abs(p.v) < 0.4) {
          p.a = 0; p.v = 0; p.el.style.transform = '';
        } else {
          p.el.style.transform = 'rotate(' + p.a.toFixed(2) + 'deg)';
          active = true;
        }
      });
      raf = active ? requestAnimationFrame(step) : 0;
    };
    var push = function (i, v) {
      if (!pins[i]) return;
      pins[i].v += v;
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
    };
    var spawn = function (arch, cx, cy, k) {
      var s = document.createElement('i');
      s.className = 'conf c' + (k % 4);
      s.setAttribute('aria-hidden', 'true');
      s.style.left = cx + 'px';
      s.style.top = cy + 'px';
      arch.appendChild(s);
      var ang = -Math.PI * (0.08 + Math.random() * 0.84);
      var dist = 40 + Math.random() * 70;
      var dx = Math.cos(ang) * dist;
      var dy = Math.sin(ang) * dist;
      var rot = (Math.random() - 0.5) * 540;
      var a = s.animate([
        { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + rot + 'deg)', opacity: 1, offset: 0.4 },
        { transform: 'translate(' + (dx * 1.25) + 'px,' + (dy + 150) + 'px) rotate(' + (rot * 2) + 'deg)', opacity: 0 }
      ], { duration: 1200, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' });
      a.onfinish = function () { if (s.parentNode) s.parentNode.removeChild(s); };
    };
    var burst = function (btn) {
      var arch = btn.closest('.arch');
      if (!arch || !btn.animate || arch.querySelectorAll('.conf').length > 40) return;
      var ar = arch.getBoundingClientRect();
      var br = btn.getBoundingClientRect();
      var cx = br.left - ar.left + br.width / 2;
      var cy = br.bottom - ar.top - br.height * 0.3;
      for (var k = 0; k < 12; k++) spawn(arch, cx, cy, k);
    };
    pins.forEach(function (p, i) {
      p.el.addEventListener('click', function () {
        var dir = Math.random() < 0.5 ? -1 : 1;
        push(i, dir * 95);
        push(i - 1, -dir * 28);
        push(i + 1, -dir * 28);
        burst(p.el);
      });
      p.el.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'mouse' && Math.abs(p.v) < 6) push(i, (Math.random() < 0.5 ? -1 : 1) * 38);
      });
    });
    /* one gentle nudge so visitors learn they can touch them */
    setTimeout(function () { push(1, 62); }, 1300);
  }

  /* ---------- home page only from here ---------- */
  if (!$('#hero')) return;

  /* menu */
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

  /* scroll reveals (once) */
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

  /* hours from config */
  var list = $('[data-hours]');
  if (list && NB.hours && NB.hours.length) {
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'hd'; d.textContent = h.day;
      var i = document.createElement('i'); i.className = 'lead';
      var t = document.createElement('span'); t.className = 'ht'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(i); li.appendChild(t);
      list.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed) { if (NB.closedLine) closed.textContent = NB.closedLine; else closed.hidden = true; }

  /* package perks from config */
  var pkg = $('[data-package]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = '';
    NB.packageIncludes.forEach(function (p) {
      var li = document.createElement('li');
      li.textContent = p;
      pkg.appendChild(li);
    });
  }

  /* location from config */
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar2 = $('[data-area]'); if (ar2 && NB.area) ar2.textContent = NB.area;
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go = $('[data-google]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + q; go.hidden = false; }
  }
  if (NB.instagram) {
    var ig = $('[data-ig]'), igw = $('[data-ig-wrap]');
    if (ig && igw) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); igw.hidden = false; }
  }

  /* reserve links: same tab when NB.reserveUrl is set, else a quiet inline note */
  var url = NB.reserveUrl || '';
  var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
  $$('[data-reserve]').forEach(function (a) {
    if (url) { a.setAttribute('href', url); return; }
    var box = a.closest('[data-box]');
    if (!box) return;
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var m = $('[data-msg]', box);
      if (m) m.hidden = false;
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (mail) { a.setAttribute('href', mail); return; }
    var box = a.closest('[data-box]');
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var m = $('[data-msg]', box || document);
      if (m) m.hidden = false;
    });
  });
})();
