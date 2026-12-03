/* Noche Buena v12 "Talavera": tile bands that assemble on entry, countdown, menu, config wiring. */
(function () {
  const NB = window.NB || {};
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.body.dataset.root || "../../";

  /* ---------- tile bands: built from tiles, assembled in a stagger when seen ---------- */
  function buildBand(b) {
    const t = parseFloat(getComputedStyle(b).getPropertyValue("--t")) || 44;
    const rows = parseInt(getComputedStyle(b).getPropertyValue("--rows")) || 1;
    const w = b.clientWidth || b.parentElement.clientWidth || innerWidth;
    const cols = Math.ceil(w / t) + 1;
    b.style.setProperty("--cols", cols);
    b.textContent = "";
    const mid = (cols - 1) / 2;
    const frag = document.createDocumentFragment();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const s = document.createElement("span");
        const k = (c + r * 2) % 3;
        s.className = "tile t" + (k === 2 ? 3 : k + 1);
        // assemble outward from the centre, row by row
        s.style.setProperty("--d", Math.round(Math.abs(c - mid) * 26 + r * 90));
        frag.appendChild(s);
      }
    }
    b.appendChild(frag);
  }
  const bands = $$(".band");
  bands.forEach(buildBand);
  let lastW = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth === lastW) return;
    lastW = innerWidth;
    clearTimeout(buildBand.t);
    buildBand.t = setTimeout(() => bands.forEach(buildBand), 150);
  });

  /* ---------- reveal once ---------- */
  const targets = $$(".reveal, .band, .frame, .glaze, .tiles");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    targets.forEach((t) => io.observe(t));
  } else {
    targets.forEach((t) => t.classList.add("in"));
  }

  /* ---------- flags ---------- */
  const fl = $("#flags");
  if (fl && NB.flags) {
    NB.flags.forEach((f, i) => {
      const d = document.createElement("div");
      d.className = "azulejo pop";
      d.style.setProperty("--i", i);
      const im = document.createElement("img");
      im.src = root + "assets/flags/" + f.code + "." + f.ext;
      im.alt = f.name + " flag";
      im.width = 120; im.height = 80;
      im.decoding = "async";
      d.appendChild(im);
      fl.appendChild(d);
    });
  }

  /* ---------- countdown / status ---------- */
  const fmtDate = (d) => new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit"
  }).format(d).replace(" at ", " at ");
  const open = new Date(NB.openingDate), close = new Date(NB.closingDate);
  const cdEl = $("[data-cd]"), stEl = $("[data-status]"), dtEl = $("[data-opendate]"), lbEl = $("[data-cdlabel]");
  const pad = (n) => String(n).padStart(2, "0");
  let timer = null;
  function tick() {
    const now = new Date();
    if (now < open) {
      const s = Math.max(0, Math.floor((open - now) / 1000));
      const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
      if (cdEl) { cdEl.hidden = false; $$("b", cdEl).forEach((b, i) => (b.textContent = i ? pad(v[i]) : v[i])); }
      if (dtEl) dtEl.textContent = fmtDate(open);
      if (stEl) stEl.hidden = true;
    } else {
      if (cdEl) cdEl.hidden = true;
      if (dtEl) dtEl.hidden = true;
      if (lbEl) lbEl.hidden = true;
      if (stEl) { stEl.hidden = false; stEl.textContent = now < close ? "Now Open" : "See you next Navidad"; }
      if (now >= close) stop();
    }
  }
  function start() { tick(); if (!timer) timer = setInterval(tick, 1000); }
  function stop() { clearInterval(timer); timer = null; }
  if (cdEl || stEl) {
    start();
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  }
  const rb = $("[data-ribbon]");
  if (rb) {
    const now = new Date();
    rb.innerHTML = now < open ? "Opening night <b></b>" : now < close ? "<b>Now Open</b> &middot; Thursday to Sunday" : "<b>See you next Navidad</b>";
    const b = $("b", rb); if (b && now < open) b.textContent = fmtDate(open);
  }

  /* ---------- menu ---------- */
  const burger = $(".burger"), menu = $("#menu");
  if (burger && menu) {
    const set = (o) => {
      menu.classList.toggle("open", o);
      burger.setAttribute("aria-expanded", o);
      burger.setAttribute("aria-label", o ? "Close menu" : "Open menu");
    };
    burger.addEventListener("click", () => set(!menu.classList.contains("open")));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => set(false)));
    addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
    addEventListener("resize", () => { if (innerWidth >= 860) set(false); });
  }

  /* ---------- hours, location, footer from config ---------- */
  const hl = $("#hours-list");
  if (hl && NB.hours) {
    hl.innerHTML = "";
    NB.hours.forEach((h) => {
      const r = document.createElement("div");
      r.className = "hrow";
      r.innerHTML = '<span class="d"></span><span class="dots"></span><span class="tm"></span>';
      $(".d", r).textContent = h.day; $(".tm", r).textContent = h.time;
      hl.appendChild(r);
    });
    const c = $("#closed"); if (c) c.textContent = NB.closedLine || "";
  }
  const venue = $("#venue"); if (venue) venue.textContent = NB.venue ? "Hosted at " + NB.venue + "." : "";
  const addr = $("#address"); if (addr) addr.textContent = NB.address || "Address coming soon";
  const area = $$("[data-area]"); area.forEach((a) => (a.textContent = NB.area || "New York City"));
  const mb = $("#mapbtns");
  if (mb) {
    if (NB.mapsQuery) {
      const q = encodeURIComponent(NB.mapsQuery);
      mb.innerHTML = '<a class="btn btn-ac" style="--ac:var(--red)" href="https://maps.apple.com/?q=' + q + '" target="_blank" rel="noopener">Apple Maps</a>' +
        '<a class="btn btn-ac" style="--ac:var(--green)" href="https://www.google.com/maps/search/?api=1&query=' + q + '" target="_blank" rel="noopener">Google Maps</a>';
    } else mb.hidden = true;
  }
  const ig = $("#ig");
  if (ig) { if (NB.instagram) { ig.href = "https://instagram.com/" + NB.instagram; ig.textContent = "@" + NB.instagram; } else ig.hidden = true; }

  /* ---------- reserve wiring ---------- */
  $$("[data-reserve]").forEach((a) => {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = "_blank"; a.rel = "noopener"; }
  });
  $$("[data-act]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const act = btn.dataset.act;
      if (act === "book" && NB.reserveUrl) return window.open(NB.reserveUrl, "_blank", "noopener");
      if (act === "inquire" && NB.email) { location.href = "mailto:" + NB.email; return; }
      const st = btn.parentElement.querySelector(".state");
      if (st) { st.hidden = false; }
      if (act === "inquire") $("#reserve").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    });
  });
})();
