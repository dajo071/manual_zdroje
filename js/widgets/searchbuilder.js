/* Generátor vyhľadávacieho reťazca (modul 3). Skladá skupiny pojmov (OR v skupine, AND medzi skupinami)
   a zapíše ich v syntaxi vybraných databáz. Zápis pre Scopus a OpenAlex vychádza z oficiálnej dokumentácie;
   Web of Science a Google Scholar sú označené ako overenie pre používateľa. */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var U = MZ.util;
  var EXAMPLE = {
    groups: [
      { label: "umelá inteligencia", variants: '"artificial intelligence", "generative AI"' },
      { label: "vzdelávanie zamestnancov", variants: '"employee training", "workplace learning", "skills development"' },
      { label: "", variants: "" },
    ],
    exclude: "",
  };
  var SYSTEMS = [
    { id: "gen", label: "Všeobecný zápis", note: "Logika dotazu: skopíruj do databázy, ktorá podporuje operátory AND / OR / NOT." },
    { id: "scopus", label: "Scopus", note: "Pole `TITLE-ABS-KEY`; vylúčenie sa píše `AND NOT` (dokumentácia Elsevier)." },
    { id: "wos", label: "Web of Science", note: "Pole `TS=` (téma). **Over syntax v nápovede databázy** – nebola overená z oficiálnych zdrojov." },
    { id: "oa", label: "OpenAlex", note: "Operátory `AND`, `OR`, `NOT` VEĽKÝMI písmenami; zátvorky a úvodzovky podľa oficiálnej dokumentácie." },
    { id: "gs", label: "Google Scholar", note: "Zátvorky nie sú oficiálne dokumentované, preto sa dotaz rozloží na jednoduchšie riadky. Medzera = AND. Spúšťaj ich postupne." },
  ];

  function norm(s) {
    return String(s || "").replace(/[“”„‟«»]/g, '"').replace(/[‘’‚]/g, "'");
  }
  function splitVariants(s) {
    s = norm(s);
    var out = [], cur = "", inQ = false;
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (c === '"') { inQ = !inQ; cur += c; }
      else if ((c === "," || c === ";" || c === "\n") && !inQ) { out.push(cur); cur = ""; }
      else cur += c;
    }
    out.push(cur);
    return out.map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function phrase(v) {
    if (/^".*"$/.test(v)) return v;
    v = v.replace(/"/g, "");
    return /\s/.test(v) ? '"' + v + '"' : v;
  }
  function build(state) {
    var groups = state.groups.map(function (g) { return { label: g.label, v: splitVariants(g.variants).map(phrase) }; }).filter(function (g) { return g.v.length; });
    var ex = splitVariants(state.exclude).map(phrase);
    function gexpr(g) { return g.v.length === 1 ? g.v[0] : "(" + g.v.join(" OR ") + ")"; }
    var core = groups.map(gexpr).join(" AND ");
    var exGen = ex.length ? " NOT " + (ex.length === 1 ? ex[0] : "(" + ex.join(" OR ") + ")") : "";
    var exScopus = ex.length ? " AND NOT " + (ex.length === 1 ? ex[0] : "(" + ex.join(" OR ") + ")") : "";
    var res = { groups: groups, core: core };
    res.gen = core ? core + exGen : "";
    res.scopus = core ? "TITLE-ABS-KEY(" + core + ")" + (ex.length ? " AND NOT TITLE-ABS-KEY(" + (ex.length === 1 ? ex[0] : "(" + ex.join(" OR ") + ")") + ")" : "") : "";
    res.wos = core ? "TS=(" + core + exGen + ")" : "";
    res.oa = core ? core + exGen : "";
    /* Google Scholar: kombinácie prvých 2 variantov každej skupiny, max 8 riadkov */
    var combos = [[]];
    groups.forEach(function (g) {
      var next = [];
      combos.forEach(function (c) { g.v.slice(0, 2).forEach(function (v) { next.push(c.concat([v])); }); });
      combos = next;
    });
    var lines = combos.slice(0, 8).map(function (c) { return c.join(" ") + ex.map(function (e) { return " -" + e; }).join(""); });
    res.gs = core ? lines.join("\n") + (combos.length > 8 ? "\n… (ďalšie kombinácie vynechané)" : "") : "";
    res.exScopus = exScopus;
    return res;
  }
  function tips(state, b) {
    var t = [];
    var raw = state.groups.map(function (g) { return g.variants; }).join(" ") + " " + state.exclude;
    if (/[“”„‟]/.test(raw)) t.push(["info", "Našiel som „obojstranné“ úvodzovky a nahradil som ich rovnými (`\"`)."]);
    if ((norm(raw).match(/"/g) || []).length % 2) t.push(["warn", "Máš nepárny počet úvodzoviek. Skontroluj, že každá fráza je uzavretá."]);
    if (b.groups.length === 0) { t.push(["warn", "Zatiaľ si nezadal žiadne pojmy."]); return t; }
    if (b.groups.length === 1) t.push(["info", "Máš len jednu skupinu pojmov: výsledkov bude veľa. Pridaj druhú skupinu (spojí sa cez `AND`) a zúžiš ich."]);
    b.groups.forEach(function (g, i) { if (g.v.length === 1) t.push(["info", "Skupina " + (i + 1) + " má len jeden variant. Pridaj synonymum alebo príbuzný odborný výraz (spojí sa cez `OR`)."]); });
    if (/[áäčďéíĺľňóôŕšťúýž]/i.test(raw)) t.push(["warn", "Niektoré pojmy obsahujú slovenské znaky. Odborné databázy očakávajú hlavne **anglické** výrazy (modul 3). Pri slovenskej téme to môže byť zámer."]);
    var total = b.groups.reduce(function (s, g) { return s + g.v.length; }, 0);
    if (total > 14) t.push(["info", "Reťazec je dlhý (" + total + " variantov). Pri problémoch skús znížiť počet synoným na najpresnejšie."]);
    if (state.exclude.trim()) t.push(["warn", "Pozor na `NOT`: vylúčením pojmu môžeš vyhodiť aj relevantné články."]);
    if (t.length === 0) t.push(["tip", "Vyzerá to dobre. Otestuj reťazec v databáze, pozri prvých 10 výsledkov a podľa potreby ho zúž alebo rozšír."]);
    return t;
  }

  MZ.searchBuild = build;
  MZ.widgets.searchBuilder = {
    title: "Generátor vyhľadávacieho reťazca", icon: "search",
    printHtml: function () {
      return '<div class="widget"><div class="wh">Generátor vyhľadávacieho reťazca</div><div class="wb"><p>Interaktívny nástroj je dostupný vo web verzii.</p><p>Vzorový reťazec: <code>("artificial intelligence" OR "generative AI") AND ("employee training" OR "workplace learning" OR "skills development")</code></p></div></div>';
    },
    mount: function (el) {
      var state = MZ.store.get("sb.state", null) || JSON.parse(JSON.stringify({ groups: [{ label: "", variants: "" }, { label: "", variants: "" }, { label: "", variants: "" }], exclude: "" }));
      var sys = MZ.store.get("sb.sys", "gen");
      var id = "sb" + Math.random().toString(36).slice(2, 7);
      el.innerHTML =
        '<p>Zadaj 2 až 3 skupiny pojmov. Do každej napíš **varianty oddelené čiarkou** (synonymá, anglické výrazy). Frázy z viacerých slov nemusíš dávať do úvodzoviek, doplním ich.</p>'.replace(/\*\*([^*]+)\*\*/, "<strong>$1</strong>") +
        state.groups.map(function (g, i) {
          return '<div class="row" style="margin-top:12px"><div class="f"><label for="' + id + 'l' + i + '">Skupina ' + (i + 1) + (i < 2 ? "" : " (nepovinná)") + ': pojem slovensky <span class="hint">(pre teba)</span></label><input type="text" id="' + id + 'l' + i + '" data-g="' + i + '" data-k="label" value="' + U.esc(g.label) + '" placeholder="napr. umelá inteligencia"></div>' +
            '<div class="f"><label for="' + id + 'v' + i + '">Varianty anglicky <span class="hint">(oddeľ čiarkou)</span></label><input type="text" id="' + id + 'v' + i + '" data-g="' + i + '" data-k="variants" value="' + U.esc(g.variants) + '" placeholder="napr. artificial intelligence, generative AI"></div></div>';
        }).join("") +
        '<div class="f"><label for="' + id + 'x">Vylúčiť pojmy (NOT) <span class="hint">(nepovinné, používaj opatrne)</span></label><input type="text" id="' + id + 'x" data-x="1" value="' + U.esc(state.exclude) + '"></div>' +
        '<div class="btn-row"><button type="button" class="btn sm" data-act="example">Vložiť ukážku zo zadania</button><button type="button" class="btn sm danger" data-act="clear">Vymazať</button></div>' +
        '<div class="tabs" role="tablist" aria-label="Syntax databázy">' + SYSTEMS.map(function (s) { return '<button type="button" role="tab" data-sys="' + s.id + '" aria-selected="' + (s.id === sys) + '">' + s.label + "</button>"; }).join("") + "</div>" +
        '<p class="small mute sb-note" style="margin-top:10px"></p><div class="out sb-out" tabindex="0" aria-live="polite"></div>' +
        '<div class="btn-row"><button type="button" class="btn primary sm" data-act="copy-out">' + MZ.ic("copy") + 'Kopírovať reťazec</button><button type="button" class="btn sm" data-act="to-ws">' + MZ.ic("plus") + 'Použiť v pracovnej ploche (modul 9)</button></div>' +
        '<div class="sb-tips" aria-live="polite"></div>';
      var out = el.querySelector(".sb-out"), note = el.querySelector(".sb-note"), tipsEl = el.querySelector(".sb-tips");
      function render() {
        var b = build(state);
        var s = SYSTEMS.filter(function (x) { return x.id === sys; })[0];
        out.textContent = b[sys] || "(zatiaľ prázdne: zadaj pojmy vyššie)";
        note.innerHTML = U.inl(s.note);
        el.querySelectorAll("[data-sys]").forEach(function (t) { t.setAttribute("aria-selected", t.getAttribute("data-sys") === sys); });
        tipsEl.innerHTML = tips(state, b).map(function (t) { return '<div class="callout ' + (t[0] === "warn" ? "warn" : t[0] === "tip" ? "tip" : "info") + '" style="margin-top:10px">' + MZ.ic(t[0] === "warn" ? "alert" : t[0] === "tip" ? "bulb" : "info") + "<div>" + U.inl(t[1]) + "</div></div>"; }).join("");
        MZ.store.set("sb.state", state);
        MZ.store.set("sb.sys", sys);
        MZ._lastChain = b.gen;
      }
      el.addEventListener("input", function (e) {
        var t = e.target;
        if (t.hasAttribute("data-g")) state.groups[+t.getAttribute("data-g")][t.getAttribute("data-k")] = t.value;
        else if (t.hasAttribute("data-x")) state.exclude = t.value;
        else return;
        render();
      });
      el.addEventListener("click", function (e) {
        var tab = e.target.closest("[data-sys]");
        if (tab) { sys = tab.getAttribute("data-sys"); render(); return; }
        var act = e.target.closest("[data-act]");
        if (!act) return;
        var a = act.getAttribute("data-act");
        if (a === "example") {
          state = JSON.parse(JSON.stringify(EXAMPLE));
          el.querySelectorAll("input[data-g]").forEach(function (inp) { inp.value = state.groups[+inp.getAttribute("data-g")][inp.getAttribute("data-k")]; });
          el.querySelector("[data-x]").value = "";
          render();
        } else if (a === "clear") {
          state = { groups: [{ label: "", variants: "" }, { label: "", variants: "" }, { label: "", variants: "" }], exclude: "" };
          el.querySelectorAll("input[data-g]").forEach(function (inp) { inp.value = ""; });
          el.querySelector("[data-x]").value = "";
          render();
        } else if (a === "copy-out") {
          var txt = out.textContent;
          if (!build(state).core) return U.toast("Najprv zadaj pojmy");
          U.copyText(txt).then(function (ok) { U.toast(ok ? "Reťazec skopírovaný" : "Kopírovanie sa nepodarilo, označ text a skopíruj ho ručne"); });
        } else if (a === "to-ws") {
          var b = build(state);
          if (!b.core) return U.toast("Najprv zadaj pojmy");
          MZ.workshopData.patch({ search: { string: b.gen, db: "Všeobecný zápis", groups: b.groups.map(function (g) { return g.label || g.v[0]; }) } });
          U.toast("Reťazec uložený do pracovnej plochy");
        }
      });
      render();
    },
  };
})();
