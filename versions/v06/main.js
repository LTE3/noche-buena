/* Noche Buena v06 "Flor de Nochebuena"
   Draws the poinsettias and leaves, runs the countdown, reveals, menu and reserve states. */
(function () {
  "use strict";
  var NB = window.NB || {};
  var root = document.documentElement;
  root.classList.add("js");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- tiny seeded random so every bloom is hand-drawn but stable ---------- */
  function rng(seed) { var s = seed || 7; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function f(n) { return Math.round(n * 10) / 10; }

  /* ---------- shared gradients ---------- */
  document.body.insertAdjacentHTML("afterbegin",
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="gA" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3f030c"/><stop offset=".5" stop-color="#8a0b1f"/><stop offset="1" stop-color="#bd1830"/></linearGradient>' +
    '<linearGradient id="gB" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#6e0716"/><stop offset=".5" stop-color="#bb162c"/><stop offset="1" stop-color="#e2404f"/></linearGradient>' +
    '<linearGradient id="gC" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#a30f23"/><stop offset=".55" stop-color="#df2f40"/><stop offset="1" stop-color="#ff7a82"/></linearGradient>' +
    '<linearGradient id="gL" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#08261a"/><stop offset=".6" stop-color="#14573a"/><stop offset="1" stop-color="#2e8556"/></linearGradient>' +
    '<linearGradient id="gM" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#0b3322"/><stop offset=".6" stop-color="#1b6b46"/><stop offset="1" stop-color="#3f9b68"/></linearGradient>' +
    '<radialGradient id="gG" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff0a6"/><stop offset=".55" stop-color="#e8ad48"/><stop offset="1" stop-color="#9a6417"/></radialGradient>' +
    '</defs></svg>');

  /* ---------- poinsettia drawing ---------- */
  function petalPath(L, w, s) {
    var a = 1 + s, b = 1 - s;
    return "M0 0C" + f(-w * .9 * a) + " " + f(-L * .22) + " " + f(-w * 1.1 * a) + " " + f(-L * .66) + " " + f(-w * .18) + " " + f(-L * .96) +
      "Q0 " + f(-L * 1.06) + " " + f(w * .18) + " " + f(-L * .96) +
      "C" + f(w * 1.1 * b) + " " + f(-L * .66) + " " + f(w * .9 * b) + " " + f(-L * .22) + " 0 0Z";
  }
  function veins(L, w, vc) {
    return '<path d="M0 -6L0 ' + f(-L * .9) + '" stroke="' + vc + '" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
      '<path d="M0 ' + f(-L * .3) + 'L' + f(-w * .55) + ' ' + f(-L * .52) + 'M0 ' + f(-L * .3) + 'L' + f(w * .55) + ' ' + f(-L * .52) +
      'M0 ' + f(-L * .52) + 'L' + f(-w * .5) + ' ' + f(-L * .74) + 'M0 ' + f(-L * .52) + 'L' + f(w * .5) + ' ' + f(-L * .74) +
      '" stroke="' + vc + '" stroke-width="1" fill="none" stroke-linecap="round" opacity=".7"/>';
  }
  function ring(n, L, w, off, grad, vc, rand) {
    var out = "";
    for (var i = 0; i < n; i++) {
      var ang = off + (360 / n) * i + (rand() - .5) * 9;
      var len = L * (.93 + rand() * .14);
      out += '<g transform="rotate(' + f(ang) + ')"><path d="' + petalPath(len, w * (.92 + rand() * .16), (rand() - .5) * .22) + '" fill="url(#' + grad + ')"/>' + veins(len, w, vc) + "</g>";
    }
    return out;
  }
  function center(rand) {
    var out = "";
    for (var i = 0; i < 11; i++) {
      var a = rand() * 6.283, r = 4 + rand() * 20, s = 5 + rand() * 4;
      out += '<circle cx="' + f(Math.cos(a) * r) + '" cy="' + f(Math.sin(a) * r) + '" r="' + f(s) + '" fill="url(#gG)" stroke="#6b4310" stroke-width=".8"/>';
    }
    return out;
  }
  function poinsettia(seed, mini) {
    var rand = rng(seed);
    var layers = [
      ["-34deg", 195, ring(6, 190, 46, 18, "gL", "rgba(255,255,255,.16)", rand)],
      ["26deg", 185, ring(8, 175, 52, 0, "gA", "rgba(255,200,205,.22)", rand)],
      ["-20deg", 150, ring(8, 140, 46, 22.5, "gB", "rgba(255,210,215,.28)", rand)],
      ["14deg", 110, ring(6, 100, 36, 12, "gC", "rgba(255,235,235,.4)", rand)],
      ["0deg", 34, center(rand)]
    ];
    var g = "";
    for (var i = 0; i < layers.length; i++) {
      if (mini && i === 0) continue;
      g += '<g class="' + (mini ? "" : "ly") + '" style="--i:' + i + ";--r:" + layers[i][0] + '"><circle r="' + layers[i][1] + '" fill="none"/>' + layers[i][2] + "</g>";
    }
    return '<svg class="poin-svg" viewBox="0 0 400 400" aria-hidden="true" focusable="false"><g transform="translate(200 200)">' + g + "</g></svg>";
  }

  /* ---------- leaf spray ---------- */
  function leafPath(L, w) {
    return "M0 0C" + f(-w) + " " + f(-L * .2) + " " + f(-w * 1.05) + " " + f(-L * .7) + " 0 " + f(-L) +
      "C" + f(w * 1.05) + " " + f(-L * .7) + " " + f(w) + " " + f(-L * .2) + " 0 0Z";
  }
  function leaves(seed, n) {
    var rand = rng(seed), out = "";
    for (var i = 0; i < n; i++) {
      var ang = -78 + (i / (n - 1)) * 80 + (rand() - .5) * 10;
      var L = 190 + rand() * 90, w = 34 + rand() * 18;
      out += '<g transform="translate(40 300) rotate(' + f(ang) + ')"><path d="' + leafPath(L, w) + '" fill="url(#' + (i % 2 ? "gL" : "gM") + ')"/>' +
        '<path d="M0 -4L0 ' + f(-L * .92) + '" stroke="rgba(255,255,255,.22)" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        '<path d="M0 ' + f(-L * .25) + 'L' + f(-w * .7) + ' ' + f(-L * .45) + 'M0 ' + f(-L * .25) + 'L' + f(w * .7) + ' ' + f(-L * .45) +
        'M0 ' + f(-L * .5) + 'L' + f(-w * .6) + ' ' + f(-L * .7) + 'M0 ' + f(-L * .5) + 'L' + f(w * .6) + ' ' + f(-L * .7) +
        '" stroke="rgba(255,255,255,.16)" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>';
    }
    return '<svg viewBox="0 0 320 320" aria-hidden="true" focusable="false">' + out + "</svg>";
  }

  $$("[data-poin]").forEach(function (el, i) { el.innerHTML = poinsettia(parseInt(el.getAttribute("data-poin"), 10) || (i + 3) * 11); el.classList.add("poin"); });
  $$("[data-bloom]").forEach(function (el, i) { el.innerHTML = poinsettia(5 + i * 3, true); });
  $$("[data-leaves]").forEach(function (el, i) {
    el.innerHTML = leaves(parseInt(el.getAttribute("data-leaves"), 10) || 9 + i, 7);
  });

  /* unfold petals when a bloom comes into view */
  var blooms = $$(".poin");
  function openBloom(el) { el.classList.add("open"); }
  if (reduce || !("IntersectionObserver" in window)) blooms.forEach(openBloom);
  else {
    var bio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { openBloom(e.target); bio.unobserve(e.target); } });
    }, { threshold: .2 });
    blooms.forEach(function (b) { bio.observe(b); });
  }

  /* ---------- leaf parallax: a few pixels of drift with scroll ---------- */
  var pars = $$("[data-par]");
  if (pars.length && !reduce) {
    var ticking = false;
    var upd = function () {
      ticking = false;
      var vh = innerHeight;
      pars.forEach(function (el) {
        var host = el.parentElement.getBoundingClientRect();
        var mid = host.top + host.height / 2 - vh / 2;
        var k = parseFloat(el.getAttribute("data-par")) || .03;
        var y = Math.max(-16, Math.min(16, -mid * k));
        el.style.transform = "translate3d(0," + f(y) + "px,0)";
      });
    };
    addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener("resize", upd);
    upd();
  }

  /* ---------- scroll reveals ---------- */
  var rvs = $$(".rv");
  if (reduce || !("IntersectionObserver" in window)) rvs.forEach(function (e) { e.classList.add("in"); });
  else {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: "0px 0px -6% 0px" });
    rvs.forEach(function (e) { rio.observe(e); });
  }

  /* ---------- flags ---------- */
  $$("[data-flags]").forEach(function (ul) {
    var base = ul.getAttribute("data-base") || "";
    (NB.flags || []).forEach(function (fl, i) {
      var li = document.createElement("li");
      li.style.setProperty("--i", i);
      li.innerHTML = '<span class="pin"></span><img src="' + base + fl.code + "." + fl.ext + '" alt="' + fl.name + '" width="60" height="40" loading="eager" decoding="async">';
      ul.appendChild(li);
    });
  });

  /* ---------- opening date + countdown ---------- */
  var open = new Date(NB.openingDate).getTime(), close = new Date(NB.closingDate).getTime();
  function fmtOpen() {
    try {
      var d = new Date(open);
      var day = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(d);
      var t = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" }).format(d);
      return day + " at " + t;
    } catch (e) { return ""; }
  }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  var cds = $$("[data-countdown]");
  function tick() {
    var now = Date.now(), state = now < open ? "before" : now < close ? "open" : "after";
    root.setAttribute("data-phase", state);
    cds.forEach(function (c) {
      c.hidden = state !== "before";
      if (state === "before") {
        var s = Math.max(0, Math.floor((open - now) / 1000));
        var vals = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
        for (var k in vals) { var el = $('[data-u="' + k + '"]', c); if (el) { var v = k === "d" ? String(vals[k]) : pad(vals[k]); if (el.textContent !== v) el.textContent = v; } }
      }
    });
    $$("[data-open-date]").forEach(function (el) {
      el.textContent = state === "before" ? fmtOpen() : state === "open" ? "Now Open" : "See you next Navidad";
    });
    $$("[data-opening-label]").forEach(function (el) {
      el.textContent = state === "before" ? "Opening Night" : state === "open" ? "Feliz Navidad" : "Gracias";
    });
  }
  tick();
  setInterval(function () { if (!document.hidden) tick(); }, 1000);

  /* ---------- reserve links ---------- */
  $$("[data-reserve]").forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute("href", NB.reserveUrl); a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener"); }
  });
  $$("[data-soon]").forEach(function (btn) {
    var kind = btn.getAttribute("data-soon");
    var msg = btn.parentElement.querySelector(".soon");
    if (kind === "book" && NB.reserveUrl) {
      var a = document.createElement("a");
      a.className = btn.className; a.href = NB.reserveUrl; a.target = "_blank"; a.rel = "noopener"; a.innerHTML = btn.innerHTML;
      btn.replaceWith(a); return;
    }
    if (kind === "mail" && NB.email) {
      var m = document.createElement("a");
      m.className = btn.className; m.href = "mailto:" + NB.email + "?subject=Noche%20Buena%20large%20party"; m.innerHTML = btn.innerHTML;
      btn.replaceWith(m); return;
    }
    btn.addEventListener("click", function () {
      if (!msg) return;
      msg.textContent = kind === "mail" ? "Email inquiries open soon. Check back shortly." : "Reservations open soon. Check back shortly.";
      msg.classList.add("show");
    });
  });
  $$("[data-inquire]").forEach(function (a) {
    if (NB.email) a.setAttribute("href", "mailto:" + NB.email + "?subject=Noche%20Buena%20private%20party");
  });

  /* ---------- location + hours from config ---------- */
  var hl = $("[data-hours]");
  if (hl && NB.hours) {
    hl.innerHTML = NB.hours.map(function (h) { return "<li><span>" + h.day + '</span><i aria-hidden="true"></i><b>' + h.time + "</b></li>"; }).join("");
  }
  $$("[data-closed]").forEach(function (e) { e.textContent = NB.closedLine || ""; });
  $$("[data-venue]").forEach(function (e) { e.textContent = NB.venue || ""; });
  $$("[data-address]").forEach(function (e) { e.textContent = NB.address || ""; });
  $$("[data-area]").forEach(function (e) { e.textContent = NB.area || ""; });
  var maps = $("[data-maps]");
  if (maps) {
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      $("[data-apple]", maps).href = "https://maps.apple.com/?q=" + q;
      $("[data-google]", maps).href = "https://www.google.com/maps/search/?api=1&query=" + q;
    } else { maps.hidden = true; var soon = $("[data-maps-soon]"); if (soon) soon.hidden = false; }
  }
  var ig = $("[data-ig]");
  if (ig) { if (NB.instagram) { ig.href = "https://instagram.com/" + NB.instagram; ig.hidden = false; } }

  /* ---------- menu ---------- */
  var nav = $(".nav"), burger = $(".burger"), menu = $("#menu");
  if (nav && burger && menu) {
    var setMenu = function (on) {
      nav.classList.toggle("open", on);
      burger.setAttribute("aria-expanded", on ? "true" : "false");
      burger.setAttribute("aria-label", on ? "Close menu" : "Open menu");
      menu.setAttribute("aria-hidden", on ? "false" : "true");
      $$("a", menu).forEach(function (a) { a.tabIndex = on ? 0 : -1; });
    };
    setMenu(false);
    burger.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    addEventListener("resize", function () { if (innerWidth > 860) setMenu(false); });
    var onScroll = function () { nav.classList.toggle("solid", scrollY > 30); };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }
})();
