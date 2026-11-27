/* Inline SVG diagramy. Každý diagram je funkcia vracajúca SVG reťazec.
   Farby sú pevné (paleta UNIZA) – diagramy zostávajú čitateľné aj v tlači. */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var N = "#002D72", B = "#0032A0", S = "#FF6A14", G = "#00763A", R = "#A6192E", L = "#D5DBE7", C = "#E4E9F1", T = "#1D2433", M = "#4F5B70", W = "#FFFFFF";

  function svg(w, h, body, title) {
    return '<svg class="dg" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + title + '" xmlns="http://www.w3.org/2000/svg"><title>' + title + "</title>" + body + "</svg>";
  }
  function t(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 15) + '" font-weight="' + (o.w || 600) + '" fill="' + (o.fill || T) + '" text-anchor="' + (o.a || "start") + '">' + s + "</text>";
  }
  function rect(x, y, w, h, fill, stroke) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="2"' : "") + "/>";
  }

  var D = {};

  /* Modul 1: rebrík od informácie k vedeckej publikácii */
  D.ladder = function () {
    var rows = [
      ["Bežná informácia", "príspevok na sociálnej sieti, blog, diskusia, video", L, T, 40],
      ["Sekundárny / populárny zdroj", "novinový článok, učebnica, Wikipédia, firemný web", C, T, 100],
      ["Odborný zdroj", "odborná správa, štatistika inštitúcie, kniha, štandard", "#9DB4E0", T, 160],
      ["Vedecká publikácia", "recenzovaný článok, štúdia s metodikou a dátami", N, W, 220],
    ];
    var b = "";
    rows.forEach(function (r, i) {
      var y = 190 - i * 56;
      var x = 20 + i * 36;
      b += rect(x, y, 600 - i * 36 + 20, 48, r[2]);
      b += t(x + 14, y + 20, r[0], { size: 16, w: 800, fill: r[3] });
      b += t(x + 14, y + 39, r[1], { size: 13, w: 500, fill: r[3] });
    });
    b += '<path d="M690 232 V22" stroke="' + S + '" stroke-width="3" fill="none"/><path d="M680 34 L690 20 L700 34" stroke="' + S + '" stroke-width="3" fill="none"/>';
    b += t(704, 130, "rastie", { size: 13, fill: M });
    b += t(704, 147, "overiteľnosť", { size: 13, fill: M });
    b += t(704, 164, "a odbornosť", { size: 13, fill: M });
    return svg(780, 245, b, "Rebrík od bežnej informácie po vedeckú publikáciu");
  };

  /* Modul 3: Vennove diagramy AND / OR / NOT */
  D.venn = function () {
    function two(cx, kind, label, desc, sub) {
      var a = 60, c = cx;
      var base = '<defs><clipPath id="ca' + kind + '"><circle cx="' + (c - 26) + '" cy="90" r="' + a + '"/></clipPath><clipPath id="cb' + kind + '"><circle cx="' + (c + 26) + '" cy="90" r="' + a + '"/></clipPath></defs>';
      var A = '<circle cx="' + (c - 26) + '" cy="90" r="' + a + '" fill="' + (kind === "or" ? S : kind === "not" ? S : W) + '" fill-opacity="' + (kind === "and" ? 1 : 0.85) + '" stroke="' + N + '" stroke-width="2"/>';
      var Bc = '<circle cx="' + (c + 26) + '" cy="90" r="' + a + '" fill="' + (kind === "or" ? S : kind === "not" ? W : W) + '" fill-opacity="' + (kind === "or" ? 0.85 : 1) + '" stroke="' + N + '" stroke-width="2"/>';
      var inter = "";
      if (kind === "and") inter = '<circle cx="' + (c + 26) + '" cy="90" r="' + a + '" fill="' + S + '" clip-path="url(#ca' + kind + ')"/>';
      if (kind === "not") inter = '<circle cx="' + (c + 26) + '" cy="90" r="' + a + '" fill="' + W + '" clip-path="url(#ca' + kind + ')"/><circle cx="' + (c - 26) + '" cy="90" r="' + a + '" fill="none" stroke="' + N + '" stroke-width="2"/><circle cx="' + (c + 26) + '" cy="90" r="' + a + '" fill="none" stroke="' + N + '" stroke-width="2"/>';
      var s = base + A + Bc + inter;
      s += t(c - 52, 94, "A", { size: 22, w: 800, fill: N, a: "middle" }) + t(c + 52, 94, "B", { size: 22, w: 800, fill: N, a: "middle" });
      s += t(c, 178, label, { size: 20, w: 800, fill: N, a: "middle" });
      s += t(c, 198, desc, { size: 13, w: 500, fill: T, a: "middle" });
      s += t(c, 216, sub, { size: 12, w: 500, fill: M, a: "middle" });
      return s;
    }
    var b = two(130, "and", "AND", "obe podmienky naraz", "zúži výsledky");
    b += two(390, "or", "OR", "aspoň jedna z nich", "rozšíri výsledky");
    b += two(650, "not", "NOT", "A, ale nie B", "vylúči – používaj opatrne");
    return svg(780, 230, b, "Vennove diagramy operátorov AND, OR a NOT");
  };

  /* Modul 3: pyramída rozširovania / zužovania */
  D.funnel = function () {
    var steps = [
      ["1  Téma slovami", "umelá inteligencia vo vzdelávaní", 740, C, T],
      ["2  Pojmy a synonymá", "AI · generative AI · machine learning", 640, "#9DB4E0", T],
      ["3  Vyhľadávací reťazec", "(… OR …) AND (… OR …)", 540, B, W],
      ["4  Filtre", "rok · typ dokumentu · jazyk · otvorený prístup", 440, N, W],
      ["5  Prečítané a vybrané", "3–10 zdrojov, ktoré naozaj odpovedajú na otázku", 340, S, N],
    ];
    var b = "";
    steps.forEach(function (s, i) {
      var y = 10 + i * 56, x = (780 - s[2]) / 2;
      b += rect(x, y, s[2], 48, s[3]);
      b += t(390, y + 20, s[0], { size: 15, w: 800, fill: s[4], a: "middle" });
      b += t(390, y + 38, s[1], { size: 13, w: 500, fill: s[4], a: "middle" });
    });
    return svg(780, 292, b, "Od témy k vyhľadávaciemu reťazcu a výberu zdrojov");
  };

  /* Modul 4/8: AI navrhuje, ty overuješ */
  D.aiflow = function () {
    var nodes = [
      ["AI navrhne", "kľúčové slová, zdroje, vysvetlenie", C, T, "AI"],
      ["Ty vyhľadáš", "názov zdroja v Google Scholar / Crossref", "#9DB4E0", T, "1"],
      ["Ty overíš", "existuje? DOI sedí? časopis? autori?", B, W, "2"],
      ["Ty prečítaš", "abstrakt → metodika → výsledky → limity", N, W, "3"],
      ["Ty použiješ", "parafráza + citácia + vlastný záver", S, N, "4"],
    ];
    var b = "";
    nodes.forEach(function (n, i) {
      var x = 10 + i * 152;
      b += rect(x, 36, 138, 120, n[2]);
      b += '<circle cx="' + (x + 24) + '" cy="36" r="17" fill="' + (n[4] === "AI" ? R : N) + '"/>' + t(x + 24, 42, n[4], { size: 14, w: 800, fill: W, a: "middle" });
      b += t(x + 69, 82, n[0], { size: 15, w: 800, fill: n[3], a: "middle" });
      // wrap description
      var words = n[1].split(" "), line = "", ly = 104;
      words.forEach(function (w) {
        if ((line + " " + w).length > 17) { b += t(x + 69, ly, line.trim(), { size: 12, w: 500, fill: n[3], a: "middle" }); ly += 16; line = w; } else line += " " + w;
      });
      b += t(x + 69, ly, line.trim(), { size: 12, w: 500, fill: n[3], a: "middle" });
      if (i < 4) b += '<path d="M' + (x + 138) + " 96 H" + (x + 152) + '" stroke="' + T + '" stroke-width="2"/><path d="M' + (x + 146) + " 90 L" + (x + 152) + " 96 L" + (x + 146) + ' 102" stroke="' + T + '" stroke-width="2" fill="none"/>';
    });
    b += t(10, 186, "Delenie práce: AI zrýchľuje hľadanie nápadov. Zodpovednosť za overenie a pochopenie zostáva na tebe.", { size: 14, w: 700, fill: N });
    return svg(780, 200, b, "Postup: AI navrhne, študent vyhľadá, overí, prečíta a použije");
  };

  /* Modul 5: overenie existencie zdroja */
  D.verify = function () {
    var q = [
      ["Dostal si citáciu od AI", C, T],
      ["Vyhľadaj PRESNÝ názov v úvodzovkách", "#9DB4E0", T],
      ["Nájdený? Zhodujú sa autori, rok, časopis?", B, W],
      ["DOI → vloží sa do doi.org alebo Crossref", N, W],
      ["Otvor abstrakt aj plný text, ak je dostupný", S, N],
    ];
    var b = "";
    q.forEach(function (n, i) {
      var y = 10 + i * 54;
      b += rect(10, y, 470, 44, n[1]);
      b += t(26, y + 28, n[0], { size: 15, w: 700, fill: n[2] });
      if (i < 4) b += '<path d="M245 ' + (y + 44) + " v10" + '" stroke="' + T + '" stroke-width="2"/>';
    });
    b += rect(510, 10, 260, 112, R);
    b += t(640, 36, "Nenašiel si ho?", { size: 16, w: 800, fill: W, a: "middle" });
    b += t(640, 58, "Zdroj sa NESMIE použiť.", { size: 14, w: 700, fill: W, a: "middle" });
    b += t(640, 80, "Nehádaj, či „asi existuje“.", { size: 13, w: 500, fill: W, a: "middle" });
    b += t(640, 100, "Hľadaj ďalej, alebo ho vyraď.", { size: 13, w: 500, fill: W, a: "middle" });
    b += '<path d="M480 32 H510" stroke="' + R + '" stroke-width="2"/>';
    b += rect(510, 140, 260, 112, G);
    b += t(640, 166, "Existuje a sedí?", { size: 16, w: 800, fill: W, a: "middle" });
    b += t(640, 188, "To ešte neznamená, že je kvalitný.", { size: 13, w: 600, fill: W, a: "middle" });
    b += t(640, 208, "Pokračuj: zhodnoť dôveryhodnosť", { size: 13, w: 500, fill: W, a: "middle" });
    b += t(640, 226, "(10 kritérií v tomto module).", { size: 13, w: 500, fill: W, a: "middle" });
    b += '<path d="M480 194 H510" stroke="' + G + '" stroke-width="2"/>';
    return svg(780, 280, b, "Schéma overenia existencie zdroja, ktorý navrhla umelá inteligencia");
  };

  /* Modul 6: štruktúra článku + poradie čítania */
  D.imrad = function () {
    var parts = [
      ["Abstract", "zhrnutie", 1], ["Introduction", "prečo a čo skúmajú", 2], ["Literature review", "čo už je známe", 7],
      ["Methodology", "ako to zistili", 3], ["Results", "čo zistili", 4], ["Discussion", "čo to znamená, limity", 5],
      ["Conclusion", "záver", 6], ["References", "použité zdroje", 7],
    ];
    var b = "";
    var order = { Abstract: "1", Introduction: "2", "Literature review": "·", Methodology: "3", Results: "4", Discussion: "5", Conclusion: "6", References: "7" };
    parts.forEach(function (p, i) {
      var col = i % 4, row = Math.floor(i / 4);
      var x = 10 + col * 190, y = 14 + row * 106;
      var shade = i < 1 ? S : i < 7 && p[0] !== "Literature review" ? N : C;
      var fg = shade === S ? N : shade === N ? W : T;
      b += rect(x, y, 178, 92, shade);
      b += t(x + 12, y + 28, p[0], { size: 16, w: 800, fill: fg });
      b += t(x + 12, y + 50, p[1], { size: 13, w: 500, fill: fg });
      b += '<circle cx="' + (x + 150) + '" cy="' + (y + 68) + '" r="14" fill="' + (shade === N ? S : N) + '"/>' + t(x + 150, y + 73, order[p[0]], { size: 14, w: 800, fill: shade === N ? N : W, a: "middle" });
    });
    b += t(10, 236, "Číslo = odporúčané poradie čítania. Literature review sa číta až podľa potreby.", { size: 13, w: 600, fill: M });
    return svg(780, 248, b, "Štruktúra odborného článku a odporúčané poradie čítania");
  };

  /* Modul 7: priama citácia vs parafráza */
  D.cite = function () {
    var b = rect(10, 10, 360, 150, C) + rect(410, 10, 360, 150, N);
    b += t(26, 38, "Priama citácia", { size: 17, w: 800 }) + t(426, 38, "Parafráza", { size: 17, w: 800, fill: W });
    var l1 = ["doslovný text v úvodzovkách", "+ autor, rok, strana", "krátka, len keď je presné znenie", "dôležité (definícia, výrok)"];
    var l2 = ["vlastnými slovami a vetou", "+ autor, rok (strana odporúčaná)", "zachová význam, mení štruktúru", "najčastejší spôsob v odbornom texte"];
    l1.forEach(function (s, i) { b += t(26, 66 + i * 22, s, { size: 14, w: 500 }); });
    l2.forEach(function (s, i) { b += t(426, 66 + i * 22, s, { size: 14, w: 500, fill: W }); });
    b += t(26, 180, "V OBOCH PRÍPADOCH uvádzaš zdroj. Bez zdroja ide o plagiát.", { size: 15, w: 800, fill: R });
    return svg(780, 196, b, "Rozdiel medzi priamou citáciou a parafrázou");
  };

  /* Modul 9: proces workshopu */
  D.process = function () {
    var s = ["Otázka", "Kľúčové slová", "Reťazec", "Zdroje", "AI podpora", "Overenie", "Záznamy", "Výber info", "Odsek", "Literatúra"];
    var b = "";
    s.forEach(function (x, i) {
      var col = i % 5, row = Math.floor(i / 5);
      var xx = 10 + col * 150, yy = 14 + row * 80;
      b += rect(xx, yy, 136, 62, i % 2 ? N : B);
      b += '<circle cx="' + (xx + 22) + '" cy="' + (yy + 31) + '" r="14" fill="' + S + '"/>' + t(xx + 22, yy + 36, i + 1, { size: 14, w: 800, fill: N, a: "middle" });
      b += t(xx + 44, yy + 36, x, { size: 14, w: 700, fill: W });
    });
    return svg(780, 180, b, "Desať krokov záverečného workshopu");
  };

  /* Úvod: dekoratívny motív – naskladané dokumenty a lupa (jednoduché štvorce) */
  D.hero = function () {
    var b = rect(40, 120, 220, 260, "#0A3D8F") + rect(90, 80, 220, 260, "#0F4CAF", "#0F4CAF") + rect(140, 40, 220, 260, W);
    for (var i = 0; i < 6; i++) b += rect(164, 74 + i * 28, i % 3 === 2 ? 110 : 172, 10, i === 1 ? S : L);
    b += '<circle cx="330" cy="290" r="62" fill="none" stroke="' + S + '" stroke-width="14"/><path d="M376 336 L430 390" stroke="' + S + '" stroke-width="16"/>';
    b += '<path d="M300 280 l18 20 l34 -42" stroke="#fff" stroke-width="10" fill="none"/>';
    return svg(460, 420, b, "Ilustrácia: dokumenty a lupa s fajkou");
  };

  MZ.diagrams = D;
})();
