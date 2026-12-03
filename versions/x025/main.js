(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- countdown ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function initCountdown() {
    var wrap = $('[data-cd]');
    var state = $('[data-cd-state]');
    var dateEl = $('[data-cd-date]');
    if (!wrap) return;
    var open = new Date(NB.openingDate);
    var close = new Date(NB.closingDate);
    var nums = {};
    $$('[data-cd-n]').forEach(function (el) { nums[el.getAttribute('data-cd-n')] = el; });
    if (dateEl && !isNaN(open)) {
      try {
        dateEl.textContent = 'Opening night: ' + new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
        }).format(open) + ' ET';
      } catch (e) { dateEl.textContent = ''; }
    }
    function tick() {
      var now = Date.now();
      var diff = open - now;
      var kicker = $('.paper-k');
      if (isNaN(open) || diff <= 0) {
        wrap.hidden = true;
        if (dateEl) dateEl.hidden = true;
        if (kicker) kicker.hidden = true;
        if (state) {
          state.hidden = false;
          state.textContent = (!isNaN(close) && now > close) ? 'See you next Navidad' : 'Now Open';
        }
        return;
      }
      var s = Math.floor(diff / 1000);
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      if (nums.d) nums.d.textContent = pad(d);
      if (nums.h) nums.h.textContent = pad(h);
      if (nums.m) nums.m.textContent = pad(m);
      if (nums.s) nums.s.textContent = pad(s);
    }
    tick();
    setInterval(function () { if (!doc.hidden) tick(); }, 1000);
  }

  /* ---------- facts from config ---------- */
  function initFacts() {
    var hours = $('[data-hours]');
    if (hours && NB.hours && NB.hours.length) {
      var todayName = '';
      try { todayName = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
      hours.innerHTML = '';
      NB.hours.forEach(function (row) {
        var li = doc.createElement('li');
        var a = doc.createElement('span'); a.textContent = row.day;
        var b = doc.createElement('b'); b.textContent = row.time;
        li.appendChild(a); li.appendChild(b);
        if (row.day === todayName) li.className = 'today';
        hours.appendChild(li);
      });
    }
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;
    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
    var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;

    var mapsWrap = $('[data-maps-wrap]');
    if (mapsWrap && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'); if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
      var go = $('[data-google]'); if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      mapsWrap.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }

    function soon(el) {
      var card = el.closest ? el.closest('[data-card]') : null;
      var msg = card ? $('[data-soon]', card) : null;
      return msg;
    }
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
      var msg = soon(a);
      if (msg) a.addEventListener('click', function (e) { e.preventDefault(); msg.hidden = false; });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry')); return; }
      var msg = soon(a);
      if (msg) a.addEventListener('click', function (e) { e.preventDefault(); msg.hidden = false; });
    });
  }

  /* ---------- menu ---------- */
  function initMenu() {
    var btn = $('[data-burger]');
    var menu = $('#menu');
    if (!btn || !menu) return;
    function set(open) {
      menu.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function () { set(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var items = $$('[data-reveal]');
    if (!items.length) return;
    if (!('IntersectionObserver' in window) || reduce) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
    setTimeout(function () { items.forEach(function (el) { el.classList.add('in'); }); }, 4000);
  }

  /* ---------- sweets spill ---------- */
  var SYMS = [['sw1', '0 0 20 20'], ['sw2', '0 0 34 20'], ['sw3', '0 0 20 20'], ['sw1', '0 0 20 20']];
  function spill(host, n) {
    if (reduce || !host || !host.animate) return;
    for (var i = 0; i < n; i++) {
      var sym = SYMS[Math.floor(Math.random() * SYMS.length)];
      var s = doc.createElement('span');
      s.className = 'spill';
      s.innerHTML = '<svg viewBox="' + sym[1] + '" aria-hidden="true"><use href="#' + sym[0] + '"></use></svg>';
      host.appendChild(s);
      var dx = (Math.random() * 2 - 1) * 46;
      var up = -(26 + Math.random() * 44);
      var fall = 40 + Math.random() * 40;
      var rot = (Math.random() * 2 - 1) * 360;
      var anim = s.animate([
        { transform: 'translate(-50%,0) scale(.7) rotate(0deg)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + dx * 0.7 + 'px),' + up + 'px) scale(1) rotate(' + rot * 0.5 + 'deg)', opacity: 1, offset: 0.4 },
        { transform: 'translate(calc(-50% + ' + dx * 1.2 + 'px),' + fall + 'px) scale(1) rotate(' + rot + 'deg)', opacity: 0 }
      ], { duration: 850 + Math.random() * 450, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards', delay: i * 28 });
      (function (el) { anim.onfinish = function () { if (el.parentNode) el.parentNode.removeChild(el); }; })(s);
    }
  }

  /* ---------- signature: the jars ---------- */
  function initJars() {
    var wrap = $('[data-jars]');
    if (!wrap) return;
    var jars = $$('[data-jar]', wrap);
    var status = $('[data-jar-status]');
    var seen = {};
    var count = 0;
    var finished = false;
    jars.forEach(function (jar, i) {
      jar.addEventListener('click', function () {
        var isOpen = jar.classList.toggle('open');
        jar.setAttribute('aria-pressed', isOpen ? 'true' : 'false');
        var name = jar.getAttribute('data-name') || 'Jar';
        if (isOpen) {
          spill(jar, 8);
          if (!seen[i]) { seen[i] = true; count++; }
          if (status) status.textContent = name + '. ' + count + ' of ' + jars.length + ' jars opened.';
          if (count === jars.length && !finished) {
            finished = true;
            if (status) status.textContent = 'Feliz Navidad! All nine jars are open.';
            jars.forEach(function (j, k) { setTimeout(function () { spill(j, 5); }, k * 90); });
          }
        } else if (status) {
          status.textContent = name + ' jar closed.';
        }
      });
    });
  }

  /* ---------- splash: the big lid ---------- */
  function initEnter() {
    var link = $('[data-enter]');
    var jar = $('[data-bigjar]');
    if (!link || !jar) return;
    link.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0 || reduce) return;
      e.preventDefault();
      var href = link.getAttribute('href');
      jar.classList.add('open');
      spill(jar, 12);
      setTimeout(function () { window.location.href = href; }, 420);
    });
  }

  function init() {
    initCountdown();
    initFacts();
    initMenu();
    initReveal();
    initJars();
    initEnter();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
