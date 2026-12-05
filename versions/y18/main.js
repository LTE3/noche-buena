/* Noche Buena y18: Coquito pour. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function safe(fn) { try { fn(); } catch (e) { /* keep the page usable */ } }
  var isHome = !!$('#hero');

  /* ---------- glasses: built here so one template serves every page ---------- */
  var GL = {
    coupe: {
      top: 68, drop: 96, cx: 80, end: 130,
      body: 'M18 56H142C142 102 112 130 84 132H76C48 130 18 102 18 56Z',
      parts: ['M76 130H84L83 196H77Z', 'M40 202C40 193 120 193 120 202C120 210 40 210 40 202Z'],
      lines: [],
      shine: 'M28 66C32 90 48 108 64 118',
      sticks: [[86, 112, 124, 36]], anise: [[56, 71]], dust: [38, 122]
    },
    mug: {
      top: 108, drop: 110, cx: 74, end: 188,
      body: 'M30 96H118V168Q118 190 96 190H52Q30 190 30 168Z',
      parts: [],
      lines: ['M118 110H136Q152 110 152 132Q152 158 130 160H117', 'M118 123H134Q140 123 140 132Q140 148 128 148H118'],
      shine: 'M40 106V164',
      sticks: [[66, 150, 100, 70]], anise: [[50, 111]], dust: [38, 108]
    },
    pitcher: {
      top: 90, drop: 130, cx: 78, end: 198,
      body: 'M40 74H116L124 186Q125 200 110 200H46Q31 200 32 186Z',
      parts: [],
      lines: ['M118 90H136Q152 90 152 112V150Q152 172 130 174H122', 'M120 104H133Q139 104 139 114V146Q139 158 128 160H124'],
      shine: 'M46 88L50 180',
      sticks: [[60, 160, 52, 62], [92, 160, 108, 54]], anise: [[84, 93]], dust: [46, 110]
    }
  };
  var gid = 0;

  function buildGlass(svg) {
    var t = GL[svg.getAttribute('data-glass')];
    if (!t || svg.getAttribute('data-built')) return;
    svg.setAttribute('data-built', '1');
    var id = 'cp' + (++gid);
    var seed = 11 + gid * 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    var h = '<defs><clipPath id="' + id + '"><path d="' + t.body + '"/></clipPath></defs>';
    t.parts.forEach(function (d) {
      h += '<path d="' + d + '" fill="rgba(246,232,208,.14)" stroke="rgba(246,232,208,.7)" stroke-width="1.5" stroke-linejoin="round"/>';
    });
    h += '<path d="' + t.body + '" fill="rgba(255,255,255,.06)"/>';
    h += '<g clip-path="url(#' + id + ')"><g class="liq" style="--drop:' + t.drop + 'px">' +
      '<rect x="0" y="' + t.top + '" width="160" height="214" fill="url(#lq)"/>' +
      '<ellipse cx="80" cy="' + t.top + '" rx="78" ry="4.5" fill="#fff3d2" opacity=".6"/></g></g>';
    h += '<path d="' + t.body + '" fill="none" stroke="rgba(246,232,208,.8)" stroke-width="1.6" stroke-linejoin="round"/>';
    t.lines.forEach(function (d) {
      h += '<path d="' + d + '" fill="none" stroke="rgba(246,232,208,.7)" stroke-width="1.6" stroke-linecap="round"/>';
    });
    h += '<path d="' + t.shine + '" fill="none" stroke="rgba(255,255,255,.32)" stroke-width="2.4" stroke-linecap="round"/>';
    /* garnish: cinnamon sticks and star anise */
    h += '<g class="gar">';
    t.sticks.forEach(function (s) {
      h += '<line x1="' + s[0] + '" y1="' + s[1] + '" x2="' + s[2] + '" y2="' + s[3] + '" stroke="#8a3f1a" stroke-width="8" stroke-linecap="round"/>' +
        '<line x1="' + (s[0] + 1) + '" y1="' + s[1] + '" x2="' + (s[2] + 1) + '" y2="' + s[3] + '" stroke="#d98a52" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="' + s[2] + '" cy="' + s[3] + '" r="3" fill="#5c230d"/>';
    });
    h += '</g><g class="gar">';
    t.anise.forEach(function (a) {
      h += '<g transform="translate(' + a[0] + ' ' + a[1] + ')">';
      for (var k = 0; k < 8; k++) {
        h += '<ellipse cx="0" cy="-5.5" rx="2.6" ry="6" fill="#7a3416" transform="rotate(' + (k * 45) + ')"/>';
      }
      h += '<circle r="2.4" fill="#3e1609"/></g>';
    });
    h += '</g>';
    /* cinnamon dust on the surface */
    var cols = ['#b4602e', '#8a3f1a', '#d98a52'];
    for (var i = 0; i < 18; i++) {
      var x = t.dust[0] + rnd() * (t.dust[1] - t.dust[0]);
      var y = t.top - 1 + rnd() * 6;
      var r = 0.8 + rnd() * 1.1;
      h += '<circle class="dp" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + cols[i % 3] + '" style="--k:' + i + '"/>';
    }
    /* the jug spout and stream */
    h += '<g class="pourer"><path d="M62 0H98L91 13Q80 19 69 13Z" transform="translate(' + (t.cx - 80) + ' 0)" fill="url(#spout)"/>' +
      '<rect class="stream" x="' + (t.cx - 3) + '" y="14" width="6" height="' + (t.end - 14) + '" rx="3" fill="url(#lq)"/></g>';
    svg.innerHTML = h;
  }

  function startPour(svg) {
    svg.classList.remove('go');
    void svg.getBoundingClientRect();
    svg.classList.add('go');
  }

  safe(function () {
    $$('svg[data-glass]').forEach(buildGlass);
    $$('.glass[data-auto]').forEach(function (g) { setTimeout(function () { startPour(g); }, 80); });
    $$('[data-repour]').forEach(function (b) {
      b.addEventListener('click', function () {
        var g = $('.glass', b);
        if (g) startPour(g);
      });
    });
  });

  /* ---------- countdown / status ---------- */
  safe(function () {
    var opens = Date.parse(NB.openingDate || '');
    var closes = Date.parse(NB.closingDate || '');
    var live = $('[data-cd-live]');
    var msg = $('[data-cd-msg]');
    var kick = $('[data-kick]');
    var dateEl = $('[data-open-date]');
    var kickDefault = kick ? kick.textContent : '';
    var cd = {};
    $$('[data-cd]').forEach(function (el) { cd[el.getAttribute('data-cd')] = el; });

    if (dateEl && !isNaN(opens)) {
      try {
        dateEl.textContent = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
          hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
        }).format(new Date(opens));
      } catch (e) { var w = dateEl.parentNode; if (w) w.hidden = true; }
    }

    function tick() {
      var now = Date.now();
      var state = 'before';
      if (!isNaN(opens) && now >= opens) state = 'open';
      if (!isNaN(closes) && now >= closes) state = 'closed';
      if (state === 'before') {
        var t = Math.max(0, Math.floor((opens - now) / 1000));
        var parts = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
        Object.keys(cd).forEach(function (k) { if (cd[k]) cd[k].textContent = pad(parts[k]); });
        if (live) live.hidden = false;
        if (msg) msg.hidden = true;
        if (kick) kick.textContent = kickDefault;
      } else {
        var text = state === 'open' ? 'Now Open' : 'See you next Navidad';
        if (live) live.hidden = true;
        if (msg) { msg.hidden = false; msg.textContent = text; }
        if (kick) kick.textContent = state === 'open' ? 'Now Open • Thursday to Sunday' : text;
      }
    }
    if (live || kick) {
      tick();
      setInterval(function () { if (!document.hidden) tick(); }, 1000);
    }
  });

  /* pause ambient loops when the tab is hidden */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  if (!isHome) { window.__nbOk = true; return; }

  /* ---------- home page ---------- */
  safe(function () {
    var burger = $('.burger');
    var panel = $('#menu');
    if (!burger || !panel) return;
    function setMenu(open) {
      panel.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () { setMenu(!panel.classList.contains('is-open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setMenu(false); });
  });

  /* config: hours, package, location */
  safe(function () {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var i = document.createElement('i'); i.className = 'dots'; i.setAttribute('aria-hidden', 'true');
        var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(i); li.appendChild(t);
        list.appendChild(li);
      });
    }
    var closed = $('[data-closed]');
    if (closed) { if (NB.closedLine) closed.textContent = NB.closedLine; else closed.hidden = true; }

    var pkg = $('[data-package]');
    if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
      pkg.innerHTML = '';
      NB.packageIncludes.forEach(function (p) {
        var li = document.createElement('li'); li.textContent = p; pkg.appendChild(li);
      });
    }

    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
    var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'), go = $('[data-google]');
      if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
      if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + q; go.hidden = false; }
    }
    if (NB.instagram) {
      var ig = $('[data-ig]'), igw = $('[data-ig-wrap]');
      if (ig && igw) { ig.href = 'https://instagram.com/' + NB.instagram; igw.hidden = false; }
    }
  });

  /* reserve buttons: same tab when NB.reserveUrl is set */
  safe(function () {
    var url = NB.reserveUrl || '';
    var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
    $$('[data-reserve]').forEach(function (a) {
      if (url) a.setAttribute('href', url);
      if (a.hasAttribute('data-cardbtn') && !url) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var box = a.closest('[data-drink]');
          var m = box && $('[data-msg]', box);
          if (m) m.hidden = false;
        });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (mail) { a.setAttribute('href', mail); return; }
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var box = a.closest('[data-drink]') || a.parentNode;
        var m = box && $('[data-msg]', box);
        if (m) m.hidden = false;
      });
    });
  });

  /* scroll reveals (once); a card pours when it arrives */
  safe(function () {
    var targets = $$('.rv');
    function show(el) {
      el.classList.add('in');
      $$('.glass', el).forEach(function (g) { setTimeout(function () { startPour(g); }, 140); });
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      targets.forEach(function (t) { io.observe(t); });
    } else {
      targets.forEach(show);
    }
  });

  window.__nbOk = true;
})();
