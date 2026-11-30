/* Aplikácia: smerovanie (hash), ponuka „Moduly“ v hornej lište, postup modulmi, interakcie stránky.
   Verzia 2: ľavé menu je nahradené ponukou Moduly + lištou postupu priamo v module (js/blocks.js). */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var S = MZ.store, U = MZ.util, ic = MZ.ic;
  var main = document.getElementById("main");
  var menuBtn = document.getElementById("menu-btn");
  var menuPop = document.getElementById("menu-pop");

  function prog() { return S.get("progress", {}); }
  function setProg(id, patch) {
    var p = prog();
    p[id] = Object.assign({}, p[id], patch);
    S.set("progress", p);
  }
  function isDone(id) { return !!(prog()[id] || {}).done; }

  MZ.emit = function (ev) {
    if (ev === "progress" || ev === "mq" || ev === "ws" || ev === "quiz") {
      if (MZ.modbar && MZ.modbar.article) MZ.modbar.update();
      else chrome();
      updateFinish();
    }
  };

  /* ---------- horná lišta a ponuka Moduly ---------- */
  var LINKS = [["#/", "home", "Domov"], ["#/uvod", "info", "Ako manuál používať"], ["#/pomocky", "search", "Pomôcky a nástroje"], ["#/slovnik", "book", "Slovník pojmov"], ["#/zdroje", "doc", "Použité zdroje"]];
  function buildMenu() {
    var route = current ? current.route : "#/";
    menuPop.innerHTML = '<div class="mp-inner"><div class="mp-h">Moduly</div><ol class="mp-grid">' + MZ.modules.map(function (m) {
      var pct = MZ.modPct(m.id), done = isDone(m.id);
      return '<li><a class="mp-card' + (done ? " done" : "") + '" href="#/modul/' + m.id + '"' + (route === "#/modul/" + m.id ? ' aria-current="page"' : "") + '><span class="mp-n">' + m.id + '</span><span class="mp-t">' + U.inl(m.short) + '</span>' + (m.badge ? '<span class="badge ' + m.badge.k + '">' + U.esc(m.badge.s || m.badge.t) + "</span>" : "") + '<span class="mp-bar"><i style="width:' + pct + '%"></i></span><span class="mp-s">' + (done ? "✓ dokončené" : pct ? pct + " %" : "nezačaté") + "</span></a></li>";
    }).join("") + '</ol><div class="mp-h">Ďalej</div><ul class="mp-links">' + LINKS.map(function (l) {
      return '<li><a href="' + l[0] + '"' + (route === l[0] ? ' aria-current="page"' : "") + ">" + ic(l[1]) + U.esc(l[2]) + "</a></li>";
    }).join("") + '<li><a href="tlac.html" target="_blank" rel="noopener">' + ic("print") + "Tlač celého manuálu</a></li></ul></div>";
  }
  function setMenu(open) {
    if (open) buildMenu();
    menuPop.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
  }
  function chrome() {
    var done = MZ.modules.filter(function (m) { return isDone(m.id); }).length;
    var pct = Math.round((100 * done) / MZ.modules.length);
    var bar = document.getElementById("prog-bar"); if (bar) bar.style.width = pct + "%";
    var txt = document.getElementById("prog-txt"); if (txt) txt.textContent = done + " / " + MZ.modules.length + " modulov";
    var meter = document.getElementById("prog-meter"); if (meter) meter.setAttribute("aria-valuenow", String(done));
    if (!menuPop.hidden) buildMenu();
  }
  MZ.chromeUpdate = chrome;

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

  var current = null, firstRender = true;
  function render() {
    var r = parse();
    var html, title = MZ.meta.title;
    if (MZ.modbar) MZ.modbar.article = null;
    if (r.name === "modul") {
      var m = MZ.modules.filter(function (x) { return x.id === r.id; })[0];
      if (!m) { location.hash = "#/"; return; }
      html = MZ.render.modulePage(m, {});
      title = "Modul " + m.id + ": " + m.title.replace(/[`*_]/g, "");
    } else if (r.name === "home") html = MZ.views.home();
    else { html = MZ.views[r.name](); title = { intro: "Ako manuál používať", tools: "Pomôcky", glossary: "Slovník pojmov", sources: "Použité zdroje" }[r.name] || ""; }
    main.innerHTML = html;
    document.title = (r.name === "home" ? "" : title + " | ") + MZ.meta.title;
    setMenu(false);
    var h1 = main.querySelector("h1");
    if (h1) h1.setAttribute("tabindex", "-1");
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    current = r;
    if (r.name === "modul") { if (!(prog()[r.id] || {}).seen) setProg(r.id, { seen: true }); }
    MZ.hydrate(main);
    if (r.name === "glossary") initGlossary();
    if (r.name === "modul") {
      MZ.modbar.init(main.querySelector(".module"));
      updateFinish();
      requestAnimationFrame(function () { MZ.modbar.scan(); });
    }
    chrome();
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

  /* stav na konci modulu */
  function updateFinish() {
    var el = document.getElementById("finish-status");
    if (!el || !current || current.name !== "modul") return;
    var id = current.id;
    var seqs = document.querySelectorAll(".module .mqseq [data-mq]"), answered = Array.prototype.filter.call(seqs, function (x) { return x.querySelector(".opt:disabled"); }).length;
    var tasks = document.querySelectorAll(".module [data-task]"), tDone = document.querySelectorAll(".module [data-task].is-done").length;
    var done = isDone(id);
    el.innerHTML = (done ? ic("check") + " <strong>Modul je dokončený.</strong> " : "") + "Postup: <strong>" + MZ.modPct(id) + " %</strong>" + (seqs.length ? " · rýchla kontrola: " + answered + "/" + seqs.length : "") + (tasks.length ? " · úlohy na doma (dobrovoľné): " + tDone + "/" + tasks.length : "");
    var btn = document.querySelector('[data-act="mod-done"]');
    if (btn) btn.innerHTML = ic("check") + (done ? "Zrušiť označenie dokončenia" : "Označiť modul ako dokončený");
  }

  /* ---------- globálne akcie ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t.closest) return;
    var a = t.closest("[data-act]");
    if (a) {
      var act = a.getAttribute("data-act");
      if (act === "mod-done" && current && current.name === "modul") {
        var d = !isDone(current.id);
        setProg(current.id, { done: d, seen: true });
        U.toast(d ? "Modul " + current.id + " označený ako dokončený" : "Označenie dokončenia zrušené");
        MZ.modbar.update(); updateFinish();
        if (d) setTimeout(function () { var pg = document.querySelector(".pager .next"); if (pg) pg.focus(); }, 50);
        return;
      }
      if (act === "print-ws" && current && current.name === "modul") {
        U.printNode(document.querySelector(".sec-tryit"), "Pracovný list: modul " + current.id);
        return;
      }
      if (act === "print-page") { window.print(); return; }
      if (act === "reset-all") {
        if (window.confirm("Naozaj vymazať VŠETKY údaje manuálu v tomto prehliadači (postup, odpovede, pracovnú plochu, test)?")) { S.clearAll(); location.reload(); }
        return;
      }
    }
    var skip = t.closest(".skip");
    if (skip) { e.preventDefault(); main.setAttribute("tabindex", "-1"); main.focus(); return; }
    if (t.closest("#menu-btn")) { setMenu(menuPop.hidden); return; }
    if (!menuPop.hidden && !t.closest("#menu-pop")) setMenu(false);
    if (t.closest("#menu-pop a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !menuPop.hidden) { setMenu(false); menuBtn.focus(); }
  });
  window.addEventListener("hashchange", render);

  /* tlač: odhaľ všetko skryté a rozbaľ detaily; po tlači vráť späť */
  var changed = [];
  window.addEventListener("beforeprint", function () {
    changed = [];
    document.querySelectorAll("details:not([open])").forEach(function (d) { changed.push([d, "open"]); d.open = true; });
    document.querySelectorAll("[data-ps][hidden]").forEach(function (d) { changed.push([d, "hidden"]); d.hidden = false; });
  });
  window.addEventListener("afterprint", function () {
    changed.forEach(function (c) { if (c[1] === "open") c[0].open = false; else c[0].hidden = true; });
    changed = [];
  });

  /* ---------- štart ---------- */
  if (!S.persistent) { var warn = document.getElementById("storage-warn"); if (warn) warn.hidden = false; }
  render();
})();
