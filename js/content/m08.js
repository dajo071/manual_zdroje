/* MODUL 8 – Ako pracovať s AI zodpovedne? */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  MZ.modules.push({
    id: 8, short: "Zodpovedná práca s AI", icon: "shield", min: 35,
    title: "Ako pracovať s AI zodpovedne?",
    lead: "Zodpovedné využitie AI znamená vedieť, čo jej môžeš zveriť, čo nie, a otvorene povedať, ako si ju použil. Dostaneš jasné pravidlá, ktoré platia v projekte aj mimo neho.",
    learn: [
      "povieš, **s čím AI pomôže** (vyhľadávanie, vysvetlenie, sumarizácia) a **s čím nie**,",
      "vysvetlíš, prečo AI **nenahrádza kontrolu pôvodného zdroja**,",
      "rozpoznáš riziká: vymyslené citácie, chybne vysvetlená štatistika, vynechané obmedzenia,",
      "zostavíš **transparentné hlásenie** o využití AI v projekte.",
    ],
    explain: [
      { t: "h3", x: "Šesť základných zásad" },
      {
        t: "cards", items: [
          { t: "1. AI môže pomôcť", x: "Pri hľadaní nápadov a kľúčových slov, vysvetľovaní pojmov, preklade odborných výrazov a prvom zhrnutí **textu, ktorý jej sám vložíš**." },
          { t: "2. AI nenahrádza kontrolu zdroja", x: "Pôvodný článok, dataset alebo správu musíš otvoriť a prečítať sám. Zhrnutie od AI nie je zdroj." },
          { t: "3. AI môže vytvoriť neexistujúce citácie", x: "Walters a Wilder (2023): v 636 citáciách bolo vymyslených 55 % (GPT-3.5) a 18 % (GPT-4). Preto vždy: názov → Google Scholar, DOI → Crossref." },
          { t: "4. AI môže nesprávne interpretovať štatistiku", x: "Môže zameniť podiel a počet alebo percentá a percentuálne body. Over definíciu v metadátach a čísla si prepočítaj." },
          { t: "5. AI môže vynechať obmedzenia výskumu", x: "Môže napísať zhrnutie, v ktorom chýba, že išlo o malú vzorku alebo jednu firmu. Obmedzenia hľadaj v pôvodnom článku." },
          { t: "6. AI výstup nie je odborný zdroj", x: "Do zoznamu literatúry patria pôvodné publikácie. Použitie AI sa uvádza ako nástroj, nie ako dôkaz." },
        ],
      },
      { t: "h3", x: "Ako AI skreslí informáciu: ilustračné príklady" },
      {
        t: "table", as: "cards", rowHead: true, head: ["Riziko", "Ilustračný príklad", "Správne"], cap: "Ilustračné príklady chýb AI",
        rows: [
          ["Zámena percent a percentuálnych bodov", "Podiel vzrástol z 10 % na 12 %. AI napíše: „vzrástol o 2 %“.", "Vzrástol o **2 percentuálne body** (relatívne o 20 %). Čísla v príklade sú vymyslené."],
          ["Vynechané obmedzenie", "Štúdia Callari & Puppione (2025) skúmala **vnímanie** 357 zamestnancov jednej spoločnosti. AI napíše: „AI zlepšuje učenie zamestnancov.“", "„Zamestnanci jednej spoločnosti vnímajú, že nástroj podporuje ich učenie.“ Vnímanie ≠ zmeraný efekt, jedna firma ≠ všetky firmy."],
          ["Zovšeobecnenie", "Štúdia porovnávala dve verzie ChatGPT z roku 2023. AI napíše: „ChatGPT si vymýšľa väčšinu citácií.“", "Vymyslených bolo 55 % (GPT-3.5) a 18 % (GPT-4)."],
          ["Vymyslený zdroj", "AI dá citáciu, ktorá sa v Crossrefe nenachádza.", "Citáciu **nepoužiješ**, kým ju nenájdeš sám."],
        ],
      },
      { t: "h3", x: "Čo môžeš a čo nemôžeš delegovať na AI" },
      { t: "h4", x: "Môžeš delegovať (a výsledok skontrolovať)" },
      {
        t: "tiles", cols: 4, items: [
          { ic: "hash", kind: "good", t: "Kľúčové slová", x: "Návrh pojmov, synoným a preklad výrazov." },
          { ic: "bulb", kind: "good", t: "Vysvetlenie pojmu", x: "Pojem inými slovami." },
          { ic: "layers", kind: "good", t: "Štruktúra", x: "Návrh osnovy projektu alebo odseku." },
          { ic: "doc", kind: "good", t: "Zhrnutie vloženého textu", x: "Potom ho porovnaj s originálom." },
          { ic: "eye", kind: "good", t: "Spätná väzba", x: "Jasnosť a logika tvojho textu." },
          { ic: "target", kind: "good", t: "Precvičovanie", x: "Otázky na tému, ktorú sa učíš." },
          { ic: "list", kind: "good", t: "Forma zoznamu literatúry", x: "Existenciu zdrojov AI neoverí." },
        ],
      },
      { t: "h4", x: "Nesmieš delegovať" },
      {
        t: "tiles", cols: 4, items: [
          { ic: "x", kind: "bad", t: "Písanie za teba", x: "Text, ktorý odovzdáš ako vlastný." },
          { ic: "x", kind: "bad", t: "Vymýšľanie citácií", x: "DOI, citácie a údaje dopĺňaš ty." },
          { ic: "x", kind: "bad", t: "Rozhodnutie o dôveryhodnosti", x: "Zdroj posudzuješ ty (10 kritérií)." },
          { ic: "x", kind: "bad", t: "Náhrada čítania", x: "Pôvodný článok si prečítaj sám." },
          { ic: "x", kind: "bad", t: "Generovanie dát a citátov", x: "Nič si nevymýšľaj ani nenechaj vymyslieť." },
          { ic: "lock", kind: "bad", t: "Osobné údaje", x: "Neposielaj mená, adresy ani dôverné texty." },
          { ic: "alert", kind: "warn", t: "Podmienky a pravidlá", x: "Dodrž vek nástrojov a pravidlá školy." },
        ],
      },
      { t: "p", x: "Rozhodovacia otázka: „Ak by mi niekto vzal AI, dokázal by som ten výstup **vysvetliť, obhájiť a overiť**?“ Ak nie, dal si jej zodpovednosť, ktorú máš ty.", tag: "metodika" },
      { t: "h3", x: "Jednoduché zásady transparentného využívania AI v školskom projekte" },
      {
        t: "check", id: "m8-rules", title: "Moje pravidlá (zaškrtni, čo dodržiavaš):", items: [
          "Najprv sa **riadim pokynmi školy a učiteľa**: ak AI zakazujú alebo obmedzujú, dodržím to.",
          "**Zapisujem**, ktorý nástroj, kedy a na čo som použil (dátum, účel, prompt).",
          "Všetko, čo mi AI navrhla ako zdroj, som **overil** v Crossrefe alebo Google Scholar a prečítal.",
          "Texty píšem **vlastnými slovami**. Čo mi AI navrhla, prepíšem a skontrolujem.",
          "V práci **uvádzam použitie AI** (hlásenie na konci, prípadne citácia chatu podľa APA).",
          "Ak AI nepomohla alebo som jej nerozumel, **napíšem to** (aj to je poctivý výsledok).",
          "Nevkladám osobné údaje, cudzie dôverné texty ani nepublikované práce.",
        ],
      },
      { t: "p", x: "Hlásenie o využití AI môžeš napísať v nástroji nižšie (v časti „Vyskúšaj si to“). Vzor je len návrh: **forma sa riadi pokynmi tvojej školy**.", tag: "metodika" },
      {
        t: "callout", kind: "info", title: "O podmienkach nástrojov", x: "Nástroje majú vlastné podmienky (vek, obsah, ochrana údajov). Nie sú všetky určené pre mladších ako 18 rokov (viď modul 4). Ak si nie si istý, opýtaj sa učiteľa a rodiča a nepoužívaj nástroj, ktorého podmienky nespĺňaš.",
      },
    ],
    example: [
      {
        t: "example", title: "Praktický príklad: dobré a slabé využitie AI v jednom projekte", blocks: [
          { t: "compare", cols: [
            { kind: "good", t: "Poctivý postup", items: [
              "1. Požiadal som AI o **návrh pojmov** (prompt: Kľúčové slová).",
              "2. Pojmy som otestoval v Google Scholar a niektoré vyradil.",
              "3. Našiel som článok, **overil DOI v Crossrefe**, prečítal abstrakt, metodiku a limity.",
              "4. AI som dal **vložený abstrakt** a požiadal o vysvetlenie. Skontroloval som ho s článkom.",
              "5. Odsek som napísal sám, AI som požiadal len o spätnú väzbu (čo je nejasné).",
              "6. Na konci práce som uviedol **hlásenie o využití AI**.",
            ] },
            { kind: "bad", t: "Rizikový postup", items: [
              "1. Požiadal som AI o „5 zdrojov o téme s DOI“.",
              "2. Skopíroval som ich do zoznamu literatúry bez kontroly.",
              "3. Požiadal som AI, aby napísala odsek „aj s citáciami“.",
              "4. Vložil som ho do práce ako svoj.",
              "5. O využití AI som nič neuviedol.",
              "→ Možné vymyslené zdroje, plagiát, chýbajúca transparentnosť a nulové učenie.",
            ] },
          ] },
        ],
      },
    ],
    watch: [
      { t: "callout", kind: "bad", title: "AI nie je autor tvojej práce", x: "Zodpovednosť za obsah, zdroje a závery je na tebe. Práca napísaná AI a odovzdaná ako vlastná je porušením pravidiel a plagiátorstvom." },
      { t: "callout", kind: "warn", title: "Plynulý text neznamená správny text", x: "AI píše sebaisto aj vtedy, keď sa mýli. Sebaistý tón nie je dôkazom." },
      { t: "callout", kind: "warn", title: "Súkromie", x: "To, čo vložíš do AI nástroja, sa môže spracúvať na serveroch poskytovateľa. Nevkladaj mená, adresy, fotografie ani dôverné materiály." },
      { t: "callout", kind: "tip", title: "Tvoj doplnok k učeniu, nie náhrada", x: "Najväčší prínos AI je, že ti **vysvetlí** to, čomu nerozumieš. Skús vlastnými slovami zopakovať, čo ti povedala. Ak sa to nepodarí, pýtaj sa ďalej alebo hľadaj iný zdroj." },
    ],
    tryit: [
      {
        t: "mq", id: "m8-s1", group: "sorter", groupTitle: "Môžem to delegovať na AI?", fixed: true, q: "AI navrhne kľúčové slová k mojej téme.",
        opts: ["Môžem (a výsledok skontrolujem)", "Nesmiem", "Záleží na pravidlách školy"], correct: 0,
        why: "Návrh pojmov je pomoc, ktorú vieš hneď otestovať vo vyhľadávači. Pojmy, ktorým nerozumieš, vyraď.",
      },
      {
        t: "mq", id: "m8-s2", group: "sorter", fixed: true, q: "AI vymyslí DOI a citácie, ktoré mi chýbajú v zozname literatúry.",
        opts: ["Môžem (a výsledok skontrolujem)", "Nesmiem", "Záleží na pravidlách školy"], correct: 1,
        why: "Citácie a DOI musíš dohľadať a overiť sám (Crossref). AI ich môže vymyslieť (Walters & Wilder, 2023).",
      },
      {
        t: "mq", id: "m8-s3", group: "sorter", fixed: true, q: "AI napíše odsek, ktorý odovzdám ako svoj.",
        opts: ["Môžem (a výsledok skontrolujem)", "Nesmiem", "Záleží na pravidlách školy"], correct: 1,
        why: "Text vydávaný za vlastný je plagiát. Zodpovednosť za obsah a závery máš ty.",
      },
      {
        t: "mq", id: "m8-s4", group: "sorter", fixed: true, q: "AI opraví gramatiku v mojom hotovom texte.",
        opts: ["Môžem (a výsledok skontrolujem)", "Nesmiem", "Záleží na pravidlách školy"], correct: 2,
        why: "Záleží na pravidlách školy a učiteľa. Ak je to dovolené, použitie AI uveď v hlásení.",
      },
      {
        t: "mq", id: "m8-s5", group: "sorter", fixed: true, q: "AI mi vysvetlí pojem, ktorému nerozumiem.",
        opts: ["Môžem (a výsledok skontrolujem)", "Nesmiem", "Záleží na pravidlách školy"], correct: 0,
        why: "Vysvetlenie je v poriadku, ak ho porovnáš s odborným zdrojom a vlastnými slovami zopakuješ.",
      },
      {
        t: "mq", id: "m8-s6", group: "sorter", fixed: true, q: "AI rozhodne, či je zdroj dôveryhodný.",
        opts: ["Môžem (a výsledok skontrolujem)", "Nesmiem", "Záleží na pravidlách školy"], correct: 1,
        why: "O dôveryhodnosti rozhoduješ ty podľa 10 kritérií. AI ti môže najviac pomôcť s postupom.",
      },
      { t: "widget", name: "aiDisclosure" },
      {
        t: "mq", id: "m8-q1", q: "Čo z týchto je v poriadku (ak to pravidlá školy dovoľujú) a vyžaduje kontrolu?",
        opts: ["AI napíše úvod a vložím ho ako vlastný", "AI mi vymyslí DOI k citácii bez zdroja", "AI mi navrhne kľúčové slová, ktoré otestujem vo vyhľadávači", "AI mi povie, ktorý časopis je dôveryhodný, a rozhodnem podľa nej"], correct: 2,
        why: "Návrh kľúčových slov je presne taký typ pomoci, kde AI pomáha a výsledok sa dá rýchlo overiť. Ostatné možnosti odovzdávajú zodpovednosť (text, zdroje, rozhodnutie o dôveryhodnosti), ktorú musíš mať ty.",
      },
      {
        t: "mq", id: "m8-q2", q: "AI zhrnie článok slovami: „Nástroj zlepšuje učenie zamestnancov vo firmách.“ Abstrakt však hovorí o **vnímaní** 357 zamestnancov jednej spoločnosti. Čo urobíš?",
        opts: ["Prevezmem zhrnutie od AI, je prehľadnejšie", "Tvrdenie vynechám, lebo je zložité", "Opýtam sa AI, či je pravdivé", "Porovnám s abstraktom a upravím tvrdenie: vnímanie zamestnancov jednej firmy, nie dokázaný efekt vo všetkých firmách"], correct: 3,
        why: "AI často zovšeobecňuje a vynecháva obmedzenia. Preto každé zhrnutie porovnávaš s originálom a rozsah tvrdenia udržíš presne taký, ako ho uvádzajú autori.",
      },
      {
        t: "mq", id: "m8-q3", q: "Podiel vzrástol z 10 % na 12 %. AI napíše „vzrástol o 2 %“. Čo je správne?",
        opts: ["Je to správne", "Správne je „o 2 percentuálne body“ (relatívne o 20 %)", "Správne je „o 12 %“", "Správne je „o 10 %“"], correct: 1,
        why: "Rozdiel medzi dvoma percentuálnymi hodnotami sa meria v percentuálnych bodoch. Relatívny nárast je 2/10 = 20 %. Takéto zámeny sú častou chybou aj u AI.",
      },
      {
        t: "task", id: "m8-t1", title: "Zapíš, ako budeš pracovať s AI vo svojom projekte",
        blocks: [{ t: "p", x: "Napíš tri pravidlá, ktoré budeš dodržiavať. Ak AI nepoužívaš, napíš, **prečo** a čím to nahradíš." }],
        fields: [
          { id: "m8-f1", label: "Moje pravidlá využitia AI", rows: 5 },
          { id: "m8-f2", label: "Čo mi AI pomôže zrýchliť a čo nikdy nepreniesem na AI?", rows: 3 },
        ],
      },
    ],
    remember: [
      "AI pomáha pri **nápadoch, vysvetľovaní a prvom zhrnutí vloženého textu**. Overenie a rozhodnutie zostáva na tebe.",
      "**Nikdy** nepoužívaj citáciu, DOI ani číslo od AI bez overenia v Crossrefe a pôvodnom zdroji.",
      "Pozor na typické chyby: **vymyslené zdroje, zámena percent a percentuálnych bodov, vynechané obmedzenia, zovšeobecnenie**.",
      "AI výstup **nie je odborný zdroj**: cituj pôvodné publikácie.",
      "**Buď transparentný**: zapíš nástroj, dátum, účel a čo si overil. Riaď sa pravidlami školy a vekovými podmienkami nástrojov.",
    ],
  });
})();
