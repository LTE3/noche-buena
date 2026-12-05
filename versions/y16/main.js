/* Noche Buena y16: Gift ribbon. Shared by the entrance and the home page. */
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
  var shortDate = '';
  var cd = {};
  $$('[data-cd]').forEach(function (el) { cd[el.getAttribute('data-cd')] = el; });

  if (!isNaN(opens)) {
    try {
      if (dateEl) {
        dateEl.textContent = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
          hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
        }).format(new Date(opens));
      }
      shortDate = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens)).replace(',', ' at');
    } catch (e) { if (dateEl) dateEl.hidden = true; }
  }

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
      if (status) {
        if (shortDate) { status.hidden = false; status.textContent = 'Opening night ' + shortDate; }
        else status.hidden = true;
      }
    } else {
      var text = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (live) live.hidden = true;
      if (msg) { msg.hidden = false; msg.textContent = text; }
      if (status) { status.hidden = false; status.textContent = text; }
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

  /* ---------- entrance: pull the ribbon loose ---------- */
  var tail = $('[data-pull]');
  var zone = $('[data-zone]');
  if (tail) {
    var dest = tail.getAttribute('href') || 'home/';
    var going = false, dragged = false, startY = 0, active = false, dy = 0, MAX = 110, TRIGGER = 58;

    var go = function () {
      if (going) return;
      going = true;
      try { sessionStorage.setItem('nbPulled', '1'); } catch (e) {}
      if (reduce) { window.location.href = dest; return; }
      tail.style.transform = '';
      root.classList.remove('dragging');
      root.classList.add('pulled');
      setTimeout(function () { root.classList.add('leaving'); }, 380);
      setTimeout(function () { window.location.href = dest; }, 640);
    };
    var setPull = function (v) {
      dy = v;
      tail.style.transform = v ? 'translateY(' + v + 'px)' : '';
      if (zone) zone.style.setProperty('--pull', (v / MAX).toFixed(3));
    };

    tail.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      e.preventDefault();
      if (dragged) { dragged = false; return; }
      go();
    });
    tail.addEventListener('pointerdown', function (e) {
      if (going || (e.pointerType === 'mouse' && e.button !== 0)) return;
      active = true; dragged = false; startY = e.clientY;
      try { tail.setPointerCapture(e.pointerId); } catch (err) {}
    });
    tail.addEventListener('pointermove', function (e) {
      if (!active || going) return;
      var d = Math.max(0, Math.min(MAX, e.clientY - startY));
      if (d > 8) { dragged = true; root.classList.add('dragging'); }
      if (dragged) setPull(d);
    });
    var release = function () {
      if (!active) return;
      active = false;
      root.classList.remove('dragging');
      if (dragged && dy >= TRIGGER) { go(); }
      else { setPull(0); }
      setTimeout(function () { dragged = false; }, 80);
    };
    tail.addEventListener('pointerup', release);
    tail.addEventListener('pointercancel', function () { active = false; root.classList.remove('dragging'); setPull(0); dragged = false; });

    window.addEventListener('pageshow', function (e) {
      if (e.persisted) {
        going = false; dragged = false; setPull(0);
        root.classList.remove('pulled', 'leaving', 'dragging');
      }
    });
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
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) setMenu(false); });
  }

  /* the ribbon thread fills as you scroll */
  var wrap = $('[data-wrap]');
  var fill = $('[data-thread]');
  if (wrap && fill && !reduce) {
    var queued = false;
    var paint = function () {
      queued = false;
      var r = wrap.getBoundingClientRect();
      var p = (window.innerHeight * 0.72 - r.top) / Math.max(1, r.height);
      p = Math.max(0.02, Math.min(1, p));
      fill.style.transform = 'scaleY(' + p.toFixed(4) + ')';
    };
    var queue = function () { if (!queued) { queued = true; window.requestAnimationFrame(paint); } };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    window.addEventListener('load', queue);
    paint();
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
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var i = document.createElement('i'); i.className = 'dots';
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(i); li.appendChild(t);
      list.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed) { if (NB.closedLine) closed.textContent = NB.closedLine; else closed.hidden = true; }

  /* location from config */
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go2 = $('[data-google]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (go2) { go2.href = 'https://www.google.com/maps/search/?api=1&query=' + q; go2.hidden = false; }
  }
  if (NB.instagram) {
    var ig = $('[data-ig]'), igw = $('[data-ig-wrap]');
    if (ig && igw) { ig.href = 'https://instagram.com/' + NB.instagram; igw.hidden = false; }
  }

  /* reserve links go to NB.reserveUrl in the same tab when set; inquire links use the email when set */
  var url = NB.reserveUrl || '';
  $$('[data-reserve]').forEach(function (a) { if (url) a.setAttribute('href', url); });
  var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
  $$('[data-inquire]').forEach(function (a) { if (mail) a.setAttribute('href', mail); });
})();
