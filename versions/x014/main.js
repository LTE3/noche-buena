(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.body.getAttribute('data-root') || '../../';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- confetti / fizz burst ---------- */
  var COLORS = ['#f7dc91', '#d9a441', '#d3213b', '#f8ecd6', '#a80f2a'];
  function burst(x, y, n, power) {
    if (reduce || !document.body.animate) return;
    power = power || 1;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      var round = Math.random() > 0.5;
      var w = round ? 5 + Math.random() * 5 : 5, h = round ? w : 9 + Math.random() * 5;
      s.style.cssText = 'position:fixed;z-index:40;pointer-events:none;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:' + (round ? '50%' : '1px') + ';background:' + COLORS[i % COLORS.length] + ';will-change:transform,opacity';
      document.body.appendChild(s);
      var ang = (-90 + (Math.random() - 0.5) * 120) * Math.PI / 180;
      var d = (90 + Math.random() * 150) * power;
      var dx = Math.cos(ang) * d, dy = Math.sin(ang) * d;
      var rot = (Math.random() - 0.5) * 720;
      var a = s.animate([
        { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
        { transform: 'translate(' + dx * 0.8 + 'px,' + dy + 'px) rotate(' + rot * 0.6 + 'deg)', opacity: 1, offset: 0.5 },
        { transform: 'translate(' + dx + 'px,' + (dy + 160) + 'px) rotate(' + rot + 'deg)', opacity: 0 }
      ], { duration: 1100 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.3,1)' });
      a.onfinish = (function (el) { return function () { if (el.parentNode) el.parentNode.removeChild(el); }; })(s);
    }
  }

  /* ---------- bottle art (cards + hero) ---------- */
  function bottleArt() {
    return '<svg viewBox="0 0 220 320" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="aGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a060b"/><stop offset=".3" stop-color="#4a1220"/><stop offset=".55" stop-color="#2a0a12"/><stop offset="1" stop-color="#12040a"/></linearGradient>' +
      '<linearGradient id="aFoil" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a0b1e"/><stop offset=".25" stop-color="#e0293f"/><stop offset=".45" stop-color="#b30f29"/><stop offset=".8" stop-color="#8a0c20"/><stop offset="1" stop-color="#5e0716"/></linearGradient>' +
      '<linearGradient id="aGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9e3a0"/><stop offset=".5" stop-color="#d9a441"/><stop offset="1" stop-color="#8a5a12"/></linearGradient></defs>' +
      '<ellipse cx="110" cy="314" rx="88" ry="6" fill="#000" opacity=".35"/>' +
      '<path d="M80 116H140L140 124L138 132V205C138 240 192 250 198 320H22C28 250 82 240 82 205V132L80 124Z" fill="url(#aGlass)"/>' +
      '<path d="M92 150V205C92 232 52 246 44 310" fill="none" stroke="#ffd6dc" stroke-opacity=".22" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M86 62C86 50 134 50 134 62L137 112C146 114 152 120 152 130L152 168C152 188 148 200 144 208L76 208C72 200 68 188 68 168L68 130C68 120 74 114 83 112Z" fill="url(#aFoil)"/>' +
      '<path d="M96 56L94 206M110 54V208M124 56L126 206" stroke="#fff" stroke-opacity=".16" stroke-width="2" fill="none"/>' +
      '<path d="M83 112C100 120 120 120 137 112M70 134C95 144 125 144 150 134" stroke="#4a0510" stroke-opacity=".5" stroke-width="2" fill="none"/>' +
      '<rect x="69" y="194" width="82" height="14" fill="url(#aGold)"/>' +
      '<path d="M110 150l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#f7dc91"/>' +
      '<rect x="46" y="262" width="128" height="50" rx="6" fill="#f8ecd6"/>' +
      '<rect x="46" y="262" width="128" height="10" rx="3" fill="#a80f2a"/>' +
      '<rect x="52" y="268" width="116" height="38" rx="3" fill="none" stroke="#d9a441" stroke-width="1.5"/>' +
      '<path d="M110 278l3.4 8 8.6 3-8.6 3-3.4 8-3.4-8-8.6-3 8.6-3z" fill="#a80f2a"/>' +
      '</svg>';
  }
  $$('[data-bottle-art]').forEach(function (el) { el.innerHTML = bottleArt(); });

  /* ---------- flags ---------- */
  var flagList = $('[data-flags]');
  if (flagList && NB.flags) {
    NB.flags.forEach(function (f) {
      var li = document.createElement('li');
      var img = document.createElement('img');
      img.src = root + 'assets/flags/' + f.code + '.' + f.ext;
      img.alt = f.name; img.width = 90; img.height = 60;
      var sp = document.createElement('span');
      sp.textContent = f.name; sp.setAttribute('aria-hidden', 'true');
      li.appendChild(img); li.appendChild(sp);
      li.addEventListener('click', function () {
        var r = li.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 3, 9, 0.6);
      });
      flagList.appendChild(li);
    });
  }

  /* ---------- opening state / countdown ---------- */
  var openAt = new Date(NB.openingDate || 0), closeAt = new Date(NB.closingDate || 0);
  function stateNow() {
    var n = Date.now();
    if (n < openAt.getTime()) return 'before';
    if (n < closeAt.getTime()) return 'open';
    return 'after';
  }
  function fmt(opts) {
    try { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: 'America/New_York' }, opts)).format(openAt); } catch (e) { return ''; }
  }
  var cd = $('[data-cd]'), chip = $('[data-open-chip]'), timer = null;
  function tick() {
    var st = stateNow();
    if (cd) {
      var grid = $('[data-cd-grid]', cd), when = $('[data-cd-when]', cd), live = $('[data-cd-live]', cd), title = $('.cd-title', cd);
      if (st === 'before') {
        var t = Math.max(0, Math.floor((openAt.getTime() - Date.now()) / 1000));
        var v = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
        Object.keys(v).forEach(function (k) { var b = $('[data-u="' + k + '"]', cd); if (b) b.textContent = pad(v[k]); });
        if (when) when.textContent = fmt({ weekday: 'long', month: 'long', day: 'numeric' }) + ', ' + fmt({ hour: 'numeric', minute: '2-digit' });
      } else {
        if (grid) grid.hidden = true;
        if (when) when.hidden = true;
        if (title) title.hidden = true;
        if (live) { live.hidden = false; live.textContent = st === 'open' ? 'Now Open' : 'See you next Navidad'; }
      }
    }
    if (chip) chip.textContent = st === 'before' ? 'Opens ' + fmt({ weekday: 'long', month: 'long', day: 'numeric' }) : (st === 'open' ? 'Now Open' : 'See you next Navidad');
  }
  function startTimer() { if (timer) return; tick(); timer = setInterval(tick, 1000); }
  function stopTimer() { clearInterval(timer); timer = null; }
  if (cd || chip) startTimer();
  document.addEventListener('visibilitychange', function () {
    document.documentElement.classList.toggle('paused', document.hidden);
    if (cd || chip) { if (document.hidden) stopTimer(); else startTimer(); }
  });

  /* ---------- SIGNATURE: peel, twist, pop (splash) ---------- */
  var bottle = $('[data-bottle]'), bbtn = $('[data-bottle-btn]'), prompt = $('[data-prompt]');
  var steps = $$('[data-step]'), enter = $('[data-enter]');
  var stage = 0, turns = 0, goTimer = null;
  function say(t) { if (prompt) prompt.textContent = t; }
  function setStep(n) {
    steps.forEach(function (li) {
      var k = +li.getAttribute('data-step');
      li.classList.toggle('on', k === n);
      li.classList.toggle('done', k < n);
    });
  }
  function mouth() {
    if (!bottle) return { x: window.innerWidth / 2, y: 200 };
    var r = bottle.getBoundingClientRect();
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.36 };
  }
  function peel() {
    if (stage !== 0) return;
    stage = 1; bottle.classList.add('s1'); setStep(2);
    say('Now tap the cage to twist it. Three turns.');
    var m = mouth(); burst(m.x, m.y + 20, 10, 0.5);
  }
  function twist() {
    if (stage !== 1) return;
    turns++;
    bottle.style.setProperty('--t', turns);
    bottle.classList.remove('nudge'); void bottle.getBoundingClientRect(); bottle.classList.add('nudge');
    if (turns >= 3) {
      stage = 2; bottle.classList.add('loose'); setStep(3);
      say('It is loose. Tap the cork. Stand back!');
    } else { say('Keep twisting. ' + (3 - turns) + (turns === 2 ? ' turn left.' : ' turns left.')); }
  }
  function pop() {
    if (stage !== 2) return;
    stage = 3; bottle.classList.add('pop', 'recoil'); setStep(4);
    steps.forEach(function (li) { li.classList.remove('on'); li.classList.add('done'); });
    say('¡Salud!');
    var m = mouth();
    burst(m.x, m.y, 34, 1.5);
    setTimeout(function () { burst(m.x, m.y, 18, 1.1); }, 160);
    if (enter) enter.classList.add('ready');
  }
  function advance() {
    if (stage === 0) peel(); else if (stage === 1) twist(); else if (stage === 2) pop();
    else { var m = mouth(); burst(m.x, m.y, 12, 0.8); }
  }
  if (bbtn && bottle) bbtn.addEventListener('click', advance);

  function go() { window.location.href = enter.getAttribute('href'); }
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      if (goTimer) return;
      if (reduce || !bottle) { go(); return; }
      document.body.classList.add('leaving');
      if (stage === 3) { goTimer = setTimeout(go, 300); return; }
      /* fast-forward the whole ritual, under 1.4 s */
      if (stage === 0) peel();
      setTimeout(function () { if (stage === 1) { turns = 2; twist(); } }, 220);
      setTimeout(function () { pop(); }, 480);
      goTimer = setTimeout(go, 1300);
    });
    window.addEventListener('pageshow', function () {
      document.body.classList.remove('leaving');
      if (goTimer) { clearTimeout(goTimer); goTimer = null; }
    });
  }

  /* ---------- home: hero bottle + cards ---------- */
  var hb = $('[data-hero-bottle]');
  if (hb) {
    hb.addEventListener('click', function () {
      hb.classList.remove('shake'); void hb.offsetWidth; hb.classList.add('shake');
      var r = hb.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height * 0.2, 22, 0.9);
    });
  }
  $$('.bart').forEach(function (b) {
    b.addEventListener('click', function () {
      var c = b.closest('.bcard'); if (!c) return;
      c.classList.remove('wob'); void c.offsetWidth; c.classList.add('wob');
      var r = b.getBoundingClientRect();
      burst(r.left + r.width / 2, r.bottom - r.height * 0.7, 12, 0.6);
    });
  });

  /* bubbles */
  var bub = $('[data-bubbles]');
  if (bub && !reduce) {
    for (var i = 0; i < 18; i++) {
      var s = document.createElement('span');
      var size = 6 + Math.random() * 14;
      s.style.setProperty('--x', (3 + Math.random() * 92).toFixed(1) + '%');
      s.style.setProperty('--s', size.toFixed(1) + 'px');
      s.style.setProperty('--d', (9 + Math.random() * 9).toFixed(1) + 's');
      s.style.setProperty('--dl', (-Math.random() * 14).toFixed(1) + 's');
      s.style.setProperty('--dx', ((Math.random() - 0.5) * 50).toFixed(0) + 'px');
      bub.appendChild(s);
    }
  }

  /* ---------- nav panel ---------- */
  var burger = $('[data-burger]'), panel = $('[data-panel]');
  function setMenu(open) {
    if (!burger || !panel) return;
    panel.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    panel.setAttribute('aria-hidden', open ? 'false' : 'true');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(!panel.classList.contains('open')); });
    $$('[data-close]', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 820) setMenu(false); });
  }

  /* ---------- reveals ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  var eq = $('[data-eq]');
  if (eq) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { eq.classList.toggle('on', e.isIntersecting); }); }, { threshold: 0.3 }).observe(eq);
    } else eq.classList.add('on');
  }

  /* ---------- hours, package, location ---------- */
  var hl = $('[data-hours]');
  if (hl && NB.hours) {
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      li.innerHTML = '<span class="d"></span><span class="l"></span><span class="t"></span>';
      li.children[0].textContent = h.day; li.children[2].textContent = h.time;
      hl.appendChild(li);
    });
  }
  var cl = $('[data-closed]');
  if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  var pk = $('[data-package]');
  if (pk && NB.packageIncludes && NB.packageIncludes.length) {
    pk.innerHTML = '';
    NB.packageIncludes.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; pk.appendChild(li); });
  }
  var ve = $('[data-venue]'), ad = $('[data-addr]');
  if (ve) ve.textContent = NB.venue ? 'Hosted at ' + NB.venue : (NB.area || 'New York City');
  if (ad) ad.textContent = [NB.address, NB.area].filter(Boolean).join(' • ');
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go2 = $('[data-google]');
    if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
    if (go2) go2.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    var iga = $('[data-ig-a]');
    if (iga) { iga.href = 'https://instagram.com/' + NB.instagram; iga.textContent = '@' + NB.instagram; }
    ig.hidden = false;
  }

  /* ---------- reserve buttons ---------- */
  $$('[data-reserve]').forEach(function (btn) {
    var kind = btn.getAttribute('data-reserve');
    var url = '';
    if (kind === 'large') { if (NB.email) url = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event at Noche Buena'); }
    else if (NB.reserveUrl) url = NB.reserveUrl;
    if (url) { btn.setAttribute('href', url); return; }
    btn.addEventListener('click', function (e) {
      var box = btn.closest('.bbody, .mini');
      var soon = box ? $('[data-soon]', box) : null;
      if (soon) { e.preventDefault(); soon.hidden = false; }
    });
  });
})();
