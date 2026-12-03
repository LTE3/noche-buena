/* Noche Buena w08: toy-soldier nutcracker and toy theatre. */
(function () {
  'use strict';
  try { clearTimeout(window.__nbT); } catch (e) {}

  var NB = window.NB || {};
  var doc = document;
  var html = doc.documentElement;
  var EASE = 'cubic-bezier(.23,1,.32,1)';
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function safe(fn) {
    try { fn(); } catch (e) {
      html.classList.add('rv-all');
      if (window.console && console.warn) console.warn('nb:', e);
    }
  }
  function anim(el, frames, opts) {
    if (!el || !el.animate || reduce) return;
    try { el.animate(frames, opts); } catch (e) {}
  }

  /* ---------- art ---------- */
  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="gRed" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a0b17"/><stop offset=".45" stop-color="#d1202f"/><stop offset="1" stop-color="#8d0f1c"/></linearGradient>' +
    '<linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe5a0"/><stop offset=".5" stop-color="#e0a93f"/><stop offset="1" stop-color="#9a6a1a"/></linearGradient>' +
    '<linearGradient id="gSkin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8dcb8"/><stop offset="1" stop-color="#e2ad80"/></linearGradient>' +
    '<linearGradient id="gBlack" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a1517"/><stop offset=".5" stop-color="#4d2c2e"/><stop offset="1" stop-color="#14080a"/></linearGradient>' +
    '</defs></svg>';

  var NUT = [
    '<svg class="nut" viewBox="0 0 100 250" aria-hidden="true" focusable="false">',
    '<ellipse cx="50" cy="243" rx="36" ry="5" fill="#000" opacity=".35"/>',
    '<rect x="20" y="232" width="60" height="10" rx="3" fill="url(#gBlack)" stroke="#e3ad45" stroke-width="1.2"/>',
    '<rect x="32" y="190" width="15" height="44" fill="#f6ead2"/><rect x="53" y="190" width="15" height="44" fill="#f6ead2"/>',
    '<rect x="29" y="224" width="20" height="10" rx="3" fill="url(#gBlack)"/><rect x="51" y="224" width="20" height="10" rx="3" fill="url(#gBlack)"/>',
    '<rect x="84" y="62" width="3.4" height="124" rx="1.5" fill="#d9dde0"/><rect x="80" y="150" width="11" height="4" rx="1.5" fill="url(#gGold)"/><circle cx="85.7" cy="60" r="4.2" fill="url(#gGold)"/>',
    '<path d="M24 118 Q50 108 76 118 L80 196 Q50 202 20 196 Z" fill="url(#gRed)"/>',
    '<g stroke="#e3ad45" stroke-width="2.2" stroke-linecap="round"><path d="M31 132H69"/><path d="M29 148H71"/><path d="M27 164H73"/></g>',
    '<path d="M50 120V196" stroke="#f8dd94" stroke-width="1.4"/>',
    '<g fill="url(#gGold)"><circle cx="50" cy="132" r="2.6"/><circle cx="50" cy="148" r="2.6"/><circle cx="50" cy="164" r="2.6"/><circle cx="50" cy="178" r="2.6"/></g>',
    '<rect x="21" y="184" width="58" height="9" fill="#18090b"/><rect x="43" y="183" width="14" height="11" rx="2" fill="url(#gGold)"/>',
    '<path d="M24 120 L12 126 L10 176 L22 178 Z" fill="url(#gRed)"/><path d="M76 120 L88 126 L90 176 L78 178 Z" fill="url(#gRed)"/>',
    '<rect x="10" y="166" width="12" height="6" fill="url(#gGold)"/><rect x="78" y="166" width="12" height="6" fill="url(#gGold)"/>',
    '<circle cx="16" cy="181" r="5.5" fill="#f6ead2"/><circle cx="84" cy="181" r="5.5" fill="#f6ead2"/>',
    '<ellipse cx="21" cy="121" rx="10" ry="4.2" fill="url(#gGold)" transform="rotate(-14 21 121)"/><ellipse cx="79" cy="121" rx="10" ry="4.2" fill="url(#gGold)" transform="rotate(14 79 121)"/>',
    '<g stroke="#e3ad45" stroke-width="1.3" stroke-linecap="round"><path d="M13 124v8M17 125v9M21 126v8"/><path d="M87 124v8M83 125v9M79 126v8"/></g>',
    '<rect x="38" y="111" width="24" height="9" rx="2" fill="url(#gGold)"/>',
    '<rect x="34" y="64" width="32" height="32" rx="6" fill="url(#gSkin)"/>',
    '<circle cx="39.5" cy="86" r="4.2" fill="#e0645a" opacity=".55"/><circle cx="60.5" cy="86" r="4.2" fill="#e0645a" opacity=".55"/>',
    '<circle cx="43" cy="77" r="2.3" fill="#1a0a0a"/><circle cx="57" cy="77" r="2.3" fill="#1a0a0a"/>',
    '<path d="M37.5 71 Q43 67 48 71.5M52 71.5 Q57 67 62.5 71" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round"/>',
    '<path d="M50 77 L45.5 88 H54.5 Z" fill="#d9966a"/>',
    '<g class="jaw"><path d="M35 95 H65 L63 108 Q50 114 37 108 Z" fill="url(#gSkin)"/><rect x="40" y="95" width="20" height="6" fill="#fffaf0"/>',
    '<path d="M36 103 Q50 134 64 103 Q50 111 36 103 Z" fill="#fdf6e6" stroke="#d8c8a8" stroke-width=".7"/></g>',
    '<path d="M33 66 L36 15 Q50 8 64 15 L67 66 Z" fill="url(#gRed)"/>',
    '<rect x="34.5" y="51" width="31" height="8" fill="url(#gGold)"/>',
    '<path d="M50 28 l2.6 5.4 5.9 .8 -4.3 4.1 1 5.9 -5.2 -2.8 -5.2 2.8 1 -5.9 -4.3 -4.1 5.9 -.8z" fill="url(#gGold)"/>',
    '<rect x="31" y="61" width="38" height="6" rx="2" fill="url(#gBlack)" stroke="#e3ad45" stroke-width=".8"/>',
    '<circle cx="50" cy="10" r="5.5" fill="url(#gGold)"/>',
    '</svg>'
  ].join('');

  var MAN = [
    '<svg class="man" viewBox="0 0 54 80" aria-hidden="true" focusable="false">',
    '<ellipse cx="27" cy="78" rx="16" ry="2.4" fill="#000" opacity=".3"/>',
    '<g class="legL"><rect x="19" y="56" width="7" height="16" fill="#f6ead2"/><rect x="17.5" y="69" width="10" height="7" rx="2.5" fill="url(#gBlack)"/></g>',
    '<g class="legR"><rect x="28" y="56" width="7" height="16" fill="#f6ead2"/><rect x="26.5" y="69" width="10" height="7" rx="2.5" fill="url(#gBlack)"/></g>',
    '<path d="M15 36 Q27 31 39 36 L41 60 Q27 64 13 60 Z" fill="url(#gRed)"/>',
    '<path d="M17 36 L38 59 M37 36 L16 59" stroke="#f6ead2" stroke-width="2.4" opacity=".95"/>',
    '<rect x="14" y="55" width="26" height="4" fill="url(#gGold)"/>',
    '<circle cx="27" cy="43" r="1.6" fill="url(#gGold)"/><circle cx="27" cy="49" r="1.6" fill="url(#gGold)"/>',
    '<path d="M39 37 L45 40 L45 54 L40 54 Z" fill="url(#gRed)"/><circle cx="43" cy="55" r="2.8" fill="#f2cba0"/>',
    '<path d="M15 37 L9 41 L8 52 L13 53 Z" fill="url(#gRed)"/><circle cx="8" cy="53" r="3" fill="#f2cba0"/>',
    '<ellipse cx="14.5" cy="37" rx="4.4" ry="2.4" fill="url(#gGold)"/><ellipse cx="39.5" cy="37" rx="4.4" ry="2.4" fill="url(#gGold)"/>',
    '<circle cx="27" cy="26" r="7" fill="url(#gSkin)"/>',
    '<circle cx="23" cy="28" r="1.6" fill="#e0645a" opacity=".55"/><circle cx="31" cy="28" r="1.6" fill="#e0645a" opacity=".55"/>',
    '<circle cx="24.5" cy="25" r=".9" fill="#1a0a0a"/><circle cx="29.5" cy="25" r=".9" fill="#1a0a0a"/>',
    '<path d="M22.5 30 Q27 27.6 31.5 30 Q27 32.4 22.5 30Z" fill="#fff"/>',
    '<path d="M20.5 21 L22 4 Q27 2 32 4 L33.5 21 Z" fill="url(#gBlack)" stroke="#e3ad45" stroke-width=".7"/>',
    '<rect x="23.5" y="9" width="7" height="5.5" rx="1" fill="url(#gGold)"/><rect x="20" y="18.5" width="14" height="3" fill="url(#gGold)"/>',
    '<circle cx="27" cy="3" r="2.8" fill="#d1202f" stroke="#f8dd94" stroke-width=".6"/>',
    '</svg>'
  ].join('');

  var KEY = '<svg class="keysvg" viewBox="0 0 40 40" aria-hidden="true" focusable="false">' +
    '<path d="M20 21C9 21 4 14 8 9c4-5 11-1 12 5 1-6 8-10 12-5 4 5-1 12-12 12z" fill="url(#gGold)" stroke="#6d4710" stroke-width="1.2" stroke-linejoin="round"/>' +
    '<rect x="17.5" y="20" width="5" height="17" rx="1.5" fill="url(#gGold)" stroke="#6d4710" stroke-width="1.2"/>' +
    '<rect x="22" y="30" width="6" height="3.2" rx="1" fill="url(#gGold)" stroke="#6d4710" stroke-width="1"/></svg>';

  function injectArt() {
    if (doc.body) doc.body.insertAdjacentHTML('afterbegin', DEFS);
    $$('[data-nut]').forEach(function (b) { b.innerHTML = NUT; });
    $$('[data-man]').forEach(function (m) { m.innerHTML = MAN; });
    $$('[data-art="key"]').forEach(function (k) { k.innerHTML = KEY; });
  }

  /* ---------- time helpers ---------- */
  function nyFmt(d, opts) {
    opts.timeZone = 'America/New_York';
    return new Intl.DateTimeFormat('en-US', opts).format(d);
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- nutcrackers: jaws snap on tap ---------- */
  var PHRASES = ['¡Feliz Navidad!', '¡Dale, dale!', '¡Salud!', '¡Qué rico!', '¡Vamos a bailar!', '¡Ay, qué bonito!', '¡Pa’ la parranda!'];
  var phraseIx = 0;

  function snapJaw(btn) {
    var jaw = $('.jaw', btn);
    anim(jaw, [
      { transform: 'translateY(0)' },
      { transform: 'translateY(11px)', offset: 0.3 },
      { transform: 'translateY(-1px)', offset: 0.6 },
      { transform: 'translateY(0)' }
    ], { duration: 440, easing: EASE });
  }
  function initNuts() {
    var nuts = $$('[data-nut]');
    var say = $('[data-say]');
    nuts.forEach(function (btn) {
      btn.addEventListener('click', function () {
        snapJaw(btn);
        anim(btn, [
          { transform: 'rotate(0) translateY(0)' },
          { transform: 'rotate(-3deg) translateY(-4px)', offset: 0.35 },
          { transform: 'rotate(0) translateY(0)' }
        ], { duration: 460, easing: EASE });
        if (say) {
          say.textContent = PHRASES[phraseIx++ % PHRASES.length];
          anim(say, [{ opacity: 0.2, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: EASE });
        }
      });
    });
    if (!reduce && nuts.length) {
      var n = 0;
      setInterval(function () {
        if (doc.hidden) return;
        snapJaw(nuts[n++ % nuts.length]);
      }, 4800);
    }
  }

  /* ---------- drums ---------- */
  function hitDrum(d) {
    if (!d) return;
    var head = $('.d-head', d);
    var ring = $('.d-ring', d);
    anim(head, [
      { transform: 'translateY(0) scale(1,1)' },
      { transform: 'translateY(5px) scale(1.01,.93)', offset: 0.35 },
      { transform: 'translateY(0) scale(1,1)' }
    ], { duration: 280, easing: EASE });
    anim(ring, [
      { opacity: 0.8, transform: 'scale(.3)' },
      { opacity: 0, transform: 'scale(2.6)' }
    ], { duration: 520, easing: EASE });
  }
  function initDrums() {
    var drums = $$('[data-drum]');
    if (!drums.length) return;
    drums.forEach(function (d) {
      var head = $('.d-head', d);
      if (head) head.addEventListener('click', function () { hitDrum(d); });
    });
    var wrap = $('.drums');
    if (!wrap || reduce || !('IntersectionObserver' in window)) return;
    var seq = [0, 1, 2, 2, 1, 0, 1, 2];
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.disconnect();
        seq.forEach(function (ix, n) {
          setTimeout(function () { hitDrum(drums[ix]); }, 350 + n * 150);
        });
      });
    }, { threshold: 0.25 });
    io.observe(wrap);
  }

  /* ---------- keys ---------- */
  function initKeys() {
    $$('[data-key]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = $('svg', b);
        anim(s, [
          { transform: 'perspective(140px) rotateY(0deg)' },
          { transform: 'perspective(140px) rotateY(720deg)' }
        ], { duration: 900, easing: EASE });
      });
    });
    var enter = $('[data-enter]');
    if (enter) {
      enter.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
        enter.classList.add('wind');
        if (reduce) return;
        e.preventDefault();
        var href = enter.getAttribute('href');
        setTimeout(function () { window.location.href = href; }, 380);
      });
    }
  }

  /* ---------- nav ---------- */
  function initNav() {
    var burger = $('.burger');
    var menu = $('#menu');
    if (!burger || !menu) return;
    function setMenu(open) {
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) menu.removeAttribute('hidden'); else menu.setAttribute('hidden', '');
    }
    burger.addEventListener('click', function () { setMenu(menu.hasAttribute('hidden')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    doc.addEventListener('click', function (e) {
      if (menu.hasAttribute('hidden')) return;
      if (menu.contains(e.target) || burger.contains(e.target)) return;
      setMenu(false);
    });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var els = $$('.rv');
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- countdown / status ---------- */
  function initClock() {
    var open = new Date(NB.openingDate);
    var close = new Date(NB.closingDate);
    var dEl = $('[data-cd-d]'), hEl = $('[data-cd-h]'), mEl = $('[data-cd-m]'), sEl = $('[data-cd-s]');
    var grid = $('[data-cd]');
    var dateEl = $('[data-cd-date]');
    var stateEl = $('[data-cd-state]');
    var labelEl = $('[data-cd-label]');
    var status = $('[data-status]');
    var dateStr = '';
    try {
      dateStr = nyFmt(open, { weekday: 'long', month: 'long', day: 'numeric' }) + ', ' + nyFmt(open, { hour: 'numeric', minute: '2-digit' });
    } catch (e) { dateStr = ''; }
    var timer = null;
    var lastS = -1;

    function tick() {
      var now = new Date();
      var phase = now < open ? 'before' : (now < close ? 'open' : 'after');
      if (status) {
        status.textContent = phase === 'before' ? ('Opening night: ' + dateStr) : (phase === 'open' ? 'Now Open' : 'See you next Navidad');
      }
      if (phase === 'before') {
        if (grid) grid.hidden = false;
        if (stateEl) stateEl.hidden = true;
        if (dateEl) { dateEl.hidden = false; dateEl.textContent = dateStr; }
        if (labelEl) labelEl.textContent = 'Opening Night';
        var ms = open - now;
        var s = Math.floor(ms / 1000);
        var d = Math.floor(s / 86400); s -= d * 86400;
        var h = Math.floor(s / 3600); s -= h * 3600;
        var m = Math.floor(s / 60); s -= m * 60;
        if (dEl) dEl.textContent = pad(d);
        if (hEl) hEl.textContent = pad(h);
        if (mEl) mEl.textContent = pad(m);
        if (sEl) {
          sEl.textContent = pad(s);
          if (s !== lastS) {
            lastS = s;
            anim(sEl.parentNode, [
              { transform: 'translateY(0) scale(1,1)' },
              { transform: 'translateY(3px) scale(1.02,.92)', offset: 0.3 },
              { transform: 'translateY(0) scale(1,1)' }
            ], { duration: 260, easing: EASE });
          }
        }
      } else {
        if (grid) grid.hidden = true;
        if (dateEl) dateEl.hidden = true;
        if (labelEl) labelEl.textContent = phase === 'open' ? 'La casa is' : 'Until next time';
        if (stateEl) { stateEl.hidden = false; stateEl.textContent = phase === 'open' ? 'Now Open' : 'See you next Navidad'; }
      }
    }
    function start() { if (timer) return; tick(); timer = setInterval(tick, 1000); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    start();
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) stop(); else start(); });
  }

  /* ---------- hours ---------- */
  function initHours() {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      var today = '';
      try { today = nyFmt(new Date(), { weekday: 'long' }); } catch (e) {}
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = doc.createElement('li');
        var a = doc.createElement('span'); a.className = 'hd'; a.textContent = h.day;
        var b = doc.createElement('span'); b.className = 'ht'; b.textContent = h.time;
        if (h.day === today) {
          li.className = 'today';
          var tg = doc.createElement('span'); tg.className = 'tg'; tg.textContent = 'Today';
          a.appendChild(tg);
        }
        li.appendChild(a); li.appendChild(b);
        list.appendChild(li);
      });
    }
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;
    var pkg = $('[data-pkg]');
    if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
      pkg.innerHTML = '';
      NB.packageIncludes.forEach(function (t) {
        var li = doc.createElement('li'); li.textContent = t; pkg.appendChild(li);
      });
    }
  }

  /* ---------- reserve + inquiries ---------- */
  function showSoon(from, msg) {
    var box = from.closest('.d-body') || from.closest('article') || from.parentNode;
    var note = box ? $('.soon', box) : null;
    if (!note) return;
    if (msg) note.textContent = msg;
    note.hidden = false;
    anim(note, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: EASE });
  }
  function initReserve() {
    var url = NB.reserveUrl || '';
    $$('[data-res]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
        a.removeAttribute('target');
      } else if (a.getAttribute('data-res') !== 'hero') {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a, 'Reservations open soon'); });
      }
    });
    $$('[data-inquire]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (NB.email) {
          window.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry');
        } else {
          showSoon(b, 'Inquiries open soon');
        }
      });
    });
  }

  /* ---------- location + footer ---------- */
  function initLocation() {
    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var a = $('[data-address]'); if (a && NB.address) a.textContent = NB.address;
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'); if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
      var gg = $('[data-google]'); if (gg) gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      ig.href = 'https://www.instagram.com/' + encodeURIComponent(NB.instagram) + '/';
      ig.textContent = '@' + NB.instagram;
      ig.hidden = false;
    }
  }

  /* ---------- go ---------- */
  safe(injectArt);
  safe(initNuts);
  safe(initKeys);
  safe(initNav);
  safe(initClock);
  safe(initHours);
  safe(initReserve);
  safe(initLocation);
  safe(initDrums);
  safe(initReveal);
})();
