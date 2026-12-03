/* Noche Buena: the red front door. Shared by the entrance and the home page. */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('ready');
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* pause ambient loops when the tab is hidden */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* ---------- countdown + status (both pages) ---------- */
  function fmtOpen(d) {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(d);
    } catch (e) { return d.toDateString(); }
  }

  function initCountdown() {
    var wraps = $$('[data-cd-wrap]');
    var stats = $$('[data-status]');
    var dates = $$('[data-open-date]');
    var cells = {
      d: $$('[data-cd="d"]'), h: $$('[data-cd="h"]'), m: $$('[data-cd="m"]'), s: $$('[data-cd="s"]')
    };
    if (!wraps.length && !stats.length) { return; }

    var open = new Date(NB.openingDate);
    var close = new Date(NB.closingDate);
    var openOk = !isNaN(open.getTime());
    var closeOk = !isNaN(close.getTime());

    dates.forEach(function (el) { el.textContent = openOk ? fmtOpen(open) : ''; });

    function setAll(list, val) { list.forEach(function (el) { el.textContent = val; }); }
    function showWraps(show) { wraps.forEach(function (w) { w.hidden = !show; }); }
    function setStatus(text) {
      stats.forEach(function (el) {
        if (text) { el.textContent = text; el.hidden = false; } else { el.hidden = true; }
      });
    }

    function tick() {
      var now = Date.now();
      if (openOk && now < open.getTime()) {
        var diff = Math.max(0, Math.floor((open.getTime() - now) / 1000));
        setAll(cells.d, pad(Math.floor(diff / 86400)));
        setAll(cells.h, pad(Math.floor(diff % 86400 / 3600)));
        setAll(cells.m, pad(Math.floor(diff % 3600 / 60)));
        setAll(cells.s, pad(diff % 60));
        showWraps(true);
        /* on the home page the status line carries the opening date */
        stats.forEach(function (el) {
          if (!$('[data-cd-wrap]')) { el.textContent = 'Opening night: ' + fmtOpen(open); el.hidden = false; }
          else { el.hidden = true; }
        });
        dates.forEach(function (el) { el.hidden = false; });
      } else if (!closeOk || now < close.getTime()) {
        showWraps(false);
        dates.forEach(function (el) { el.hidden = true; });
        setStatus('Now Open');
      } else {
        showWraps(false);
        dates.forEach(function (el) { el.hidden = true; });
        setStatus('See you next Navidad');
      }
    }
    tick();
    setInterval(function () { if (!document.hidden) { tick(); } }, 1000);
  }

  /* ---------- entrance: knock, door swings open, light spills ---------- */
  function initKnock() {
    var triggers = $$('[data-knock]');
    if (!triggers.length) { return; }
    var href = 'home/';
    var busy = false;

    function enter(e) {
      if (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) { return; }
        e.preventDefault();
      }
      if (busy) { return; }
      busy = true;
      if (reduce) { window.location.href = href; return; }
      root.classList.add('knocking');
      setTimeout(function () { root.classList.add('opening'); }, 480);
      setTimeout(function () { root.classList.add('flooding'); }, 980);
      setTimeout(function () { window.location.href = href; }, 1320);
    }

    triggers.forEach(function (t) { t.addEventListener('click', enter); });

    window.addEventListener('pageshow', function (ev) {
      if (ev.persisted) {
        busy = false;
        root.classList.remove('knocking', 'opening', 'flooding');
      }
    });
  }

  /* ---------- home: menu ---------- */
  function initMenu() {
    var btn = $('[data-menu-btn]');
    var menu = $('[data-menu]');
    if (!btn || !menu) { return; }

    function setOpen(open) {
      menu.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close the hallway menu' : 'Open the hallway menu');
    }
    btn.addEventListener('click', function () { setOpen(!menu.classList.contains('open')); });
    $$('[data-menu-link]', menu).forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) { setOpen(false); btn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !menu.contains(e.target) && !btn.contains(e.target)) { setOpen(false); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) { setOpen(false); } });
  }

  /* ---------- home: scroll reveals ---------- */
  function initReveal() {
    $$('[data-stagger]').forEach(function (group) {
      $$('.reveal', group).forEach(function (el, i) { el.style.setProperty('--d', Math.min(i, 8) * 90 + 'ms'); });
    });
    var els = $$('.reveal');
    if (!els.length) { return; }
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- home: facts from config ---------- */
  function initHours() {
    var list = $('[data-hours]');
    var closed = $('[data-closed]');
    if (list && NB.hours && NB.hours.length) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        if (h.day === today) { li.className = 'today'; }
        var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var l = document.createElement('span'); l.className = 'l'; l.setAttribute('aria-hidden', 'true');
        var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(l); li.appendChild(t);
        list.appendChild(li);
      });
    }
    if (closed) { closed.textContent = NB.closedLine || ''; closed.hidden = !NB.closedLine; }
  }

  function initLocation() {
    var area = $('[data-area]');
    var addr = $('[data-address]');
    var venue = $('[data-venue]');
    if (area && NB.area) { area.textContent = NB.area; }
    if (addr) { addr.textContent = NB.address || 'Address coming soon'; }
    if (venue && NB.venue) { venue.textContent = 'Hosted at ' + NB.venue + '.'; venue.hidden = false; }

    var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : '';
    $$('[data-maps]').forEach(function (a) {
      if (!q) { a.hidden = true; return; }
      a.href = a.getAttribute('data-maps') === 'apple'
        ? 'https://maps.apple.com/?q=' + q
        : 'https://www.google.com/maps/search/?api=1&query=' + q;
      a.hidden = false;
    });
    $$('[data-ig]').forEach(function (a) {
      if (!NB.instagram) { a.hidden = true; return; }
      a.href = 'https://www.instagram.com/' + encodeURIComponent(NB.instagram) + '/';
      a.target = '_blank'; a.rel = 'noopener';
      a.hidden = false;
    });
  }

  /* ---------- home: reserve buttons and keys ---------- */
  function rattle(card) {
    if (!card || reduce) { return; }
    card.classList.remove('rattle');
    void card.offsetWidth;
    card.classList.add('rattle');
  }

  function initReserve() {
    var url = NB.reserveUrl || '';
    var email = NB.email || '';

    $$('[data-reserve]').forEach(function (a) {
      var kind = a.getAttribute('data-reserve');
      if (url) { a.setAttribute('href', url); a.removeAttribute('target'); return; }
      if (kind === 'card') {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var card = a.closest('[data-card]');
          var soon = card ? $('[data-soon]', card) : null;
          if (soon) { soon.hidden = false; }
          rattle(card);
        });
      }
    });

    $$('[data-inquire]').forEach(function (a) {
      if (email) {
        a.setAttribute('href', 'mailto:' + email + '?subject=' + encodeURIComponent('Noche Buena: large party or private event'));
        return;
      }
      a.addEventListener('click', function () {
        var card = a.closest('[data-card]');
        var soon = card ? $('[data-soon]', card) : null;
        if (soon) { soon.hidden = false; }
        rattle(card);
        var keyCard = $$('.keycard')[2];
        if (keyCard && keyCard !== card) { setTimeout(function () { rattle(keyCard); }, 450); }
      });
    });

    $$('.keycard, .post').forEach(function (card) {
      card.addEventListener('animationend', function (e) {
        if (e.target === card.querySelector('.swing') || e.target === card.querySelector('.lb-flap')) {
          if (e.animationName === 'rattle' || (card.classList.contains('post') && e.animationName === 'flap' && card.classList.contains('rattle'))) {
            card.classList.remove('rattle');
          }
        }
      });
      if (window.matchMedia && window.matchMedia('(hover:hover)').matches) {
        card.addEventListener('pointerenter', function () {
          if (!card.classList.contains('rattle')) { rattle(card); }
        });
      } else {
        card.addEventListener('click', function (e) {
          if (!e.target.closest('a')) { rattle(card); }
        });
      }
    });
  }

  [initCountdown, initKnock, initMenu, initReveal, initHours, initLocation, initReserve].forEach(function (fn) {
    try { fn(); } catch (err) { root.classList.add('show-all'); }
  });
})();
