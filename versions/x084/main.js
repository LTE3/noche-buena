/* Noche Buena x084: hot metal type */
(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function setText(sel, v) { var e = $(sel); if (e && v) e.textContent = v; }

  /* reserve + inquire links */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event inquiry'));
  });

  /* countdown (digit sorts) */
  var clock = $('[data-cd-clock]');
  if (clock) {
    var open = new Date(NB.openingDate).getTime();
    var close = new Date(NB.closingDate).getTime();
    var msg0 = $('[data-cd-msg]'), label0 = $('[data-cd-label]'), dateEl = $('[data-open-date]');
    var pairs = {
      d: [$('[data-cd-d1]'), $('[data-cd-d2]')],
      h: [$('[data-cd-h1]'), $('[data-cd-h2]')],
      m: [$('[data-cd-m1]'), $('[data-cd-m2]')],
      s: [$('[data-cd-s1]'), $('[data-cd-s2]')]
    };
    var setPair = function (p, n) {
      var t = pad(Math.min(99, n));
      if (p[0]) p[0].textContent = t.charAt(0);
      if (p[1]) p[1].textContent = t.charAt(1);
    };
    if (dateEl && !isNaN(open)) {
      try {
        dateEl.textContent = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(open));
      } catch (e) { dateEl.textContent = ''; }
    }
    var tick = function () {
      var now = Date.now();
      if (isNaN(open)) return;
      if (now < open) {
        var t = Math.floor((open - now) / 1000);
        setPair(pairs.d, Math.floor(t / 86400));
        setPair(pairs.h, Math.floor(t % 86400 / 3600));
        setPair(pairs.m, Math.floor(t % 3600 / 60));
        setPair(pairs.s, t % 60);
      } else {
        clock.hidden = true;
        if (label0) label0.hidden = true;
        if (dateEl) dateEl.hidden = true;
        if (msg0) { msg0.hidden = false; msg0.textContent = (!isNaN(close) && now > close) ? 'See you next Navidad' : 'Now Open'; }
      }
    };
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* hours + location */
  var hl = $('[data-hours]');
  if (hl && NB.hours) {
    hl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.textContent = h.day;
      var b = document.createElement('span'); b.textContent = h.time;
      li.appendChild(a); li.appendChild(b); hl.appendChild(li);
    });
  }
  setText('[data-closed]', NB.closedLine);
  setText('[data-venue]', NB.venue);
  setText('[data-address]', NB.address);
  setText('[data-area]', NB.area);
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var mw = $('[data-map]'), ap = $('[data-apple]'), gg = $('[data-google]');
    if (mw && ap && gg) {
      ap.href = 'https://maps.apple.com/?q=' + q;
      gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      mw.hidden = false;
    }
  }
  if (NB.instagram) {
    var igw = $('[data-ig-wrap]'), ig = $('[data-ig]');
    if (igw && ig) { ig.href = 'https://instagram.com/' + NB.instagram; igw.hidden = false; }
  }

  /* nav */
  var burger = $('.burger'), menu = $('#menu');
  function setMenu(o) {
    if (!burger || !menu) return;
    menu.hidden = !o;
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* reveals */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  /* flags: tap a block to pull a proof of its name */
  var strip = $('[data-strip]');
  if (strip) {
    var def = strip.getAttribute('data-default') || strip.textContent;
    var tm = 0;
    $$('.cut').forEach(function (c) {
      c.addEventListener('click', function () {
        var name = c.getAttribute('data-name') || '';
        strip.textContent = '';
        strip.classList.add('pick');
        name.split('').forEach(function (ch, k) {
          var sp = document.createElement('span');
          sp.style.setProperty('--k', k);
          sp.textContent = ch === ' ' ? ' ' : ch;
          strip.appendChild(sp);
        });
        if (navigator.vibrate) { try { navigator.vibrate(10); } catch (e) {} }
        clearTimeout(tm);
        tm = setTimeout(function () { strip.classList.remove('pick'); strip.textContent = def; }, 2800);
      });
    });
  }

  /* signature: the press room (set type, lock up, pull a proof) */
  var stick = $('[data-stick]'), caseEl = $('[data-case]'), chars = $('[data-chars]');
  var lockB = $('[data-lock]'), clearB = $('[data-clear]'), platen = $('[data-platen]');
  var proofText = $('[data-proof-text]'), proofSig = $('[data-proof-sig]');
  if (stick && caseEl && lockB && clearB && platen && proofText) {
    var MAXC = 16;
    var msg = 'FELIZ NAVIDAD'.split('');
    var busy = false, newIdx = -1;
    stick.setAttribute('role', 'group');

    var renderStick = function () {
      stick.innerHTML = '';
      var word = null;
      msg.forEach(function (c, i) {
        if (c === ' ') {
          word = null;
          var qd = document.createElement('span'); qd.className = 'quad'; stick.appendChild(qd);
          return;
        }
        if (!word) { word = document.createElement('span'); word.className = 'word'; stick.appendChild(word); }
        var t = document.createElement('i');
        t.className = 'sort' + (i === newIdx ? ' new' : '');
        t.textContent = c;
        word.appendChild(t);
      });
      if (chars) chars.textContent = msg.length;
      newIdx = -1;
      stick.setAttribute('aria-label', 'Composing stick. ' + (msg.join('') || 'empty') + '. Type letters, Backspace to remove, Enter to lock up.');
    };
    var shake = function () {
      stick.classList.remove('shake'); void stick.offsetWidth; stick.classList.add('shake');
    };
    var add = function (c) {
      if (busy) return;
      if (msg.length >= MAXC) { shake(); return; }
      if (c === ' ' && (msg.length === 0 || msg[msg.length - 1] === ' ')) return;
      msg.push(c); newIdx = msg.length - 1; renderStick();
    };
    var del = function () { if (busy || !msg.length) return; msg.pop(); renderStick(); };

    /* build the type case */
    'ABCDEFGHIJKLMNOPQRSTUVWXYZÑ!¡'.split('').forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'key'; b.setAttribute('data-k', c); b.textContent = c;
      caseEl.appendChild(b);
    });
    var sp = document.createElement('button');
    sp.type = 'button'; sp.className = 'key wide'; sp.setAttribute('data-k', ' '); sp.setAttribute('aria-label', 'Space'); sp.textContent = 'SPACE';
    caseEl.appendChild(sp);
    var dl = document.createElement('button');
    dl.type = 'button'; dl.className = 'key del'; dl.setAttribute('data-k', 'DEL'); dl.setAttribute('aria-label', 'Delete last sort'); dl.textContent = 'DEL';
    caseEl.appendChild(dl);

    caseEl.addEventListener('click', function (e) {
      var k = e.target.closest ? e.target.closest('.key') : null;
      if (!k) return;
      var v = k.getAttribute('data-k');
      if (v === 'DEL') del(); else add(v);
      if (navigator.vibrate) { try { navigator.vibrate(6); } catch (err) {} }
    });

    stick.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace') { e.preventDefault(); del(); }
      else if (e.key === 'Enter') { e.preventDefault(); lock(); }
      else if (e.key === ' ') { e.preventDefault(); add(' '); }
      else if (/^[a-zñ]$/i.test(e.key)) { e.preventDefault(); add(e.key.toUpperCase()); }
      else if (e.key === '!' || e.key === '¡') { e.preventDefault(); add(e.key); }
    });

    var buildProof = function (text) {
      proofText.classList.remove('idle');
      proofText.innerHTML = '';
      var k = 0;
      text.split(' ').forEach(function (w, wi) {
        if (!w) return;
        if (wi > 0) proofText.appendChild(document.createTextNode(' '));
        var ws = document.createElement('span'); ws.className = 'w';
        w.split('').forEach(function (ch) {
          var s = document.createElement('span');
          s.className = 'ink'; s.style.setProperty('--k', k++); s.textContent = ch;
          ws.appendChild(s);
        });
        proofText.appendChild(ws);
      });
      if (proofSig) proofSig.hidden = false;
    };

    var lock = function () {
      if (busy) return;
      var text = msg.join('').replace(/\s+$/, '');
      if (!text) { shake(); return; }
      busy = true;
      stick.classList.add('locked');
      lockB.disabled = true; clearB.disabled = true;
      setTimeout(function () { platen.classList.add('down'); }, 320);
      setTimeout(function () { buildProof(text); }, 700);
      setTimeout(function () { platen.classList.remove('down'); }, 900);
      setTimeout(function () {
        busy = false;
        stick.classList.remove('locked');
        lockB.disabled = false; clearB.disabled = false;
      }, 2100);
    };

    lockB.addEventListener('click', lock);
    clearB.addEventListener('click', function () { if (busy) return; msg = []; renderStick(); stick.focus(); });
    renderStick();
  }

  root.classList.add('ready');
})();
