/* Noche Buena w18 : El Piano. Shared by the entrance and home pages. */
(function () {
  'use strict';

  var NB = window.NB || {};
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var EASE = 'cubic-bezier(.23,1,.32,1)';
  var MONTUNO = [7, 9, 11, 9, 10, 12, 13, 12, 8, 10, 12, 10, 11, 9, 7, 9]; // rail key indexes, 16 steps
  var SEMI = [0, 2, 4, 5, 7, 9, 11, 12, 14];
  var NOTE_Q = '<svg width="14" height="28" viewBox="0 0 14 28" aria-hidden="true"><ellipse cx="5" cy="22" rx="5" ry="3.6" transform="rotate(-20 5 22)" fill="currentColor"/><path d="M9.6 21V2" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>';
  var NOTE_E = '<svg width="18" height="28" viewBox="0 0 18 28" aria-hidden="true"><ellipse cx="5" cy="22" rx="5" ry="3.6" transform="rotate(-20 5 22)" fill="currentColor"/><path d="M9.6 21V2C12 7 17 9 15 15" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function anim(el, kf, opt) {
    try { if (el && el.animate) { return el.animate(kf, opt); } } catch (e) { /* ignore */ }
    return null;
  }

  /* ---------- sound (only on a direct tap) ---------- */
  var actx = null;
  function tone(i) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { return; }
      if (!actx) { actx = new AC(); }
      if (actx.state === 'suspended') { actx.resume(); }
      var f = 261.63 * Math.pow(2, SEMI[((i % 9) + 9) % 9] / 12);
      var t = actx.currentTime;
      var master = actx.createGain();
      master.gain.setValueAtTime(0.0001, t);
      master.gain.exponentialRampToValueAtTime(0.22, t + 0.012);
      master.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
      master.connect(actx.destination);
      [[f, 'triangle', 1], [f * 2, 'sine', 0.35], [f * 3, 'sine', 0.1]].forEach(function (p) {
        var o = actx.createOscillator();
        var g = actx.createGain();
        o.type = p[1];
        o.frequency.value = p[0];
        g.gain.value = p[2];
        o.connect(g);
        g.connect(master);
        o.start(t);
        o.stop(t + 1.6);
      });
    } catch (e) { /* audio is optional */ }
  }

  /* ---------- the strike: hammer, strings, key, flag ---------- */
  function hit(p) {
    anim(p.ham, [{ transform: 'translateY(0)' }, { transform: 'translateY(-' + p.travel + 'px)', offset: 0.28 }, { transform: 'translateY(0)' }], { duration: 420, easing: EASE });
    (p.strs || []).forEach(function (s, k) {
      anim(s, [{ transform: 'scaleX(1)', opacity: 0.9 }, { transform: 'scaleX(2.8)', opacity: 1, offset: 0.12 }, { transform: 'scaleX(1.4)', opacity: 1, offset: 0.45 }, { transform: 'scaleX(1)', opacity: 0.9 }], { duration: 700, delay: k * 18, easing: 'ease-out' });
    });
    anim(p.glow, [{ opacity: 0.95 }, { opacity: 0 }], { duration: 520, easing: 'ease-out' });
    anim(p.key, [{ transform: 'translateY(0)' }, { transform: 'translateY(5px)', offset: 0.3 }, { transform: 'translateY(0)' }], { duration: 260, easing: EASE });
    anim(p.flag, [{ transform: 'translateY(0)' }, { transform: 'translateY(3px)', offset: 0.3 }, { transform: 'translateY(0)' }], { duration: 300, easing: EASE });
  }

  /* ---------- notes floating off the staff ---------- */
  function floatNote(layer, x, y) {
    if (!layer || reduced) { return; }
    var w = layer.clientWidth || 300;
    var el = document.createElement('div');
    el.className = 'fn';
    el.innerHTML = Math.random() < 0.5 ? NOTE_Q : NOTE_E;
    el.style.left = Math.max(4, Math.min(w - 24, x)) + 'px';
    el.style.top = y + 'px';
    while (layer.children.length > 22) { layer.removeChild(layer.firstChild); }
    layer.appendChild(el);
    var dx = (Math.random() * 44 - 22);
    var rise = 90 + Math.random() * 70;
    var a = anim(el, [
      { opacity: 0, transform: 'translate(0,0) rotate(0deg)' },
      { opacity: 1, offset: 0.15 },
      { opacity: 0, transform: 'translate(' + dx + 'px,-' + rise + 'px) rotate(' + (dx * 0.8) + 'deg)' }
    ], { duration: 1800 + Math.random() * 800, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' });
    if (a) {
      a.onfinish = function () { if (el.parentNode) { el.parentNode.removeChild(el); } };
    } else if (el.parentNode) {
      el.parentNode.removeChild(el);
    }
  }

  /* ---------- a row of white keys (strip and rail) ---------- */
  function makeKeys(host, n) {
    var wrap = document.createElement('div');
    wrap.className = 'rkw';
    var keys = [];
    for (var i = 0; i < n; i++) {
      var k = document.createElement('div');
      k.className = 'rk';
      var g = document.createElement('i');
      k.appendChild(g);
      wrap.appendChild(k);
      keys.push({ el: k, glow: g });
    }
    for (var j = 0; j < n - 1; j++) {
      if ([0, 1, 3, 4, 5].indexOf(j % 7) > -1) {
        var b = document.createElement('i');
        b.className = 'rbk';
        b.style.left = ((j + 1) / n * 100) + '%';
        wrap.appendChild(b);
      }
    }
    host.appendChild(wrap);
    return keys;
  }
  function pressRk(rk) {
    if (!rk) { return; }
    anim(rk.el, [{ transform: 'translateY(0)' }, { transform: 'translateY(3px)', offset: 0.3 }, { transform: 'translateY(0)' }], { duration: 260, easing: EASE });
    anim(rk.glow, [{ opacity: 0.9 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
  }

  /* ---------- opening night phase ---------- */
  function phase() {
    var open = Date.parse(NB.openingDate);
    var close = Date.parse(NB.closingDate);
    var now = Date.now();
    if (!isFinite(open)) { return { s: 'tbd' }; }
    if (now < open) { return { s: 'before', left: open - now, open: open }; }
    if (!isFinite(close) || now < close) { return { s: 'open' }; }
    return { s: 'after' };
  }
  function fmtOpen(ms) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(ms)) + ' ET';
    } catch (e) { return ''; }
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- splash ---------- */
  function initSplash() {
    var root = $('[data-cd]');
    var strip = $('[data-strip]');
    var snotes = $('[data-snotes]');
    if (!root && !strip) { return; }

    var label = $('[data-cd-label]');
    var date = $('[data-cd-date]');
    var tiles = $('[data-cd-tiles]');
    var units = {};
    ['d', 'h', 'm', 's'].forEach(function (u) { units[u] = $('[data-u="' + u + '"]'); });
    var cks = $$('.ck');
    var last = { d: -1, h: -1, m: -1, s: -1 };

    function ckHit(i, sound) {
      var c = cks[i];
      if (!c) { return; }
      hit({ ham: $('.ham', c), strs: $$('.str', c), glow: $('.glow', c), key: $('.ck-key', c), travel: 18 });
      if (sound) { tone([0, 2, 4, 7][i]); }
      if (snotes) {
        var r = c.getBoundingClientRect();
        var s = snotes.getBoundingClientRect();
        floatNote(snotes, r.left - s.left + r.width / 2 - 6, r.top - s.top + 20);
      }
    }
    cks.forEach(function (c, i) {
      c.addEventListener('click', function () { ckHit(i, true); });
    });

    function tick() {
      var p = phase();
      if (p.s === 'before') {
        var t = Math.floor(p.left / 1000);
        var v = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
        ['d', 'h', 'm', 's'].forEach(function (u, i) {
          if (units[u]) { units[u].textContent = pad(v[u]); }
          if (last[u] !== v[u] && last[u] !== -1 && (u === 's' || last.s !== -1)) {
            if (u !== 's' || !reduced) { ckHit(i, false); }
          }
          last[u] = v[u];
        });
        if (label) { label.textContent = 'Opening Night'; }
        if (date) { date.textContent = fmtOpen(p.open) || 'Opening night coming soon'; }
        if (tiles) { tiles.hidden = false; }
      } else {
        if (tiles) { tiles.hidden = true; }
        if (label) { label.textContent = p.s === 'open' ? 'Now Open' : (p.s === 'after' ? 'See you next Navidad' : 'Opening Night'); }
        if (date) { date.textContent = p.s === 'open' ? 'Thursday to Sunday. Come in.' : (p.s === 'after' ? 'Thank you, familia.' : 'Opening night coming soon'); }
      }
    }
    tick();
    setInterval(function () { if (!document.hidden) { tick(); } }, 1000);

    if (strip) {
      var keys = makeKeys(strip, 14);
      var step = 0;
      if (!reduced) {
        setInterval(function () {
          if (document.hidden) { return; }
          var r = MONTUNO[step % 16];
          pressRk(keys[r]);
          if (step % 2 === 0 && snotes) {
            floatNote(snotes, (r + 0.5) / 14 * (snotes.clientWidth || 300) - 6, (snotes.clientHeight || 600) - 70);
          }
          step++;
        }, 260);
      }
    }
  }

  /* ---------- home ---------- */
  function initHome() {
    if (!$('#hero')) { return; }

    /* menu */
    var burger = $('[data-menu]');
    var panel = $('[data-panel]');
    function setMenu(open) {
      if (!burger || !panel) { return; }
      panel.hidden = !open;
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    if (burger && panel) {
      burger.addEventListener('click', function () { setMenu(panel.hidden); });
      $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); } });
    }

    /* reveal on scroll */
    var rvs = $$('.rv');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
      rvs.forEach(function (el) { io.observe(el); });
    } else {
      rvs.forEach(function (el) { el.classList.add('in'); });
    }
    clearTimeout(window.__nbFs);

    /* reserve + inquire buttons */
    function showSoon(btn) {
      var id = btn.getAttribute('data-soon');
      var box = id ? document.getElementById(id) : null;
      if (box) { box.hidden = false; }
    }
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) {
        a.setAttribute('href', NB.reserveUrl);
        a.removeAttribute('target');
      } else if (a.getAttribute('data-soon')) {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: large party inquiry'));
      } else {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });

    /* hours */
    var hh = $('[data-hours]');
    if (hh && NB.hours && NB.hours.length) {
      NB.hours.forEach(function (h) {
        var d = document.createElement('div');
        d.className = 'm';
        var b = document.createElement('b');
        b.textContent = h.day;
        var s = document.createElement('span');
        s.textContent = h.time;
        d.appendChild(b);
        d.appendChild(s);
        hh.appendChild(d);
      });
    }
    var closed = $('[data-closed] span');
    if (closed && NB.closedLine) { closed.textContent = NB.closedLine; }

    /* location */
    var venue = $('[data-venue]');
    if (venue && NB.venue) { venue.textContent = NB.venue; }
    var addr = $('[data-address]');
    if (addr && NB.address) { addr.textContent = NB.address; }
    var area = $('[data-area]');
    if (area && NB.area) { area.textContent = NB.area; }
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      [['Apple Maps', 'https://maps.apple.com/?q=' + q], ['Google Maps', 'https://www.google.com/maps/search/?api=1&query=' + q]].forEach(function (m) {
        var a = document.createElement('a');
        a.className = 'btn btn-ghost';
        a.href = m[1];
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = m[0];
        maps.appendChild(a);
      });
      maps.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      var l = document.createElement('a');
      l.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
      l.target = '_blank';
      l.rel = 'noopener';
      l.textContent = 'Instagram';
      ig.appendChild(l);
      ig.hidden = false;
    }

    /* status line */
    var st = $('[data-status]');
    if (st) {
      var p = phase();
      if (p.s === 'before') { st.textContent = 'Opening night: ' + fmtOpen(p.open); }
      else if (p.s === 'open') { st.textContent = 'Now Open'; }
      else if (p.s === 'after') { st.textContent = 'See you next Navidad'; }
    }

    /* the hero piano */
    var piano = $('[data-piano]');
    var heroVis = true;
    var press = function () {};
    if (piano) {
      var cols = $$('.bed .col', piano);
      var fls = $$('.fl', piano);
      var keys = $$('.keys .key', piano);
      var cap = $('[data-cap]', piano);
      var frame = $('.piano-frame', piano);
      var wrap = $('[data-wrap]', piano);
      var layer = document.createElement('div');
      layer.setAttribute('aria-hidden', 'true');
      layer.style.cssText = 'position:absolute;left:0;right:0;top:-120px;height:210px;overflow:hidden;pointer-events:none;z-index:3';
      if (frame) { frame.appendChild(layer); }

      press = function (i, o) {
        o = o || {};
        var c = cols[i];
        if (!c) { return; }
        hit({ ham: $('.ham', c), strs: $$('.str', c), glow: $('.glow', c), key: keys[i], flag: fls[i], travel: 40 });
        floatNote(layer, (i + 0.5) / 9 * (layer.clientWidth || 360) - 6, 170);
        if (o.sound) { tone(i); }
        if (o.cap && cap && fls[i]) { cap.textContent = fls[i].getAttribute('data-name'); }
      };

      var idxAt = function (e) {
        var r = wrap.getBoundingClientRect();
        var x = (e.clientX - r.left) / (r.width || 1);
        return Math.max(0, Math.min(8, Math.floor(x * 9)));
      };
      if (wrap) {
        var down = false;
        var lastI = -1;
        wrap.addEventListener('pointerdown', function (e) {
          down = true;
          lastI = idxAt(e);
          press(lastI, { sound: true, cap: true });
        });
        wrap.addEventListener('pointermove', function (e) {
          if (!down) { return; }
          var i = idxAt(e);
          if (i !== lastI) { lastI = i; press(i, { sound: true, cap: true }); }
        });
        var up = function () { down = false; lastI = -1; };
        wrap.addEventListener('pointerup', up);
        wrap.addEventListener('pointercancel', up);
        wrap.addEventListener('pointerleave', up);
        fls.forEach(function (b, i) {
          b.addEventListener('click', function (e) {
            if (e.detail === 0) { press(i, { sound: true, cap: true }); } // keyboard activation only
          });
        });
      }

      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { heroVis = es[0].isIntersecting; }).observe(piano);
      }

      if (!reduced) {
        setTimeout(function () {
          for (var i = 0; i < 9; i++) { (function (k) { setTimeout(function () { press(k); }, k * 90); })(i); }
        }, 1100);
      }
    }

    /* the rail keyboard: montuno as you scroll */
    var rail = $('[data-rail]');
    var rnotes = $('[data-rnotes]');
    if (rail && !reduced) {
      var rk = makeKeys(rail, 14);
      var step = 0;
      var acc = 0;
      var lastY = window.pageYOffset || 0;
      var ticking = false;
      var playStep = function () {
        var r = MONTUNO[step % 16];
        step++;
        pressRk(rk[r]);
        if (rnotes) { floatNote(rnotes, (r + 0.5) / 14 * (rnotes.clientWidth || 300) - 6, (rnotes.clientHeight || 240) - 24); }
        if (heroVis) { press(Math.round(r * 8 / 13)); }
      };
      window.addEventListener('scroll', function () {
        var y = window.pageYOffset || 0;
        acc += Math.abs(y - lastY);
        lastY = y;
        if (ticking) { return; }
        ticking = true;
        requestAnimationFrame(function () {
          ticking = false;
          var n = 0;
          while (acc >= 56 && n < 2) { acc -= 56; n++; playStep(); }
          if (acc > 200) { acc = 0; }
        });
      }, { passive: true });
    }
  }

  function init() {
    try { initSplash(); } catch (e) { document.documentElement.className += ' fs'; }
    try { initHome(); } catch (e2) { document.documentElement.className += ' fs'; }
    clearTimeout(window.__nbFs);
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
}());
