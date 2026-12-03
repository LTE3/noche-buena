/* Noche Buena x063: veranda. Rocking chairs and a hammock with real spring physics. */
(function () {
  "use strict";
  window.__nb = true;
  var NB = window.NB || {};
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* ---------- countdown ---------- */
  var openAt = new Date(NB.openingDate || "2026-12-10T17:00:00-05:00").getTime();
  var closeAt = new Date(NB.closingDate || "2027-01-10T02:00:00-05:00").getTime();
  var cd = $("[data-cd]");
  var cdLabel = $(".cd-label");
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
      if (cdLabel) cdLabel.hidden = false;
      if (dEl) dEl.textContent = pad(Math.floor(diff / 86400));
      if (hEl) hEl.textContent = pad(Math.floor(diff % 86400 / 3600));
      if (mEl) mEl.textContent = pad(Math.floor(diff % 3600 / 60));
      if (sEl) sEl.textContent = pad(diff % 60);
      text = openingText();
    } else {
      if (cd) cd.hidden = true;
      if (cdLabel) cdLabel.hidden = true;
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

  var hl = $("[data-hours]");
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = "";
    NB.hours.forEach(function (row, i) {
      var li = document.createElement("li");
      li.className = "pane";
      li.style.setProperty("--n", i);
      var d = document.createElement("span"); d.className = "day"; d.textContent = row.day;
      var t = document.createElement("span"); t.className = "time"; t.textContent = row.time;
      li.appendChild(d); li.appendChild(t);
      hl.appendChild(li);
    });
  }

  /* ---------- reserve buttons ---------- */
  function showSoon(btn) {
    var host = btn.closest("article") || btn.parentNode;
    var note = $("[data-soon]", host);
    if (note) note.hidden = false;
  }
  $$("[data-reserve]").forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute("href", NB.reserveUrl); a.removeAttribute("target"); return; }
    if (a.closest("article")) a.addEventListener("click", function (e) { e.preventDefault(); showSoon(a); });
  });
  $$("[data-inquire]").forEach(function (a) {
    if (NB.email) { a.setAttribute("href", "mailto:" + NB.email + "?subject=" + encodeURIComponent("Noche Buena inquiry")); return; }
    a.addEventListener("click", function (e) {
      e.preventDefault(); showSoon(a);
      var r = $("#reserve");
      if (r && !a.closest("#reserve")) r.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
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

  /* ---------- rockers: chairs and hammock ---------- */
  var rockEls = $$("[data-rock]");
  if (rockEls.length && !reduce) {
    var hint = $("[data-hint]");
    var swayEls = $$("[data-sway]");
    var rockers = rockEls.map(function (el, i) {
      var chair = el.getAttribute("data-rock") === "chair";
      var r = {
        el: el, chair: chair, vis: true, drag: false, moved: false,
        k: parseFloat(el.getAttribute("data-k")) || (chair ? .0042 : .0035),
        max: chair ? 17 : 12, idle: chair ? 3.2 : 2.4,
        angle: (i % 2 ? -1 : 1) * 1.5, vel: 0, w: 0, sx: 0, sa: 0, lx: 0, lt: 0, pv: 0
      };
      return r;
    });
    var lead = null;
    rockers.forEach(function (r) { if (!lead && r.el.hasAttribute("data-lead")) lead = r; });
    if (!lead) rockers.forEach(function (r) { if (!lead && r.chair) lead = r; });

    var measure = function () {
      rockers.forEach(function (r) { r.w = parseFloat(getComputedStyle(r.el).width) || r.el.getBoundingClientRect().width || 100; });
    };
    measure();
    window.addEventListener("resize", measure);

    var apply = function (r) {
      if (r.chair) {
        var px = r.w / 120 * 90 * r.angle * Math.PI / 180;
        r.el.style.transform = "translateX(" + px.toFixed(2) + "px) rotate(" + r.angle.toFixed(2) + "deg)";
      } else {
        r.el.style.transform = "rotate(" + r.angle.toFixed(2) + "deg)";
      }
    };
    var told = false;
    var kick = function (r) {
      r.vel += (r.vel >= 0 ? 1 : -1) * (r.chair ? .5 : .36);
      if (hint && !told) { told = true; hint.textContent = "Nice. The whole veranda is swaying."; }
      run();
    };

    rockers.forEach(function (r) {
      var el = r.el;
      el.addEventListener("pointerdown", function (e) {
        if (!r.chair) return;
        r.drag = true; r.moved = false; r.sx = e.clientX; r.sa = r.angle; r.lx = e.clientX; r.lt = performance.now(); r.pv = 0;
        try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      });
      el.addEventListener("pointermove", function (e) {
        if (!r.drag) return;
        var dx = e.clientX - r.sx;
        if (Math.abs(dx) > 4) r.moved = true;
        if (!r.moved) return;
        var prev = r.angle;
        r.angle = Math.max(-r.max, Math.min(r.max, r.sa + dx / 6));
        r.vel = 0;
        var now = performance.now();
        var fr = Math.max(1, (now - r.lt) / 16.67);
        r.pv = r.pv * .5 + ((r.angle - prev) / fr) * .5;
        r.lt = now;
        apply(r);
      });
      var end = function () {
        if (!r.drag) return;
        r.drag = false;
        if (r.moved) { r.vel = Math.max(-.6, Math.min(.6, r.pv)); if (hint && !told) { told = true; hint.textContent = "Nice. The whole veranda is swaying."; } }
        else kick(r);
        run();
      };
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", function () { r.drag = false; });
      el.addEventListener("click", function () { if (!r.chair) kick(r); });
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); kick(r); }
      });
    });

    var raf = 0, last = 0;
    var step = function (ts) {
      raf = 0;
      if (document.hidden) return;
      var any = false;
      var dt = last ? Math.min(2.5, (ts - last) / 16.67) : 1;
      last = ts;
      rockers.forEach(function (r) {
        if (!r.vis) return;
        any = true;
        if (r.drag && r.moved) return;
        r.vel += -r.k * r.angle * dt;
        r.vel *= Math.pow(1 - .009, dt);
        var amp = Math.sqrt(r.angle * r.angle + r.vel * r.vel / r.k);
        if (amp < r.idle) r.vel += (r.vel >= 0 ? 1 : -1) * (r.idle - amp) * .004 * dt;
        r.angle += r.vel * dt;
        if (r.angle > r.max * 1.2) { r.angle = r.max * 1.2; r.vel = 0; }
        if (r.angle < -r.max * 1.2) { r.angle = -r.max * 1.2; r.vel = 0; }
        apply(r);
      });
      if (lead && swayEls.length) {
        var s = (lead.angle * .9).toFixed(2);
        swayEls.forEach(function (b) { b.style.setProperty("--sway", s); });
      }
      if (any) raf = requestAnimationFrame(step);
    };
    var run = function () { if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(step); } };

    if ("IntersectionObserver" in window) {
      var vio = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          rockers.forEach(function (r) { if (r.el === en.target) r.vis = en.isIntersecting; });
        });
        run();
      }, { threshold: 0 });
      rockers.forEach(function (r) { vio.observe(r.el); });
    }
    document.addEventListener("visibilitychange", function () { if (!document.hidden) run(); });
    rockers.forEach(apply);
    run();
  }
})();
