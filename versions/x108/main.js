/* Noche Buena, photo line concept. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var NY = 'America/New_York';
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { /* keep the rest alive */ } }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------- reserve links ---------- */
  safe(function () {
    qa('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
    });
  });

  /* ---------- countdown ---------- */
  safe(function () {
    var cd = qa('[data-cd]'), st = qa('[data-cd-state]'), dt = qa('[data-open-date]'), bf = qa('[data-before]');
    if (!cd.length && !st.length) return;
    var o = new Date(NB.openingDate), c = new Date(NB.closingDate), fmt;
    try {
      fmt = new Intl.DateTimeFormat('en-US', { timeZone: NY, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(o);
    } catch (e) { fmt = o.toDateString(); }
    dt.forEach(function (el) { el.textContent = fmt; });
    var timer = null;
    function put(k, v) { qa('[data-cd-n="' + k + '"]').forEach(function (el) { el.textContent = v; }); }
    function tick() {
      var now = Date.now(), diff = o.getTime() - now;
      if (diff > 0) {
        var s = Math.floor(diff / 1000);
        put('d', pad(Math.floor(s / 86400))); put('h', pad(Math.floor(s % 86400 / 3600)));
        put('m', pad(Math.floor(s % 3600 / 60))); put('s', pad(s % 60));
        cd.forEach(function (el) { el.hidden = false; });
        bf.forEach(function (el) { el.hidden = false; });
        st.forEach(function (el) { el.textContent = 'Opening Night'; });
      } else {
        cd.forEach(function (el) { el.hidden = true; });
        bf.forEach(function (el) { el.hidden = true; });
        st.forEach(function (el) { el.textContent = now < c.getTime() ? 'Now Open' : 'See you next Navidad'; });
      }
    }
    function start() { if (!timer) { tick(); timer = setInterval(tick, 1000); } }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    start();
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  });

  /* ---------- nav ---------- */
  safe(function () {
    var btn = q('[data-burger]'), panel = q('[data-panel]');
    if (!btn || !panel) return;
    function set(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      panel.hidden = !open;
    }
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
    qa('a', panel).forEach(function (l) { l.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) set(false); });
  });

  /* ---------- hours, location, bullets, inquire ---------- */
  safe(function () {
    qa('[data-hours]').forEach(function (ul) {
      if (!NB.hours || !NB.hours.length) return;
      ul.innerHTML = '';
      var tilts = [-2, 2, -1.5, 2.5];
      NB.hours.forEach(function (h, i) {
        var parts = String(h.time).split(/\s*[–—-]\s*/);
        var li = document.createElement('li');
        li.className = 'hang';
        li.setAttribute('data-hang', ''); li.setAttribute('data-rv', '');
        li.setAttribute('data-tilt', String(tilts[i % 4]));
        li.style.setProperty('--tilt', tilts[i % 4] + 'deg');
        li.style.setProperty('--d', String(i));
        li.innerHTML = '<div class="swing"><i class="peg"></i><div class="paper"><div class="num"></div><p class="cap"></p></div></div>';
        var num = li.querySelector('.num'), cap = li.querySelector('.cap');
        var b1 = document.createElement('b'); b1.textContent = parts[0];
        num.appendChild(b1);
        if (parts.length > 1) {
          var to = document.createElement('i'); to.textContent = 'to';
          var b2 = document.createElement('b'); b2.textContent = parts[1];
          num.appendChild(to); num.appendChild(b2);
        }
        cap.textContent = h.day;
        ul.appendChild(li);
      });
    });
    qa('[data-closed]').forEach(function (el) { if (NB.closedLine) el.textContent = NB.closedLine; });
    qa('[data-venue]').forEach(function (el) { if (NB.venue) el.textContent = NB.venue; });
    qa('[data-address]').forEach(function (el) { if (NB.address) el.textContent = NB.address; });
    qa('[data-area]').forEach(function (el) { if (NB.area) el.textContent = NB.area; });
    var mq = NB.mapsQuery;
    qa('[data-map]').forEach(function (a) {
      if (!mq) { a.hidden = true; return; }
      a.hidden = false;
      a.href = a.getAttribute('data-map') === 'apple'
        ? 'https://maps.apple.com/?q=' + encodeURIComponent(mq)
        : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(mq);
    });
    qa('[data-nomap]').forEach(function (el) { el.hidden = !!mq; });
    qa('[data-ig]').forEach(function (a) {
      if (!NB.instagram) { a.hidden = true; return; }
      a.hidden = false; a.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
    });
    qa('[data-pkg]').forEach(function (ul) {
      if (!NB.packageIncludes || !NB.packageIncludes.length) return;
      ul.innerHTML = '';
      NB.packageIncludes.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    });
    qa('[data-inquire]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (NB.email) { window.location.href = 'mailto:' + NB.email; return; }
        var note = b.parentNode && b.parentNode.querySelector('[data-inq-note]');
        if (note) note.hidden = false;
      });
    });
  });

  /* ---------- drawn scenes for the instant photos ---------- */
  var SC = {};
  function sp(cx, cy, R, r, n) {
    var p = [], i, a, rr;
    for (i = 0; i < n * 2; i++) {
      a = -Math.PI / 2 + i * Math.PI / n; rr = i % 2 ? r : R;
      p.push((cx + Math.cos(a) * rr).toFixed(1) + ',' + (cy + Math.sin(a) * rr).toFixed(1));
    }
    return p.join(' ');
  }
  function glit(list, fill) {
    var s = '';
    list.forEach(function (p) { s += '<polygon points="' + sp(p[0], p[1], p[2], p[2] * 0.4, 4) + '" fill="' + (fill || '#FBE3A0') + '" opacity=".85"/>'; });
    return s;
  }
  function bust(cx, cy, skin, cloth, hat) {
    var s = '<ellipse cx="' + cx + '" cy="' + (cy + 30) + '" rx="17" ry="14" fill="' + cloth + '"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="10" fill="' + skin + '"/>';
    s += '<circle cx="' + (cx - 3.5) + '" cy="' + (cy - 1) + '" r="1.2" fill="#1c0307"/><circle cx="' + (cx + 3.5) + '" cy="' + (cy - 1) + '" r="1.2" fill="#1c0307"/>';
    s += '<path d="M' + (cx - 4) + ' ' + (cy + 4) + 'Q' + cx + ' ' + (cy + 8) + ' ' + (cx + 4) + ' ' + (cy + 4) + '" stroke="#1c0307" stroke-width="1.2" fill="none"/>';
    if (hat) {
      s += '<path d="M' + (cx - 10) + ' ' + (cy - 6) + 'Q' + (cx - 8) + ' ' + (cy - 22) + ' ' + (cx + 4) + ' ' + (cy - 26) + 'Q' + (cx + 8) + ' ' + (cy - 14) + ' ' + (cx + 10) + ' ' + (cy - 6) + 'z" fill="#C1121F"/>';
      s += '<rect x="' + (cx - 11) + '" y="' + (cy - 9) + '" width="22" height="5" rx="2.5" fill="#FFF4E0"/><circle cx="' + (cx + 4) + '" cy="' + (cy - 26) + '" r="3" fill="#FFF4E0"/>';
    } else {
      s += '<path d="M' + (cx - 10) + ' ' + (cy - 2) + 'Q' + (cx - 10) + ' ' + (cy - 12) + ' ' + cx + ' ' + (cy - 12) + 'Q' + (cx + 10) + ' ' + (cy - 12) + ' ' + (cx + 10) + ' ' + (cy - 2) + 'Q' + (cx + 4) + ' ' + (cy - 8) + ' ' + cx + ' ' + (cy - 8) + 'Q' + (cx - 4) + ' ' + (cy - 8) + ' ' + (cx - 10) + ' ' + (cy - 2) + 'z" fill="#2a1008"/>';
    }
    return s;
  }
  SC.cocktail = function () {
    return '<rect width="120" height="100" fill="#6b0a18"/><circle cx="60" cy="48" r="44" fill="#C1121F" opacity=".35"/>' +
      glit([[16, 20, 4], [102, 30, 3], [96, 78, 3.4], [22, 70, 2.6]]) +
      '<path d="M32 28H88Q86 58 60 63Q34 58 32 28Z" fill="#FFF4E0" opacity=".92"/>' +
      '<path d="M35 34H85Q82 55 60 59Q38 55 35 34Z" fill="#D3202F"/><path d="M35 34H85" stroke="#F8D88A" stroke-width="1.4"/>' +
      '<path d="M42 40Q46 52 56 56" stroke="#fff" stroke-width="2" fill="none" opacity=".45" stroke-linecap="round"/>' +
      '<rect x="58" y="62" width="4" height="22" fill="#FFF4E0" opacity=".92"/><ellipse cx="60" cy="86" rx="17" ry="3.5" fill="#FFF4E0" opacity=".92"/>' +
      '<polygon points="' + sp(80, 27, 8, 3.4, 8) + '" fill="#E3A93C" stroke="#B27A22" stroke-width=".6"/>' +
      '<circle cx="49" cy="29" r="3.6" fill="#E02B35"/><circle cx="55" cy="26.5" r="3.6" fill="#B01020"/>' +
      '<path d="M42 28Q46 18 54 14M48 21l-5-2M51 17l5-3" stroke="#2f7a46" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
  };
  SC.lights = function () {
    var s = '<rect width="120" height="100" fill="#2a0509"/><circle cx="60" cy="52" r="46" fill="#7a0c1c" opacity=".5"/>' +
      '<path d="M0 24Q60 60 120 24" fill="none" stroke="#E3C28A" stroke-width="1.6"/>';
    var pts = [[12, 30.5, '#F8D88A'], [36, 39.1, '#FF5A62'], [60, 42, '#FFF1C2'], [84, 39.1, '#F8D88A'], [108, 30.5, '#FF5A62']];
    pts.forEach(function (p) {
      s += '<circle cx="' + p[0] + '" cy="' + (p[1] + 13) + '" r="12" fill="' + p[2] + '" opacity=".25"/>' +
        '<rect x="' + (p[0] - 2) + '" y="' + (p[1] - 1) + '" width="4" height="5" fill="#B27A22"/>' +
        '<ellipse cx="' + p[0] + '" cy="' + (p[1] + 11) + '" rx="4.4" ry="6.4" fill="' + p[2] + '"/>';
    });
    s += '<path d="M0 70Q60 96 120 70V100H0Z" fill="#1c0307" opacity=".7"/>' + glit([[20, 74, 3], [98, 82, 3.4], [60, 84, 2.4]]);
    return s;
  };
  SC.poinsettia = function () {
    var s = '<rect width="120" height="100" fill="#2a0509"/><circle cx="60" cy="50" r="46" fill="#8E0B1A" opacity=".45"/>', i;
    for (i = 0; i < 8; i++) s += '<ellipse cx="60" cy="27" rx="9" ry="22" transform="rotate(' + (i * 45) + ' 60 50)" fill="#B01020"/>';
    for (i = 0; i < 8; i++) s += '<ellipse cx="60" cy="31" rx="7" ry="16" transform="rotate(' + (i * 45 + 22.5) + ' 60 50)" fill="#E02B35"/>';
    for (i = 0; i < 8; i++) s += '<path d="M60 50L60 22" stroke="#7a0c1c" stroke-width=".8" transform="rotate(' + (i * 45 + 22.5) + ' 60 50)" opacity=".6"/>';
    s += '<circle cx="60" cy="50" r="7" fill="#B27A22"/><circle cx="57" cy="48" r="2.4" fill="#F8D88A"/><circle cx="63" cy="47" r="2.4" fill="#F8D88A"/><circle cx="61" cy="53" r="2.4" fill="#FBE3A0"/><circle cx="56" cy="53" r="2" fill="#F8D88A"/>';
    return s + glit([[16, 18, 3.6], [104, 22, 3], [100, 84, 3.4], [18, 80, 2.6]]);
  };
  SC.lantern = function () {
    return '<rect width="120" height="100" fill="#240509"/><circle cx="60" cy="58" r="46" fill="#F8D88A" opacity=".2"/><circle cx="60" cy="58" r="28" fill="#F8D88A" opacity=".2"/>' +
      '<rect y="84" width="120" height="16" fill="#12020a"/>' +
      '<path d="M16 84l2-22h18l2 22z" fill="#F7E8D0" opacity=".9"/><path d="M82 84l2-26h20l2 26z" fill="#F7E8D0" opacity=".9"/>' +
      '<path d="M40 30H80L85 84H35Z" fill="#F7E8D0"/><path d="M40 30H80L82 40H38Z" fill="#E7CFA6"/>' +
      '<polygon points="' + sp(60, 56, 10, 4, 5) + '" fill="#FFC857"/><circle cx="48" cy="72" r="4" fill="#FFC857"/><circle cx="72" cy="72" r="4" fill="#FFC857"/><circle cx="60" cy="74" r="2.6" fill="#FFC857"/>' +
      '<polygon points="' + sp(27, 72, 4, 1.8, 4) + '" fill="#FFC857"/><polygon points="' + sp(94, 72, 4, 1.8, 4) + '" fill="#FFC857"/>' +
      glit([[14, 16, 3.4], [104, 20, 3], [66, 14, 2.4]]);
  };
  SC.dance = function () {
    var s = '<rect width="120" height="100" fill="#4d0610"/>';
    s += '<path d="M60 22L22 100H98Z" fill="#F8D88A" opacity=".1"/><path d="M60 22L50 100H86Z" fill="#F8D88A" opacity=".08"/>';
    s += '<path d="M60 0V10" stroke="#E3C28A" stroke-width="1"/><circle cx="60" cy="18" r="9" fill="#F7E8D0"/><path d="M52 14H68M51 19H69M54 24H66M60 9V27M55 10V26M65 10V26" stroke="#B27A22" stroke-width=".7" fill="none"/>';
    s += '<ellipse cx="60" cy="92" rx="48" ry="6" fill="#1c0307" opacity=".6"/>';
    s += '<circle cx="45" cy="46" r="6.5" fill="#DDA070"/><path d="M38 44Q40 36 47 37Q53 38 52 46Q47 41 38 44z" fill="#1b0a08"/>';
    s += '<path d="M42 53H49L60 90H28Z" fill="#E02B35"/><path d="M28 90H60" stroke="#F8D88A" stroke-width="2"/><path d="M34 76Q44 82 56 76" stroke="#B01020" stroke-width="1.4" fill="none"/>';
    s += '<circle cx="76" cy="44" r="6.5" fill="#F3CDA6"/><path d="M69 42Q71 34 77 35Q83 36 82 43Q77 39 69 42z" fill="#3a1b10"/>';
    s += '<path d="M70 51H82L86 90H67Z" fill="#1c0307" stroke="#F8D88A" stroke-width=".9"/><path d="M76 51L76 62" stroke="#E02B35" stroke-width="2"/>';
    s += '<path d="M49 56Q60 52 70 55" stroke="#DDA070" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M43 55Q34 46 38 36" stroke="#DDA070" stroke-width="3" fill="none" stroke-linecap="round"/>';
    return s + glit([[14, 40, 3], [106, 50, 3.4], [100, 14, 2.4]]);
  };
  SC.door = function () {
    return '<rect width="120" height="100" fill="#2a0a0f"/>' +
      '<g stroke="#4d0610" stroke-width="1" opacity=".8"><path d="M0 20H120M0 40H120M0 60H120M0 80H120"/><path d="M20 0V20M70 0V20M45 20V40M95 20V40M20 40V60M70 40V60M45 60V80M95 60V80M20 80V100M70 80V100"/></g>' +
      '<circle cx="60" cy="44" r="40" fill="#E3A93C" opacity=".14"/>' +
      '<path d="M36 90V44Q36 18 60 18Q84 18 84 44V90Z" fill="#6b0813" stroke="#B27A22" stroke-width="3"/>' +
      '<path d="M42 90V46Q42 24 60 24Q78 24 78 46V90Z" fill="#8E0B1A"/>' +
      '<circle cx="60" cy="46" r="8.5" fill="#F8D88A"/><circle cx="60" cy="46" r="8.5" fill="none" stroke="#B27A22" stroke-width="2"/>' +
      '<path d="M54 46H66M60 40V52" stroke="#B27A22" stroke-width="1"/>' +
      '<circle cx="73" cy="66" r="2.6" fill="#F8D88A"/><rect x="48" y="62" width="24" height="3" fill="#B27A22" opacity=".0"/>' +
      '<path d="M96 14v6" stroke="#B27A22" stroke-width="1.4"/><path d="M92 22H100L98 30H94Z" fill="#F8D88A"/><circle cx="96" cy="26" r="12" fill="#F8D88A" opacity=".25"/>' +
      '<rect y="90" width="120" height="10" fill="#12020a"/>';
  };
  SC.crowd = function () {
    return '<rect width="120" height="100" fill="#5a0a14"/><circle cx="60" cy="40" r="44" fill="#C1121F" opacity=".3"/>' +
      bust(28, 54, '#DDA070', '#E3A93C', true) + bust(92, 54, '#8A5634', '#F7E8D0', true) + bust(60, 48, '#F3CDA6', '#E02B35', false) +
      '<path d="M40 26Q46 20 52 26L50 34H42Z" fill="#FFF4E0" opacity=".92"/><path d="M68 26Q74 20 80 26L78 34H70Z" fill="#FFF4E0" opacity=".92"/>' +
      '<polygon points="' + sp(60, 22, 7, 2.8, 4) + '" fill="#F8D88A"/>' + glit([[12, 18, 3], [108, 18, 3.4]]);
  };
  SC.candle = function () {
    return '<rect width="120" height="100" fill="#2a0509"/><circle cx="60" cy="46" r="46" fill="#F8D88A" opacity=".18"/><circle cx="60" cy="46" r="24" fill="#F8D88A" opacity=".2"/>' +
      '<ellipse cx="60" cy="80" rx="50" ry="9" fill="#8E0B1A"/><ellipse cx="60" cy="77" rx="50" ry="8" fill="#B01020"/>' +
      '<rect x="53" y="42" width="14" height="34" fill="#F7E8D0"/><rect x="53" y="42" width="5" height="34" fill="#E7CFA6"/><ellipse cx="60" cy="42" rx="7" ry="2.4" fill="#FBF1DF"/>' +
      '<path d="M60 22Q55 32 56.5 38Q60 41 63.5 38Q65 32 60 22z" fill="#FFC857"/><path d="M60 30Q58 35 60 38Q62 35 60 30z" fill="#FFF1C2"/>' +
      '<path d="M22 54H40Q39 66 31 68Q23 66 22 54z" fill="#FFF4E0" opacity=".9"/><path d="M24 58H38Q37 65 31 66Q25 65 24 58z" fill="#D3202F"/><rect x="30" y="68" width="2" height="8" fill="#FFF4E0"/>' +
      '<path d="M80 54H98Q97 66 89 68Q81 66 80 54z" fill="#FFF4E0" opacity=".9"/><path d="M82 58H96Q95 65 89 66Q83 65 82 58z" fill="#E3A93C"/><rect x="88" y="68" width="2" height="8" fill="#FFF4E0"/>' +
      glit([[16, 20, 3], [104, 24, 3.4], [92, 40, 2.2]]);
  };
  SC.mug = function () {
    return '<rect width="120" height="100" fill="#7a0c1c"/><circle cx="60" cy="52" r="42" fill="#E02B35" opacity=".3"/>' +
      '<ellipse cx="58" cy="85" rx="36" ry="6" fill="#2a0508" opacity=".5"/>' +
      '<path d="M82 46Q101 46 101 60Q101 74 80 72" fill="none" stroke="#FBF1DF" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M34 36H82V70Q82 84 68 84H48Q34 84 34 70Z" fill="#FBF1DF"/><path d="M34 52H82V62H34Z" fill="#C1121F"/>' +
      '<polygon points="' + sp(58, 57, 5.5, 2.4, 4) + '" fill="#F4C95D"/>' +
      '<ellipse cx="58" cy="36" rx="24" ry="5.5" fill="#4d0610" stroke="#FBF1DF" stroke-width="2"/>' +
      '<path d="M40 44Q38 64 44 76" stroke="#fff" stroke-width="2.4" fill="none" opacity=".5" stroke-linecap="round"/>' +
      '<path d="M50 28Q46 20 52 14Q57 8 52 2M64 28Q60 20 66 14Q71 8 66 2" stroke="#F7E8D0" stroke-width="1.8" fill="none" opacity=".5" stroke-linecap="round"/>' +
      glit([[14, 22, 3.4], [108, 26, 3], [106, 84, 2.6]]);
  };
  SC.pin = function () {
    return '<rect width="120" height="100" fill="#3a0610"/>' +
      '<g stroke="#7a0c1c" stroke-width="3" fill="none" stroke-linecap="round"><path d="M0 70Q40 60 70 76T120 60"/><path d="M30 0Q40 40 20 100"/><path d="M96 0Q80 40 100 100"/></g>' +
      '<ellipse cx="60" cy="82" rx="30" ry="7" fill="none" stroke="#E3A93C" stroke-width="1.4" opacity=".6"/><ellipse cx="60" cy="82" rx="18" ry="4" fill="none" stroke="#E3A93C" stroke-width="1.4" opacity=".8"/>' +
      '<path d="M60 12C44 12 36 24 36 36c0 18 24 46 24 46s24-28 24-46C84 24 76 12 60 12z" fill="#C1121F" stroke="#F8D88A" stroke-width="2.4"/>' +
      '<polygon points="' + sp(60, 38, 11, 4.6, 4) + '" fill="#FBE3A0"/>' + glit([[16, 20, 3], [104, 16, 3.4]]);
  };

  safe(function () {
    qa('[data-scene]').forEach(function (el) {
      var f = SC[el.getAttribute('data-scene')];
      if (!f) return;
      el.innerHTML = '<svg viewBox="0 0 120 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' + f() + '</svg>';
    });
  });

  /* ---------- fairy lights, drawn to the real width ---------- */
  function fairy() {
    qa('[data-fairy]').forEach(function (svg) {
      var W = Math.round(svg.getBoundingClientRect().width || window.innerWidth || 390), H = 46;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var n = Math.max(4, Math.round(W / 64)), seg = W / n, y0 = 5, sag = 13, d = 'M0 ' + y0, g = '', i;
      var cols = ['#F8D88A', '#FF5A62', '#FFF1C2'];
      for (i = 0; i < n; i++) {
        var x1 = (i + 1) * seg, cx = i * seg + seg / 2, by = y0 + sag + 4, c = cols[i % 3];
        d += ' Q' + cx.toFixed(1) + ' ' + (y0 + 2 * sag) + ' ' + x1.toFixed(1) + ' ' + y0;
        g += '<g class="b' + (i % 3) + '"><circle class="gl" cx="' + cx.toFixed(1) + '" cy="' + (by + 6) + '" r="10" fill="' + c + '"/>' +
          '<rect x="' + (cx - 2).toFixed(1) + '" y="' + (by - 2) + '" width="4" height="5" fill="#B27A22"/>' +
          '<ellipse cx="' + cx.toFixed(1) + '" cy="' + (by + 6) + '" rx="3.6" ry="5" fill="' + c + '"/></g>';
      }
      svg.innerHTML = '<path class="w" d="' + d + '"/>' + g;
    });
  }
  safe(function () {
    fairy();
    var t = 0;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { safe(fairy); }, 200); });
  });

  /* ---------- scroll reveals + "developing" photos ---------- */
  safe(function () {
    var items = qa('[data-rv]');
    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      qa('.hang').forEach(function (el) { el.classList.add('dv'); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    items.forEach(function (el) { io.observe(el); });
    var dev = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('dv'); dev.unobserve(e.target); } });
    }, { threshold: 0.25 });
    qa('.hang').forEach(function (el) { if (el.querySelector('.ph')) dev.observe(el); });
    setTimeout(function () { qa('.hang').forEach(function (el) { el.classList.add('dv'); }); }, 6000);
  });

  /* ---------- signature: pegged photos that swing ---------- */
  safe(function () {
    var items = [], running = false, last = 0, vis = null;
    if ('IntersectionObserver' in window) {
      vis = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.target.__hg) e.target.__hg.vis = e.isIntersecting; });
      }, { threshold: 0 });
    }
    function wake() {
      if (running || reduce) return;
      running = true; last = performance.now(); requestAnimationFrame(step);
    }
    function step(ts) {
      var dt = Math.min(34, ts - last) / 16.67, moving = false;
      last = ts;
      items.forEach(function (it) {
        if (it.a === 0 && it.v === 0) return;
        it.v += (-0.012 * it.a - 0.03 * it.v) * dt;
        it.a += it.v * dt;
        if (it.a > 16) { it.a = 16; it.v *= -0.4; } else if (it.a < -16) { it.a = -16; it.v *= -0.4; }
        if (Math.abs(it.a) < 0.03 && Math.abs(it.v) < 0.015) {
          it.a = 0; it.v = 0; it.sw.style.transform = 'rotate(' + it.tilt + 'deg)';
        } else {
          moving = true;
          it.sw.style.transform = 'rotate(' + (it.tilt + it.a).toFixed(2) + 'deg)';
        }
      });
      if (moving && !document.hidden) requestAnimationFrame(step); else running = false;
    }
    function nudge(it, imp) { if (it) { it.v += imp * it.amp; } }
    function push(it, e, mult) {
      var r = it.li.getBoundingClientRect(), half = r.width / 2 || 1;
      var dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + half)) / half));
      var imp = (dx >= 0 ? -1 : 1) * (0.9 + Math.abs(dx) * 0.6) * (mult || 1);
      nudge(it, imp);
      nudge(it.li.previousElementSibling && it.li.previousElementSibling.__hg, imp * 0.35);
      nudge(it.li.nextElementSibling && it.li.nextElementSibling.__hg, imp * 0.35);
      wake();
    }
    function reg(li, idx) {
      if (li.__hg) return;
      var sw = li.querySelector('.swing');
      if (!sw) return;
      var it = { li: li, sw: sw, idx: idx, tilt: parseFloat(li.getAttribute('data-tilt')) || 0, amp: parseFloat(li.getAttribute('data-amp')) || 1, a: 0, v: 0, vis: true };
      li.__hg = it; items.push(it);
      if (!reduce) {
        li.addEventListener('pointerenter', function (e) { push(it, e, 1); });
        li.addEventListener('pointerdown', function (e) { push(it, e, 2); });
      }
      if (vis) vis.observe(li);
    }
    qa('[data-hang]').forEach(reg);
    if (reduce) return;

    /* scroll is a breeze along the line */
    var lastY = window.pageYOffset || 0, pend = 0, sched = false;
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset || 0; pend += y - lastY; lastY = y;
      if (sched) return;
      sched = true;
      requestAnimationFrame(function () {
        sched = false;
        var imp = Math.max(-1.1, Math.min(1.1, pend * 0.03)); pend = 0;
        if (Math.abs(imp) < 0.06) return;
        items.forEach(function (it) { if (it.vis) it.v += imp * it.amp * (0.6 + (it.idx % 3) * 0.25); });
        wake();
      });
    }, { passive: true });

    /* a slow ambient breeze so the line is never dead still */
    setInterval(function () {
      if (document.hidden || !items.length) return;
      var shown = items.filter(function (it) { return it.vis; });
      if (!shown.length) return;
      var it = shown[Math.floor(Math.random() * shown.length)];
      it.v += (Math.random() < 0.5 ? -1 : 1) * 0.3 * it.amp; wake();
    }, 3600);

    /* the splash: letters swing out as you come in */
    var enter = q('[data-enter]');
    if (enter) {
      enter.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        e.preventDefault();
        items.forEach(function (it, i) { it.v += (i % 2 ? 1 : -1) * 2.4; });
        wake();
        var href = enter.getAttribute('href');
        setTimeout(function () { window.location.href = href; }, 420);
      });
    }
  });

  window.__nbReady = true;
})();
