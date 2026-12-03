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
    if (!wrap) return;
    var state = $('[data-cd-state]');
    var dateEl = $('[data-cd-date]');
    var kicker = $('.cd-k');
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
        li.className = 'plate' + (row.day === todayName ? ' today' : '');
        var a = doc.createElement('span'); a.className = 'd'; a.textContent = row.day;
        var b = doc.createElement('b'); b.textContent = row.time;
        li.appendChild(a); li.appendChild(b);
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

    function soonMsg(el) {
      var card = el.closest ? el.closest('[data-card]') : null;
      return card ? $('[data-soon]', card) : null;
    }
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
      var msg = soonMsg(a);
      if (msg) a.addEventListener('click', function (e) { e.preventDefault(); msg.hidden = false; });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry')); return; }
      var msg = soonMsg(a);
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
    window.addEventListener('resize', function () { if (window.innerWidth >= 820) set(false); });
  }

  /* ---------- reveals + drips ---------- */
  function initReveal() {
    var items = $$('[data-reveal], .dripbox');
    if (!items.length) return;
    if (!('IntersectionObserver' in window) || reduce) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    items.forEach(function (el) { io.observe(el); });
    setTimeout(function () { items.forEach(function (el) { el.classList.add('in'); }); }, 4000);
  }

  /* ---------- ambient cinnamon sugar ---------- */
  function initSugar() {
    var hosts = $$('[data-sugar]');
    if (!hosts.length || reduce) return;
    var colors = ['#ffe9a3', '#fff2dc', '#e3ab45', '#d2691e'];
    var narrow = window.innerWidth < 600;
    var n = narrow ? 22 : 40;
    hosts.forEach(function (host) {
      var frag = doc.createDocumentFragment();
      for (var i = 0; i < n; i++) {
        var d = doc.createElement('i');
        var size = 2 + Math.random() * 2.5;
        d.style.left = (Math.random() * 100).toFixed(1) + '%';
        d.style.width = d.style.height = size.toFixed(1) + 'px';
        d.style.background = colors[i % colors.length];
        d.style.animationDuration = (9 + Math.random() * 9).toFixed(1) + 's';
        d.style.animationDelay = (-Math.random() * 16).toFixed(1) + 's';
        d.style.setProperty('--dx', ((Math.random() * 2 - 1) * 30).toFixed(0) + 'px');
        frag.appendChild(d);
      }
      host.appendChild(frag);
    });
    doc.addEventListener('visibilitychange', function () {
      doc.documentElement.classList.toggle('paused', doc.hidden);
    });
  }

  /* ---------- signature: pour chocolate, dust sugar ---------- */
  var DUST = ['#ffe9a3', '#fff2dc', '#e3ab45', '#d2691e'];
  function dust(host, n, spread, drop) {
    if (reduce || !host || !host.animate) return;
    for (var i = 0; i < n; i++) {
      var p = doc.createElement('span');
      p.className = 'dust';
      p.style.background = DUST[i % DUST.length];
      var x = Math.random() * spread;
      p.style.left = x.toFixed(0) + 'px';
      host.appendChild(p);
      var sway = (Math.random() * 2 - 1) * 14;
      var a = p.animate([
        { transform: 'translate(0,-18px)', opacity: 0 },
        { transform: 'translate(' + (sway / 2) + 'px,' + (drop * 0.3) + 'px)', opacity: 1, offset: 0.25 },
        { transform: 'translate(' + sway + 'px,' + drop + 'px)', opacity: 0 }
      ], { duration: 700 + Math.random() * 600, delay: i * 35, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' });
      (function (el) { a.onfinish = function () { if (el.parentNode) el.parentNode.removeChild(el); }; })(p);
    }
  }

  function initCones() {
    var wrap = $('[data-cones]');
    if (!wrap) return;
    var cones = $$('[data-cone]', wrap);
    var status = $('[data-status]');
    var seen = {};
    var count = 0;
    var done = false;
    cones.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        var on = btn.classList.toggle('dipped');
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        var name = btn.getAttribute('data-name') || 'Churros';
        if (on) {
          var w = btn.offsetWidth || 100;
          dust(btn, 14, w - 4, 70);
          if (!seen[i]) { seen[i] = true; count++; }
          if (status) status.textContent = name + ': chocolate poured, sugar on top. ' + count + ' of ' + cones.length + '.';
          if (count === cones.length && !done) {
            done = true;
            if (status) status.textContent = 'Nine for nine. Feliz Navidad!';
            cones.forEach(function (c, k) {
              setTimeout(function () { dust(c, 8, (c.offsetWidth || 100) - 4, 90); }, k * 80);
            });
          }
        } else if (status) {
          status.textContent = name + ': wiped clean.';
        }
      });
    });
  }

  function initEnter() {
    var link = $('[data-enter]');
    if (!link) return;
    link.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0 || reduce) return;
      e.preventDefault();
      var href = link.getAttribute('href');
      link.style.transform = 'scale(.97)';
      setTimeout(function () { window.location.href = href; }, 160);
    });
  }

  function init() {
    initCountdown();
    initFacts();
    initMenu();
    initReveal();
    initSugar();
    initCones();
    initEnter();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
