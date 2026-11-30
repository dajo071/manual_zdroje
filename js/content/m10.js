/* MODUL 10 – Záverečný test vedomostí */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  MZ.modules.push({
    id: 10, short: "Záverečný test", icon: "check", min: 25, badge: { t: "Povinná súčasť kurzu", s: "Povinné", k: "req" },
    title: "Záverečný test vedomostí",
    lead: "Odporúčaná povinná súčasť kurzu. Test má 18 otázok z modulov 1 až 8. Po každej odpovedi dostaneš vysvetlenie, na konci skóre a odporúčanie, ktoré kapitoly si zopakovať. Potom nasleduje krátka spätná väzba.",
    learn: [
      "overíš si vedomosti zo všetkých modulov,",
      "precvičíš **rozpoznanie problematického zdroja**, **nesprávnej citácie**, **hodnotenie výstupu AI** a **praktické rozhodovanie**,",
      "zistíš, ktoré kapitoly si máš zopakovať.",
    ],
    explain: [
      { t: "callout", kind: "info", title: "Test je odporúčaná povinná súčasť kurzu", x: "Workshop (modul 9) je dobrovoľný, test však odporúčame dokončiť každému. Po teste nájdeš krátky formulár spätnej väzby (asi minúta)." },
      { t: "p", x: "Test je určený pre samostatné učenie. Po každej odpovedi uvidíš, či je správna, **prečo** a **ktorá možnosť je správna**. Výsledok sa uloží, takže ho môžeš po obnovení stránky pozrieť znova. Test môžeš opakovať." },
      {
        t: "table", rowHead: true, head: ["Typ otázky", "Počet", "Čo precvičuje"], cap: "Typy otázok v teste",
        rows: [
          ["Výber z možností", "6", "pojmy, databázy, vyhľadávanie"],
          ["Identifikácia problematického zdroja", "4", "moduly 1 a 5"],
          ["Rozpoznanie nesprávneho citovania", "3", "modul 7 (citovanie zdrojov)"],
          ["Hodnotenie výstupov AI", "3", "moduly 4 a 8"],
          ["Praktické rozhodovanie", "2", "všetky moduly"],
        ],
      },
    ],
    example: [
      {
        t: "example", title: "Ukážka riešenia jednej otázky", blocks: [
          { t: "p", x: "**Otázka:** AI ti poskytne zdroj. Čo urobíš ako prvé?" },
          { t: "ul", items: ["A: Skopírujem ho do zoznamu literatúry.", "B: Opýtam sa AI, či to je pravda.", "C: **Vyhľadám jeho presný názov a DOI a porovnám údaje.**", "D: Zdroj vynechám, lebo AI nemožno veriť."] },
          { t: "p", x: "**Správne je C.** Overenie robíš nezávisle od AI (Google Scholar, Crossref). Možnosť B nie je nezávislé overenie a D je zbytočne prísna: zdroj môže byť skutočný a hodnotný." },
        ],
      },
    ],
    watch: [
      { t: "callout", kind: "tip", title: "Nepíš test z pamäte, uč sa z vysvetlení", x: "Ak odpovieš nesprávne, prečítaj si vysvetlenie a vráť sa do príslušného modulu. Dôležité je, aby si pochopil **prečo**." },
      { t: "callout", kind: "info", title: "Test slúži len na tvoje samostatné učenie", x: "Výsledok sa neposiela nikam. Je len v tvojom prehliadači." },
    ],
    tryit: [{ t: "widget", name: "quiz" }],
    remember: [
      "Správny postup pri zdroji od AI: **vyhľadať názov, overiť DOI v Crossrefe, prečítať, posúdiť 10 kritérií, až potom použiť**.",
      "Test ti ukáže, ktoré kapitoly zopakovať. Zopakuj ich a skús znova.",
      "Cieľom nie je skóre, ale **samostatné a kritické zaobchádzanie so zdrojmi**.",
    ],
  });
})();
