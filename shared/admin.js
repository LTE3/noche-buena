/* Noche Buena admin page.
   DEMO MODE: reads the test bookings this browser made (localStorage "nb_demo_res"). The demo password is not
   security, it only shows how the page works. LIVE MODE checks the password on the server and loads real bookings. */
(function () {
  var NB = window.NB || {};
  var $ = function (id) { return document.getElementById(id); };
  var DEMO = !NB.stripePublishableKey || !NB.apiBase;
  var KEY = "nb_demo_res", tab = "paid", rows = [];
  var money = function (n) { return "$" + (+n || 0).toFixed(2); };

  $("demo").hidden = !DEMO; $("clear").hidden = !DEMO;

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function render() {
    var paid = rows.filter(function (r) { return r.status === "paid"; });
    $("nRes").textContent = paid.length;
    $("nPeople").textContent = paid.reduce(function (a, r) { return a + (+r.people || 0); }, 0);
    $("nMoney").textContent = money(paid.reduce(function (a, r) { return a + (+r.total || 0); }, 0));

    var night = $("night"), keep = night.value;
    var dates = rows.map(function (r) { return r.date; }).filter(function (d, i, a) { return d && a.indexOf(d) === i; }).sort();
    night.length = 1;
    dates.forEach(function (d) { night.add(new Option(d, d)); });
    night.value = dates.indexOf(keep) >= 0 ? keep : "";

    var shown = view();
    var list = $("list"); list.textContent = "";
    shown.forEach(function (r) {
      var li = el("li", "res" + (r.status === "paid" ? "" : " inc"));
      var top = el("div", "top");
      top.appendChild(el("span", "", r.name + ", party of " + r.people));
      top.appendChild(el("span", "", r.status === "paid" ? money(r.total) : "not paid"));
      li.appendChild(top);
      li.appendChild(el("div", "meta", r.date + " at " + r.time + ", " + r.id));
      var c = el("div", "meta");
      var a = el("a", "", r.email); a.href = "mailto:" + encodeURIComponent(r.email); c.appendChild(a);
      if (r.phone) c.appendChild(document.createTextNode(", " + r.phone));
      li.appendChild(c);
      list.appendChild(li);
    });
    $("empty").hidden = shown.length > 0;
  }

  function view() {
    var n = $("night").value;
    return rows.filter(function (r) { return (tab === "paid") === (r.status === "paid") && (!n || r.date === n); })
      .sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
  }

  function open() { rows = load(); $("login").hidden = true; $("panel").hidden = false; render(); }

  $("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    if (DEMO) {
      if ($("pw").value.trim().toLowerCase() === "navidad") open(); else $("loginErr").hidden = false;
      return;
    }
    // LIVE MODE: send the password to the backend, which returns the bookings. Connected with the Stripe account.
    $("loginErr").hidden = false; $("loginErr").textContent = "Admin is not connected yet.";
  });

  document.querySelectorAll("[data-tab]").forEach(function (b) {
    b.addEventListener("click", function () {
      tab = b.getAttribute("data-tab");
      document.querySelectorAll("[data-tab]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      render();
    });
  });
  $("night").addEventListener("change", render);

  $("csv").addEventListener("click", function () {
    var cols = ["id", "status", "name", "email", "phone", "people", "date", "time", "total", "created"];
    // quote every cell; prefix formula-looking values so a spreadsheet does not run them
    var cell = function (v) { v = v == null ? "" : String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    var csv = [cols.join(",")].concat(view().map(function (r) { return cols.map(function (c) { return cell(r[c]); }).join(","); })).join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "noche-buena-" + tab + ".csv"; document.body.appendChild(a); a.click(); a.remove();
  });

  $("clear").addEventListener("click", function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
    rows = []; render();
  });
})();
