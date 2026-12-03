/* Noche Buena, opera boxes. Runs on both pages; every lookup is guarded. */
(function () {
  "use strict";
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- countdown ---------- */
  function initCountdown() {
    var live = $("[data-cd-live]"), status = $("[data-cd-status]"), line = $("[data-open-line]");
    if (!live && !status && !line) return;
    var open = new Date(NB.openingDate).getTime();
    var close = new Date(NB.closingDate).getTime();
    var cells = {};
    ["d", "h", "m", "s"].forEach(function (k) { cells[k] = $('[data-cd="' + k + '"]'); });
    var openText = "";
    try {
      openText = "Opens " + new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit"
      }).format(new Date(open)) + " ET";
    } catch (e) {}
    var timer = null;
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function tick() {
      var now = Date.now();
      if (isNaN(open) || isNaN(close)) return;
      if (now < open) {
        var t = Math.floor((open - now) / 1000);
        if (live) live.hidden = false;
        if (status) status.hidden = true;
        if (cells.d) cells.d.textContent = pad(Math.floor(t / 86400));
        if (cells.h) cells.h.textContent = pad(Math.floor(t % 86400 / 3600));
        if (cells.m) cells.m.textContent = pad(Math.floor(t % 3600 / 60));
        if (cells.s) cells.s.textContent = pad(t % 60);
        if (line) line.textContent = openText;
      } else {
        if (live) live.hidden = true;
        if (status) { status.hidden = false; status.textContent = now < close ? "Now Open" : "See you next Navidad"; }
        if (line) line.textContent = now < close ? "Feliz Navidad, la casa is open." : "";
        if (timer) { clearInterval(timer); timer = null; }
      }
    }
    function start() { if (!timer) timer = setInterval(tick, 1000); tick(); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    start();
    document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
  }

  /* ---------- splash: curtain closes, then in we go ---------- */
  function initEnter() {
    var a = $("[data-enter]");
    if (!a) return;
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      e.preventDefault();
      try { sessionStorage.setItem("nbCurtain", "1"); } catch (err) {}
      var go = function () { window.location.href = a.getAttribute("href"); };
      if (reduce) { go(); return; }
      document.body.classList.add("closing");
      setTimeout(go, 520);
    });
    window.addEventListener("pageshow", function (ev) { if (ev.persisted) document.body.classList.remove("closing"); });
  }

  /* ---------- nav ---------- */
  function initMenu() {
    var btn = $("[data-menu-toggle]"), menu = $("[data-menu]");
    if (!btn || !menu) return;
    var hideT = null;
    function open() {
      clearTimeout(hideT);
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add("open"); });
      btn.setAttribute("aria-expanded", "true");
    }
    function close() {
      menu.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
      hideT = setTimeout(function () { menu.hidden = true; }, 220);
    }
    btn.addEventListener("click", function () { btn.getAttribute("aria-expanded") === "true" ? close() : open(); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") close(); });
    window.addEventListener("resize", function () { if (window.innerWidth >= 820 && btn.getAttribute("aria-expanded") === "true") close(); });
  }

  /* ---------- facts from config ---------- */
  function initFacts() {
    var hours = $("[data-hours]");
    if (hours && NB.hours) {
      NB.hours.forEach(function (h) {
        var li = document.createElement("li");
        li.innerHTML = '<span class="d"></span><span class="dots"></span><span class="t"></span>';
        li.children[0].textContent = h.day;
        li.children[2].textContent = h.time;
        hours.appendChild(li);
      });
    }
    var closed = $("[data-closed]");
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;
    var pkg = $("[data-package]");
    if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
      pkg.innerHTML = "";
      NB.packageIncludes.forEach(function (x) { var li = document.createElement("li"); li.textContent = x; pkg.appendChild(li); });
    }
    var v = $("[data-venue]"); if (v && NB.venue) v.textContent = NB.venue;
    var ar = $("[data-area]"); if (ar && NB.area) ar.textContent = NB.area;
    var ad = $("[data-address]"); if (ad && NB.address) ad.textContent = NB.address;
    var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : "";
    $$("[data-maps]").forEach(function (a) {
      if (!q) { a.hidden = true; return; }
      a.hidden = false;
      a.href = a.getAttribute("data-maps") === "apple" ? "https://maps.apple.com/?q=" + q : "https://www.google.com/maps/search/?api=1&query=" + q;
      a.target = "_blank"; a.rel = "noopener";
    });
    var ig = $("[data-ig]");
    if (ig) { if (NB.instagram) { ig.href = "https://instagram.com/" + NB.instagram; ig.hidden = false; ig.target = "_blank"; ig.rel = "noopener"; } else ig.hidden = true; }
  }

  /* ---------- reserve buttons ---------- */
  function showSoon(a) {
    var card = a.closest("[data-card]");
    var s = card && $("[data-soon]", card);
    if (s) { s.hidden = false; return true; }
    return false;
  }
  function initReserve() {
    $$("[data-reserve]").forEach(function (a) {
      if (NB.reserveUrl) { a.href = NB.reserveUrl; a.removeAttribute("target"); return; }
      a.addEventListener("click", function (e) { if (showSoon(a)) e.preventDefault(); });
    });
    $$("[data-inquire]").forEach(function (a) {
      if (NB.email) { a.href = "mailto:" + NB.email + "?subject=" + encodeURIComponent("Noche Buena inquiry"); return; }
      a.addEventListener("click", function (e) { if (showSoon(a)) e.preventDefault(); });
    });
  }

  /* ---------- scroll reveals ---------- */
  function initReveal() {
    var els = $$(".reveal");
    if (!els.length) return;
    if (reduce || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- signature: the boxes ---------- */
  function initBoxes() {
    var wrap = $("[data-tiers]");
    if (!wrap) return;
    var boxes = $$(".box", wrap);
    var plaque = $("[data-programme]");
    var clapT = [];
    function say(b) {
      if (!plaque) return;
      var n = boxes.indexOf(b) + 1;
      plaque.textContent = "Box " + n + ", " + b.getAttribute("data-name") + ". The house is on its feet.";
    }
    boxes.forEach(function (b) {
      b.addEventListener("click", function () {
        var was = b.classList.contains("on");
        boxes.forEach(function (o) { o.classList.remove("on"); o.setAttribute("aria-pressed", "false"); });
        if (!was) { b.classList.add("on"); b.setAttribute("aria-pressed", "true"); say(b); }
        else if (plaque) plaque.textContent = "Tap a box to meet the house.";
      });
    });
    function ripple() {
      clapT.forEach(clearTimeout); clapT = [];
      boxes.forEach(function (b, i) {
        clapT.push(setTimeout(function () { b.classList.add("clap"); }, i * 110));
        clapT.push(setTimeout(function () { b.classList.remove("clap"); }, i * 110 + 1100));
      });
      if (plaque) plaque.textContent = "Bravo, Latin America. Feliz Navidad.";
    }
    var ap = $("[data-applause]");
    if (ap) ap.addEventListener("click", ripple);
    if (!reduce) {
      var delay = document.documentElement.classList.contains("curtain-in") ? 1700 : 1000;
      setTimeout(function () { if (!document.hidden) ripple(); }, delay);
    }
  }

  function boot() {
    initCountdown(); initEnter(); initMenu(); initFacts(); initReserve(); initReveal(); initBoxes();
    window.__nbOk = true;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
