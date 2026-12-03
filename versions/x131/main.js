/* Noche Buena x131: parade floats. Floats are drawn here as inline SVG and roll in one by one. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  root.classList.add('ok');

  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- shared SVG gradients (one hidden svg, referenced everywhere) ---------- */
  var defs = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe3a2"/><stop offset=".45" stop-color="#e8ad48"/><stop offset="1" stop-color="#a8691f"/></linearGradient>' +
    '<linearGradient id="gRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0334b"/><stop offset="1" stop-color="#8e0d1f"/></linearGradient>' +
    '<linearGradient id="gWine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b0c19"/><stop offset="1" stop-color="#2a0206"/></linearGradient>' +
    '<radialGradient id="gGlow"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="gPetal" cx=".5" cy=".95" r=".95"><stop offset="0" stop-color="#ff6176"/><stop offset="1" stop-color="#b3122b"/></radialGradient>' +
    '</defs></svg>';
  if (document.body) { document.body.insertAdjacentHTML('afterbegin', defs); }

  /* ---------- art helpers ---------- */
  function star(cx, cy, R, r) {
    var p = [];
    for (var i = 0; i < 8; i++) {
      var a = Math.PI / 4 * i - Math.PI / 2, rad = i % 2 ? r : R;
      p.push((cx + Math.cos(a) * rad).toFixed(1) + ' ' + (cy + Math.sin(a) * rad).toFixed(1));
    }
    return 'M' + p.join('L') + 'Z';
  }

  function wheel(cx, cy, r) {
    var s = '<g class="wh"><g class="whs"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#1a0407" stroke="url(#gGold)" stroke-width="3"/>';
    for (var i = 0; i < 4; i++) {
      var a = Math.PI / 4 * i, dx = Math.cos(a) * (r - 3), dy = Math.sin(a) * (r - 3);
      s += '<line x1="' + (cx - dx).toFixed(1) + '" y1="' + (cy - dy).toFixed(1) + '" x2="' + (cx + dx).toFixed(1) + '" y2="' + (cy + dy).toFixed(1) + '" stroke="#e8ad48" stroke-width="2"/>';
    }
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="url(#gGold)"/></g></g>';
    return s;
  }

  function chassis() {
    var s = '<ellipse cx="130" cy="165" rx="112" ry="4" fill="#000" opacity=".35"/>';
    s += '<rect x="12" y="100" width="236" height="32" rx="5" fill="url(#gRed)" stroke="#2a0206" stroke-width="1.5"/>';
    s += '<rect x="12" y="100" width="236" height="7" rx="3" fill="url(#gGold)"/>';
    s += '<rect x="12" y="125" width="236" height="7" rx="3" fill="url(#gGold)"/>';
    var i;
    for (i = 0; i < 12; i++) {
      s += '<circle class="bulb" style="animation-delay:' + (i * 0.18).toFixed(2) + 's" cx="' + (26 + i * 19.8).toFixed(1) + '" cy="116" r="3.6" fill="' + (i % 2 ? '#fff1c9' : '#f6ce7c') + '"/>';
    }
    for (i = 0; i < 23; i++) {
      s += '<path d="M' + (14 + i * 10.2).toFixed(1) + ' 132h8l-4 9z" fill="#e8ad48"/>';
    }
    s += wheel(62, 148, 17) + wheel(198, 148, 17);
    return s;
  }

  function bell(x, y, d) {
    return '<g transform="translate(' + x + ' ' + y + ')"><g class="swing" style="animation-delay:' + d + 's">' +
      '<line x1="0" y1="-14" x2="0" y2="2" stroke="#e8ad48" stroke-width="2"/>' +
      '<path d="M-17 36C-17 12 -9 2 0 2C9 2 17 12 17 36Z" fill="url(#gGold)" stroke="#a8691f" stroke-width="1.5"/>' +
      '<path d="M-6 10C-11 16 -12 24 -12 32" fill="none" stroke="#fff1c9" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M-20 36H20" stroke="#a8691f" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="0" cy="42" r="4.5" fill="#a8691f"/></g></g>';
  }

  function lantern(x, cy, rx, ry, d) {
    var top = cy - ry, s = '<line x1="' + x + '" y1="22" x2="' + x + '" y2="' + top + '" stroke="#e8ad48" stroke-width="1.5"/>';
    s += '<ellipse cx="' + x + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="url(#gRed)" stroke="#e8ad48" stroke-width="2"/>';
    s += '<ellipse class="flick" style="animation-delay:' + d + 's" cx="' + x + '" cy="' + cy + '" rx="' + (rx * 0.62) + '" ry="' + (ry * 0.72) + '" fill="url(#gGlow)"/>';
    s += '<path d="M' + x + ' ' + top + 'Q' + (x - rx * 0.55) + ' ' + cy + ' ' + x + ' ' + (cy + ry) + 'M' + x + ' ' + top + 'Q' + (x + rx * 0.55) + ' ' + cy + ' ' + x + ' ' + (cy + ry) + '" fill="none" stroke="#e8ad48" stroke-width="1.3"/>';
    s += '<rect x="' + (x - 5) + '" y="' + (top - 3) + '" width="10" height="5" rx="1.5" fill="url(#gGold)"/>';
    s += '<rect x="' + (x - 5) + '" y="' + (cy + ry - 2) + '" width="10" height="5" rx="1.5" fill="url(#gGold)"/>';
    s += '<path d="M' + x + ' ' + (cy + ry + 3) + 'v7" stroke="#e8ad48" stroke-width="2" stroke-linecap="round"/>';
    return s;
  }

  function drum(x, y, rot) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">' +
      '<path d="M-22 0C-27 20-21 44-16 58H16C21 44 27 20 22 0Z" fill="url(#gRed)" stroke="#2a0206" stroke-width="1.5"/>' +
      '<path d="M-24 14Q0 21 24 14M-19 42Q0 48 19 42" fill="none" stroke="url(#gGold)" stroke-width="4"/>' +
      '<path d="M-14 8C-17 22 -14 38 -11 52" fill="none" stroke="#ff8a98" stroke-width="2" opacity=".55" stroke-linecap="round"/>' +
      '<ellipse cx="0" cy="0" rx="22" ry="6.5" fill="#fbeacb" stroke="url(#gGold)" stroke-width="3"/></g>';
  }

  var art = {
    star: function () {
      return '<circle cx="130" cy="48" r="50" fill="url(#gGlow)"/>' +
        '<path d="M96 100L108 76H152L164 100Z" fill="url(#gWine)" stroke="#e8ad48" stroke-width="2"/>' +
        '<rect x="124" y="58" width="12" height="20" fill="url(#gGold)"/>' +
        '<path d="' + star(130, 44, 40, 12) + '" fill="url(#gGold)" stroke="#fff1c9" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<path d="' + star(130, 44, 15, 5) + '" fill="#fff6d8" opacity=".85"/>' +
        '<path class="twk" d="' + star(54, 62, 11, 3.5) + '" fill="#f6ce7c"/>' +
        '<path class="twk d2" d="' + star(208, 56, 13, 4) + '" fill="#f6ce7c"/>' +
        '<path class="twk d3" d="' + star(190, 86, 7, 2.4) + '" fill="#fff1c9"/>' +
        '<path d="M106 100c-8-2-12-8-12-14 8 0 13 5 12 14z" fill="#2f6b3f"/>';
    },
    poinsettia: function () {
      var s = '<path d="M96 100Q130 80 164 100Z" fill="url(#gGold)"/>', i;
      for (i = 0; i < 3; i++) { s += '<ellipse cx="130" cy="30" rx="6" ry="22" transform="rotate(' + (22 + i * 120) + ' 130 52)" fill="#2f6b3f"/>'; }
      for (i = 0; i < 8; i++) { s += '<ellipse cx="130" cy="30" rx="10" ry="22" transform="rotate(' + (i * 45) + ' 130 52)" fill="url(#gPetal)" stroke="#6b0c19" stroke-width="1"/>'; }
      for (i = 0; i < 8; i++) { s += '<ellipse cx="130" cy="38" rx="6.5" ry="14" transform="rotate(' + (22.5 + i * 45) + ' 130 52)" fill="#ff6b7e" opacity=".9"/>'; }
      s += '<circle cx="130" cy="52" r="9" fill="url(#gGold)"/>';
      for (i = 0; i < 6; i++) { s += '<circle cx="' + (130 + Math.cos(i * 1.047) * 5).toFixed(1) + '" cy="' + (52 + Math.sin(i * 1.047) * 5).toFixed(1) + '" r="1.6" fill="#fff1c9"/>'; }
      s += '<path class="twk" d="' + star(52, 50, 9, 3) + '" fill="#f6ce7c"/><path class="twk d2" d="' + star(212, 46, 10, 3.2) + '" fill="#f6ce7c"/>';
      return s;
    },
    bells: function () {
      return '<path d="M58 100C58 18 202 18 202 100" fill="none" stroke="url(#gGold)" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M130 29c-12-12-22 0-12 6l12-6zM130 29c12-12 22 0 12 6l-12-6z" fill="url(#gRed)" stroke="#6b0c19" stroke-width="1"/>' +
        '<circle cx="130" cy="30" r="4" fill="url(#gGold)"/>' +
        bell(100, 46, 0) + bell(160, 46, -0.6) +
        '<path class="twk" d="' + star(130, 76, 8, 2.6) + '" fill="#fff1c9"/>';
    },
    lantern: function () {
      return '<path d="M38 22H222" stroke="url(#gGold)" stroke-width="5" stroke-linecap="round"/>' +
        lantern(62, 58, 17, 22, 0) + lantern(130, 62, 21, 27, -0.7) + lantern(198, 58, 17, 22, -1.3);
    },
    clock: function () {
      var s = '<circle cx="130" cy="54" r="48" fill="url(#gGlow)"/><path d="M112 94L102 100M148 94L158 100" stroke="#e8ad48" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="130" cy="54" r="42" fill="url(#gGold)"/><circle cx="130" cy="54" r="35" fill="#fbeacb"/>', i;
      for (i = 0; i < 12; i++) {
        var a = i * Math.PI / 6, r1 = i % 3 ? 29 : 26, r2 = 32;
        s += '<line x1="' + (130 + Math.sin(a) * r1).toFixed(1) + '" y1="' + (54 - Math.cos(a) * r1).toFixed(1) + '" x2="' + (130 + Math.sin(a) * r2).toFixed(1) + '" y2="' + (54 - Math.cos(a) * r2).toFixed(1) + '" stroke="#6b0c19" stroke-width="' + (i % 3 ? 1.5 : 3) + '" stroke-linecap="round"/>';
      }
      s += '<line x1="130" y1="54" x2="139" y2="69" stroke="#2a0206" stroke-width="4" stroke-linecap="round"/>' +
        '<g class="hand"><line x1="130" y1="54" x2="130" y2="26" stroke="#8e0d1f" stroke-width="3" stroke-linecap="round"/></g>' +
        '<circle cx="130" cy="54" r="4" fill="#a8691f"/>' +
        '<path class="twk" d="' + star(60, 40, 10, 3.2) + '" fill="#f6ce7c"/><path class="twk d2" d="' + star(204, 70, 9, 3) + '" fill="#f6ce7c"/>';
      return s;
    },
    conga: function () {
      return drum(98, 36, -4) + drum(160, 30, 5) +
        '<g class="note"><circle cx="212" cy="64" r="4.5" fill="#f6ce7c"/><path d="M216 64V46l8 3" fill="none" stroke="#f6ce7c" stroke-width="2.2" stroke-linecap="round"/></g>' +
        '<g class="note n2"><circle cx="44" cy="58" r="4" fill="#fff1c9"/><path d="M48 58V42l7 3" fill="none" stroke="#fff1c9" stroke-width="2" stroke-linecap="round"/></g>';
    },
    pin: function () {
      return '<ellipse class="rip" cx="130" cy="94" rx="30" ry="5.5" fill="none" stroke="#e8ad48" stroke-width="2"/>' +
        '<ellipse class="rip r2" cx="130" cy="94" rx="30" ry="5.5" fill="none" stroke="#f6ce7c" stroke-width="2"/>' +
        '<path d="M130 94C100 64 96 54 96 42a34 34 0 0 1 68 0c0 12-4 22-34 52z" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="4"/>' +
        '<circle cx="130" cy="42" r="15" fill="#fbeacb"/><path d="' + star(130, 42, 11, 3.6) + '" fill="#b3122b"/>' +
        '<path class="twk" d="' + star(60, 52, 10, 3.2) + '" fill="#f6ce7c"/><path class="twk d2" d="' + star(204, 40, 12, 3.8) + '" fill="#f6ce7c"/>';
    }
  };

  function floatSVG(kind, cls) {
    var fn = art[kind] || art.star;
    return '<svg viewBox="0 0 260 170" class="' + (cls || '') + '" aria-hidden="true" focusable="false">' + chassis() + fn() + '</svg>';
  }

  /* ---------- build floats ---------- */
  qa('[data-float]').forEach(function (el) {
    el.innerHTML = '<div class="fl"><div class="bob">' + floatSVG(el.getAttribute('data-float')) + '</div></div>';
  });
  qa('[data-wheel]').forEach(function (el) {
    el.innerHTML = '<svg viewBox="0 0 40 40" class="wsvg" aria-hidden="true" focusable="false">' + wheel(20, 20, 17) + '</svg>';
  });
  var mini = q('[data-mini]');
  if (mini) { mini.innerHTML = floatSVG('star', ''); }
  var lane = q('[data-lane]');
  if (lane) {
    var kinds = ['star', 'poinsettia', 'bells', 'lantern', 'conga', 'pin'], h = '', n;
    for (n = 0; n < kinds.length * 2; n++) {
      h += '<div class="lf">' + floatSVG(kinds[n % kinds.length], 'spin') + '</div>';
    }
    lane.innerHTML = h;
  }

  /* ---------- dates and countdown ---------- */
  var openAt = new Date(NB.openingDate || ''), closeAt = new Date(NB.closingDate || '');
  function phase() {
    var now = Date.now();
    if (isNaN(openAt.getTime())) { return 'before'; }
    if (now < openAt.getTime()) { return 'before'; }
    if (!isNaN(closeAt.getTime()) && now >= closeAt.getTime()) { return 'after'; }
    return 'open';
  }
  function openLabel() {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(openAt) +
        ' • ' + new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(openAt) + ' ET';
    } catch (e) { return ''; }
  }
  function pad(v) { return v < 10 ? '0' + v : '' + v; }

  var cdGrid = q('[data-cd-grid]');
  var cdLabel = q('[data-cd-label]'), cdDate = q('[data-cd-date]'), cdMsg = q('[data-cd-msg]');
  function tick() {
    var ph = phase();
    if (cdGrid) {
      if (ph === 'before') {
        var diff = Math.max(0, openAt.getTime() - Date.now()), s = Math.floor(diff / 1000);
        var parts = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
        Object.keys(parts).forEach(function (k) {
          var c = q('[data-cd="' + k + '"]');
          if (c) { c.textContent = k === 'd' ? String(parts[k]) : pad(parts[k]); }
        });
        cdGrid.hidden = false;
        if (cdLabel) { cdLabel.textContent = 'Opening Night'; }
        if (cdDate) { cdDate.textContent = openLabel(); cdDate.hidden = !cdDate.textContent; }
        if (cdMsg) { cdMsg.hidden = true; }
      } else {
        cdGrid.hidden = true;
        if (cdLabel) { cdLabel.textContent = ph === 'open' ? 'La casa is' : 'Gracias'; }
        if (cdDate) { cdDate.hidden = true; }
        if (cdMsg) { cdMsg.hidden = false; cdMsg.textContent = ph === 'open' ? 'Now Open' : 'See you next Navidad'; }
      }
    }
    var st = q('[data-status]');
    if (st) {
      var shortD = '';
      try { shortD = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric' }).format(openAt); } catch (e) { shortD = ''; }
      st.textContent = ph === 'before' ? 'Opening night' + (shortD ? ' • ' + shortD : '') : (ph === 'open' ? 'Now Open • Feliz Navidad' : 'See you next Navidad');
    }
  }
  tick();
  if (cdGrid) {
    setInterval(function () { if (!document.hidden) { tick(); } }, 1000);
  }

  /* ---------- hours, venue, reserve buttons ---------- */
  var hoursUl = q('[data-hours]');
  if (hoursUl && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
    hoursUl.innerHTML = NB.hours.map(function (r) {
      return '<li' + (r.day === today ? ' class="today"' : '') + '><span class="d">' + r.day + '</span><span class="lead" aria-hidden="true"></span><span class="t">' + r.time + '</span></li>';
    }).join('');
  }
  var closed = q('[data-closed]');
  if (closed && NB.closedLine) { closed.textContent = NB.closedLine; }
  var ven = q('[data-venue]'); if (ven && NB.venue) { ven.textContent = NB.venue; }
  var area = q('[data-area]'); if (area && NB.area) { area.textContent = NB.area; }
  var addr = q('[data-address]'); if (addr && NB.address) { addr.textContent = NB.address; }

  var mapsWrap = q('[data-maps]');
  if (mapsWrap) {
    if (NB.mapsQuery) {
      var enc = encodeURIComponent(NB.mapsQuery);
      var a1 = q('[data-apple]', mapsWrap), a2 = q('[data-google]', mapsWrap);
      if (a1) { a1.href = 'https://maps.apple.com/?q=' + enc; }
      if (a2) { a2.href = 'https://www.google.com/maps/search/?api=1&query=' + enc; }
      mapsWrap.hidden = false;
    } else { mapsWrap.hidden = true; }
  }

  function showSoon(btn, msg) {
    var box = btn.closest ? btn.closest('.board') : null;
    var note = box ? q('.soon', box) : null;
    if (!note) { return; }
    note.textContent = msg;
    note.hidden = false;
  }
  qa('[data-reserve]').forEach(function (a) { if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); } });
  qa('[data-act="reserve"]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); }
    else { a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a, 'Reservations open soon. Check back shortly.'); }); }
  });
  qa('[data-act="inquire"]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); }
    else { a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a, 'Inquiries open soon. Check back shortly.'); }); }
  });
  var pk = q('[data-package]');
  if (pk && NB.packageIncludes && NB.packageIncludes.length) {
    pk.innerHTML = NB.packageIncludes.map(function (t) { return '<li>' + t + '</li>'; }).join('');
  }
  var ig = q('[data-ig]');
  if (ig) {
    if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; } else { ig.hidden = true; }
  }

  /* ---------- reveal (floats roll in one by one) ---------- */
  var targets = qa('.rv, .road');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('in'); });
  }

  /* ---------- route map: the mini float follows the scroll, wheels turn with it ---------- */
  var rt = q('.rt');
  var stops = qa('.rt a[data-stop]');
  if (rt && stops.length && mini) {
    var secs = stops.map(function (a) { return q(a.getAttribute('href')); });
    var centers = [], tops = [], busy = false, lastRot = -1;
    var measure = function () {
      centers = stops.map(function (a) { return a.offsetLeft + a.offsetWidth / 2; });
      var sy = window.pageYOffset || 0;
      tops = secs.map(function (s) { return s ? s.getBoundingClientRect().top + sy : 0; });
    };
    var update = function () {
      busy = false;
      var sy = window.pageYOffset || 0, n = stops.length, f = 0;
      var y = sy + window.innerHeight * 0.35;
      var docH = Math.max(document.body.scrollHeight, root.scrollHeight);
      if (sy + window.innerHeight >= docH - 6) { f = n - 1; }
      else if (y >= tops[n - 1]) { f = n - 1; }
      else {
        for (var i = 0; i < n - 1; i++) {
          if (y >= tops[i] && y < tops[i + 1]) { f = i + (y - tops[i]) / (tops[i + 1] - tops[i]); break; }
        }
      }
      var lo = Math.floor(f), hi = Math.min(n - 1, lo + 1), t = f - lo;
      var x = centers[lo] + (centers[hi] - centers[lo]) * t;
      mini.style.transform = 'translateX(' + (x - 19).toFixed(1) + 'px)';
      var act = Math.round(f);
      stops.forEach(function (a, k) { a.classList.toggle('on', k === act); if (k === act) { a.setAttribute('aria-current', 'location'); } else { a.removeAttribute('aria-current'); } });
      if (!reduce) {
        var rot = Math.round((sy * 1.2) % 360);
        if (rot !== lastRot) { root.style.setProperty('--rot', rot + 'deg'); lastRot = rot; }
      }
    };
    var req = function () { if (!busy) { busy = true; window.requestAnimationFrame(update); } };
    measure(); update();
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', function () { measure(); req(); });
    window.addEventListener('load', function () { measure(); req(); });
    setTimeout(function () { measure(); req(); }, 1200);
  }

  /* ---------- pause ambient loops when the tab is hidden ---------- */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });
})();
