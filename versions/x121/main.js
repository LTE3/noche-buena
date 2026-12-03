/* Noche Buena x121: spinning tops. Shared by the entrance and the home page. */
(function () {
  'use strict';
  try { clearTimeout(window.__nbFail); } catch (e) {}

  var NB = window.NB || {};
  var doc = document;
  var root = doc.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  /* ---------- drawn tops (inline SVG) ---------- */
  var uid = 0;
  function topSVG(o) {
    o = o || {};
    uid += 1;
    var id = 't' + uid;
    var a = o.a || '#b3122b';
    var b = o.b || '#e9b64a';
    var c = o.c || '#f8ecd3';
    var spd = o.spd || '.55s';
    var body = 'M60 26C98 26 114 54 108 80C102 108 78 132 60 152C42 132 18 108 12 80C6 54 22 26 60 26Z';
    var stripes = '';
    for (var i = 0; i < 8; i++) {
      stripes += '<rect x="' + (i * 30) + '" y="0" width="15" height="170" fill="' + b + '"/>';
    }
    var string = '';
    if (o.string) {
      string = '<g class="string"><path d="M60 10C30 0 0 34 -34 24" fill="none" stroke="#f8ecd3" stroke-width="2.6" stroke-dasharray="3 1.6" stroke-linecap="round"/>' +
        '<rect x="-48" y="16" width="14" height="17" rx="4" transform="rotate(-18 -41 24)" fill="#e9b64a" stroke="#a8721f" stroke-width="1.5"/></g>';
    }
    return '<svg class="topsvg" viewBox="0 0 120 170" aria-hidden="true" focusable="false" style="--spd:' + spd + '">' +
      '<defs><clipPath id="cp' + id + '"><path d="' + body + '"/></clipPath>' +
      '<linearGradient id="sh' + id + '" x1="0" x2="1" y1="0" y2="0">' +
      '<stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/>' +
      '<stop offset=".68" stop-color="#000" stop-opacity=".14"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient></defs>' +
      '<ellipse cx="60" cy="166" rx="30" ry="4" fill="#000" opacity=".4"/>' +
      '<path d="M54 138L60 168L66 138Z" fill="#2b1308"/>' +
      '<rect x="52" y="3" width="16" height="27" rx="6" fill="#c98d2e"/><rect x="52" y="3" width="16" height="10" rx="5" fill="#f7d98a"/>' +
      '<path d="' + body + '" fill="' + a + '"/>' +
      '<g clip-path="url(#cp' + id + ')"><g class="bands" opacity=".92">' + stripes + '</g>' +
      '<path d="M0 70Q60 96 120 70" fill="none" stroke="' + c + '" stroke-width="5"/>' +
      '<path d="M0 104Q60 128 120 104" fill="none" stroke="#a8721f" stroke-width="4"/></g>' +
      '<path d="' + body + '" fill="url(#sh' + id + ')"/>' +
      '<ellipse cx="36" cy="54" rx="6" ry="15" transform="rotate(24 36 54)" fill="#fff" opacity=".38"/>' +
      string + '</svg>';
  }

  function mountTops() {
    $$('[data-topsvg]').forEach(function (el) {
      el.innerHTML = topSVG({
        a: el.getAttribute('data-a'),
        b: el.getAttribute('data-b'),
        c: el.getAttribute('data-c'),
        spd: el.getAttribute('data-spd'),
        string: el.hasAttribute('data-string')
      });
    });
  }

  /* ---------- helpers ---------- */
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function fmtOpening(ms) {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit'
      }).format(new Date(ms));
    } catch (e) { return ''; }
  }

  /* ---------- countdown ---------- */
  var cdTimer = null;
  function initCountdown() {
    var box = $('[data-cd]');
    var status = $('[data-cd-status]');
    var label = $('.open__label');
    if (!box) return;
    var els = { d: $('[data-cd-d]'), h: $('[data-cd-h]'), m: $('[data-cd-m]'), s: $('[data-cd-s]') };
    var open = Date.parse(NB.openingDate);
    var close = Date.parse(NB.closingDate);
    var lastS = -1;

    function set(el, v) { if (el) el.textContent = v; }

    function tick() {
      var now = Date.now();
      if (!isNaN(open) && now < open) {
        var diff = Math.floor((open - now) / 1000);
        var d = Math.floor(diff / 86400);
        var h = Math.floor((diff % 86400) / 3600);
        var m = Math.floor((diff % 3600) / 60);
        var s = diff % 60;
        set(els.d, d); set(els.h, pad(h)); set(els.m, pad(m)); set(els.s, pad(s));
        box.hidden = false;
        if (label) label.hidden = false;
        if (status) status.innerHTML = 'Doors open <strong>' + fmtOpening(open) + '</strong>';
        if (s !== lastS && els.s && els.s.parentNode && !reduce) {
          var blk = els.s.parentNode;
          blk.classList.remove('tick');
          void blk.offsetWidth;
          blk.classList.add('tick');
        }
        lastS = s;
      } else if (isNaN(close) || now < close) {
        box.hidden = true;
        if (label) label.hidden = true;
        if (status) status.innerHTML = '<span class="nowopen">Now Open</span>';
        stop();
      } else {
        box.hidden = true;
        if (label) label.hidden = true;
        if (status) status.innerHTML = '<span class="nowopen">See you next Navidad</span>';
        stop();
      }
    }
    function start() { if (!cdTimer) { tick(); cdTimer = setInterval(tick, 1000); } }
    function stop() { if (cdTimer) { clearInterval(cdTimer); cdTimer = null; } }
    start();
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) { root.classList.add('hidden-tab'); stop(); }
      else { root.classList.remove('hidden-tab'); start(); }
    });
  }

  /* ---------- splash: pull the string, top spins off, then in ---------- */
  function initSplash() {
    var enter = $('[data-enter]');
    var stage = $('[data-stage]');
    if (!enter) return;
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      if (reduce || !stage) return;
      e.preventDefault();
      if (enter.getAttribute('data-going')) return;
      enter.setAttribute('data-going', '1');
      stage.classList.add('go');
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 900);
    });
  }

  /* ---------- home: nav ---------- */
  function initNav() {
    var burger = $('[data-burger]');
    var menu = $('[data-menu]');
    if (!burger || !menu) return;
    function setOpen(on) {
      menu.classList.toggle('open', on);
      burger.setAttribute('aria-expanded', on ? 'true' : 'false');
      menu.setAttribute('aria-hidden', on ? 'false' : 'true');
    }
    burger.addEventListener('click', function () {
      setOpen(burger.getAttribute('aria-expanded') !== 'true');
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    doc.addEventListener('click', function (e) {
      if (burger.getAttribute('aria-expanded') === 'true' && !menu.contains(e.target) && !burger.contains(e.target)) setOpen(false);
    });
  }

  /* ---------- home: the nine tops ---------- */
  function initTops() {
    var tops = $$('.top');
    var cap = $('#topCap');
    if (!tops.length) return;

    function spin(btn, quiet) {
      btn.classList.remove('is-go', 'bump-l', 'bump-r');
      void btn.offsetWidth;
      btn.classList.add('is-go');
      clearTimeout(btn._t);
      btn._t = setTimeout(function () { btn.classList.remove('is-go'); }, 3300);
      var idx = tops.indexOf(btn);
      if (!quiet) {
        if (cap) cap.textContent = (btn.getAttribute('data-name') || '') + ' is spinning';
        [idx - 1, idx + 1].forEach(function (j, k) {
          var n = tops[j];
          if (!n || n.classList.contains('is-go')) return;
          n.classList.remove('bump-l', 'bump-r');
          void n.offsetWidth;
          n.classList.add(k ? 'bump-r' : 'bump-l');
          clearTimeout(n._b);
          n._b = setTimeout(function () { n.classList.remove('bump-l', 'bump-r'); }, 700);
        });
      }
    }

    function wave() {
      if (cap) cap.textContent = 'Nine tops, one noche';
      tops.forEach(function (t, i) { setTimeout(function () { spin(t, true); }, i * 130); });
    }

    tops.forEach(function (t) {
      t.addEventListener('click', function () { spin(t, false); });
    });
    var all = $('#pullAll');
    if (all) all.addEventListener('click', wave);
    if (!reduce) setTimeout(wave, 1500);
  }

  /* ---------- home: reserve buttons ---------- */
  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
        a.removeAttribute('target');
      } else {
        a.addEventListener('click', function (e) {
          var card = a.closest('.tagcard');
          var st = card ? $('.tagcard__status', card) : null;
          if (a.getAttribute('data-hero') !== null) return; /* hero button just scrolls to #reserve */
          e.preventDefault();
          if (st) st.textContent = 'Reservations open soon';
        });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: large party or private event'));
      } else {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var card = a.closest('.tagcard, .panel');
          var st = card ? $('.inq-status, .tagcard__status', card) : null;
          if (st) st.textContent = 'Group inquiries open soon';
          var r = $('#reserve');
          if (r && card && !card.closest('#reserve') && r.scrollIntoView) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        });
      }
    });
  }

  /* ---------- home: hours ---------- */
  function spanHours(t) {
    var m = /(\d{1,2})\s*(AM|PM)\s*[–—-]\s*(\d{1,2})\s*(AM|PM)/i.exec(t || '');
    if (!m) return 8;
    var s = (parseInt(m[1], 10) % 12) + (m[2].toUpperCase() === 'PM' ? 12 : 0);
    var e = (parseInt(m[3], 10) % 12) + (m[4].toUpperCase() === 'PM' ? 12 : 0);
    var d = e - s;
    if (d <= 0) d += 24;
    return d;
  }
  function initHours() {
    var list = $('#hoursList');
    if (!list || !NB.hours || !NB.hours.length) return;
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = doc.createElement('li');
      li.className = 'row' + (h.day === today ? ' today' : '');
      var day = doc.createElement('span');
      day.className = 'row__day';
      day.textContent = h.day;
      if (h.day === today) {
        var now = doc.createElement('span');
        now.className = 'now';
        now.textContent = 'Today';
        day.appendChild(now);
      }
      var time = doc.createElement('span');
      time.className = 'row__time';
      time.textContent = h.time;
      var bar = doc.createElement('span');
      bar.className = 'row__bar';
      var fill = doc.createElement('i');
      fill.style.setProperty('--w', Math.min(100, Math.round(spanHours(h.time) / 9 * 100)) + '%');
      bar.appendChild(fill);
      li.appendChild(day); li.appendChild(time); li.appendChild(bar);
      list.appendChild(li);
    });
    var closed = $('#closedLine');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  }

  /* ---------- home: location ---------- */
  function initLocation() {
    var v = $('#venue'); if (v && NB.venue) v.textContent = NB.venue;
    var a = $('#address'); if (a && NB.address) a.textContent = NB.address;
    var ar = $('#area'); if (ar && NB.area) ar.textContent = NB.area;
    var maps = $('#maps');
    if (maps) {
      if (NB.mapsQuery) {
        var q = encodeURIComponent(NB.mapsQuery);
        var ap = $('#mapApple'); var gg = $('#mapGoogle');
        if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + q);
        if (gg) gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
        maps.hidden = false;
      } else { maps.hidden = true; }
    }
    var ig = $('#igLink');
    if (ig) {
      if (NB.instagram) { ig.setAttribute('href', 'https://instagram.com/' + NB.instagram); ig.hidden = false; }
      else ig.hidden = true;
    }
  }

  /* ---------- scroll reveal ---------- */
  function initReveal() {
    var items = $$('.rv, .board');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  function boot() {
    mountTops();
    initCountdown();
    initSplash();
    initNav();
    initTops();
    initReserve();
    initHours();
    initLocation();
    initReveal();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})();
