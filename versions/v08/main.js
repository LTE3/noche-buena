/* Noche Buena v08, Navidad Tropical. Vanilla JS. Reads facts from window.NB. */
(function () {
  "use strict";
  var NB = window.NB || {};
  var doc = document, body = doc.body;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ASSETS = body.getAttribute("data-assets") || "../../assets";
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };

  /* ---------- seeded random so palms are the same every load ---------- */
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function f(n) { return n.toFixed(1); }

  /* ---------- sprite: star, hibiscus, poinsettia ---------- */
  function sprite() {
    var hib = "", poi = "", i;
    var petal = "M0 0C-19 -9 -29 -33 -15 -45C-7 -51 7 -51 15 -45C29 -33 19 -9 0 0Z";
    for (i = 0; i < 5; i++) {
      hib += '<path d="' + petal + '" transform="rotate(' + (i * 72) + ')" fill="url(#hibg)" stroke="#8d0f1c" stroke-width=".6"/>';
    }
    for (i = 0; i < 5; i++) {
      hib += '<path d="M0 -6L0 -34M-4 -8L-8 -28M4 -8L8 -28" transform="rotate(' + (i * 72) + ')" stroke="#7a0a14" stroke-width=".8" stroke-linecap="round" fill="none" opacity=".55"/>';
    }
    hib += '<circle r="7" fill="#3A0104" opacity=".75"/>' +
      '<path d="M0 0C6 -10 12 -22 20 -32" stroke="#F6CE7C" stroke-width="2.2" stroke-linecap="round" fill="none"/>' +
      '<circle cx="20" cy="-32" r="3" fill="#E8AD48"/><circle cx="16.5" cy="-28" r="2.1" fill="#F6CE7C"/><circle cx="23" cy="-28" r="2.1" fill="#C98A32"/><circle cx="19" cy="-24.5" r="1.9" fill="#E8AD48"/>';
    var leaf = "M0 0C-9 -10 -12 -32 0 -49C12 -32 9 -10 0 0Z";
    for (i = 0; i < 6; i++) poi += '<path d="' + leaf + '" transform="rotate(' + (i * 60 + 30) + ')" fill="#14532D" stroke="#0b3a20" stroke-width=".6"/>';
    for (i = 0; i < 8; i++) poi += '<path d="' + leaf + '" transform="rotate(' + (i * 45) + ') scale(.9)" fill="#B3121F" stroke="#7a0a12" stroke-width=".6"/>';
    for (i = 0; i < 8; i++) poi += '<path d="' + leaf + '" transform="rotate(' + (i * 45 + 22.5) + ') scale(.66)" fill="#DE3542" stroke="#9a0f1b" stroke-width=".5"/>';
    for (i = 0; i < 8; i++) poi += '<path d="M0 -6L0 -30" transform="rotate(' + (i * 45) + ')" stroke="#7a0a12" stroke-width=".7" opacity=".5"/>';
    poi += '<circle r="7" fill="#C98A32"/><circle cx="-2.5" cy="-2" r="2.2" fill="#F6CE7C"/><circle cx="2.6" cy="-2.6" r="2" fill="#E8AD48"/><circle cx="0" cy="3" r="2.3" fill="#F6CE7C"/><circle cx="-3" cy="2.5" r="1.4" fill="#E8AD48"/><circle cx="3.2" cy="2.4" r="1.4" fill="#E8AD48"/>';
    var star = "M0 -50L9 -9L50 0L9 9L0 50L-9 9L-50 0L-9 -9Z";
    var s = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
      '<radialGradient id="hibg" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="48"><stop offset="0" stop-color="#5A0209"/><stop offset=".22" stop-color="#A50F1E"/><stop offset=".7" stop-color="#E0323C"/><stop offset="1" stop-color="#FF6B5E"/></radialGradient>' +
      '<linearGradient id="stg" x1="0" y1="-1" x2="0" y2="1"><stop offset="0" stop-color="#FBE3A0"/><stop offset=".55" stop-color="#E8AD48"/><stop offset="1" stop-color="#C98A32"/></linearGradient></defs>' +
      '<symbol id="hib" viewBox="-50 -50 100 100">' + hib + '</symbol>' +
      '<symbol id="poi" viewBox="-50 -50 100 100">' + poi + '</symbol>' +
      '<symbol id="star" viewBox="-50 -50 100 100"><path d="' + star + '" fill="url(#stg)"/><path d="' + star + '" transform="rotate(45) scale(.62)" fill="#F6CE7C"/><circle r="5" fill="#FFF3CF"/></symbol>' +
      '</svg>';
    body.insertAdjacentHTML("afterbegin", s);
  }

  /* ---------- palms: inline SVG, fronds + leaflets + string lights ---------- */
  var COL = ["#F6CE7C", "#FF5A52", "#6FE7A0", "#FFF1D6"];
  function bez(p, t) {
    var u = 1 - t;
    return [u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0],
            u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1]];
  }
  function dbez(p, t) {
    var u = 1 - t;
    return [3 * u * u * (p[1][0] - p[0][0]) + 6 * u * t * (p[2][0] - p[1][0]) + 3 * t * t * (p[3][0] - p[2][0]),
            3 * u * u * (p[1][1] - p[0][1]) + 6 * u * t * (p[2][1] - p[1][1]) + 3 * t * t * (p[3][1] - p[2][1])];
  }
  function bulb(x, y, c, grp, kind, rnd, r) {
    if (kind === "far") return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="2.2" fill="' + c + '" opacity=".55"/>';
    return '<g class="tw ' + grp + '" style="animation-delay:-' + f(rnd() * 5) + 's"><circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + (r * 2.4) + '" fill="' + c + '" opacity=".26"/><circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + r + '" fill="' + c + '"/></g>';
  }
  function frond(L, droop, flip, ang, amp, kind, rnd, ci) {
    var p = [[0, 0], [L * .3, -L * .36], [L * .72, -L * .32], [L, L * droop]];
    var rach = "M0 0C" + f(p[1][0]) + " " + f(p[1][1]) + " " + f(p[2][0]) + " " + f(p[2][1]) + " " + f(p[3][0]) + " " + f(p[3][1]);
    var lf = "", t, side, ll = L * (kind === "far" ? .22 : .2);
    for (t = .1; t < .985; t += .048) {
      var pt = bez(p, t), tg = dbez(p, t), m = Math.sqrt(tg[0] * tg[0] + tg[1] * tg[1]);
      tg = [tg[0] / m, tg[1] / m];
      for (side = -1; side <= 1; side += 2) {
        var n = [-tg[1] * side, tg[0] * side];
        var dx = tg[0] * .5 + n[0] * .8, dy = tg[1] * .5 + n[1] * .8 + .38;
        var dm = Math.sqrt(dx * dx + dy * dy), len = ll * (Math.sin(Math.PI * Math.min(t + .08, 1)) * .75 + .3);
        lf += "M" + f(pt[0]) + " " + f(pt[1]) + "L" + f(pt[0] + dx / dm * len) + " " + f(pt[1] + dy / dm * len);
      }
    }
    var bulbs = "";
    if (kind !== "far") {
      [[.36, "a"], [.6, "b"], [.84, "a"]].forEach(function (b, k) {
        var q = bez(p, b[0]);
        bulbs += bulb(q[0], q[1], COL[(ci + k) % 4], b[1], kind, rnd, 3.1);
      });
    } else {
      var q = bez(p, .62); bulbs += bulb(q[0], q[1], COL[ci % 4], "a", kind, rnd, 2);
    }
    var inner = '<path class="rc" d="' + rach + '"/><path class="lf" d="' + lf + '"/>' + bulbs;
    var swayStyle = kind === "near" ? ' class="sw" style="--r:' + f(amp * flip) + 'deg;animation-delay:-' + f(rnd() * 8) + 's;animation-duration:' + f(6 + rnd() * 4) + 's"' : "";
    return '<g transform="scale(' + flip + ' 1) rotate(' + ang + ')"><g' + swayStyle + '>' + inner + '</g></g>';
  }
  function palm(kind, seed) {
    var rnd = rng(seed), out = "", i, ci = Math.floor(rnd() * 4);
    // trunk
    var tp = [[150, 660], [134, 480], [168, 320], [150, 126]];
    var L = [], R = [], wire = [], bl = "", rings = "", N = 26;
    for (i = 0; i <= N; i++) {
      var t = i / N, pt = bez(tp, t), w = 14 - 7 * t;
      L.push((pt[0] - w) + " " + pt[1]); R.unshift((pt[0] + w) + " " + pt[1]);
      if (i % 2 === 0 && i > 0) rings += "M" + f(pt[0] - w) + " " + f(pt[1]) + "L" + f(pt[0] + w) + " " + f(pt[1] + 5);
      if (kind !== "far" && i > 1 && i < N - 1) {
        var wx = pt[0] + Math.sin(i * 1.25) * (w + 5);
        wire.push(f(wx) + " " + f(pt[1]));
        if (i % 3 === 0) bl += bulb(wx, pt[1], COL[(ci + i) % 4], i % 2 ? "a" : "b", kind, rnd, 3);
      }
    }
    out += '<path class="tk" d="M' + L.join("L") + "L" + R.join("L") + 'Z"/>';
    out += '<path class="rg" d="' + rings + '"/>';
    if (wire.length) out += '<path class="wr" d="M' + wire.join("L") + '"/>' + bl;
    // fronds
    var ang = [-108, -78, -48, -18, 12, 42], len = [100, 122, 138, 138, 126, 108], dr = [.1, .16, .2, .26, .34, .42];
    var fr = "", side, flip;
    for (side = 0; side < 2; side++) {
      flip = side ? -1 : 1;
      for (i = 0; i < 6; i++) {
        fr += frond(len[i] * (.94 + rnd() * .12), dr[i], flip, ang[i] + (rnd() * 8 - 4), 1.8 + rnd() * 1.6, kind, rnd, ci + i + side);
      }
    }
    var nuts = '<circle cx="-5" cy="6" r="6" class="nt"/><circle cx="6" cy="8" r="6" class="nt"/><circle cx="0" cy="14" r="5.5" class="nt"/>';
    out += '<g transform="translate(150 122)"><g' + (kind === "mid" ? ' class="cs" style="animation-delay:-' + f(rnd() * 9) + 's"' : "") + '>' + fr + nuts + '</g></g>';
    return '<svg class="palm ' + kind + '" viewBox="0 0 300 660" aria-hidden="true" focusable="false">' + out + '</svg>';
  }

  /* ---------- scene: three palm layers, parallax on scroll ---------- */
  var layers = [];
  function buildScene() {
    var scene = $(".scene");
    if (!scene) return;
    var isSplash = scene.hasAttribute("data-splash");
    var vw = innerWidth, vh = innerHeight, wide = vw > 760;
    var k = wide ? 1.45 : 1, seed = 11;
    scene.innerHTML = "";
    layers = [];
    function layer(rate) {
      var d = doc.createElement("div"); d.className = "layer"; d.setAttribute("data-rate", rate);
      scene.appendChild(d); layers.push({ el: d, rate: rate }); return d;
    }
    function put(layerEl, kind, w, x, y, mirror) {
      var d = doc.createElement("div");
      d.className = "pw" + (mirror ? " mir" : "");
      d.style.cssText = "width:" + Math.round(w) + "px;left:" + Math.round(x) + "px;top:" + Math.round(y) + "px";
      d.innerHTML = palm(kind, seed += 7);
      layerEl.appendChild(d);
    }
    if (isSplash) {
      var a = layer(0), b = layer(0), c = layer(0);
      var nw = (wide ? 400 : 300), h = nw * 2.2;
      put(c, "far", wide ? 200 : 150, vw * .12, vh - (wide ? 200 : 150) * 2.2 + 20, false);
      put(c, "far", wide ? 200 : 150, vw * .78, vh - (wide ? 200 : 150) * 2.2 - 40, true);
      put(b, "mid", wide ? 300 : 230, -vw * .02 + (wide ? 60 : -40), vh - (wide ? 300 : 230) * 2.2 + 30, true);
      put(b, "mid", wide ? 300 : 230, vw - (wide ? 300 : 230) * .8 - 20, vh - (wide ? 300 : 230) * 2.2 + 10, false);
      put(a, "near", nw, -nw * .42, vh - h + 40, false);
      put(a, "near", nw * .9, vw - nw * .9 * .58, vh - nw * .9 * 2.2 + 70, true);
      return;
    }
    var H = Math.max(doc.documentElement.scrollHeight, vh), maxScroll = Math.max(H - vh, 1);
    var far = layer(.55), mid = layer(.28), near = layer(0);
    var yFar = -.55 * maxScroll - 200, yMid = -.28 * maxScroll - 200, yNear = 0, n = 0;
    var fw = 130 * k, mw = 200 * k, nw2 = 250 * k;
    for (var y = yFar, i = 0; y < H; y += 560 * k, i++)
      put(far, "far", fw, i % 2 ? vw - fw * .62 - 6 : -fw * .38 + 6 + (wide ? 160 : 0), y, i % 2 === 1);
    for (y = yMid, i = 0; y < H; y += 880 * k, i++)
      put(mid, "mid", mw, i % 2 ? vw - mw * .72 : -mw * .28 + (wide ? 60 : 0), y, i % 2 === 0);
    var ny = [70, 190, 1050, 1250, 1900, 2100, 2750, 2950, 3600, 3800, 4450];
    for (i = 0; i < ny.length; i++) {
      var yy = ny[i] * k * (wide ? .8 : 1);
      if (yy > H) break;
      var left = i % 2 === 0;
      put(near, "near", nw2, left ? -nw2 * .45 : vw - nw2 * .55, yy, !left);
    }
    update();
  }
  var ticking = false;
  function update() {
    ticking = false;
    var y = scrollY;
    for (var i = 0; i < layers.length; i++) {
      if (layers[i].rate) layers[i].el.style.transform = "translate3d(0," + (y * layers[i].rate).toFixed(1) + "px,0)";
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  /* ---------- flags ---------- */
  function flags() {
    $$("[data-flags]").forEach(function (box) {
      var list = NB.flags || [];
      box.innerHTML = list.map(function (fl, i) {
        return '<li class="flag" style="--i:' + i + '"><span class="th"></span><img src="' + ASSETS + '/flags/' + fl.code + '.' + fl.ext +
          '" alt="' + fl.name + '" width="60" height="40" loading="eager" decoding="async"></li>';
      }).join("");
    });
    $$("[data-flag-names]").forEach(function (el) {
      el.textContent = (NB.flags || []).map(function (x) { return x.name; }).join(" • ");
    });
  }

  /* ---------- countdown + status ---------- */
  var fmtD = { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric" };
  var fmtT = { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" };
  function openText() {
    var d = new Date(NB.openingDate);
    var t = d.toLocaleTimeString("en-US", fmtT).replace(":00", "");
    return d.toLocaleDateString("en-US", fmtD) + " • " + t + " ET";
  }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function tick() {
    var now = Date.now(), o = new Date(NB.openingDate).getTime(), c = new Date(NB.closingDate).getTime();
    var phase = now < o ? "before" : now < c ? "open" : "after";
    body.setAttribute("data-phase", phase);
    var left = Math.max(0, o - now), s = Math.floor(left / 1000);
    var v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
    $$("[data-cd]").forEach(function (el) { el.textContent = pad(v[el.getAttribute("data-cd")]); });
    $$("[data-open-date]").forEach(function (el) {
      el.textContent = phase === "before" ? "Doors open " + openText() : phase === "open" ? "Now Open" : "See you next Navidad";
    });
    $$("[data-strip]").forEach(function (el) {
      el.textContent = phase === "before" ? v.d + "d " + pad(v.h) + "h " + pad(v.m) + "m to go" : phase === "open" ? "Thursday to Sunday" : "Feliz Navidad";
    });
    $$("[data-strip-title]").forEach(function (el) {
      el.textContent = phase === "before" ? "Opening Night" : phase === "open" ? "Now Open" : "See you next Navidad";
    });
  }

  /* ---------- config-driven content ---------- */
  function fill() {
    $$("[data-nb]").forEach(function (el) {
      var key = el.getAttribute("data-nb");
      if (NB[key]) el.textContent = NB[key];
    });
    var hl = $("[data-hours]");
    if (hl && NB.hours) {
      hl.innerHTML = NB.hours.map(function (h) { return "<li><span class=\"hd\">" + h.day + "</span><span class=\"dots\" aria-hidden=\"true\"></span><span class=\"ht\">" + h.time + "</span></li>"; }).join("");
    }
    var cl = $("[data-closed]"); if (cl && NB.closedLine) cl.textContent = NB.closedLine;
    var maps = $("[data-maps]");
    if (maps) {
      if (NB.mapsQuery) {
        var q = encodeURIComponent(NB.mapsQuery);
        $("[data-apple]").href = "https://maps.apple.com/?q=" + q;
        $("[data-google]").href = "https://www.google.com/maps/search/?api=1&query=" + q;
      } else maps.hidden = true;
    }
    $$("[data-ig]").forEach(function (a) {
      if (NB.instagram) { a.href = "https://instagram.com/" + NB.instagram; a.hidden = false; }
    });
  }

  /* ---------- nav ---------- */
  function nav() {
    var btn = $(".burger"), panel = $("#menu");
    if (!btn || !panel) return;
    function set(open) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      panel.classList.toggle("open", open);
      body.classList.toggle("menu-open", open);
    }
    btn.addEventListener("click", function () { set(btn.getAttribute("aria-expanded") !== "true"); });
    $$("a", panel).forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
    var bar = $(".bar");
    function sc() { bar.classList.toggle("stuck", scrollY > 24); }
    addEventListener("scroll", sc, { passive: true }); sc();
  }

  /* ---------- reveal ---------- */
  function reveal() {
    var els = $$(".rv");
    if (!els.length) return;
    if (reduce || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    doc.documentElement.classList.add("rv-on");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- reserve actions ---------- */
  function go(sel) {
    var t = $(sel); if (!t) return;
    t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
  function actions() {
    $$("[data-reserve]").forEach(function (a) {
      if (NB.reserveUrl) { a.href = NB.reserveUrl; }
      else a.addEventListener("click", function (e) { e.preventDefault(); go("#reserve"); });
    });
    $$("[data-book]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (NB.reserveUrl) { location.href = NB.reserveUrl; return; }
        var note = b.closest(".card").querySelector(".soon");
        note.hidden = false; note.classList.add("on"); b.setAttribute("aria-expanded", "true");
      });
    });
    $$("[data-inquire]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        if (NB.email) { location.href = "mailto:" + NB.email + "?subject=" + encodeURIComponent("Noche Buena party inquiry"); return; }
        var card = $("#card-large"); var note = card && $(".soon", card);
        go("#card-large");
        if (note) { note.hidden = false; note.classList.add("on"); }
      });
    });
  }

  /* ---------- init ---------- */
  sprite();
  flags();
  fill();
  tick(); setInterval(tick, 1000);
  nav();
  reveal();
  actions();
  buildScene();
  if (!reduce) addEventListener("scroll", onScroll, { passive: true });
  var lastW = innerWidth, rt;
  addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () { if (innerWidth !== lastW) { lastW = innerWidth; buildScene(); } }, 200);
  });
  addEventListener("load", function () { buildScene(); });
})();
