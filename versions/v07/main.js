(function () {
  "use strict";
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var assets = document.body.getAttribute("data-assets") || "../../assets";

  /* text from config */
  $$("[data-nb]").forEach(function (el) {
    var v = NB[el.getAttribute("data-nb")];
    if (v) el.textContent = v;
  });

  /* marquee ribbons: build text, fill the width, duplicate for a seamless loop */
  var words = ["Feliz Navidad", "Salsa", "Cocteles", "Parranda", "Noche Buena"];
  $$("[data-marq]").forEach(function (track) {
    var list = words.slice();
    if (track.getAttribute("data-alt")) list = ["Cocteles", "Salsa", "Feliz Navidad", "Baile", "Familia"];
    function add(t) { var s = document.createElement("span"); s.textContent = t; track.appendChild(s); }
    var n = 0;
    do { list.forEach(add); n++; } while (track.scrollWidth < window.innerWidth * 1.15 && n < 8);
    $$("span", track).forEach(function (s) { track.appendChild(s.cloneNode(true)); });
  });

  /* flags */
  var flagUl = $("[data-flags]");
  if (flagUl && NB.flags) {
    var rots = [-4, 3, -2, 4, -3, 2, -4, 3, -2];
    NB.flags.forEach(function (f, i) {
      var li = document.createElement("li");
      li.style.setProperty("--i", i);
      var wrap = document.createElement("span");
      wrap.className = "fl";
      wrap.style.setProperty("--r", rots[i % rots.length] + "deg");
      var img = document.createElement("img");
      img.src = assets + "/flags/" + f.code + "." + f.ext;
      img.alt = f.name; img.width = 120; img.height = 80; img.decoding = "async";
      wrap.appendChild(img); li.appendChild(wrap); flagUl.appendChild(li);
    });
    var cap = $("[data-flag-cap]");
    if (cap) cap.textContent = NB.flags.map(function (f) { return f.name; }).join(" • ");
  }

  /* countdown */
  var open = new Date(NB.openingDate).getTime(), close = new Date(NB.closingDate).getTime();
  var fmtD = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric" });
  var fmtT = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" });
  var dateLine = isNaN(open) ? "" : fmtD.format(open) + " • " + fmtT.format(open);
  var cds = $$("[data-cd]");
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function tick() {
    var now = Date.now();
    cds.forEach(function (cd) {
      var label = $("[data-cd-label]", cd), date = $("[data-cd-date]", cd);
      if (isNaN(open) || now >= open) {
        cd.classList.add("live");
        label.textContent = (!isNaN(close) && now >= close) ? "See you next Navidad" : "Now Open";
        return;
      }
      cd.classList.remove("live");
      label.textContent = "Opening Night";
      date.textContent = dateLine;
      var s = Math.floor((open - now) / 1000);
      var v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.keys(v).forEach(function (k) { var b = $('[data-u="' + k + '"]', cd); if (b) b.textContent = pad(v[k]); });
    });
  }
  var timer;
  function start() { tick(); clearInterval(timer); timer = setInterval(tick, 1000); }
  document.addEventListener("visibilitychange", function () { document.hidden ? clearInterval(timer) : start(); });
  start();

  if (document.body.getAttribute("data-page") !== "home") return;

  /* hours + location */
  var hl = $("[data-hours]");
  if (hl && NB.hours) NB.hours.forEach(function (h) {
    var li = document.createElement("li");
    li.innerHTML = '<span class="d"></span><span class="dots"></span><span class="t"></span>';
    $(".d", li).textContent = h.day; $(".t", li).textContent = h.time; hl.appendChild(li);
  });
  var cl = $("[data-closed]"); if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  var maps = $("[data-maps]");
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    $('[data-map="apple"]').href = "https://maps.apple.com/?q=" + q;
    $('[data-map="google"]').href = "https://www.google.com/maps/search/?api=1&query=" + q;
    maps.hidden = false;
  }
  var ig = $("[data-ig]");
  if (ig && NB.instagram) { ig.href = "https://www.instagram.com/" + NB.instagram; ig.textContent = "@" + NB.instagram; ig.hidden = false; }

  /* reserve + inquire buttons */
  function toLink(btn, href) {
    var a = document.createElement("a");
    a.className = btn.className; a.href = href; a.innerHTML = btn.innerHTML;
    btn.replaceWith(a);
  }
  $$("[data-reserve-link]").forEach(function (a) { if (NB.reserveUrl) a.href = NB.reserveUrl; });
  $$("[data-inquire-link]").forEach(function (a) { if (NB.email) a.href = "mailto:" + NB.email; });
  $$("[data-act]").forEach(function (b) {
    var act = b.getAttribute("data-act");
    if (act === "reserve" && NB.reserveUrl) return toLink(b, NB.reserveUrl);
    if (act === "inquire" && NB.email) return toLink(b, "mailto:" + NB.email);
    b.addEventListener("click", function () {
      var soon = b.parentNode.querySelector(".soon");
      if (soon) soon.classList.add("show");
    });
  });

  /* menu */
  var burger = $(".burger"), menu = $("#menu");
  function setMenu(o) {
    menu.classList.toggle("open", o);
    burger.setAttribute("aria-expanded", o);
    burger.setAttribute("aria-label", o ? "Close menu" : "Open menu");
  }
  burger.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", function (e) {
    if (menu.classList.contains("open") && !menu.contains(e.target) && !burger.contains(e.target)) setMenu(false);
  });
  matchMedia("(min-width:820px)").addEventListener("change", function () { setMenu(false); });

  /* scroll reveals */
  var targets = $$(".rv, .thump-r");
  if (!("IntersectionObserver" in window) || reduce) { targets.forEach(function (t) { t.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  targets.forEach(function (t) { io.observe(t); });
})();
