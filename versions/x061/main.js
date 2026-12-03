/* Noche Buena x061: gold beam sweeps across a red night */
(function () {
  "use strict";
  window.__nb = true;
  var NB = window.NB || {};
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* ---------- stars ---------- */
  $$("[data-stars]").forEach(function (box) {
    var n = 44;
    for (var i = 0; i < n; i++) {
      var s = document.createElement("i");
      s.className = "star";
      var size = (Math.random() * 1.8 + 1).toFixed(1);
      s.style.cssText = "left:" + (Math.random() * 100).toFixed(1) + "%;top:" + (Math.random() * 62).toFixed(1) + "%;--s:" + size + "px;--dl:-" + (Math.random() * 4).toFixed(1) + "s";
      box.appendChild(s);
    }
  });

  /* ---------- countdown ---------- */
  var openAt = new Date(NB.openingDate || "2026-12-10T17:00:00-05:00").getTime();
  var closeAt = new Date(NB.closingDate || "2027-01-10T02:00:00-05:00").getTime();
  var cd = $("[data-cd]");
  var msgs = $$("[data-cd-msg]");
  var dEl = $("[data-d]"), hEl = $("[data-h]"), mEl = $("[data-m]"), sEl = $("[data-s]");
  function openingText() {
    try {
      var d = new Date(openAt);
      var day = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric" }).format(d);
      var tm = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" }).format(d);
      return "Opening night: " + day + ", " + tm;
    } catch (e) { return "Opening night coming soon"; }
  }
  function tickCd() {
    var now = Date.now();
    var text = "";
    if (now < openAt) {
      var diff = Math.floor((openAt - now) / 1000);
      if (cd) cd.hidden = false;
      if (dEl) dEl.textContent = pad(Math.floor(diff / 86400));
      if (hEl) hEl.textContent = pad(Math.floor(diff % 86400 / 3600));
      if (mEl) mEl.textContent = pad(Math.floor(diff % 3600 / 60));
      if (sEl) sEl.textContent = pad(diff % 60);
      text = openingText();
    } else {
      if (cd) cd.hidden = true;
      text = now < closeAt ? "Now Open" : "See you next Navidad";
    }
    msgs.forEach(function (m) { m.textContent = text; });
  }
  tickCd();
  setInterval(function () { if (!document.hidden) tickCd(); }, 1000);

  /* ---------- nav ---------- */
  var burger = $(".burger"), panel = $("#panel");
  function setMenu(open) {
    if (!burger || !panel) return;
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    panel.classList.toggle("open", open);
  }
  if (burger && panel) {
    burger.addEventListener("click", function () { setMenu(burger.getAttribute("aria-expanded") !== "true"); });
    $$("a", panel).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    window.addEventListener("resize", function () { if (innerWidth >= 860) setMenu(false); });
  }

  /* ---------- config-driven content ---------- */
  function setText(sel, v) { if (v) $$(sel).forEach(function (el) { el.textContent = v; }); }
  setText("[data-venue]", NB.venue);
  setText("[data-area]", NB.area);
  setText("[data-address]", NB.address);
  setText("[data-closed]", NB.closedLine);
  var maps = $("[data-maps]");
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $("[data-apple]"), gg = $("[data-google]");
    if (ap) ap.href = "https://maps.apple.com/?q=" + q;
    if (gg) gg.href = "https://www.google.com/maps/search/?api=1&query=" + q;
    maps.hidden = false;
  }
  var ig = $("[data-ig]");
  if (ig && NB.instagram) {
    var iga = $("a", ig);
    if (iga) { iga.href = "https://instagram.com/" + NB.instagram; iga.textContent = "@" + NB.instagram; }
    ig.hidden = false;
  }

  /* hours with lamp bars (axis 5 PM to 2 AM) */
  var hl = $("[data-hours]");
  function clock(h, ap, m) { h = parseInt(h, 10) % 12; if (/pm/i.test(ap)) h += 12; return h + (m ? parseInt(m, 10) / 60 : 0); }
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = "";
    NB.hours.forEach(function (row) {
      var w = 1;
      var m = /(\d{1,2})(?::(\d\d))?\s*(AM|PM)\s*[–\-]\s*(\d{1,2})(?::(\d\d))?\s*(AM|PM)/i.exec(row.time || "");
      if (m) {
        var s = clock(m[1], m[3], m[2]), e = clock(m[4], m[6], m[5]);
        if (e <= s) e += 24;
        w = Math.max(.15, Math.min(1, (e - s) / 9));
      }
      var li = document.createElement("li");
      li.className = "hrow rv";
      var d = document.createElement("span"); d.className = "day"; d.textContent = row.day;
      var t = document.createElement("span"); t.className = "time"; t.textContent = row.time;
      var tr = document.createElement("span"); tr.className = "track";
      var f = document.createElement("i"); f.className = "fill"; f.style.setProperty("--w", w.toFixed(3));
      tr.appendChild(f);
      li.appendChild(d); li.appendChild(t); li.appendChild(tr);
      hl.appendChild(li);
    });
  }

  /* ---------- reserve buttons ---------- */
  function showSoon(btn) {
    var host = btn.closest("article, .pane") || btn.parentNode;
    var note = $("[data-soon]", host);
    if (note) note.hidden = false;
  }
  $$("[data-reserve]").forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute("href", NB.reserveUrl); a.removeAttribute("target"); return; }
    if (a.closest(".lamp-card")) a.addEventListener("click", function (e) { e.preventDefault(); showSoon(a); });
  });
  $$("[data-inquire]").forEach(function (a) {
    if (NB.email) { a.setAttribute("href", "mailto:" + NB.email + "?subject=" + encodeURIComponent("Noche Buena inquiry")); return; }
    a.addEventListener("click", function (e) {
      e.preventDefault(); showSoon(a);
      var r = $("#reserve"); if (r && !a.closest("#reserve")) r.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    });
  });

  /* ---------- reveals ---------- */
  var rvs = $$(".rv");
  function showAll() { rvs.forEach(function (el) { el.classList.add("in"); }); }
  if ("IntersectionObserver" in window && rvs.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: .12, rootMargin: "0px 0px -6% 0px" });
    rvs.forEach(function (el) { io.observe(el); });
    setTimeout(showAll, 6000);
  } else showAll();

  /* ---------- the beam ---------- */
  $$("[data-scene]").forEach(function (scene) {
    var cone = $("[data-cone]", scene), lamp = $("[data-lamp]", scene);
    if (!cone || !lamp) return;
    var base = parseFloat(scene.dataset.base) || 270, amp = parseFloat(scene.dataset.amp) || 55;
    var flags = $$("[data-flag]", scene).map(function (el) { return { el: el, x: 0, y: 0, lit: 0, seen: false }; });
    var foundBox = $("[data-found]", scene), foundN = $("[data-found-n]", scene);
    var found = 0, cur = base, aim = null, aimUntil = 0, vis = true, raf = 0, frame = 0;

    function measure() {
      var sx = window.pageXOffset, sy = window.pageYOffset;
      var lr = lamp.getBoundingClientRect();
      lamp._x = lr.left + sx; lamp._y = lr.top + sy;
      flags.forEach(function (f) {
        var r = f.el.getBoundingClientRect();
        f.x = r.left + sx + r.width / 2; f.y = r.top + sy + r.height / 2;
      });
    }
    function setCone(a) { cone.style.transform = "rotate(" + a.toFixed(2) + "deg)"; }

    if (reduce) {
      scene.classList.add("calm"); setCone(base);
      if (foundBox) { foundBox.textContent = "Nine banderas, one familia."; foundBox.classList.add("done"); }
      return;
    }

    function celebrate() {
      if (!foundBox) return;
      foundBox.classList.add("done");
      foundBox.textContent = "Todas las banderas. La casa is open.";
    }

    function step(now) {
      raf = 0;
      if (!vis || document.hidden) return;
      var t = now / 1000;
      var auto = base + amp * Math.sin(t * .55);
      var target = (aim !== null && now < aimUntil) ? aim : auto;
      if (aim !== null && now >= aimUntil) aim = null;
      cur += (target - cur) * (aim !== null ? .16 : .05);
      setCone(cur);
      if (flags.length) {
        if ((frame++ % 45) === 0) measure();
        for (var i = 0; i < flags.length; i++) {
          var f = flags[i];
          var ang = Math.atan2(f.y - lamp._y, f.x - lamp._x) * 180 / Math.PI;
          if (ang < 0) ang += 360;
          var diff = Math.abs(((cur - ang + 540) % 360) - 180);
          var l = Math.max(0, 1 - diff / 9);
          l = l * l * (3 - 2 * l);
          var next = f.lit + (l - f.lit) * .25;
          if (Math.abs(next - f.lit) > .004) { f.lit = next; f.el.style.setProperty("--lit", next.toFixed(3)); }
          if (!f.seen && f.lit > .65) {
            f.seen = true; f.el.classList.add("seen"); found++;
            if (foundN) foundN.textContent = found;
            if (found === flags.length) celebrate();
          }
        }
      }
      raf = requestAnimationFrame(step);
    }
    function start() { if (!raf && vis && !document.hidden) raf = requestAnimationFrame(step); }

    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

    function aimAt(e) {
      if (e.target.closest && e.target.closest("a,button")) return;
      var lr = lamp.getBoundingClientRect();
      var a = Math.atan2(e.clientY - lr.top, e.clientX - lr.left) * 180 / Math.PI;
      if (a < 0) a += 360;
      var d = ((a - base + 540) % 360) - 180;
      var lim = amp + 28;
      d = Math.max(-lim, Math.min(lim, d));
      aim = base + d; aimUntil = performance.now() + 3200;
    }
    scene.addEventListener("pointerdown", aimAt);
    scene.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") aimAt(e); });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) start(); }, { threshold: 0 }).observe(scene);
    }
    document.addEventListener("visibilitychange", function () { if (!document.hidden) start(); });
    start();
  });
})();
