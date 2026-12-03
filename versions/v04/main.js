/* Noche Buena v04 "Pasaporte". Runs on both pages: the cover (index.html) and the passport pages (home/). */
(function () {
  'use strict';
  var root = document.documentElement;
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------- opening night phases (shared) ---------- */
  var openT = Date.parse(NB.openingDate);
  var closeT = Date.parse(NB.closingDate);
  function phase(now) {
    if (!isNaN(openT) && now < openT) return 'before';
    if (!isNaN(closeT) && now >= closeT) return 'after';
    return 'open';
  }
  var fmt = null;
  try {
    fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  } catch (e) { fmt = null; }
  function openText() { return (fmt && !isNaN(openT)) ? fmt.format(openT) : 'Date coming soon'; }

  /* ---------- the cover (entrance page) ---------- */
  var cd = $('#cd');
  if (cd) {
    var cdLabel = $('#cd-label'), cdState = $('#cd-state'), cdDate = $('#cd-date');
    var cells = {};
    $$('[data-cd]').forEach(function (n) { cells[n.getAttribute('data-cd')] = n; });
    var timer = 0;
    var renderCd = function () {
      var now = Date.now(), ph = phase(now);
      if (ph === 'before') {
        var s = Math.max(0, Math.floor((openT - now) / 1000));
        var d = Math.floor(s / 86400); s -= d * 86400;
        var h = Math.floor(s / 3600); s -= h * 3600;
        var m = Math.floor(s / 60); s -= m * 60;
        if (cells.d) cells.d.textContent = pad(d);
        if (cells.h) cells.h.textContent = pad(h);
        if (cells.m) cells.m.textContent = pad(m);
        if (cells.s) cells.s.textContent = pad(s);
        cd.hidden = false;
        if (cdLabel) cdLabel.hidden = false;
        if (cdState) cdState.hidden = true;
        if (cdDate) { cdDate.hidden = false; cdDate.textContent = openText(); }
      } else {
        cd.hidden = true;
        if (cdLabel) cdLabel.hidden = true;
        if (cdDate) cdDate.hidden = true;
        if (cdState) { cdState.hidden = false; cdState.textContent = ph === 'open' ? 'Now Open' : 'See you next Navidad'; }
        if (timer) { clearInterval(timer); timer = 0; }
      }
    };
    var startCd = function () { renderCd(); if (!timer && phase(Date.now()) === 'before') timer = setInterval(renderCd, 1000); };
    var stopCd = function () { if (timer) { clearInterval(timer); timer = 0; } };
    startCd();
    document.addEventListener('visibilitychange', function () { if (document.hidden) stopCd(); else startCd(); });

    /* tapping the button opens the cover, then walks in */
    var enter = $('[data-enter]');
    if (enter) {
      enter.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (typeof e.button === 'number' && e.button !== 0)) return;
        if (reduce) return;
        e.preventDefault();
        if (document.body.classList.contains('opening')) return;
        document.body.classList.add('opening');
        var href = enter.href;
        setTimeout(function () { window.location.href = href; }, 900);
      });
    }
    window.addEventListener('pageshow', function () { document.body.classList.remove('opening'); });
  }

  /* ---------- the passport pages (home) ---------- */
  var bar = $('#bar');
  if (bar) {
    /* status lines */
    var ph = phase(Date.now());
    var statusText = ph === 'before' ? 'Opening night · ' + openText() : (ph === 'open' ? 'Now Open' : 'See you next Navidad');
    var statusEl = $('#status');
    if (statusEl) statusEl.textContent = statusText;
    var validEl = $('#valid');
    if (validEl) validEl.textContent = ph === 'before' ? openText() : (ph === 'open' ? 'Now Open' : 'See you next Navidad');

    /* menu */
    var burger = $('#burger'), menu = $('#menu');
    var setMenu = function (open) {
      if (!burger || !menu) return;
      menu.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    if (burger && menu) {
      burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
      $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
      });
      document.addEventListener('click', function (e) {
        if (menu.classList.contains('open') && !bar.contains(e.target)) setMenu(false);
      });
      window.addEventListener('resize', function () { if (window.innerWidth >= 860) setMenu(false); });
    }

    /* hours from config */
    var list = $('#hours-list');
    if (list && Array.isArray(NB.hours) && NB.hours.length) {
      list.textContent = '';
      NB.hours.forEach(function (h) {
        var row = document.createElement('div'); row.className = 'hrow';
        var dt = document.createElement('dt'); dt.textContent = h.day;
        var dots = document.createElement('span'); dots.className = 'lead-dots';
        var dd = document.createElement('dd'); dd.textContent = h.time;
        row.appendChild(dt); row.appendChild(dots); row.appendChild(dd);
        list.appendChild(row);
      });
    }
    var closed = $('#closed-line');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;

    /* location from config */
    $$('[data-nb]').forEach(function (n) {
      var v = NB[n.getAttribute('data-nb')];
      if (v) n.textContent = v;
    });
    var actions = $('#map-actions');
    if (actions && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var apple = $('#map-apple'), google = $('#map-google');
      if (apple) apple.href = 'https://maps.apple.com/?q=' + q;
      if (google) google.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      actions.hidden = false;
    }
    var ig = $('#ig');
    if (ig && NB.instagram) {
      ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
      ig.hidden = false;
    }

    /* reserve buttons: real link when configured, otherwise a stamp thumps onto the boarding pass */
    var live = $('#soon-live');
    var soonTimers = [];
    function restart(el) {
      el.classList.remove('in');
      void el.offsetWidth;
      el.classList.add('in');
    }
    function showSoon(host) {
      var soon = host && $('[data-soon]', host);
      if (!soon) return;
      soon.hidden = false;
      restart(soon);
      if (live) live.textContent = soon.textContent.replace(/\s+/g, ' ');
      clearTimeout(soonTimers[0]);
      soonTimers[0] = setTimeout(function () { soon.hidden = true; }, 6000);
    }
    $$('[data-soon]').forEach(function (s) {
      s.addEventListener('click', function () { s.hidden = true; });
    });
    $$('[data-reserve]').forEach(function (btn) {
      var kind = btn.getAttribute('data-reserve');
      if (kind === 'large') {
        if (NB.email) { btn.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event inquiry'); return; }
      } else if (NB.reserveUrl) {
        btn.href = NB.reserveUrl; btn.target = '_blank'; btn.rel = 'noopener'; return;
      }
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var host = $('[data-host="' + kind + '"]');
        var section = $('#reserve');
        var inReserve = section && section.contains(btn);
        if (!inReserve && section) {
          section.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
          setTimeout(function () { showSoon(host); }, reduce ? 0 : 500);
        } else {
          showSoon(host);
        }
      });
    });

    /* stamps and reveals */
    var jolt = function (el) {
      if (reduce || !el || !el.animate) return;
      el.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(2px)' }, { transform: 'translateY(0)' }], { duration: 150, easing: 'cubic-bezier(.23,1,.32,1)' });
    };
    var grid = $('#stamps');
    var items = $$('.reveal, .thump');
    var showAll = function () { items.forEach(function (n) { n.classList.add('in'); }); var m = $('#route-map'); if (m) m.classList.add('in'); };
    if (reduce || !('IntersectionObserver' in window)) {
      showAll();
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var t = en.target;
          if (t.hasAttribute('data-soon')) { io.unobserve(t); return; }
          t.classList.add('in');
          io.unobserve(t);
          if (t.classList.contains('stamp')) {
            var d = parseFloat(t.style.getPropertyValue('--delay')) || 0;
            setTimeout(function () { jolt(grid); }, d * 1000 + 260);
          }
        });
      }, { threshold: 0.25, rootMargin: '0px 0px -4% 0px' });
      items.forEach(function (n) { if (!n.hasAttribute('data-soon')) io.observe(n); });
      var map = $('#route-map');
      if (map) io.observe(map);
    }

    /* tap a stamp to ink it again */
    $$('.stamp').forEach(function (li) {
      li.addEventListener('click', function () {
        li.style.setProperty('--delay', '0s');
        restart(li);
        setTimeout(function () { jolt(grid); }, 260);
      });
    });
  }

  /* everything ran: the failsafe in the head stands down */
  root.classList.add('ready');
})();
