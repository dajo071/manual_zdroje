/* Formátovanie citácií podľa APA 7 (zjednodušená, ale metodicky korektná podmnožina).
   Pokrýva: článok v časopise, správu/knihu inštitúcie, dataset (štatistiku) a webovú stránku.
   Pravidlá (APA 7): priezvisko + iniciály; "&" pred posledným autorom; do 20 autorov všetci,
   pri 21+ prvých 19, ". . .", posledný; in-text: 1 autor / 2 autori / 3+ = "et al."; DOI ako https://doi.org/…;
   názov časopisu a ročník kurzívou; názov článku bez kurzívy; číslo článku ako "Article N". */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function initials(g) {
    if (!g) return "";
    return g.trim().split(/\s+/).map(function (w) {
      return w.split("-").map(function (x) { return x ? x.charAt(0).toUpperCase() + "." : ""; }).join("-");
    }).join(" ");
  }
  function nameRef(a) {
    if (a.org) return a.org;
    var ini = initials(a.g);
    return ini ? a.f + ", " + ini : a.f;
  }
  function endDot(s) {
    return /[.?!]$/.test(s) ? s : s + ".";
  }
  /* autori do zoznamu literatúry (text, nie HTML) */
  function authorsRef(list) {
    var n = list.length;
    if (!n) return "";
    var names = list.map(nameRef);
    if (n === 1) return endDot(names[0]);
    if (n === 2) return endDot(names[0] + ", & " + names[1]);
    if (n <= 20) return endDot(names.slice(0, -1).join(", ") + ", & " + names[n - 1]);
    return endDot(names.slice(0, 19).join(", ") + ", . . . " + names[n - 1]);
  }
  function famOf(a) {
    return a.org || a.f;
  }
  /* citácia v texte: kind = "paren" | "narr"; lang = "sk" | "en" */
  function inText(list, year, kind, lang) {
    var n = list.length;
    var and = kind === "paren" ? "&" : lang === "en" ? "and" : "a";
    var who;
    if (n === 0) who = "";
    else if (n === 1) who = famOf(list[0]);
    else if (n === 2) who = famOf(list[0]) + " " + and + " " + famOf(list[1]);
    else who = famOf(list[0]) + " et al.";
    return kind === "paren" ? "(" + who + ", " + year + ")" : who + " (" + year + ")";
  }
  function doiUrl(d) {
    if (!d) return "";
    d = String(d).trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, "").replace(/^doi:\s*/i, "");
    return "https://doi.org/" + d;
  }
  function titleEnd(t) {
    return /[.?!]$/.test(t) ? t : t + ".";
  }
  /* hlavná funkcia: vráti HTML (s <i>) */
  function reference(p) {
    var a = authorsRef(p.authors || []);
    var y = "(" + (p.dateText || p.year) + ")";
    var html;
    var link = p.doi ? doiUrl(p.doi) : p.url || "";
    if (p.type === "article") {
      html = esc(a) + " " + esc(y) + ". " + esc(titleEnd(p.title)) + " <i>" + esc(p.journal || "") + (p.volume ? ", " + esc(p.volume) : "") + "</i>";
      if (p.issue) html += "(" + esc(p.issue) + ")";
      var loc = p.article ? "Article " + p.article : p.pages || "";
      if (loc) html += ", " + esc(loc);
      html += ".";
      if (link) html += " " + esc(link);
    } else if (p.type === "report") {
      html = esc(a) + " " + esc(y) + ". <i>" + esc(titleEnd(p.title).replace(/\.$/, "")) + "</i>.";
      var sameAsAuthor = p.publisher && p.authors && p.authors.length === 1 && p.authors[0].org && p.authors[0].org === p.publisher;
      if (p.publisher && !sameAsAuthor) html += " " + esc(p.publisher) + ".";
      if (link) html += " " + esc(link);
    } else if (p.type === "dataset") {
      html = esc(a) + " " + esc(y) + ". <i>" + esc(titleEnd(p.title).replace(/\.$/, "")) + "</i> [Data set].";
      if (p.publisher && !(p.authors && p.authors[0] && p.authors[0].org === p.publisher)) html += " " + esc(p.publisher) + ".";
      if (link) html += " " + esc(link);
    } else {
      /* web */
      html = esc(a) + " " + esc(y) + ". <i>" + esc(titleEnd(p.title).replace(/\.$/, "")) + "</i>.";
      var sameSite = p.site && p.authors && p.authors.length === 1 && p.authors[0].org && p.authors[0].org === p.site;
      if (p.site && !sameSite) html += " " + esc(p.site) + ".";
      if (link) html += " " + esc(link);
    }
    return html;
  }
  function plain(html) {
    return html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
  }
  /* parsovanie autorov z textu: každý na riadok "Priezvisko, Meno"; "org: Názov" pre inštitúciu */
  function parseAuthors(text) {
    return String(text || "").split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
      var m = /^(inštitúcia|institucia|org)\s*:\s*(.+)$/i.exec(l);
      if (m) return { org: m[2].trim() };
      var parts = l.split(",");
      if (parts.length === 1) return { org: l };
      return { f: parts[0].trim(), g: parts.slice(1).join(",").trim() };
    });
  }
  /* kontrola vstupu: vráti pole upozornení */
  function check(p) {
    var w = [];
    if (!p.authors || !p.authors.length) w.push("Chýba autor. Ak ho zdroj nemá, použi názov inštitúcie alebo začni názvom diela (pozri pravidlá APA).");
    if (!p.year) w.push("Chýba rok vydania.");
    if (!p.title) w.push("Chýba názov.");
    if (p.type === "article") {
      if (!p.journal) w.push("Chýba názov časopisu.");
      if (!p.volume) w.push("Chýba ročník (volume).");
      if (!p.pages && !p.article) w.push("Chýbajú strany alebo číslo článku.");
      if (!p.doi) w.push("Chýba DOI. Ak existuje, uveď ho (https://doi.org/…).");
      if (p.title && p.title.split(/\s+/).filter(function (x) { return /^[A-ZÁČĎÉÍĽĹŇÓŔŠŤÚÝŽ]/.test(x); }).length > Math.max(3, p.title.split(/\s+/).length * 0.6)) w.push("Názov článku píš v APA s veľkým začiatočným písmenom len na začiatku (a vlastné mená): „sentence case“.");
    }
    if (p.doi && /^https?:\/\/(?!(dx\.)?doi\.org)/i.test(p.doi)) w.push("DOI nemá byť odkaz na vydavateľa, ale tvar 10.xxxx/… (výstup ho preformátuje na https://doi.org/…).");
    if (p.doi && !/^(https?:\/\/(dx\.)?doi\.org\/|doi:\s*)?10\.\d{4,9}\/\S+$/i.test(String(p.doi).trim())) w.push("DOI nemá obvyklý tvar 10.xxxx/… Over ho v Crossrefe.");
    if ((p.type === "web" || p.type === "dataset" || p.type === "report") && !p.doi && !p.url) w.push("Pri online zdroji uveď odkaz (URL) alebo DOI.");
    return w;
  }
  function fromPub(pub) {
    return JSON.parse(JSON.stringify(pub));
  }
  MZ.apa = { authorsRef: authorsRef, inText: inText, reference: reference, plain: plain, parseAuthors: parseAuthors, check: check, doiUrl: doiUrl, initials: initials, fromPub: fromPub };
})();
