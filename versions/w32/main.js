/* Noche Buena w32: El Comic */
(function () {
  'use strict';
  var NB = window.NB || {};
  var d = document, root = d.documentElement;
  function q(s, c) { return (c || d).querySelector(s); }
  function qa(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var assets = (d.body && d.body.getAttribute('data-assets')) || '../../assets';
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function two(n) { return n < 10 ? '0' + n : '' + n; }

  /* flags: nine small panels */
  function flags() {
    var list = NB.flags || [];
    qa('[data-flags]').forEach(function (ul) {
      ul.innerHTML = list.map(function (f, i) {
        return '<li style="--i:' + i + '" data-burst="alt"><img src="' + assets + '/flags/' + esc(f.code) + '.' + esc(f.ext) +
          '" alt="' + esc(f.name) + '" width="60" height="40" decoding="async"></li>';
      }).join('');
    });
  }

  /* hours: one tile per day */
  function hours() {
    var list = NB.hours || [];
    var re = /^\s*(\d{1,2})(?::\d\d)?\s*(AM|PM)\s*[–—-]\s*(\d{1,2})(?::\d\d)?\s*(AM|PM)\s*$/i;
    qa('[data-hours]').forEach(function (ul) {
      ul.innerHTML = list.map(function (h, i) {
        var m = re.exec(h.time || '');
        var t = m
          ? '<span class="tm"><b class="n">' + m[1] + '<small>' + m[2].toUpperCase() + '</small></b><i>to</i><b class="n">' + m[3] + '<small>' + m[4].toUpperCase() + '</small></b></span>'
          : '<span class="tm"><span class="raw">' + esc(h.time) + '</span></span>';
        return '<li class="pn day pop" data-burst style="--i:' + i + '"><span class="dn">' + esc(h.day) + '</span>' + t + '</li>';
      }).join('');
    });
    qa('[data-closed]').forEach(function (el) { el.textContent = NB.closedLine || ''; el.hidden = !NB.closedLine; });
  }

  /* reserve + inquire */
  function showSoon(a, msg) {
    var s = a.parentNode && a.parentNode.querySelector('.soon');
    if (s) { s.hidden = false; s.textContent = msg; }
  }
  function reserve() {
    var url = NB.reserveUrl || '';
    qa('[data-reserve]').forEach(function (a) {
      var kind = a.getAttribute('data-reserve');
      if (url) {
        a.setAttribute('href', url);
        a.removeAttribute('target');
        if (kind === 'package') a.textContent = 'Book the Package';
      } else {
        a.setAttribute('href', '#reserve');
        if (kind === 'table' || kind === 'package') {
          a.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopImmediatePropagation();
            showSoon(a, 'Reservations open soon');
          });
        }
      }
    });
    qa('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopImmediatePropagation();
          showSoon(a, 'Inquiries open soon. Reserve a table in the meantime.');
        });
      }
    });
  }

  /* place */
  function place() {
    qa('[data-venue]').forEach(function (el) { el.textContent = NB.venue || ''; });
    qa('[data-area]').forEach(function (el) { el.textContent = NB.area || ''; });
    qa('[data-address]').forEach(function (el) { el.textContent = NB.address || ''; });
    qa('[data-maps]').forEach(function (box) {
      var mq = NB.mapsQuery || '';
      if (!mq) { box.hidden = true; return; }
      var e = encodeURIComponent(mq);
      box.innerHTML = '<a class="btn" href="https://maps.apple.com/?q=' + e + '">Apple Maps</a>' +
        '<a class="btn cr" href="https://www.google.com/maps/search/?api=1&query=' + e + '">Google Maps</a>';
    });
    qa('[data-ig]').forEach(function (a) {
      if (!NB.instagram) { a.hidden = true; return; }
      a.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
      a.textContent = 'Instagram';
    });
  }

  /* menu */
  function menu() {
    var btn = q('[data-menu-btn]'), panel = q('[data-menu]');
    if (!btn || !panel) return;
    function set(o) {
      panel.classList.toggle('open', o);
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
      d.body.classList.toggle('lock', o);
    }
    btn.addEventListener('click', function () { set(!panel.classList.contains('open')); });
    qa('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    if (window.matchMedia) {
      var mq = window.matchMedia('(min-width:900px)');
      var f = function (e) { if (e.matches) set(false); };
      if (mq.addEventListener) mq.addEventListener('change', f);
    }
  }

  /* countdown */
  var cdTimer = 0;
  function countdown() {
    var els = qa('[data-count]');
    if (!els.length) return;
    var open = new Date(NB.openingDate).getTime(), close = new Date(NB.closingDate).getTime();
    if (isNaN(open)) { els.forEach(function (el) { el.hidden = true; }); return; }
    var dateTxt = '';
    try {
      dateTxt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(open)) + ', New York time';
    } catch (e) { dateTxt = ''; }
    function tick() {
      var now = Date.now();
      els.forEach(function (el) {
        var grid = q('[data-cd-grid]', el), st = q('[data-cd-state]', el), od = q('[data-open-date]', el), lab = q('[data-cd-label]', el);
        if (now < open) {
          var s = Math.max(0, Math.floor((open - now) / 1000));
          var vals = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
          Object.keys(vals).forEach(function (k) {
            var n = q('[data-' + k + ']', el);
            if (n) n.textContent = two(vals[k]);
          });
          if (grid) grid.hidden = false;
          if (od) { od.hidden = !dateTxt; od.textContent = dateTxt; }
          if (st) st.hidden = true;
          if (lab) lab.hidden = false;
        } else {
          if (grid) grid.hidden = true;
          if (od) od.hidden = true;
          if (lab) lab.hidden = true;
          if (st) { st.hidden = false; st.textContent = (!isNaN(close) && now >= close) ? 'See you next Navidad' : 'Now Open'; }
        }
      });
    }
    function start() { tick(); clearInterval(cdTimer); cdTimer = setInterval(tick, 1000); }
    start();
    d.addEventListener('visibilitychange', function () {
      if (d.hidden) clearInterval(cdTimer); else start();
    });
  }

  /* panels pop in one by one when they scroll into view */
  function reveals() {
    var els = qa('.pop');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* action words burst where you tap */
  var WORDS = ['POW!', 'BAM!', '¡OYE!', 'ZAP!', 'CLINK!', '¡VAMOS!', 'WHOOSH!', '¡DALE!', 'KA-POW!', '¡ARRIBA!'];
  var BP = 'M99 50L85.3 57L95.3 68.8L79.9 70L84.7 84.7L70 79.9L68.8 95.3L57 85.3L50 99L43 85.3L31.2 95.3L30 79.9L15.3 84.7L20.1 70L4.7 68.8L14.7 57L1 50L14.7 43L4.7 31.2L20.1 30L15.3 15.3L30 20.1L31.2 4.7L43 14.7L50 1L57 14.7L68.8 4.7L70 20.1L84.7 15.3L79.9 30L95.3 31.2L85.3 43Z';
  var wi = 0, live = 0;
  function burst(x, y, text) {
    if (reduce || live > 4) return;
    var w = window.innerWidth || 390, h = window.innerHeight || 700;
    var cx = Math.max(84, Math.min(w - 84, x)), cy = Math.max(70, Math.min(h - 70, y));
    var el = d.createElement('div');
    el.className = 'fx';
    el.style.left = cx + 'px';
    el.style.top = cy + 'px';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="fxi' + (text.length > 9 ? ' long' : '') + '"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="' + BP + '"/></svg><b>' + esc(text) + '</b></div>';
    d.body.appendChild(el);
    live++;
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); live--; }, 900);
  }
  function bursts() {
    d.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-burst]') : null;
      if (!t || e.target.closest('a,button')) return;
      var txt = t.getAttribute('data-burst');
      if (txt === 'alt') { var im = q('img', t); txt = im ? im.getAttribute('alt') + '!' : ''; }
      if (!txt) { txt = WORDS[wi % WORDS.length]; wi++; }
      var x = e.clientX, y = e.clientY;
      if (!x && !y) { var r = t.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
      burst(x, y, txt);
    });
  }

  /* page turn between sections and from the cover */
  var busy = false;
  function flips() {
    var fl = q('.flip');
    if (!fl || reduce) return;
    qa('a[href^="#"]').forEach(function (a) {
      var id = a.getAttribute('href');
      if (!id || id.length < 2) return;
      a.addEventListener('click', function (e) {
        var tgt = q(id);
        if (!tgt) return;
        e.preventDefault();
        if (busy) return;
        busy = true;
        fl.classList.remove('start', 'out');
        void fl.offsetWidth;
        fl.classList.add('in');
        setTimeout(function () {
          var y = tgt.getBoundingClientRect().top + window.pageYOffset - (id === '#hero' ? 0 : 62);
          window.scrollTo(0, Math.max(0, y));
          try { history.replaceState(null, '', id); } catch (err) { /* ignore */ }
          fl.classList.remove('in');
          void fl.offsetWidth;
          fl.classList.add('out');
          setTimeout(function () { fl.classList.remove('out'); busy = false; }, 360);
        }, 250);
      });
    });
    var en = q('[data-enter]');
    if (en) {
      en.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        e.preventDefault();
        var r = en.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, '¡DALE!');
        fl.classList.remove('start', 'out');
        void fl.offsetWidth;
        fl.classList.add('in');
        setTimeout(function () { window.location.href = en.href; }, 420);
      });
    }
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) { fl.classList.remove('in', 'out', 'start'); busy = false; }
    });
  }

  d.addEventListener('visibilitychange', function () { root.classList.toggle('paused', d.hidden); });

  function run(fn) { try { fn(); } catch (e) { if (window.console) console.warn(e); } }
  [flags, hours, reserve, place, menu, countdown, reveals, bursts, flips].forEach(run);
  window.__nb = true;
})();
