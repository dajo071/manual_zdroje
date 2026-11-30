/* MODUL 2 – Kde vyhľadávať kvalitné zdroje? */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  MZ.modules.push({
    id: 2, short: "Kde hľadať zdroje", icon: "db", min: 40,
    title: "Kde vyhľadávať kvalitné zdroje?",
    lead: "Spoznáš odborné databázy a oficiálne zdroje štatistík. Dozvieš sa, čo je v nich naozaj bezplatné a ktorý nástroj použiť na čo.",
    learn: [
      "vysvetlíš, na čo slúžia Google Scholar, Web of Science, Scopus, Semantic Scholar, OpenAlex a Crossref,",
      "nájdeš oficiálne štatistiky v Eurostate a v databázach Štatistického úradu SR a oficiálne dokumenty inštitúcií (EK, OECD),",
      "rozlíšiš **bezplatné vyhľadávanie**, **otvorený prístup** k plnému textu a **platený (inštitucionálny) prístup**,",
      "podľa toho, čo hľadáš, vyberieš správny nástroj a vieš s ním začať.",
    ],
    explain: [
      { t: "p", x: "Pri práci s odbornými zdrojmi používaš **viac nástrojov naraz**. Jeden hľadá články, iný overuje DOI, ďalší ponúka oficiálne čísla. Žiadny nie je dokonalý. Ukážeme si ich spolu s tým, čo vieš zistiť, čo nie a čo to stojí." },
      { t: "h3", x: "Tri veci, ktoré sa často zamieňajú" },
      {
        t: "table", as: "cards", rowHead: true, head: ["Pojem", "Čo to znamená", "Príklad"], cap: "Rozdiel medzi bezplatným vyhľadávaním, otvoreným prístupom a platným prístupom",
        rows: [
          ["Bezplatné vyhľadávanie", "Zadarmo zistíš, že publikácia existuje, a vidíš jej názov, často aj abstrakt. **Plný text nemusí byť zdarma.**", "Google Scholar, Semantic Scholar, Crossref"],
          ["Otvorený prístup (Open Access)", "Plný text je legálne zdarma pre všetkých, často s licenciou typu Creative Commons.", "Walters & Wilder (2023) a Zawacki-Richter et al. (2019) sú v otvorenom prístupe"],
          ["Platený / inštitucionálny prístup", "Databázu alebo článok sprístupňuje **licencia**, ktorú platí inštitúcia (škola, univerzita) alebo ju platíš ty.", "Web of Science, Scopus; mnohé články v časopisoch"],
        ],
      },
      { t: "callout", kind: "warn", title: "Nie všetko je zadarmo", x: "To, že nájdeš záznam o publikácii, ešte neznamená, že si ju môžeš zdarma prečítať. Na sťahovanie platených článkov **nepoužívaj nelegálne stránky**. Skús „All versions“ v Google Scholar, hľadaj verziu v otvorenom prístupe, požiadaj školskú či univerzitnú knižnicu alebo kontaktuj autora." },

      { t: "h3", x: "Ktorý nástroj použiť na čo?" },
      { t: "p", x: "Nižšie je rýchly prehľad. Interaktívny výber „Čo hľadám?“ nájdeš v časti Vyskúšaj si to." },
      {
        t: "table", fold: "Prehľadová tabuľka všetkých nástrojov", rowHead: true, head: ["Nástroj", "Čo v ňom nájdeš", "Vyhľadávanie", "Plný text", "Hodí sa na"], cap: "Prehľad nástrojov",
        rows: [
          ["Google Scholar", "články, knihy, práce, preprinty", "zdarma", "niekedy otvorený", "prvé zmapovanie, overenie názvu"],
          ["Web of Science", "citačná databáza výberu časopisov", "platené (cez inštitúciu)", "cez knižnicu / vydavateľa", "kvalitná literatúra, citačné väzby"],
          ["Scopus", "citačná databáza abstraktov", "platené (cez inštitúciu); Preview obmedzene", "cez knižnicu / vydavateľa", "kvalitná literatúra, overenie časopisu"],
          ["Semantic Scholar", "vedecké práce s AI zhrnutiami", "zdarma", "ak je otvorený", "orientácia, príbuzné práce"],
          ["OpenAlex", "otvorené metadáta o publikáciách", "zdarma (API od 13. 2. 2026 s kľúčom)", "len odkazy na otvorené verzie", "analýzy a otvorené dáta"],
          ["Crossref", "metadáta registrované cez DOI", "zdarma", "nie (len odkazy)", "**overenie DOI a citácií**"],
          ["Eurostat", "štatistiky EÚ", "zdarma", "údaje zdarma", "čísla a porovnanie krajín"],
          ["Štatistický úrad SR", "štatistiky Slovenska", "zdarma", "údaje zdarma", "slovenské údaje, regióny"],
          ["EK, OECD, UNESCO…", "správy a politiky", "zdarma / čiastočne", "často PDF zdarma", "kontext, politiky"],
        ],
      },
      { t: "callout", kind: "info", title: "Stav overenia", x: "Informácie o nástrojoch nižšie som overoval 27. 11. 2026 z oficiálnych stránok alebo oficiálnej dokumentácie. U každého nástroja vidíš, **čo bolo overené a čo nie**. Ceny, limity a funkcie sa menia, preto sa na oficiálnu stránku vždy pozri aj sám." },
      { t: "h3", x: "Nástroje podľa toho, čo hľadáš" },
      { t: "p", x: "Klikni na kartičku: zobrazí sa, na čo nástroj slúži, jeho obmedzenia, ako začať, cena a odkaz na oficiálnu stránku." },
      {
        t: "toolgrid", groups: [
          { t: "Hľadanie odborných článkov (zdarma)", x: "Na prvé zmapovanie témy.", ids: ["scholar", "s2", "openalex"] },
          { t: "Citačné databázy (platené, cez školu alebo univerzitu)", x: "Kvalitné časopisy a citačné väzby.", ids: ["wos", "scopus"] },
          { t: "Overovanie citácií, DOI a časopisov", x: "Tvoj hlavný nástroj kontroly.", ids: ["crossref", "doaj"] },
          { t: "Oficiálne štatistiky", x: "Čísla a medzinárodné porovnania.", ids: ["eurostat", "susr"] },
          { t: "Správy a politiky inštitúcií", ids: ["inst"] },
          { t: "Knižnica a odborná pomoc", ids: ["ukzu"] },
        ],
      },
    ],
    example: [
      {
        t: "example", title: "Praktický príklad: téma „AI vo vzdelávaní zamestnancov“", blocks: [
          { t: "p", x: "Ako vyzerá cesta od otázky k zdrojom, ak použiješ **viac nástrojov**? Toto je ukážka, nie jediný správny postup." },
          {
            t: "reveal", label: "Ukáž ďalší krok", items: [
              { h: "Orientácia (Semantic Scholar alebo Google Scholar)", x: "Zadáš anglické pojmy (modul 3). Čítaš nadpisy a abstrakty, všímaš si, **ktoré pojmy sa opakujú** (napr. „workplace learning“)." },
              { h: "Overenie jedného zistenia (Crossref)", x: "Pri zaujímavom článku (napr. Callari & Puppione, 2025) otvoríš jeho DOI a porovnáš autorov, rok a časopis." },
              { h: "Čísla (Eurostat)", x: "Chceš doložiť, aká časť dospelých sa vzdeláva: nájdeš dataset `trng_lfse_01`, nastavíš krajinu a rok a zapíšeš si definíciu ukazovateľa." },
              { h: "Slovenský kontext (Štatistický úrad SR)", x: "Doplníš slovenské údaje a poznačíš si názov tabuľky, kód a dátum prevzatia." },
              { h: "Politiky a porovnanie (EK, OECD, UNESCO)", x: "Pre širší rámec otvoríš správu inštitúcie, ktorú si ulož aj s DOI." },
              { h: "Kvalitné časopisy (Scopus / Web of Science)", x: "Ak ti k nim škola alebo UNIZA sprístupní prístup, overíš v nich, či sú tvoje kľúčové zdroje v odbornej databáze." },
            ],
          },
        ],
      },
    ],
    watch: [
      { t: "callout", kind: "warn", title: "Google Scholar nie je zoznam „dobrých“ časopisov", x: "Zobrazuje aj preprinty a práce bez recenzie. Vždy zisti, **kde** bola práca zverejnená." },
      { t: "callout", kind: "warn", title: "Počty citácií sa líšia", x: "Každá databáza počíta citácie z iného súboru textov. Číslo z Google Scholar preto nie je to isté ako v Scopus alebo Web of Science. Neporovnávaj ich medzi sebou." },
      { t: "callout", kind: "bad", title: "Čo som nemohol overiť", x: "Podmienky prístupu k Web of Science a Scopus pre stredoškolákov a konkrétne licencie UNIZA sa mi nepodarilo z verejných zdrojov overiť. **Neslubuj si, že budeš mať prístup.** Opýtaj sa knižnice alebo školiteľa, a vo svojej práci uveď, ktoré databázy si skutočne použil." },
      { t: "callout", kind: "tip", title: "Niektoré weby blokujú roboty, nie ľudí", x: "Pri kontrole odkazov sa niektoré stránky (napr. Scopus, OECD, ŠÚ SR) automatickým nástrojom nezobrazili, v prehliadači fungujú. Ak odkaz nefunguje, skús iný prehliadač alebo vyhľadaj názov stránky." },
    ],
    tryit: [
      { t: "widget", name: "toolPicker" },
      {
        t: "mq", id: "m2-q1", q: "Od AI máš DOI a chceš rýchlo zistiť, či publikácia existuje a či sa autori, rok a časopis zhodujú s citáciou. Čo použiješ?",
        opts: ["Web of Science (bez prístupu)", "Wikipédiu", "ChatGPT: opýtaš sa, či to je správne", "Crossref alebo odkaz doi.org"], correct: 3,
        why: "Crossref ukladá metadáta, ktoré zadali vydavatelia pri registrácii DOI. Tvoja kontrola je tým nezávislá od AI. Chatbot by ti mohol „potvrdiť“ aj neexistujúci zdroj.",
      },
      {
        t: "mq", id: "m2-q2", q: "Čo znamená, že Scopus je platená databáza?",
        opts: ["Pri každom vyhľadávaní zaplatíš poplatok", "Prístup obvykle zabezpečuje licencia inštitúcie (škola, univerzita). Bez nej máš len obmedzené funkcie.", "Nedá sa v ňom nič nájsť", "Je v ňom len slovenčina"], correct: 1,
        why: "Scopus je licencovaný produkt vydavateľstva Elsevier. Podľa jeho podpory majú nepredplatitelia len obmedzený Scopus Preview (napr. autori a metriky časopisov). Prístup sa preto rieši cez knižnicu.",
      },
      {
        t: "task", id: "m2-t1", title: "Vyskúšaj tri nástroje na jednej téme",
        blocks: [
          { t: "ol", items: [
            "Zadaj vo vyhľadávači **Google Scholar** jednu anglickú frázu k svojej téme (v úvodzovkách). Zapíš si počet výsledkov a názov prvého výsledku.",
            "Rovnaký dotaz vlož do **Semantic Scholar**. Čím sa líši zoznam výsledkov?",
            "Zoberieš jeden nájdený článok s DOI a vyhľadáš ho v **Crossrefe** (vyhľadávač alebo `doi.org`). Zhodujú sa autori, rok, časopis?",
          ] },
        ],
        fields: [
          { id: "m2-f1", label: "Dotaz, ktorý som zadal", rows: 1 },
          { id: "m2-f2", label: "Čo som zistil v každom nástroji (výsledky, rozdiely)", rows: 5 },
          { id: "m2-f3", label: "Zhodovali sa údaje v Crossrefe? Ak nie, čo bolo inak?", rows: 3 },
        ],
      },
      {
        t: "task", id: "m2-t2", title: "Zisti, ku ktorým databázam máš prístup",
        blocks: [{ t: "p", x: "Opýtaj sa knižnice vo svojej škole alebo konzultanta z UNIZA, či máš prístup k Web of Science alebo Scopus a ako sa k nim prihlásiť. Pozri si aj web [Žilinskej univerzitnej knižnice](https://ukzu.uniza.sk/)." }],
        fields: [{ id: "m2-f4", label: "Čo som zistil (kto mi odpovedal a aké sú podmienky prístupu)", rows: 3 }],
      },
    ],
    remember: [
      "Používaj **viac nástrojov**: jeden hľadá, iný overuje, ďalší dodá čísla.",
      "**Bezplatné vyhľadávanie ≠ otvorený prístup ≠ platený prístup.** Zistiť, že článok existuje, neznamená, že si ho môžeš zdarma prečítať.",
      "**Crossref a DOI** sú tvoj hlavný nástroj na kontrolu citácií od AI.",
      "Čísla hľadaj v **oficiálnych štatistikách** (Eurostat, ŠÚ SR) a vždy si zapíš definíciu, rok a dátum prevzatia.",
      "Čo sa nedá overiť, nepíš ako fakt. A pri každom nástroji si vždy skontroluj aktuálne podmienky.",
    ],
  });
})();
