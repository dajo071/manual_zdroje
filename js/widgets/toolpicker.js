/* Nástroj „Čo hľadám?“: odporúča databázu podľa toho, čo študent potrebuje (modul 2). */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var U = MZ.util;
  var OPTIONS = [
    { id: "articles", label: "Odborné články k téme", rec: [["scholar", "rýchle prvé zmapovanie, voľne dostupné verzie"], ["s2", "orientácia v téme, príbuzné a citujúce práce, AI zhrnutia"], ["openalex", "otvorený katalóg s filtrami"], ["scopus", "kvalitné časopisy (ak máš cez školu prístup)"], ["wos", "kvalitné časopisy a citácie (ak máš cez školu prístup)"]] },
    { id: "verify", label: "Overiť, či citácia alebo DOI existuje", rec: [["crossref", "overenie DOI a údajov: autori, rok, časopis, strany"], ["scholar", "vyhľadanie presného názvu v úvodzovkách"]] },
    { id: "retract", label: "Zistiť, či bol článok stiahnutý (retracted)", rec: [["crossref", "obsahuje údaje Retraction Watch o stiahnutých článkoch"]] },
    { id: "journal", label: "Overiť, či je časopis dôveryhodný", rec: [["doaj", "adresár časopisov v otvorenom prístupe"], ["scopus", "zoznam zdrojov a metriky časopisov (cez inštitúciu)"], ["wos", "výber časopisov (cez inštitúciu)"], ["crossref", "údaje o vydavateľovi a časopise"]] },
    { id: "eu", label: "Štatistiky a čísla za krajiny EÚ", rec: [["eurostat", "oficiálne porovnateľné štatistiky EÚ"]] },
    { id: "sk", label: "Štatistiky o Slovensku", rec: [["susr", "oficiálne slovenské štatistiky (DATAcube, STATdat)"], ["eurostat", "porovnanie so zvyškom EÚ"]] },
    { id: "policy", label: "Správy, politiky a medzinárodné porovnania", rec: [["inst", "Európska komisia, OECD, UNESCO"], ["eurostat", "údaje k správam"]] },
    { id: "access", label: "Chcem čítať plný text a nemám prístup", rec: [["scholar", "skús „All versions“ a odkaz [PDF]"], ["s2", "odkaz na voľne dostupné PDF, ak existuje"], ["ukzu", "knižnica UNIZA: opýtaj sa na prístup"]] },
    { id: "metadata", label: "Potrebujem otvorené dáta o publikáciách a autoroch", rec: [["openalex", "otvorené metadáta o prácach, autoroch a inštitúciách"], ["crossref", "metadáta registrované cez DOI"]] },
  ];

  MZ.widgets.toolPicker = {
    title: "Čo hľadám? Nástroj na výber databázy", icon: "search",
    printHtml: function () {
      return '<div class="widget"><div class="wh">Čo hľadám? Nástroj na výber databázy</div><div class="wb"><p>Interaktívny nástroj je dostupný vo web verzii. Tlačiteľný prehľad:</p><ul>' +
        OPTIONS.map(function (o) { return "<li><strong>" + U.esc(o.label) + ":</strong> " + o.rec.map(function (r) { var t = MZ.tool(r[0]); return U.esc(t ? t.name : r[0]); }).join(", ") + "</li>"; }).join("") + "</ul></div></div>";
    },
    mount: function (el) {
      var sel = MZ.store.get("tp.sel", null);
      el.innerHTML = '<p>Vyber, čo potrebuješ. Nástroj ti odporučí, kde začať.</p><div class="pill-row" role="group" aria-label="Čo hľadám">' +
        OPTIONS.map(function (o) { return '<button type="button" class="pill" data-id="' + o.id + '" aria-pressed="false">' + U.esc(o.label) + "</button>"; }).join("") +
        '</div><div class="tp-out" aria-live="polite"></div>';
      var out = el.querySelector(".tp-out");
      function show(id) {
        var o = OPTIONS.filter(function (x) { return x.id === id; })[0];
        el.querySelectorAll(".pill").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-id") === id ? "true" : "false"); });
        if (!o) { out.innerHTML = ""; return; }
        MZ.store.set("tp.sel", id);
        out.innerHTML = '<h4>Odporúčané nástroje</h4><ul class="reclist" style="list-style:none;padding:0">' + o.rec.map(function (r, i) {
          var t = MZ.tool(r[0]);
          if (!t) return "";
          var chips = (t.access || []).slice(0, 2).map(function (a) { return '<span class="chip ' + a.k + '">' + U.esc(a.t) + "</span>"; }).join(" ");
          var card = document.getElementById("tool-" + t.id);
          var act = card
            ? '<button type="button" class="btn sm" data-open="' + t.id + '">Zobraziť kartu nástroja</button>'
            : '<a class="btn sm" target="_blank" rel="noopener noreferrer" href="' + t.url + '">' + MZ.ic("ext") + "Oficiálna stránka</a>";
          return '<li style="border:2px solid var(--line);padding:12px 16px;margin-top:8px;background:' + (i === 0 ? "var(--info-bg)" : "#fff") + '"><strong>' + (i + 1) + ". " + U.esc(t.name) + "</strong> " + chips + "<br><span>" + U.esc(r[1]) + ".</span><div class=\"btn-row\" style=\"margin-top:8px\">" + act + "</div></li>";
        }).join("") + "</ul>";
      }
      el.addEventListener("click", function (e) {
        var b = e.target.closest(".pill");
        if (b) return show(b.getAttribute("data-id"));
        var op = e.target.closest("[data-open]");
        if (op) {
          var card = document.getElementById("tool-" + op.getAttribute("data-open"));
          if (card) { card.open = true; card.scrollIntoView({ behavior: "smooth", block: "start" }); }
        }
      });
      if (sel) show(sel);
    },
  };
})();
