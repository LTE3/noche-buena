/* Noche Buena x010: jingles shake as you scroll. */
(function () {
  "use strict";
  window.__nb = 1;
  var NB = window.NB || {};
  var doc = document;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- countdown (splash) ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function fmtDate(d) {
    try {
      return new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }).format(d);
    } catch (e) { return ""; }
  }
  var wrap = $("[data-cd-wrap]");
  if (wrap) {
    var open = new Date(NB.openingDate || "2026-12-10T17:00:00-05:00");
    var close = new Date(NB.closingDate || "2027-01-10T02:00:00-05:00");
    var lab = $("[data-cd-label]"), st = $("[data-cd-state]"), when = $("[data-when]");
    var els = {};
    ["d", "h", "m", "s"].forEach(function (k) { els[k] = $('[data-cd="' + k + '"]'); });
    var tick = function () {
      var now = new Date();
      if (now < open) {
        var t = Math.floor((open - now) / 1000);
        var vals = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
        for (var k in vals) { if (els[k]) els[k].textContent = pad(vals[k]); }
        if (when) when.textContent = fmtDate(open) + " ET";
      } else {
        wrap.hidden = true;
        if (st) {
          st.hidden = false;
          st.textContent = now < close ? "Now Open" : "See you next Navidad";
        }
        if (lab) lab.textContent = now < close ? "La casa is" : "Gracias";
        if (when) when.textContent = "";
      }
    };
    tick();
    setInterval(function () { if (!doc.hidden) tick(); }, 1000);
  }

  /* ---------- header menu ---------- */
  var burger = $("[data-burger]"), panel = $("#panel");
  function setMenu(openIt) {
    if (!burger || !panel) return;
    panel.hidden = !openIt;
    burger.setAttribute("aria-expanded", openIt ? "true" : "false");
    burger.setAttribute("aria-label", openIt ? "Close menu" : "Open menu");
  }
  if (burger && panel) {
    burger.addEventListener("click", function () { setMenu(panel.hidden); });
    $$("a", panel).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  /* ---------- facts from config ---------- */
  var hoursEl = $("[data-hours]");
  if (hoursEl && NB.hours && NB.hours.length) {
    hoursEl.innerHTML = "";
    NB.hours.forEach(function (h, i) {
      var li = doc.createElement("li");
      li.className = "rv";
      li.style.setProperty("--d", i);
      var pips = "";
      for (var k = 0; k < 4; k++) pips += '<i style="--k:' + k + '"></i>';
      li.innerHTML = '<span class="day"></span><span class="time"></span><span class="beats4" aria-hidden="true">' + pips + "</span>";
      $(".day", li).textContent = h.day;
      $(".time", li).textContent = h.time;
      hoursEl.appendChild(li);
    });
  }
  var closed = $("[data-closed]");
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  var v = $("[data-venue]"); if (v && NB.venue) v.textContent = NB.venue;
  var ar = $("[data-area]"); if (ar && NB.area) ar.textContent = NB.area;
  var ad = $("[data-address]"); if (ad && NB.address) ad.textContent = NB.address;
  var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : "";
  $$("[data-map]").forEach(function (a) {
    if (!q) return;
    a.href = a.getAttribute("data-map") === "apple" ? "https://maps.apple.com/?q=" + q : "https://www.google.com/maps/search/?api=1&query=" + q;
    a.hidden = false;
  });
  var ig = $("[data-ig]");
  if (ig && NB.instagram) { ig.href = "https://instagram.com/" + NB.instagram; ig.hidden = false; }

  /* ---------- reserve + inquire buttons ---------- */
  $$("[data-reserve]").forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute("href", NB.reserveUrl);
    } else if (a.hasAttribute("data-card")) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var s = a.parentNode.querySelector(".soon");
        if (s) s.hidden = false;
      });
    }
  });
  $$("[data-inquire]").forEach(function (a) {
    if (NB.email) a.setAttribute("href", "mailto:" + NB.email);
  });

  /* ---------- reveals ---------- */
  var rv = $$(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    rv.forEach(function (n) { io.observe(n); });
  } else {
    rv.forEach(function (n) { n.classList.add("in"); });
  }

  /* ---------- jingle strings between sections ---------- */
  $$(".jstr").forEach(function (s) {
    var n = 20;
    for (var i = 0; i < n; i++) {
      var d = doc.createElement("i");
      d.setAttribute("data-shk", String(((i % 2) ? 1 : -1) * (0.7 + (i % 4) * 0.25)));
      s.appendChild(d);
    }
  });

  /* ---------- the shake: a damped spring kicked by scroll and by taps ---------- */
  var targets = $$("[data-shk]").map(function (e) { return { e: e, m: parseFloat(e.getAttribute("data-shk")) || 1 }; });
  var a = 0, vel = 0, raf = 0;
  function step() {
    vel += -a * 0.08;
    vel *= 0.93;
    a += vel;
    if (a > 30) a = 30; else if (a < -30) a = -30;
    var settled = Math.abs(a) < 0.05 && Math.abs(vel) < 0.05;
    if (settled) { a = 0; vel = 0; }
    for (var i = 0; i < targets.length; i++) {
      targets[i].e.style.transform = settled ? "" : "rotate(" + (a * targets[i].m).toFixed(2) + "deg)";
    }
    raf = settled ? 0 : requestAnimationFrame(step);
  }
  function kick(k) {
    if (reduce) return;
    vel += k;
    if (!raf) raf = requestAnimationFrame(step);
  }
  if (!reduce && targets.length) {
    var lastY = window.pageYOffset;
    window.addEventListener("scroll", function () {
      var y = window.pageYOffset, dy = y - lastY;
      lastY = y;
      if (Math.abs(dy) > 1) kick(Math.max(-4, Math.min(4, dy * 0.12)));
    }, { passive: true });
    $$("[data-tap]").forEach(function (t) {
      t.addEventListener("click", function () { kick((Math.random() < 0.5 ? -1 : 1) * 9); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); kick(9); }
      });
    });
    // a gentle hint on the entrance page so the tambourine invites a tap
    if ($(".splash")) {
      setTimeout(function () { kick(7); }, 1600);
      setInterval(function () { if (!doc.hidden) kick(5); }, 5200);
    }
  }
})();
