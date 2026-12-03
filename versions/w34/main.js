/* Noche Buena w34: La Panaderia. Vanilla JS, no build step. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------- drawings ---------- */
  // 64 x 46 pastries. Used small on the toothpicks and large in the glass case.
  function pastry(t, jew) {
    var s = '', k, a, x, y;
    if (t === 0) { // ring-shaped kings cake with red jewels
      jew = jew || 6;
      s += '<ellipse cx="32" cy="42" rx="27" ry="3" fill="#000" opacity=".35"/>';
      s += '<ellipse cx="32" cy="27" rx="28" ry="16" fill="url(#gDough)"/>';
      s += '<ellipse cx="32" cy="25" rx="26" ry="14" fill="none" stroke="#fff3d6" stroke-width="2.4" stroke-dasharray="6 4" opacity=".85"/>';
      s += '<ellipse cx="32" cy="26" rx="11" ry="5.6" fill="#2a0a0c"/>';
      for (k = 0; k < jew; k++) {
        a = k / jew * Math.PI * 2 + .3;
        x = 32 + 19.5 * Math.cos(a); y = 26 + 10.3 * Math.sin(a);
        s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.9" fill="' + (k % 2 ? '#e3ab3a' : 'url(#gJam)') + '" stroke="#ffd97f" stroke-width=".6"/>';
      }
    } else if (t === 1) { // fried dough balls
      s += '<ellipse cx="32" cy="43" rx="26" ry="3" fill="#000" opacity=".35"/>';
      s += '<circle cx="19" cy="31" r="13" fill="url(#gDough)"/><circle cx="45" cy="31" r="13" fill="url(#gDough)"/><circle cx="32" cy="19" r="13" fill="url(#gDough)"/>';
      s += '<g fill="#fffaf0" opacity=".9"><circle cx="15" cy="27" r="1.4"/><circle cx="24" cy="34" r="1.2"/><circle cx="42" cy="26" r="1.4"/><circle cx="49" cy="34" r="1.2"/><circle cx="29" cy="14" r="1.4"/><circle cx="36" cy="22" r="1.2"/></g>';
    } else if (t === 2) { // sugar-dusted shortbread discs
      s += '<ellipse cx="32" cy="43" rx="26" ry="3" fill="#000" opacity=".35"/>';
      s += '<path d="M6 34v-6h52v6c0 5-12 8-26 8S6 39 6 34z" fill="#ead2a2"/>';
      s += '<ellipse cx="32" cy="28" rx="26" ry="9" fill="#fff6e3"/>';
      s += '<path d="M10 20v-5h44v5c0 4-10 7-22 7s-22-3-22-7z" fill="#ead2a2"/>';
      s += '<ellipse cx="32" cy="15" rx="22" ry="7.5" fill="#fffaf0"/>';
      s += '<ellipse cx="32" cy="14" rx="8" ry="2.6" fill="#b3121c" opacity=".85"/>';
    } else if (t === 3) { // turron bars
      s += '<ellipse cx="32" cy="43" rx="27" ry="3" fill="#000" opacity=".35"/>';
      s += '<rect x="5" y="20" width="50" height="21" rx="3" fill="#f2dcae"/>';
      s += '<path d="M9 20l8-9h44l-6 9z" fill="#fff6e3"/>';
      s += '<path d="M55 20l6-9v22l-6 8z" fill="#d7b878"/>';
      s += '<g fill="#b87636"><ellipse cx="14" cy="29" rx="3.6" ry="2.2" transform="rotate(-20 14 29)"/><ellipse cx="28" cy="34" rx="3.6" ry="2.2" transform="rotate(15 28 34)"/><ellipse cx="42" cy="28" rx="3.6" ry="2.2" transform="rotate(-8 42 28)"/><ellipse cx="22" cy="16" rx="3.2" ry="1.8"/><ellipse cx="42" cy="16" rx="3.2" ry="1.8"/></g>';
    } else { // jam-filled turnover
      s += '<ellipse cx="32" cy="43" rx="27" ry="3" fill="#000" opacity=".35"/>';
      s += '<path d="M3 38C8 6 56 6 61 38C48 29 16 29 3 38z" fill="url(#gDough)"/>';
      s += '<path d="M12 31C20 16 44 16 52 31" fill="none" stroke="url(#gJam)" stroke-width="5" stroke-linecap="round"/>';
      s += '<g fill="#fffaf0" opacity=".9"><circle cx="20" cy="20" r="1.3"/><circle cx="32" cy="14" r="1.4"/><circle cx="44" cy="20" r="1.3"/><circle cx="27" cy="23" r="1.1"/><circle cx="38" cy="24" r="1.1"/></g>';
    }
    return s;
  }
  function pastrySvg(t, jew) {
    return '<svg viewBox="0 0 64 46" aria-hidden="true" focusable="false">' + pastry(t, jew) + '</svg>';
  }

  // Red and gold striped pastry box with string. Lid sits propped open until tied.
  function pboxSvg(kind, steam) {
    var cont = '';
    if (kind === 'table') cont = '<circle cx="66" cy="68" r="15" fill="url(#gDough)"/><circle cx="110" cy="66" r="16" fill="url(#gJam)"/><circle cx="154" cy="68" r="15" fill="url(#gDough)"/>';
    else if (kind === 'package') cont = '<circle cx="66" cy="68" r="15" fill="url(#gJam)"/><circle cx="110" cy="66" r="16" fill="url(#gDough)"/><circle cx="154" cy="68" r="15" fill="#e3ab3a"/>';
    else if (kind === 'large') cont = '<circle cx="52" cy="69" r="13" fill="url(#gDough)"/><circle cx="86" cy="66" r="14" fill="url(#gJam)"/><circle cx="124" cy="66" r="14" fill="url(#gDough)"/><circle cx="158" cy="69" r="13" fill="url(#gJam)"/>';
    else cont = '<circle cx="66" cy="68" r="15" fill="url(#gDough)"/><circle cx="110" cy="66" r="16" fill="url(#gDough)"/><circle cx="154" cy="68" r="15" fill="url(#gDough)"/>';
    var s = '<svg class="pbox" viewBox="0 -34 220 194" aria-hidden="true" focusable="false">';
    s += '<g class="cont">' + cont + '</g>';
    s += '<rect x="24" y="64" width="172" height="86" rx="6" fill="url(#pStripe)"/><rect x="24" y="64" width="172" height="86" rx="6" fill="url(#gShade)"/>';
    s += '<rect x="24" y="142" width="172" height="8" rx="3" fill="url(#gGoldP)"/><rect x="24" y="64" width="172" height="4" fill="#00000033"/>';
    s += '<g class="lid"><rect x="14" y="40" width="192" height="28" rx="5" fill="url(#gBoard)" stroke="url(#gGoldP)" stroke-width="3"/><rect x="18" y="50" width="184" height="9" fill="url(#pStripe)"/><rect x="14" y="40" width="192" height="28" rx="5" fill="url(#gShade)"/></g>';
    s += '<g class="strg"><path class="str" pathLength="1" d="M110 40V150"/><path class="str s2" pathLength="1" d="M24 102H196"/></g>';
    s += '<g class="bow"><path d="M110 40C90 14 70 36 96 46Z" fill="#fff2cf"/><path d="M110 40C130 14 150 36 124 46Z" fill="#fff2cf"/><path d="M110 40L100 62M110 40L120 62" stroke="#fff2cf" stroke-width="3" stroke-linecap="round"/><circle cx="110" cy="42" r="5" fill="#e3ab3a" stroke="#fff2cf" stroke-width="1.5"/></g>';
    s += '<g class="steam"><path d="M84 56c-8-10 8-14 0-26" style="--d:0s"/><path d="M110 52c-8-10 8-14 0-26" style="--d:1s"/><path d="M136 56c-8-10 8-14 0-26" style="--d:2s"/></g>';
    return s + '</svg>';
  }

  /* ---------- build art ---------- */
  function buildArt() {
    $$('[data-bun]').forEach(function (el) {
      el.innerHTML = pastrySvg(parseInt(el.getAttribute('data-bun'), 10) % 5);
    });
    var map = { rosca: [0, 9], bunuelos: [1], polvorones: [2], turron: [3] };
    $$('[data-pastry]').forEach(function (el) {
      var m = map[el.getAttribute('data-pastry')] || [0];
      el.insertAdjacentHTML('afterbegin', pastrySvg(m[0], m[1]));
    });
    $$('[data-pbox]').forEach(function (el) {
      el.innerHTML = pboxSvg(el.getAttribute('data-pbox'));
    });
  }

  /* ---------- reveal ---------- */
  function initReveal() {
    var els = $$('.rv');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: .12, rootMargin: '0px 0px -4% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- countdown ---------- */
  function two(n) { return n < 10 ? '0' + n : '' + n; }
  function initCountdown() {
    var grid = $('[data-cd-grid]'); if (!grid) return;
    var state = $('[data-cd-state]'), lab = $('[data-cd-label]'), dateEl = $('[data-cd-date]');
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    if (isNaN(open) || isNaN(close)) return;
    if (dateEl) {
      try {
        dateEl.textContent = open.toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) +
          ' at ' + open.toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }) + ' ET';
      } catch (e) { dateEl.textContent = ''; }
    }
    var cells = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    var timer = null;
    function msg(txt, hideDate) {
      grid.hidden = true; if (state) { state.hidden = false; state.textContent = txt; }
      if (lab) lab.hidden = true; if (dateEl && hideDate) dateEl.hidden = true;
    }
    function tick() {
      var now = Date.now(), t = open.getTime() - now;
      if (t <= 0) {
        if (now < close.getTime()) msg('Now Open', true); else msg('See you next Navidad', true);
        if (timer) { clearInterval(timer); timer = null; }
        return;
      }
      var sec = Math.floor(t / 1000);
      cells.d.textContent = two(Math.floor(sec / 86400));
      cells.h.textContent = two(Math.floor(sec % 86400 / 3600));
      cells.m.textContent = two(Math.floor(sec % 3600 / 60));
      cells.s.textContent = two(sec % 60);
    }
    function start() { if (!timer) timer = setInterval(tick, 1000); tick(); }
    tick();
    if (open.getTime() - Date.now() > 0) {
      start();
      doc.addEventListener('visibilitychange', function () {
        if (doc.hidden) { if (timer) { clearInterval(timer); timer = null; } } else if (open.getTime() - Date.now() > 0) start(); else tick();
      });
    }
  }

  /* ---------- splash enter: tie the box, then go ---------- */
  function initEnter() {
    var a = $('[data-enter]'); if (!a) return;
    var busy = false;
    a.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (busy) return; busy = true;
      a.classList.add('tied');
      setTimeout(function () { window.location.href = a.href; }, reduce ? 120 : 950);
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) { busy = false; a.classList.remove('tied'); } });
  }

  /* ---------- menu ---------- */
  function initMenu() {
    var bar = $('.bar'), b = $('.burger'); if (!bar || !b) return;
    function set(o) { bar.classList.toggle('open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); b.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); }
    b.addEventListener('click', function () { set(!bar.classList.contains('open')); });
    $$('.menu a').forEach(function (l) { l.addEventListener('click', function () { set(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    doc.addEventListener('click', function (e) { if (bar.classList.contains('open') && !bar.contains(e.target)) set(false); });
  }

  /* ---------- flags in pastries ---------- */
  function initFlags() {
    var name = $('[data-pd-name]');
    $$('.mini').forEach(function (b) {
      b.addEventListener('click', function () {
        if (name) name.textContent = b.getAttribute('data-flag');
        if (reduce || !b.animate) return;
        var p = $('.paper', b), bun = $('.bun', b);
        if (p) p.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-14deg) skewY(-8deg)' }, { transform: 'rotate(10deg) skewY(6deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(0)' }], { duration: 650, easing: 'ease-out' });
        if (bun) bun.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(0)' }], { duration: 380, easing: 'cubic-bezier(.23,1,.32,1)' });
      });
    });
  }

  /* ---------- glass case: lights up shelf by shelf, sugar dusts down ---------- */
  function initCase() {
    var cs = $('[data-case]'); if (!cs) return;
    var shelves = $$('[data-shelf]', cs), sugar = $('[data-sugar]', cs), built = false;
    function dust() {
      if (built || !sugar) return; built = true;
      for (var i = 0; i < 26; i++) {
        var p = doc.createElement('i'), z = rnd(2, 4.2);
        p.style.cssText = 'left:' + rnd(2, 98).toFixed(1) + '%;width:' + z.toFixed(1) + 'px;height:' + z.toFixed(1) + 'px;animation-duration:' + rnd(5, 10).toFixed(1) + 's;animation-delay:-' + rnd(0, 10).toFixed(1) + 's;--dx:' + rnd(-22, 22).toFixed(0) + 'px';
        sugar.appendChild(p);
      }
    }
    function light(s) { s.classList.add('lit'); cs.classList.add('on'); dust(); }
    if (!('IntersectionObserver' in window)) { shelves.forEach(light); }
    else {
      var queue = 0, timerOn = false;
      var io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          if (en.isIntersecting) {
            io.unobserve(en.target);
            var delay = reduce ? 0 : (queue++) * 420;
            setTimeout(function () { light(en.target); queue = Math.max(0, queue - 1); }, delay);
          }
        });
      }, { threshold: .4 });
      shelves.forEach(function (s) { io.observe(s); });
    }
    // tap a pastry: a puff of sugar
    $$('.pastry', cs).forEach(function (p) {
      p.addEventListener('click', function () {
        if (!sugar) return;
        var pr = p.getBoundingClientRect(), sr = sugar.getBoundingClientRect();
        var cx = pr.left - sr.left + pr.width / 2, cy = pr.top - sr.top + pr.height * .45;
        for (var i = 0; i < 14; i++) {
          var d = doc.createElement('i'), z = rnd(2.5, 4.5);
          d.className = 'puff';
          d.style.cssText = 'left:' + (cx + rnd(-16, 16)).toFixed(0) + 'px;top:' + (cy + rnd(-8, 8)).toFixed(0) + 'px;width:' + z.toFixed(1) + 'px;height:' + z.toFixed(1) + 'px;--dx:' + rnd(-34, 34).toFixed(0) + 'px;--dy:' + rnd(18, 70).toFixed(0) + 'px;animation-delay:' + rnd(0, .15).toFixed(2) + 's';
          sugar.appendChild(d);
          (function (n) { setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 1500); })(d);
        }
        if (!reduce && p.animate) p.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.07) rotate(-2deg)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.23,1,.32,1)' });
      });
    });
  }

  /* ---------- reserve boxes: string ties on tap ---------- */
  function initBoxes() {
    var boxes = $$('[data-pbx]');
    boxes.forEach(function (bx) {
      var btn = $('.pbx-btn', bx), hint = $('.pbx-hint', bx); if (!btn) return;
      btn.addEventListener('click', function () {
        var on = bx.classList.toggle('tied');
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (hint) hint.textContent = on ? 'Tied. Tap to untie' : 'Tap to tie';
      });
    });
  }

  function showSoon(scope) {
    var m = scope && $('[data-soon]', scope);
    if (m) m.hidden = false;
  }
  function initReserve() {
    var url = NB.reserveUrl, boxes = $$('[data-pbx]');
    $$('[data-reserve]').forEach(function (a) {
      if (url) { a.setAttribute('href', url); a.removeAttribute('target'); }
      else if (a.hasAttribute('data-act')) {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a.closest('.slip')); });
      }
    });
    var email = NB.email;
    $$('[data-inquire]').forEach(function (a) {
      if (email) { a.setAttribute('href', 'mailto:' + email + '?subject=' + encodeURIComponent('Noche Buena: large party or private event')); return; }
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var large = boxes[2]; if (!large) return;
        showSoon($('.slip', large));
        large.classList.add('tied');
        var btn = $('.pbx-btn', large); if (btn) btn.setAttribute('aria-pressed', 'true');
        large.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      });
    });
  }

  /* ---------- hours, location ---------- */
  function initHours() {
    var ul = $('[data-hours]'); if (!ul || !NB.hours || !NB.hours.length) return;
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate), now = new Date(), today = '';
    if (now >= open && now <= close) {
      try { today = now.toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long' }); } catch (e) { today = ''; }
    }
    ul.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = doc.createElement('li');
      if (h.day === today) li.className = 'today';
      var d = doc.createElement('span'); d.className = 'day'; d.textContent = h.day;
      var f = doc.createElement('span'); f.className = 'dots';
      var t = doc.createElement('span'); t.className = 'time'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(f); li.appendChild(t); ul.appendChild(li);
    });
    var c = $('[data-closed]'); if (c && NB.closedLine) c.textContent = NB.closedLine;
  }
  function initLocation() {
    var v = $('[data-venue]'), ar = $('[data-area]'), ad = $('[data-address]');
    if (v && NB.venue) v.textContent = NB.venue;
    if (ar && NB.area) ar.textContent = NB.area;
    if (ad && NB.address) ad.textContent = NB.address;
    var maps = $('[data-maps]'), soon = $('[data-mapsoon]');
    if (NB.mapsQuery && maps) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-map="apple"]', maps), gg = $('[data-map="google"]', maps);
      if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
      if (gg) gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false; if (soon) soon.hidden = true;
    }
    var igw = $('[data-ig-wrap]'), ig = $('[data-ig]');
    if (NB.instagram && igw && ig) { ig.href = 'https://www.instagram.com/' + encodeURIComponent(NB.instagram); igw.hidden = false; }
  }

  /* ---------- go ---------- */
  function start() {
    buildArt();
    [initReveal, initCountdown, initEnter, initMenu, initFlags, initCase, initBoxes, initReserve, initHours, initLocation].forEach(function (fn) {
      try { fn(); } catch (err) { if (window.console) console.warn('nb', err); }
    });
    clearTimeout(window.__nbFail);
    doc.addEventListener('visibilitychange', function () { root.classList.toggle('paused', doc.hidden); });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})();
