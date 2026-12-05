/* Noche Buena y08: Gold papel picado. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function safe(fn) { try { fn(); } catch (e) { /* keep the page usable */ } }

  /* ---------- scroll reveals (once); runs first so content is never stuck hidden ---------- */
  safe(function () {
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
    setTimeout(function () { targets.forEach(function (t) { t.classList.add('in'); }); }, 6000);
  });

  /* ---------- countdown / status ---------- */
  safe(function () {
    var opens = Date.parse(NB.openingDate || '');
    var closes = Date.parse(NB.closingDate || '');
    var live = $('[data-cd-live]');
    var msg = $('[data-cd-msg]');
    var status = $('[data-status]');
    var dateEl = $('[data-open-date]');
    var cd = {};
    $$('[data-cd]').forEach(function (el) { cd[el.getAttribute('data-cd')] = el; });

    if (dateEl && !isNaN(opens)) {
      try {
        dateEl.textContent = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
          hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
        }).format(new Date(opens));
      } catch (e) { dateEl.hidden = true; }
    }

    function tick() {
      var now = Date.now();
      var state = 'before';
      if (!isNaN(opens) && now >= opens) state = 'open';
      if (!isNaN(closes) && now >= closes) state = 'closed';
      if (state === 'before') {
        var t = Math.max(0, Math.floor((opens - now) / 1000));
        var parts = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
        Object.keys(cd).forEach(function (k) { if (cd[k]) cd[k].textContent = pad(parts[k]); });
        if (live) live.hidden = false;
        if (msg) msg.hidden = true;
        if (status) status.hidden = true;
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
  });

  /* ---------- pause ambient loops when the tab is hidden ---------- */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* ---------- the garland: build the paper banners ---------- */
  var SEQ = ['gGold', 'gRed', 'gCream', 'gRed', 'gGold', 'gRuby', 'gCream', 'gRose'];
  function hash(i, s) { var x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }

  function build(ul, idx) {
    var pw = parseFloat(getComputedStyle(ul).getPropertyValue('--pw')) || 40;
    var w = ul.clientWidth;
    if (!w) return;
    var n = Math.max(3, Math.floor((w - 20) / (pw * 1.3)));
    if (ul.getAttribute('data-n') === String(n)) return;
    ul.setAttribute('data-n', n);
    var off = parseInt(ul.getAttribute('data-pp-off'), 10) || 0;
    var html = '';
    for (var i = 0; i < n; i++) {
      var f = SEQ[(i + off) % SEQ.length];
      var sym = ((i + off) % 2) ? 'pp2' : 'pp';
      var a = (1.4 + hash(i, idx) * 1.8).toFixed(2);
      var d = (5.2 + hash(i, idx + 9) * 3).toFixed(2);
      var dl = (-hash(i, idx + 3) * 6).toFixed(2);
      var k = (0.5 + hash(i, idx + 5) * 0.6).toFixed(2);
      html += '<li class="hang" style="--k:' + k + ';--ad:' + (0.1 + i * 0.05).toFixed(2) + 's">' +
        '<div class="sw" style="--a:' + a + ';--d:' + d + 's;--dl:' + dl + 's">' +
        '<svg class="art pp-art" viewBox="0 0 60 73" aria-hidden="true" focusable="false"><use href="#' + sym + '" fill="url(#' + f + ')"/></svg>' +
        '</div></li>';
    }
    ul.innerHTML = html;
  }
  function buildAll() { $$('[data-pp]').forEach(function (ul, i) { safe(function () { build(ul, i + 1); }); }); }
  safe(buildAll);
  var rt = 0;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(buildAll, 200); });

  /* ---------- signature: wind and gusts through the paper ---------- */
  function swing(li, dir, strength, delay) {
    var art = $('.art', li);
    if (!art) return null;
    art.style.setProperty('--gd', (dir * strength).toFixed(2));
    art.style.setProperty('--gw', delay.toFixed(3) + 's');
    return art;
  }
  function restart(arts) {
    arts.forEach(function (a) { a.classList.remove('gust'); });
    if (arts[0]) void arts[0].offsetWidth;
    arts.forEach(function (a) { a.classList.add('gust'); });
  }
  function gustScope(scope, x, tappedString) {
    var strings = $$('.string', scope);
    var arts = [];
    strings.forEach(function (ul, si) {
      var ti = tappedString ? strings.indexOf(tappedString) : 0;
      var str = Math.max(0.35, 1 - 0.16 * Math.abs(si - ti));
      $$('.hang', ul).forEach(function (li) {
        var r = li.getBoundingClientRect();
        if (!r.width) return;
        var dx = r.left + r.width / 2 - x;
        var delay = Math.min(0.9, Math.abs(dx) / 900) + Math.abs(si - ti) * 0.06;
        var art = swing(li, dx >= 0 ? 1 : -1, str, delay);
        if (art) arts.push(art);
      });
    });
    restart(arts);
  }

  if (!reduce) {
    var wrapper = document;
    wrapper.addEventListener('animationend', function (e) {
      if (e.animationName === 'gust' && e.target && e.target.classList) e.target.classList.remove('gust');
    }, true);

    /* tap or click any string, banner or flag: a gust travels outward from the finger */
    document.addEventListener('pointerdown', function (e) {
      var s = e.target && e.target.closest ? e.target.closest('.string') : null;
      if (!s) return;
      var scope = s.closest('[data-garland]') || document;
      safe(function () { gustScope(scope, e.clientX, s); });
    });

    /* a mouse brushing past rattles single banners */
    var lastHover = null, lastT = 0;
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var li = e.target && e.target.closest ? e.target.closest('.hang') : null;
      if (!li) { lastHover = null; return; }
      if (li === lastHover) return;
      var now = Date.now();
      if (now - lastT < 120) return;
      lastHover = li; lastT = now;
      var r = li.getBoundingClientRect();
      var art = swing(li, e.clientX >= r.left + r.width / 2 ? -1 : 1, 0.7, 0);
      if (art) restart([art]);
    });

    /* scrolling is wind: the paper leans with the scroll speed, then settles */
    var strs = $$('.string');
    var wind = 0, target = 0, lastY = window.pageYOffset, running = false;
    function apply() {
      var v = wind.toFixed(2);
      strs.forEach(function (s) { s.style.setProperty('--wind', v); });
    }
    function step() {
      if (document.hidden) { running = false; return; }
      wind += (target - wind) * 0.12;
      target *= 0.9;
      apply();
      if (Math.abs(wind) < 0.03 && Math.abs(target) < 0.03) {
        wind = 0; target = 0; apply(); running = false; return;
      }
      requestAnimationFrame(step);
    }
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset;
      var dy = y - lastY; lastY = y;
      target = Math.max(-12, Math.min(12, dy * 0.5));
      if (!running) { running = true; requestAnimationFrame(step); }
    }, { passive: true });

    /* on arrival, one slow ripple crosses every string after the entrance settles */
    setTimeout(function () {
      var scope = $('[data-garland]');
      if (scope && $('.string', scope)) safe(function () { gustScope(scope, -100, null); });
      /* every other garland on the page ripples once when it scrolls into view */
    }, 1300);
  }

  /* ---------- home page only from here ---------- */
  if (!$('#hero')) return;

  safe(function () {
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
  });

  /* hours from config */
  safe(function () {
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
  });

  /* package perks from config */
  safe(function () {
    var pkg = $('[data-package]');
    if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
      pkg.innerHTML = '';
      NB.packageIncludes.forEach(function (p) {
        var li = document.createElement('li');
        li.textContent = p;
        pkg.appendChild(li);
      });
    }
  });

  /* location from config */
  safe(function () {
    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
    var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'), go = $('[data-google]');
      if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
      if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + q; go.hidden = false; }
    }
    if (NB.instagram) {
      var ig = $('[data-ig]'), igw = $('[data-ig-wrap]');
      if (ig && igw) { ig.href = 'https://instagram.com/' + NB.instagram; igw.hidden = false; }
    }
  });

  /* reserve links: same tab when NB.reserveUrl is set; otherwise a small inline note */
  safe(function () {
    var url = NB.reserveUrl || '';
    var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
    $$('[data-reserve]').forEach(function (a) { if (url) a.setAttribute('href', url); });
    $$('[data-inquire]').forEach(function (a) { if (mail) a.setAttribute('href', mail); });
    $$('.sheet [data-reserve], .sheet [data-inquire]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var go = a.hasAttribute('data-reserve') ? url : mail;
        if (go) return;
        e.preventDefault();
        var sh = a.closest('.sheet');
        var m = sh ? $('[data-msg]', sh) : null;
        if (m) m.hidden = false;
      });
    });
  });
})();
