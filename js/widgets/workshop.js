/* Pracovná plocha záverečného workshopu (modul 9).
   Údaje sa ukladajú len do localStorage prehliadača; export CSV (zdroje) a JSON (všetko), import JSON, tlač. */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var U = MZ.util, S = MZ.store;
  var KEY = "ws.data";

  function blank() {
    return {
      v: 1, step: 1, updated: "",
      question: { text: "", checks: [] },
      keywords: [{ concept: "", variants: "" }, { concept: "", variants: "" }],
      search: { string: "", db: "", date: "", results: "", note: "" },
      sources: [],
      ai: { mode: "", reason: "", rows: [] },
      selections: [],
      paragraph: "",
      refStyle: "iso",
    };
  }
  function load() {
    var d = S.get(KEY, null);
    var b = blank();
    if (!d) return b;
    Object.keys(b).forEach(function (k) { if (d[k] === undefined) d[k] = b[k]; });
    return d;
  }
  var _cache = null;
  MZ.workshopData = {
    load: load,
    save: function (d) { d.updated = new Date().toISOString(); S.set(KEY, d); },
    patch: function (p) { var d = load(); Object.keys(p).forEach(function (k) { d[k] = Object.assign({}, d[k], p[k]); }); MZ.workshopData.save(d); },
  };

  var STEPS = [
    ["Výskumná otázka", "otázka"], ["Kľúčové slová", "pojmy"], ["Vyhľadávací reťazec", "reťazec"], ["Zdroje", "min. 3"], ["Podpora AI", "záznam"],
    ["Overenie zdrojov", "existencia a dôvera"], ["Záznamy", "o zdrojoch"], ["Výber informácií", "min. 2"], ["Vlastný odsek", "min. 2 zdroje"], ["Zoznam literatúry", "ISO 690 / APA 7"],
  ];
  var FOUND = ["Google Scholar", "Semantic Scholar", "OpenAlex", "Crossref", "Scopus / Web of Science", "Eurostat / ŠÚ SR", "Web inštitúcie (EK, OECD…)", "Undermind", "Odporúčanie AI", "Iné"];
  var EXISTS = [["", "– vyber –"], ["crossref", "Overené v Crossrefe (DOI sedí)"], ["scholar", "Overené v Google Scholar / u vydavateľa"], ["inst", "Overené na webe inštitúcie / datasetu"], ["unver", "Zatiaľ neoverené"], ["no", "Nenašiel som (nepoužiť)"]];
  var REC = [["otazka", "Cieľ / výskumná otázka štúdie"], ["metodika", "Metodika"], ["vzorka", "Vzorka / údaje"], ["zistenia", "Hlavné zistenia"], ["limity", "Obmedzenia podľa autorov"], ["relevantnost", "Relevantnosť pre moju tému"]];

  function newSource() {
    return { id: "s" + Date.now().toString(36) + Math.floor(Math.random() * 100), type: "article", authors: "", org: "", year: "", title: "", journal: "", volume: "", issue: "", pages: "", article: "", publisher: "", place: "", site: "", doi: "", url: "", found: "", exists: "", existsHow: "", match: false, cred: {}, rec: {}, use: true, note: "" };
  }
  function toPub(s) {
    var p = { type: s.type, year: s.year, title: s.title, authors: s.org ? [{ org: s.org }] : MZ.apa.parseAuthors(s.authors), doi: s.doi, url: s.url };
    if (s.type === "article") { p.journal = s.journal; p.volume = s.volume; p.issue = s.issue; p.pages = s.pages; p.article = s.article; }
    if (s.type === "report" || s.type === "dataset") { p.publisher = s.publisher; p.place = s.place; }
    if (s.type === "web") p.site = s.site;
    return p;
  }
  function refHtml(d, s) {
    return d.refStyle === "apa" ? MZ.apa.reference(toPub(s)) : MZ.iso.reference(toPub(s), U.today());
  }
  function srcLabel(s) {
    var p = toPub(s);
    return (p.authors.length ? MZ.apa.inText(p.authors, s.year || "rok", "paren", "sk") : "(bez autora)") + (s.title ? " – " + s.title.slice(0, 50) : "");
  }
  function srcComplete(s) { return s.title.trim() && s.year.trim() && (s.org.trim() || s.authors.trim()); }
  function isVerified(s) { return (s.exists === "crossref" || s.exists === "scholar" || s.exists === "inst") && s.match; }
  function cited(d) {
    var para = d.paragraph || "";
    var out = {};
    d.sources.forEach(function (s) {
      var p = toPub(s);
      if (!p.authors.length || !s.year) return;
      var fam = p.authors[0].org || p.authors[0].f;
      if (!fam) return;
      var re = new RegExp(fam.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), m;
      while ((m = re.exec(para))) {
        var tail = para.slice(m.index, m.index + fam.length + 90);
        if (new RegExp("\\b" + s.year.replace(/[^\w]/g, "") + "[a-z]?\\b").test(tail)) { out[s.id] = true; break; }
      }
    });
    return out;
  }
  function unmatchedCites(d) {
    var para = d.paragraph || "", res = [];
    var fams = d.sources.map(function (s) { var p = toPub(s); return p.authors.length ? (p.authors[0].org || p.authors[0].f || "").toLowerCase() : ""; }).filter(Boolean);
    function known(authorPart) { var a = authorPart.toLowerCase(); return fams.some(function (f) { return a.indexOf(f) >= 0; }); }
    var re1 = /\(([^()]*?\b(?:1[89]|20)\d{2}[a-z]?[^()]*)\)/g, m;
    while ((m = re1.exec(para))) {
      m[1].split(";").forEach(function (part) {
        var mm = /^(.*?),?\s*((?:1[89]|20)\d{2}[a-z]?)\b/.exec(part.trim());
        if (mm && mm[1] && !known(mm[1])) res.push(part.trim());
      });
    }
    var re2 = /([A-ZÁČĎÉÍĽĹŇÓŔŠŤÚÝŽ][\p{L}-]+(?:\s(?:a|and|&)\s[A-ZÁČĎÉÍĽĹŇÓŔŠŤÚÝŽ][\p{L}-]+)?(?:\set al\.)?)\s\(((?:1[89]|20)\d{2}[a-z]?)\)/gu;
    while ((m = re2.exec(para))) { if (!known(m[1])) res.push(m[1] + " (" + m[2] + ")"); }
    return res.filter(function (x, i, a) { return a.indexOf(x) === i; });
  }
  function sortedRefs(d) {
    var c = cited(d);
    return d.sources.filter(function (s) { return srcComplete(s) && (c[s.id] || s.use) && s.exists !== "no"; }).sort(function (a, b) {
      var pa = toPub(a).authors[0] || {}, pb = toPub(b).authors[0] || {};
      var ka = (pa.org || pa.f || "").toLowerCase(), kb = (pb.org || pb.f || "").toLowerCase();
      return ka < kb ? -1 : ka > kb ? 1 : String(a.year).localeCompare(String(b.year));
    });
  }
  function stepDone(d) {
    var c = cited(d), citedN = Object.keys(c).length;
    var full = d.sources.filter(srcComplete);
    var ver = full.filter(isVerified);
    var recd = full.filter(function (s) { return (s.rec.zistenia || "").trim() && (s.rec.metodika || "").trim(); });
    var kw = d.keywords.filter(function (k) { return k.concept.trim() && k.variants.trim(); });
    var ai = d.ai.mode === "no" ? d.ai.reason.trim().length > 4 : d.ai.mode === "yes" && d.ai.rows.some(function (r) { return r.tool && r.purpose; });
    return [
      d.question.text.trim().length >= 15,
      kw.length >= 2,
      /\bAND\b/i.test(d.search.string) && /\bOR\b/i.test(d.search.string),
      full.length >= 3,
      !!ai,
      full.length >= 3 && ver.length >= 3 && ver.every(function (s) { return Object.keys(s.cred).filter(function (k) { return s.cred[k]; }).length >= 5; }),
      recd.length >= 3,
      d.selections.filter(function (x) { return x.text.trim(); }).length >= 2,
      citedN >= 2 && d.paragraph.trim().length > 60,
      citedN >= 2 && sortedRefs(d).length >= 2,
    ];
  }

  function csv(d) {
    var head = ["č.", "typ", "autori / inštitúcia", "rok", "názov", "časopis / vydavateľ / web", "ročník", "číslo", "strany / číslo článku", "DOI", "odkaz", "kde nájdené", "existencia", "ako overené", "údaje zodpovedajú", "dôveryhodnosť (hodnotenie)", "skóre %", "citované v odseku", "poznámka"];
    var c = cited(d);
    var rows = d.sources.map(function (s, i) {
      var r = MZ.credit.score(s.cred);
      var ex = EXISTS.filter(function (e) { return e[0] === s.exists; })[0];
      return [i + 1, s.type, s.org || s.authors.replace(/\n/g, " | "), s.year, s.title, s.journal || s.publisher || s.site, s.volume, s.issue, s.article ? "Article " + s.article : s.pages, s.doi, s.url, s.found, ex ? ex[1] : "", s.existsHow, s.match ? "áno" : "nie", r.title, r.answered ? Math.round(r.score * 100) : "", c[s.id] ? "áno" : "nie", s.note];
    });
    return [head].concat(rows).map(function (row) { return row.map(U.csvCell).join(";"); }).join("\r\n");
  }

  /* ---------- UI ---------- */
  MZ.widgets.workshop = {
    title: "Pracovná plocha workshopu", icon: "target",
    printHtml: function () {
      return '<div class="widget"><div class="wh">Pracovná plocha workshopu</div><div class="wb"><p>Interaktívna pracovná plocha je dostupná vo web verzii. Finálny rešeršný prehľad si môžeš vytlačiť priamo z nej.</p></div></div>';
    },
    mount: function (el) {
      var d = load();
      var saveT = null;
      var uid = "ws" + Math.random().toString(36).slice(2, 5);
      el.innerHTML =
        '<div class="ws-head"><div class="quiz-progress"><span class="ws-pct">0 / 10 krokov</span><div class="bar"><i></i></div></div><div class="saved-note" aria-live="polite"></div></div>' +
        '<div class="ws-steps" role="tablist" aria-label="Kroky workshopu"></div>' +
        '<div class="ws-panel" role="tabpanel"></div>' +
        '<div class="ws-bar"><button type="button" class="btn sm" data-a="prev">← Predchádzajúci krok</button><button type="button" class="btn primary sm" data-a="next">Ďalší krok →</button><span class="sp"></span>' +
        '<button type="button" class="btn sm accent" data-a="summary">' + MZ.ic("doc") + 'Rešeršný prehľad</button></div>' +
        '<div class="ws-bar" style="margin-top:8px"><button type="button" class="btn sm" data-a="csv">' + MZ.ic("download") + 'Export zdrojov (CSV)</button><button type="button" class="btn sm" data-a="json">' + MZ.ic("download") + 'Export všetkého (JSON)</button><button type="button" class="btn sm" data-a="import">' + MZ.ic("upload") + 'Import (JSON)</button><input type="file" accept="application/json,.json" hidden data-a="file"><span class="sp"></span><button type="button" class="btn sm" data-a="sample">Načítať ukážku</button><button type="button" class="btn sm danger" data-a="reset">' + MZ.ic("trash") + 'Vymazať všetko</button></div>' +
        '<p class="small mute" style="margin-top:10px">' + (S.persistent ? "Údaje sa ukladajú len v tomto prehliadači (localStorage). Rob si občas export JSON ako zálohu." : "<strong>Pozor:</strong> prehliadač neumožňuje trvalé ukladanie, údaje zostanú len do zatvorenia stránky. Priebežne exportuj JSON.") + "</p>";
      var stepsEl = el.querySelector(".ws-steps"), panel = el.querySelector(".ws-panel"), savedEl = el.querySelector(".saved-note");

      function persist() {
        clearTimeout(saveT);
        saveT = setTimeout(function () {
          MZ.workshopData.save(d);
          MZ.emit && MZ.emit("ws");
          savedEl.textContent = "Uložené " + new Date().toLocaleTimeString("sk-SK", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        }, 250);
      }
      function updateSteps() {
        var done = stepDone(d);
        stepsEl.innerHTML = STEPS.map(function (s, i) {
          return '<button type="button" role="tab" data-step="' + (i + 1) + '" class="' + (done[i] ? "done" : "") + '"' + (d.step === i + 1 ? ' aria-current="step"' : "") + '><span class="sn">' + (done[i] ? "✓" : i + 1) + "</span><span>" + s[0] + "</span></button>";
        }).join("");
        var n = done.filter(Boolean).length;
        el.querySelector(".ws-pct").textContent = n + " / 10 krokov";
        el.querySelector(".bar i").style.width = n * 10 + "%";
        var sidePrev = el.querySelector('[data-a=prev]'); sidePrev.disabled = d.step <= 1;
        el.querySelector('[data-a=next]').disabled = d.step >= 10;
      }
      function F(label, inner, hint) { return '<div class="f"><label>' + label + (hint ? ' <span class="hint">' + hint + "</span>" : "") + "</label>" + inner + "</div>"; }
      function ta(path, rows, ph, val) { return '<textarea data-p="' + path + '" rows="' + rows + '" placeholder="' + U.esc(ph || "") + '">' + U.esc(val) + "</textarea>"; }
      function inp(path, val, ph, type) { return '<input type="' + (type || "text") + '" data-p="' + path + '" value="' + U.esc(val) + '" placeholder="' + U.esc(ph || "") + '">'; }
      function sel(path, opts, val) { return '<select data-p="' + path + '">' + opts.map(function (o) { var v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o; return '<option value="' + U.esc(v) + '"' + (v === val ? " selected" : "") + ">" + U.esc(l) + "</option>"; }).join("") + "</select>"; }
      function setPath(path, val) {
        var parts = path.split("."), o = d;
        for (var i = 0; i < parts.length - 1; i++) o = o[parts[i]];
        o[parts[parts.length - 1]] = val;
      }

      /* --- panely krokov --- */
      var P = {};
      P[1] = function () {
        var checks = ["Je **konkrétna** (nie jedno slovo ani celý odbor)?", "Dá sa na ňu **odpovedať** pomocou zdrojov (nie je to len názor)?", "Je jasné, **koho / čoho sa týka** (kontext: firmy, zamestnanci, krajina)?", "Je **zvládnuteľná** v rozsahu projektu?"];
        return "<h3>1. Definuj výskumnú otázku</h3><p>Zadanie: <strong>Ako môže umelá inteligencia zlepšiť vzdelávanie a rozvoj zamestnancov?</strong> Spresni ho na konkrétnu otázku (napr. prínosy a riziká generatívnej AI pri školení zamestnancov vo firmách).</p>" +
          F("Moja výskumná otázka", ta("question.text", 3, "Aké prínosy a riziká prináša …?", d.question.text)) +
          "<h4>Kontrola otázky</h4><ul class=\"checklist\">" + checks.map(function (c, i) { return '<li><label><input type="checkbox" data-qc="' + i + '"' + (d.question.checks[i] ? " checked" : "") + "><span>" + U.inl(c) + "</span></label></li>"; }).join("") + "</ul>";
      };
      P[2] = function () {
        return "<h3>2. Vyber kľúčové slová</h3><p>Do každého riadku napíš jeden pojem a jeho anglické varianty (synonymá, odborné výrazy) oddelené čiarkou. Potrebuješ aspoň <strong>2 pojmy</strong>.</p>" +
          '<div class="tbl-wrap"><table class="kw-table"><thead><tr><th>Pojem (slovensky)</th><th>Anglické varianty (oddeľ čiarkou)</th><th></th></tr></thead><tbody>' +
          d.keywords.map(function (k, i) { return '<tr><td><input type="text" data-p="keywords.' + i + '.concept" value="' + U.esc(k.concept) + '" aria-label="Pojem ' + (i + 1) + '"></td><td><input type="text" data-p="keywords.' + i + '.variants" value="' + U.esc(k.variants) + '" aria-label="Varianty ' + (i + 1) + '" placeholder="napr. artificial intelligence, generative AI"></td><td><button type="button" class="btn sm danger" data-a="kw-rm" data-i="' + i + '" aria-label="Odstrániť riadok">×</button></td></tr>'; }).join("") + "</tbody></table></div>" +
          '<div class="btn-row"><button type="button" class="btn sm" data-a="kw-add">' + MZ.ic("plus") + "Pridať pojem</button></div>" +
          '<p class="small mute">Pomoc: modul 3 (pojmy a synonymá) a prompt „Kľúčové slová, synonymá a odborné výrazy“ v module 4.</p>';
      };
      P[3] = function () {
        return "<h3>3. Vytvor vyhľadávací reťazec</h3><p>Spoj pojmy: synonymá cez <code>OR</code> v zátvorke, skupiny cez <code>AND</code>. Reťazec môžeš vytvoriť z kľúčových slov alebo ho napísať sám.</p>" +
          '<div class="btn-row"><button type="button" class="btn sm" data-a="gen-chain">Vytvoriť z kľúčových slov (krok 2)</button></div>' +
          F("Môj vyhľadávací reťazec", ta("search.string", 3, '("artificial intelligence" OR "generative AI") AND ("workplace learning" OR "employee training")', d.search.string)) +
          '<div class="row">' + F("Databáza", sel("search.db", ["", "Google Scholar", "Semantic Scholar", "OpenAlex", "Scopus", "Web of Science", "Iná"], d.search.db)) + F("Dátum vyhľadávania", inp("search.date", d.search.date, "", "date")) + F("Počet výsledkov", inp("search.results", d.search.results, "napr. 1 240")) + "</div>" +
          F("Poznámky (filtre, úpravy reťazca, čo si zúžil alebo rozšíril)", ta("search.note", 3, "", d.search.note)) +
          '<p class="small mute">Splnené, keď reťazec obsahuje <code>AND</code> aj <code>OR</code>.</p>';
      };
      function srcCard(s, i) {
        var open = d.openSrc === s.id;
        var warn = MZ.apa.check(toPub(s));
        var ref = srcComplete(s) ? refHtml(d, s) : "(doplň autorov, rok a názov)";
        return '<details class="acc" data-sid="' + s.id + '"' + (open ? " open" : "") + "><summary>" + MZ.ic("chev", "chev") + "<span style=\"flex:1\">" + (i + 1) + ". " + U.esc(srcLabel(s)) + "</span>" + (isVerified(s) ? '<span class="badge ok">overené</span>' : '<span class="badge warn">neoverené</span>') + '</summary><div class="ab">' +
          '<div class="row">' + F("Typ zdroja", sel("sources." + i + ".type", [["article", "Článok v časopise"], ["report", "Správa alebo kniha"], ["dataset", "Dataset / štatistika"], ["web", "Webová stránka"]], s.type)) + F("Kde som ho našiel", sel("sources." + i + ".found", [""].concat(FOUND), s.found)) + "</div>" +
          '<div class="row">' + F("Autori", ta("sources." + i + ".authors", 3, "Priezvisko, Meno (každý na riadok)", s.authors), "Priezvisko, Meno") + F("Alebo inštitúcia ako autor", inp("sources." + i + ".org", s.org, "napr. Eurostat")) + "</div>" +
          '<div class="row">' + F("Rok", inp("sources." + i + ".year", s.year)) + F("Názov (sentence case)", inp("sources." + i + ".title", s.title)) + "</div>" +
          (s.type === "article" ? '<div class="row">' + F("Časopis", inp("sources." + i + ".journal", s.journal)) + F("Ročník", inp("sources." + i + ".volume", s.volume)) + F("Číslo", inp("sources." + i + ".issue", s.issue)) + F("Strany", inp("sources." + i + ".pages", s.pages)) + F("Číslo článku", inp("sources." + i + ".article", s.article)) + "</div>" : "") +
          (s.type === "report" || s.type === "dataset" ? '<div class="row">' + F("Vydavateľ", inp("sources." + i + ".publisher", s.publisher)) + F("Miesto vydania (ISO 690)", inp("sources." + i + ".place", s.place || "")) + "</div>" : "") +
          (s.type === "web" ? F("Názov webu", inp("sources." + i + ".site", s.site)) : "") +
          '<div class="row">' + F("DOI", inp("sources." + i + ".doi", s.doi, "10.xxxx/…")) + F("Odkaz (URL)", inp("sources." + i + ".url", s.url, "https://…")) + "</div>" +
          '<div class="out apa" style="margin-top:12px"><strong>Citácia (' + (d.refStyle === "apa" ? "APA 7" : "ISO 690") + "):</strong> " + ref + "</div>" +
          (warn.length && srcComplete(s) ? '<ul class="small mute">' + warn.map(function (w) { return "<li>" + U.esc(w) + "</li>"; }).join("") + "</ul>" : "") +
          '<div class="btn-row">' + (s.doi ? '<a class="btn sm" href="' + U.esc(MZ.apa.doiUrl(s.doi)) + '" target="_blank" rel="noopener noreferrer">' + MZ.ic("ext") + "Otvoriť DOI</a>" : "") + (s.url ? '<a class="btn sm" href="' + U.esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + MZ.ic("ext") + "Otvoriť odkaz</a>" : "") + '<button type="button" class="btn sm danger" data-a="src-rm" data-i="' + i + '">Odstrániť zdroj</button></div>' +
          '<label style="display:flex;gap:8px;margin-top:10px;font-weight:600"><input type="checkbox" data-pc="sources.' + i + '.use"' + (s.use ? " checked" : "") + ' style="width:18px;height:18px"> Zaradiť do zoznamu literatúry</label></div></details>';
      }
      P[4] = function () {
        var n = d.sources.filter(srcComplete).length;
        return "<h3>4. Zapíš nájdené zdroje</h3><p>Nájdi <strong>aspoň 3 relevantné odborné zdroje</strong> a zapíš ich údaje (ideálne zo záznamu v Crossrefe). Zapíš aj odkaz a DOI. Zatiaľ: <strong>" + n + " / 3</strong>.</p>" +
          '<div class="src-list">' + d.sources.map(srcCard).join("") + "</div>" +
          '<div class="btn-row"><button type="button" class="btn primary sm" data-a="src-add">' + MZ.ic("plus") + "Pridať zdroj</button></div>" +
          '<p class="small mute">Nástroje: <a href="#/modul/2">modul 2</a> (kde hľadať), <a href="#/modul/7">generátor citácií</a>. Zdroj sa započíta, keď má autora, rok a názov.</p>';
      };
      P[5] = function () {
        var rows = d.ai.rows;
        return "<h3>5. Použi aspoň jeden AI nástroj (ak môžeš) a zapíš ako</h3><p>Pozri vekové podmienky nástrojov v <a href=\"#/modul/4\">module 4</a>. Ak AI nepoužiješ (z dôvodu veku, školy alebo vlastného rozhodnutia), napíš prečo. Aj to je platný záznam.</p>" +
          F("Použil som AI?", sel("ai.mode", [["", "– vyber –"], ["yes", "Áno, použil som AI"], ["no", "Nie, nepoužil som AI"]], d.ai.mode)) +
          (d.ai.mode === "no" ? F("Prečo som AI nepoužil a čím som ju nahradil", ta("ai.reason", 3, "napr. mám 16 rokov, hľadal som v Google Scholar a Semantic Scholar", d.ai.reason)) : "") +
          (d.ai.mode === "yes" ? rows.map(function (r, i) {
            return '<div class="src-item" style="margin-top:12px"><div class="sb" style="padding:12px 16px"><div class="row">' + F("Nástroj", sel("ai.rows." + i + ".tool", ["", "ChatGPT", "Claude", "Perplexity", "Undermind", "Semantic Scholar (AI zhrnutia)", "Iný"], r.tool)) + F("Dátum", inp("ai.rows." + i + ".date", r.date, "", "date")) + F("Účel", sel("ai.rows." + i + ".purpose", ["", "návrh kľúčových slov", "vyhľadanie zdrojov", "vysvetlenie pojmu", "zhrnutie vloženého textu", "spätná väzba na text", "iné"], r.purpose)) + "</div>" +
              F("Prompt (stručne)", ta("ai.rows." + i + ".prompt", 2, "", r.prompt)) + F("Čo som overil a čo bolo nesprávne", ta("ai.rows." + i + ".checked", 3, "napr. 2 z 5 navrhnutých zdrojov sa v Crossrefe nenašli", r.checked)) + '<div class="btn-row"><button type="button" class="btn sm danger" data-a="ai-rm" data-i="' + i + '">Odstrániť záznam</button></div></div></div>';
          }).join("") + '<div class="btn-row"><button type="button" class="btn sm" data-a="ai-add">' + MZ.ic("plus") + "Pridať záznam o použití AI</button></div>" : "");
      };
      P[6] = function () {
        var list = d.sources.filter(srcComplete);
        if (!list.length) return "<h3>6. Over existenciu a dôveryhodnosť</h3><p>Najprv pridaj zdroje v kroku 4.</p>";
        return "<h3>6. Over existenciu a dôveryhodnosť zdrojov</h3><p>Pri každom zdroji: (1) over existenciu (názov v Google Scholar, DOI v Crossrefe) a (2) vyhodnoť 10 kritérií. Overené = existencia potvrdená <em>a</em> údaje zodpovedajú.</p>" +
          list.map(function (s) {
            var i = d.sources.indexOf(s), r = MZ.credit.score(s.cred);
            return '<details class="acc" data-sid="' + s.id + '"' + (d.openSrc === s.id ? " open" : "") + "><summary>" + MZ.ic("chev", "chev") + '<span style="flex:1">' + U.esc(srcLabel(s)) + "</span>" + (isVerified(s) ? '<span class="badge ok">existuje</span> ' : '<span class="badge warn">neoverené</span> ') + MZ.credit.badge(r) + '</summary><div class="ab">' +
              '<div class="row">' + F("Existencia zdroja", sel("sources." + i + ".exists", EXISTS, s.exists)) + F("Ako som to overil", inp("sources." + i + ".existsHow", s.existsHow, "napr. DOI v Crossrefe, názov v Google Scholar")) + "</div>" +
              '<label style="display:flex;gap:8px;font-weight:600"><input type="checkbox" data-pc="sources.' + i + '.match"' + (s.match ? " checked" : "") + ' style="width:18px;height:18px"> Údaje (autori, rok, časopis, DOI) zodpovedajú záznamu</label>' +
              '<h4>Desať kritérií</h4><div class="cred-form" data-sid="' + s.id + '"></div><div class="verdict ' + r.level + '"><div class="vt">' + U.esc(r.title) + "</div><p>" + U.esc(r.text) + "</p></div>" +
              F("Poznámka k dôveryhodnosti", ta("sources." + i + ".note", 2, "", s.note)) + "</div></details>";
          }).join("");
      };
      P[7] = function () {
        var list = d.sources.filter(srcComplete);
        if (!list.length) return "<h3>7. Záznamy</h3><p>Najprv pridaj zdroje v kroku 4.</p>";
        return "<h3>7. Vytvor stručný záznam z každého zdroja</h3><p>Použi šablónu z <a href=\"#/modul/6\">modulu 6</a>. Píš vlastnými slovami a rozlišuj, čo uvádzajú autori. Vyplň aspoň <strong>metodiku a hlavné zistenia</strong> pri 3 zdrojoch.</p>" +
          list.map(function (s) {
            var i = d.sources.indexOf(s);
            return '<details class="acc" data-sid="' + s.id + '"' + (d.openSrc === s.id ? " open" : "") + "><summary>" + MZ.ic("chev", "chev") + U.esc(srcLabel(s)) + '</summary><div class="ab">' + REC.map(function (r) { return F(r[1], ta("sources." + i + ".rec." + r[0], r[0] === "zistenia" ? 4 : 2, "", s.rec[r[0]] || "")); }).join("") + "</div></details>";
          }).join("");
      };
      P[8] = function () {
        var list = d.sources.filter(srcComplete);
        return "<h3>8. Vyber relevantné informácie</h3><p>Zapíš aspoň <strong>2 informácie</strong>, ktoré použiješ (parafráza, číslo alebo krátky citát). Pri každej uveď zdroj a miesto (strana alebo časť).</p>" +
          d.selections.map(function (x, i) {
            return '<div class="src-item" style="margin-top:12px"><div class="sb" style="padding:12px 16px"><div class="row">' + F("Zdroj", sel("selections." + i + ".src", [["", "– vyber –"]].concat(list.map(function (s) { return [s.id, srcLabel(s)]; })), x.src)) + F("Druh", sel("selections." + i + ".kind", [["parafraza", "Parafráza"], ["cislo", "Číslo / údaj"], ["citat", "Priamy citát"]], x.kind)) + F("Strana / časť", inp("selections." + i + ".page", x.page, "napr. s. 270 alebo Abstract")) + "</div>" +
              F("Informácia (vlastnými slovami, alebo doslovne v úvodzovkách)", ta("selections." + i + ".text", 3, "", x.text)) + '<div class="btn-row"><button type="button" class="btn sm danger" data-a="sel-rm" data-i="' + i + '">Odstrániť</button></div></div></div>';
          }).join("") + '<div class="btn-row"><button type="button" class="btn sm" data-a="sel-add">' + MZ.ic("plus") + "Pridať informáciu</button></div>";
      };
      P[9] = function () {
        var c = cited(d), um = unmatchedCites(d);
        var words = (d.paragraph.match(/[\p{L}\p{N}]+/gu) || []).length;
        return "<h3>9. Napíš vlastný odsek s aspoň dvoma zdrojmi</h3><p>Použi citácie v tvare <code>(Autor, rok)</code> alebo <code>Autor (rok)</code> a odsek zakonči <strong>vlastným záverom</strong> (označ ho). Píš sám, bez AI. Pozri <a href=\"#/modul/7\">modul 7</a>.</p>" +
          F("Môj odsek", ta("paragraph", 10, "Tvrdenie … (Autor, rok). … Z toho vyplýva (vlastný záver) …", d.paragraph)) +
          '<div class="para-info" aria-live="polite">' + paraInfo(c, um, words) + "</div>";
      };
      function paraInfo(c, um, words) {
        var n = Object.keys(c).length;
        var list = d.sources.filter(srcComplete);
        return '<div class="verdict ' + (n >= 2 && !um.length ? "green" : n >= 1 ? "amber" : "grey") + '"><div class="vt">Citované zdroje: ' + n + " (potrebuješ aspoň 2) · slov: " + words + "</div><ul>" +
          list.map(function (s) { return "<li>" + (c[s.id] ? "✓ " : "✗ ") + U.esc(srcLabel(s)) + (c[s.id] ? "" : " – v odseku nenájdený (autor a rok pri sebe)") + "</li>"; }).join("") + "</ul>" +
          (um.length ? '<p><strong>Citácie, ktoré nie sú medzi tvojimi zdrojmi:</strong> ' + U.esc(um.join("; ")) + ". Pridaj zdroj v kroku 4 alebo uprav citáciu.</p>" : "") +
          (/vlastn(ý|y) záver|z toho vyplýva|môj záver/i.test(d.paragraph) ? "<p>Našiel som označený vlastný záver. Výborne.</p>" : "<p>Neviem nájsť označený vlastný záver (napr. „Z toho vyplýva (vlastný záver)…“).</p>") + "</div>";
      }
      P[10] = function () {
        var refs = sortedRefs(d), c = cited(d);
        var notCited = refs.filter(function (s) { return !c[s.id]; });
        return "<h3>10. Zoznam použitej literatúry</h3><p>Zoznam sa vygeneruje zo zdrojov, ktoré máš v odseku alebo zaradené do zoznamu, <strong>abecedne</strong>. Vyber normu podľa pokynov svojej školy a <strong>zoznam skontroluj</strong> proti Crossrefu a vzoru školy.</p>" + F("Norma citovania", sel("refStyle", [["iso", "ISO 690 (slovenské školy)"], ["apa", "APA 7"]], d.refStyle)) +
          (refs.length ? '<div class="out apa" id="' + uid + 'refs">' + refs.map(function (s) { return "<p style=\"margin:0 0 8px\">" + refHtml(d, s) + "</p>"; }).join("") + "</div>" : "<p>Zatiaľ nemáš žiadny úplný zdroj.</p>") +
          (notCited.length ? '<div class="callout warn" style="margin-top:12px">' + MZ.ic("alert") + "<div>Zdroje v zozname, ktoré nie sú v odseku: " + U.esc(notCited.map(srcLabel).join("; ")) + ". Do zoznamu patria len zdroje použité v texte.</div></div>" : "") +
          (d.sources.some(function (s) { return !isVerified(s) && srcComplete(s); }) ? '<div class="callout bad" style="margin-top:12px">' + MZ.ic("alert") + "<div>Niektoré zdroje nemajú potvrdenú existenciu (krok 6). Nepoužívaj ich, kým ich neoveríš.</div></div>" : "") +
          '<div class="btn-row"><button type="button" class="btn primary sm" data-a="copy-refs">' + MZ.ic("copy") + 'Kopírovať zoznam</button><button type="button" class="btn accent sm" data-a="summary">' + MZ.ic("doc") + "Zobraziť rešeršný prehľad</button></div>";
      };

      function renderPanel() {
        panel.innerHTML = P[d.step]();
        /* formuláre kritérií (krok 6) */
        panel.querySelectorAll(".cred-form").forEach(function (host) {
          var s = d.sources.filter(function (x) { return x.id === host.getAttribute("data-sid"); })[0];
          MZ.credit.renderForm(host, s.cred, function () { persist(); var r = MZ.credit.score(s.cred); var v = host.parentNode.querySelector(".verdict"); v.className = "verdict " + r.level; v.innerHTML = '<div class="vt">' + U.esc(r.title) + "</div><p>" + U.esc(r.text) + "</p>"; var sm = host.closest("details").querySelector("summary .badge:last-child"); if (sm) sm.outerHTML = MZ.credit.badge(r); updateSteps(); });
        });
        updateSteps();
      }
      function go(n) { d.step = Math.max(1, Math.min(10, n)); persist(); renderPanel(); el.scrollIntoView({ behavior: "smooth", block: "start" }); }

      /* --- súhrn (rešeršný prehľad) --- */
      function summaryHtml() {
        var c = cited(d), done = stepDone(d);
        var refs = sortedRefs(d);
        function bl(t) { return t && t.trim() ? U.esc(t).replace(/\n/g, "<br>") : '<span class="mute">(nevyplnené)</span>'; }
        var h = '<div class="summary-doc"><h3>Rešeršný prehľad</h3><p class="small mute">Vytvorené: ' + new Date().toLocaleDateString("sk-SK") + " · splnené kroky: " + done.filter(Boolean).length + "/10</p>" +
          "<h3>1. Výskumná otázka</h3><p>" + bl(d.question.text) + "</p>" +
          "<h3>2. Kľúčové slová</h3><ul>" + d.keywords.filter(function (k) { return k.concept || k.variants; }).map(function (k) { return "<li><strong>" + U.esc(k.concept) + ":</strong> " + U.esc(k.variants) + "</li>"; }).join("") + "</ul>" +
          "<h3>3. Vyhľadávací reťazec</h3><p><code>" + U.esc(d.search.string || "(nevyplnené)") + "</code></p><p class=\"small\">Databáza: " + U.esc(d.search.db || "–") + " · dátum: " + U.esc(d.search.date || "–") + " · výsledkov: " + U.esc(d.search.results || "–") + "</p>" + (d.search.note ? "<p>" + bl(d.search.note) + "</p>" : "") +
          "<h3>4 – 6. Zdroje a ich overenie</h3>" +
          '<div class="tbl-wrap"><table><thead><tr><th>#</th><th>Zdroj</th><th>Nájdené cez</th><th>Existencia</th><th>Dôveryhodnosť</th></tr></thead><tbody>' +
          d.sources.filter(srcComplete).map(function (s, i) { var r = MZ.credit.score(s.cred); var ex = EXISTS.filter(function (e) { return e[0] === s.exists; })[0]; return "<tr><td>" + (i + 1) + "</td><td>" + refHtml(d, s) + "</td><td>" + U.esc(s.found || "–") + "</td><td>" + U.esc((ex && ex[0] ? ex[1] : "neoverené") + (s.match ? "; údaje sedia" : "")) + "</td><td>" + U.esc(r.title) + (r.answered ? " (" + Math.round(r.score * 100) + " %)" : "") + "</td></tr>"; }).join("") + "</tbody></table></div>" +
          "<h3>5. Použitie AI</h3>" + (d.ai.mode === "no" ? "<p>AI som nepoužil(a). " + bl(d.ai.reason) + "</p>" : d.ai.mode === "yes" ? "<ul>" + d.ai.rows.map(function (r) { return "<li><strong>" + U.esc(r.tool || "(nástroj)") + "</strong>" + (r.date ? ", " + U.esc(r.date) : "") + " – " + U.esc(r.purpose || "") + (r.checked ? ". Čo som overil: " + U.esc(r.checked) : "") + "</li>"; }).join("") + "</ul>" : "<p>(nevyplnené)</p>") +
          "<h3>7. Záznamy o zdrojoch</h3>" + d.sources.filter(srcComplete).map(function (s) { return "<h4>" + U.esc(srcLabel(s)) + "</h4><ul>" + REC.map(function (r) { return s.rec[r[0]] ? "<li><strong>" + r[1] + ":</strong> " + U.esc(s.rec[r[0]]) + "</li>" : ""; }).join("") + "</ul>"; }).join("") +
          "<h3>8. Vybrané informácie</h3><ol>" + d.selections.filter(function (x) { return x.text.trim(); }).map(function (x) { var s = d.sources.filter(function (y) { return y.id === x.src; })[0]; return "<li>" + U.esc(x.text) + " <em>(" + U.esc(s ? srcLabel(s) : "zdroj neurčený") + (x.page ? ", " + U.esc(x.page) : "") + ")</em></li>"; }).join("") + "</ol>" +
          "<h3>9. Vlastný odsek</h3><p>" + bl(d.paragraph) + "</p>" +
          '<h3>10. Zoznam literatúry</h3><div class="refs">' + refs.map(function (s) { return "<p>" + refHtml(d, s) + "</p>"; }).join("") + "</div></div>";
        return h;
      }
      var overlay = null;
      function showSummary() {
        var wrap = document.createElement("div");
        wrap.innerHTML = '<div class="ws-bar" style="margin-top:0"><button type="button" class="btn sm" data-a="back">← Späť na pracovnú plochu</button><span class="sp"></span><button type="button" class="btn primary sm" data-a="print-sum">' + MZ.ic("print") + "Vytlačiť prehľad</button></div>" + summaryHtml();
        overlay = wrap;
        panel.innerHTML = ""; panel.appendChild(wrap);
        wrap.addEventListener("click", function (e) {
          var b = e.target.closest("[data-a]");
          if (!b) return;
          if (b.getAttribute("data-a") === "back") { overlay = null; renderPanel(); }
          if (b.getAttribute("data-a") === "print-sum") U.printNode(wrap.querySelector(".summary-doc"), "Rešeršný prehľad");
        });
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }

      /* --- udalosti --- */
      el.addEventListener("input", function (e) {
        var t = e.target;
        if (t.hasAttribute("data-p")) {
          setPath(t.getAttribute("data-p"), t.value);
          persist();
          if (t.getAttribute("data-p") === "paragraph") { var pi = panel.querySelector(".para-info"); if (pi) pi.innerHTML = paraInfo(cited(d), unmatchedCites(d), (d.paragraph.match(/[\p{L}\p{N}]+/gu) || []).length); }
          if (/^sources\.\d+\.(authors|org|year|title|journal|volume|issue|pages|article|publisher|site|doi|url)$/.test(t.getAttribute("data-p"))) {
            var det = t.closest("details"); if (det) { d.openSrc = det.getAttribute("data-sid"); var i = +t.getAttribute("data-p").split(".")[1]; var s = d.sources[i]; det.querySelector("summary > span").textContent = (i + 1) + ". " + srcLabel(s); var out = det.querySelector(".out"); if (out) out.innerHTML = "<strong>Citácia (" + (d.refStyle === "apa" ? "APA 7" : "ISO 690") + "):</strong> " + (srcComplete(s) ? refHtml(d, s) : "(doplň autorov, rok a názov)"); }
          }
          updateSteps();
        } 
      });
      el.addEventListener("change", function (e) {
        var t = e.target;
        if (t.hasAttribute("data-qc")) { d.question.checks[+t.getAttribute("data-qc")] = t.checked; persist(); updateSteps(); return; }
        if (t.hasAttribute("data-pc")) { setPath(t.getAttribute("data-pc"), t.checked); persist(); renderPanel(); return; }
        if (t.matches("[data-p]") && t.tagName === "SELECT") {
          setPath(t.getAttribute("data-p"), t.value); persist();
          var p = t.getAttribute("data-p");
          if (/^(ai\.mode|refStyle|sources\.\d+\.(type|exists))$/.test(p)) { var det = t.closest("details"); if (det) d.openSrc = det.getAttribute("data-sid"); renderPanel(); } else updateSteps();
        } else if (t.type === "file") {
          var f = t.files[0]; if (!f) return;
          var rd = new FileReader();
          rd.onload = function () { try { var obj = JSON.parse(rd.result); if (!obj || obj.v !== 1) throw new Error("bad"); d = Object.assign(blank(), obj); persist(); MZ.workshopData.save(d); renderPanel(); U.toast("Import hotový"); } catch (err) { U.toast("Import zlyhal: súbor nie je platný export z tejto pracovnej plochy"); } };
          rd.readAsText(f); t.value = "";
        }
      });
      el.addEventListener("click", function (e) {
        var st = e.target.closest("[data-step]");
        if (st) return go(+st.getAttribute("data-step"));
        var b = e.target.closest("[data-a]");
        if (!b) return;
        var a = b.getAttribute("data-a"), i = +b.getAttribute("data-i");
        if (a === "prev") go(d.step - 1);
        else if (a === "next") go(d.step + 1);
        else if (a === "summary") showSummary();
        else if (a === "kw-add") { d.keywords.push({ concept: "", variants: "" }); persist(); renderPanel(); }
        else if (a === "kw-rm") { d.keywords.splice(i, 1); if (!d.keywords.length) d.keywords.push({ concept: "", variants: "" }); persist(); renderPanel(); }
        else if (a === "gen-chain") {
          var st2 = { groups: d.keywords.filter(function (k) { return k.variants.trim(); }).map(function (k) { return { label: k.concept, variants: k.variants }; }), exclude: "" };
          if (st2.groups.length < 1) return U.toast("Najprv vyplň kľúčové slová v kroku 2");
          d.search.string = MZ.searchBuild(st2).gen; persist(); renderPanel();
        }
        else if (a === "src-add") { var ns = newSource(); d.sources.push(ns); d.openSrc = ns.id; persist(); renderPanel(); }
        else if (a === "src-rm") { if (!window.confirm("Odstrániť tento zdroj aj s jeho záznamami?")) return; var id = d.sources[i].id; d.sources.splice(i, 1); d.selections.forEach(function (x) { if (x.src === id) x.src = ""; }); persist(); renderPanel(); }
        else if (a === "ai-add") { d.ai.rows.push({ tool: "", date: U.today(), purpose: "", prompt: "", checked: "" }); persist(); renderPanel(); }
        else if (a === "ai-rm") { d.ai.rows.splice(i, 1); persist(); renderPanel(); }
        else if (a === "sel-add") { d.selections.push({ src: "", kind: "parafraza", page: "", text: "" }); persist(); renderPanel(); }
        else if (a === "sel-rm") { d.selections.splice(i, 1); persist(); renderPanel(); }
        else if (a === "copy-refs") { var node = el.querySelector("#" + uid + "refs"); if (node) U.copyText(node.innerText.replace(/\n{2,}/g, "\n")).then(function (ok) { U.toast(ok ? "Zoznam skopírovaný" : "Kopírovanie sa nepodarilo"); }); }
        else if (a === "csv") { U.download("zdroje-workshop-" + U.today() + ".csv", csv(d), "text/csv"); }
        else if (a === "json") { U.download("workshop-" + U.today() + ".json", JSON.stringify(d, null, 2), "application/json"); }
        else if (a === "import") el.querySelector('input[type=file]').click();
        else if (a === "sample") {
          if (d.sources.length && !window.confirm("Načítaním ukážky sa prepíšu aktuálne údaje v pracovnej ploche. Pokračovať? (Odporúčame najprv exportovať JSON.)")) return;
          d = sampleData(); persist(); MZ.workshopData.save(d); renderPanel(); U.toast("Ukážka načítaná");
        }
        else if (a === "reset") {
          if (!window.confirm("Naozaj vymazať všetky údaje pracovnej plochy? Túto akciu nemožno vrátiť (ak nemáš export JSON).")) return;
          d = blank(); MZ.workshopData.save(d); renderPanel(); U.toast("Pracovná plocha vymazaná");
        }
      });
      renderPanel();
    },
  };

  /* ukážková pracovná plocha: len overené zdroje z pubs.js */
  function sampleData() {
    var d = blank();
    d.step = 1;
    d.question.text = "Aké prínosy a riziká prináša využitie generatívnej AI pri vzdelávaní zamestnancov?";
    d.question.checks = [true, true, true, true];
    d.keywords = [{ concept: "umelá inteligencia", variants: '"artificial intelligence", "generative AI"' }, { concept: "vzdelávanie zamestnancov", variants: '"workplace learning", "employee training"' }];
    d.search = { string: '("artificial intelligence" OR "generative AI") AND ("workplace learning" OR "employee training")', db: "Google Scholar", date: U.today(), results: "(doplň po vyhľadávaní)", note: "Ukážka: reťazec zo zadania zjednodušený na dve synonymá v každej skupine." };
    function fromPub(id, found, cred, rec) {
      var p = MZ.pub(id), s = newSource();
      s.type = p.type; s.org = p.authors.length === 1 && p.authors[0].org ? p.authors[0].org : "";
      s.authors = s.org ? "" : p.authors.map(function (a) { return a.f + ", " + a.g; }).join("\n");
      s.year = String(p.year); s.title = p.title; s.journal = p.journal || ""; s.volume = p.volume || ""; s.issue = p.issue || ""; s.pages = p.pages || ""; s.article = p.article || ""; s.publisher = p.publisher || "";
      s.doi = p.doi; s.found = found; s.exists = "crossref"; s.existsHow = "DOI overený v Crossrefe 27. 11. 2026 (názov, autori, rok, časopis, strany sedia)"; s.match = true; s.cred = cred; s.rec = rec;
      return s;
    }
    d.sources = [
      fromPub("callari2025", "Google Scholar", { autor: "u", vydavatel: "y", casopis: "p", rok: "y", doi: "y", metodika: "y", citacie: "u", objektivita: "p", relevantnost: "y", transparentnost: "u" }, { otazka: "Preskúmať vnímanie zamestnancov a ich skúsenosti s dopadom generatívnych AI nástrojov (Microsoft 365 Copilot) na individuálne a kolektívne učenie.", metodika: "Prieskum s otvorenými a výberovými otázkami; analyzované boli kvalitatívne odpovede reflexívnou tematickou analýzou.", vzorka: "357 respondentov z nadnárodnej spoločnosti.", zistenia: "Štyri témy: podpora úloh, zmysluplná práca, organizačná kultúra a organizačná socializácia (abstrakt).", limity: "Z abstraktu nezistené; treba otvoriť plný text.", relevantnost: "Vysoká: priamo o AI a učení zamestnancov. Pozor: jedna firma a jeden nástroj." }),
      fromPub("zawacki2019", "Semantic Scholar", { autor: "u", vydavatel: "y", casopis: "p", rok: "p", doi: "y", metodika: "y", citacie: "u", objektivita: "u", relevantnost: "p", transparentnost: "u" }, { otazka: "Prehľad výskumu aplikácií AI vo vysokoškolskom vzdelávaní.", metodika: "Systematický prehľad podľa explicitných kritérií; 146 zahrnutých článkov z 2 656 identifikovaných (2007 – 2018).", vzorka: "146 článkov.", zistenia: "Štyri oblasti využitia: profilovanie a predikcia, hodnotenie, adaptívne systémy a personalizácia, inteligentné tutorské systémy. Chýba kritická reflexia rizík.", limity: "Nezistené z abstraktu.", relevantnost: "Čiastočná: vysoké školy a obdobie pred generatívnou AI." }),
      fromPub("walters2023", "Odporúčanie AI", { autor: "u", vydavatel: "y", casopis: "p", rok: "y", doi: "y", metodika: "y", citacie: "u", objektivita: "p", relevantnost: "y", transparentnost: "u" }, { otazka: "Zistiť, ako často ChatGPT vymýšľa bibliografické citácie.", metodika: "ChatGPT-3.5 a ChatGPT-4 napísali krátke literárne prehľady na 42 témach; autori hľadali citácie v databázach a na webe.", vzorka: "84 prác, 636 citácií.", zistenia: "Vymyslených 55 % (GPT-3.5) a 18 % (GPT-4); podstatné chyby u skutočných citácií 43 % a 24 %.", limity: "Z abstraktu nezistené.", relevantnost: "Vysoká: overovanie citácií od AI." }),
    ];
    d.ai = { mode: "yes", reason: "", rows: [{ tool: "Claude", date: U.today(), purpose: "návrh kľúčových slov", prompt: "Prompt „Kľúčové slová, synonymá a odborné výrazy“ (modul 4)", checked: "UKÁŽKA: pojmy som otestoval v Google Scholar. Zdroj Walters & Wilder (2023) bol navrhnutý AI a overený v Crossrefe." }] };
    d.selections = [
      { src: d.sources[0].id, kind: "parafraza", page: "Abstract", text: "Štúdia na vzorke 357 zamestnancov ukázala témy: podpora úloh, zmysluplná práca, organizačná kultúra a socializácia." },
      { src: d.sources[2].id, kind: "cislo", page: "Abstract", text: "Vymyslených bolo 55 % citácií od ChatGPT-3.5 a 18 % od GPT-4." },
    ];
    d.paragraph = "Využívanie generatívnej AI pri učení zamestnancov skúmajú zatiaľ len prvé štúdie. Callari a Puppione (2025) na základe odpovedí 357 zamestnancov nadnárodnej spoločnosti opísali, že nástroj Microsoft 365 Copilot podporuje plnenie úloh aj neformálne učenie a že dôležitú úlohu zohráva aj organizačná kultúra. Prehľad výskumu AI vo vysokoškolskom vzdelávaní z rokov 2007 – 2018 zároveň poukázal na takmer chýbajúcu kritickú reflexiu výziev a rizík (Zawacki-Richter et al., 2019). Riziká pritom nie sú len teoretické: v štúdii Walters a Wilder (2023) bolo vymyslených 55 % citácií od ChatGPT-3.5 a 18 % od GPT-4. Z toho vyplýva (vlastný záver), že pri využívaní AI vo firemnom vzdelávaní je potrebné výstupy systematicky overovať.";
    return d;
  }
  MZ._wsInternals = { cited: cited, unmatchedCites: unmatchedCites, sortedRefs: sortedRefs, toPub: toPub, csv: csv, stepDone: stepDone, sampleData: sampleData, blank: blank };
})();
