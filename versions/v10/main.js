/* Noche Buena v10: Neon Salsa. Shared by splash and home. */
(function () {
  "use strict";
  var NB = window.NB || {};
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---- neon wordmark: wrap letters so each tube can flicker on ---- */
  function neonify(el) {
    var text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.textContent = "";
    var n = 0, words = text.split(/\s+/);
    words.forEach(function (word, wi) {
      var w = document.createElement("span");
      w.className = "w"; w.setAttribute("aria-hidden", "true");
      word.split("").forEach(function (ch) {
        var s = document.createElement("span");
        s.className = "l"; s.textContent = ch;
        var seed = ((n * 7919) % 13) / 13;
        s.style.setProperty("--d", (0.35 + n * 0.11 + seed * 0.35).toFixed(2) + "s");
        s.style.setProperty("--t", (1.1 + seed * 0.9).toFixed(2) + "s");
        w.appendChild(s); n++;
      });
      el.appendChild(w);
      if (wi < words.length - 1) {
        var sp = document.createElement("span"); sp.className = "sp"; sp.setAttribute("aria-hidden", "true");
        el.appendChild(sp);
      }
    });
    if (!reduce) setTimeout(function () { el.classList.add("live"); }, 3200);
  }
  $$("[data-neon]").forEach(neonify);

  /* ---- date helpers ---- */
  function fmtOpen() {
    try {
      var d = new Date(NB.openingDate);
      var date = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric" }).format(d);
      var time = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" }).format(d).replace(":00", "");
      return date + " at " + time;
    } catch (e) { return ""; }
  }
  function phase() {
    var now = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    if (now < o) return "before";
    if (now < c) return "open";
    return "after";
  }

  /* ---- splash countdown ---- */
  var cd = $("[data-countdown]");
  if (cd) {
    var els = { d: $("[data-d]", cd), h: $("[data-h]", cd), m: $("[data-m]", cd), s: $("[data-s]", cd) };
    var digits = $(".digits", cd), label = $(".count-label", cd), dateEl = $(".count-date", cd), stateEl = $(".state-line", cd);
    var pad = function (n) { return String(n).padStart(2, "0"); };
    var tick = function () {
      var p = phase();
      if (p === "before") {
        var ms = Date.parse(NB.openingDate) - Date.now(), t = Math.floor(ms / 1000);
        els.d.textContent = pad(Math.floor(t / 86400));
        els.h.textContent = pad(Math.floor(t % 86400 / 3600));
        els.m.textContent = pad(Math.floor(t % 3600 / 60));
        els.s.textContent = pad(t % 60);
        dateEl.textContent = fmtOpen();
      } else {
        digits.hidden = true; dateEl.hidden = true;
        label.hidden = true; stateEl.hidden = false;
        stateEl.textContent = p === "open" ? "Now Open" : "See you next Navidad";
        stop();
      }
    };
    var timer = null;
    var start = function () { if (!timer) timer = setInterval(tick, 1000); };
    var stop = function () { clearInterval(timer); timer = null; };
    tick(); start();
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else if (phase() === "before") { tick(); start(); } });
  }

  /* ---- home: status pill ---- */
  var st = $("[data-status]");
  if (st) {
    var p = phase();
    st.textContent = p === "before" ? "Opening Night: " + fmtOpen() : p === "open" ? "Now Open" : "See you next Navidad";
  }

  /* ---- flags ---- */
  var fl = $("[data-flags]");
  if (fl && NB.flags) {
    NB.flags.forEach(function (f, i) {
      var li = document.createElement("li");
      li.style.setProperty("--i", i);
      var img = new Image();
      img.src = "../../../assets/flags/" + f.code + "." + f.ext;
      img.alt = f.name; img.width = 90; img.height = 60; img.decoding = "async";
      li.appendChild(img); fl.appendChild(li);
    });
  }

  /* ---- hours / location / footer from config ---- */
  var hl = $("[data-hours]");
  if (hl && NB.hours) {
    NB.hours.forEach(function (h) {
      var li = document.createElement("li");
      li.innerHTML = '<span class="d"></span><span class="tm"></span>';
      li.firstChild.textContent = h.day; li.lastChild.textContent = h.time;
      hl.appendChild(li);
    });
  }
  var cl = $("[data-closed]"); if (cl) cl.textContent = NB.closedLine || "";
  var vn = $("[data-venue]"); if (vn) vn.textContent = NB.venue || NB.area || "";
  var ad = $("[data-address]"); if (ad) ad.textContent = (NB.address || "Address coming soon") + (NB.area ? ", " + NB.area : "");
  var mq = NB.mapsQuery;
  var mb = $("[data-maps]");
  if (mb) {
    if (mq) {
      $("[data-apple]").href = "https://maps.apple.com/?q=" + encodeURIComponent(mq);
      $("[data-google]").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(mq);
    } else mb.hidden = true;
  }
  var ig = $("[data-ig]");
  if (ig) { if (NB.instagram) { ig.href = "https://instagram.com/" + NB.instagram; } else ig.hidden = true; }

  /* ---- reserve buttons ---- */
  $$("[data-reserve]").forEach(function (a) {
    a.href = NB.reserveUrl || "#reserve";
    if (NB.reserveUrl) { a.target = "_blank"; a.rel = "noopener"; }
  });
  $$("[data-inquire]").forEach(function (a) {
    a.href = NB.email ? "mailto:" + NB.email : "#reserve";
  });
  $$("[data-soon]").forEach(function (b) {
    var url = b.getAttribute("data-soon") === "inquire" ? (NB.email ? "mailto:" + NB.email : "") : NB.reserveUrl;
    if (url) {
      var a = document.createElement("a");
      a.className = b.className; a.textContent = b.textContent; a.href = url;
      if (!/^mailto:/.test(url)) { a.target = "_blank"; a.rel = "noopener"; }
      b.replaceWith(a);
    } else {
      b.addEventListener("click", function () {
        var out = b.parentNode.querySelector(".soon");
        out.textContent = b.getAttribute("data-soon") === "inquire" ? "Inquiries open soon" : "Reservations open soon";
      });
    }
  });

  /* ---- nav ---- */
  var burger = $(".burger"), panel = $(".panel");
  if (burger && panel) {
    var set = function (open) { panel.classList.toggle("open", open); burger.setAttribute("aria-expanded", open); burger.setAttribute("aria-label", open ? "Close menu" : "Open menu"); };
    burger.addEventListener("click", function () { set(!panel.classList.contains("open")); });
    $$("a", panel).forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
    matchMedia("(min-width:860px)").addEventListener("change", function () { set(false); });
  }

  /* ---- scroll reveals (once) ---- */
  var targets = $$(".rv, h2.sign-h");
  if (targets.length) {
    if (reduce || !("IntersectionObserver" in window)) {
      targets.forEach(function (t) { t.classList.add("in", "on"); });
    } else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add("in", "on"); io.unobserve(e.target);
        });
      }, { threshold: 0, rootMargin: "0px 0px -4% 0px" });
      targets.forEach(function (t) { io.observe(t); });
      var pending = false;
      var sweep = function () {
        pending = false;
        var vh = innerHeight;
        targets.forEach(function (t) {
          if (t.classList.contains("in")) return;
          if (t.getBoundingClientRect().top < vh * 0.96) { t.classList.add("in", "on"); io.unobserve(t); }
        });
      };
      addEventListener("scroll", function () { if (!pending) { pending = true; requestAnimationFrame(sweep); } }, { passive: true });
    }
  }
})();
