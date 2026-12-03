/* Noche Buena x127: the marionette crossbar. Shared by the entrance and the home page. */
(function () {
  'use strict';

  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { /* one broken feature must not stop the rest */ } }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function setText(sel, val) { var el = $(sel); if (el && val) el.textContent = val; }

  /* ------------------------------------------------------------------ puppet */
  function svgMarkup(U) {
    return '' +
'<svg class="pup-svg" viewBox="-30 0 360 490" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="A nutcracker marionette on strings. Drag the crossbar to make it dance.">' +
'<defs>' +
'<linearGradient id="' + U + 'lac" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0384a"/><stop offset=".5" stop-color="#b3101f"/><stop offset="1" stop-color="#5c0613"/></linearGradient>' +
'<linearGradient id="' + U + 'coat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d0c1a"/><stop offset=".38" stop-color="#d62a3c"/><stop offset="1" stop-color="#6e0a17"/></linearGradient>' +
'<linearGradient id="' + U + 'gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdeaa8"/><stop offset=".5" stop-color="#e0ae4a"/><stop offset="1" stop-color="#9a6618"/></linearGradient>' +
'<linearGradient id="' + U + 'pant" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9d6b0"/><stop offset=".5" stop-color="#fff6e2"/><stop offset="1" stop-color="#d9c398"/></linearGradient>' +
'<radialGradient id="' + U + 'skin" cx=".4" cy=".35" r=".85"><stop offset="0" stop-color="#ffe3c4"/><stop offset="1" stop-color="#dc9f72"/></radialGradient>' +
'</defs>' +
/* strings */
'<g stroke="#f3dfa8" stroke-opacity=".72" stroke-width="1.2" stroke-linecap="round">' +
'<line data-p="s0"/><line data-p="s1"/><line data-p="s2"/><line data-p="s3"/><line data-p="s4"/>' +
'</g>' +
'<ellipse data-p="shadow" cx="150" cy="474" rx="58" ry="8" fill="#000" opacity=".38"/>' +
/* puppet */
'<g data-p="body">' +
  /* legs */
  '<g data-p="legL" transform="translate(136 320)">' +
    '<rect x="-10" y="-4" width="20" height="70" rx="9" fill="url(#' + U + 'pant)" stroke="#a88a55" stroke-width="1"/>' +
    '<rect x="-2" y="2" width="4" height="60" rx="2" fill="#e0ae4a" opacity=".85"/>' +
    '<g data-p="shinL" transform="translate(0 66)">' +
      '<circle r="8" fill="url(#' + U + 'gold)"/>' +
      '<rect x="-9" y="0" width="18" height="52" rx="8" fill="url(#' + U + 'pant)" stroke="#a88a55" stroke-width="1"/>' +
      '<path d="M-11 44 h22 v14 q0 8 -9 8 h-18 q-6 0 -4 -7 q4 -2 5 -8z" fill="#1c0508"/>' +
      '<path d="M-9 47 h16" stroke="#6d3a3a" stroke-width="2" stroke-linecap="round"/>' +
    '</g>' +
  '</g>' +
  '<g data-p="legR" transform="translate(164 320)">' +
    '<rect x="-10" y="-4" width="20" height="70" rx="9" fill="url(#' + U + 'pant)" stroke="#a88a55" stroke-width="1"/>' +
    '<rect x="-2" y="2" width="4" height="60" rx="2" fill="#e0ae4a" opacity=".85"/>' +
    '<g data-p="shinR" transform="translate(0 66)">' +
      '<circle r="8" fill="url(#' + U + 'gold)"/>' +
      '<rect x="-9" y="0" width="18" height="52" rx="8" fill="url(#' + U + 'pant)" stroke="#a88a55" stroke-width="1"/>' +
      '<path d="M11 44 h-22 v14 q0 8 9 8 h18 q6 0 4 -7 q-4 -2 -5 -8z" fill="#1c0508"/>' +
      '<path d="M9 47 h-16" stroke="#6d3a3a" stroke-width="2" stroke-linecap="round"/>' +
    '</g>' +
  '</g>' +
  /* torso */
  '<path d="M116 200 Q116 190 130 190 L170 190 Q184 190 184 200 L188 318 Q188 332 174 332 L126 332 Q112 332 112 318 Z" fill="url(#' + U + 'coat)" stroke="#4b0610" stroke-width="1.5"/>' +
  '<path d="M126 194 L150 246 L174 194" fill="none" stroke="url(#' + U + 'gold)" stroke-width="3.5" stroke-linejoin="round"/>' +
  '<path d="M150 246 V300" stroke="#4b0610" stroke-width="1.5" opacity=".6"/>' +
  '<circle cx="150" cy="262" r="5" fill="url(#' + U + 'gold)"/><circle cx="150" cy="280" r="5" fill="url(#' + U + 'gold)"/>' +
  '<path d="M124 206 Q150 224 176 206" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="6" stroke-linecap="round"/>' +
  '<rect x="112" y="300" width="76" height="16" rx="3" fill="#1c0508"/>' +
  '<rect x="140" y="298" width="20" height="20" rx="4" fill="url(#' + U + 'gold)" stroke="#8a5a14"/>' +
  '<rect x="145" y="303" width="10" height="10" rx="2" fill="#7d0c1a"/>' +
  /* arms */
  '<g data-p="armL" transform="translate(118 212)">' +
    '<rect x="-9" y="-4" width="18" height="64" rx="9" fill="url(#' + U + 'coat)" stroke="#4b0610" stroke-width="1.2"/>' +
    '<g data-p="elbL" transform="translate(0 58)">' +
      '<rect x="-8" y="-4" width="16" height="56" rx="8" fill="url(#' + U + 'coat)" stroke="#4b0610" stroke-width="1.2"/>' +
      '<rect x="-9" y="34" width="18" height="8" rx="3" fill="url(#' + U + 'gold)"/>' +
      '<circle cx="0" cy="54" r="9.5" fill="#fff6e2" stroke="#b79b67"/>' +
    '</g>' +
    '<circle r="11" fill="url(#' + U + 'gold)" stroke="#8a5a14"/>' +
  '</g>' +
  '<g data-p="armR" transform="translate(182 212)">' +
    '<rect x="-9" y="-4" width="18" height="64" rx="9" fill="url(#' + U + 'coat)" stroke="#4b0610" stroke-width="1.2"/>' +
    '<g data-p="elbR" transform="translate(0 58)">' +
      '<rect x="-8" y="-4" width="16" height="56" rx="8" fill="url(#' + U + 'coat)" stroke="#4b0610" stroke-width="1.2"/>' +
      '<rect x="-9" y="34" width="18" height="8" rx="3" fill="url(#' + U + 'gold)"/>' +
      '<circle cx="0" cy="54" r="9.5" fill="#fff6e2" stroke="#b79b67"/>' +
    '</g>' +
    '<circle r="11" fill="url(#' + U + 'gold)" stroke="#8a5a14"/>' +
  '</g>' +
  /* head */
  '<g data-p="head">' +
    '<rect x="141" y="180" width="18" height="18" rx="5" fill="#d89a6c"/>' +
    '<path d="M122 156 Q122 202 150 206 Q178 202 178 156 Q166 180 150 180 Q134 180 122 156Z" fill="#fff6e2" stroke="#cdb687" stroke-width="1"/>' +
    '<circle cx="150" cy="152" r="29" fill="url(#' + U + 'skin)" stroke="#b9794e" stroke-width="1"/>' +
    '<circle cx="132" cy="160" r="6" fill="#e5605e" opacity=".42"/><circle cx="168" cy="160" r="6" fill="#e5605e" opacity=".42"/>' +
    '<circle cx="140" cy="148" r="3.2" fill="#1c0508"/><circle cx="160" cy="148" r="3.2" fill="#1c0508"/>' +
    '<circle cx="141" cy="147" r="1" fill="#fff"/><circle cx="161" cy="147" r="1" fill="#fff"/>' +
    '<path d="M134 140 q6 -5 12 -1 M154 139 q6 -4 12 1" fill="none" stroke="#7a4a2c" stroke-width="2" stroke-linecap="round"/>' +
    '<circle cx="150" cy="158" r="5" fill="#e48b74"/>' +
    '<path d="M130 168 Q140 158 150 168 Q160 158 170 168 Q160 177 150 171 Q140 177 130 168Z" fill="#fff6e2" stroke="#cdb687" stroke-width="1"/>' +
    '<path d="M141 180 q9 6 18 0" fill="none" stroke="#9c4a3a" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M119 134 Q116 116 126 98 Q150 66 174 98 Q184 116 181 134 Q150 144 119 134Z" fill="url(#' + U + 'coat)" stroke="#4b0610" stroke-width="1.4"/>' +
    '<path d="M118 131 Q150 143 182 131 L181 121 Q150 133 119 121Z" fill="url(#' + U + 'gold)" stroke="#8a5a14" stroke-width="1"/>' +
    '<path d="M132 104 Q140 84 152 80" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="150" cy="72" r="9" fill="#fff6e2" stroke="#cdb687"/>' +
  '</g>' +
'</g>' +
/* crossbar */
'<g data-p="bar">' +
  '<line x1="0" y1="-48" x2="0" y2="-130" stroke="#f3dfa8" stroke-opacity=".6" stroke-width="1.6"/>' +
  '<rect x="-84" y="-5" width="168" height="14" rx="7" fill="url(#' + U + 'lac)" stroke="#3a040c"/>' +
  '<rect x="-78" y="-3" width="156" height="3" rx="1.5" fill="#fff" opacity=".3"/>' +
  '<circle cx="-84" cy="2" r="8" fill="url(#' + U + 'gold)" stroke="#8a5a14"/><circle cx="84" cy="2" r="8" fill="url(#' + U + 'gold)" stroke="#8a5a14"/>' +
  '<rect x="-10" y="-36" width="20" height="34" rx="9" fill="url(#' + U + 'lac)" stroke="#3a040c"/>' +
  '<rect x="-11" y="-24" width="22" height="6" rx="2" fill="url(#' + U + 'gold)"/>' +
  '<circle cx="0" cy="-40" r="10" fill="url(#' + U + 'gold)" stroke="#8a5a14"/>' +
  '<g fill="#fdeaa8" stroke="#8a5a14" stroke-width="1"><circle cx="-74" cy="6" r="3.5"/><circle cx="74" cy="6" r="3.5"/><circle cx="-22" cy="6" r="3.5"/><circle cx="22" cy="6" r="3.5"/><circle cx="0" cy="6" r="3.5"/></g>' +
'</g>' +
'<rect data-p="hit" x="24" y="0" width="252" height="100" fill="transparent" tabindex="0" style="touch-action:none;cursor:grab" aria-label="Puppet crossbar. Drag it, or use the arrow keys, to make the puppet dance."/>' +
'</svg>';
  }

  function makePuppet(mount) {
    var U = 'pp' + Math.floor(Math.random() * 1e6);
    mount.innerHTML = svgMarkup(U);
    var svg = mount.querySelector('svg');
    if (!svg) return null;
    var P = {};
    $$('[data-p]', svg).forEach(function (n) { P[n.getAttribute('data-p')] = n; });

    var R = Math.PI / 180;
    var s = { t: 0, vt: 0, x: 0, vx: 0, l: 0, vl: 0, lag: 0, vlag: 0 };
    var drag = null, kb = null, raf = 0, last = 0, inView = true;

    function spr(key, vk, tg, st, dm, k) {
      s[vk] += (tg - s[key]) * st * k;
      s[vk] *= Math.pow(dm, k);
      s[key] += s[vk] * k;
    }
    function target(ts) {
      if (drag) return drag.tg;
      if (kb && ts < kb.until) return kb;
      if (reduce) return { t: 0, x: 0, l: 0 };
      return { t: Math.sin(ts * 0.0012) * 0.17, x: Math.sin(ts * 0.0007) * 14, l: 5 + Math.sin(ts * 0.0024) * 4 };
    }
    function line(el, a, b) {
      if (!el) return;
      el.setAttribute('x1', a[0].toFixed(1)); el.setAttribute('y1', a[1].toFixed(1));
      el.setAttribute('x2', b[0].toFixed(1)); el.setAttribute('y2', b[1].toFixed(1));
    }
    function tr(el, v) { if (el) el.setAttribute('transform', v); }

    function render() {
      var t = s.t;
      var px = 150 + s.x, py = 56 - s.l;
      var c = Math.cos(t), sn = Math.sin(t);
      function W(lx) { return [px + lx * c - 6 * sn, py + lx * sn + 6 * c]; }
      var aL = W(-74), aR = W(74), kL = W(-22), kR = W(22), aH = W(0);
      var REST = 62;
      var aLd = clamp((REST - aL[1]) * 1.25 + 6, -14, 88);
      var aRd = clamp((REST - aR[1]) * 1.25 + 6, -14, 88);
      var eL = clamp(aLd * 0.45, -4, 40), eR = clamp(aRd * 0.45, -4, 40);
      var fL = clamp((REST - kL[1]) * 0.95, -4, 38);
      var fR = clamp((REST - kR[1]) * 0.95, -4, 38);
      var by = -s.l * 0.85, bx = s.lag;
      var br = clamp((s.x - s.lag) * 0.25 + (t / R) * 0.12, -14, 14);
      var hd = clamp((t / R) * 0.55 + (s.x - s.lag) * 0.2, -22, 22);

      tr(P.bar, 'translate(' + px.toFixed(2) + ' ' + py.toFixed(2) + ') rotate(' + (t / R).toFixed(2) + ')');
      tr(P.body, 'translate(' + bx.toFixed(2) + ' ' + by.toFixed(2) + ') rotate(' + br.toFixed(2) + ' 150 320)');
      tr(P.head, 'rotate(' + hd.toFixed(2) + ' 150 190)');
      tr(P.armL, 'translate(118 212) rotate(' + aLd.toFixed(2) + ')');
      tr(P.elbL, 'translate(0 58) rotate(' + eL.toFixed(2) + ')');
      tr(P.armR, 'translate(182 212) rotate(' + (-aRd).toFixed(2) + ')');
      tr(P.elbR, 'translate(0 58) rotate(' + (-eR).toFixed(2) + ')');
      tr(P.legL, 'translate(136 320) rotate(' + fL.toFixed(2) + ')');
      tr(P.shinL, 'translate(0 66) rotate(' + (-fL * 0.55).toFixed(2) + ')');
      tr(P.legR, 'translate(164 320) rotate(' + (-fR).toFixed(2) + ')');
      tr(P.shinR, 'translate(0 66) rotate(' + (fR * 0.55).toFixed(2) + ')');
      if (P.shadow) {
        P.shadow.setAttribute('cx', (150 + bx).toFixed(1));
        P.shadow.setAttribute('rx', (58 - s.l * 0.7).toFixed(1));
        P.shadow.setAttribute('opacity', (0.38 - s.l * 0.004).toFixed(2));
      }

      function T(p) {
        var a = br * R, dx = p[0] - 150, dy = p[1] - 320;
        return [150 + bx + dx * Math.cos(a) - dy * Math.sin(a), 320 + by + dx * Math.sin(a) + dy * Math.cos(a)];
      }
      var ha = hd * R;
      var hp = T([150 + 120 * Math.sin(ha), 190 - 120 * Math.cos(ha)]);
      var al = aLd * R, el = eL * R, ar = aRd * R, er = eR * R, fl = fL * R, fr = fR * R;
      var E1 = [118 - 58 * Math.sin(al), 212 + 58 * Math.cos(al)];
      var H1 = [E1[0] - 54 * Math.sin(al + el), E1[1] + 54 * Math.cos(al + el)];
      var E2 = [182 + 58 * Math.sin(ar), 212 + 58 * Math.cos(ar)];
      var H2 = [E2[0] + 54 * Math.sin(ar + er), E2[1] + 54 * Math.cos(ar + er)];
      var K1 = [136 - 66 * Math.sin(fl), 320 + 66 * Math.cos(fl)];
      var K2 = [164 + 66 * Math.sin(fr), 320 + 66 * Math.cos(fr)];
      line(P.s0, aH, hp);
      line(P.s1, aL, T(H1));
      line(P.s2, aR, T(H2));
      line(P.s3, kL, T(K1));
      line(P.s4, kR, T(K2));
    }

    function need(tg) {
      if (document.hidden || !inView) return false;
      if (!reduce) return true;
      return !!drag || Math.abs(s.t - tg.t) > 0.003 || Math.abs(s.vt) > 0.0008 ||
        Math.abs(s.x - tg.x) > 0.05 || Math.abs(s.vx) > 0.01 ||
        Math.abs(s.l - tg.l) > 0.05 || Math.abs(s.vl) > 0.01 ||
        Math.abs(s.lag - s.x * 0.9) > 0.05 || Math.abs(s.vlag) > 0.01;
    }
    function frame(ts) {
      raf = 0;
      var dt = last ? Math.min(40, ts - last) : 16.7;
      last = ts;
      var k = dt / 16.7;
      var tg = target(ts);
      spr('t', 'vt', tg.t, 0.09, 0.82, k);
      spr('x', 'vx', tg.x, 0.08, 0.80, k);
      spr('l', 'vl', tg.l, 0.10, 0.78, k);
      spr('lag', 'vlag', s.x * 0.9, 0.035, 0.90, k);
      render();
      if (need(tg)) raf = requestAnimationFrame(frame); else last = 0;
    }
    function kick() {
      if (raf || document.hidden || !inView) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    }

    var hit = P.hit;
    function untouched() {
      mount.setAttribute('data-touched', '1');
      var wrap = mount.parentNode, h = wrap && wrap.querySelector('.hint');
      if (h) h.classList.add('gone');
    }
    function endDrag() {
      if (!drag) return;
      drag = null;
      mount.classList.remove('drag');
      kick();
    }
    if (hit) {
      hit.addEventListener('pointerdown', function (e) {
        drag = { sx: e.clientX, sy: e.clientY, tg: { t: s.t, x: s.x, l: s.l } };
        try { hit.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        mount.classList.add('drag');
        untouched();
        e.preventDefault();
        kick();
      });
      hit.addEventListener('pointermove', function (e) {
        if (!drag) return;
        var w = svg.getBoundingClientRect().width;
        var sc = w ? w / 360 : 1;
        var dx = (e.clientX - drag.sx) / sc, dy = (e.clientY - drag.sy) / sc;
        drag.tg = { t: clamp(dx / 120 * 0.4, -0.42, 0.42), x: clamp(dx * 0.3, -36, 36), l: clamp(-dy * 0.6, -4, 32) };
        kick();
      });
      hit.addEventListener('pointerup', endDrag);
      hit.addEventListener('pointercancel', endDrag);
      hit.addEventListener('lostpointercapture', endDrag);
      hit.addEventListener('keydown', function (e) {
        var now = performance.now();
        var base = (kb && now < kb.until) ? kb : { t: 0, x: 0, l: 5 };
        var n = { t: base.t, x: base.x, l: base.l, until: now + 2200 };
        if (e.key === 'ArrowLeft') { n.t = clamp(n.t - 0.15, -0.42, 0.42); n.x = n.t * 80; }
        else if (e.key === 'ArrowRight') { n.t = clamp(n.t + 0.15, -0.42, 0.42); n.x = n.t * 80; }
        else if (e.key === 'ArrowUp') { n.l = clamp(n.l + 8, 0, 32); }
        else if (e.key === 'ArrowDown') { n.l = clamp(n.l - 8, 0, 32); }
        else return;
        e.preventDefault();
        kb = n;
        untouched();
        kick();
      });
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        inView = es[es.length - 1].isIntersecting;
        if (inView) kick();
      }, { threshold: 0.01 }).observe(mount);
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) kick(); });

    render();
    kick();

    return {
      jump: function () {
        s.vl += 5;
        s.vt += (Math.random() < 0.5 ? -1 : 1) * 0.05;
        s.vx += (Math.random() < 0.5 ? -1 : 1) * 1.2;
        kick();
      }
    };
  }

  /* ------------------------------------------------------------------ countdown */
  function initCountdown() {
    var nums = {};
    $$('[data-cd-num]').forEach(function (n) { nums[n.getAttribute('data-cd-num')] = n; });
    var wrap = $('[data-cd-wrap]');
    var pre = $$('[data-cd-pre]');
    var msg = $$('[data-cd-msg]');
    var dateEls = $$('[data-open-date]');
    var open = Date.parse(NB.openingDate), close = Date.parse(NB.closingDate);

    if (!isNaN(open)) {
      var txt = '';
      try {
        txt = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
        }).format(new Date(open));
      } catch (e) { txt = ''; }
      dateEls.forEach(function (el) { el.textContent = txt; });
    }

    function setMsg(text) { msg.forEach(function (m) { m.textContent = text; m.hidden = !text; }); }
    function mode(showCount) {
      if (wrap) wrap.hidden = !showCount;
      pre.forEach(function (p) { p.hidden = !showCount; });
    }
    var timer = 0;
    function tick() {
      var now = Date.now();
      if (isNaN(open)) { mode(false); setMsg('Opening night coming soon'); return; }
      if (now < open) {
        var d = Math.floor((open - now) / 1000);
        var days = Math.floor(d / 86400), h = Math.floor(d % 86400 / 3600), m = Math.floor(d % 3600 / 60), sec = d % 60;
        if (nums.d) nums.d.textContent = pad(days);
        if (nums.h) nums.h.textContent = pad(h);
        if (nums.m) nums.m.textContent = pad(m);
        if (nums.s) nums.s.textContent = pad(sec);
        mode(true); setMsg('');
        return;
      }
      mode(false);
      if (!isNaN(close) && now >= close) { setMsg('See you next Navidad'); }
      else { setMsg('Now Open'); }
      if (timer) { clearInterval(timer); timer = 0; }
    }
    tick();
    timer = setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------ reserve, inquire */
  function showSoon(a, fallbackScroll) {
    var host = a.parentNode, soon = host && host.querySelector('[data-soon]');
    if (soon) { soon.hidden = false; }
    else if (fallbackScroll) {
      var r = $('#reserve');
      if (r && r.scrollIntoView) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }
  }
  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) { a.setAttribute('href', url); a.removeAttribute('target'); }
      else if (a.getAttribute('data-reserve') === 'card') {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a, false); });
      } else { a.setAttribute('href', '#reserve'); }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a, true); });
      }
    });
    var list = $('[data-package-list]');
    if (list && NB.packageIncludes && NB.packageIncludes.length) {
      list.innerHTML = '';
      NB.packageIncludes.forEach(function (t) {
        var li = document.createElement('li'); li.textContent = t; list.appendChild(li);
      });
    }
  }

  /* ------------------------------------------------------------------ hours, location */
  function initHours() {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(t);
        if (h.day === today) { li.className = 'today'; var b = document.createElement('em'); b.textContent = 'Tonight'; li.appendChild(b); }
        list.appendChild(li);
      });
    }
    setText('[data-closed]', NB.closedLine);
  }
  function initLocation() {
    setText('[data-venue]', NB.venue);
    setText('[data-address]', NB.address);
    setText('[data-area]', NB.area);
    var maps = $('[data-maps]');
    if (maps) {
      if (NB.mapsQuery) {
        var q = encodeURIComponent(NB.mapsQuery);
        var a = $('[data-apple]', maps), g = $('[data-google]', maps);
        if (a) a.setAttribute('href', 'https://maps.apple.com/?q=' + q);
        if (g) g.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
        maps.hidden = false;
      } else { maps.hidden = true; }
    }
    var ig = $('[data-ig]');
    if (ig) {
      if (NB.instagram) { ig.setAttribute('href', 'https://instagram.com/' + NB.instagram); ig.hidden = false; }
      else ig.hidden = true;
    }
  }

  /* ------------------------------------------------------------------ nav, reveal */
  function initNav() {
    var hdr = $('[data-nav]'), btn = $('[data-nav-toggle]');
    if (!hdr || !btn) return;
    function set(open) {
      hdr.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function () { set(!hdr.classList.contains('open')); });
    $$('a', hdr).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    document.addEventListener('click', function (e) { if (!hdr.contains(e.target)) set(false); });
  }
  function initReveal() {
    var els = $$('.rv');
    function show(el) { el.classList.add('in'); }
    if (!('IntersectionObserver' in window)) { els.forEach(show); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------------------------------------------ page glue */
  var pups = [];
  safe(function () {
    $$('[data-puppet]').forEach(function (m) { var p = makePuppet(m); if (p) pups.push(p); });
  });
  function jumpAll() { pups.forEach(function (p) { p.jump(); }); }

  safe(initCountdown);
  safe(initReserve);
  safe(initHours);
  safe(initLocation);
  safe(initNav);
  safe(initReveal);

  /* flags: tap one and it kicks, and the puppet hops */
  safe(function () {
    var cap = $('[data-flagname]');
    $$('[data-flag]').forEach(function (b) {
      b.addEventListener('click', function () {
        var li = b.parentNode;
        if (cap) cap.textContent = b.getAttribute('data-flag');
        li.classList.remove('kick');
        void li.offsetWidth;
        li.classList.add('kick');
        jumpAll();
      });
      var li = b.parentNode;
      li.addEventListener('animationend', function (e) {
        if (e.animationName === 'kick') li.classList.remove('kick');
      });
    });
  });

  /* splash: the curtains draw shut, then we walk in */
  safe(function () {
    var enter = $('[data-enter]');
    if (!enter) return;
    enter.addEventListener('pointerdown', jumpAll);
    enter.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      root.classList.add('opening');
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 520);
    });
    window.addEventListener('pageshow', function () { root.classList.remove('opening'); });
  });

  clearTimeout(window.__nbT);
})();
