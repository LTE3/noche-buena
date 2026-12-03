/* Noche Buena w47: the elevator. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* ---------- the ding ---------- */
  var ac = null;
  function ding(freq) {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      ac = ac || new Ctx();
      if (ac.state === 'suspended') ac.resume();
      var f = freq || 1318, t = ac.currentTime;
      [f, f * 1.5].forEach(function (fr, i) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine';
        o.frequency.value = fr;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(i ? 0.03 : 0.07, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
        o.connect(g);
        g.connect(ac.destination);
        o.start(t);
        o.stop(t + 1.15);
      });
    } catch (e) { /* sound is a bonus */ }
  }

  /* ---------- floor dials ---------- */
  var uid = 0;
  function buildDial(el) {
    var n = parseInt(el.getAttribute('data-dial'), 10) || 9;
    var nums = el.hasAttribute('data-nums');
    var dig = el.hasAttribute('data-digit');
    var id = 'dg' + (++uid);
    var s = '<svg viewBox="0 0 200 112" role="presentation" focusable="false">' +
      '<defs><linearGradient id="' + id + 'a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe6a2"/><stop offset=".5" stop-color="#d9a441"/><stop offset="1" stop-color="#7a5216"/></linearGradient>' +
      '<radialGradient id="' + id + 'f" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#7a1424"/><stop offset="1" stop-color="#1a0508"/></radialGradient></defs>' +
      '<path d="M6 102A94 94 0 0 1 194 102Z" fill="url(#' + id + 'a)"/>' +
      '<path d="M16 102A84 84 0 0 1 184 102Z" fill="url(#' + id + 'f)"/>' +
      '<path d="M22 102A78 78 0 0 1 178 102" fill="none" stroke="#e5b754" stroke-opacity=".5" stroke-width="1"/>' +
      '<rect x="0" y="100" width="200" height="10" rx="3" fill="url(#' + id + 'a)"/>';
    for (var i = 0; i < n; i++) {
      var a = -80 + i * 160 / (n - 1);
      s += '<line x1="100" y1="26" x2="100" y2="35" transform="rotate(' + a + ' 100 102)" stroke="#f6d98a" stroke-width="2.2" stroke-linecap="round"/>';
      if (nums) {
        var r = a * Math.PI / 180;
        var x = (100 + 56 * Math.sin(r)).toFixed(1), y = (102 - 56 * Math.cos(r)).toFixed(1);
        s += '<text class="dial-num" x="' + x + '" y="' + y + '">' + (i + 1) + '</text>';
      }
    }
    if (dig) s += '<text class="dial-dig" x="100" y="84">1</text>';
    s += '<g class="dial-needle"><path d="M98.4 108L100 30L101.6 108Z" fill="#ff5a3c"/><path d="M98.4 108L100 30L100 108Z" fill="#ff9a7a" opacity=".6"/></g>' +
      '<circle cx="100" cy="102" r="8" fill="url(#' + id + 'a)"/><circle cx="100" cy="102" r="3" fill="#1a0508"/></svg>';
    el.innerHTML = s;
    el._n = n;
    el.style.setProperty('--a', '-80deg');
  }
  function setDial(el, i) {
    if (!el || !el._n) return;
    i = Math.max(1, Math.min(el._n, i));
    el.style.setProperty('--a', (-80 + (i - 1) * 160 / (el._n - 1)) + 'deg');
    var d = $('.dial-dig', el);
    if (d) d.textContent = i;
  }
  $$('[data-dial]').forEach(buildDial);

  /* ---------- opening-night countdown ---------- */
  function fmtDate(d) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d);
    } catch (e) { return d.toDateString(); }
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function initCountdown() {
    var box = $('[data-cd]');
    var line = $('[data-open-line]');
    if (!box && !line) return;
    var o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    function tick() {
      var now = Date.now();
      var st = now < o ? 'before' : (now < c ? 'open' : 'after');
      if (box) {
        var cnt = $('.cd-count', box), msg = $('.cd-msg', box), dt = $('[data-cd-date]', box), mt = $('[data-cd-msg]', box);
        if (st === 'before') {
          var s = Math.max(0, Math.floor((o - now) / 1000));
          $('[data-cd-d]', box).textContent = pad(Math.floor(s / 86400));
          $('[data-cd-h]', box).textContent = pad(Math.floor(s % 86400 / 3600));
          $('[data-cd-m]', box).textContent = pad(Math.floor(s % 3600 / 60));
          $('[data-cd-s]', box).textContent = pad(s % 60);
          cnt.hidden = false; msg.hidden = true;
          dt.textContent = fmtDate(new Date(o));
        } else {
          cnt.hidden = true; msg.hidden = false;
          mt.textContent = st === 'open' ? 'Now Open' : 'See you next Navidad';
          dt.textContent = st === 'open' ? 'Feliz Navidad, la casa is open.' : 'Gracias, familia.';
        }
      }
      if (line) {
        line.textContent = st === 'before' ? 'Opening night: ' + fmtDate(new Date(o)) : (st === 'open' ? 'Now Open' : 'See you next Navidad');
      }
    }
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
  }
  initCountdown();

  /* ---------- SPLASH: the closed doors ---------- */
  var entry = $('#entry');
  if (entry) {
    var enter = $('#enter'), sdial = $('#sdial'), go = false, idleT = null;
    if (sdial) setDial(sdial, 1);
    if (!reduced && sdial) {
      idleT = setInterval(function () {
        if (document.hidden || go) return;
        setDial(sdial, 2);
        setTimeout(function () { if (!go) setDial(sdial, 1); }, 700);
      }, 4500);
    }
    if (enter) {
      enter.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        if (go) return;
        go = true;
        ding();
        entry.classList.add('opening');
        setDial(sdial, 9);
        var dest = enter.getAttribute('href');
        if (reduced) { window.location.href = dest; return; }
        setTimeout(function () { window.location.href = dest; }, 1250);
      });
    }
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) { go = false; entry.classList.remove('opening'); setDial(sdial, 1); }
    });
  }

  /* ---------- HOME ---------- */
  var home = document.body.classList.contains('home');
  if (home) {
    /* reserve + inquire wiring */
    var url = NB.reserveUrl;
    function lightCard(card, on) { if (card) card.classList.toggle('lit', on !== false); }
    $$('[data-reserve]').forEach(function (a) {
      if (url) a.setAttribute('href', url);
      a.addEventListener('click', function (e) {
        var card = a.closest ? a.closest('.callcard') : null;
        if (card) { lightCard(card, true); ding(1568); }
        if (!url && card) {
          var soon = $('.soon', card);
          if (soon) { e.preventDefault(); soon.hidden = false; }
        }
      });
    });
    $$('[data-inquire]').forEach(function (a) {
      var card = a.closest ? a.closest('.callcard') : null;
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else {
        a.setAttribute('href', '#reserve');
        a.addEventListener('click', function () {
          var n = $('#inq-note');
          if (n) n.hidden = false;
          var big = $('#inq-note') && $('#inq-note').closest('.callcard');
          lightCard(big, true);
          ding(1568);
        });
      }
      if (NB.email && card) a.addEventListener('click', function () { lightCard(card, true); ding(1568); });
    });

    /* facts from config */
    $$('[data-venue]').forEach(function (n) { if (NB.venue) n.textContent = NB.venue; });
    $$('[data-address]').forEach(function (n) { if (NB.address) n.textContent = NB.address; });
    $$('[data-area]').forEach(function (n) { if (NB.area) n.textContent = NB.area; });
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]', maps), gg = $('[data-google]', maps);
      if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + q);
      if (gg) gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
      maps.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      var igl = $('[data-ig-link]', ig);
      if (igl) igl.setAttribute('href', 'https://instagram.com/' + NB.instagram);
      ig.hidden = false;
    }

    /* hours from config, today lit */
    var hrs = $('#hrs');
    if (hrs && NB.hours && NB.hours.length) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
      hrs.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
        if (h.day === today) {
          li.className = 'today';
          var em = document.createElement('em'); em.textContent = 'Today'; d.appendChild(em);
        }
        li.appendChild(d); li.appendChild(t);
        hrs.appendChild(li);
      });
    }
    var closed = $('#closed');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;

    /* hero: the nine lit floor buttons */
    var hd = $('#hdial9'), keys = $$('.fkey'), rdN = $('#rd-n'), rdT = $('#rd-t');
    if (hd && keys.length) {
      if (reduced) {
        keys.forEach(function (k) { k.classList.add('lit'); });
      } else {
        setTimeout(function () { setDial(hd, 9); }, 400);
        keys.forEach(function (k, i) { setTimeout(function () { k.classList.add('lit'); }, 480 + i * 95); });
        setTimeout(function () { setDial(hd, 1); }, 1700);
      }
      keys.forEach(function (k) {
        k.addEventListener('click', function () {
          var n = parseInt(k.getAttribute('data-n'), 10) || 1;
          keys.forEach(function (x) { x.classList.remove('sel'); });
          k.classList.add('sel');
          k.classList.add('lit');
          setDial(hd, n);
          if (rdN) rdN.textContent = n;
          if (rdT) rdT.textContent = k.getAttribute('data-name');
          ding(880 + n * 60);
        });
      });
    }

    /* menu panel */
    var burger = $('#burger'), menu = $('#menu');
    function setMenu(open) {
      if (!burger || !menu) return;
      menu.classList.toggle('open', open);
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close the floor menu' : 'Open the floor menu');
    }
    if (burger && menu) {
      burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
      $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
      document.addEventListener('click', function (e) {
        if (menu.classList.contains('open') && !menu.contains(e.target) && !burger.contains(e.target)) setMenu(false);
      });
    }

    /* which floor are we on: header dial + lit menu button */
    var ids = ['hero', 'about', 'reserve', 'hours', 'location'];
    var secs = ids.map(function (id) { return document.getElementById(id); });
    var hdr = $('#hdial'), last = -1, ticking = false;
    if (hdr) setDial(hdr, 1);
    function track() {
      ticking = false;
      var y = window.innerHeight * 0.4, cur = 0;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= y) cur = i; });
      if (cur === last) return;
      last = cur;
      setDial(hdr, cur + 1);
      $$('[data-floor]').forEach(function (a) { a.classList.toggle('on', parseInt(a.getAttribute('data-floor'), 10) === cur + 1); });
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(track); } }, { passive: true });
    window.addEventListener('resize', track);
    track();

    /* reveals + doors */
    var rvs = $$('.rv'), lifts = $$('[data-lift]');
    function showAll() {
      rvs.forEach(function (n) { n.classList.add('in'); });
      lifts.forEach(function (n) { n.classList.add('open'); });
      $$('.callcard').forEach(function (c) { c.classList.add('lit'); });
    }
    if (reduced || !('IntersectionObserver' in window)) {
      showAll();
    } else {
      var rio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add('in');
          rio.unobserve(e.target);
          if (e.target.classList.contains('callcard')) {
            var idx = $$('.callcard').indexOf(e.target);
            setTimeout(function () { e.target.classList.add('lit'); }, 450 + idx * 140);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      rvs.forEach(function (n) { rio.observe(n); });
      var lio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.target.classList.toggle('open', e.isIntersecting); });
      }, { threshold: 0.6, rootMargin: '-8% 0px -8% 0px' });
      lifts.forEach(function (n) { lio.observe(n); });
    }
  }

  window.__nbReady = true;
})();
