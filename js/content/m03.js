/* MODUL 3 – Ako efektívne vyhľadávať? */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var CHAIN = '("artificial intelligence" OR "generative AI") AND ("employee training" OR "workplace learning" OR "skills development")';
  MZ.modules.push({
    id: 3, short: "Ako vyhľadávať", icon: "search", min: 40,
    title: "Ako efektívne vyhľadávať?",
    lead: "Z jednoduchej vety urobíš vyhľadávací reťazec, ktorý nájde odborné články. Naučíš sa kľúčové slová, synonymá, operátory AND / OR / NOT a prečo je dôležitá angličtina.",
    learn: [
      "vyberieš **kľúčové slová**, ich **synonymá** a **odborné výrazy**,",
      "prepíšeš slovenskú tému do **anglických** vyhľadávacích pojmov,",
      "použiješ operátory **AND, OR, NOT**, **úvodzovky** a **zátvorky**,",
      "výsledky **rozšíriš** alebo **zúžiš**, keď ich je priveľa alebo primálo,",
      "vytvoríš vlastný vyhľadávací reťazec a otestuješ ho.",
    ],
    explain: [
      { t: "p", x: "Vyhľadávač nerozumie tvojej myšlienke, hľadá **slová**. Ak zadáš vetu, dostaneš výsledky, ktoré obsahujú tie slová, nie nevyhnutne tie, ktoré odpovedajú na tvoju otázku. Preto sa vyhľadávanie učí ako remeslo: z otázky vyberieš pojmy, rozšíriš ich o synonymá a spojíš do reťazca." },
      { t: "fig", name: "funnel", cap: "Od témy k výberu zdrojov: päť krokov. Kroky 2 až 4 zvyčajne opakuješ, kým sa výsledky nezačnú zhodovať s tým, čo hľadáš." },

      { t: "h3", x: "Krok 1: z otázky vyber hlavné pojmy" },
      { t: "p", x: "Z otázky „Ako sa využíva umelá inteligencia pri vzdelávaní zamestnancov vo firmách?“ vyberieš **2 až 3 hlavné pojmy**: *umelá inteligencia*, *vzdelávanie zamestnancov*, (voliteľne) *firmy*. Spojky a slová ako „ako“ alebo „využíva“ vynecháš." },

      { t: "h3", x: "Krok 2: synonymá a odborné výrazy" },
      { t: "p", x: "Autori nepíšu tie isté slová. Jeden napíše *employee training*, iný *workplace learning* alebo *skills development*. Preto ku každému pojmu pridaj **synonymá** a **odborné výrazy**. Zisťuješ ich z článkov, ktoré už máš, z abstraktov a z odporúčaní AI (a potom ich otestuješ)." },
      {
        t: "table", as: "cards", rowHead: true, head: ["Slovensky", "Anglické odborné výrazy (ilustračné)", "Poznámka"], cap: "Pojmy a ich anglické ekvivalenty",
        rows: [
          ["umelá inteligencia", "`artificial intelligence`, `AI`, `generative AI`, `large language models`", "„generative AI“ je užší pojem než „AI“"],
          ["vzdelávanie zamestnancov", "`employee training`, `workplace learning`, `corporate training`", "v odbore sa používajú rôzne označenia"],
          ["rozvoj zručností", "`skills development`, `upskilling`, `reskilling`", "poznáš ich z odbornej literatúry"],
          ["firma / organizácia", "`organization`, `company`, `workplace`", "zvolený výraz mení kontext"],
        ],
      },
      { t: "p", x: "Tabuľka je ilustračná: ukazuje, ako premýšľať. Či výraz v odbore naozaj existuje, **over na výsledkoch**: ak ti vyhľadávač k nemu vráti odborné články o téme, je dobrý.", tag: "priklad" },

      { t: "h3", x: "Prečo je angličtina pri odborných publikáciách dôležitá" },
      {
        t: "tiles", tag: "vysvetlenie", cols: 2, items: [
          { ic: "globe", t: "Väčšina literatúry je anglicky", x: "Väčšina medzinárodných odborných článkov je v angličtine, preto sa odborné databázy (Scopus, Web of Science, Semantic Scholar…) opierajú o anglické termíny." },
          { ic: "hash", t: "Jednotná terminológia", x: "*workplace learning* nájdeš takmer vždy v takom tvare, kým slovenský ekvivalent môže byť rôzny." },
          { ic: "search", t: "Slovenčina vráti málo", x: "Slovenské výrazy ti vrátia len malú časť literatúry. Výnimkou sú slovenské témy (legislatíva, ŠÚ SR, slovenské školstvo)." },
          { ic: "edit", t: "Nemusíš byť expert", x: "Stačí poznať kľúčové pojmy, čítať abstrakt a použiť slovník alebo preklad. Zapíš si pôvodné znenie pojmu, nie len preklad." },
        ],
      },

      { t: "h3", x: "Operátory: AND, OR, NOT" },
      { t: "fig", name: "venn", cap: "A a B sú dva pojmy. Tmavšia (oranžová) plocha ukazuje, čo vyhľadávač zobrazí." },
      {
        t: "table", as: "cards", rowHead: true, head: ["Operátor", "Čo robí", "Príklad", "Efekt"], cap: "Logické operátory",
        rows: [
          ["`AND`", "výsledok musí obsahovať **obidva** pojmy", "`\"employee training\" AND \"artificial intelligence\"`", "výsledkov **ubudne**"],
          ["`OR`", "výsledok obsahuje **aspoň jeden** pojem (synonymá)", "`\"workplace learning\" OR \"employee training\"`", "výsledkov **pribudne**"],
          ["`NOT`", "vylúči pojem", "`\"artificial intelligence\" NOT \"robotics\"`", "výsledky sa **zúžia**; nebezpečné, možno vylúčiš aj dobré články"],
          ["`\" \"` úvodzovky", "hľadá presnú frázu v tomto poradí", "`\"workplace learning\"`", "bez nich sa slová hľadajú samostatne"],
          ["`( )` zátvorky", "určujú poradie vyhodnotenia", "`(A OR B) AND (C OR D)`", "bez zátvoriek môže vyjsť iný výsledok"],
          ["`*` hviezdička", "nahradí koniec slova (ak ju databáza podporuje)", "`employ*`", "nájde employee, employees, employer…"],
        ],
      },
      { t: "callout", kind: "warn", title: "Operátory sa líšia podľa databázy", x: "V Scopus sa vylúčenie píše **`AND NOT`**, v OpenAlex sa operátory musia písať **VEĽKÝMI písmenami** a Google Scholar zátvorky oficiálne nedokumentuje. Vždy si pozri nápovedu konkrétnej databázy. Nižšie vidíš ten istý dotaz v rôznych systémoch." },
      { t: "copy", title: "Všeobecný zápis (logika dotazu)", text: CHAIN },
      { t: "p", x: "Rovnaký dotaz sa v každej databáze zapisuje trochu inak. Vyber databázu:" },
      {
        t: "tabs", tabs: [
          { t: "Scopus", blocks: [{ t: "copy", title: "Scopus", text: "TITLE-ABS-KEY(" + CHAIN + ")" }, { t: "p", x: "Pole `TITLE-ABS-KEY` hľadá v názve, abstrakte a kľúčových slovách. Vylúčenie sa píše `AND NOT`.", tag: "fakt" }] },
          { t: "Web of Science", blocks: [{ t: "copy", title: "Web of Science", text: "TS=(" + CHAIN + ")" }, { t: "p", x: "Pole `TS=` je téma. **Neoverené:** skontroluj syntax v nápovede databázy.", tag: "metodika" }] },
          { t: "OpenAlex", blocks: [{ t: "copy", title: "OpenAlex", text: CHAIN }, { t: "p", x: "Operátory `AND`, `OR`, `NOT` sa píšu **veľkými písmenami**, frázy v úvodzovkách, zátvorky riadia poradie.", tag: "fakt" }] },
          { t: "Google Scholar", blocks: [{ t: "copy", title: "Google Scholar (jednoduchšie dotazy)", text: '"generative AI" "workplace learning"\n"artificial intelligence" "employee training"' }, { t: "p", x: "Zátvorky Google Scholar oficiálne nedokumentuje, preto dotaz rozdeľ na jednoduchšie riadky (medzera = AND) a spúšťaj ich postupne.", tag: "metodika" }] },
        ],
      },
      { t: "p", x: "Skutočný zápis pre tvoje pojmy ti vygeneruje nástroj v časti „Vyskúšaj si to“. Vždy ho však porovnaj s nápovedou databázy.", tag: "metodika" },

      { t: "h3", x: "Rozširovanie a zužovanie výsledkov" },
      {
        t: "choice", q: "Aký problém máš?", options: [
          { t: "Mám priveľa výsledkov (sú nepresné)", items: ["pridaj ďalší pojem cez `AND`", "použi úvodzovky pri frázach", "hľadaj iba v názve a abstrakte", "zúž rok, typ dokumentu (článok), jazyk", "použi presnejší odborný výraz"] },
          { t: "Mám primálo výsledkov alebo žiadne", items: ["pridaj synonymá cez `OR`", "odober najmenej dôležitý pojem", "skús skrátenie (`employ*`) alebo druhý tvar slova", "odstráň obmedzenie na rok alebo typ", "skontroluj preklepy a rovné úvodzovky"] },
        ],
      },
    ],
    example: [
      {
        t: "example", title: "Praktický príklad: od „umelá inteligencia vo vzdelávaní“ po kvalitný reťazec", blocks: [
          { t: "p", x: "Téma: **Využitie umelej inteligencie vo vzdelávaní a rozvoji zamestnancov.** Pozri, ako sa dotaz vylepšuje." },
          {
            t: "reveal", label: "Ukáž ďalší krok", items: [
              { h: "1. Prvý pokus (slovensky, bez štruktúry)", x: "`umelá inteligencia vo vzdelávaní`. Je to široké (školy, univerzity, firmy), málo odborné a v slovenčine vyhľadá len malú časť literatúry." },
              { h: "2. Preklad do angličtiny", x: "`artificial intelligence education`. Lepšie, ale slovo *education* vráti hlavne školské prostredie, nie zamestnancov." },
              { h: "3. Presné frázy a AND", x: "`\"artificial intelligence\" AND \"employee training\"`. Presnejšie, ale pridávaš len **jedno** označenie: ostatné články o „workplace learning“ ti uniknú." },
              { h: "4. Synonymá a zátvorky: finálny reťazec", x: "`" + CHAIN + "`. V prvej zátvorke sú synonymá pre AI, v druhej pre vzdelávanie zamestnancov. `AND` ich spája." },
              { h: "5. Filtre", x: "Doplníš filtre: obdobie (napr. posledných 5 rokov), typ dokumentu (článok alebo prehľad) a jazyk." },
            ],
          },
          { t: "copy", title: "Finálny vyhľadávací reťazec (zo zadania)", text: CHAIN },
          { t: "h4", x: "Prečo je dobré mať viac variantov pojmov?" },
          { t: "p", x: "Overená štúdia **Callari & Puppione (2025)** má v názve „generative artificial intelligence“ a „workplace learning“. Ak by si hľadal len skratku „generative AI“ a „employee training“, mohol by ti uniknúť. Reťazec so zátvorkami a `OR` zvyšuje šancu, že takú prácu nájdeš. Zároveň vidíš, že autori nie vždy používajú tie isté slová.", tag: "fakt" },
          { t: "callout", kind: "info", title: "Čo reťazec NEdokáže", x: "Aj dobrý reťazec môže vrátiť nerelevantné články a nenájde všetko. Preto výsledky vždy kontroluješ čítaním názvu a abstraktu a podľa potreby reťazec upravuješ (rozšíriš alebo zúžiš)." },
        ],
      },
    ],
    watch: [
      { t: "callout", kind: "warn", title: "Rovné úvodzovky", x: "Pri kopírovaní z textového editora sa z úvodzoviek `\"` stávajú „obojstranné“ a databáza ich nemusí rozpoznať. Používaj **rovné úvodzovky** (`\"`)." },
      { t: "callout", kind: "warn", title: "NOT používaj opatrne", x: "Vylúčením pojmu môžeš vyhodiť aj kvalitné články, ktoré ten pojem len spomínajú. Skôr zužuj pridaním ďalšieho pojmu cez `AND`." },
      { t: "callout", kind: "bad", title: "AI často pozná syntax zle", x: "Ak necháš chatbot napísať reťazec pre konkrétnu databázu, môže použiť operátory, ktoré databáza nepodporuje. Reťazec vždy otestuj a pozri nápovedu." },
      { t: "callout", kind: "tip", title: "Zapisuj si reťazce", x: "Ulož si **dátum, databázu a presný reťazec**, aby si vedel opísať, ako si zdroje našiel (v Pracovnej ploche v module 9 na to máš miesto)." },
    ],
    tryit: [
      { t: "widget", name: "searchBuilder" },
      {
        t: "mq", id: "m3-q1", q: "Dostal si 80 000 výsledkov. Ktorý krok pomôže výsledky **zúžiť**?",
        opts: ["Pridať ďalší dôležitý pojem cez `AND` a použiť úvodzovky pri frázach", "Pridať ďalšie synonymá cez `OR`", "Zmazať všetky úvodzovky", "Hľadať iba po slovensky"], correct: 0,
        why: "`AND` vyžaduje prítomnosť obidvoch pojmov, a teda počet výsledkov klesne. Presné frázy v úvodzovkách vylúčia texty, v ktorých sa slová nachádzajú oddelene. `OR` výsledky naopak rozširuje.",
      },
      {
        t: "mq", id: "m3-q2", q: "Čo urobí zápis `(\"workplace learning\" OR \"employee training\") AND \"generative AI\"`?",
        opts: ["Nájde články, ktoré nemajú „generative AI“", "Nájde len články so všetkými tromi frázami naraz", "Nájde články, ktoré obsahujú „generative AI“ a aspoň jednu z dvoch fráz o vzdelávaní zamestnancov", "Nič, zápis je chybný"], correct: 2,
        why: "Zátvorka s `OR` hovorí „aspoň jedno z týchto“, `AND` potom vyžaduje aj „generative AI“. Nie je potrebné, aby boli prítomné obidve frázy v zátvorke.",
      },
      {
        t: "mq", id: "m3-q3", q: "Prečo je dobré hľadať v odborných databázach po anglicky, aj keď píšeš projekt slovensky?",
        opts: ["Lebo slovenčina je zakázaná", "Lebo väčšina medzinárodných odborných publikácií je v angličtine a terminológia je jednotná", "Lebo angličtina zaručuje kvalitu", "Lebo preklad robí vyhľadávač sám"], correct: 1,
        why: "Angličtina nezaručuje kvalitu, ale rozširuje množinu dostupnej literatúry a odborných pojmov. Slovenské výrazy použi tam, kde je téma slovenská (legislatíva, ŠÚ SR).",
      },
      {
        t: "task", id: "m3-t1", title: "Zostav vlastný vyhľadávací reťazec",
        blocks: [
          { t: "p", x: "Použi nástroj vyššie alebo si reťazec napíš sám. Potom ho otestuj v **Google Scholar** (alebo v inej databáze, ku ktorej máš prístup)." },
          { t: "ol", items: ["Napíš svoju výskumnú otázku.", "Vyber 2 – 3 hlavné pojmy a k nim po 2 – 3 anglické varianty.", "Zapíš reťazec (frázy v úvodzovkách, `OR` v zátvorke, `AND` medzi skupinami).", "Zisti počet výsledkov a prečítaj názvy prvých 10. Koľko je relevantných?", "Podľa výsledku reťazec uprav: zúž ho, alebo rozšír."] },
        ],
        fields: [
          { id: "m3-f1", label: "Moja výskumná otázka", rows: 2 },
          { id: "m3-f2", label: "Pojmy a ich anglické varianty", rows: 4, ph: "Pojem 1: …\nPojem 2: …" },
          { id: "m3-f3", label: "Môj vyhľadávací reťazec", rows: 3 },
          { id: "m3-f4", label: "Počet výsledkov a koľko z prvých 10 bolo relevantných", rows: 2 },
          { id: "m3-f5", label: "Ako som reťazec upravil a čo to zmenilo", rows: 3 },
        ],
        selfcheck: [
          { t: "ul", items: ["Má reťazec aspoň dve skupiny pojmov spojené `AND`?", "Sú v skupinách synonymá spojené `OR` a dané do zátvoriek?", "Sú frázy v rovných úvodzovkách?", "Použil si anglické odborné výrazy?", "Pozrel si aspoň prvých 10 výsledkov a rozhodol, či sú relevantné?"] },
        ],
      },
    ],
    remember: [
      "Vyhľadávač hľadá **slová**, nie myšlienky: z otázky vyber 2 – 3 hlavné pojmy a ku každému pridaj synonymá.",
      "`OR` rozširuje, `AND` zužuje, `NOT` opatrne. Frázy do **rovných úvodzoviek**, poradie riaď **zátvorkami**.",
      "Odborné články hľadaj **po anglicky**; slovenské pojmy použi pri slovenských témach.",
      "Syntax sa líši podľa databázy. **Over ju v nápovede**, nie v odpovedi AI.",
      "Reťazec ladíš opakovane: čítaj výsledky, zužuj alebo rozširuj, zapisuj si dátum a verziu.",
    ],
  });
})();
