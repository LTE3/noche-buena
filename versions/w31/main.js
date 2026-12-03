/* Noche Buena w31 */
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

  /* flags */
  function flags() {
    var list = NB.flags || [];
    qa('[data-flags]').forEach(function (ul) {
      ul.innerHTML = list.map(function (f, i) {
        return '<li style="--i:' + i + '"><img src="' + assets + '/flags/' + esc(f.code) + '.' + esc(f.ext) +
          '" alt="' + esc(f.name) + '" width="60" height="40" decoding="async"></li>';
      }).join('');
    });
  }

  /* hours */
  function hours() {
    var list = NB.hours || [];
    var re = /^\s*(\d{1,2})(?::\d\d)?\s*(AM|PM)\s*[–—-]\s*(\d{1,2})(?::\d\d)?\s*(AM|PM)\s*$/i;
    qa('[data-hours]').forEach(function (ul) {
      ul.innerHTML = list.map(function (h, i) {
        var m = re.exec(h.time || '');
        var t = m
          ? '<span class="n">' + m[1] + '</span><span class="u">' + m[2].toUpperCase() + '</span><i></i><span class="n">' + m[3] + '</span><span class="u">' + m[4].toUpperCase() + '</span>'
          : '<span class="u">' + esc(h.time) + '</span>';
        return '<li class="hrow rv" style="--d:' + (i * 70) + 'ms"><span class="hday">' + esc(h.day) + '</span><span class="htime">' + t + '</span></li>';
      }).join('');
    });
    qa('[data-closed]').forEach(function (el) { el.textContent = NB.closedLine || ''; });
  }

  /* reserve + inquire buttons */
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
      box.innerHTML = '<a class="btn btn-gold" href="https://maps.apple.com/?q=' + e + '">Apple Maps</a>' +
        '<a class="btn btn-line" href="https://www.google.com/maps/search/?api=1&query=' + e + '">Google Maps</a>';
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

  /* scroll reveals */
  function reveals() {
    var els = qa('.rv,.rvm,.rule');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* swipe pages */
  function pager() {
    var box = q('[data-pages]');
    if (!box) return;
    var now = q('[data-pg-now]');
    var cards = qa('.page', box);
    var prev = q('[data-pg-prev]'), next = q('[data-pg-next]');
    function idx() {
      var best = 0, bd = 1e9;
      cards.forEach(function (c, i) {
        var dist = Math.abs(c.offsetLeft - box.scrollLeft);
        if (dist < bd) { bd = dist; best = i; }
      });
      return best;
    }
    function upd() { if (now) now.textContent = String(idx() + 1); }
    function go(dir) {
      var i = Math.max(0, Math.min(cards.length - 1, idx() + dir));
      if (cards[i]) box.scrollTo({ left: cards[i].offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
    }
    box.addEventListener('scroll', upd, { passive: true });
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    upd();
  }

  /* page turn from the cover */
  function turn() {
    var en = q('[data-enter]'), t = q('.turn');
    if (en && t && !reduce) {
      en.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        e.preventDefault();
        t.classList.add('go');
        setTimeout(function () { window.location.href = en.href; }, 560);
      });
    }
    window.addEventListener('pageshow', function (e) {
      if (e.persisted && t) t.classList.remove('go');
    });
  }

  d.addEventListener('visibilitychange', function () { root.classList.toggle('paused', d.hidden); });

  function run(fn) { try { fn(); } catch (e) { if (window.console) console.warn(e); } }
  [flags, hours, reserve, place, menu, countdown, pager, turn, reveals].forEach(run);
  window.__nb = true;
})();
