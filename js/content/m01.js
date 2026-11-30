/* MODUL 1 – Ako pracovať s odbornými informáciami? */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  MZ.modules.push({
    id: 1, short: "Odborné informácie", icon: "book", min: 25,
    title: "Ako pracovať s odbornými informáciami?",
    lead: "Nie každá informácia je rovnako spoľahlivá. Naučíš sa rozlišovať typy zdrojov a vyberať tie, ktoré unesú odborný projekt.",
    learn: [
      "rozlíšiš **bežnú informáciu**, **odborný zdroj** a **vedeckú publikáciu**,",
      "poznáš typy dokumentov: odborný článok, vedecká štúdia, kniha, odborná správa, štatistika a internetový článok,",
      "vysvetlíš, prečo nestačí vyhľadávať len cez Google,",
      "rozumieš pojmom **odborná relevancia**, **primárny** a **sekundárny zdroj** a posúdiš **aktuálnosť**,",
      "vyberieš vhodné a nevhodné zdroje pre vlastný výskumný projekt.",
    ],
    explain: [
      { t: "p", x: "Každý deň ťa zasiahnu stovky informácií: príspevok na sociálnej sieti, novinový článok, video, odpoveď umelej inteligencie. V odbornom projekte potrebuješ vedieť, **kto** informáciu napísal, **na základe čoho** a **kto ju skontroloval**. Podľa toho sa zdroje zaraďujú na „rebrík“ od najslabších po najsilnejšie." },
      { t: "fig", name: "ladder", cap: "Čím vyššie na rebríku, tým lepšie sa dá tvrdenie overiť a tým viac odbornej kontroly za ním stojí. Pre odborný projekt staviame na dvoch horných stupňoch. Spodné slúžia ako námet." },
      { t: "h3", x: "Bežná informácia, odborný zdroj a vedecká publikácia" },
      {
        t: "table", as: "cards", rowHead: true, head: ["Typ", "Kto ho píše", "Kontrola kvality", "Príklad", "Ako ho použiť v projekte"],
        cap: "Porovnanie bežnej informácie, odborného zdroja a vedeckej publikácie",
        rows: [
          ["Bežná informácia", "ktokoľvek", "žiadna formálna", "príspevok na sociálnej sieti, diskusia, video", "len ako **námet**, nie ako zdroj"],
          ["Populárny / sekundárny text", "novinár, bloger, firma", "redakcia (často bez odkazov na dáta)", "novinový článok, blog firmy, Wikipédia", "na úvod do témy; vždy dohľadaj pôvodný zdroj"],
          ["Odborný zdroj", "odborná inštitúcia alebo expert", "kontrola v rámci inštitúcie", "správa OECD, štatistika Eurostatu, norma", "**áno**, ak je autor a metodika transparentná"],
          ["Vedecká publikácia", "výskumníci", "**recenzné konanie** (peer review), metodika, dáta", "recenzovaný článok v odbornom časopise", "**áno**, základ odborného textu"],
        ],
      },
      { t: "p", x: "Pozor: odborný zdroj nie je automaticky vedecká publikácia. Štatistika Eurostatu je veľmi spoľahlivý odborný zdroj, ale nie je to recenzovaný vedecký článok. Naopak, aj vedecká publikácia môže mať slabú metodiku (viď modul 5).", tag: "vysvetlenie" },
      { t: "h3", x: "Typy dokumentov, s ktorými sa stretneš" },
      {
        t: "table", as: "cards", rowHead: true, head: ["Typ", "Čo to je", "Na čo sa hodí", "Overený príklad (DOI)"],
        cap: "Typy odborných dokumentov s overenými príkladmi",
        rows: [
          ["Odborný (vedecký) článok", "Text v časopise, zvyčajne recenzovaný, s cieľom, metodikou a výsledkami", "konkrétne zistenia a dôkazy", "Callari & Puppione (2025), *Journal of Workplace Learning* – [DOI](https://doi.org/10.1108/JWL-11-2024-0258)"],
          ["Vedecká (empirická) štúdia", "Vlastný výskum: zber údajov, analýza, závery", "dôkazy pre tvrdenia", "Walters & Wilder (2023), *Scientific Reports* – [DOI](https://doi.org/10.1038/s41598-023-41032-5)"],
          ["Prehľadová štúdia / systematický prehľad", "Zhrnutie a vyhodnotenie viacerých štúdií", "rýchla orientácia v téme, nájdenie ďalších zdrojov", "Zawacki-Richter et al. (2019), *Int. J. of Educational Technology in Higher Education* – [DOI](https://doi.org/10.1186/s41239-019-0171-0)"],
          ["Odborná správa", "Analýza vydaná inštitúciou (OECD, EK, UNESCO)", "kontext, politiky, porovnania krajín", "OECD (2023), *Education at a glance 2023* – [DOI](https://doi.org/10.1787/e13bef63-en)"],
          ["Štatistika (dataset)", "Číselné údaje z oficiálneho zisťovania", "čísla, trendy, porovnania", "Eurostat, `trng_lfse_01` – [DOI](https://doi.org/10.2908/TRNG_LFSE_01)"],
          ["Kniha / monografia", "Rozsiahle spracovanie témy jedným alebo viacerými autormi", "základy, súvislosti, pojmy", "UNESCO (2023), *Guidance for generative AI in education and research* – [DOI](https://doi.org/10.54675/EWZM9535)"],
          ["Internetový článok", "Text na webe bez formálnej kontroly", "námet, názory, príklady z praxe", "blog firmy, osobný web (nie je vhodný ako hlavný zdroj)"],
        ],
      },
      { t: "p", x: "Všetky DOI v tabuľke boli 27. 11. 2026 overené v Crossrefe (UNESCO) alebo v databáze Eurostat. Stav overenia každej ukážky nájdeš v časti „Použité zdroje“.", tag: "fakt" },

      { t: "h3", x: "Prečo nestačí vyhľadávať len cez Google" },
      {
        t: "tiles", tag: "vysvetlenie", cols: 2, items: [
          { ic: "bolt", t: "Radí podľa popularity", x: "Všeobecný vyhľadávač radí výsledky podľa vlastných algoritmov (popularita, aktuálnosť, reklama, tvoja poloha a história). Odborná kvalita nie je hlavné kritérium." },
          { ic: "lock", t: "Odborné články sú inde", x: "Sú často v odborných databázach alebo za platobnou bránou. Bežný vyhľadávač ich nezobrazí na prvých stranách." },
          { ic: "alert", t: "Veľa textov „o téme“", x: "Uvidíš firemné weby, blogy a zhrnutia, ktoré o odbornej téme píšu, ale nie sú odborným zdrojom." },
          { ic: "shield", t: "Chýba kontrola kvality", x: "Nevidíš recenziu ani metodiku. Preto sa v module 2 naučíš odborné databázy a oficiálne zdroje štatistík." },
        ],
      },
      { t: "p", x: "Google Scholar (modul 2) je výnimka: je to odborný vyhľadávač od Google, ale aj ten má obmedzenia, o ktorých sa dočítaš v module 2." },

      { t: "h3", x: "Odborná relevancia zdroja" },
      { t: "p", x: "Zdroj môže byť kvalitný, a predsa nie je pre tvoju prácu vhodný. **Odborná relevancia** znamená, že zdroj naozaj pomáha odpovedať na **tvoju** výskumnú otázku. Pýtaj sa:" },
      {
        t: "tiles", num: true, cols: 4, items: [
          { ic: "target", t: "Téma", x: "Týka sa zdroj mojej témy (nielen podobných slov)?" },
          { ic: "pin", t: "Kontext", x: "Škola vs. firma, Slovensko vs. iná krajina, mladí vs. dospelí?" },
          { ic: "layers", t: "Typ zdroja", x: "Sú to dáta, teória, prehľad alebo prax? Je to ten typ, ktorý potrebujem?" },
          { ic: "calendar", t: "Aktuálnosť a odbornosť", x: "Je dostatočne aktuálny a odborne kompetentný?" },
        ],
      },
      { t: "p", x: "Príklad: Zawacki-Richter et al. (2019) je kvalitný prehľad, ale týka sa **vysokých škôl**. Ak píšeš o vzdelávaní zamestnancov vo firmách, je relevantný len čiastočne – hodí sa na pojmy a metodiku, nie ako priamy dôkaz o firmách.", tag: "priklad" },

      { t: "h3", x: "Primárne a sekundárne zdroje" },
      {
        t: "compare", cols: [
          { kind: "neutral", t: "Primárny zdroj", items: ["pôvodné dáta alebo pôvodný výskum", "štatistická tabuľka, zákon, rozhovor, pôvodná štúdia", "ste „u zdroja informácie“"] },
          { kind: "neutral", t: "Sekundárny zdroj", items: ["zhrnutie, interpretácia alebo komentár k primárnym zdrojom", "prehľadová štúdia, učebnica, novinový článok o štúdii", "informácia prešla „cez ďalšie ruky“"] },
        ],
      },
      {
        t: "reveal", tag: "metodika", label: "Ukáž ďalší stupeň", items: [
          { h: "Tabuľka Eurostatu = primárny zdroj čísel", x: "Si priamo u dát." },
          { h: "Správa OECD = sekundárny zdroj", x: "Čísla porovná a vysvetlí. Už je to výklad niekoho iného." },
          { h: "Novinový článok o správe = ďalší stupeň", x: "Čím viac stupňov, tým väčšia šanca na skreslenie. Preto sa **vždy snaž dostať k pôvodnému zdroju**." },
        ],
      },
      { t: "p", x: "Rozdelenie závisí od otázky: systematický prehľad je sekundárny voči štúdiám, ktoré zhŕňa (Zawacki-Richter et al. zhrnuli 146 článkov), ale pre otázku „čo sa v rokoch 2007 – 2018 skúmalo v AI vo vysokom školstve?“ je to primárny výsledok tej analýzy.", tag: "vysvetlenie" },

      { t: "h3", x: "Prečo záleží na aktuálnosti" },
      { t: "p", x: "V rýchlo sa meniacich témach (AI) môže byť štúdia po troch rokoch zastaraná: nástroje, ktoré hodnotila, už nemusia existovať v tej istej podobe. Walters a Wilder (2023) porovnávali ChatGPT-3.5 a GPT-4; ich zistenia sa týkajú týchto dvoch verzií, nie nástrojov z dneška. Údaje v štatistikách sa zase aktualizujú a môžu spätne revidovať." },
      { t: "p", x: "**Pravidlo palca:** v rýchlo sa meniacich témach uprednostni zdroje z posledných ~3 – 5 rokov. Základné teórie a pojmy môžu byť staršie. Vždy však napíš, z akého roka údaj je.", tag: "metodika" },
    ],
    example: [
      {
        t: "example", title: "Praktický príklad: zdroje pre projekt „AI vo vzdelávaní a rozvoji zamestnancov“", blocks: [
          { t: "p", x: "Tvoja téma je **využitie umelej inteligencie vo vzdelávaní a rozvoji zamestnancov**. Ktoré zdroje by si použil a ktoré nie?" },
          { t: "h4", x: "Vhodné pre projekt" },
          {
            t: "tiles", cols: 4, items: [
              { ic: "check", kind: "good", t: "Callari & Puppione (2025)", x: "Recenzovaná empirická štúdia priamo o generatívnej AI a učení na pracovisku." },
              { ic: "check", kind: "good", t: "Zawacki-Richter et al. (2019)", x: "Systematický prehľad AI vo vysokom školstve: využiješ pojmy a prehľad, pozor na kontext." },
              { ic: "check", kind: "good", t: "OECD (2023)", x: "Odborná správa o vzdelávaní s medzinárodnými dátami." },
              { ic: "check", kind: "good", t: "Eurostat `trng_lfse_01`", x: "Oficiálna štatistika účasti dospelých na vzdelávaní." },
            ],
          },
          { t: "h4", x: "Nevhodné ako zdroj (ilustračné príklady)" },
          {
            t: "tiles", cols: 4, items: [
              { ic: "x", kind: "bad", t: "Príspevok na sociálnej sieti", x: "„AI vyrieši všetky školenia“ bez dát a autora." },
              { ic: "x", kind: "bad", t: "Blog firmy o softvéri", x: "Firma predáva školiaci softvér: konflikt záujmov, zdroj obhajuje svoj produkt." },
              { ic: "x", kind: "bad", t: "Seminárka z webu", x: "Neznámy autor, často bez zdrojov." },
              { ic: "x", kind: "bad", t: "Text od AI bez zdrojov", x: "Bez uvedených a overených zdrojov." },
              { ic: "x", kind: "bad", t: "Neznámy časopis", x: "Bez uvedeného vydavateľa a bez opisu recenzie." },
            ],
          },
          { t: "callout", kind: "info", title: "Všimni si rozdiel medzi kvalitou a relevantnosťou", x: "Zawacki-Richter et al. je kvalitný zdroj, ale je o vysokých školách. Callari & Puppione je priamo o práci vo firme, ale ide o kvalitatívnu štúdiu jednej korporácie (perspektíva zamestnancov). Dobrý projekt kombinuje viac typov zdrojov a výslovne pomenuje, **čo kto z nich môže dokázať**." },
        ],
      },
    ],
    watch: [
      { t: "callout", kind: "warn", title: "Wikipédia a AI sú vstupná brána, nie zdroj", x: "Pomôžu ti pochopiť tému a nájsť pojmy. Do zoznamu literatúry dávaj to, z čoho čerpajú: pôvodné články, správy a dáta." },
      { t: "callout", kind: "warn", title: "Dobrý vzhľad nie je kvalita", x: "Profesionálny web, grafy a „vedecky znejúce“ slová nič nedokazujú. Pýtaj sa: kto to napísal, kto to skontroloval, na akých dátach to stojí?" },
      { t: "callout", kind: "tip", title: "Zapisuj si zdroje hneď", x: "Pri každom použitom zdroji si poznač autora, rok, názov, vydavateľa/časopis, odkaz alebo DOI a **dátum, kedy si ho videl**. Neskôr ho už nemusíš nájsť." },
      { t: "callout", kind: "bad", title: "Recenzovaný nie je to isté ako pravdivý", x: "Aj recenzovaný článok môže mať chyby alebo byť neskôr stiahnutý. O tom sa viac dozvieš v module 5." },
    ],
    tryit: [
      {
        t: "mq", id: "m1-q1", q: "Potrebuješ údaj o tom, aký podiel dospelých sa v Európskej únii zúčastňuje na vzdelávaní. Čo je najlepší východiskový zdroj?",
        opts: ["Príspevok blogera, ktorý uvádza „pár percent“", "Odpoveď AI chatbota bez zdroja", "Dataset `trng_lfse_01` v Eurostate (so zapísaným rokom a definíciou)", "Wikipédia ako jediný zdroj"], correct: 2,
        why: "Eurostat je oficiálny štatistický úrad EÚ a poskytuje metadáta, definíciu ukazovateľa a obdobie. Ostatné možnosti sú sekundárne alebo bez overiteľného pôvodu. Pri AI nikdy nevieš, odkiaľ číslo je.",
      },
      {
        t: "mq", id: "m1-q2", q: "Zawacki-Richter et al. (2019) zhrnuli 146 článkov o AI vo vysokoškolskom vzdelávaní. Vo vzťahu k týmto 146 štúdiám je ich článok …",
        opts: ["sekundárny zdroj (prehľad a syntéza iných štúdií)", "primárny zdroj dát o všetkých 146 štúdiách", "internetový článok", "bežná informácia"], correct: 0,
        why: "Systematický prehľad nezbiera nové dáta od ľudí, ale zhŕňa a vyhodnocuje iné štúdie. Je to sekundárny zdroj voči nim, aj keď je to plnohodnotná vedecká publikácia.",
      },
      {
        t: "task", id: "m1-t1", title: "Roztrieď zdroje podľa typu",
        blocks: [
          { t: "p", x: "Ku každému zdroju napíš: **typ** (bežná informácia / populárny text / odborný zdroj / vedecká publikácia), **primárny alebo sekundárny** a či by si ho použil v odbornom projekte." },
          { t: "ol", items: [
            "Príspevok na Instagrame o „najlepších AI nástrojoch na učenie“.",
            "Tabuľka `trng_lfse_01` z Eurostatu.",
            "Callari & Puppione (2025) v časopise *Journal of Workplace Learning*.",
            "Zawacki-Richter et al. (2019): systematický prehľad.",
            "Novinový článok o správe OECD.",
            "OECD (2023): *Education at a glance 2023*.",
          ] },
        ],
        fields: [{ id: "m1-f1", label: "Moje zaradenie (čísla 1 – 6)", rows: 7, ph: "1: bežná informácia, nie je vhodný, …" }],
        selfcheck: [
          { t: "ol", items: [
            "Bežná informácia; nepoužiješ ako zdroj, najviac ako námet.",
            "Odborný zdroj (štatistika), primárny zdroj čísel; áno, s uvedením roku a definície.",
            "Vedecká publikácia (empirická štúdia), primárny; áno.",
            "Vedecká publikácia (prehľad), sekundárny voči zhrnutým štúdiám; áno, pozor na kontext vysokých škôl.",
            "Populárny / sekundárny text; nahraď ho pôvodnou správou OECD.",
            "Odborný zdroj (správa inštitúcie), sekundárny/ analytický voči dátam; áno.",
          ] },
        ],
      },
      {
        t: "task", id: "m1-t2", title: "Posúď aktuálnosť svojej témy",
        blocks: [{ t: "p", x: "Vyber tému svojho projektu a odpovedz na otázky nižšie. Pomôže ti to rozhodnúť, ako staré zdroje ešte môžu byť použiteľné." }],
        fields: [
          { id: "m1-f2", label: "Moja téma (jedna veta)", rows: 2 },
          { id: "m1-f3", label: "Mení sa téma rýchlo (napr. technológie), alebo skôr pomaly (napr. teórie učenia)? Aký najstarší rok zdroja ešte dáva zmysel?", rows: 3 },
        ],
      },
    ],
    remember: [
      "Zdroj posudzuj podľa **typu, autora a kontroly kvality**, nie podľa vzhľadu alebo poradia v Googli.",
      "**Vedecká publikácia** = metodika + recenzné konanie. **Odborný zdroj** môže byť aj správa alebo štatistika dôveryhodnej inštitúcie.",
      "Hľadaj **najbližšie k pôvodu** informácie (primárny zdroj).",
      "Kvalitný ≠ relevantný: zdroj musí odpovedať na **tvoju** otázku a kontext.",
      "Aktuálnosť posudzuj podľa témy a vždy uvádzaj rok údaja.",
    ],
  });
})();
