/* MODUL 6 – Ako správne čítať odborný článok? */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  /* Abstrakt: Zawacki-Richter et al. (2019), CC BY 4.0, text overený v Crossrefe 27. 11. 2026. */
  var ABSTRACT =
    "According to various international reports, Artificial Intelligence in Education (AIEd) is one of the currently emerging fields in educational technology. Whilst it has been around for about 30 years, it is still unclear for educators how to make pedagogical advantage of it on a broader scale, and how it can actually impact meaningfully on teaching and learning in higher education. This paper seeks to provide an overview of research on AI applications in higher education through a systematic review. Out of 2656 initially identified publications for the period between 2007 and 2018, 146 articles were included for final synthesis, according to explicit inclusion and exclusion criteria. The descriptive results show that most of the disciplines involved in AIEd papers come from Computer Science and STEM, and that quantitative methods were the most frequently used in empirical studies. The synthesis of results presents four areas of AIEd applications in academic support services, and institutional and administrative services: 1. profiling and prediction, 2. assessment and evaluation, 3. adaptive systems and personalisation, and 4. intelligent tutoring systems. The conclusions reflect on the almost lack of critical reflection of challenges and risks of AIEd, the weak connection to theoretical pedagogical perspectives, and the need for further exploration of ethical and educational approaches in the application of AIEd in higher education.";
  MZ.abstractSample = ABSTRACT;

  MZ.modules.push({
    id: 6, short: "Čítanie článku", icon: "doc", min: 40,
    title: "Ako správne čítať odborný článok?",
    lead: "Odborný článok sa nečíta od začiatku do konca ako román. Naučíš sa poradie, v ktorom za pár minút zistíš, či sa oplatí čítať ďalej, a ako si z neho urobiť použiteľný záznam.",
    learn: [
      "poznáš **štruktúru** odborného článku (Abstract až References),",
      "za niekoľko minút posúdiš, či je článok **relevantný**,",
      "použiješ **7-krokový postup čítania**,",
      "vyplníš **šablónu záznamu** o článku, ktorú použiješ aj vo workshope.",
    ],
    explain: [
      { t: "p", x: "Odborné články majú takmer vždy rovnakú kostru. Keď ju poznáš, vieš, **kde čo hľadať**, a nemusíš rozumieť každému slovu. Najčastejšia kostra v empirických štúdiách sa označuje IMRaD (Introduction, Methods, Results, and Discussion)." },
      { t: "fig", name: "imrad", cap: "Typická štruktúra článku a odporúčané poradie čítania. Nie všetky články majú samostatnú Literature review a niektoré majú iné pomenovania častí." },
      {
        t: "table", as: "cards", rowHead: true, head: ["Časť", "Čo obsahuje", "Čo v nej hľadáš"], cap: "Časti odborného článku",
        rows: [
          ["Abstract", "stručné zhrnutie celého článku (cieľ, metóda, výsledky, záver)", "či je téma relevantná; základné informácie o štúdii"],
          ["Introduction", "dôvod štúdie, problém, výskumná otázka", "**cieľ a otázka**; prečo je téma dôležitá"],
          ["Literature Review", "prehľad doterajších poznatkov", "pojmy, ďalšie zdroje, medzera, ktorú štúdia rieši"],
          ["Methodology", "postup: vzorka, nástroje, zber údajov, analýza", "**ako zistili** výsledky; či je postup primeraný"],
          ["Results", "výsledky (tabuľky, grafy, čísla)", "čo konkrétne zistili, bez interpretácie"],
          ["Discussion", "význam výsledkov, porovnanie s inými štúdiami, **limity**", "ako výsledky vysvetľujú; **obmedzenia štúdie**"],
          ["Conclusion", "záver a odporúčania", "zhrnutie a využitie vo vašej téme"],
          ["References", "použitá literatúra", "ďalšie zdroje; či autori citujú odborné a rôznorodé zdroje"],
        ],
      },
      { t: "h3", x: "Odporúčaný postup čítania" },
      {
        t: "reveal", label: "Ukáž ďalší krok", items: [
          { h: "Názov a abstrakt", x: "O čom to je? Je to **empirická štúdia**, prehľad alebo názorový text? Zhoduje sa téma s tvojou otázkou? Ak nie, skonči." },
          { h: "Cieľ výskumu", x: "Prečítaj záver Introduction. Hľadaj vety typu „The aim of this study…“, „This paper seeks to…“." },
          { h: "Metodika", x: "Aká vzorka (koľko, kto)? Akým nástrojom (dotazník, rozhovor, experiment, analýza dokumentov)? Aké obdobie? Ak metodika chýba alebo je nejasná, výsledky ber opatrne." },
          { h: "Výsledky", x: "Pozri si hlavné tabuľky a grafy. Zapíš si 2 – 3 konkrétne zistenia a číslo/ stranu, kde ich nájdeš." },
          { h: "Diskusia a obmedzenia", x: "Čo autori z výsledkov vyvodzujú? Aké obmedzenia (limitations) sami uvádzajú? To je kľúč na to, na čo sa **dá** a na čo **nedá** zovšeobecniť." },
          { h: "Záver", x: "Je záver podložený výsledkami? Neprehnali autori význam štúdie?" },
          { h: "Použité zdroje", x: "Nájdi 2 – 3 kľúčové zdroje, ktoré by si mohol použiť. Odborný článok je tak aj mapa, ako nájsť ďalšie zdroje." },
        ],
      },
      { t: "h3", x: "Trojminútový test relevantnosti" },
      {
        t: "check", id: "m6-triage", title: "Pred čítaním celého článku odpovedz:", items: [
          "Zhoduje sa **téma** článku s mojou otázkou (nie len niekoľko rovnakých slov)?",
          "Zhoduje sa **kontext** (vek, krajina, odvetvie)? Ak nie, viem to vo svojej práci vysvetliť?",
          "Je to **typ zdroja**, ktorý potrebujem (dáta, prehľad, teória)?",
          "Je dostatočne **aktuálny** pre moju tému?",
          "Je z **kontrolovaného zdroja** (časopis s recenziou, inštitúcia)?",
        ],
      },
      { t: "callout", kind: "tip", title: "Ako čítať článok v angličtine", tag: "metodika", items: [
        "Začni **tabuľkami a grafmi**: čísla ti povedia veľa aj bez prekladu.",
        "Čítaj vety s kľúčovými slovami z úvodu (*aim*, *method*, *results*, *limitations*).",
        "Neznáme odborné slovo si zapíš do **slovníka** a pripíš preklad. Nepreklápaj celý článok bezmyšlienkovite do slovenčiny.",
        "Preklad (alebo AI) použi na **pochopenie** častí, ktoré si prečítal, nie ako náhradu čítania.",
      ] },
      { t: "h3", x: "Šablóna záznamu o článku" },
      { t: "p", x: "Každý článok, z ktorého chceš čerpať, zhrň do jednej šablóny. Vďaka nej neskôr nájdeš, čo si čítal, a rozlíšiš, čo píšu autori a čo si ty myslíš." },
      { t: "widget", name: "articleTemplate" },
    ],
    example: [
      {
        t: "example", title: "Praktický príklad: záznam podľa abstraktu (Walters & Wilder, 2023)", blocks: [
          { t: "p", x: "Z overeného abstraktu vypĺňame šablónu. Údaje o obmedzeniach sa z abstraktu zistiť nedajú, preto ich **poctivo označíme ako nezistené**." },
          {
            t: "table", rowHead: true, head: ["Pole", "Záznam"], cap: "Vyplnená šablóna",
            rows: [
              ["Citácia a DOI", "Walters, W. H., & Wilder, E. I. (2023). *Scientific Reports, 13*(1), Article 14045. `10.1038/s41598-023-41032-5`"],
              ["Cieľ / otázka", "Posúdiť jeden druh „halucinácie“: **vymyslené bibliografické citácie** generované ChatGPT."],
              ["Metodika", "ChatGPT-3.5 a ChatGPT-4 napísali krátke literárne prehľady na 42 témach. Autori následne **hľadali v databázach a na webe**, či citácie existujú, a či majú chyby a ako sedí formát APA."],
              ["Vzorka", "84 prác, **636 citácií**"],
              ["Hlavné zistenia", "Vymyslených bolo **55 %** citácií pri ChatGPT-3.5 a **18 %** pri GPT-4. Medzi skutočnými malo podstatné chyby **43 %** (GPT-3.5), resp. **24 %** (GPT-4)."],
              ["Obmedzenia podľa autorov", "**Z abstraktu sa nedá zistiť.** Otvoriť Discussion. Abstrakt len uvádza: „GPT-4 je veľké zlepšenie, problémy zostávajú.“"],
              ["Relevantnosť pre moju tému", "Veľmi vysoká pre modul o overovaní zdrojov od AI. Pozor: ide o **konkrétne verzie** modelov z roku 2023."],
              ["Môj záver", "Každý zdroj od AI overím v Crossrefe a Google Scholar (vlastný záver, nie tvrdenie autorov)."],
            ],
          },
        ],
      },
    ],
    watch: [
      { t: "callout", kind: "warn", title: "Abstrakt nie je celý článok", x: "Obsahuje len to, čo chceli autori zdôrazniť. Obmedzenia a metodické detaily sú často až v texte. Pred použitím dôležitého tvrdenia otvor plný text." },
      { t: "callout", kind: "warn", title: "Rozlišuj autorov a seba", x: "Do poznámok píš zvlášť: „autori uvádzajú“ a „ja si myslím“. Neskôr to oddeliť ťažko." },
      { t: "callout", kind: "warn", title: "Výsledky ≠ interpretácia", x: "Číslo v tabuľke je výsledok. Veta „preto AI zlepšuje učenie“ je výklad autorov. Posúď, či výklad z výsledku naozaj vyplýva." },
      { t: "callout", kind: "tip", title: "Zapisuj si strany", x: "Pri dôležitých tvrdeniach si poznač stranu alebo číslo odseku. Potrebuješ ich pri priamych citáciách (modul 7)." },
    ],
    tryit: [
      {
        t: "task", id: "m6-t1", title: "Prečítaj overený abstrakt a vyplň základné polia",
        blocks: [
          { t: "p", x: "Nižšie je abstrakt článku **Zawacki-Richter et al. (2019)**, systematického prehľadu o AI vo vysokom školstve (otvorený prístup, licencia CC BY 4.0; text overený v Crossrefe 27. 11. 2026)." },
          { t: "html", x: '<div class="out" style="font-family:var(--f);white-space:normal;margin-top:12px">' + ABSTRACT + "</div>" },
          { t: "p", x: "Odpovedz vlastnými slovami (po slovensky):" },
        ],
        fields: [
          { id: "m6-f1", label: "1. Čo bolo cieľom článku?", rows: 2 },
          { id: "m6-f2", label: "2. Aká bola metóda a koľko prác autori nakoniec zahrnuli?", rows: 2 },
          { id: "m6-f3", label: "3. Aké hlavné oblasti využitia AI našli?", rows: 3 },
          { id: "m6-f4", label: "4. Aký problém výskumu autori v závere zdôrazňujú?", rows: 2 },
          { id: "m6-f5", label: "5. Je článok relevantný pre tému „AI vo vzdelávaní zamestnancov“? Prečo (čiastočne)?", rows: 3 },
        ],
        selfcheck: [
          { t: "ol", items: [
            "Prehľad výskumu využitia AI vo vysokom školstve pomocou systematického prehľadu.",
            "Systematický prehľad podľa stanovených kritérií: z 2 656 identifikovaných publikácií (obdobie 2007 – 2018) zahrnuli 146 článkov.",
            "Štyri oblasti: (1) profilovanie a predikcia, (2) hodnotenie, (3) adaptívne systémy a personalizácia, (4) inteligentné tutorské systémy.",
            "Takmer chýbajúcu kritickú reflexiu výziev a rizík AI, slabé prepojenie s pedagogickými teóriami a potrebu preskúmať etické a edukačné prístupy.",
            "Čiastočne: je o **vysokých školách** a o rokoch 2007 – 2018 (staršie obdobie, pred generatívnou AI). Hodí sa na pojmy a prehľad, nie ako priamy dôkaz o firmách.",
          ] },
        ],
      },
      {
        t: "mq", id: "m6-q1", q: "Kde v článku nájdeš najskôr obmedzenia štúdie (čo sa z nej nedá vyvodiť)?",
        opts: ["V časti Discussion (prípadne Limitations)", "V názve", "V zozname literatúry", "V poďakovaní"], correct: 0,
        why: "Autori obmedzenia opisujú zvyčajne v diskusii alebo v samostatnej podčasti Limitations. Abstrakt ich často vynechá.",
      },
      {
        t: "mq", id: "m6-q2", q: "Čo urobíš ako **prvé**, keď dostaneš nový článok?",
        opts: ["Prečítam celý článok od začiatku", "Skopírujem záver do práce", "Prečítam názov a abstrakt a rozhodnem, či je relevantný", "Prejdem priamo na zoznam literatúry"], correct: 2,
        why: "Názov a abstrakt ti za minútu povedia, či sa vôbec oplatí pokračovať. Až potom čítaš ďalšie časti podľa postupu v tomto module.",
      },
      {
        t: "task", id: "m6-t2", title: "Vyplň šablónu pre vlastný článok",
        blocks: [{ t: "p", x: "Vyber jeden článok z tvojej témy, ktorý si overil (modul 5), a vyplň šablónu v module vyššie. Dbaj na oddelenie „autori uvádzajú“ a „môj záver“. Šablónu môžeš skopírovať alebo vytlačiť." }],
      },
    ],
    remember: [
      "Čítaj v poradí: **názov → abstrakt → cieľ → metodika → výsledky → diskusia/limity → záver → zdroje**.",
      "**Metodika a limity** určujú, čomu možno veriť a na čo zovšeobecniť.",
      "Pred čítaním zváž **relevantnosť**: téma, kontext, typ zdroja, aktuálnosť, kontrola kvality.",
      "Do poznámok zapisuj zvlášť to, čo píšu **autori**, a to, čo **ty** si myslíš.",
      "Každý článok zhrň do **šablóny** vrátane DOI a čísla strany.",
    ],
  });
})();
