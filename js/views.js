/* Zobrazenia mimo modulov: úvodná stránka, úvod, pomôcky, slovník, použité zdroje. */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var U = MZ.util, S = MZ.store;

  var FLOW_DESC = {
    1: "typy zdrojov a ich kvalita", 2: "databázy a oficiálne štatistiky", 3: "kľúčové slová, AND/OR/NOT", 4: "AI nástroje a prompty",
    5: "10 kritérií kontroly", 6: "ako čítať odborný článok", 7: "parafráza a APA 7", 8: "čo smie a nesmie AI",
    9: "celý proces na jednej téme", 10: "18 otázok s vysvetlením",
  };
  function status(id) {
    var p = S.get("progress", {})[id] || {};
    return p.done ? "done" : p.seen ? "seen" : "new";
  }
  var STATUS_TXT = { done: "Dokončené", seen: "Rozpracované", new: "Nezačaté" };

  function linkStatus(u) {
    var st = (MZ.linkStatus || {})[u];
    if (!st) return '<span class="st">Odkaz zatiaľ nebol automaticky skontrolovaný.</span>';
    var d = st.date || "";
    if (st.state === "ok") return '<span class="st">✓ Odkaz funguje (HTTP ' + st.code + ", kontrola " + U.esc(d) + ").</span>";
    if (st.state === "bot") return '<span class="st">⚠ Server blokuje automatické nástroje (HTTP ' + st.code + ", kontrola " + U.esc(d) + "); v prehliadači by mal fungovať.</span>";
    if (st.state === "net") return '<span class="st">⚠ Z overovacieho prostredia nebol server dostupný (kontrola ' + U.esc(d) + '); skontroluj v prehliadači.</span>';
    return '<span class="st">✗ Kontrola ' + U.esc(d) + " zlyhala (" + U.esc(String(st.code)) + "). Over odkaz ručne.</span>";
  }

  MZ.views = {
    home: function () {
      var prog = S.get("progress", {});
      var next = MZ.modules.filter(function (m) { return !(prog[m.id] || {}).done; })[0];
      var anyStarted = Object.keys(prog).length > 0;
      var h = '<div class="hero"><div class="hero-art" aria-hidden="true">' + MZ.diagrams.hero() + '</div><div class="eyebrow">Vzdelávací manuál · UNIZA · ŽSK · stredné školy</div><h1>' + U.esc(MZ.meta.title) + '</h1><p class="sub">' + U.esc(MZ.meta.subtitle) + '</p><p class="org">' + U.esc(MZ.meta.org) + "</p>" +
        '<div class="btn-row"><a class="btn accent" href="#/modul/' + (next ? next.id : 1) + '">' + MZ.ic("chev") + (anyStarted && next ? "Pokračovať: modul " + next.id : "Začať s modulom 1") + '</a><a class="btn on-dark" href="#/uvod">Ako manuál používať</a><a class="btn on-dark" href="tlac.html" target="_blank" rel="noopener">' + MZ.ic("print") + "Tlač celého manuálu</a></div></div>";
      h += '<div class="page"><h2 style="margin-top:var(--s5)">Čo po absolvovaní dokážeš</h2><ul class="learn-list" style="margin-top:var(--s2)">' + MZ.outcomes.map(function (o) { return "<li>" + MZ.ic("check") + "<span>" + U.inl(o) + "</span></li>"; }).join("") + "</ul>";
      h += MZ.block({ t: "callout", kind: "bad", title: "Hlavná myšlienka", x: "Umelá inteligencia je pomocník, nie náhrada tvojho premýšľania. **Nestačí zadať otázku AI a skopírovať odpoveď.** Naučíš sa zdroj nájsť, overiť, pochopiť a správne použiť." });
      h += '<h2>Cesta manuálom</h2><p class="mute">Desať modulov, v rovnakom poradí, v akom pracuješ s informáciami.</p><div class="modgrid">' + MZ.modules.map(function (m) {
        var s = status(m.id), pct = MZ.modPct(m.id);
        return '<a class="modcard" href="#/modul/' + m.id + '"><div class="mn">' + (m.id < 10 ? "0" : "") + m.id + '</div><div><div class="mt">' + U.inl(m.title) + '</div><div class="md">' + U.esc(FLOW_DESC[m.id] || "") + "</div>" + (m.badge ? '<span class="badge ' + m.badge.k + '" style="margin-top:8px;display:inline-block">' + U.esc(m.badge.t) + "</span>" : "") + '</div><div><div class="mc-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></div><div class="mf"><span>' + (m.min ? "asi " + m.min + " min" : "") + '</span><span class="' + (s === "done" ? "ok" : "") + '">' + STATUS_TXT[s] + (s !== "done" && pct ? " · " + pct + " %" : "") + "</span></div></div></a>";
      }).join("") + "</div>";
      h += '<h2>Pomôcky na samostatnú prácu</h2><div class="cards"><div class="card"><h4>' + MZ.ic("search") + ' Generátor vyhľadávacieho reťazca</h4><p>Z pojmov a synoným zostaví reťazec pre Scopus, Web of Science, OpenAlex a Google Scholar.</p></div><div class="card"><h4>' + MZ.ic("shield") + ' Kontrola zdroja (10 kritérií)</h4><p>Interaktívny zoznam s orientačným hodnotením.</p></div><div class="card"><h4>' + MZ.ic("quote") + ' Generátor citácií APA 7</h4><p>Citácia v zozname literatúry aj v texte, s kontrolou údajov.</p></div><div class="card"><h4>' + MZ.ic("target") + " Pracovná plocha workshopu</h4><p>Zdroje, overenie, záznamy, odsek a zoznam literatúry s exportom CSV / JSON.</p></div></div>" +
        '<div class="btn-row"><a class="btn" href="#/pomocky">Všetky pomôcky</a><a class="btn" href="#/modul/9">Pracovná plocha</a><a class="btn" href="#/slovnik">Slovník pojmov</a><a class="btn" href="#/zdroje">Použité zdroje</a></div>';
      h += '<div class="footer">' + U.esc(MZ.meta.org) + " Údaje o nástrojoch overené " + U.esc(MZ.meta.verifiedDate) + ". Údaje sa ukladajú len v tvojom prehliadači.</div></div>";
      return h;
    },

    intro: function (ctx) {
      return '<article class="page"><header class="mod-head"><div class="kicker">Úvod</div><h1>Ako manuál používať</h1><p class="lead">Čo ťa čaká, ako sa učiť a čo si pamätať o tvrdeniach, nástrojoch a súkromí.</p></header><div class="body">' + MZ.blocks(MZ.introBlocks, ctx || {}) + '</div><nav class="pager"><a class="prev" href="#/"><div class="pl">← Domov</div><div class="pt">Úvodná stránka</div></a><a class="next" href="#/modul/1"><div class="pl">Začať →</div><div class="pt">1. Ako pracovať s odbornými informáciami?</div></a></nav></article>';
    },

    tools: function (ctx) {
      var names = [["toolPicker", "Čo hľadám?"], ["searchBuilder", "Generátor reťazca"], ["sourceCheck", "Kontrola zdroja"], ["citeBuilder", "Generátor citácií APA 7"], ["paraphraseTest", "Test parafrázy"], ["articleTemplate", "Šablóna záznamu o článku"], ["aiDisclosure", "Hlásenie o využití AI"]];
      var h = '<article class="page"><header class="mod-head"><div class="kicker">Pomôcky</div><h1>Pomôcky na samostatnú prácu</h1><p class="lead">Nástroje z modulov na jednom mieste. Fungujú bez registrácie a ukladajú údaje len v tvojom prehliadači.</p>';
      if (!(ctx && ctx.print)) h += '<div class="toc">' + names.map(function (n) { return '<a href="#/pomocky" data-scroll="w-' + n[0] + '">' + n[1] + "</a>"; }).join("") + "</div>";
      h += '</header><div class="body">' + names.map(function (n) { return '<section id="w-' + n[0] + '">' + MZ.block({ t: "widget", name: n[0] }, ctx || {}) + "</section>"; }).join("") + "</div></article>";
      return h;
    },

    glossary: function () {
      return '<article class="page"><header class="mod-head"><div class="kicker">Pomôcky</div><h1>Slovník pojmov</h1><p class="lead">Základné pojmy z manuálu v abecednom poradí.</p></header><div class="body"><div class="f no-print"><label for="gl-q">Hľadať pojem</label><input type="search" id="gl-q" placeholder="napr. DOI"></div><dl class="gloss" id="gl-list">' +
        MZ.glossary.map(function (g) { return '<div data-t="' + U.esc((g[0] + " " + g[1]).toLowerCase()) + '"><dt>' + U.esc(g[0]) + "</dt><dd>" + U.inl(g[1]) + "</dd></div>"; }).join("") + "</dl></div></article>";
    },

    sources: function () {
      var h = '<article class="page"><header class="mod-head"><div class="kicker">Zdroje</div><h1>Použité metodické a informačné zdroje</h1><p class="lead">Všetky odkazy v manuáli. U každého je uvedené, na čo bol použitý a ako bol overený (stav ' + U.esc(MZ.meta.verifiedDate) + ").</p></header><div class=\"body\">";
      h += '<div class="callout info">' + MZ.ic("info") + "<div><div class=\"ct\">Ako sa zdroje overovali</div><p>Publikácie sa overili cez <strong>Crossref REST API</strong> (skript <code>tools/verify-doi.py</code>: názov, autori, rok, časopis, ročník, strany). Odkazy kontroluje <code>tools/check-links.py</code>. Niektoré weby (napr. Scopus, OECD, ŠÚ SR) blokujú automatické nástroje (HTTP 403), preto je pri nich uvedené, že v prehliadači fungujú.</p></div></div>";
      h += "<h2>Overené publikácie použité ako ukážky</h2><p>Citované podľa APA 7. DOI vedie na publikáciu.</p><ul class=\"reflist\">" + MZ.pubs.map(function (p) {
        return "<li>" + MZ.apa.reference(p).replace(/(https:\/\/doi\.org\/[^\s<]+)/, function (m) { return '<a href="' + m + '" target="_blank" rel="noopener noreferrer">' + m + "</a>"; }) + '<br><span class="st">' + U.esc(p.kind) + " · overené: " + U.esc(p.verified) + ".</span></li>";
      }).join("") + "</ul>";
      MZ.refDocs.forEach(function (g) {
        h += "<h2>" + U.esc(g.g) + '</h2><ul class="reflist">' + g.items.map(function (i) {
          return '<li><a href="' + i.u + '" target="_blank" rel="noopener noreferrer">' + U.esc(i.t) + '</a> <span class="mute">(' + U.esc(i.u) + ")</span><br><span>Použité na: " + U.esc(i.use) + "</span><br>" + linkStatus(i.u) + "</li>";
        }).join("") + "</ul>";
      });
      h += "<h2>Čo som nevedel overiť</h2><p>Zadanie vyžaduje nepredstierať istotu. Nasledujúce údaje <strong>nie sú potvrdené z oficiálnych zdrojov</strong>, v texte sú označené ako neoverené:</p><ul>" + MZ.unverified.map(function (x) { return "<li>" + U.inl(x) + "</li>"; }).join("") + "</ul>";
      h += "<h2>Licencie</h2><p>Abstrakt použitý v module 6 (Zawacki-Richter et al., 2019) a krátke citované vety z Walters &amp; Wilder (2023) pochádzajú z článkov v otvorenom prístupe s licenciou CC BY 4.0. Písmo Public Sans: licencia SIL OFL 1.1 (súbor <code>assets/fonts/OFL.txt</code>).</p></div></article>";
      return h;
    },
  };
})();
