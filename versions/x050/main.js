/* Noche Buena, the hatch. Runs on both pages; every lookup is guarded. */
(function () {
  "use strict";
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- countdown ---------- */
  function initCountdown() {
    var live = $("[data-cd-live]"), status = $("[data-cd-status]"), line = $("[data-open-line]"), label = $("[data-open-label]");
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
        if (label) label.hidden = true;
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

  /* ---------- signature: slide the hatch, give the word ---------- */
  function initDoor() {
    var stage = $("[data-stage]"), door = $("[data-door]");
    if (!stage || !door) return;
    var shutter = $("[data-shutter]"), btn = $("[data-enter]"), form = $("[data-pass-form]"), input = $("[data-pass]"),
        say = $("[data-say]"), main = $("[data-enter-main]"), sub = $("[data-enter-sub]");
    if (!shutter || !btn || !form || !input) return;
    var state = "closed", typing = false, WORD = "Feliz Navidad";

    function openHatch() {
      if (state !== "closed") return;
      state = "open";
      door.classList.add("hatch-open");
      door.classList.remove("squint");
      shutter.setAttribute("aria-expanded", "true");
      shutter.setAttribute("aria-label", "Hatch is open");
      form.hidden = false;
      if (say) say.textContent = "Password?";
      if (main) main.textContent = "Whisper it";
      if (sub) sub.textContent = "Say tonight's word";
    }
    function closeHatch() {
      if (state !== "open" || typing) return;
      state = "closed";
      door.classList.remove("hatch-open", "squint");
      shutter.setAttribute("aria-expanded", "false");
      shutter.setAttribute("aria-label", "Slide the hatch open");
      form.hidden = true;
      if (say) say.textContent = "Who goes there?";
      if (main) main.textContent = "Slide the hatch";
      if (sub) sub.textContent = "Enter la casa";
    }
    function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/g, ""); }
    function accepted(v) {
      var n = norm(v);
      return n === "navidad" || n === "feliznavidad" || n === "felicnavidad" || n === "felixnavidad" || n === "nochebuena";
    }
    function succeed() {
      if (state === "passing") return;
      state = "passing";
      if (say) say.textContent = "Come in. Quick, before the cold does.";
      try { sessionStorage.setItem("nbDoor", "1"); } catch (e) {}
      var go = function () { window.location.href = btn.getAttribute("href"); };
      if (reduce) { setTimeout(go, 250); return; }
      stage.classList.add("swing");
      setTimeout(go, 800);
    }
    function wrong() {
      door.classList.add("squint");
      if (say) say.textContent = "Not that word. Try Feliz Navidad.";
      input.classList.remove("nope"); void input.offsetWidth; input.classList.add("nope");
      setTimeout(function () { door.classList.remove("squint"); }, 1400);
    }
    function check() { accepted(input.value) ? succeed() : wrong(); }
    function whisper() {
      if (typing) return;
      typing = true; input.value = "";
      var i = 0;
      (function step() {
        if (i < WORD.length) { input.value += WORD.charAt(i++); setTimeout(step, reduce ? 0 : 32); }
        else { typing = false; setTimeout(check, reduce ? 0 : 160); }
      })();
    }

    /* drag the shutter sideways, or just tap it */
    var startX = 0, dx = 0, dragging = false, moved = false, slotW = 1;
    shutter.addEventListener("pointerdown", function (e) {
      if (state !== "closed") return;
      dragging = true; moved = false; startX = e.clientX; dx = 0;
      slotW = shutter.offsetWidth || 1;
      try { shutter.setPointerCapture(e.pointerId); } catch (err) {}
      shutter.classList.add("drag");
    });
    shutter.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      dx = Math.max(0, Math.min(slotW, e.clientX - startX));
      if (dx > 6) moved = true;
      shutter.style.transform = "translateX(" + dx + "px)";
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      shutter.classList.remove("drag");
      shutter.style.transform = "";
      if (moved && dx > slotW * 0.3) openHatch();
    }
    shutter.addEventListener("pointerup", endDrag);
    shutter.addEventListener("pointercancel", endDrag);
    shutter.addEventListener("click", function () {
      if (moved) { moved = false; return; }
      state === "closed" ? openHatch() : closeHatch();
    });

    btn.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      e.preventDefault();
      if (state === "closed") openHatch();
      else if (state === "open") { input.value && !typing && accepted(input.value) ? succeed() : whisper(); }
    });
    form.addEventListener("submit", function (e) { e.preventDefault(); if (state === "open") check(); });
    window.addEventListener("pageshow", function (ev) {
      if (ev.persisted) { stage.classList.remove("swing"); state = "open"; typing = false; closeHatch(); }
    });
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

  /* ---------- the nine hatches ---------- */
  function initHatches() {
    var rack = $("[data-rack]");
    if (!rack) return;
    var hatches = $$(".hatch", rack), cap = $("[data-cap]"), lever = $("[data-lever]");
    var timers = [];
    function setClosed(h, on) {
      h.classList.toggle("closed", on);
      h.setAttribute("aria-pressed", on ? "true" : "false");
    }
    hatches.forEach(function (h) {
      h.addEventListener("click", function () {
        var on = !h.classList.contains("closed");
        setClosed(h, on);
        if (cap) cap.textContent = on ? h.getAttribute("data-name") + ". Slide it open to see the flag." : h.getAttribute("data-name") + " is in the house.";
      });
    });
    function sweep() {
      timers.forEach(clearTimeout); timers = [];
      hatches.forEach(function (h, i) {
        timers.push(setTimeout(function () { setClosed(h, true); }, i * 70));
        timers.push(setTimeout(function () { setClosed(h, false); }, 700 + i * 90));
      });
      if (cap) cap.textContent = "All nine, open for the night.";
    }
    if (lever) lever.addEventListener("click", sweep);
  }

  function boot() {
    initCountdown(); initDoor(); initMenu(); initFacts(); initReserve(); initReveal(); initHatches();
    window.__nbOk = true;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
