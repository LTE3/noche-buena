/* Noche Buena v49: Los Metales. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document, root = doc.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  window.__nbOk = true;

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------- clave rail: 16 steps, hits on 0,3,6,10,12 (3-2 son) ---------- */
  var HITS = [0, 3, 6, 10, 12];
  $$('[data-clave]').forEach(function (rail) {
    for (var i = 0; i < 16; i++) {
      var d = doc.createElement('i');
      d.style.setProperty('--i', i);
      if (HITS.indexOf(i) > -1) d.className = 'hit';
      rail.appendChild(d);
    }
  });

  /* ---------- countdown ---------- */
  var cdWrap = $('[data-cd-wrap]');
  var cdDate = $('[data-cd-date]');
  var cells = {};
  $$('[data-cd]').forEach(function (el) { cells[el.getAttribute('data-cd')] = el; });
  var secCap = $('[data-cap="s"]');
  var openAt = new Date(NB.openingDate), closeAt = new Date(NB.closingDate);

  function fmtOpen(d) {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit'
      }).format(d);
    } catch (e) { return ''; }
  }
  function setCell(k, v) { if (cells[k] && cells[k].textContent !== v) cells[k].textContent = v; }

  function tick() {
    if (isNaN(openAt.getTime())) { if (cdWrap) cdWrap.hidden = true; return; }
    var now = Date.now(), t = openAt.getTime() - now;
    if (t > 0) {
      var s = Math.floor(t / 1000);
      setCell('d', pad(Math.floor(s / 86400)));
      setCell('h', pad(Math.floor(s % 86400 / 3600)));
      setCell('m', pad(Math.floor(s % 3600 / 60)));
      setCell('s', pad(s % 60));
      if (cdWrap) cdWrap.hidden = false;
      if (cdDate) { cdDate.textContent = 'Opening night: ' + fmtOpen(openAt); cdDate.classList.add('on'); cdDate.hidden = false; }
      if (secCap && !reduce) {
        secCap.classList.add('press');
        setTimeout(function () { secCap.classList.remove('press'); }, 130);
      }
    } else {
      if (cdWrap) cdWrap.hidden = true;
      if (cdDate) {
        var over = !isNaN(closeAt.getTime()) && now >= closeAt.getTime();
        cdDate.textContent = over ? 'See you next Navidad' : 'Now Open';
        cdDate.classList.add('on');
        cdDate.hidden = false;
      }
    }
  }
  if (cdWrap || cdDate) { tick(); setInterval(function () { if (!doc.hidden) tick(); }, 1000); }

  $$('.cap').forEach(function (c) {
    c.addEventListener('click', function () {
      c.classList.add('press');
      setTimeout(function () { c.classList.remove('press'); }, 140);
    });
  });

  /* ---------- reserve + inquire buttons ---------- */
  var url = (NB.reserveUrl || '').trim();
  function showSoon(a) {
    var card = a.closest('[data-card]');
    var s = card && $('[data-soon]', card);
    if (s) s.hidden = false;
  }
  $$('[data-reserve]').forEach(function (a) {
    if (url) { a.setAttribute('href', url); a.removeAttribute('target'); return; }
    if (a.getAttribute('data-reserve') === 'card') {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry')); return; }
    a.addEventListener('click', function () { showSoon(a); });
  });

  /* ---------- package perks from config ---------- */
  var perks = $('[data-perks]');
  if (perks && NB.packageIncludes && NB.packageIncludes.length) {
    perks.innerHTML = '';
    NB.packageIncludes.forEach(function (p) {
      var li = doc.createElement('li'); li.textContent = p; perks.appendChild(li);
    });
  }

  /* ---------- hours as a set list ---------- */
  var list = $('[data-hours]');
  if (list && NB.hours && NB.hours.length) {
    var romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
    var today = '';
    try { today = new Date().toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long' }); } catch (e) {}
    list.innerHTML = '';
    NB.hours.forEach(function (h, i) {
      var li = doc.createElement('li');
      li.className = 'setrow' + (h.day === today ? ' now' : '');
      var no = doc.createElement('span'); no.className = 'no'; no.textContent = romans[i] || String(i + 1);
      var day = doc.createElement('span'); day.className = 'day'; day.textContent = h.day;
      var tn = doc.createElement('span'); tn.className = 'tonight'; tn.textContent = 'Tonight';
      day.appendChild(tn);
      var time = doc.createElement('span'); time.className = 'time'; time.textContent = h.time;
      li.appendChild(no); li.appendChild(day); li.appendChild(time);
      list.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;

  /* ---------- location ---------- */
  function fill(sel, v) { $$(sel).forEach(function (el) { if (v) el.textContent = v; }); }
  fill('[data-venue]', NB.venue);
  fill('[data-address]', NB.address);
  fill('[data-area]', NB.area);
  var q = (NB.mapsQuery || '').trim();
  var maps = $('[data-maps]'), nomap = $('[data-nomap]');
  if (q && maps) {
    var a1 = $('[data-apple]', maps), a2 = $('[data-google]', maps);
    if (a1) a1.setAttribute('href', 'https://maps.apple.com/?q=' + encodeURIComponent(q));
    if (a2) a2.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q));
    maps.hidden = false;
    if (nomap) nomap.hidden = true;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    ig.setAttribute('href', 'https://instagram.com/' + String(NB.instagram).replace(/^@/, ''));
    ig.hidden = false;
  }

  /* ---------- nav ---------- */
  var burger = $('[data-burger]'), menu = $('[data-menu]');
  if (burger && menu) {
    var setMenu = function (open) {
      menu.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    doc.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !menu.contains(e.target) && !burger.contains(e.target)) setMenu(false);
    });
  }

  /* ---------- reveals ---------- */
  var revs = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    revs.forEach(function (r) { rio.observe(r); });
  } else { revs.forEach(function (r) { r.classList.add('in'); }); }

  /* ---------- the horns: swing up, blast, valves press ---------- */
  var horns = $$('.horn');
  var visible = [];
  function press(h) {
    $$('.valve', h).forEach(function (v, i) {
      setTimeout(function () {
        v.classList.add('press');
        setTimeout(function () { v.classList.remove('press'); }, 130);
      }, i * 85 + (i % 2 ? 40 : 0));
    });
    var s = $('.slidego', h);
    if (s) {
      s.classList.add('press');
      setTimeout(function () { s.classList.remove('press'); }, 280);
    }
  }
  function blast(h) {
    h.classList.remove('blast');
    void h.offsetWidth;
    h.classList.add('blast');
    clearTimeout(h._bt);
    h._bt = setTimeout(function () { h.classList.remove('blast'); }, 1500);
    if (!reduce) press(h);
  }
  if (horns.length) {
    if ('IntersectionObserver' in window) {
      var hio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var h = e.target;
          if (e.isIntersecting) {
            if (!h.classList.contains('in')) {
              h.classList.add('in');
              if (!reduce) setTimeout(function () { blast(h); }, 520 + horns.indexOf(h) * 170);
            }
            if (visible.indexOf(h) < 0) visible.push(h);
          } else {
            visible = visible.filter(function (x) { return x !== h; });
          }
        });
      }, { threshold: .35 });
      horns.forEach(function (h) { hio.observe(h); });
    } else { horns.forEach(function (h) { h.classList.add('in'); }); }

    if (!reduce) {
      setInterval(function () {
        if (doc.hidden) return;
        visible.slice().forEach(function (h, i) { setTimeout(function () { blast(h); }, i * 650); });
      }, 5600);
    }
    $$('.hornwrap').forEach(function (w) {
      var h = w.closest('.horn');
      if (!h) return;
      w.addEventListener('click', function () { blast(h); });
      w.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); blast(h); }
      });
    });
  }
})();
