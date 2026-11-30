/* Bibliografické odkazy a citácie podľa STN ISO 690:2022, metóda „systém mena a dátumu“ (Harvardský systém).
   Zápis vychádza z metodík slovenských vysokých škôl (UPJŠ, UKF). Presný tvar (napr. „Dostupné na“ / „Dostupné z“,
   „[citované]“ / „[cit.]“, počet uvádzaných autorov) sa na školách líši: vždy sa riaď metodikou svojej školy.
   Tvar: PRIEZVISKO, Meno a PRIEZVISKO, Meno, (Rok). Názov. In: Časopis. Online. roč. X, č. Y, s. Z-W. Dostupné na: DOI. [citované RRRR-MM-DD]. */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function upper(s) { return String(s).toLocaleUpperCase("sk"); }
  function nm(a) { return a.org ? upper(a.org) : (upper(a.f) + (a.g ? ", " + a.g : "")); }
  function fam(a) { return a.org || a.f; }
  function authors(list) {
    var n = list.length;
    if (!n) return "";
    var names = list.map(nm);
    if (n === 1) return names[0];
    if (n > 5) return names[0] + " et al.";
    return names.slice(0, -1).join("; ") + " a " + names[n - 1];
  }
  function endp(t) { return /[.?!]$/.test(t) ? t : t + "."; }
  function link(p) {
    if (p.doi) return MZ.apa ? MZ.apa.doiUrl(p.doi) : "https://doi.org/" + p.doi;
    return p.url || "";
  }
  /* vráti HTML (kurzíva sa v ISO 690 používa len pri názve zdroja – pri názve časopisu/knihy; tu ju nepoužívame, aby sa dala skopírovať ako text) */
  function reference(p, cited) {
    var h = esc(authors(p.authors || [])) + ", (" + esc(p.dateText || p.year) + "). ";
    var l = link(p), c = cited ? " [citované " + esc(cited) + "]." : "";
    var tail = l ? " Dostupné na: " + esc(l) + "." + c : "";
    if (p.type === "article") {
      var loc = [];
      if (p.volume) loc.push("roč. " + p.volume);
      if (p.issue) loc.push("č. " + p.issue);
      if (p.pages) loc.push("s. " + p.pages.replace(/[–—]/g, "-"));
      else if (p.article) loc.push("č. článku " + p.article);
      h += esc(endp(p.title)) + " In: " + esc(p.journal || "") + "." + (l ? " Online." : "") + (loc.length ? " " + esc(loc.join(", ")) + "." : "") + tail;
    } else if (p.type === "report") {
      h += esc(endp(p.title)) + (l ? " Online." : "") + (p.place || p.publisher ? " " + esc((p.place ? p.place + ": " : "") + (p.publisher || "")) + "." : "") + tail;
    } else if (p.type === "dataset") {
      h += esc(endp(p.title)) + " Súbor údajov." + (l ? " Online." : "") + (p.publisher ? " " + esc(p.publisher) + "." : "") + tail;
    } else {
      h += esc(endp(p.title)) + (l ? " Online." : "") + (p.site ? " " + esc(p.site) + "." : "") + tail;
    }
    return h;
  }
  /* citácia v texte: kind = "paren" | "narr"; page = voliteľná strana pri doslovnej citácii */
  function inText(list, year, kind, page) {
    var n = list.length, who;
    if (!n) who = "";
    else if (n === 1) who = fam(list[0]);
    else if (n === 2) who = fam(list[0]) + " a " + fam(list[1]);
    else if (n === 3) who = fam(list[0]) + ", " + fam(list[1]) + " a " + fam(list[2]);
    else who = fam(list[0]) + " et al.";
    var pg = page ? ", s. " + page : "";
    return kind === "paren" ? "(" + who + ", " + year + pg + ")" : who + " (" + year + pg + ")";
  }
  /* záznam rozdelený na časti pre interaktívnu „anatómiu“ (len článok v časopise) */
  function parts(p, cited) {
    var out = [];
    out.push({ label: "Autor(i)", text: authors(p.authors) + ",", x: "PRIEZVISKO veľkými písmenami, potom meno. Viac autorov sa spája bodkočiarkou a posledný spojkou „a“. Pri 6 a viac autoroch sa uvádza prvý a „et al.“ (podľa školy aj všetci)." });
    out.push({ label: "Rok", text: "(" + p.year + ").", x: "Rok vydania v zátvorke hneď za autorom. Podľa neho sa zoznam radí a podľa neho sa hľadá v texte." });
    out.push({ label: "Názov článku", text: endp(p.title), x: "Presný názov práce. Píše sa tak, ako je v zdroji." });
    out.push({ label: "Zdrojový dokument", text: "In: " + p.journal + ".", x: "Časopis, v ktorom článok vyšiel. Slovo „In:“ znamená „v“." });
    out.push({ label: "Druh nosiča", text: "Online.", x: "Označuje, že si zdroj čítal v elektronickej podobe." });
    var loc = [];
    if (p.volume) loc.push("roč. " + p.volume);
    if (p.issue) loc.push("č. " + p.issue);
    if (p.pages) loc.push("s. " + p.pages.replace(/[–—]/g, "-")); else if (p.article) loc.push("č. článku " + p.article);
    out.push({ label: "Ročník, číslo, strany", text: loc.join(", ") + ".", x: "Kde presne v časopise sa článok nachádza. Ak časopis nemá strany, uvedie sa číslo článku." });
    out.push({ label: "Dostupnosť (DOI)", text: "Dostupné na: " + link(p) + ".", x: "Trvalý odkaz, podľa ktorého sa dá zdroj nájsť. DOI zapisuj ako odkaz https://doi.org/…" });
    if (cited) out.push({ label: "Dátum citovania", text: "[citované " + cited + "].", x: "Kedy si zdroj naposledy videl. Dôležité pri online zdrojoch, ktoré sa menia." });
    return out;
  }
  MZ.iso = { authors: authors, reference: reference, inText: inText, parts: parts };
})();
