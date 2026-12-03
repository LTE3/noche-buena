/* Noche Buena special edition: shared by the entrance and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
  function safe(fn) { try { fn(); } catch (e) { /* keep other modules alive */ } }

  var TZ = 'America/New_York';
  function fmt(d, opts) {
    opts.timeZone = TZ;
    try { return new Intl.DateTimeFormat('en-US', opts).format(d); } catch (e) { return ''; }
  }

  /* ---------- dates, countdown, status ---------- */
  safe(function () {
    var openAt = new Date(NB.openingDate).getTime();
    var closeAt = new Date(NB.closingDate).getTime();
    var valid = !isNaN(openAt);
    var count = $('.count');
    var label = $('[data-cd-label]');
    var dEl = $('[data-cd-d]'), hEl = $('[data-cd-h]'), mEl = $('[data-cd-m]'), sEl = $('[data-cd-s]');
    var dateEl = $('[data-open-date]');
    var statusEl = $('[data-status]');
    var editionEl = $('[data-edition-date]');

    if (editionEl) {
      var today = fmt(new Date(), { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
      if (today) editionEl.textContent = today;
    }
    var openText = valid ? fmt(new Date(openAt), { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';

    function phase() {
      var now = Date.now();
      if (!valid || now < openAt) return 'before';
      if (!isNaN(closeAt) && now >= closeAt) return 'after';
      return 'live';
    }

    function tick() {
      if (document.hidden) return;
      var p = phase();
      if (count) {
        count.classList.toggle('is-live', p === 'live');
        count.classList.toggle('is-over', p === 'after');
      }
      if (p === 'before') {
        if (label) label.textContent = 'Opening Night';
        if (valid) {
          var diff = Math.max(0, Math.floor((openAt - Date.now()) / 1000));
          var d = Math.floor(diff / 86400), h = Math.floor(diff % 86400 / 3600), m = Math.floor(diff % 3600 / 60), s = diff % 60;
          if (dEl) dEl.textContent = pad(d);
          if (hEl) hEl.textContent = pad(h);
          if (mEl) mEl.textContent = pad(m);
          if (sEl) sEl.textContent = pad(s);
        }
        if (dateEl) dateEl.textContent = openText ? openText + ' (New York time)' : 'Opening date coming soon';
        if (statusEl) statusEl.textContent = openText ? 'Opening night: ' + openText : 'Opening night coming soon';
      } else if (p === 'live') {
        if (label) label.textContent = 'Now Open';
        if (dateEl) dateEl.textContent = 'Thursday to Sunday. Come in from the cold.';
        if (statusEl) statusEl.textContent = 'Now open: la casa is open';
      } else {
        if (label) label.textContent = 'See you next Navidad';
        if (dateEl) dateEl.textContent = 'Gracias, familia.';
        if (statusEl) statusEl.textContent = 'See you next Navidad';
      }
    }
    tick();
    if (count || statusEl) {
      setInterval(tick, 1000);
      document.addEventListener('visibilitychange', tick);
    }
  });

  /* ---------- nav ---------- */
  safe(function () {
    var burger = $('[data-burger]');
    var panel = $('[data-panel]');
    if (!burger || !panel) return;
    function set(open) {
      panel.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () { set(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    document.addEventListener('click', function (e) {
      if (panel.classList.contains('open') && !panel.contains(e.target) && !burger.contains(e.target)) set(false);
    });
  });

  /* ---------- flags: tap to read the name ---------- */
  safe(function () {
    var cap = $('[data-flagcap]');
    var items = $$('.strip li');
    if (!cap || !items.length) return;
    var def = cap.getAttribute('data-default') || '';
    var timer = null;
    items.forEach(function (li) {
      li.addEventListener('click', function () {
        var img = $('img', li);
        items.forEach(function (o) { o.classList.remove('on'); });
        li.classList.add('on');
        cap.textContent = img ? (img.getAttribute('data-name') || img.alt) : def;
        clearTimeout(timer);
        timer = setTimeout(function () { li.classList.remove('on'); cap.textContent = def; }, 2600);
      });
    });
  });

  /* ---------- reserve links + inquire ---------- */
  safe(function () {
    function showSoon(el) {
      var box = el.closest('[data-coupon],[data-soonbox]');
      var s = box ? $('.soon', box) : null;
      if (s) s.hidden = false;
      return !!s;
    }
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) {
        a.setAttribute('href', NB.reserveUrl);
        a.removeAttribute('target');
      } else if (a.closest('[data-coupon]')) {
        a.addEventListener('click', function (e) { if (showSoon(a)) e.preventDefault(); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event inquiry'));
      } else {
        a.addEventListener('click', function (e) { if (showSoon(a)) e.preventDefault(); });
      }
    });
  });

  /* ---------- hours, location, footer from config ---------- */
  safe(function () {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      list.textContent = '';
      var nowDay = fmt(new Date(), { weekday: 'long' });
      NB.hours.forEach(function (row) {
        var li = document.createElement('li');
        var d = document.createElement('span'); d.textContent = row.day;
        var i = document.createElement('i');
        var t = document.createElement('b'); t.textContent = row.time;
        li.appendChild(d); li.appendChild(i); li.appendChild(t);
        if (row.day === nowDay) li.className = 'today';
        list.appendChild(li);
      });
    }
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;

    var venue = $('[data-venue]');
    if (venue && NB.venue) {
      venue.textContent = 'Hosted at ';
      var st = document.createElement('strong'); st.textContent = NB.venue;
      venue.appendChild(st); venue.appendChild(document.createTextNode('.'));
    }
    var addr = $('[data-address]');
    if (addr) {
      addr.textContent = '';
      var lb = document.createElement('strong'); lb.textContent = 'Address:';
      addr.appendChild(lb);
      addr.appendChild(document.createTextNode(' ' + (NB.address || 'Address coming soon') + (NB.area ? ', ' + NB.area : '')));
    }
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'), gg = $('[data-google]');
      if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
      if (gg) { gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gg.hidden = false; }
    }
    var ig = $('[data-insta]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }
  });

  /* ---------- columns set line by line ---------- */
  function splitLines(el) {
    var text = el.getAttribute('data-text');
    if (!text) { text = el.textContent.replace(/\s+/g, ' ').trim(); el.setAttribute('data-text', text); }
    el.textContent = '';
    var spans = text.split(' ').map(function (w) {
      var s = document.createElement('span');
      s.textContent = w;
      el.appendChild(s);
      el.appendChild(document.createTextNode(' '));
      return s;
    });
    var lines = [], lastTop = null, cur = null;
    spans.forEach(function (s) {
      var t = s.offsetTop;
      if (lastTop === null || Math.abs(t - lastTop) > 3) { cur = []; lines.push(cur); lastTop = t; }
      cur.push(s.textContent);
    });
    el.textContent = '';
    lines.forEach(function (words, i) {
      var l = document.createElement('span');
      l.className = 'ln';
      l.style.setProperty('--i', Math.min(i, 16));
      l.textContent = words.join(' ');
      el.appendChild(l);
    });
    el.classList.add('is-lines');
  }

  safe(function () {
    var rv = $$('.rv');
    var lines = $$('[data-lines]');

    function showLines(el) {
      if (el.classList.contains('set')) return;
      if (reduce) { el.classList.add('is-lines', 'set'); return; }
      safe(function () { splitLines(el); });
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('set'); }); });
    }

    if (!('IntersectionObserver' in window)) {
      rv.forEach(function (e) { e.classList.add('in'); });
      lines.forEach(showLines);
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target;
          if (el.classList.contains('rv')) el.classList.add('in');
          if (el.hasAttribute('data-lines')) {
            var go = function () { showLines(el); };
            if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
          }
          io.unobserve(el);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      rv.forEach(function (e) { io.observe(e); });
      lines.forEach(function (e) { if (!e.classList.contains('rv')) io.observe(e); });
    }

    /* re-measure the lines when the width changes */
    var lastW = window.innerWidth, rt = null;
    window.addEventListener('resize', function () {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      clearTimeout(rt);
      rt = setTimeout(function () {
        lines.forEach(function (el) {
          if (!el.classList.contains('is-lines') || reduce) return;
          el.classList.add('instant');
          safe(function () { splitLines(el); });
          el.classList.add('set');
        });
      }, 220);
    });
  });

  /* ---------- classifieds: the coupon clips along its dashed edge ---------- */
  safe(function () {
    $$('[data-coupon]').forEach(function (c) {
      var btn = $('[data-clip]', c);
      var cin = $('.cin', c);
      var lbl = $('[data-clip-label]', c);
      if (!btn || !cin) return;
      var busy = false;
      function toggle() {
        if (busy) return;
        if (c.classList.contains('clipped')) {
          c.classList.remove('clipped');
          btn.setAttribute('aria-pressed', 'false');
          if (lbl) lbl.textContent = 'Clip this ad';
          return;
        }
        function done() {
          busy = false;
          c.classList.remove('clipping');
          c.classList.add('clipped');
          btn.setAttribute('aria-pressed', 'true');
          if (lbl) lbl.textContent = 'Clipped';
        }
        if (reduce) { done(); return; }
        busy = true;
        c.style.setProperty('--w', cin.clientWidth + 'px');
        c.style.setProperty('--h', cin.clientHeight + 'px');
        c.classList.add('clipping');
        setTimeout(done, 1450);
      }
      btn.addEventListener('click', toggle);
      c.addEventListener('click', function (e) {
        if (e.target.closest('a,button,.soon')) return;
        toggle();
      });
    });
  });

  window.__nbOk = true;
})();
