/* Generátor citácií APA 7 (modul 7). Overené ukážky z pubs.js sa dajú načítať jedným kliknutím. */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var U = MZ.util;

  function formToPub(v) {
    var p = { type: v.type, year: v.year.trim(), title: v.title.trim(), authors: MZ.apa.parseAuthors(v.authors) };
    if (v.org && v.org.trim()) p.authors = [{ org: v.org.trim() }];
    if (v.type === "article") { p.journal = v.journal.trim(); p.volume = v.volume.trim(); p.issue = v.issue.trim(); p.pages = v.pages.trim(); p.article = v.article.trim(); }
    if (v.type === "report" || v.type === "dataset") p.publisher = v.publisher.trim();
    if (v.type === "web") { p.site = v.site.trim(); if (v.dateText.trim()) p.dateText = v.dateText.trim(); }
    p.doi = v.doi.trim(); p.url = v.url.trim();
    return p;
  }
  function pubToForm(p) {
    var org = p.authors.length === 1 && p.authors[0].org ? p.authors[0].org : "";
    return {
      type: p.type, authors: org ? "" : p.authors.map(function (a) { return a.f + ", " + a.g; }).join("\n"), org: org, year: String(p.year), title: p.title,
      journal: p.journal || "", volume: p.volume || "", issue: p.issue || "", pages: p.pages || "", article: p.article || "",
      publisher: p.publisher || "", site: p.site || "", dateText: p.dateText || "", doi: p.doi || "", url: p.url || "",
    };
  }
  var EMPTY = { type: "article", authors: "", org: "", year: "", title: "", journal: "", volume: "", issue: "", pages: "", article: "", publisher: "", site: "", dateText: "", doi: "", url: "" };

  MZ.widgets.citeBuilder = {
    title: "Generátor citácií APA 7", icon: "quote",
    printHtml: function () {
      return '<div class="widget"><div class="wh">Generátor citácií APA 7</div><div class="wb"><p>Interaktívny nástroj je dostupný vo web verzii. Overené ukážky nájdeš v texte modulu.</p></div></div>';
    },
    mount: function (el) {
      var v = Object.assign({}, EMPTY, MZ.store.get("cb.state", {}));
      var id = "cb" + Math.random().toString(36).slice(2, 6);
      function fld(k, label, opts) {
        opts = opts || {};
        var full = opts.rows ? '<textarea id="' + id + k + '" data-k="' + k + '" rows="' + opts.rows + '" placeholder="' + U.esc(opts.ph || "") + '">' + U.esc(v[k]) + "</textarea>" : '<input type="text" id="' + id + k + '" data-k="' + k + '" value="' + U.esc(v[k]) + '" placeholder="' + U.esc(opts.ph || "") + '">';
        return '<div class="f ' + (opts.cls || "") + '" data-for="' + (opts.types || "all") + '"><label for="' + id + k + '">' + label + (opts.hint ? ' <span class="hint">' + opts.hint + "</span>" : "") + "</label>" + full + "</div>";
      }
      el.innerHTML =
        '<p>Vyplň údaje zo zdroja (najlepšie z Crossrefu). Nástroj vytvorí citáciu v zozname literatúry aj v texte. Výsledok vždy porovnaj s pravidlami APA 7 a pokynmi školy.</p>' +
        '<div class="f"><label for="' + id + 'type">Typ zdroja</label><select id="' + id + 'type" data-k="type"><option value="article">Článok v časopise</option><option value="report">Správa alebo kniha (inštitúcia / autor)</option><option value="dataset">Dataset / štatistika</option><option value="web">Webová stránka</option></select></div>' +
        '<div class="row">' + fld("authors", "Autori <span class=\"hint\">(každý na nový riadok: Priezvisko, Meno)</span>", { rows: 3, ph: "Walters, William H.\nWilder, Esther Isabelle" }) + fld("org", "Alebo inštitúcia ako autor", { ph: "napr. Eurostat", hint: "(ak vyplníš, autori sa ignorujú)" }) + "</div>" +
        '<div class="row">' + fld("year", "Rok", { ph: "2023" }) + fld("dateText", "Dátum (web: rok, mesiac deň)", { ph: "2025, May 20", types: "web" }) + "</div>" +
        fld("title", "Názov (ako sa píše v APA: veľké len prvé písmeno)", { ph: "Fabrication and errors in …" }) +
        '<div class="row" data-for="article">' + fld("journal", "Časopis", { ph: "Scientific Reports", types: "article" }) + fld("volume", "Ročník (volume)", { types: "article" }) + fld("issue", "Číslo (issue)", { types: "article" }) + "</div>" +
        '<div class="row" data-for="article">' + fld("pages", "Strany", { ph: "177–214", types: "article" }) + fld("article", "Alebo číslo článku", { ph: "14045", types: "article" }) + "</div>" +
        fld("publisher", "Vydavateľ", { ph: "OECD Publishing", types: "report dataset" }) + fld("site", "Názov webu", { types: "web" }) +
        '<div class="row">' + fld("doi", "DOI", { ph: "10.1038/s41598-023-41032-5" }) + fld("url", "URL (ak nie je DOI)", { ph: "https://…" }) + "</div>" +
        '<div class="btn-row"><select class="cb-preset" aria-label="Načítať overenú ukážku" style="width:auto;margin:0"><option value="">Načítať overenú ukážku…</option>' + MZ.pubs.map(function (p) { return '<option value="' + p.id + '">' + U.esc(MZ.apa.inText(p.authors, p.year, "paren", "sk") + " – " + p.title.slice(0, 60)) + "</option>"; }).join("") + '</select><button type="button" class="btn sm danger" data-act="clear">Vymazať</button></div>' +
        '<div class="cb-out" aria-live="polite"></div>';
      var out = el.querySelector(".cb-out");
      function vis() {
        el.querySelectorAll("[data-for]").forEach(function (n) {
          var t = n.getAttribute("data-for");
          n.hidden = !(t === "all" || t.split(" ").indexOf(v.type) >= 0);
        });
        el.querySelector("[data-k=type]").value = v.type;
      }
      function render() {
        vis();
        var p = formToPub(v);
        var warns = MZ.apa.check(p);
        var html = MZ.apa.reference(p);
        var hasAny = v.title.trim() || v.authors.trim() || v.org.trim();
        if (!hasAny) { out.innerHTML = ""; MZ.store.set("cb.state", v); return; }
        out.innerHTML = '<h4>Zoznam literatúry</h4><div class="out apa" id="' + id + 'ref">' + html + '</div>' +
          '<h4>V texte</h4><div class="out apa"><div>v zátvorke: ' + U.esc(MZ.apa.inText(p.authors, p.year || "rok", "paren", "sk")) + "</div><div>naratívne: " + U.esc(MZ.apa.inText(p.authors, p.year || "rok", "narr", "sk")) + "</div></div>" +
          '<div class="btn-row"><button type="button" class="btn primary sm" data-act="copy-ref">' + MZ.ic("copy") + 'Kopírovať text citácie</button></div>' +
          (warns.length ? '<div class="callout warn" style="margin-top:12px">' + MZ.ic("alert") + "<div><div class=\"ct\">Skontroluj</div><ul>" + warns.map(function (w) { return "<li>" + U.esc(w) + "</li>"; }).join("") + "</ul></div></div>" : '<div class="callout tip" style="margin-top:12px">' + MZ.ic("bulb") + "<div>Údaje vyzerajú úplné. Ešte ich porovnaj s Crossrefom a nastav v textovom editore kurzívu (časopis a ročník, resp. názov diela).</div></div>");
        MZ.store.set("cb.state", v);
      }
      el.addEventListener("input", function (e) {
        var k = e.target.getAttribute("data-k");
        if (!k) return;
        v[k] = e.target.value; render();
      });
      el.addEventListener("change", function (e) {
        if (e.target.classList.contains("cb-preset")) {
          var p = MZ.pub(e.target.value);
          if (!p) return;
          v = Object.assign({}, EMPTY, pubToForm(p));
          el.querySelectorAll("[data-k]").forEach(function (n) { if (n.getAttribute("data-k") !== "type") n.value = v[n.getAttribute("data-k")] || ""; });
          e.target.value = "";
          render();
        } else if (e.target.getAttribute("data-k") === "type") { v.type = e.target.value; render(); }
      });
      el.addEventListener("click", function (e) {
        var a = e.target.closest("[data-act]");
        if (!a) return;
        if (a.getAttribute("data-act") === "clear") {
          v = Object.assign({}, EMPTY);
          el.querySelectorAll("[data-k]").forEach(function (n) { if (n.getAttribute("data-k") !== "type") n.value = ""; });
          render();
        } else if (a.getAttribute("data-act") === "copy-ref") {
          var ref = el.querySelector("#" + id + "ref");
          var html = ref.innerHTML, text = ref.textContent;
          if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write && window.isSecureContext) {
            navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([text], { type: "text/plain" }) })]).then(function () { U.toast("Citácia skopírovaná (aj s kurzívou)"); }, function () { U.copyText(text).then(function () { U.toast("Citácia skopírovaná (bez kurzívy)"); }); });
          } else U.copyText(text).then(function (ok) { U.toast(ok ? "Citácia skopírovaná (kurzívu nastav ručne)" : "Kopírovanie sa nepodarilo"); });
        }
      });
      render();
    },
  };
})();
