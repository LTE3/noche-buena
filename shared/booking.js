/* Noche Buena booking page.
   DEMO MODE (NB.stripePublishableKey empty): nothing is charged; bookings are kept in this browser only
   (localStorage "nb_demo_res") so the admin page can show them.
   LIVE MODE: wired in when the Stripe account and backend exist (see pay()). */
(function () {
  var NB = window.NB || {};
  var $ = function (id) { return document.getElementById(id); };
  var DEMO = !NB.stripePublishableKey || !NB.apiBase;
  var KEY = "nb_demo_res";
  var money = function (n) { return "$" + n.toFixed(2); };
  var current = null;

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }
  function upsert(rec) {
    var list = load().filter(function (r) { return r.id !== rec.id; });
    list.push(rec); save(list);
  }

  function show(id) {
    ["s-choose", "s-details", "s-pay", "s-done"].forEach(function (s) { $(s).hidden = s !== id; });
    window.scrollTo(0, 0);
  }

  // ---- package card
  $("demo").hidden = !DEMO;
  $("pkgName").textContent = NB.packageName || "Holiday Package";
  $("pkgPrice").textContent = money(NB.packagePrice || 0);
  var FOR_SALE = NB.packageForSale !== false;
  if (!FOR_SALE) { $("pkgPrice").parentNode.hidden = true; $("goPackage").hidden = true; $("pkgNote").textContent = "Not on sale yet. Details coming soon."; $("demo").hidden = true;
    // Owner, Dec 10: reservations only for now, so the package card is not shown at all.
    $("pkgName").parentNode.hidden = true; $("s-choose").querySelector("h2").textContent = "Reserve a table"; }
  (NB.packageIncludes || []).forEach(function (t) {
    var li = document.createElement("li"); li.textContent = t; $("pkgList").appendChild(li);
  });
  var resy = NB.resyUrl || (NB.resyVenueId ? "https://resy.com/?venue=" + encodeURIComponent(NB.resyVenueId) : "");
  if (resy) { $("resyBtn").href = resy; $("resyBtn").hidden = false; } else { $("resySoon").hidden = false; }

  // ---- form options
  var people = $("people"), date = $("date"), time = $("time");
  for (var i = 1; i <= (NB.maxPeople || 10); i++) people.add(new Option(i + (i === 1 ? " person" : " people"), i));
  people.value = 2;

  var openDays = (NB.hours || []).map(function (h) { return h.day; });
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function ymd(s) { var p = s.slice(0, 10).split("-"); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  var nyToday = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
  var start = Math.max(ymd(NB.openingDate || nyToday), ymd(nyToday));
  var end = ymd(NB.closingDate || nyToday);
  // a closing time before noon means the last night is the evening before
  if (NB.closingDate && +NB.closingDate.slice(11, 13) < 12) end -= 864e5;
  date.add(new Option("Select a date", ""));
  for (var t = start; t <= end; t += 864e5) {
    var d = new Date(t), name = DAYS[d.getUTCDay()];
    if (openDays.indexOf(name) < 0) continue;
    date.add(new Option(name.slice(0, 3) + ", " + MON[d.getUTCMonth()] + " " + d.getUTCDate(), d.toISOString().slice(0, 10)));
  }
  time.add(new Option("Select a time", ""));
  for (var m = 17 * 60; m <= 22 * 60 + 30; m += 30) {
    var h = Math.floor(m / 60), label = (h > 12 ? h - 12 : h) + ":" + (m % 60 ? "30" : "00") + " PM";
    time.add(new Option(label, label));
  }
  $("hoursLine").textContent = (NB.hours || []).map(function (h) { return h.day.slice(0, 3) + " " + h.time; }).join(", ");

  // ---- navigation
  $("goPackage").addEventListener("click", function () { show("s-details"); });
  document.querySelectorAll("[data-back]").forEach(function (b) {
    b.addEventListener("click", function () { show(b.getAttribute("data-back")); });
  });

  function row(dl, k, v, cls) {
    var w = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
    if (cls) w.className = cls; dt.textContent = k; dd.textContent = v; w.appendChild(dt); w.appendChild(dd); dl.appendChild(w);
  }
  function fill(dl, r, withCode) {
    dl.textContent = "";
    if (withCode) row(dl, "Confirmation", r.id);
    row(dl, "Name", r.name);
    row(dl, "When", date.options[date.selectedIndex].text + " at " + r.time);
    row(dl, "People", String(r.people));
    row(dl, "Total", money(r.total), "total");
  }

  $("form").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, err = $("err"), msg = "";
    var v = { name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim(),
              people: +people.value, date: date.value, time: time.value };
    if (v.name.length < 2) msg = "Please enter your full name.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) msg = "Please enter a valid email.";
    else if (!v.date) msg = "Please choose a date.";
    else if (!v.time) msg = "Please choose a time.";
    err.hidden = !msg; err.textContent = msg;
    if (msg) return;
    // the server recomputes the total in live mode; this number is for display only
    v.total = Math.round(v.people * (NB.packagePrice || 0) * 100) / 100;
    v.id = (current && current.id) || "NB-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    v.status = "started"; v.created = new Date().toISOString();
    current = v;
    if (DEMO) upsert(v);
    fill($("summary"), v, false);
    $("payBtn").textContent = (DEMO ? "Complete demo payment " : "Pay ") + money(v.total);
    $("cardBox").textContent = DEMO
      ? "The card form appears here once payments are connected. In this demo, tap the button to see the rest."
      : "";
    show("s-pay");
  });

  function pay() {
    var btn = $("payBtn"); btn.disabled = true;
    if (DEMO) {
      setTimeout(function () {
        current.status = "paid"; current.paidAt = new Date().toISOString(); upsert(current);
        $("doneName").textContent = NB.packageName || "package";
        fill($("doneSummary"), current, true);
        btn.disabled = false; show("s-done");
      }, 700);
      return;
    }
    // LIVE MODE: not connected yet. Stripe card form + backend go here once the owner picks the Stripe account.
    $("payErr").hidden = false; $("payErr").textContent = "Payments are not available yet."; btn.disabled = false;
  }
  $("payBtn").addEventListener("click", pay);
})();
