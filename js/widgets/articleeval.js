/* Modul 5: interaktívne kritériá (klikni a označ) a hodnotenie ukážkových zdrojov podľa ÚČELU použitia.
   Údaje o ukážkových zdrojoch vychádzajú z Crossrefu a abstraktov (overené 27. 11. 2026); čo sa nedalo zistiť, je „neviem“.
   Blogový príklad je ilustračný (nie je to skutočný zdroj). */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var U = MZ.util, S = MZ.store;
  var ST = { y: ["Áno", "Spĺňa"], p: ["Čiastočne", "Čiastočne"], n: ["Nie", "Nespĺňa"], u: ["Neviem", "Neoverené"], na: ["Neuplatňuje sa", "Neuplatňuje sa"] };
  var ICON = { autor: "user", vydavatel: "book", casopis: "doc", rok: "calendar", doi: "link", metodika: "layers", citacie: "quote", objektivita: "scale", relevantnost: "target", transparentnost: "eye" };

  var SAMPLES = [
    { id: "callari", label: "Callari & Puppione (2025)", kind: "Štúdia o AI na pracovisku",
      s: { autor: "u", vydavatel: "y", casopis: "p", rok: "y", doi: "y", metodika: "y", citacie: "u", objektivita: "p", relevantnost: "y", transparentnost: "u" },
      n: { autor: "Mená autoriek sú v Crossrefe. Pracovisko a ďalšie publikácie som nezisťoval.", vydavatel: "Vydavateľ podľa Crossrefu: Emerald.", casopis: "Journal of Workplace Learning existuje v Crossrefe. Zaradenie v databázach som neoveril.", rok: "2025: aktuálne pre tému generatívnej AI.", doi: "DOI overený v Crossrefe: sedí názov, autori, ročník 37, číslo 3 a strany 266–283.", metodika: "Podľa abstraktu: prieskum s 357 účastníkmi a reflexívna tematická analýza.", citacie: "Zoznam literatúry som nečítal. Otvor plný text.", objektivita: "Skúma vnímanie zamestnancov jednej firmy a jedného nástroja. Nezovšeobecňuj.", relevantnost: "Priamo o generatívnej AI a učení na pracovisku.", transparentnost: "Financovanie a dostupnosť dát som neoveril." } },
    { id: "zawacki", label: "Zawacki-Richter et al. (2019)", kind: "Systematický prehľad",
      s: { autor: "u", vydavatel: "y", casopis: "p", rok: "p", doi: "y", metodika: "y", citacie: "u", objektivita: "u", relevantnost: "p", transparentnost: "u" },
      n: { autor: "Mená sú v Crossrefe. Pracoviská som nezisťoval.", vydavatel: "Vydavateľ podľa Crossrefu: Springer.", casopis: "International Journal of Educational Technology in Higher Education existuje v Crossrefe. Zaradenie som neoveril.", rok: "2019 a obdobie 2007 – 2018, teda pred generatívnou AI.", doi: "DOI overený v Crossrefe.", metodika: "Podľa abstraktu: systematický prehľad s explicitnými kritériami (146 z 2 656 článkov).", citacie: "Zoznam literatúry som nečítal.", objektivita: "Z abstraktu sa nedá posúdiť. Autori sami uvádzajú nedostatok kritickej reflexie v danej oblasti výskumu.", relevantnost: "Je o vysokých školách, nie o firmách. Hodí sa na pojmy a prehľad.", transparentnost: "Financovanie a dáta som neoveril." } },
    { id: "walters", label: "Walters & Wilder (2023)", kind: "Štúdia o citáciách od ChatGPT",
      s: { autor: "u", vydavatel: "y", casopis: "p", rok: "y", doi: "y", metodika: "y", citacie: "u", objektivita: "p", relevantnost: "y", transparentnost: "u" },
      n: { autor: "Mená sú v Crossrefe. Pracoviská som nezisťoval.", vydavatel: "Vydavateľ podľa Crossrefu: Springer Nature.", casopis: "Scientific Reports existuje v Crossrefe. Zaradenie som neoveril.", rok: "2023, no týka sa konkrétnych verzií modelov z toho roku.", doi: "DOI overený v Crossrefe.", metodika: "Podľa abstraktu: 84 prác, 636 citácií, kontrola v databázach a na webe.", citacie: "Zoznam literatúry som nečítal.", objektivita: "Dve verzie modelov v jednom čase. Nezovšeobecňuj na všetky nástroje.", relevantnost: "Priamo o overovaní citácií od AI.", transparentnost: "Financovanie a dáta som neoveril." } },
    { id: "oecd", label: "OECD (2023)", kind: "Správa inštitúcie",
      s: { autor: "y", vydavatel: "y", casopis: "na", rok: "y", doi: "y", metodika: "u", citacie: "u", objektivita: "p", relevantnost: "p", transparentnost: "u" },
      n: { autor: "Inštitúcia ako autor je v poriadku (OECD).", vydavatel: "OECD Publishing podľa Crossrefu.", casopis: "Neuplatňuje sa: nejde o časopis. Preto nemusí spĺňať každé kritérium.", rok: "2023, DOI overený v Crossrefe.", doi: "DOI overený v Crossrefe.", metodika: "Metodiku ukazovateľov som nečítal. Pozri metodickú časť správy.", citacie: "Zdroje a poznámky k údajom som nečítal.", objektivita: "Inštitúcia s vlastným mandátom: zváž jej perspektívu.", relevantnost: "Vzdelávanie vo všeobecnosti: v téme firemného vzdelávania len čiastočne.", transparentnost: "Zdroje údajov a financovanie som neoveril." } },
    { id: "blog", label: "Blog firmy o školiacom softvéri", kind: "Ilustračný príklad (nie skutočný zdroj)",
      s: { autor: "n", vydavatel: "p", casopis: "na", rok: "p", doi: "na", metodika: "n", citacie: "n", objektivita: "n", relevantnost: "p", transparentnost: "n" },
      n: { autor: "Autor nie je uvedený.", vydavatel: "Vydavateľom je firma, ktorá produkt predáva.", casopis: "Neuplatňuje sa: nejde o časopis.", rok: "Dátum chýba alebo je neurčitý.", doi: "Neuplatňuje sa: weby DOI zvyčajne nemajú.", metodika: "Tvrdenia „o 300 % vyššia produktivita“ nemajú opis postupu ani dáta.", citacie: "Žiadne odkazy na zdroje.", objektivita: "Reklamný jazyk a konflikt záujmov (predaj produktu).", relevantnost: "Téma sedí, ale kontext je marketingový.", transparentnost: "Žiadne informácie o dátach ani financovaní." } },
  ];
  var PURPOSES = [
    { id: "claim", label: "Kľúčový dôkaz o účinku alebo zistení", imp: { autor: 1, vydavatel: 1, casopis: 2, rok: 1, doi: 2, metodika: 2, citacie: 1, objektivita: 2, relevantnost: 2, transparentnost: 2 } },
    { id: "overview", label: "Úvod do témy, prehľad", imp: { autor: 2, vydavatel: 1, casopis: 1, rok: 1, doi: 1, metodika: 1, citacie: 1, objektivita: 1, relevantnost: 2, transparentnost: 0 } },
    { id: "number", label: "Číselný údaj (štatistika)", imp: { autor: 2, vydavatel: 1, casopis: 0, rok: 2, doi: 1, metodika: 2, citacie: 0, objektivita: 1, relevantnost: 2, transparentnost: 1 } },
    { id: "idea", label: "Námet alebo príklad z praxe", imp: { autor: 1, vydavatel: 0, casopis: 0, rok: 1, doi: 0, metodika: 0, citacie: 0, objektivita: 2, relevantnost: 2, transparentnost: 1 } },
  ];
  var CNAME = {};
  MZ.criteria.forEach(function (c) { CNAME[c.id] = c.name; });

  /* verdikt podľa účelu: len KĽÚČOVÉ kritériá (dôležitosť 2) rozhodujú */
  MZ.evalVerdict = function (sample, purpose) {
    var keys = MZ.criteria.filter(function (c) { return purpose.imp[c.id] === 2 && sample.s[c.id] !== "na"; });
    var by = function (st) { return keys.filter(function (c) { return sample.s[c.id] === st; }).map(function (c) { return c.name; }); };
    var n = by("n"), u = by("u"), p = by("p");
    var minor = MZ.criteria.filter(function (c) { return purpose.imp[c.id] < 2 && ["n", "u", "p"].indexOf(sample.s[c.id]) >= 0; }).map(function (c) { return c.name; });
    var level, title, text;
    if (n.length) { level = "red"; title = "Pre tento účel nevhodný"; text = "Kľúčové kritériá pre tento účel nevyšli: " + n.join(", ") + "."; }
    else if (u.length >= 2) { level = "amber"; title = "Najprv doplň overenie"; text = "Pre tento účel sú kľúčové kritériá, ktoré sme nevedeli overiť: " + u.join(", ") + ". Otvor plný text."; }
    else if (u.length === 1 || p.length >= 2) { level = "amber"; title = "Použiteľný s výhradou"; text = "Kľúčové kritériá vyšli prevažne dobre, ale pozor na: " + u.concat(p).join(", ") + ". Uveď obmedzenia."; }
    else { level = "green"; title = "Pre tento účel použiteľný"; text = "Kľúčové kritériá pre tento účel vyšli dobre."; }
    return { level: level, title: title, text: text, minor: minor, keys: keys.map(function (c) { return c.name; }) };
  };

  /* ---------- interaktívne kritériá: klikni a označ ---------- */
  MZ.widgets.criteriaTiles = {
    title: "Desať kritérií: klikni a označ", icon: "list",
    printHtml: function () { return ""; },
    mount: function (el) {
      var sel = S.get("crit.sel", []), last = -1;
      el.innerHTML = '<p>Klikni na kritérium. Zobrazí sa, čo sa pýtaš, kde to zistíš a aký signál je dobrý či varovný. Označ si tie, ktoré už vieš posúdiť.</p><div class="crit-tiles">' +
        MZ.criteria.map(function (c, i) {
          return '<button type="button" class="ct" data-i="' + i + '" aria-pressed="' + !!sel[i] + '"><span class="cn">' + c.n + '</span><span class="cname">' + U.esc(c.name) + '</span><span class="cmark"></span></button>';
        }).join("") + '</div><div class="prog-mini" aria-live="polite"></div><div class="ct-detail" hidden></div>';
      var tiles = el.querySelectorAll(".ct"), det = el.querySelector(".ct-detail"), cnt = el.querySelector(".prog-mini");
      function paint() {
        var n = 0;
        tiles.forEach(function (t, i) { t.setAttribute("aria-pressed", String(!!sel[i])); t.querySelector(".cmark").textContent = sel[i] ? "✓ označené" : "klikni"; if (sel[i]) n++; });
        cnt.textContent = "Označených kritérií: " + n + " / 10";
      }
      el.addEventListener("click", function (e) {
        var t = e.target.closest(".ct");
        if (!t) return;
        var i = +t.getAttribute("data-i"), c = MZ.criteria[i];
        sel[i] = last === i && sel[i] ? false : true;
        last = i; S.set("crit.sel", sel); paint();
        det.hidden = false;
        det.innerHTML = "<h4>" + c.n + ". " + U.esc(c.name) + "</h4><dl><dt>Otázka</dt><dd>" + U.inl(c.q) + "</dd><dt>Kde to zistíš</dt><dd>" + U.inl(c.where) + "</dd><dt>Varovný signál</dt><dd>" + U.inl(c.red) + "</dd><dt>Dobrý signál</dt><dd>" + U.inl(c.green) + "</dd></dl>";
      });
      paint();
    },
  };

  /* ---------- ukážkové zdroje podľa účelu ---------- */
  MZ.widgets.articleEval = {
    title: "Ako vychádzajú kritériá? Ukážkové zdroje", icon: "scale",
    printHtml: function () { return ""; },
    mount: function (el) {
      var st = Object.assign({ sample: "callari", purpose: "claim", crit: "" }, S.get("ae.state", {}));
      el.innerHTML = '<p>Vyber ukážkový zdroj a **na čo ho chceš použiť**. Uvidíš, ako vychádzajú kritériá a či je zdroj pre daný účel použiteľný. Žiadny zdroj nespĺňa všetko a to je v poriadku.</p>'.replace(/\*\*([^*]+)\*\*/, "<strong>$1</strong>") +
        '<h4>1. Zdroj</h4><div class="sample-pick" role="group" aria-label="Zdroj">' + SAMPLES.map(function (s) { return '<button type="button" class="pill" data-s="' + s.id + '" aria-pressed="false">' + U.esc(s.label) + "</button>"; }).join("") + '</div><p class="small mute ae-kind"></p>' +
        '<h4>2. Účel použitia</h4><div class="sample-pick" role="group" aria-label="Účel">' + PURPOSES.map(function (p) { return '<button type="button" class="pill" data-p="' + p.id + '" aria-pressed="false">' + U.esc(p.label) + "</button>"; }).join("") + '</div>' +
        '<div class="crit-tiles ae-tiles"></div><div class="ct-detail ae-detail" hidden></div><div class="verdict ae-verdict" aria-live="polite"></div><p class="small mute">Hodnotenie vychádza z Crossrefu a abstraktov (overené 27. 11. 2026). „Neviem“ znamená, že treba otvoriť plný text. Blogový príklad je vymyslený na výučbu. Oranžový rám = kritérium je pre zvolený účel kľúčové.</p>';
      var tiles = el.querySelector(".ae-tiles"), det = el.querySelector(".ae-detail"), vd = el.querySelector(".ae-verdict");
      function paint() {
        var s = SAMPLES.filter(function (x) { return x.id === st.sample; })[0], p = PURPOSES.filter(function (x) { return x.id === st.purpose; })[0];
        el.querySelectorAll("[data-s]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-s") === st.sample)); });
        el.querySelectorAll("[data-p]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-p") === st.purpose)); });
        el.querySelector(".ae-kind").textContent = s.kind;
        tiles.innerHTML = MZ.criteria.map(function (c) {
          var v = s.s[c.id], imp = p.imp[c.id];
          return '<button type="button" class="ct s-' + v + (imp === 2 ? " imp2" : "") + '" data-c="' + c.id + '">' + (imp === 2 ? '<span class="imp">kľúčové</span>' : "") + '<span class="cn">' + c.n + '</span><span class="cname">' + U.esc(c.name) + '</span><span class="cmark">' + ST[v][0] + "</span></button>";
        }).join("");
        var r = MZ.evalVerdict(s, p);
        vd.className = "verdict ae-verdict " + r.level;
        vd.innerHTML = '<div class="vt">' + U.esc(r.title) + "</div><p>" + U.esc(r.text) + "</p>" + (r.minor.length ? '<p class="vsub">Slabšie kritériá, ktoré pre tento účel nie sú kľúčové: ' + U.esc(r.minor.join(", ")) + ". Preto nemusia zdroj vylúčiť.</p>" : '<p class="vsub">Žiadne zo slabších kritérií nie je mimo kľúčových.</p>');
        if (st.crit) showDetail(st.crit, s);
        else det.hidden = true;
        S.set("ae.state", st);
      }
      function showDetail(id, s) {
        var c = MZ.criteria.filter(function (x) { return x.id === id; })[0];
        det.hidden = false;
        det.innerHTML = "<h4>" + c.n + ". " + U.esc(c.name) + ": " + ST[s.s[id]][1] + "</h4><p>" + U.esc(s.n[id]) + "</p>";
      }
      el.addEventListener("click", function (e) {
        var b = e.target.closest("[data-s],[data-p],[data-c]");
        if (!b) return;
        if (b.hasAttribute("data-s")) { st.sample = b.getAttribute("data-s"); st.crit = ""; }
        else if (b.hasAttribute("data-p")) st.purpose = b.getAttribute("data-p");
        else st.crit = b.getAttribute("data-c");
        paint();
      });
      paint();
    },
  };
})();
