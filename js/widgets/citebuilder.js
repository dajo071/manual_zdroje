/* Generátor citácií (modul 7): ISO 690 (systém mena a dátumu) a APA 7.
   Vygenerovaná citácia je len pomôcka: študent ju musí skontrolovať a upraviť podľa normy, ktorú vyžaduje jeho škola. */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var U = MZ.util;

  function formToPub(v) {
    var p = { type: v.type, year: v.year.trim(), title: v.title.trim(), authors: MZ.apa.parseAuthors(v.authors) };
    if (v.org && v.org.trim()) p.authors = [{ org: v.org.trim() }];
    if (v.type === "article") { p.journal = v.journal.trim(); p.volume = v.volume.trim(); p.issue = v.issue.trim(); p.pages = v.pages.trim(); p.article = v.article.trim(); }
    if (v.type === "report" || v.type === "dataset") { p.publisher = v.publisher.trim(); p.place = v.place.trim(); }
    if (v.type === "web") { p.site = v.site.trim(); if (v.dateText.trim()) p.dateText = v.dateText.trim(); }
    p.doi = v.doi.trim(); p.url = v.url.trim();
    return p;
  }
  function pubToForm(p) {
    var org = p.authors.length === 1 && p.authors[0].org ? p.authors[0].org : "";
    return {
      type: p.type, authors: org ? "" : p.authors.map(function (a) { return a.f + ", " + a.g; }).join("\n"), org: org, year: String(p.year), title: p.title,
      journal: p.journal || "", volume: p.volume || "", issue: p.issue || "", pages: p.pages || "", article: p.article || "",
      publisher: p.publisher || "", place: p.place || "", site: p.site || "", dateText: p.dateText || "", doi: p.doi || "", url: p.url || "",
    };
  }
  var EMPTY = { style: "iso", type: "article", authors: "", org: "", year: "", title: "", journal: "", volume: "", issue: "", pages: "", article: "", publisher: "", place: "", site: "", dateText: "", doi: "", url: "", cited: "" };

  MZ.widgets.citeBuilder = {
    title: "Generátor citácií (ISO 690 a APA 7)", icon: "quote",
    printHtml: function () {
      return '<div class="widget"><div class="wh">Generátor citácií (ISO 690 a APA 7)</div><div class="wb"><p>Interaktívny nástroj je dostupný vo web verzii. Overené ukážky nájdeš v texte modulu.</p></div></div>';
    },
    mount: function (el) {
      var v = Object.assign({}, EMPTY, MZ.store.get("cb.state", {}));
      if (!v.cited) v.cited = U.today();
      var id = "cb" + Math.random().toString(36).slice(2, 6);
      function fld(k, label, opts) {
        opts = opts || {};
        var full = opts.rows ? '<textarea id="' + id + k + '" data-k="' + k + '" rows="' + opts.rows + '" placeholder="' + U.esc(opts.ph || "") + '">' + U.esc(v[k]) + "</textarea>" : '<input type="' + (opts.input || "text") + '" id="' + id + k + '" data-k="' + k + '" value="' + U.esc(v[k]) + '" placeholder="' + U.esc(opts.ph || "") + '">';
        return '<div class="f" data-for="' + (opts.types || "all") + '"' + (opts.style ? ' data-style-only="' + opts.style + '"' : "") + '><label for="' + id + k + '">' + label + (opts.hint ? ' <span class="hint">' + opts.hint + "</span>" : "") + "</label>" + full + "</div>";
      }
      el.innerHTML =
        '<p>Vyplň údaje zo zdroja (najlepšie z Crossrefu). Nástroj vytvorí bibliografický záznam aj citáciu v texte. **Vygenerovaný výsledok vždy skontroluj a uprav podľa normy a vzoru, ktorý vyžaduje tvoja škola.**</p>'.replace(/\*\*([^*]+)\*\*/, "<strong>$1</strong>") +
        '<div class="f"><label id="' + id + 'sl">Norma citovania</label><div class="pill-row" role="group" aria-labelledby="' + id + 'sl"><button type="button" class="pill" data-style="iso" aria-pressed="false">ISO 690 (slovenské školy)</button><button type="button" class="pill" data-style="apa" aria-pressed="false">APA 7</button></div></div>' +
        '<div class="f"><label for="' + id + 'type">Typ zdroja</label><select id="' + id + 'type" data-k="type"><option value="article">Článok v časopise</option><option value="report">Správa alebo kniha (inštitúcia / autor)</option><option value="dataset">Dataset / štatistika</option><option value="web">Webová stránka</option></select></div>' +
        '<div class="row">' + fld("authors", "Autori <span class=\"hint\">(každý na nový riadok: Priezvisko, Meno)</span>", { rows: 3, ph: "Walters, William H.\nWilder, Esther Isabelle" }) + fld("org", "Alebo inštitúcia ako autor", { ph: "napr. Eurostat", hint: "(ak vyplníš, autori sa ignorujú)" }) + "</div>" +
        '<div class="row">' + fld("year", "Rok", { ph: "2023" }) + fld("dateText", "Dátum (web, APA: rok, mesiac deň)", { ph: "2025, May 20", types: "web", style: "apa" }) + fld("cited", "Dátum citovania (ISO 690)", { input: "date", style: "iso", hint: "kedy si zdroj videl" }) + "</div>" +
        fld("title", "Názov (APA: veľké len prvé písmeno)", { ph: "Fabrication and errors in …" }) +
        '<div class="row" data-for="article">' + fld("journal", "Časopis", { ph: "Scientific Reports", types: "article" }) + fld("volume", "Ročník (volume)", { types: "article" }) + fld("issue", "Číslo (issue)", { types: "article" }) + "</div>" +
        '<div class="row" data-for="article">' + fld("pages", "Strany", { ph: "177–214", types: "article" }) + fld("article", "Alebo číslo článku", { ph: "14045", types: "article" }) + "</div>" +
        '<div class="row">' + fld("publisher", "Vydavateľ", { ph: "OECD Publishing", types: "report dataset" }) + fld("place", "Miesto vydania (ISO 690)", { ph: "Paris", types: "report", style: "iso" }) + "</div>" + fld("site", "Názov webu", { types: "web" }) +
        '<div class="row">' + fld("doi", "DOI", { ph: "10.1038/s41598-023-41032-5" }) + fld("url", "URL (ak nie je DOI)", { ph: "https://…" }) + "</div>" +
        '<div class="btn-row"><select class="cb-preset" aria-label="Načítať overenú ukážku" style="width:auto;margin:0"><option value="">Načítať overenú ukážku…</option>' + MZ.pubs.map(function (p) { return '<option value="' + p.id + '">' + U.esc(MZ.apa.inText(p.authors, p.year, "paren", "sk") + " – " + p.title.slice(0, 60)) + "</option>"; }).join("") + '</select><button type="button" class="btn sm danger" data-act="clear">Vymazať</button></div>' +
        '<div class="cb-out" aria-live="polite"></div>';
      var out = el.querySelector(".cb-out");
      function vis() {
        el.querySelectorAll("[data-for]").forEach(function (n) {
          var t = n.getAttribute("data-for"), so = n.getAttribute("data-style-only");
          n.hidden = !(t === "all" || t.split(" ").indexOf(v.type) >= 0) || (so && so !== v.style);
        });
        el.querySelector("[data-k=type]").value = v.type;
        el.querySelectorAll("[data-style]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-style") === v.style)); });
      }
      function render() {
        vis();
        MZ.store.set("cb.state", v);
        var p = formToPub(v), iso = v.style === "iso";
        var hasAny = v.title.trim() || v.authors.trim() || v.org.trim();
        if (!hasAny) { out.innerHTML = ""; return; }
        var warns = MZ.apa.check(p).filter(function (w) { return !(iso && /sentence case/.test(w)); });
        var html = iso ? MZ.iso.reference(p, v.cited) : MZ.apa.reference(p);
        var parenT = iso ? MZ.iso.inText(p.authors, p.year || "rok", "paren") : MZ.apa.inText(p.authors, p.year || "rok", "paren", "sk");
        var narrT = iso ? MZ.iso.inText(p.authors, p.year || "rok", "narr") : MZ.apa.inText(p.authors, p.year || "rok", "narr", "sk");
        out.innerHTML = '<h4>V TEXTE práce</h4><div class="out apa"><div>v zátvorke: ' + U.esc(parenT) + "</div><div>naratívne: " + U.esc(narrT) + "</div></div>" +
          '<h4>NA KONCI dokumentu (' + (iso ? "bibliografický záznam, ISO 690" : "zoznam literatúry, APA 7") + ')</h4><div class="out apa" id="' + id + 'ref">' + html + '</div>' +
          '<div class="btn-row"><button type="button" class="btn primary sm" data-act="copy-ref">' + MZ.ic("copy") + 'Kopírovať text citácie</button></div>' +
          '<div class="callout warn" style="margin-top:12px">' + MZ.ic("alert") + "<div><div class=\"ct\">Skontroluj a uprav</div><p>Nástroj len skladá údaje, ktoré si vyplnil. Porovnaj výsledok s Crossrefom a so vzorom, ktorý vyžaduje tvoja škola (" + (iso ? "tvar sa medzi školami mierne líši: napr. „Dostupné na“ / „Dostupné z“, „[citované]“ / „[cit.]“" : "najmä kurzíva pri časopise a ročníku sa nastavuje v textovom editore") + ").</p>" + (warns.length ? "<ul>" + warns.map(function (w) { return "<li>" + U.esc(w) + "</li>"; }).join("") + "</ul>" : "") + "</div></div>";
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
          v = Object.assign({}, EMPTY, { style: v.style, cited: v.cited }, pubToForm(p));
          el.querySelectorAll("[data-k]").forEach(function (n) { if (n.getAttribute("data-k") !== "type") n.value = v[n.getAttribute("data-k")] || ""; });
          e.target.value = "";
          render();
        } else if (e.target.getAttribute("data-k") === "type") { v.type = e.target.value; render(); }
      });
      el.addEventListener("click", function (e) {
        var sb = e.target.closest("[data-style]");
        if (sb) { v.style = sb.getAttribute("data-style"); render(); return; }
        var a = e.target.closest("[data-act]");
        if (!a) return;
        if (a.getAttribute("data-act") === "clear") {
          v = Object.assign({}, EMPTY, { style: v.style, cited: U.today() });
          el.querySelectorAll("[data-k]").forEach(function (n) { if (n.getAttribute("data-k") !== "type") n.value = v[n.getAttribute("data-k")] || ""; });
          render();
        } else if (a.getAttribute("data-act") === "copy-ref") {
          var ref = el.querySelector("#" + id + "ref");
          var html = ref.innerHTML, text = ref.textContent;
          if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write && window.isSecureContext) {
            navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([text], { type: "text/plain" }) })]).then(function () { U.toast("Citácia skopírovaná"); }, function () { U.copyText(text).then(function () { U.toast("Citácia skopírovaná"); }); });
          } else U.copyText(text).then(function (ok) { U.toast(ok ? "Citácia skopírovaná" : "Kopírovanie sa nepodarilo"); });
        }
      });
      render();
    },
  };
})();
