/* Aplikácia: smerovanie (hash), postranná navigácia, indikátor postupu, interakcie stránky. */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var S = MZ.store, U = MZ.util;
  var main = document.getElementById("main");
  var side = document.getElementById("side-nav");

  function prog() { return S.get("progress", {}); }
  function setProg(id, patch) {
    var p = prog();
    p[id] = Object.assign({}, p[id], patch);
    S.set("progress", p);
  }
  function isDone(id) { return !!(prog()[id] || {}).done; }

  MZ.emit = function (ev) {
    if (ev === "progress" || ev === "mq") { updateChrome(); updateFinish(); }
  };

  /* ---------- postranný panel ---------- */
  function buildSide() {
    var items = [
      ["#/", "home", "Domov", ""],
      ["#/uvod", "info", "Ako manuál používať", ""],
    ];
    var h = '<h2>Začiatok</h2><nav aria-label="Začiatok">' + items.map(function (i) {
      return '<a href="' + i[0] + '" data-r="' + i[0] + '"><span class="n">' + MZ.ic(i[1]) + '</span><span>' + i[2] + '</span><span></span></a>';
    }).join("") + "</nav><h2>Moduly</h2><nav aria-label=\"Moduly\">" +
      MZ.modules.map(function (m) {
        return '<a href="#/modul/' + m.id + '" data-r="#/modul/' + m.id + '" data-m="' + m.id + '"><span class="n">' + m.id + "</span><span>" + U.inl(m.short) + '</span><span class="st" aria-hidden="true"></span></a>';
      }).join("") + "</nav><h2>Pomôcky</h2><nav aria-label=\"Pomôcky\">" +
      [["#/pomocky", "search", "Nástroje"], ["#/slovnik", "book", "Slovník pojmov"], ["#/zdroje", "doc", "Použité zdroje"]].map(function (i) {
        return '<a href="' + i[0] + '" data-r="' + i[0] + '"><span class="n">' + MZ.ic(i[1]) + "</span><span>" + i[2] + "</span><span></span></a>";
      }).join("") + '</nav><div class="legend"><a class="btn sm" href="tlac.html" target="_blank" rel="noopener">' + MZ.ic("print") + 'Tlač celého manuálu</a><p style="margin-top:12px">Údaje sa ukladajú len v tomto prehliadači.</p></div>';
    side.innerHTML = h;
  }
  function updateChrome() {
    var done = 0;
    MZ.modules.forEach(function (m) {
      var p = prog()[m.id] || {};
      if (p.done) done++;
      var a = side.querySelector('[data-m="' + m.id + '"]');
      if (!a) return;
      var st = a.querySelector(".st");
      st.className = "st " + (p.done ? "done" : p.seen ? "seen" : "");
      st.textContent = p.done ? "✓" : "";
      a.setAttribute("aria-label", "Modul " + m.id + ": " + m.short + ", " + (p.done ? "dokončené" : p.seen ? "rozpracované" : "nezačaté"));
    });
    var pct = Math.round((100 * done) / MZ.modules.length);
    var bar = document.getElementById("prog-bar");
    if (bar) bar.style.width = pct + "%";
    var txt = document.getElementById("prog-txt");
    if (txt) txt.textContent = done + " / " + MZ.modules.length + " modulov";
    var meter = document.getElementById("prog-meter");
    if (meter) { meter.setAttribute("aria-valuenow", String(done)); }
  }
  function setActive(route) {
    side.querySelectorAll("a[data-r]").forEach(function (a) {
      if (a.getAttribute("data-r") === route) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  /* ---------- smerovanie ---------- */
  function parse() {
    var h = (location.hash || "#/").replace(/^#\/?/, "");
    var p = h.split("/").filter(Boolean);
    if (!p.length) return { name: "home", route: "#/" };
    if (p[0] === "modul" && /^\d+$/.test(p[1] || "")) return { name: "modul", id: +p[1], route: "#/modul/" + p[1] };
    var map = { uvod: "intro", pomocky: "tools", slovnik: "glossary", zdroje: "sources" };
    if (map[p[0]]) return { name: map[p[0]], route: "#/" + p[0] };
    return { name: "home", route: "#/" };
  }

  var current = null;
  var firstRender = true;
  function render() {
    var r = parse();
    var html, title = MZ.meta.title;
    if (r.name === "modul") {
      var m = MZ.modules.filter(function (x) { return x.id === r.id; })[0];
      if (!m) { location.hash = "#/"; return; }
      html = MZ.render.modulePage(m, {});
      title = "Modul " + m.id + ": " + m.title.replace(/[`*_]/g, "");
    } else if (r.name === "home") html = MZ.views.home();
    else { html = MZ.views[r.name](); title = { intro: "Ako manuál používať", tools: "Pomôcky", glossary: "Slovník pojmov", sources: "Použité zdroje" }[r.name] || ""; }
    main.innerHTML = html;
    document.title = (r.name === "home" ? "" : title + " | ") + MZ.meta.title;
    document.body.classList.remove("nav-open");
    var h1 = main.querySelector("h1");
    if (h1) { h1.setAttribute("tabindex", "-1"); }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    setActive(r.route);
    current = r;
    if (r.name === "modul") { if (!(prog()[r.id] || {}).seen) setProg(r.id, { seen: true }); }
    MZ.hydrate(main);
    if (r.name === "glossary") initGlossary();
    if (r.name === "modul") updateFinish();
    updateChrome();
    if (h1 && !firstRender) h1.focus({ preventScroll: true });
    firstRender = false;
  }
  function initGlossary() {
    var q = document.getElementById("gl-q");
    if (!q) return;
    q.addEventListener("input", function () {
      var v = q.value.trim().toLowerCase();
      document.querySelectorAll("#gl-list > div").forEach(function (d) { d.hidden = v && d.getAttribute("data-t").indexOf(v) < 0; });
    });
  }

  /* stav na konci modulu: koľko rýchlych kontrol a úloh je hotových */
  function updateFinish() {
    var el = document.getElementById("finish-status");
    if (!el || !current || current.name !== "modul") return;
    var id = current.id;
    var mq = document.querySelectorAll(".module [data-mq]"), mqDone = document.querySelectorAll(".module [data-mq] .opt:disabled").length ? Array.prototype.filter.call(mq, function (x) { return x.querySelector(".opt:disabled"); }).length : 0;
    var tasks = document.querySelectorAll(".module [data-task]"), tDone = document.querySelectorAll(".module [data-task].is-done").length;
    var done = isDone(id);
    el.innerHTML = (done ? MZ.ic("check") + " <strong>Modul je dokončený.</strong> " : "") + "Rýchle kontroly: " + mqDone + "/" + mq.length + " · úlohy označené ako hotové: " + tDone + "/" + tasks.length;
    var btn = document.querySelector('[data-act="mod-done"]');
    if (btn) btn.innerHTML = MZ.ic("check") + (done ? "Zrušiť označenie dokončenia" : "Označiť modul ako dokončený");
  }

  /* ---------- globálne akcie ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target;
    var a = t.closest && t.closest("[data-act]");
    if (a) {
      var act = a.getAttribute("data-act");
      if (act === "mod-done" && current && current.name === "modul") {
        var d = !isDone(current.id);
        setProg(current.id, { done: d, seen: true });
        U.toast(d ? "Modul " + current.id + " označený ako dokončený" : "Označenie dokončenia zrušené");
        updateChrome(); updateFinish();
        if (d) { var nx = MZ.modules.filter(function (m) { return m.id === current.id + 1; })[0]; if (nx) setTimeout(function () { var pg = document.querySelector(".pager .next"); if (pg) pg.focus(); }, 50); }
        return;
      }
      if (act === "print-ws" && current && current.name === "modul") {
        var sec = document.querySelector(".sec-tryit");
        U.printNode(sec, "Pracovný list: modul " + current.id);
        return;
      }
      if (act === "print-page") { window.print(); return; }
      if (act === "reset-all") {
        if (window.confirm("Naozaj vymazať VŠETKY údaje manuálu v tomto prehliadači (postup, odpovede, pracovnú plochu, test)?")) { S.clearAll(); location.reload(); }
        return;
      }
    }
    var skip = t.closest && t.closest(".skip");
    if (skip) { e.preventDefault(); main.setAttribute("tabindex", "-1"); main.focus(); return; }
    if (t.closest && t.closest("#menu-btn")) { document.body.classList.toggle("nav-open"); return; }
    if (t.closest && t.closest(".scrim")) { document.body.classList.remove("nav-open"); return; }
    var link = t.closest && t.closest("a[href^='#/']");
    if (link) document.body.classList.remove("nav-open");
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") document.body.classList.remove("nav-open");
  });
  window.addEventListener("hashchange", render);

  /* tlač: otvor všetky rozbaľovacie prvky a po tlači ich vráť */
  var closedBefore = [];
  window.addEventListener("beforeprint", function () {
    closedBefore = [];
    document.querySelectorAll("details:not([open])").forEach(function (d) { closedBefore.push(d); d.open = true; });
  });
  window.addEventListener("afterprint", function () {
    closedBefore.forEach(function (d) { d.open = false; });
    closedBefore = [];
  });

  /* ---------- štart ---------- */
  buildSide();
  if (!S.persistent) {
    var warn = document.getElementById("storage-warn");
    if (warn) warn.hidden = false;
  }
  render();
})();
