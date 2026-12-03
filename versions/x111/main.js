/* Noche Buena x111: arcade cabinet. Shared by the entrance and home pages. */
(function () {
  'use strict';
  var root = document.documentElement;
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n, w) { var s = String(n); while (s.length < (w || 2)) { s = '0' + s; } return s; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------- pixel sprites ---------- */
  var PAL = { R: '#d41f3a', r: '#7a0b1c', G: '#f2c14e', g: '#b9802a', Y: '#ffe9a8', W: '#fff1d6', K: '#12030a', L: '#3f8a52' };
  var SPR = {
    star: ['.....Y.....', '.....Y.....', '....YGY....', '....YGY....', 'YYYYYGYYYYY', '.YGGGGGGGY.', '..YGGGGGY..', '...YGGGY...', '..YGGYGGY..', '..YGY.YGY..', '.YY.....YY.'],
    bell: ['.....G.....', '....GGG....', '...GYYGG...', '..GYYGGGG..', '..GYGGGGG..', '..GYGGGGG..', '.GYGGGGGGG.', '.GGGGGGGGg.', 'GGGGGGGGGgg', 'ggggggggggg', '....gKg....'],
    present: ['...GG..GG...', '..G..GG..G..', '..G..GG..G..', '...GGGGGG...', 'RRRRRGGRRRRR', 'RYRRRGGRRRRR', '.rRRRGGRRRr.', '.rRRRGGRRRr.', '.rRRRGGRRRr.', '.rRRRGGRRRr.', '.rrrrGGrrrr.', '.rrrrGGrrrr.'],
    cane: ['..RWRW..', '.RW..WR.', '.WR...W.', '.R......', '.W......', '.R......', '.W......', '.R......', '.W......', '.R......'],
    poin: ['.RR..R..RR.', 'RRRR.R.RRRR', 'RrRRRRRRRrR', '.RRRYGYRRR.', 'RRRRGYGRRRR', '.RRRYGYRRR.', 'RrRRRRRRRrR', 'RRRR.R.RRRR', '.RR..R..RR.', 'LL.......LL'],
    heart: ['.RR.RR.', 'RYRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'],
    coin: ['..GGGG..', '.GYYGGg.', 'GYGGgGGg', 'GYGGgGGg', 'GYGGgGGg', 'GGGGgGGg', '.GGGGGg.', '..gggg..']
  };
  function spriteSVG(name, px) {
    var rows = SPR[name];
    if (!rows) { return ''; }
    var w = rows[0].length, h = rows.length, out = '';
    for (var y = 0; y < h; y++) {
      var row = rows[y], x = 0;
      while (x < w) {
        var ch = row.charAt(x);
        if (ch === '.' || !PAL[ch]) { x++; continue; }
        var x2 = x;
        while (x2 < w && row.charAt(x2) === ch) { x2++; }
        out += '<rect x="' + x + '" y="' + y + '" width="' + (x2 - x) + '" height="1" fill="' + PAL[ch] + '"/>';
        x = x2;
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + (w * px) + '" height="' + (h * px) + '" shape-rendering="crispEdges" aria-hidden="true" focusable="false">' + out + '</svg>';
  }
  function renderSprites(scope) {
    $$('[data-spr]', scope).forEach(function (el) {
      if (el.firstChild) { return; }
      el.innerHTML = spriteSVG(el.getAttribute('data-spr'), parseInt(el.getAttribute('data-px'), 10) || 4);
    });
  }
  renderSprites();

  /* ---------- sound (short square-wave beeps, only after a tap) ---------- */
  var ac = null, soundOn = true;
  function ctx() {
    if (!ac) {
      try { var AC = window.AudioContext || window.webkitAudioContext; if (AC) { ac = new AC(); } } catch (e) { ac = null; }
    }
    if (ac && ac.state === 'suspended') { try { ac.resume(); } catch (e2) { /* ignore */ } }
    return ac;
  }
  function tone(freq, when, dur, type) {
    if (!soundOn) { return; }
    var c = ctx();
    if (!c) { return; }
    try {
      var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + when;
      o.type = type || 'square';
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.04, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* ignore */ }
  }
  function jingle(notes, step) {
    notes.forEach(function (n, i) { tone(n, i * (step || 0.08), 0.12); });
  }
  var NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1567.98];

  $$('[data-snd]').forEach(function (b) {
    b.addEventListener('click', function () {
      soundOn = !soundOn;
      $$('[data-snd]').forEach(function (x) {
        x.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
        x.textContent = soundOn ? 'Snd on' : 'Snd off';
      });
      if (soundOn) { tone(880, 0, 0.1); }
    });
  });

  /* ---------- opening countdown / status ---------- */
  function phase() {
    var n = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    if (isNaN(o) || n < o) { return 'before'; }
    if (!isNaN(c) && n >= c) { return 'after'; }
    return 'open';
  }
  function nyDate(ms) {
    try {
      return new Date(ms).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET';
    } catch (e) { return ''; }
  }
  var cdBox = $('[data-countdown]'), msg = $('[data-msg]'), when = $('[data-when]'), label = $('[data-label]'), status = $('[data-status]');
  var cells = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  var lastS = -1;
  function tick() {
    var p = phase(), o = Date.parse(NB.openingDate);
    if (p === 'before') {
      var diff = Math.max(0, o - Date.now());
      var d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24, m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
      if (cdBox) { cdBox.hidden = false; }
      if (cells.d) { cells.d.textContent = pad(d); }
      if (cells.h) { cells.h.textContent = pad(h); }
      if (cells.m) { cells.m.textContent = pad(m); }
      if (cells.s) {
        cells.s.textContent = pad(s);
        if (s !== lastS && !reduce) { cells.s.classList.remove('tick'); void cells.s.offsetWidth; cells.s.classList.add('tick'); }
        lastS = s;
      }
      if (when) { when.textContent = 'Doors open ' + nyDate(o); }
      if (msg) { msg.hidden = true; }
      if (label) { label.hidden = false; }
      if (status) { status.textContent = 'Opening night: ' + nyDate(o) + ' (' + d + 'd ' + h + 'h to go)'; }
    } else {
      if (cdBox) { cdBox.hidden = true; }
      if (label) { label.hidden = true; }
      if (when) { when.textContent = ''; }
      var text = p === 'open' ? 'Now Open' : 'See you next Navidad';
      if (msg) { msg.hidden = false; msg.textContent = text; }
      if (status) { status.textContent = text; }
    }
  }
  var timer = null;
  function startTimer() { if (timer === null) { timer = setInterval(tick, 1000); } }
  function stopTimer() { if (timer !== null) { clearInterval(timer); timer = null; } }
  if (cdBox || status) {
    tick(); startTimer();
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stopTimer(); } else { tick(); startTimer(); }
    });
  }

  /* ---------- score ---------- */
  var scoreEl = $('[data-score]'), score = 0, shown = 0, scoreTimer = null;
  function paintScore() { if (scoreEl) { scoreEl.textContent = pad(shown, 6); } }
  function addScore(n) {
    score += n;
    if (!scoreEl) { return; }
    if (reduce) { shown = score; paintScore(); return; }
    if (scoreTimer) { return; }
    scoreTimer = setInterval(function () {
      var gap = score - shown;
      if (gap <= 0) { clearInterval(scoreTimer); scoreTimer = null; return; }
      shown += Math.max(1, Math.ceil(gap / 6));
      if (shown > score) { shown = score; }
      paintScore();
    }, 40);
  }

  /* ---------- fx: pixel bursts and toast ---------- */
  var fx = $('[data-fx]'), toast = $('[data-toast]'), toastT = null;
  var COLORS = ['#f2c14e', '#ffe08a', '#e0233f', '#c8102e', '#fff1d6', '#b9802a'];
  function burst(x, y, n) {
    if (!fx || reduce) { return; }
    var cap = Math.min(n, 26);
    for (var i = 0; i < cap; i++) {
      var p = document.createElement('i');
      p.className = 'pt';
      p.style.background = COLORS[i % COLORS.length];
      p.style.left = x + 'px'; p.style.top = y + 'px';
      fx.appendChild(p);
      var a = rnd(0, Math.PI * 2), r = rnd(30, 110);
      var dx = Math.cos(a) * r, dy = Math.sin(a) * r + rnd(10, 40);
      if (p.animate) {
        var an = p.animate([
          { transform: 'translate(0,0)', opacity: 1 },
          { transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)', opacity: 0 }
        ], { duration: rnd(520, 900), easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' });
        an.onfinish = (function (el) { return function () { if (el.parentNode) { el.parentNode.removeChild(el); } }; })(p);
      } else if (p.parentNode) { p.parentNode.removeChild(p); }
    }
  }
  function say(text) {
    if (!toast) { return; }
    toast.textContent = text;
    toast.classList.add('show');
    if (toastT) { clearTimeout(toastT); }
    toastT = setTimeout(function () { toast.classList.remove('show'); }, 2800);
  }

  /* ---------- reserve / inquire / facts ---------- */
  function showSoon(el) {
    var card = el.closest ? el.closest('[data-card]') : null;
    var s = card ? $('[data-soon]', card) : null;
    if (s) { s.hidden = false; }
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else if (a.closest && a.closest('[data-card]')) {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
    } else {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });
  var pack = $('[data-pack]');
  if (pack && NB.packageIncludes && NB.packageIncludes.length) {
    pack.innerHTML = '';
    NB.packageIncludes.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; pack.appendChild(li); });
  }
  var hb = $('[data-hours]');
  if (hb && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Date().toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long' }).toLowerCase(); } catch (e) { today = ''; }
    var ORD = ['1ST', '2ND', '3RD', '4TH', '5TH', '6TH', '7TH'];
    hb.innerHTML = '';
    NB.hours.forEach(function (h, i) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.className = 'rk'; a.textContent = ORD[i] || (i + 1) + 'TH';
      var b = document.createElement('span'); b.className = 'dy'; b.textContent = h.day;
      var c = document.createElement('span'); c.className = 'dots';
      var d = document.createElement('span'); d.className = 'tm'; d.textContent = h.time;
      li.appendChild(a); li.appendChild(b);
      if (today && String(h.day).toLowerCase() === today) {
        li.className = 'today';
        var t = document.createElement('span'); t.className = 'td'; t.textContent = 'Today'; b.appendChild(t);
      }
      li.appendChild(c); li.appendChild(d);
      hb.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) { closed.textContent = NB.closedLine; }
  $$('[data-venue]').forEach(function (e) { if (NB.venue) { e.textContent = NB.venue; } });
  $$('[data-address]').forEach(function (e) { if (NB.address) { e.textContent = NB.address; } });
  $$('[data-area]').forEach(function (e) { if (NB.area) { e.textContent = NB.area; } });
  $$('[data-map]').forEach(function (a) {
    if (!NB.mapsQuery) { a.hidden = true; return; }
    var q = encodeURIComponent(NB.mapsQuery);
    a.setAttribute('href', a.getAttribute('data-map') === 'apple' ? 'https://maps.apple.com/?q=' + q : 'https://www.google.com/maps/search/?api=1&query=' + q);
    a.hidden = false;
  });
  $$('[data-ig]').forEach(function (a) {
    if (!NB.instagram) { a.hidden = true; return; }
    a.setAttribute('href', 'https://instagram.com/' + NB.instagram);
    a.hidden = false;
  });

  /* ---------- menu ---------- */
  var burger = $('[data-burger]'), menu = $('[data-menu]');
  function setMenu(open) {
    if (!burger || !menu) { return; }
    menu.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); } });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !menu.contains(e.target) && !burger.contains(e.target)) { setMenu(false); }
    });
  }

  /* ---------- scroll reveal + section points ---------- */
  var rv = $$('.rv');
  rv.forEach(function (el) {
    var idx = 0, p = el.previousElementSibling;
    while (p && idx < 5) { if (p.classList.contains('rv')) { idx++; } p = p.previousElementSibling; }
    el.style.transitionDelay = (idx * 60) + 'ms';
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    rv.forEach(function (el) { io.observe(el); });
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          io2.unobserve(e.target);
          addScore(parseInt(e.target.getAttribute('data-pts'), 10) || 0);
        }
      });
    }, { threshold: 0.25 });
    $$('[data-pts]').forEach(function (s) { io2.observe(s); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- home: player select (the signature) ---------- */
  var flags = $$('.fl');
  if (flags.length) {
    var picked = {}, count = 0, done = false, touched = false, curI = 0;
    var readout = $('[data-readout]'), counter = $('[data-count]');
    var attract = null;
    var startAttract = function () {
      if (reduce || attract) { return; }
      attract = setInterval(function () {
        if (document.hidden || touched) { return; }
        flags.forEach(function (f) { f.classList.remove('cur'); });
        flags[curI % flags.length].classList.add('cur');
        curI++;
      }, 800);
    };
    startAttract();
    flags.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        touched = true;
        flags.forEach(function (f) { f.classList.remove('cur'); });
        var img = $('img', btn), name = img ? img.getAttribute('alt') : 'Player';
        var r = btn.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, 16);
        tone(NOTES[i % NOTES.length], 0, 0.14);
        tone(NOTES[i % NOTES.length] * 2, 0.07, 0.1);
        if (!picked[i]) {
          picked[i] = true; count++;
          btn.classList.add('on');
          addScore(100);
          if (counter) { counter.textContent = count + '/9'; }
        }
        if (readout) { readout.innerHTML = ''; var b = document.createElement('b'); b.textContent = name; readout.appendChild(document.createTextNode('Ready: ')); readout.appendChild(b); readout.appendChild(document.createTextNode(' (' + count + '/9 waving)')); }
        if (count === flags.length && !done) {
          done = true;
          addScore(9000);
          say('Bonus! Feliz Navidad +9000');
          jingle([523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5], 0.09);
          if (readout) { readout.textContent = 'All nine flags waving. Feliz Navidad!'; }
          for (var k = 0; k < 5; k++) {
            (function (kk) {
              setTimeout(function () { burst(rnd(0.12, 0.88) * window.innerWidth, rnd(0.18, 0.55) * window.innerHeight, 24); }, kk * 220);
            })(k);
          }
        }
      });
    });
  }

  /* ---------- splash: coin slot + press start ---------- */
  var coinBtn = $('[data-coin]'), enter = $('[data-enter]'), cab = $('[data-cab]');
  var creditEl = $('[data-credit]'), insertEl = $('[data-insert]'), credits = 0;
  if (coinBtn) {
    coinBtn.addEventListener('click', function () {
      if (credits < 9) { credits++; }
      if (creditEl) { creditEl.textContent = pad(credits); }
      if (insertEl) { insertEl.textContent = 'Press start'; insertEl.classList.add('ok'); }
      if (enter) { enter.classList.add('lit'); }
      tone(987.77, 0, 0.08); tone(1318.5, 0.08, 0.22);
      if (!reduce) {
        var f = document.createElement('span');
        f.className = 'cfall';
        f.setAttribute('data-spr', 'coin'); f.setAttribute('data-px', '3');
        coinBtn.appendChild(f);
        renderSprites(coinBtn);
        setTimeout(function () { if (f.parentNode) { f.parentNode.removeChild(f); } }, 700);
      }
    });
  }
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) { return; }
      jingle([392, 523.25, 659.25, 783.99], 0.07);
      if (reduce || !cab) { return; }
      e.preventDefault();
      cab.classList.add('go');
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 380);
    });
  }

  root.setAttribute('data-ready', '1');
})();
