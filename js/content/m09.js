/* MODUL 9 – Záverečný praktický workshop */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  MZ.modules.push({
    id: 9, short: "Záverečný workshop", icon: "target", min: 180, badge: { t: "Dobrovoľné", s: "Dobrovoľné", k: "opt" },
    title: "Záverečný praktický workshop",
    lead: "Dobrovoľná časť kurzu: prejdeš celým procesom od otázky po zoznam literatúry na jednej téme. Výsledkom je tvoj vlastný rešeršný prehľad, ktorý si uložíš, vytlačíš alebo exportuješ.",
    learn: [
      "zvládneš celý postup: **otázka → kľúčové slová → reťazec → zdroje → AI podpora → overenie → záznamy → výber informácií → odsek → literatúra**,",
      "nájdeš a vyhodnotíš **aspoň 3 relevantné zdroje**,",
      "napíšeš odsek z **aspoň 2 zdrojov** so správnymi citáciami,",
      "vytvoríš **rešeršný prehľad**, ktorý môžeš odovzdať.",
    ],
    explain: [
      { t: "callout", kind: "tip", title: "Workshop je dobrovoľný", x: "Môžeš ho preskočiť a prejsť rovno na záverečný test. Odporúčame ho tým, ktorí si chcú celý postup vyskúšať na vlastnej téme: je to najlepšia príprava na samostatný projekt." },
      { t: "callout", kind: "info", title: "Zadanie workshopu", x: "„**Ako môže umelá inteligencia zlepšiť vzdelávanie a rozvoj zamestnancov?**“ Môžeš ju v kroku 1 spresniť na užšiu otázku (napr. konkrétne odvetvie, typ školenia, rizika)." },
      { t: "fig", name: "process", cap: "Desať krokov workshopu. V pracovnej ploche nižšie ich nájdeš v rovnakom poradí." },
      {
        t: "table", rowHead: true, head: ["Krok", "Čo robíš", "Minimálny výsledok"], cap: "Kroky workshopu",
        rows: [
          ["1. Výskumná otázka", "spresníš zadanie na otázku, na ktorú sa dá odpovedať", "jedna konkrétna otázka"],
          ["2. Kľúčové slová", "pojmy, synonymá, anglické výrazy", "aspoň 2 pojmy s 2+ variantmi"],
          ["3. Vyhľadávací reťazec", "spojíš pojmy s AND/OR", "reťazec s AND a OR"],
          ["4. Zdroje", "nájdeš odborné zdroje", "**aspoň 3 relevantné zdroje**"],
          ["5. AI podpora", "použiješ aspoň jeden AI nástroj (ak môžeš) a zapíšeš, ako", "záznam o použití AI, alebo vysvetlenie, prečo AI nepoužívaš"],
          ["6. Overenie", "overíš existenciu a dôveryhodnosť zdrojov", "pri každom zdroji: existencia a 10 kritérií"],
          ["7. Záznamy", "z každého zdroja vytvoríš stručný záznam", "záznam pre každý zdroj"],
          ["8. Výber informácií", "vyberieš informácie na použitie", "aspoň 2 výbery"],
          ["9. Vlastný odsek", "napíšeš odsek s citáciami", "odsek s **aspoň 2 zdrojmi**"],
          ["10. Literatúra", "vytvoríš zoznam podľa APA 7", "zoznam všetkých použitých zdrojov"],
        ],
      },
      { t: "h3", x: "Čo je v pracovnej ploche" },
      {
        t: "ul", items: [
          "**Zápis zdrojov** s odkazmi, DOI, vydavateľom a spôsobom nájdenia,",
          "**hodnotenie dôveryhodnosti** (10 kritérií so skóre) a kontrola existencie,",
          "**poznámky** a záznamy podľa šablóny z modulu 6,",
          "**záznam o použití AI** (nástroj, účel, čo si overil),",
          "**vlastný odsek** s kontrolou citácií a automaticky generovaný **zoznam literatúry**,",
          "**finálny rešeršný prehľad** (tlač) a **export** do CSV alebo JSON.",
        ],
      },
      { t: "callout", kind: "tip", title: "Ukladanie a súkromie", x: "Údaje sa ukladajú **iba v tvojom prehliadači** (nič sa neposiela na server). Ak sa prehliadač vyčistí alebo použiješ iné zariadenie, údaje zmiznú. Preto si priebežne rob **export (JSON)** a ukladaj ho do bezpečného úložiska." },
    ],
    example: [
      {
        t: "example", title: "Praktický príklad: ukážka vyplnenej pracovnej plochy", blocks: [
          { t: "p", x: "V nástroji nižšie je tlačidlo **„Načítať ukážku“**. Naplní plochu skutočnými, **overenými** zdrojmi z tohto manuálu (Callari & Puppione, 2025; Zawacki-Richter et al., 2019; Walters & Wilder, 2023), ukážkovou otázkou, reťazcom a odsekom. Slúži ako vzor. **Vlastnú prácu rob na vlastných zdrojoch.**" },
          { t: "ul", items: [
            "**Ukážková otázka:** „Aké prínosy a riziká prináša využitie generatívnej AI pri vzdelávaní zamestnancov?“",
            "**Ukážkový reťazec:** `(\"generative AI\" OR \"artificial intelligence\") AND (\"workplace learning\" OR \"employee training\")`.",
            "Pri ukážkových zdrojoch je overenie z Crossrefu zapísané; pri ostatných poliach sa rozhodni sám.",
          ] },
        ],
      },
    ],
    watch: [
      { t: "callout", kind: "warn", title: "Overuj hneď, nie na konci", x: "Zdroj označ ako „overený“ až po otvorení DOI a porovnaní údajov. Neoverené zdroje sa v prehľade zobrazia s upozornením." },
      { t: "callout", kind: "warn", title: "Nepoužívaj zdroje len preto, že ich je dosť", x: "Tri dobré, prečítané a pochopené zdroje majú väčšiu hodnotu než desať zdrojov z abstraktov." },
      { t: "callout", kind: "bad", title: "AI nepíše tvoj odsek", x: "V kroku 9 píšeš sám. AI môže najviac dať spätnú väzbu na hotový odsek a použitie uvedieš v kroku 5." },
      { t: "callout", kind: "tip", title: "Čas a rozloženie", x: "Plánuj 2 – 3 hodiny na viac sedení. Po každom kroku skontroluj, že údaje sú uložené (zobrazí sa „Uložené“)." },
    ],
    tryit: [{ t: "widget", name: "workshop" }],
    remember: [
      "Pracovný postup je **opakovateľný**: otázka → pojmy → reťazec → zdroje → overenie → záznamy → odsek → literatúra.",
      "Minimum: **3 overené zdroje**, **1 odsek z 2 zdrojov**, **zoznam literatúry** a **záznam o použití AI**.",
      "Každý zdroj najprv **overíš**, potom **prečítaš**, až potom **použiješ**.",
      "Údaje sú len v tvojom prehliadači: **exportuj JSON** ako zálohu.",
      "Výsledok má byť **tvoj**: AI ti pomohla, ale myslíš, píšeš a zodpovedáš ty.",
    ],
  });
})();
