/* Noche Buena v16 "Calendario": an advent calendar of doors. Shared by both pages. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var TZ = 'America/New_York';
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var isHome = document.body && document.body.classList.contains('is-home');
  var ROOT = isHome ? '../../../' : '../../';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- drawn objects (one sprite, used by every door) ---------- */
  var SPRITE =
    '<svg xmlns="' + NS + '" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<radialGradient id="gb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FF7C7C"/><stop offset=".55" stop-color="#C2182B"/><stop offset="1" stop-color="#6E0A18"/></radialGradient>' +
    '<linearGradient id="gw" x1="0" x2="1"><stop offset="0" stop-color="#FFFDF8"/><stop offset="1" stop-color="#DCCBA8"/></linearGradient>' +
    '<linearGradient id="gg" x1="0" x2="1"><stop offset="0" stop-color="#2F9462"/><stop offset="1" stop-color="#0E4229"/></linearGradient>' +
    '<linearGradient id="gr" x1="0" x2="1"><stop offset="0" stop-color="#E9485A"/><stop offset="1" stop-color="#8E0F1F"/></linearGradient>' +
    '</defs>' +

    '<symbol id="o-glass" viewBox="0 0 64 64">' +
      '<ellipse cx="32" cy="59" rx="17" ry="3" fill="#000" opacity=".25"/>' +
      '<ellipse cx="32" cy="55" rx="13" ry="3.2" fill="url(#gw)"/>' +
      '<rect x="30" y="38" width="4" height="17" fill="url(#gw)"/>' +
      '<path d="M9 19h46c0 12-9 20-23 21C18 39 9 31 9 19z" fill="#fff" fill-opacity=".5" stroke="#fff" stroke-opacity=".85" stroke-width="1.5"/>' +
      '<path d="M12 22h40c-1 9-8 15-20 16-12-1-19-7-20-16z" fill="url(#gr)"/>' +
      '<path d="M14 23c2 7 6 10 12 12" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path d="M38 20l9-13" stroke="#1E6B45" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="48" cy="8" r="5" fill="url(#gb)"/>' +
      '<ellipse cx="22" cy="19" rx="6" ry="2.6" fill="#1E6B45" transform="rotate(-18 22 19)"/>' +
    '</symbol>' +

    '<symbol id="o-drum" viewBox="0 0 64 64">' +
      '<ellipse cx="32" cy="59" rx="16" ry="3" fill="#000" opacity=".25"/>' +
      '<path d="M17 20h30l-4 35c-1 4-21 4-22 0z" fill="url(#gg)"/>' +
      '<path d="M18 31q14 5 28 0v5q-14 5-28 0z" fill="#F6EBD6"/>' +
      '<path d="M20 45q12 5 24 0" stroke="#C2182B" stroke-width="3" fill="none"/>' +
      '<path d="M22 25v27" stroke="#fff" stroke-opacity=".25" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="32" cy="20" rx="15" ry="5.5" fill="#F6EBD6"/>' +
      '<ellipse cx="32" cy="20" rx="11.5" ry="3.7" fill="#E3CFA6"/>' +
      '<ellipse cx="32" cy="20" rx="15" ry="5.5" fill="none" stroke="#C2182B" stroke-width="2"/>' +
    '</symbol>' +

    '<symbol id="o-key" viewBox="0 0 64 64">' +
      '<ellipse cx="34" cy="59" rx="20" ry="3" fill="#000" opacity=".22"/>' +
      '<path d="M13 32l-7 11 9 4 5-10z" fill="url(#gr)"/>' +
      '<path d="M30 32l22 22" stroke="url(#gw)" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M43 45l7-7M50 52l7-7" stroke="#DCCBA8" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="22" cy="23" r="12" fill="none" stroke="url(#gw)" stroke-width="7"/>' +
      '<path d="M14 17a11 11 0 0 1 9-6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>' +
    '</symbol>' +

    '<symbol id="o-lantern" viewBox="0 0 64 64">' +
      '<ellipse cx="32" cy="59" rx="20" ry="3" fill="#000" opacity=".25"/>' +
      '<path d="M14 26h36l2 31H12z" fill="#F3E3C2"/>' +
      '<path d="M40 26h10l2 31H43z" fill="#7A5A20" opacity=".16"/>' +
      '<path d="M14 26l6-8h24l6 8z" fill="#E1CC9F"/>' +
      '<path d="M32 8q6 6 0 12q-6-6 0-12z" fill="#FF8A2B"/>' +
      '<path d="M32 12q3 3 0 6q-3-3 0-6z" fill="#FFD36B"/>' +
      '<ellipse cx="32" cy="43" rx="12" ry="13" fill="#FF9A3C" opacity=".3"/>' +
      '<circle cx="32" cy="36" r="4" fill="#FFD36B"/><circle cx="24" cy="46" r="3.2" fill="#FFB347"/><circle cx="40" cy="46" r="3.2" fill="#FFB347"/><circle cx="32" cy="51" r="2.4" fill="#FFB347"/>' +
    '</symbol>' +

    '<symbol id="o-bauble" viewBox="0 0 64 64">' +
      '<ellipse cx="32" cy="60" rx="16" ry="2.6" fill="#000" opacity=".25"/>' +
      '<circle cx="32" cy="15" r="4" fill="none" stroke="#C9CDC9" stroke-width="1.8"/>' +
      '<rect x="27" y="18" width="10" height="7" rx="1.5" fill="#C9CDC9"/>' +
      '<circle cx="32" cy="41" r="18" fill="url(#gb)"/>' +
      '<path d="M15 38q17 9 34 0" stroke="#F6EBD6" stroke-width="3" fill="none"/>' +
      '<path d="M16 45q16 9 32 0" stroke="#1E6B45" stroke-width="2.2" fill="none"/>' +
      '<ellipse cx="25" cy="32" rx="4" ry="6" fill="#fff" opacity=".5" transform="rotate(25 25 32)"/>' +
    '</symbol>' +

    '<symbol id="o-clock" viewBox="0 0 64 64">' +
      '<ellipse cx="32" cy="60" rx="18" ry="2.6" fill="#000" opacity=".25"/>' +
      '<ellipse cx="17" cy="14" rx="7" ry="5.5" fill="url(#gr)" transform="rotate(-30 17 14)"/>' +
      '<ellipse cx="47" cy="14" rx="7" ry="5.5" fill="url(#gr)" transform="rotate(30 47 14)"/>' +
      '<circle cx="32" cy="35" r="21" fill="url(#gw)" stroke="#C2182B" stroke-width="5"/>' +
      '<g stroke="#2B0A0C" stroke-width="2" stroke-linecap="round"><path d="M32 18v3M32 49v3M15 35h3M46 35h3"/></g>' +
      '<path d="M32 35V24M32 35l8 5" stroke="#2B0A0C" stroke-width="3" stroke-linecap="round" fill="none"/>' +
      '<circle cx="32" cy="35" r="2.4" fill="#C2182B"/>' +
    '</symbol>' +

    '<symbol id="o-record" viewBox="0 0 64 64">' +
      '<ellipse cx="32" cy="60" rx="22" ry="2.6" fill="#000" opacity=".25"/>' +
      '<circle cx="32" cy="32" r="25" fill="#1A1A1A"/>' +
      '<circle cx="32" cy="32" r="21" fill="none" stroke="#3A3A3A" stroke-width="1"/>' +
      '<circle cx="32" cy="32" r="17" fill="none" stroke="#3A3A3A" stroke-width="1"/>' +
      '<circle cx="32" cy="32" r="13" fill="none" stroke="#333" stroke-width="1"/>' +
      '<path d="M14 20a22 22 0 0 1 14-9" stroke="#fff" stroke-opacity=".4" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<circle cx="32" cy="32" r="9" fill="url(#gr)"/>' +
      '<circle cx="32" cy="32" r="2" fill="#F6EBD6"/>' +
    '</symbol>' +

    '<symbol id="o-candle" viewBox="0 0 64 64">' +
      '<ellipse cx="32" cy="60" rx="20" ry="3" fill="#000" opacity=".25"/>' +
      '<ellipse cx="32" cy="55" rx="19" ry="5" fill="url(#gg)"/>' +
      '<rect x="26" y="26" width="12" height="29" rx="2" fill="url(#gw)"/>' +
      '<path d="M26 28h12v3c-2 3-3-1-5 3-2-3-5 1-7-3z" fill="#fff"/>' +
      '<path d="M32 26v-4" stroke="#2B0A0C" stroke-width="1.6"/>' +
      '<path d="M32 6q8 9 0 17q-8-8 0-17z" fill="#FF8A2B"/>' +
      '<path d="M32 12q4 5 0 9q-4-4 0-9z" fill="#FFD36B"/>' +
      '<ellipse cx="17" cy="53" rx="6" ry="3" fill="#1E6B45" transform="rotate(-20 17 53)"/>' +
      '<ellipse cx="47" cy="53" rx="6" ry="3" fill="#1E6B45" transform="rotate(20 47 53)"/>' +
      '<circle cx="21" cy="51" r="2.6" fill="url(#gb)"/><circle cx="43" cy="51" r="2.6" fill="url(#gb)"/><circle cx="32" cy="57" r="2.4" fill="url(#gb)"/>' +
    '</symbol>' +

    '<symbol id="o-gift" viewBox="0 0 64 64">' +
      '<ellipse cx="32" cy="60" rx="24" ry="3" fill="#000" opacity=".25"/>' +
      '<path d="M32 22C20 6 8 16 24 22z" fill="url(#gw)"/><path d="M32 22C44 6 56 16 40 22z" fill="url(#gw)"/>' +
      '<rect x="12" y="29" width="40" height="28" fill="url(#gr)"/>' +
      '<rect x="44" y="29" width="8" height="28" fill="#000" opacity=".15"/>' +
      '<rect x="9" y="22" width="46" height="9" rx="1.5" fill="#B3182B"/>' +
      '<rect x="29" y="22" width="6" height="35" fill="url(#gw)"/>' +
      '<circle cx="32" cy="21" r="4" fill="#E9DDBF"/>' +
    '</symbol>' +

    '<symbol id="o-table" viewBox="0 0 64 64">' +
      '<ellipse cx="32" cy="60" rx="26" ry="3" fill="#000" opacity=".25"/>' +
      '<path d="M8 32c0 5 11 9 24 9s24-4 24-9l-3 22c0 3-9 5-21 5s-21-2-21-5z" fill="url(#gw)"/>' +
      '<path d="M8 32l3 22M56 32l-3 22" stroke="#C2182B" stroke-width="2" opacity=".0"/>' +
      '<path d="M12 49q5 5 10 0t10 0 10 0 10 0" stroke="#C2182B" stroke-width="2.4" fill="none"/>' +
      '<ellipse cx="32" cy="31" rx="24" ry="8" fill="#fff"/>' +
      '<ellipse cx="32" cy="31" rx="24" ry="8" fill="none" stroke="#DCCBA8" stroke-width="1.5"/>' +
      '<ellipse cx="20" cy="33" rx="6" ry="2" fill="#E5D8BC"/><ellipse cx="44" cy="33" rx="6" ry="2" fill="#E5D8BC"/>' +
      '<rect x="30" y="17" width="4" height="13" rx="1" fill="url(#gr)"/>' +
      '<path d="M32 9q4 5 0 9q-4-4 0-9z" fill="#FF8A2B"/>' +
      '<ellipse cx="27" cy="28" rx="4" ry="1.8" fill="#1E6B45"/><ellipse cx="37" cy="28" rx="4" ry="1.8" fill="#1E6B45"/><circle cx="32" cy="29" r="1.8" fill="#C2182B"/>' +
    '</symbol>' +

    '<symbol id="o-party" viewBox="0 0 64 64">' +
      '<path d="M2 8q30 14 60 0" stroke="#F6EBD6" stroke-width="1.4" fill="none"/>' +
      '<path d="M7 11l5 11 5-8z" fill="#C2182B"/><path d="M19 15l5 11 5-8z" fill="#2F9462"/><path d="M31 16l5 11 5-8z" fill="#F6EBD6"/><path d="M43 14l5 11 5-8z" fill="#C2182B"/><path d="M52 11l4 8 5-6z" fill="#2F9462"/>' +
      '<ellipse cx="32" cy="60" rx="29" ry="3" fill="#000" opacity=".25"/>' +
      '<rect x="3" y="42" width="58" height="6" rx="2" fill="url(#gw)"/>' +
      '<path d="M3 48h58v4H3z" fill="#C2182B"/>' +
      '<rect x="8" y="52" width="3" height="8" fill="#DCCBA8"/><rect x="53" y="52" width="3" height="8" fill="#DCCBA8"/>' +
      '<rect x="13" y="32" width="4" height="10" rx="1" fill="url(#gr)"/><rect x="30" y="32" width="4" height="10" rx="1" fill="url(#gr)"/><rect x="47" y="32" width="4" height="10" rx="1" fill="url(#gr)"/>' +
      '<path d="M15 25q3 4 0 8q-3-4 0-8zM32 25q3 4 0 8q-3-4 0-8zM49 25q3 4 0 8q-3-4 0-8z" fill="#FF8A2B"/>' +
      '<path d="M22 36h6l-1 6h-4zM39 36h6l-1 6h-4z" fill="#fff" fill-opacity=".7"/>' +
    '</symbol>' +

    '<symbol id="o-pin" viewBox="0 0 64 64">' +
      '<ellipse cx="32" cy="58" rx="13" ry="3" fill="#000" opacity=".28"/>' +
      '<path d="M32 5C20 5 12 14 12 25c0 15 20 32 20 32s20-17 20-32C52 14 44 5 32 5z" fill="url(#gr)"/>' +
      '<path d="M18 16c3-5 8-8 14-8" stroke="#fff" stroke-opacity=".55" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="32" cy="25" r="8" fill="#F6EBD6"/><circle cx="32" cy="25" r="3.4" fill="#8E0F1F"/>' +
    '</symbol>' +

    '<symbol id="o-star" viewBox="0 0 64 64">' +
      '<ellipse cx="32" cy="60" rx="14" ry="2.4" fill="#000" opacity=".25"/>' +
      '<path d="M32 4l7 21 21 7-21 7-7 21-7-21-21-7 21-7z" fill="url(#gw)"/>' +
      '<path d="M32 4l7 21 21 7-21 7z" fill="#000" opacity=".1"/>' +
      '<circle cx="32" cy="32" r="5" fill="#C2182B"/>' +
    '</symbol>' +
    '</svg>';

  function injectSprite() {
    var d = document.createElement('div');
    d.innerHTML = SPRITE;
    document.body.insertBefore(d.firstChild, document.body.firstChild);
  }

  function objSvg(name, cls) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 64 64');
    s.setAttribute('class', cls);
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    var u = document.createElementNS(NS, 'use');
    u.setAttribute('href', '#o-' + name);
    s.appendChild(u);
    return s;
  }

  /* ---------- dates ---------- */
  function nyDay(date) {
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(date);
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    return Date.UTC(+o.year, +o.month - 1, +o.day) / 864e5;
  }
  function getState() {
    var now = Date.now();
    var o = new Date(NB.openingDate).getTime();
    var c = new Date(NB.closingDate).getTime();
    if (isNaN(o) || now < o) return 'before';
    if (isNaN(c) || now < c) return 'open';
    return 'after';
  }
  function fmtOpen() {
    return new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })
      .format(new Date(NB.openingDate)).replace(',', ',');
  }
  function openDay() {
    return new Date(nyDay(new Date(NB.openingDate)) * 864e5).getUTCDate();
  }

  /* ---------- doors ---------- */
  function setOpen(door, on) {
    door.classList.toggle('is-open', on);
    var b = $('.door__leaf', door);
    if (b) {
      b.setAttribute('aria-expanded', on ? 'true' : 'false');
      b.setAttribute('aria-label', (on ? 'Close door ' : 'Open door ') + (door.__label || ''));
    }
  }

  function initDoor(door, io) {
    if (door.__ready) return;
    var room = $('.door__room', door);
    if (!room) return;
    door.__ready = true;
    var num = door.getAttribute('data-num') || '';
    if (num === '@open') num = String(openDay());
    var cap = door.getAttribute('data-cap') || '';
    var obj = door.getAttribute('data-obj');
    door.__label = num + (cap ? ', ' + cap : '');

    if (obj) room.insertBefore(objSvg(obj, 'door__obj'), room.firstChild);

    var leaf = el('button', 'door__leaf');
    leaf.type = 'button';
    var front = el('span', 'door__front');
    front.appendChild(el('span', 'door__num' + (num.length > 2 ? ' door__num--word' : ''), num));
    if (cap) front.appendChild(el('span', 'door__cap', cap));
    front.appendChild(el('span', 'door__knob'));
    leaf.appendChild(front);
    leaf.appendChild(el('span', 'door__back'));
    door.appendChild(leaf);
    setOpen(door, false);

    var locked = door.hasAttribute('data-locked');
    leaf.addEventListener('click', function () {
      door.style.removeProperty('--d');
      if (locked) {
        door.classList.remove('nudge');
        void door.offsetWidth;
        door.classList.add('nudge');
        return;
      }
      setOpen(door, !door.classList.contains('is-open'));
    });

    if (locked || door.hasAttribute('data-manual')) {
      if (door.hasAttribute('data-auto')) {
        var delay = parseInt(door.getAttribute('data-auto'), 10) || 0;
        setTimeout(function () { setOpen(door, true); }, reduce ? 0 : delay);
      }
      return;
    }
    if (reduce || !io) { setOpen(door, true); return; }
    io.observe(door);
  }

  function makeIO() {
    if (reduce || !('IntersectionObserver' in window)) return null;
    return new IntersectionObserver(function (entries) {
      var i = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var d = e.target;
        io.unobserve(d);
        d.style.setProperty('--d', (i * 110) + 'ms');
        i++;
        setOpen(d, true);
        setTimeout(function () { d.style.removeProperty('--d'); }, 1600);
      });
    }, { threshold: 0.28, rootMargin: '0px 0px -6% 0px' });
  }
  var io = null;

  /* ---------- splash: the wall of doors ---------- */
  function buildWall() {
    var wall = $('[data-wall]');
    if (!wall || !NB.openingDate) return;
    var openIdx = nyDay(new Date(NB.openingDate));
    var todayIdx = nyDay(new Date());
    var st = getState();
    var N = 10;
    var objs = ['glass', 'drum', 'key', 'lantern', 'bauble', 'clock', 'record', 'candle', 'gift', 'pin'];
    var colors = ['c-r', 'c-w', 'c-g'];
    for (var k = 0; k <= N; k++) {
      var idx = openIdx - (N - k);
      var dnum = new Date(idx * 864e5).getUTCDate();
      var big = (k === N);
      var diff = idx - todayIdx;
      var door = el('div', 'door ' + (big ? 'door--big c-g' : colors[k % 3]) + ' r-night');
      door.setAttribute('data-door', '');
      door.setAttribute('data-manual', '');
      door.setAttribute('data-num', String(dnum));
      if (big) door.setAttribute('data-cap', 'Opening night');
      door.setAttribute('data-obj', big ? 'star' : objs[k % objs.length]);
      door.style.setProperty('--i', k);
      var room = el('div', 'door__room');
      var tag;
      if (st !== 'before' || diff < 0) tag = '';
      else if (diff === 0) tag = 'Today';
      else tag = 'in ' + diff + 'd';
      if (tag) room.appendChild(el('span', 'door__tag', tag));
      door.appendChild(room);
      if (st !== 'before' || diff < 0) door.setAttribute('data-auto', String(500 + k * 80));
      if (st === 'before' && diff === 0) door.classList.add('is-today');
      wall.appendChild(door);
      initDoor(door, null);
    }
  }

  /* ---------- countdown ---------- */
  var timer = null;
  function tick() {
    var st = getState();
    var box = $('[data-cd-box]');
    var msg = $('[data-state-msg]');
    var label = $('.clock__label');
    if (st === 'before') {
      var diff = Math.max(0, new Date(NB.openingDate).getTime() - Date.now());
      var s = Math.floor(diff / 1000);
      var vals = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.keys(vals).forEach(function (k) {
        var n = $('[data-cd="' + k + '"]');
        if (n) n.textContent = pad(vals[k]);
      });
    } else {
      if (box) box.hidden = true;
      if (msg) { msg.hidden = false; msg.textContent = st === 'open' ? 'Now Open' : 'See you next Navidad'; }
      if (label) label.hidden = true;
      stopTimer();
    }
  }
  function startTimer() { if (!timer && $('[data-cd-box]')) { tick(); timer = setInterval(tick, 1000); } }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopTimer(); else if (getState() === 'before') startTimer();
  });

  function renderDates() {
    var st = getState();
    $$('[data-open-date]').forEach(function (n) { n.textContent = st === 'before' ? fmtOpen() : ''; });
    var now = new Date();
    var fm = new Intl.DateTimeFormat('en-US', { timeZone: TZ, month: 'short' }).format(now);
    var fd = new Intl.DateTimeFormat('en-US', { timeZone: TZ, day: 'numeric' }).format(now);
    var m = $('[data-today-m]'), d = $('[data-today-d]');
    if (m) m.textContent = fm;
    if (d) d.textContent = fd;
    var line = $('[data-open-line]'), days = $('[data-days-line]');
    if (line) {
      line.textContent = st === 'before' ? 'Opening night: ' + fmtOpen() : st === 'open' ? 'Now open' : 'See you next Navidad';
    }
    if (days) {
      var left = nyDay(new Date(NB.openingDate)) - nyDay(now);
      days.textContent = st !== 'before' ? '' : left > 1 ? left + ' doors to go' : left === 1 ? 'Tomorrow, the last door' : 'Tonight is the night';
    }
  }

  /* ---------- home: flags, hours, facts, reserve ---------- */
  function renderFlags() {
    var ul = $('[data-flags]');
    if (!ul || !NB.flags) return;
    NB.flags.forEach(function (f, i) {
      var li = el('li', 'fdoor ' + ['c-r', 'c-w', 'c-g'][i % 3]);
      li.style.setProperty('--i', i);
      var frame = el('div', 'fdoor__frame');
      var room = el('div', 'fdoor__room');
      var img = document.createElement('img');
      img.src = ROOT + 'assets/flags/' + f.code + '.' + f.ext;
      img.alt = f.name;
      img.width = 60; img.height = 40;
      img.decoding = 'async';
      room.appendChild(img);
      var leaf = el('div', 'fdoor__leaf');
      leaf.appendChild(el('span', 'fdoor__front', String(i + 1)));
      leaf.appendChild(el('span', 'fdoor__back'));
      frame.appendChild(room);
      frame.appendChild(leaf);
      li.appendChild(frame);
      li.appendChild(el('span', 'fdoor__name', f.name));
      ul.appendChild(li);
    });
  }

  function renderHours() {
    var host = $('[data-hours]');
    if (!host) return;
    var todayName = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long' }).format(new Date());
    (NB.hours || []).forEach(function (h, i) {
      var d = el('article', 'door d-day obj-top ' + (i % 2 ? 'c-g r-red' : 'c-r r-green'));
      d.setAttribute('data-door', '');
      d.setAttribute('data-num', h.day.slice(0, 3));
      d.setAttribute('data-obj', 'clock');
      var room = el('div', 'door__room');
      if (h.day === todayName) { room.appendChild(el('span', 'door__tag', 'Today')); }
      room.appendChild(el('h3', null, h.day));
      room.appendChild(el('p', 'time', h.time));
      d.appendChild(room);
      host.appendChild(d);
    });
    if (NB.closedLine) {
      var c = el('article', 'door d-closed c-w');
      c.setAttribute('data-door', '');
      c.setAttribute('data-locked', '');
      c.setAttribute('data-num', 'Closed');
      c.setAttribute('data-cap', NB.closedLine);
      var r = el('div', 'door__room');
      r.appendChild(el('p', null, NB.closedLine));
      c.appendChild(r);
      host.appendChild(c);
    }
  }

  function fillFacts() {
    $$('[data-nb]').forEach(function (n) {
      var v = NB[n.getAttribute('data-nb')];
      if (v) n.textContent = v;
    });
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var a = $('[data-apple]', maps), g = $('[data-google]', maps);
      if (a) a.href = 'https://maps.apple.com/?q=' + q;
      if (g) g.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    }
    var ig = $('[data-ig]'), igw = $('[data-ig-wrap]');
    if (ig && igw && NB.instagram) {
      ig.href = 'https://www.instagram.com/' + encodeURIComponent(NB.instagram);
      igw.hidden = false;
    }
  }

  function showSoon(btn) {
    var p = btn.parentNode.querySelector('.soon');
    if (!p) return;
    p.textContent = btn.getAttribute('data-soon') || 'Coming soon.';
    p.hidden = false;
  }

  function wireButtons() {
    $$('[data-reserve-go]').forEach(function (a) {
      if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = '_blank'; a.rel = 'noopener'; }
    });
    $$('[data-reserve-btn]').forEach(function (b) {
      if (NB.reserveUrl) { b.href = NB.reserveUrl; b.target = '_blank'; b.rel = 'noopener'; return; }
      b.addEventListener('click', function (e) { e.preventDefault(); showSoon(b); });
    });
    $$('[data-inquire]').forEach(function (b) {
      if (NB.email) { b.href = 'mailto:' + NB.email; return; }
      b.addEventListener('click', function (e) {
        e.preventDefault();
        var r = $('#reserve');
        if (r) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        var large = $('.d-large .btn');
        if (large) showSoon(large);
        showSoon(b);
      });
    });
  }

  /* ---------- nav ---------- */
  function wireMenu() {
    var burger = $('[data-burger]'), menu = $('[data-menu]');
    if (!burger || !menu) return;
    var closeT = null;
    function setMenu(on) {
      clearTimeout(closeT);
      burger.setAttribute('aria-expanded', on ? 'true' : 'false');
      burger.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
      if (on) {
        menu.hidden = false;
        requestAnimationFrame(function () { menu.classList.add('is-in'); });
      } else {
        menu.classList.remove('is-in');
        closeT = setTimeout(function () { menu.hidden = true; }, reduce ? 0 : 220);
      }
    }
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 820 && burger.getAttribute('aria-expanded') === 'true') setMenu(false);
    });
  }

  function wireReveals() {
    var items = $$('.rev');
    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach(function (n) { n.classList.add('in'); });
      return;
    }
    var o = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    items.forEach(function (n) { o.observe(n); });
  }

  /* ---------- go ---------- */
  function init() {
    injectSprite();
    io = makeIO();
    renderDates();
    if (isHome) {
      renderFlags();
      renderHours();
      fillFacts();
      wireButtons();
      wireMenu();
      wireReveals();
    } else {
      buildWall();
      startTimer();
    }
    $$('[data-door]').forEach(function (d) { initDoor(d, io); });
    window.__nbReady = true;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
