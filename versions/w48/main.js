/* Noche Buena w48: the grand hotel lobby. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* ---------- desk bell sound ---------- */
  var ac = null;
  function ring(freq) {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      ac = ac || new Ctx();
      if (ac.state === 'suspended') ac.resume();
      var f = freq || 2093, t = ac.currentTime;
      [f, f * 2.4, f * 3.9].forEach(function (fr, i) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine';
        o.frequency.value = fr;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(i ? 0.02 : 0.06, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
        o.connect(g);
        g.connect(ac.destination);
        o.start(t);
        o.stop(t + 1.35);
      });
    } catch (e) { /* sound is a bonus */ }
  }

  /* ---------- the bell moment: shake, rings, swinging keys, lift arrow ---------- */
  var ringT = null;
  function bellMoment(ms) {
    var b = document.body;
    b.classList.remove('rung');
    void b.offsetWidth;
    b.classList.add('rung');
    var li = $('#liftind');
    if (li) li.classList.add('both');
    clearTimeout(ringT);
    ringT = setTimeout(function () {
      b.classList.remove('rung');
      if (li) li.classList.remove('both');
    }, ms || 1700);
  }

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
    var dt = $('[data-cd-date]');
    function tick() {
      var now = Date.now();
      var st = now < o ? 'before' : (now < c ? 'open' : 'after');
      if (box) {
        var cnt = $('.cd-count', box), msg = $('.cd-msg', box), mt = $('[data-cd-msg]', box), lab = $('.ind-label', box);
        if (st === 'before') {
          var s = Math.max(0, Math.floor((o - now) / 1000));
          $('[data-cd-d]', box).textContent = pad(Math.floor(s / 86400));
          $('[data-cd-h]', box).textContent = pad(Math.floor(s % 86400 / 3600));
          $('[data-cd-m]', box).textContent = pad(Math.floor(s % 3600 / 60));
          $('[data-cd-s]', box).textContent = pad(s % 60);
          cnt.hidden = false; msg.hidden = true;
          if (lab) lab.hidden = false;
          if (dt) dt.textContent = fmtDate(new Date(o));
        } else {
          cnt.hidden = true; msg.hidden = false;
          if (lab) lab.hidden = true;
          mt.textContent = st === 'open' ? 'Now Open' : 'See you next Navidad';
          if (dt) dt.textContent = st === 'open' ? 'Feliz Navidad, la casa is open.' : 'Gracias, familia.';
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

  /* ---------- ENTRANCE: ring the bell ---------- */
  var entry = $('#entry');
  if (entry) {
    var bell = $('#bell'), go = false;
    if (bell) {
      bell.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        if (go) return;
        go = true;
        ring();
        var dest = bell.getAttribute('href');
        if (reduced) { window.location.href = dest; return; }
        bellMoment(1800);
        setTimeout(function () { window.location.href = dest; }, 1300);
      });
    }
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) { go = false; document.body.classList.remove('rung'); }
    });
  }

  /* ---------- HOME ---------- */
  if (document.body.classList.contains('home')) {
    /* register: the line writes itself */
    var reg = $('#reg-line'), regT = null;
    function writeLine(text) {
      if (!reg) return;
      clearInterval(regT);
      if (reduced) { reg.textContent = text; return; }
      var i = 0;
      reg.textContent = '';
      regT = setInterval(function () {
        i++;
        reg.textContent = text.slice(0, i);
        if (i >= text.length) clearInterval(regT);
      }, 38);
    }

    /* reserve + inquire wiring */
    var url = NB.reserveUrl;
    function lightKey(card) { if (card) { var k = $('.keyset', card); if (k) { k.classList.remove('swing'); void k.offsetWidth; k.classList.add('swing'); } } }
    $$('[data-reserve]').forEach(function (a) {
      if (url) a.setAttribute('href', url);
      a.addEventListener('click', function (e) {
        var card = a.closest ? a.closest('.roomkey') : null;
        if (card) { lightKey(card); ring(1760); }
        if (!url && card) {
          var soon = $('.soon', card);
          if (soon) { e.preventDefault(); soon.hidden = false; }
        }
      });
    });
    $$('[data-inquire]').forEach(function (a) {
      var card = a.closest ? a.closest('.roomkey') : null;
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
        if (card) a.addEventListener('click', function () { lightKey(card); ring(1760); });
      } else {
        a.setAttribute('href', '#reserve');
        a.addEventListener('click', function () {
          var n = $('#inq-note');
          if (n) n.hidden = false;
          lightKey(n && n.closest ? n.closest('.roomkey') : null);
          ring(1760);
        });
      }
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

    /* hours from config, today marked */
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

    /* hero: nine keys, nine guests */
    var cubbies = $$('.cabinet .cubby');
    cubbies.forEach(function (c) {
      c.addEventListener('click', function () {
        var n = c.getAttribute('data-n'), name = c.getAttribute('data-name') || '';
        cubbies.forEach(function (x) { x.classList.remove('sel'); });
        c.classList.add('sel');
        var k = $('.keyset', c);
        if (k) { k.classList.remove('swing'); void k.offsetWidth; k.classList.add('swing'); }
        ring(1500 + parseInt(n, 10) * 70);
        writeLine('No. ' + n + ': ' + name + ', checked in');
      });
    });
    if (reg && !reduced) {
      setTimeout(function () { if (reg.textContent === 'Tap a key, guest') writeLine('Bienvenidos, familia'); }, 1400);
    }

    /* concierge bell (always on screen) */
    var fb = $('#fbell');
    var lines = ['Feliz Navidad, familia', 'Table for you, guest', 'Your room is ready', 'La casa is open', 'Salsa tonight, guest?'];
    var li2 = 0;
    if (fb) {
      fb.addEventListener('click', function () {
        ring();
        if (!reduced) bellMoment(1700);
        else { var l = $('#liftind'); if (l) { l.classList.add('both'); setTimeout(function () { l.classList.remove('both'); }, 1500); } }
        writeLine(lines[li2++ % lines.length]);
      });
    }

    /* menu panel */
    var burger = $('#burger'), menu = $('#menu');
    function setMenu(open) {
      if (!burger || !menu) return;
      menu.classList.toggle('open', open);
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close the lobby directory' : 'Open the lobby directory');
    }
    if (burger && menu) {
      burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
      $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
      document.addEventListener('click', function (e) {
        if (menu.classList.contains('open') && !menu.contains(e.target) && !burger.contains(e.target)) setMenu(false);
      });
    }

    /* which sign are we under: lift arrow direction + marked links */
    var ids = ['hero', 'about', 'reserve', 'hours', 'location'];
    var secs = ids.map(function (id) { return document.getElementById(id); });
    var lind = $('#liftind'), lastY = window.pageYOffset || 0, lastSec = -1, ticking = false, arrT = null;
    function track() {
      ticking = false;
      var y = window.innerHeight * 0.4, cur = 0;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= y) cur = i; });
      if (cur !== lastSec) {
        lastSec = cur;
        $$('[data-sec]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-sec') === ids[cur]); });
      }
      var sy = window.pageYOffset || 0;
      if (lind && Math.abs(sy - lastY) > 6 && !document.body.classList.contains('rung')) {
        lind.classList.remove('up', 'dn', 'both');
        lind.classList.add(sy > lastY ? 'dn' : 'up');
        clearTimeout(arrT);
        arrT = setTimeout(function () { lind.classList.remove('up', 'dn'); }, 700);
      }
      lastY = sy;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(track); } }, { passive: true });
    window.addEventListener('resize', track);
    track();

    /* reveals */
    var rvs = $$('.rv');
    function showAll() { rvs.forEach(function (n) { n.classList.add('in'); }); }
    if (reduced || !('IntersectionObserver' in window)) {
      showAll();
    } else {
      var rio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add('in');
          rio.unobserve(e.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      rvs.forEach(function (n) { rio.observe(n); });
    }
  }

  window.__nbReady = true;
})();
