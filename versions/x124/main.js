(function () {
  "use strict";
  var NB = window.NB || {};
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { var d = document.createElement("div"); d.textContent = String(t); return d.innerHTML; }
  function replay(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  /* ---------- countdown + status ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function initCountdown() {
    var root = $("[data-countdown]");
    var statuses = $$("[data-status]");
    if (!root && !statuses.length) return;
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    var valid = !isNaN(open.getTime()) && !isNaN(close.getTime());
    var grid = root && $("[data-cd-grid]", root);
    var dateEl = root && $("[data-cd-date]", root);
    var stateEl = root && $("[data-cd-state]", root);
    var lab = root && $(".cd-label", root);
    var nums = {};
    if (root) $$("[data-cd]", root).forEach(function (el) { nums[el.getAttribute("data-cd")] = el; });
    var dateText = "";
    if (valid) {
      try {
        dateText = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }).format(open);
      } catch (e) { dateText = ""; }
    }
    function setStatus(t) { statuses.forEach(function (s) { s.textContent = t; }); }
    function tick() {
      if (!valid) return;
      var now = Date.now(), diff = open.getTime() - now;
      if (diff > 0) {
        var s = Math.floor(diff / 1000);
        var d = Math.floor(s / 86400); s -= d * 86400;
        var h = Math.floor(s / 3600); s -= h * 3600;
        var m = Math.floor(s / 60); s -= m * 60;
        if (nums.d) nums.d.textContent = pad(d);
        if (nums.h) nums.h.textContent = pad(h);
        if (nums.m) nums.m.textContent = pad(m);
        if (nums.s) nums.s.textContent = pad(s);
        if (grid) grid.hidden = false;
        if (lab) lab.hidden = false;
        if (dateEl) { dateEl.hidden = !dateText; dateEl.textContent = dateText; }
        if (stateEl) stateEl.hidden = true;
        setStatus(dateText ? "Opening night: " + dateText : "Opening night soon");
      } else {
        if (grid) grid.hidden = true;
        if (lab) lab.hidden = true;
        if (dateEl) dateEl.hidden = true;
        var txt = now < close.getTime() ? "Now Open" : "See you next Navidad";
        if (stateEl) { stateEl.hidden = false; stateEl.textContent = txt; }
        setStatus(txt);
      }
    }
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- nav ---------- */
  function initNav() {
    var btn = $("[data-nav-toggle]"), menu = $("[data-menu]");
    if (!btn || !menu) return;
    function setOpen(o) {
      menu.hidden = !o;
      btn.setAttribute("aria-expanded", o ? "true" : "false");
      btn.setAttribute("aria-label", o ? "Close menu" : "Open menu");
    }
    btn.addEventListener("click", function () { setOpen(menu.hidden); });
    $$("[data-menu-close]").forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
    window.addEventListener("resize", function () { if (window.innerWidth >= 860) setOpen(false); });
  }

  /* ---------- reserve + inquire links ---------- */
  function initReserve() {
    var url = NB.reserveUrl;
    $$("[data-reserve-link]").forEach(function (a) {
      if (url) { a.setAttribute("href", url); a.removeAttribute("target"); return; }
      var key = a.getAttribute("data-soon");
      if (key) {
        a.addEventListener("click", function (e) {
          e.preventDefault();
          var msg = $('[data-soon-msg="' + key + '"]');
          if (msg) msg.hidden = false;
        });
      }
    });
    $$("[data-inquire]").forEach(function (a) {
      if (NB.email) { a.setAttribute("href", "mailto:" + NB.email); return; }
      a.addEventListener("click", function (e) {
        var msg = $("[data-inquire-msg]");
        if (a.closest("#reserve") && msg) { e.preventDefault(); msg.hidden = false; }
      });
    });
    var pl = $("[data-package-list]");
    if (pl && NB.packageIncludes && NB.packageIncludes.length) {
      pl.innerHTML = NB.packageIncludes.map(function (t) { return "<li><i>&#9670;</i>" + esc(t) + "</li>"; }).join("");
    }
  }

  /* ---------- hours + location ---------- */
  function initFacts() {
    var hl = $("[data-hours]");
    if (hl && NB.hours && NB.hours.length) {
      hl.innerHTML = NB.hours.map(function (h) { return "<li><span>" + esc(h.day) + "</span><b>" + esc(h.time) + "</b></li>"; }).join("");
    }
    var cl = $("[data-closed]");
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;
    var v = $("[data-venue]"); if (v && NB.venue) v.textContent = NB.venue;
    var ad = $("[data-address]"); if (ad && NB.address) ad.textContent = NB.address;
    var ar = $("[data-area]"); if (ar && NB.area) ar.textContent = NB.area;
    var maps = $("[data-maps]");
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $("[data-apple]"), gg = $("[data-google]");
      if (ap) ap.setAttribute("href", "https://maps.apple.com/?q=" + q);
      if (gg) gg.setAttribute("href", "https://www.google.com/maps/search/?api=1&query=" + q);
      maps.hidden = false;
    }
    var igw = $("[data-ig-wrap]"), ig = $("[data-ig]");
    if (igw && ig && NB.instagram) {
      ig.setAttribute("href", "https://instagram.com/" + encodeURIComponent(NB.instagram));
      igw.hidden = false;
    }
  }

  /* ---------- reveal ---------- */
  function initReveal() {
    var els = $$(".rv");
    if (!els.length) return;
    if (!("IntersectionObserver" in window) || reduced) { els.forEach(function (e) { e.classList.add("on"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("on"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- dust floating in the beam ---------- */
  function initDust() {
    var canvases = $$("canvas[data-dust]");
    if (!canvases.length) return;
    var small = window.innerWidth < 600;
    var rigs = canvases.map(function (cv) {
      var ctx = cv.getContext && cv.getContext("2d");
      if (!ctx) return null;
      var r = { cv: cv, ctx: ctx, w: 0, h: 0, motes: [], vis: true };
      function size() {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var w = cv.clientWidth, h = cv.clientHeight;
        if (!w || !h) return;
        r.w = w; r.h = h;
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var count = small ? 38 : 70;
        r.motes = [];
        for (var i = 0; i < count; i++) {
          r.motes.push({ x: Math.random() * w, y: Math.random() * h, rad: 0.6 + Math.random() * 1.9, vx: (Math.random() - 0.5) * 9, vy: -3 - Math.random() * 9, ph: Math.random() * 6.28, sp: 0.4 + Math.random() * 1.2, a: 0.35 + Math.random() * 0.5 });
        }
      }
      size();
      window.addEventListener("resize", size);
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (es) { r.vis = es[0].isIntersecting; }).observe(cv);
      }
      return r;
    }).filter(Boolean);
    if (!rigs.length) return;
    function draw(t, dt) {
      rigs.forEach(function (r) {
        if (!r.vis || !r.w) return;
        var c = r.ctx;
        c.clearRect(0, 0, r.w, r.h);
        for (var i = 0; i < r.motes.length; i++) {
          var m = r.motes[i];
          m.x += m.vx * dt; m.y += m.vy * dt;
          if (m.y < -4) { m.y = r.h + 4; m.x = Math.random() * r.w; }
          if (m.x < -4) m.x = r.w + 4;
          if (m.x > r.w + 4) m.x = -4;
          var tw = 0.55 + 0.45 * Math.sin(t * 0.001 * m.sp + m.ph);
          c.globalAlpha = m.a * tw;
          c.fillStyle = "#FFF1CF";
          c.beginPath(); c.arc(m.x, m.y, m.rad, 0, 6.2832); c.fill();
        }
        c.globalAlpha = 1;
      });
    }
    if (reduced) { draw(0, 0); return; }
    var last = 0, raf = 0;
    function loop(t) {
      var dt = last ? Math.min((t - last) / 1000, 0.05) : 0.016;
      last = t;
      draw(t, dt);
      raf = requestAnimationFrame(loop);
    }
    function start() { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
    start();
  }

  /* ---------- splash: kick the projector ---------- */
  function initSplash() {
    var p = $("[data-proj]"), stage = $("[data-stage]");
    if (!p || !stage) return;
    p.addEventListener("click", function () {
      if (reduced) return;
      replay(p, "kick");
      replay(stage, "snap");
    });
  }

  /* ---------- SIGNATURE: the projected slide ---------- */
  function initScreen() {
    var screen = $("[data-screen]"), tray = $("[data-tray]");
    if (!screen || !tray) return;
    var img = $("[data-screen-img]", screen), cap = $("[data-screen-cap]", screen), num = $("[data-screen-num]", screen);
    var slots = $$(".slot", tray);
    var n = slots.length;
    if (!img || !n) return;
    var cur = 0, paused = 0;
    function go(i, user) {
      cur = ((i % n) + n) % n;
      var si = $("img", slots[cur]);
      if (si) { img.setAttribute("src", si.getAttribute("src")); img.setAttribute("alt", si.getAttribute("alt")); if (cap) cap.textContent = si.getAttribute("alt"); }
      if (num) num.textContent = pad(cur + 1) + " / " + pad(n);
      slots.forEach(function (s, k) { s.classList.toggle("on", k === cur); s.setAttribute("aria-pressed", k === cur ? "true" : "false"); });
      if (!reduced) replay(screen, "pulling");
      if (user) paused = Date.now() + 9000;
    }
    slots.forEach(function (s, k) { s.addEventListener("click", function () { go(k, true); }); });
    var host = $("#hero");
    if (host) host.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") go(cur + 1, true);
      if (e.key === "ArrowLeft") go(cur - 1, true);
    });
    if (!reduced) {
      setInterval(function () {
        if (document.hidden || Date.now() < paused) return;
        var r = screen.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        go(cur + 1, false);
      }, 4600);
    }
  }

  /* ---------- reserve picker ---------- */
  function initPicker() {
    var wrap = $("[data-picker]");
    if (!wrap) return;
    var picks = $$("[data-pick]", wrap);
    var opts = $$(".opt");
    if (!picks.length || picks.length !== opts.length) return;
    function sel(i, focus) {
      picks.forEach(function (p, k) {
        var on = k === i;
        p.classList.toggle("on", on);
        p.setAttribute("aria-selected", on ? "true" : "false");
        p.setAttribute("tabindex", on ? "0" : "-1");
        opts[k].classList.toggle("on", on);
      });
      if (focus) picks[i].focus();
    }
    picks.forEach(function (p, k) {
      p.addEventListener("click", function () { sel(k, false); });
      p.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { sel((k + 1) % picks.length, true); e.preventDefault(); }
        if (e.key === "ArrowLeft") { sel((k + picks.length - 1) % picks.length, true); e.preventDefault(); }
      });
    });
    sel(0, false);
  }

  /* ---------- HUD: slide counter that clacks as you scroll ---------- */
  function initHud() {
    var hud = $("[data-hud]"), nEl = $("[data-hud-n]"), flash = $("[data-flash]");
    var secs = $$("[data-slide]");
    if (!hud || !nEl || !secs.length || !("IntersectionObserver" in window)) return;
    var cur = "";
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var k = en.target.getAttribute("data-slide");
        if (k === cur) return;
        var first = cur === "";
        cur = k;
        nEl.textContent = pad(parseInt(k, 10));
        if (!first && !reduced && flash) replay(flash, "go");
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    secs.forEach(function (s) { io.observe(s); });
  }

  function run(fn) { try { fn(); } catch (e) { if (window.console) console.warn(e); } }
  run(initCountdown); run(initNav); run(initReserve); run(initFacts); run(initReveal);
  run(initDust); run(initSplash); run(initScreen); run(initPicker); run(initHud);
  window.__nbOk = true;
})();
