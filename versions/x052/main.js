/* Noche Buena x052: red mailbox. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var root = document.documentElement;

  /* ---- countdown ---- */
  var wraps = $$('[data-cd-wrap]');
  if (wraps.length && NB.openingDate) {
    var opens = new Date(NB.openingDate).getTime();
    var closes = new Date(NB.closingDate || NB.openingDate).getTime();
    var dateText = '';
    try {
      dateText = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(opens));
    } catch (e) { dateText = ''; }
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    var setCd = function (k, v) { $$('[data-cd="' + k + '"]').forEach(function (el) { el.textContent = v; }); };
    var tick = function () {
      var now = Date.now(), state, msg;
      if (now < opens) {
        state = 'before';
        var t = Math.floor((opens - now) / 1000);
        setCd('d', String(Math.floor(t / 86400)));
        setCd('h', pad(Math.floor(t % 86400 / 3600)));
        setCd('m', pad(Math.floor(t % 3600 / 60)));
        setCd('s', pad(t % 60));
        msg = 'Opening night' + (dateText ? ' · ' + dateText : '');
      } else if (now < closes) {
        state = 'open'; msg = 'Now Open';
      } else {
        state = 'closed'; msg = 'See you next Navidad';
      }
      wraps.forEach(function (w) {
        w.setAttribute('data-state', state);
        var m = $('[data-cd-msg]', w);
        if (m) m.textContent = msg;
      });
    };
    tick();
    var timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { clearInterval(timer); timer = null; }
      else if (!timer) { tick(); timer = setInterval(tick, 1000); }
    });
  }

  /* ---- reserve buttons ---- */
  var url = NB.reserveUrl || '';
  $$('[data-reserve]').forEach(function (a) { if (url) a.setAttribute('href', url); });
  if (!url) {
    $$('[data-needs-url]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var s = a.parentNode && $('[data-soon]', a.parentNode);
        if (s) s.hidden = false;
      });
    });
  }
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: party inquiry'));
  });

  /* ---- facts from config ---- */
  var hoursEl = $('[data-hours]');
  if (hoursEl && Array.isArray(NB.hours) && NB.hours.length) {
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.textContent = h.day;
      var b = document.createElement('b'); b.textContent = h.time;
      li.appendChild(a); li.appendChild(b); hoursEl.appendChild(li);
    });
  }
  var closedEl = $('[data-closed]');
  if (closedEl && NB.closedLine) closedEl.textContent = NB.closedLine;
  var pk = $('[data-package-list]');
  if (pk && Array.isArray(NB.packageIncludes) && NB.packageIncludes.length) {
    pk.innerHTML = '';
    NB.packageIncludes.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; pk.appendChild(li); });
  }
  var v = $('[data-venue]'), ad = $('[data-address]'), ar = $('[data-area]');
  if (v && NB.venue) v.textContent = NB.venue;
  if (ad && NB.address) ad.textContent = NB.address;
  if (ar && NB.area) ar.textContent = NB.area;
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go = $('[data-google]');
    if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
    if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }

  /* ---- menu ---- */
  var btn = $('[data-menu-btn]'), panel = $('[data-menu]');
  if (btn && panel) {
    var setMenu = function (open) {
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    btn.addEventListener('click', function () { setMenu(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---- scroll reveals ---- */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window && rvs.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- signature: post a letter to the Three Kings ---- */
  var form = $('[data-carta]'), box = $('[data-box]'), reply = $('[data-reply]');
  if (form && box && reply) {
    var envStamp = $('[data-env-stamp]'), wishEl = $('#wish'), postBtn = $('[data-post]');
    var txt = $('[data-reply-text]'), again = $('[data-again]'), busy = false, timers = [];
    var later = function (fn, ms) { timers.push(setTimeout(fn, reduce ? 0 : ms)); };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      busy = true;
      var wish = ((wishEl && wishEl.value) || '').replace(/\s+/g, ' ').trim() || 'a table full of familia';
      var chosen = $('input[name="stamp"]:checked', form);
      var img = chosen && chosen.parentNode && $('img', chosen.parentNode);
      if (img && envStamp) envStamp.setAttribute('src', img.getAttribute('src'));
      if (postBtn) postBtn.disabled = true;
      reply.hidden = true;
      box.classList.remove('thunk');
      box.classList.add('posting');
      later(function () { box.classList.add('thunk'); }, 1150);
      later(function () {
        box.classList.remove('posting');
        if (txt) txt.textContent = '“' + wish + '” is in the box and on its way to Oriente. The Kings read every letter. Leave a little water out for the camels, and come celebrate with us.';
        reply.hidden = false;
        if (reply.scrollIntoView) reply.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      }, 1700);
    });
    if (again) again.addEventListener('click', function () {
      timers.forEach(clearTimeout); timers = [];
      reply.hidden = true; busy = false;
      if (postBtn) postBtn.disabled = false;
      if (wishEl) { wishEl.value = ''; wishEl.focus(); }
      box.classList.remove('thunk', 'posting');
    });
  }

  /* failsafe: if reveals never fire, show everything */
  setTimeout(function () {
    if (rvs.some(function (el) { return !el.classList.contains('in') && el.getBoundingClientRect().top < window.innerHeight; })) {
      root.classList.add('show-all');
    }
  }, 3000);
})();
