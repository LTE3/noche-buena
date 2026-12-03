/* Noche Buena x046: the flower shop. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var D = document, R = D.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function safe(fn) { try { fn(); } catch (e) { /* keep the page alive */ } }

  /* ---------- facts from config ---------- */
  safe(function () {
    $$('[data-nb]').forEach(function (el) {
      var k = el.getAttribute('data-nb');
      if (NB[k]) el.textContent = NB[k];
    });
    var hrs = $('[data-hours]');
    if (hrs && NB.hours && NB.hours.length) {
      hrs.innerHTML = NB.hours.map(function (h) {
        return '<li><span class="hd">' + esc(h.day) + '</span><span class="hl"></span><span class="ht">' + esc(h.time) + '</span></li>';
      }).join('');
    }
    var cl = $('[data-closed]');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;
    var q = NB.mapsQuery;
    $$('[data-map]').forEach(function (a) {
      if (!q) { a.hidden = true; return; }
      var enc = encodeURIComponent(q);
      a.href = a.getAttribute('data-map') === 'apple' ? 'https://maps.apple.com/?q=' + enc : 'https://www.google.com/maps/search/?api=1&query=' + enc;
      a.target = '_blank'; a.rel = 'noopener'; a.hidden = false;
    });
    $$('[data-ig]').forEach(function (a) {
      if (!NB.instagram) { a.hidden = true; return; }
      a.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); a.target = '_blank'; a.rel = 'noopener'; a.hidden = false;
    });
    var pl = $('[data-package-list]');
    if (pl && NB.packageIncludes && NB.packageIncludes.length) {
      pl.innerHTML = NB.packageIncludes.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    }
  });

  /* ---------- reserve buttons ---------- */
  safe(function () {
    function soon(a) {
      var card = a.closest('[data-card]');
      var s = card && $('[data-soon]', card);
      if (s) s.hidden = false;
    }
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
      a.addEventListener('click', function (e) {
        if (a.closest('#reserve')) { e.preventDefault(); soon(a); }
      });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); return; }
      a.addEventListener('click', function (e) {
        if (a.closest('#reserve')) { e.preventDefault(); soon(a); }
      });
    });
  });

  /* ---------- countdown ---------- */
  safe(function () {
    var nums = $$('[data-cd]');
    if (!nums.length) return;
    var o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    var dateEl = $('[data-cd-date]');
    if (dateEl && !isNaN(o)) {
      var f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
      dateEl.textContent = f.format(new Date(o)) + ' ET';
    }
    var cur = '', timer = 0;
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    function tick() {
      var now = Date.now();
      var st = (isNaN(o) || now < o) ? 'before' : ((isNaN(c) || now < c) ? 'open' : 'closed');
      if (st !== cur) {
        cur = st;
        $$('[data-when]').forEach(function (el) { el.hidden = el.getAttribute('data-when') !== st; });
      }
      if (st === 'before' && !isNaN(o)) {
        var t = Math.max(0, Math.floor((o - now) / 1000));
        var v = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
        nums.forEach(function (el) {
          var k = el.getAttribute('data-cd');
          var s = k === 'd' ? String(v.d) : pad(v[k]);
          if (el.textContent !== s) el.textContent = s;
        });
      }
    }
    function start() { tick(); clearInterval(timer); timer = setInterval(tick, 1000); }
    D.addEventListener('visibilitychange', function () { if (D.hidden) clearInterval(timer); else start(); });
    start();
  });

  /* ---------- menu ---------- */
  safe(function () {
    var burger = $('.burger'), panel = $('#panel');
    if (!burger || !panel) return;
    function set(open) {
      panel.classList.toggle('open', open);
      burger.classList.toggle('on', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function (e) { e.stopPropagation(); set(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    D.addEventListener('click', function (e) { if (!panel.contains(e.target)) set(false); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  });

  /* ---------- reveals ---------- */
  safe(function () {
    var items = $$('.rv');
    function all() { items.forEach(function (el) { el.classList.add('in'); }); }
    if (reduce || !('IntersectionObserver' in window)) { all(); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    items.forEach(function (el) { io.observe(el); });
  });

  /* ---------- buckets, blooms, petals ---------- */
  var PAIL = '<svg class="pail" viewBox="0 0 200 92" aria-hidden="true">' +
    '<path d="M14 6H186L168 88H32Z" fill="url(#gp)"/>' +
    '<path d="M14 6H186L183 20H17Z" fill="#000" opacity=".12"/>' +
    '<path d="M60 20L66 88M100 20V88M140 20L134 88" stroke="#7A4E12" stroke-width="1.5" opacity=".35"/>' +
    '<rect x="8" y="0" width="184" height="13" rx="6.5" fill="url(#gg)"/>' +
    '<rect x="8" y="0" width="184" height="4" rx="2" fill="#fff" opacity=".35"/>' +
    '<rect x="62" y="38" width="76" height="30" rx="4" fill="#C4132F" stroke="#5A0209" stroke-width="1.5"/>' +
    '<path d="M70 46H130M70 60H130" stroke="#FBE3A0" stroke-width="1" opacity=".7"/>' +
    '<circle cx="100" cy="53" r="6" fill="#FBE3A0"/></svg>';
  var PAPER = '<div class="paper" aria-hidden="true"><svg viewBox="0 0 200 132">' +
    '<path d="M8 6Q100-6 192 6L130 124Q100 132 70 124Z" fill="url(#gg)"/>' +
    '<path d="M8 6Q100-6 192 6L186 16Q100 6 14 16Z" fill="#fff" opacity=".35"/>' +
    '<path d="M42 10L88 124M100 6V128M158 10L112 124" stroke="#7A4E12" stroke-width="1.3" opacity=".4"/>' +
    '<path d="M52 66H148L141 82H59Z" fill="#C4132F" stroke="#5A0209" stroke-width="1.5"/>' +
    '<path d="M100 74C80 50 60 60 70 78 80 90 96 82 100 74Z" fill="#E0314B" stroke="#5A0209" stroke-width="1.5"/>' +
    '<path d="M100 74C120 50 140 60 130 78 120 90 104 82 100 74Z" fill="#E0314B" stroke="#5A0209" stroke-width="1.5"/>' +
    '<circle cx="100" cy="74" r="7" fill="#C4132F" stroke="#5A0209" stroke-width="1.5"/></svg></div>';

  function buildBucket(el) {
    var n = parseInt(el.getAttribute('data-bucket'), 10) || 3;
    var html = '<div class="stems">';
    for (var i = 0; i < n; i++) {
      var t = n === 1 ? 0.5 : i / (n - 1);
      var rot = (t - 0.5) * (n > 3 ? 44 : 34);
      var x = 16 + t * 68;
      var h = 62 + ((i * 37) % 5) * 9 + (1 - Math.abs(t - 0.5) * 2) * 26;
      html += '<div class="plant" style="--x:' + x.toFixed(1) + '%;--h:' + Math.round(h) + 'px;--r:' + rot.toFixed(1) + 'deg;--s:-' + ((i * 0.9) % 5).toFixed(1) + 's">' +
        '<span class="stem"></span>' +
        '<svg class="leaf" viewBox="0 0 20 12" aria-hidden="true"><use href="#leaf"/></svg>' +
        '<svg class="leaf l2" viewBox="0 0 20 12" aria-hidden="true"><use href="#leaf"/></svg>' +
        '<button type="button" class="bloom" aria-label="Pick a rose"><svg viewBox="0 0 64 64" aria-hidden="true"><use href="#rose"/></svg></button></div>';
    }
    html += '</div>' + (el.hasAttribute('data-wrap') ? PAPER : '') + PAIL;
    el.innerHTML = html;
  }

  var picked = 0;
  var layer = $('[data-petals]');
  var msg = $('[data-stall-msg]');
  function burst(x, y) {
    if (!layer || reduce || !layer.animate) return;
    for (var i = 0; i < 9; i++) {
      var p = D.createElement('span');
      p.className = 'petal';
      p.style.left = (x - 5) + 'px';
      p.style.top = (y - 7) + 'px';
      layer.appendChild(p);
      var a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
      var dx = Math.cos(a) * d, dy = Math.sin(a) * d - 30;
      var anim = p.animate([
        { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
        { transform: 'translate(' + dx.toFixed(0) + 'px,' + (dy + 90).toFixed(0) + 'px) rotate(' + (Math.random() * 540 - 270).toFixed(0) + 'deg)', opacity: 0 }
      ], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.23,1,.32,1)' });
      anim.onfinish = (function (node) { return function () { if (node.parentNode) node.parentNode.removeChild(node); }; })(p);
    }
  }
  var MSGS = ['Tap a rose to pick it.', 'One rose. Keep going.', 'Two. Smells like Navidad.', 'Three, nearly a bouquet.', 'Four. One more.', 'Wrapped in gold. Feliz Navidad.'];
  function pick(btn) {
    var plant = btn.closest('.plant');
    if (!plant || plant.classList.contains('gone')) return;
    var r = btn.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2);
    plant.classList.add('gone');
    setTimeout(function () { plant.classList.remove('gone'); }, 1800);
    picked++;
    if (msg) {
      msg.textContent = MSGS[Math.min(picked, 5)];
      if (picked >= 5) picked = 0;
    }
    var bk = btn.closest('.bucket');
    if (bk && msg && msg.textContent === MSGS[5]) {
      $$('.stall .bucket').forEach(function (b) {
        if (!b.querySelector('.paper')) { b.insertAdjacentHTML('beforeend', PAPER); }
        var p = b.querySelector('.paper');
        if (p) { void p.offsetWidth; b.classList.add('wrapped');setTimeout(function () { b.classList.remove('wrapped'); }, 2600); }
      });
    }
  }

  safe(function () {
    $$('[data-bucket]').forEach(buildBucket);
    $$('.bucket').forEach(function (b) {
      b.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('.bloom') : null;
        if (btn) pick(btn);
      });
    });
    $$('[data-card]').forEach(function (card) {
      var bk = $('.bucket', card), btn = $('.wrapbtn', card);
      if (!bk || !btn) return;
      btn.addEventListener('click', function () {
        var on = !bk.classList.contains('wrapped');
        bk.classList.toggle('wrapped', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.textContent = on ? 'Unwrap' : 'Wrap it';
        if (on) {
          var r = bk.getBoundingClientRect();
          burst(r.left + r.width / 2, r.top + r.height * 0.3);
        }
      });
    });
  });
})();
