/* Noche Buena x128: the magic show. Shared by the entrance and the home page. */
(function () {
  'use strict';

  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { /* one broken feature must not stop the rest */ } }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function setText(sel, val) { var el = $(sel); if (el && val) el.textContent = val; }

  /* ------------------------------------------------------------------ the trick */
  var SUITS = ['s-heart', 's-spade', 's-diamond', 's-club'];
  var busy = false;

  function burst(fx) {
    if (!fx) return;
    var n = 9, i;
    for (i = 0; i < n; i++) {
      var pk = document.createElement('i');
      var suit = SUITS[i % 4];
      var red = (suit === 's-heart' || suit === 's-diamond');
      pk.className = 'pk';
      pk.style.setProperty('--dx', Math.round((i - (n - 1) / 2) * 26 + (Math.random() * 16 - 8)) + 'px');
      pk.style.setProperty('--dy', -Math.round(70 + Math.random() * 60) + 'px');
      pk.style.setProperty('--rot', Math.round(Math.random() * 360 - 180) + 'deg');
      pk.style.setProperty('--dl', (i * 40) + 'ms');
      pk.innerHTML = '<svg class="pip ' + (red ? 'red' : 'blk') + '" aria-hidden="true"><use href="#' + suit + '"/></svg>';
      fx.appendChild(pk);
      pk.addEventListener('animationend', function (e) { if (e.target.parentNode) e.target.parentNode.removeChild(e.target); });
    }
  }

  function vanish(el, delay, fx, fy, dur) {
    el.style.setProperty('--fx', fx + 'px');
    el.style.setProperty('--fy', fy + 'px');
    el.style.setProperty('--vl', delay + 'ms');
    el.style.setProperty('--vd', dur + 'ms');
    el.classList.remove('vz');
    void el.offsetWidth;
    el.classList.add('vz');
  }

  function center(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function trick(hat) {
    var fx = $('[data-fx]');
    var targets = $$('.deal li');
    if (!targets.length) targets = $$('.pc');
    if (reduce) {
      var cap = $('[data-flagname]');
      if (cap) cap.textContent = 'Nine flags, one familia.';
      return;
    }
    if (busy) return;
    busy = true;
    hat.classList.remove('go');
    void hat.offsetWidth;
    hat.classList.add('go');
    burst(fx);
    var hc = center(hat);
    targets.forEach(function (el, i) {
      var c = center(el);
      vanish(el, i * 50, Math.round(hc.x - c.x), Math.round(hc.y - c.y), 1500);
    });
    setTimeout(function () {
      busy = false;
      hat.classList.remove('go');
      targets.forEach(function (el) { el.classList.remove('vz'); });
    }, 1500 + targets.length * 50 + 100);
  }

  safe(function () {
    var hat = $('[data-hat]');
    if (!hat) return;
    hat.addEventListener('click', function () { trick(hat); });
  });

  /* flags: tap one and it vanishes in a puff, then comes back */
  safe(function () {
    var cap = $('[data-flagname]');
    $$('[data-flag]').forEach(function (b) {
      var li = b.parentNode;
      b.addEventListener('click', function () {
        if (cap) cap.textContent = b.getAttribute('data-flag');
        if (reduce || busy) return;
        vanish(li, 0, 0, 0, 1100);
      });
      li.addEventListener('animationend', function (e) {
        if (e.target === li && e.animationName === 'vz') li.classList.remove('vz');
      });
    });
  });

  /* ------------------------------------------------------------------ countdown */
  function initCountdown() {
    var nums = {};
    $$('[data-cd-num]').forEach(function (n) { nums[n.getAttribute('data-cd-num')] = n; });
    var wrap = $('[data-cd-wrap]');
    var pre = $$('[data-cd-pre]');
    var msg = $$('[data-cd-msg]');
    var dateEls = $$('[data-open-date]');
    var open = Date.parse(NB.openingDate), close = Date.parse(NB.closingDate);

    if (!isNaN(open)) {
      var txt = '';
      try {
        txt = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
        }).format(new Date(open));
      } catch (e) { txt = ''; }
      dateEls.forEach(function (el) { el.textContent = txt; });
    }

    function setMsg(text) { msg.forEach(function (m) { m.textContent = text; m.hidden = !text; }); }
    function mode(showCount) {
      if (wrap) wrap.hidden = !showCount;
      pre.forEach(function (p) { p.hidden = !showCount; });
    }
    var timer = 0;
    function tick() {
      var now = Date.now();
      if (isNaN(open)) { mode(false); setMsg('Opening night coming soon'); return; }
      if (now < open) {
        var d = Math.floor((open - now) / 1000);
        var days = Math.floor(d / 86400), h = Math.floor(d % 86400 / 3600), m = Math.floor(d % 3600 / 60), sec = d % 60;
        if (nums.d) nums.d.textContent = pad(days);
        if (nums.h) nums.h.textContent = pad(h);
        if (nums.m) nums.m.textContent = pad(m);
        if (nums.s) nums.s.textContent = pad(sec);
        mode(true); setMsg('');
        return;
      }
      mode(false);
      if (!isNaN(close) && now >= close) { setMsg('See you next Navidad'); }
      else { setMsg('Now Open'); }
      if (timer) { clearInterval(timer); timer = 0; }
    }
    tick();
    if (!isNaN(open) && Date.now() < open) timer = setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------ reserve, inquire */
  function showSoon(a, fallbackScroll) {
    var host = a.parentNode, soon = host && host.querySelector('[data-soon]');
    if (soon) { soon.hidden = false; }
    else if (fallbackScroll) {
      var r = $('#reserve');
      if (r && r.scrollIntoView) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }
  }
  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) { a.setAttribute('href', url); a.removeAttribute('target'); }
      else if (a.getAttribute('data-reserve') === 'card') {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a, false); });
      } else { a.setAttribute('href', '#reserve'); }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a, true); });
      }
    });
    var list = $('[data-package-list]');
    if (list && NB.packageIncludes && NB.packageIncludes.length) {
      list.innerHTML = '';
      NB.packageIncludes.forEach(function (t) {
        var li = document.createElement('li'); li.textContent = t; list.appendChild(li);
      });
    }
  }

  /* ------------------------------------------------------------------ hours, location */
  function initHours() {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(t);
        if (h.day === today) { li.className = 'today'; var b = document.createElement('em'); b.textContent = 'Tonight'; li.appendChild(b); }
        list.appendChild(li);
      });
    }
    setText('[data-closed]', NB.closedLine);
  }
  function initLocation() {
    setText('[data-venue]', NB.venue);
    setText('[data-address]', NB.address);
    setText('[data-area]', NB.area);
    var maps = $('[data-maps]');
    if (maps) {
      if (NB.mapsQuery) {
        var q = encodeURIComponent(NB.mapsQuery);
        var a = $('[data-apple]', maps), g = $('[data-google]', maps);
        if (a) a.setAttribute('href', 'https://maps.apple.com/?q=' + q);
        if (g) g.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
        maps.hidden = false;
      } else { maps.hidden = true; }
    }
    var ig = $('[data-ig]');
    if (ig) {
      if (NB.instagram) { ig.setAttribute('href', 'https://instagram.com/' + NB.instagram); ig.hidden = false; }
      else ig.hidden = true;
    }
  }

  /* ------------------------------------------------------------------ dock highlight, reveal */
  function initDock() {
    var links = $$('[data-sec]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id;
        links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-sec') === id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['about', 'reserve', 'hours', 'location'].forEach(function (id) {
      var s = document.getElementById(id); if (s) io.observe(s);
    });
    var hero = document.getElementById('hero');
    if (hero) {
      new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) links.forEach(function (a) { a.classList.remove('on'); });
      }, { rootMargin: '-45% 0px -50% 0px' }).observe(hero);
    }
  }
  function initReveal() {
    var els = $$('.rv');
    function show(el) { el.classList.add('in'); }
    if (!('IntersectionObserver' in window)) { els.forEach(show); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  safe(initCountdown);
  safe(initReserve);
  safe(initHours);
  safe(initLocation);
  safe(initDock);
  safe(initReveal);

  /* splash: a flash of gold, then in we go */
  safe(function () {
    var enter = $('[data-enter]');
    if (!enter) return;
    enter.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      root.classList.add('opening');
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 300);
    });
    window.addEventListener('pageshow', function () { root.classList.remove('opening'); });
  });

  /* loops pause when the tab is hidden */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  clearTimeout(window.__nbT);
})();
