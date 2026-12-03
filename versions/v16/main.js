/* Noche Buena v16: Rojo y Verde. Shared by splash and home. Reads facts from window.NB. */
(function () {
  "use strict";
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- scroll reveals (panels wipe in, once) ---------- */
  function initReveals() {
    var els = $$(".wipe, .reveal");
    if (!els.length) return;
    if (reduce || !("IntersectionObserver" in window)) {
      els.forEach(function (e) { e.classList.add("in"); });
      return;
    }
    var fired = false;
    var io = new IntersectionObserver(function (entries) {
      fired = true;
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -4% 0px" });
    els.forEach(function (e) { io.observe(e); });
    // failsafe: if the observer never reports, show everything
    setTimeout(function () {
      if (!fired) els.forEach(function (e) { e.classList.add("in"); });
    }, 2500);
  }

  /* ---------- countdown / status ---------- */
  var fmt;
  try {
    fmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });
  } catch (e) { fmt = null; }
  function dateText(d) { return fmt ? fmt.format(d) : d.toDateString(); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function setText(id, t) { var el = document.getElementById(id); if (el && el.textContent !== t) el.textContent = t; }

  var timer = null;
  function tick() {
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate), now = new Date();
    var cd = document.getElementById("cd");
    var state = now < open ? "before" : (now < close ? "open" : "closed");
    if (state === "before") {
      var s = Math.max(0, Math.floor((open - now) / 1000));
      setText("cd-d", pad(Math.floor(s / 86400)));
      setText("cd-h", pad(Math.floor(s % 86400 / 3600)));
      setText("cd-m", pad(Math.floor(s % 3600 / 60)));
      setText("cd-s", pad(s % 60));
      if (cd) cd.hidden = false;
      setText("cd-label", "Opening Night");
      setText("cd-date", dateText(open));
      setText("status-text", "Opening Night: " + dateText(open));
    } else if (state === "open") {
      if (cd) cd.hidden = true;
      setText("cd-label", "Now Open");
      setText("cd-date", "Thursday to Sunday");
      setText("status-text", "Now Open");
    } else {
      if (cd) cd.hidden = true;
      setText("cd-label", "See you next Navidad");
      setText("cd-date", "");
      setText("status-text", "See you next Navidad");
      stopTimer();
    }
  }
  function startTimer() { if (!timer) { timer = setInterval(tick, 1000); tick(); } }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function initCountdown() {
    if (!document.getElementById("cd-label") && !document.getElementById("status-text")) return;
    startTimer();
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopTimer(); else startTimer();
    });
  }

  /* ---------- menu (home) ---------- */
  function initMenu() {
    var btn = $("#menu-btn"), panel = $("#menu-panel");
    if (!btn || !panel) return;
    var closeT = null;
    function setOpen(o) {
      clearTimeout(closeT);
      btn.setAttribute("aria-expanded", o ? "true" : "false");
      btn.setAttribute("aria-label", o ? "Close menu" : "Open menu");
      if (o) {
        panel.hidden = false;
        requestAnimationFrame(function () { requestAnimationFrame(function () { panel.classList.add("open"); }); });
      } else {
        panel.classList.remove("open");
        closeT = setTimeout(function () { panel.hidden = true; }, reduce ? 0 : 220);
      }
    }
    btn.addEventListener("click", function () { setOpen(btn.getAttribute("aria-expanded") !== "true"); });
    $$("a", panel).forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { setOpen(false); btn.focus(); }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 860 && btn.getAttribute("aria-expanded") === "true") setOpen(false);
    });
  }

  /* ---------- facts from config (home) ---------- */
  function initFacts() {
    var list = $("#hours-list");
    if (list && NB.hours && NB.hours.length) {
      list.innerHTML = "";
      NB.hours.forEach(function (h) {
        var li = document.createElement("li");
        var d = document.createElement("span"); d.className = "day"; d.textContent = h.day;
        var t = document.createElement("span"); t.className = "time"; t.textContent = h.time;
        li.appendChild(d); li.appendChild(t); list.appendChild(li);
      });
    }
    if (NB.closedLine) setText("closed-line", NB.closedLine);
    if (NB.venue) setText("venue", NB.venue);
    if (NB.address) setText("address", NB.address);
    if (NB.area) setText("area", NB.area);

    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var a = $("#map-apple"), g = $("#map-google");
      if (a) { a.href = "https://maps.apple.com/?q=" + q; a.hidden = false; }
      if (g) { g.href = "https://www.google.com/maps/search/?api=1&query=" + q; g.hidden = false; }
    }
    var ig = $("#ig");
    if (ig && NB.instagram) {
      ig.href = "https://instagram.com/" + encodeURIComponent(NB.instagram);
      ig.textContent = "@" + NB.instagram;
      ig.hidden = false;
    }
  }

  /* ---------- reserve / inquire buttons ---------- */
  function showSoon(btn) {
    var box = btn.closest(".frame-in");
    var s = box && $(".soon", box);
    if (!s) return;
    s.hidden = false;
    s.style.animation = "none"; void s.offsetWidth; s.style.animation = "";
  }
  function initActions() {
    $$("[data-reserve-link]").forEach(function (a) {
      if (NB.reserveUrl) { a.href = NB.reserveUrl; }
    });
    $$("[data-reserve]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (NB.reserveUrl) { window.location.href = NB.reserveUrl; return; }
        showSoon(b);
      });
    });
    $$("[data-inquire]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (NB.email) { window.location.href = "mailto:" + NB.email + "?subject=" + encodeURIComponent("Noche Buena inquiry"); return; }
        showSoon(b);
        var r = document.getElementById("reserve");
        if (r && !b.closest("#reserve")) r.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      });
    });
  }

  function init() {
    initReveals();
    initCountdown();
    initMenu();
    initFacts();
    initActions();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
