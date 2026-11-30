/* MODUL 4 – Ako využiť umelú inteligenciu pri rešerši? */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var GOAL =
    "I am looking for peer-reviewed studies on how generative AI tools (for example large language models) are used for employee training and workplace learning in companies. I am interested in reported benefits, risks, and how the effects were evaluated. Please exclude studies that focus only on school pupils or university students.";
  MZ.modules.push({
    id: 4, short: "AI pri rešerši", icon: "ai", min: 55,
    title: "Ako využiť umelú inteligenciu pri rešerši?",
    lead: "Umelá inteligencia dokáže urýchliť hľadanie a pochopenie textu. Môže však aj vymýšľať. Naučíš sa ju používať ako pomocníka, nie ako zdroj.",
    learn: [
      "posúdiš výhody a obmedzenia nástrojov **ChatGPT, Claude, Perplexity a Undermind**,",
      "vieš, či nástroj vyžaduje **registráciu**, aké má **vekové podmienky** a či je **platený**,",
      "použiješ **12 konkrétnych promptov** a správne vyhodnotíš odpoveď,",
      "vieš, ako **overiť výstup AI** v pôvodnom zdroji.",
    ],
    explain: [
      { t: "p", x: "Generatívna AI (jazykový model) funguje tak, že **vytvára pravdepodobne znejúci text**. Nehľadá fakty ako databáza. Preto môže napísať plynulú, sebaistú a pritom **nesprávnu** odpoveď, vrátane neexistujúcich článkov. V odbornom projekte ju používaš na to, čo robí dobre (nápady, vysvetlenia, štruktúra), a pri tvrdeniach o zdrojoch **vždy kontroluješ**." },
      { t: "fig", name: "aiflow", cap: "AI zrýchľuje hľadanie nápadov. Overenie, čítanie a použitie zdroja zostáva na tebe." },
      {
        t: "callout", kind: "bad", title: "Overený fakt: AI vie vymýšľať citácie", tag: "fakt",
        x: "Walters a Wilder (2023) požiadali ChatGPT-3.5 a ChatGPT-4, aby napísali krátke literárne prehľady na 42 témach, a skontrolovali **636 citácií**. Vymyslených bolo **55 %** citácií pri ChatGPT-3.5 a **18 %** pri GPT-4. Medzi skutočnými citáciami malo podstatné chyby 43 % (GPT-3.5), resp. 24 % (GPT-4) záznamov. Novšie modely môžu byť lepšie, ale **ich výstup stále musíš overiť**. ([DOI](https://doi.org/10.1038/s41598-023-41032-5), otvorený prístup)",
      },
      {
        t: "callout", kind: "warn", title: "Najprv vek: nie každý nástroj môžeš používať", blocks: [
          { t: "p", x: "Podmienky používania sa líšia a **mladší ako 18 rokov** nemusíš mať povolené vytvoriť si účet:" },
          {
            t: "table", as: "cards", rowHead: true, head: ["Nástroj", "Podmienka veku podľa oficiálnych zdrojov"], cap: "Veková hranica nástrojov",
            rows: [
              ["ChatGPT", "aspoň 13 rokov; pod 18 rokov so súhlasom rodiča alebo zákonného zástupcu (podmienky OpenAI)"],
              ["Claude", "**aspoň 18 rokov** (oficiálna nápoveda Anthropic)"],
              ["Undermind", "**aspoň 18 rokov** (Podmienky používania v1.3)"],
              ["Perplexity", "podľa sekundárnych zdrojov 13+ so súhlasom rodiča do 18; **neoverené z oficiálnych podmienok**"],
            ],
          },
          { t: "p", x: "Úlohy v tomto manuáli sú navrhnuté tak, aby sa dali splniť **aj bez AI účtu**. Ak mladší študent potrebuje AI nástroj, nech to konzultuje s učiteľom a rodičom a riadi sa pravidlami školy. Podmienky nástrojov neobchádzaj." },
        ],
      },
      { t: "h3", x: "Nástroje: objektívne porovnanie" },
      { t: "p", x: "Manuál nie je reklama. Nižšie sú nástroje, ktoré existujú a ktorých vlastnosti som vedel overiť. **Funkcie, limity aj ceny sa menia**, preto pri každom vidíš, čo som overil a čo nie." },
      {
        t: "table", fold: "Prehľadová tabuľka: porovnanie nástrojov", rowHead: true, head: ["Nástroj", "Hodí sa na", "Účet / cena", "Hlavné riziko"], cap: "Porovnanie AI nástrojov",
        rows: [
          ["ChatGPT", "nápady, kľúčové slová, vysvetlenie vloženého textu", "zdarma s obmedzeniami, aj bez účtu; platené plány", "vymyslené citácie a tvrdenia"],
          ["Claude", "dlhší vložený text, spätná väzba, štruktúra", "účet, bezplatný plán s limitom, platené plány; 18+", "vymyslené citácie a tvrdenia"],
          ["Perplexity", "rýchly prehľad s odkazmi na zdroje", "základ zdarma; funkcie sa menia", "odkazy aj na nekvalitné weby"],
          ["Undermind", "hĺbkové vyhľadávanie vedeckej literatúry", "účet; bezplatný plán + platený Pro; 18+", "pokrýva len vedeckú literatúru; stále treba overiť"],
        ],
      },
      { t: "p", x: "Klikni na kartičku: zobrazí sa, na čo sa nástroj hodí, jeho výhoda, obmedzenia, ako s ním pracovať, registrácia, cena, **vek** a ako overiť výstup." },
      {
        t: "toolgrid", groups: [
          { t: "Univerzálni AI asistenti (chat)", x: "Nápady, vysvetlenia, práca s vloženým textom.", ids: ["chatgpt", "claude"] },
          { t: "AI vyhľadávač s odkazmi na zdroje", x: "Rýchly prehľad a odkazy na overenie.", ids: ["perplexity"] },
          { t: "AI na vedeckú literatúru", x: "Hĺbkové vyhľadávanie v databáze vedeckých prác.", ids: ["undermind"] },
          { t: "Ďalšie nástroje", ids: ["others"] },
        ],
      },

      { t: "h3", x: "Undermind podrobnejšie: hĺbkové vyhľadávanie vedeckej literatúry" },
      { t: "p", x: "Undermind je zaujímavý, lebo nepíše odpoveď z „pamäte“ modelu, ale **prehľadáva databázu vedeckých prác**, hodnotí ich zhodu s tvojím zadaním a ukáže zoznam s dostupnosťou PDF. Na rozdiel od chatbotu vidíš **prečo** je práca navrhnutá. Je však určený pre používateľov od 18 rokov, preto je táto časť pre mladších študentov **informačná**." },
      {
        t: "reveal", label: "Ukáž ďalší krok", items: [
          { h: "Napíš výskumný cieľ vo vlastných vetách", x: "Nie jedno slovo, ale 1 – 3 vety: o čo ide, v akom kontexte, čo chceš zistiť a čo nie. Podľa oficiálnej stránky Undermind ide o nástroj na hĺbkové vyhľadávanie vo vedeckej literatúre, preto píš odborne a po anglicky." },
          { h: "Počkaj, kým hľadanie skončí", x: "Hĺbkové vyhľadávanie je pomalšie ako chat (podľa dokumentácie nástroja ide o minúty). Medzitým nerob nič, čo by si mal overiť." },
          { h: "Prejdi zoznam a pozri „zhodu“", x: "Pri každej práci vidíš zhodu, rok, citácie a dostupnosť PDF. Vysoká zhoda hovorí, že práca vyzerá relevantne. **Nehovorí, že je pravdivá ani kvalitná.**" },
          { h: "Otvor DOI každej práce, ktorú chceš použiť", x: "Over v Crossrefe alebo cez `doi.org`, že údaje sedia. Prečítaj abstrakt, metodiku a limity (modul 6)." },
          { h: "Spresni a zopakuj", x: "Ak sú výsledky mimo, zmeň kontext alebo pojmy a hľadaj znova. Do pracovnej plochy (modul 9) ukladaj až **overené** zdroje." },
        ],
      },
      { t: "copy", title: "Ilustračný príklad výskumného cieľa (po anglicky)", text: GOAL },
      {
        t: "callout", kind: "info", title: "Marketingové tvrdenia nepreberaj",
        x: "Web výrobcu uvádza vlastné porovnanie s inými AI nástrojmi a tvrdenie, že citácie sú overené. Ide o **tvrdenia výrobcu**, nie nezávislé hodnotenie. Pre teba platí rovnaké pravidlo ako vždy: zdroj otvor a skontroluj sám.",
      },
      {
        t: "details", title: "Čo robiť, ak ešte nemáš 18 rokov (alternatívy)", blocks: [
          { t: "ul", items: [
            "Postupuj podľa modulov 2 a 3: Google Scholar, Semantic Scholar, OpenAlex a Crossref ti stačia.",
            "Požiadaj učiteľa alebo konzultanta (ak má 18+ a dodržiava podmienky nástroja), aby ti ukázal ukážkové vyhľadávanie na vašej téme a spolu ste výsledky vyhodnotili.",
            "Použi poznatok z tohto manuálu: výsledok **vždy** overuješ cez DOI a čítaš pôvodný zdroj.",
          ] },
        ],
      },
    ],
    example: [
      { t: "p", x: "Rešerš s AI je **cesta o siedmich krokoch**. Pri každom vidíš, čo robí AI a čo musíš urobiť **ty**. Rozklikni krok a nájdeš prompty na skopírovanie. Do poľa nižšie napíš svoju tému a prompty sa jej prispôsobia (zelené miesta). Oranžové miesta `[…]` doplníš sám." },
      {
        t: "tiles", tag: "metodika", cols: 3, items: [
          { ic: "layers", t: "Daj kontext", x: "Téma, účel (školský projekt) a úroveň (stredoškolák)." },
          { ic: "shield", t: "Zakáž vymýšľanie", x: "Napíš: „Neuvádzaj vymyslené údaje. Ak niečo nevieš, napíš to.“" },
          { ic: "doc", t: "Vlož text", x: "Bez vloženého textu si AI domýšľa." },
          { ic: "scale", t: "Rozdeľ zdroje", x: "Požaduj „čo píšu autori“ a „tvoja interpretácia“." },
          { ic: "lock", t: "Žiadne osobné údaje", x: "Neposielaj meno, adresu, školu, fotky ani dôverné dokumenty." },
          { ic: "check", t: "Vždy over výstup", x: "Postupuj podľa modulu 5." },
        ],
      },
      {
        t: "journey", topicInput: true, steps: [
          { ic: "compass", t: "Téma a otázka", x: "Spresni, čo presne skúmaš.", ai: "navrhne otázky na spresnenie", you: "rozhodneš, aká je tvoja otázka", blocks: [{ t: "prompt", ref: "p-otazka" }] },
          { ic: "hash", t: "Pojmy a synonymá", x: "Z témy urob pojmy a ich anglické varianty.", ai: "navrhne anglické výrazy", you: "otestuješ ich a vyberieš tie, ktorým rozumieš", blocks: [{ t: "prompt", ref: "p-klucove" }] },
          { ic: "search", t: "Vyhľadávací reťazec", x: "Spoj pojmy cez AND a OR podľa syntaxe databázy.", ai: "pomôže so zápisom", you: "reťazec otestuješ a upravíš", blocks: [{ t: "prompt", ref: "p-retazec" }] },
          { ic: "db", t: "Hľadanie zdrojov", x: "Nájdi zdroje v databázach (a ak môžeš, aj nástrojmi na hĺbkové hľadanie).", ai: "navrhne, čo hľadať", you: "zdroje nájdeš v databázach a overíš", blocks: [{ t: "prompt", ref: "p-najdi" }, { t: "prompt", ref: "p-undermind" }] },
          { ic: "shield", t: "Overenie zdroja", x: "Existuje? Je dôveryhodný? Zhodujú sa údaje?", ai: "pripraví kontrolný postup", you: "overíš DOI v Crossrefe a posúdiš 10 kritérií", blocks: [{ t: "prompt", ref: "p-doveryhodnost" }] },
          { ic: "doc", t: "Pochopenie zdroja", x: "Prečítaj, zhrň, nájdi limity a pochop čísla.", ai: "vysvetlí vložený text", you: "porovnáš s originálom a napíšeš vlastný záznam", blocks: [{ t: "prompt", ref: "p-vysvetli" }, { t: "prompt", ref: "p-zaznam" }, { t: "prompt", ref: "p-limity" }, { t: "prompt", ref: "p-statistika" }] },
          { ic: "pencil", t: "Písanie a citovanie", x: "Napíš vlastný odsek so zdrojmi.", ai: "dá spätnú väzbu na tvoj text", you: "píšeš a cituješ sám", blocks: [{ t: "prompt", ref: "p-parafraza" }, { t: "prompt", ref: "p-odsek" }, { t: "prompt", ref: "p-literatura" }] },
        ],
      },
      { t: "h3", x: "Zostav si prompt na mieru" },
      { t: "p", x: "Konštruktor ťa prevedie štyrmi krokmi: téma, cieľ, doplnenie a kontrola. Na konci prompt skopíruješ." },
      { t: "widget", name: "promptBuilder" },
      {
        t: "example", title: "Praktický príklad: AI navrhla zdroj, ktorý treba overiť", blocks: [
          { t: "p", x: "AI ti napíše tri návrhy zdrojov. Jeden vyzerá takto (**ilustračný, vedome nepravdivý záznam**, upravený z reálneho článku):" },
          { t: "html", x: '<p class="out" style="font-family:var(--f);white-space:normal">Walters, W. H., &amp; Wilder, E. I. (2021). Fabrication and errors in the bibliographic citations generated by ChatGPT. <em>Nature Communications, 12</em>(4), 233. <strong style="color:var(--bad)">NESPRÁVNY ZÁZNAM, NEPOUŽÍVAŤ</strong></p>' },
          { t: "p", x: "Postup kontroly:" },
          { t: "reveal", label: "Ukáž ďalší krok", items: [
            { h: "Vyhľadaj presný názov v úvodzovkách (Google Scholar)", x: "Nájdeš článok s tým názvom, ale v časopise **Scientific Reports**, nie v *Nature Communications*." },
            { h: "Porovnaj s Crossrefom", x: "Skutočný záznam: *Scientific Reports*, ročník 13, číslo článku 14045, rok **2023**, DOI `10.1038/s41598-023-41032-5`." },
            { h: "Vyhodnoť", x: "Názov a autori zodpovedajú skutočnému článku, ale **rok, časopis, ročník aj číslo sú nesprávne**. Ide o častý druh chyby: plynulá citácia, ktorá je čiastočne pravdivá. Použi **údaje z Crossrefu**, nie z AI." },
          ] },
        ],
      },
    ],
    watch: [
      { t: "callout", kind: "bad", title: "AI ti môže vymyslieť zdroj, ktorý znie presne tak, ako ho potrebuješ", x: "Meno autora, časopis aj DOI môžu vyzerať vierohodne. Ak zdroj nenájdeš cez vlastné vyhľadávanie, **nepoužívaj ho**." },
      { t: "callout", kind: "warn", title: "Odkaz od AI nemusí fungovať", x: "Môže viesť na neexistujúcu stránku alebo na iný článok. Otvor ho a porovnaj názov, autorov a rok." },
      { t: "callout", kind: "warn", title: "AI ti rada dá za pravdu", x: "Ak sa jej opýtaš „Je pravda, že…?“, môže potvrdiť aj nepravdu. Pýtaj sa neutrálne a žiadaj aj protiargumenty." },
      { t: "callout", kind: "warn", title: "Súkromie a podmienky", x: "Nevkladaj osobné údaje ani dôverné texty. Dodržiavaj vekové podmienky nástrojov a pravidlá svojej školy." },
      { t: "callout", kind: "tip", title: "AI nie je zdroj", x: "Do zoznamu literatúry dávaš pôvodné publikácie. Použitie AI ako nástroja sa uvádza transparentne (modul 8), nie ako zdroj faktov." },
    ],
    tryit: [
      {
        t: "task", id: "m4-t1", title: "Navrhni pojmy s pomocou AI (alebo bez nej) a vyber tie, ktorým rozumieš",
        blocks: [{ t: "p", x: "Ak môžeš používať AI nástroj, použi prompt **Kľúčové slová, synonymá a odborné výrazy** na svojej téme. Ak nie, nájdi pojmy v abstraktoch 3 článkov z Google Scholar." }],
        fields: [
          { id: "m4-f1", label: "Moja téma", rows: 1 },
          { id: "m4-f2", label: "Pojmy a ich anglické varianty, ktoré som vybral (a prečo)", rows: 5 },
          { id: "m4-f3", label: "Ktorý pojem som vyradil a prečo", rows: 2 },
        ],
      },
      {
        t: "task", id: "m4-t2", title: "Otestuj AI: koľko navrhnutých zdrojov naozaj existuje?",
        blocks: [
          { t: "p", x: "Táto úloha je len pre toho, kto môže AI nástroj používať. Použi prompt **Vyhľadanie odborných zdrojov** a každý z navrhnutých zdrojov over podľa postupu z modulu 5. Zapíš výsledok." },
        ],
        fields: [{ id: "m4-f4", label: "Zdroj → nájdený v Crossrefe/Google Scholar? (áno / nie / čiastočne) → rozdiely", rows: 6, ph: "1. …: áno, sedí\n2. …: čiastočne (iný rok)\n3. …: nenašiel som" }, { id: "m4-f5", label: "Koľko z navrhnutých zdrojov bolo bez problémov? Čo ťa prekvapilo?", rows: 3 }],
      },
      {
        t: "mq", id: "m4-q1", q: "AI ti navrhla článok vrátane DOI. DOI otvoríš a vedie na **iný** článok. Čo to najpravdepodobnejšie znamená?",
        opts: ["Je to bežné, DOI môžeš ignorovať", "Článok je určite výborný", "DOI vždy vedie na iné články", "Citácia je chybná alebo vymyslená: nepoužiješ ju, kým ju nenájdeš vlastným vyhľadávaním"], correct: 3,
        why: "DOI má viesť na presne ten článok, ktorý je v citácii. Nesúlad je varovný signál (čiastočne vymyslená alebo pokazená citácia). Skús nájsť pôvodný článok podľa názvu v Google Scholar alebo Crossrefe. Ak ho nenájdeš, vyraď ho.",
      },
      {
        t: "mq", id: "m4-q2", q: "Ktorý z týchto spôsobov použitia AI pri rešerši je v poriadku?",
        opts: ["Požiadam ju o návrh kľúčových slov a potom ich otestujem v Google Scholar", "Nechám ju napísať celý odsek vrátane citácií a vložím ho do práce", "Prijmem všetky zdroje z jej odpovede bez kontroly", "Požiadam ju, aby rozhodla, ktorý zdroj je dôveryhodný, a spoľahnem sa na ňu"], correct: 0,
        why: "AI je dobrá na nápady a pomoc s formuláciou. Overenie a rozhodnutie o dôveryhodnosti ti nemôže prevziať, lebo nevidí to, čo máš pred sebou, a môže sa mýliť.",
      },
    ],
    remember: [
      "AI je **pomocník na nápady a vysvetlenia**, nie zdroj. Neprepisuj jej tvrdenia ani citácie.",
      "Pri overovaní platí: **názov → Google Scholar, DOI → Crossref, potom prečítaj zdroj**.",
      "Dodržiavaj **vekové podmienky** nástrojov (Claude a Undermind: 18+; ChatGPT a Perplexity: 13+ s dohľadom rodiča) a pravidlá školy.",
      "**Undermind** prehľadáva vedeckú literatúru a ukáže zhodu s tvojím zadaním, ale aj tam každý zdroj overuj.",
      "Prompt píš **konkrétne**: kontext, zákaz vymýšľania, vloženie textu, rozdelenie „autori vs. interpretácia“.",
    ],
  });
})();
