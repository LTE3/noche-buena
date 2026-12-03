(function () {
  "use strict";
  var NB = window.NB || {};
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { var d = document.createElement("div"); d.textContent = String(t); return d.innerHTML; }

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
      pl.innerHTML = NB.packageIncludes.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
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

  /* ---------- SIGNATURE: the reel ---------- */
  // Hero reel: nine flag slides on a disc. Tap the hub or any slide to click through.
  function initHeroReel() {
    var reel = $("[data-reel]");
    if (!reel) return;
    var disc = $("[data-reel-disc]", reel), hub = $("[data-reel-next]", reel), nameEl = $("[data-reel-name]", reel);
    var slides = $$(".slide", reel);
    var n = slides.length;
    if (!disc || !hub || !n) return;
    var idx = 0, paused = 0;
    function go(to, user) {
      idx = to;
      var cur = ((idx % n) + n) % n;
      reel.style.setProperty("--rot", (-idx * (360 / n)) + "deg");
      disc.style.setProperty("--rot", (-idx * (360 / n)) + "deg");
      slides.forEach(function (s, i) { s.setAttribute("aria-current", i === cur ? "true" : "false"); });
      var img = $("img", slides[cur]);
      if (nameEl && img) nameEl.textContent = img.getAttribute("alt");
      if (!reduced) { hub.classList.remove("clack"); void hub.offsetWidth; hub.classList.add("clack"); }
      if (user) paused = Date.now() + 9000;
    }
    hub.addEventListener("click", function () { go(idx + 1, true); });
    slides.forEach(function (s, i) {
      s.addEventListener("click", function () {
        var cur = ((idx % n) + n) % n;
        var d = ((i - cur) + n) % n;
        if (d > n / 2) d -= n;
        if (d !== 0) go(idx + d, true); else go(idx, true);
      });
    });
    go(0, false);
    if (!reduced) {
      setInterval(function () {
        if (document.hidden || Date.now() < paused) return;
        var r = reel.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        go(idx + 1, false);
      }, 3400);
    }
  }

  // Splash reel: tap to step a seventh of a turn, and it drifts on its own.
  function initSplashReel() {
    var b = $("[data-sreel]");
    if (!b) return;
    var step = 0, paused = 0;
    function go(user) {
      step += 1;
      b.style.setProperty("--rot", (-step * (360 / 7)) + "deg");
      if (user) paused = Date.now() + 8000;
    }
    b.addEventListener("click", function () { go(true); });
    if (!reduced) {
      setInterval(function () { if (!document.hidden && Date.now() >= paused) go(false); }, 2600);
    }
  }

  // About viewer: click through four slides.
  function initViewer() {
    var v = $("[data-viewer]");
    if (!v) return;
    var win = $("[data-vwin]", v), slides = $$("[data-vs]", v), count = $("[data-vcount]", v);
    var prev = $("[data-vprev]", v), next = $("[data-vnext]", v);
    if (!win || !slides.length) return;
    var i = 0, n = slides.length;
    function show(to, fx) {
      i = ((to % n) + n) % n;
      slides.forEach(function (s, k) {
        s.classList.toggle("is-on", k === i);
        if (k === i) s.removeAttribute("aria-hidden"); else s.setAttribute("aria-hidden", "true");
      });
      if (count) count.textContent = "Slide " + (i + 1) + " of " + n;
      if (fx && !reduced) { win.classList.remove("flash"); void win.offsetWidth; win.classList.add("flash"); }
    }
    show(0, false);
    if (next) next.addEventListener("click", function () { show(i + 1, true); });
    if (prev) prev.addEventListener("click", function () { show(i - 1, true); });
    v.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { show(i + 1, true); e.preventDefault(); }
      if (e.key === "ArrowLeft") { show(i - 1, true); e.preventDefault(); }
    });
    var x0 = null;
    win.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    win.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1), true);
    }, { passive: true });
  }

  // Reserve track: prev/next buttons and dots.
  function initTrack() {
    var t = $("[data-track]");
    if (!t) return;
    var cards = $$(".mount", t);
    var dots = $$("[data-tdots] i");
    var prev = $("[data-tprev]"), next = $("[data-tnext]");
    function cardStep() { return cards.length ? cards[0].offsetWidth + 16 : 300; }
    function cur() { return Math.max(0, Math.min(cards.length - 1, Math.round(t.scrollLeft / cardStep()))); }
    function paint() { var c = cur(); dots.forEach(function (d, k) { d.classList.toggle("on", k === c); }); }
    function by(dir) { t.scrollBy({ left: dir * cardStep(), behavior: reduced ? "auto" : "smooth" }); }
    if (prev) prev.addEventListener("click", function () { by(-1); });
    if (next) next.addEventListener("click", function () { by(1); });
    var raf = 0;
    t.addEventListener("scroll", function () { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; paint(); }); }, { passive: true });
    paint();
  }

  function run(fn) { try { fn(); } catch (e) { if (window.console) console.warn(e); } }
  run(initCountdown); run(initNav); run(initReserve); run(initFacts); run(initReveal);
  run(initHeroReel); run(initSplashReel); run(initViewer); run(initTrack);
  window.__nbOk = true;
})();
