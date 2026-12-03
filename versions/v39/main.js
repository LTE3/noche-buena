/* Noche Buena v39: the press. Ink layers register one colour at a time, dots pulse, taps knock a plate out. */
(function () {
  'use strict';
  var root = document.documentElement;
  var NB = window.NB || {};
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var page = document.body.getAttribute('data-page');

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* ---- layered headings: three plates of the same words ---- */
  function buildInk(el) {
    var html = el.innerHTML;
    var text = el.textContent.replace(/\s+/g, ' ').trim();
    var out = '<span class="sr">' + text + '</span>';
    ['k1', 'k2', 'k3'].forEach(function (k) {
      out += '<span class="ink ' + k + '" aria-hidden="true">' + html + '</span>';
    });
    el.innerHTML = out;
    el.classList.add('reg', 'inkgrid');
  }

  /* ---- art: each plate is its own shape from the sprite ---- */
  function buildArt(el) {
    var ids = (el.getAttribute('data-art') || '').split(/\s+/).filter(Boolean);
    var out = '';
    ids.forEach(function (id, i) {
      out += '<svg class="ink k' + (i + 1) + '" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><use href="#' + id + '" width="100" height="100"/></svg>';
    });
    el.innerHTML = out;
    el.classList.add('art', 'reg');
  }

  /* ---- halftone field, three bands that pulse out of phase ---- */
  function buildHT(el) {
    var cols = +el.getAttribute('data-cols') || 14;
    var rows = +el.getAttribute('data-rows') || 14;
    var mode = el.getAttribute('data-ht') || 'radial';
    var cxA = el.getAttribute('data-cx'), cyA = el.getAttribute('data-cy');
    var cx = cxA === null ? 0.5 : +cxA, cy = cyA === null ? 0.5 : +cyA;
    var reach = +el.getAttribute('data-reach') || 0.75;
    var S = 14;
    var W = cols * S + S / 2, H = rows * S * 0.866 + S;
    var g = ['', '', ''];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var x = c * S + S / 2 + (r % 2 ? S / 2 : 0);
        var y = r * S * 0.866 + S / 2;
        var f;
        if (mode === 'radial') {
          var dx = x / W - cx, dy = y / H - cy;
          f = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / reach);
        } else {
          f = x / W;
        }
        var rad = f * S * 0.52;
        if (rad < 0.9) continue;
        var band = f < 0.34 ? 0 : (f < 0.67 ? 1 : 2);
        g[band] += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + rad.toFixed(2) + '" fill="currentColor"/>';
      }
    }
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H.toFixed(1) + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><g>' + g[0] + '</g><g>' + g[1] + '</g><g>' + g[2] + '</g></svg>';
  }

  /* ---- facts ---- */
  var openT = new Date(NB.openingDate).getTime();
  var closeT = new Date(NB.closingDate).getTime();
  function phase() {
    var n = Date.now();
    if (isNaN(openT) || n < openT) return 'before';
    if (isNaN(closeT) || n < closeT) return 'open';
    return 'after';
  }
  function fmt(opts) {
    try {
      opts.timeZone = 'America/New_York';
      return new Intl.DateTimeFormat('en-US', opts).format(new Date(openT));
    } catch (e) { return ''; }
  }

  function buildHours() {
    var list = $('#hoursList');
    if (!list || !NB.hours) return;
    list.innerHTML = '';
    NB.hours.forEach(function (h, i) {
      var li = document.createElement('li');
      li.className = 'row reg';
      li.style.setProperty('--d', (i * 0.08) + 's');
      li.innerHTML = '<i class="ink k2 band" aria-hidden="true"></i><i class="ink k3 band2" aria-hidden="true"></i><span class="d"></span><span class="t"></span>';
      $('.d', li).textContent = h.day;
      $('.t', li).textContent = h.time;
      list.appendChild(li);
    });
    var cl = $('#closedLine');
    if (cl) cl.textContent = NB.closedLine || '';
  }

  function buildLocation() {
    var v = $('#venue'), a = $('#addr'), ar = $('#area');
    if (v) { if (NB.venue) { v.textContent = NB.venue; } else { v.hidden = true; } }
    if (a && NB.address) a.textContent = NB.address;
    if (ar && NB.area) ar.textContent = NB.area;
    var btns = $('#mapBtns');
    if (btns && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('#mapApple'), go = $('#mapGoogle');
      if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
      if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      btns.hidden = false;
    }
    var ig = $('#igLink');
    if (ig && NB.instagram) {
      ig.href = 'https://www.instagram.com/' + encodeURIComponent(NB.instagram);
      ig.hidden = false;
    }
  }

  /* ---- countdown / status ---- */
  var timer = null;
  function setText(sel, t) { var e = $(sel); if (e) e.textContent = t; }
  function tick() {
    var ph = phase();
    if (page === 'splash') {
      var wrap = $('#cdWrap'), msg = $('#statusMsg');
      if (ph === 'before') {
        var diff = Math.max(0, Math.floor((openT - Date.now()) / 1000));
        var vals = { d: Math.floor(diff / 86400), h: Math.floor(diff % 86400 / 3600), m: Math.floor(diff % 3600 / 60), s: diff % 60 };
        Object.keys(vals).forEach(function (k) {
          var e = $('[data-cd="' + k + '"]');
          if (e) e.textContent = (vals[k] < 10 ? '0' : '') + vals[k];
        });
        if (wrap) wrap.hidden = false;
        if (msg) msg.hidden = true;
        var ds = fmt({ weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
        if (ds) setText('#openDate', ds);
      } else {
        if (wrap) wrap.hidden = true;
        if (msg) { msg.hidden = false; msg.textContent = ph === 'open' ? 'Now Open' : 'See you next Navidad'; }
        setText('#openDate', ph === 'open' ? 'La casa is open' : 'Feliz Navidad');
      }
    } else {
      if (ph === 'before') setText('#openStatus', 'Opening ' + fmt({ month: 'short', day: 'numeric' }));
      else setText('#openStatus', ph === 'open' ? 'Now Open' : 'See you next Navidad');
    }
  }
  function startClock() {
    tick();
    if (timer) clearInterval(timer);
    if (page === 'splash') timer = setInterval(tick, 1000);
  }

  /* ---- knock a plate out of register ---- */
  function knock(el) {
    if (reduced) return;
    var now = Date.now();
    if (el._kt && now - el._kt < 600) return;
    el._kt = now;
    var layers = $$('.ink', el).filter(function (i) { return i.closest('.reg') === el; });
    if (!layers.length) return;
    var l = layers[Math.floor(Math.random() * layers.length)];
    var sx = Math.random() < 0.5 ? -1 : 1, sy = Math.random() < 0.5 ? -1 : 1;
    l.classList.add('kn');
    l.style.setProperty('--kx', 'calc(var(--o) * ' + (sx * (2.5 + Math.random() * 3)).toFixed(2) + ')');
    l.style.setProperty('--ky', 'calc(var(--o) * ' + (sy * (2 + Math.random() * 3)).toFixed(2) + ')');
    setTimeout(function () {
      l.classList.remove('kn');
      l.style.removeProperty('--kx');
      l.style.removeProperty('--ky');
    }, 700);
  }

  /* ---- reserve and inquire buttons ---- */
  function scrollToId(id) {
    var el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  function wireActions() {
    $$('[data-act]').forEach(function (el) {
      var act = el.getAttribute('data-act');
      if (act === 'enter') return;
      if (act === 'reserve') {
        if (NB.reserveUrl) { el.href = NB.reserveUrl; el.target = '_blank'; el.rel = 'noopener'; }
        return;
      }
      el.addEventListener('click', function () {
        if (act === 'table' || act === 'package') {
          if (NB.reserveUrl) { window.open(NB.reserveUrl, '_blank', 'noopener'); return; }
          var note = $('#soon-' + act);
          if (note) note.hidden = false;
        } else if (act === 'inquire') {
          if (NB.email) { window.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'); return; }
          var n = $('#soon-large');
          if (n) n.hidden = false;
          scrollToId('reserve');
        }
      });
    });
  }

  /* ---- menu ---- */
  function wireMenu() {
    var btn = $('#menuBtn'), panel = $('#menuPanel');
    if (!btn || !panel) return;
    var token = 0;
    function open() {
      token++;
      panel.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      requestAnimationFrame(function () { requestAnimationFrame(function () { panel.classList.add('open'); }); });
    }
    function close() {
      var t = ++token;
      btn.setAttribute('aria-expanded', 'false');
      panel.classList.remove('open');
      setTimeout(function () { if (t === token) panel.hidden = true; }, 230);
    }
    btn.addEventListener('click', function () {
      if (btn.getAttribute('aria-expanded') === 'true') close(); else open();
    });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { close(); btn.focus(); }
    });
    document.addEventListener('pointerdown', function (e) {
      if (btn.getAttribute('aria-expanded') === 'true' && !panel.contains(e.target) && !btn.contains(e.target)) close();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860 && btn.getAttribute('aria-expanded') === 'true') close();
    });
  }

  /* ---- flags ---- */
  function wireFlags() {
    var cap = $('#flagCap');
    $$('.stamp').forEach(function (s) {
      s.addEventListener('click', function () {
        if (!cap) return;
        cap.innerHTML = '';
        var b = document.createElement('b');
        b.textContent = s.getAttribute('data-name');
        cap.appendChild(b);
      });
    });
  }

  /* ---- init ---- */
  function init() {
    $$('[data-ink]').forEach(buildInk);
    $$('[data-art]').forEach(buildArt);
    $$('[data-ht]').forEach(buildHT);
    buildHours();
    buildLocation();
    wireActions();
    wireMenu();
    wireFlags();
    startClock();

    var regs = $$('.reg');
    regs.forEach(function (el) {
      el.addEventListener('pointerdown', function () { knock(el); });
      el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') knock(el); });
    });

    var rvs = $$('.rv');
    var targets = regs.concat(rvs);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var t = en.target;
          t.classList.add('in');
          io.unobserve(t);
          setTimeout(function () { t.classList.add('done'); }, 1800);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      targets.forEach(function (t) { io.observe(t); });

      var hts = $$('.ht');
      var io2 = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { en.target.classList.toggle('live', en.isIntersecting); });
      }, { threshold: 0 });
      hts.forEach(function (h) { io2.observe(h); });
    } else {
      targets.forEach(function (t) { t.classList.add('in', 'done'); });
      $$('.ht').forEach(function (h) { h.classList.add('live'); });
    }

    document.addEventListener('visibilitychange', function () {
      root.classList.toggle('paused', document.hidden);
      if (!document.hidden) tick();
    });

    root.classList.add('ready');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
