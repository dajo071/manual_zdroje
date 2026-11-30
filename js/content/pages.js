/* Obsah pomocných stránok: úvod, slovník, použité zdroje, neoverené údaje. */
(function () {
  var MZ = (window.MZ = window.MZ || {});

  MZ.meta = {
    title: "OD INFORMÁCIE K POZNANIU",
    subtitle: "Praktický sprievodca vyhľadávaním, overovaním a využívaním odborných zdrojov s podporou umelej inteligencie.",
    org: "Vzdelávací materiál vytvorený v rámci spolupráce Žilinskej univerzity v Žiline (UNIZA), Žilinského samosprávneho kraja (ŽSK) a zapojených stredných škôl.",
    verifiedDate: "27. 11. 2026",
  };

  MZ.outcomes = [
    "nájdeš **relevantnú odbornú publikáciu**,",
    "efektívne využiješ **AI pri rešerši**,",
    "overíš, či publikácia **skutočne existuje**,",
    "posúdiš jej **dôveryhodnosť**,",
    "pochopíš jej **hlavné zistenia**,",
    "správne použiješ informácie **vo vlastnom texte**,",
    "uvedieš použitý **zdroj**.",
  ];

  /* ---------- Ako manuál používať ---------- */
  MZ.introBlocks = [
    { t: "p", x: "Tento manuál ťa naučí **samostatne vyhľadávať, kriticky hodnotiť, overovať a správne používať** informačné zdroje. Umelá inteligencia je v ňom **pomocník, nie náhrada tvojho premýšľania**. Nemusíš mať žiadne skúsenosti s odborným výskumom: všetko sa vysvetľuje postupne a na konkrétnych príkladoch." },
    { t: "callout", kind: "bad", title: "Najdôležitejšie pravidlo", x: "Kvalitný výskum **nie je** zadať otázku umelej inteligencii a skopírovať odpoveď. Kvalitný výskum je nájsť zdroj, overiť, že existuje, posúdiť jeho kvalitu, pochopiť ho a správne ho použiť." },
    { t: "h3", x: "Ako sa s manuálom učiť" },
    {
      t: "steps", items: [
        { h: "Prejdi moduly 1 až 8 v poradí", x: "Každý má rovnakú kostru: Čo sa naučíš? → Vysvetlenie → Praktický príklad → Na čo si dať pozor? → Vyskúšaj si to → Čo si zapamätať?" },
        { h: "Rob rýchle kontroly a úlohy", x: "Rýchle kontroly hneď povedia, či si pochopil. Úlohy si ukladajú odpovede. Pracovný list sa dá vytlačiť." },
        { h: "Modul 9: workshop", x: "Prejdeš celý proces na jednej téme a vytvoríš rešeršný prehľad." },
        { h: "Modul 10: test", x: "18 otázok s vysvetlením. Na konci uvidíš, ktoré moduly zopakovať." },
      ],
    },
    { t: "p", x: "Všetky úlohy sa dajú riešiť **samostatne, bez prítomnosti učiteľa**. Kde je to potrebné, dozvieš sa aj to, čo sa z dostupných zdrojov nepodarilo overiť." },
    { t: "h3", x: "Čo znamenajú označenia pri tvrdeniach" },
    { t: "p", x: "Pri dôležitých tvrdeniach vidíš, aký majú pôvod. Pomáha to odlíšiť, čo je overené, a čo je len odporúčanie." },
    {
      t: "table", rowHead: true, head: ["Označenie", "Význam"], cap: "Typy tvrdení",
      rows: [
        ['<span class="tag fakt">Overený fakt</span>', "Údaj, ktorý bol overený v oficiálnom zdroji alebo v odbornej publikácii (s odkazom a dátumom overenia)."],
        ['<span class="tag metodika">Metodické odporúčanie</span>', "Odporúčaný postup alebo pravidlo, ktoré sa bežne používa v odbornej práci. Nie je to „fakt o svete“, ale dobrá prax."],
        ['<span class="tag priklad">Ilustračný príklad</span>', "Príklad vymyslený na výučbu (ak nejde o skutočný zdroj, je to výslovne uvedené). Nepoužívaj ho ako dôkaz."],
        ['<span class="tag vysvetlenie">Vlastné vysvetlenie</span>', "Výklad autorov manuálu na pochopenie témy. Over si ho v zdrojoch."],
      ],
    },
    {
      t: "callout", kind: "warn", title: "Vek a podmienky AI nástrojov", blocks: [
        { t: "p", x: "Nie každý AI nástroj môžeš používať, ak ešte nemáš 18 rokov. Podľa oficiálnych zdrojov platí: **Claude** a **Undermind** len od 18 rokov, **ChatGPT** od 13 rokov (pod 18 so súhlasom rodiča alebo zákonného zástupcu), **Perplexity** podľa sekundárnych zdrojov od 13 rokov s podobným pravidlom (over v podmienkach). Podmienky neobchádzaj. **Všetky úlohy v manuáli sa dajú splniť aj bez AI nástroja.**" },
        { t: "p", x: "Podmienky sa menia. Pozri si ich pri každom nástroji (modul 4)." },
      ],
    },
    { t: "callout", kind: "info", title: "Údaje sa menia", x: "Funkcie, ceny a limity nástrojov sa menia veľmi rýchlo. U každého nástroja uvádzame **dátum a spôsob overenia** (27. 11. 2026). Ak niečo nesedí, pozri oficiálnu stránku a ak môžeš, dáme vedieť správcovi manuálu." },
    { t: "h3", x: "Ukladanie údajov a súkromie" },
    {
      t: "ul", items: [
        "Manuál **nepotrebuje registráciu** ani osobné údaje a nevyžaduje žiadny API kľúč.",
        "Tvoje odpovede, postup a pracovná plocha sa ukladajú **iba v tvojom prehliadači** (localStorage). Nikam sa neposielajú.",
        "Ak vyčistíš dáta prehliadača alebo použiješ iné zariadenie, údaje zmiznú. Rob si preto **export (JSON)** z pracovnej plochy.",
        "Kopírovanie promptov a tvoje poznámky neodosielame nikam. Ak prompt vložíš do externého AI nástroja, platia jeho podmienky.",
      ],
    },
    { t: "h3", x: "Tlač" },
    {
      t: "buttons", items: [
        { label: "Vytlačiť celý manuál", href: "tlac.html", kind: "primary", icon: "print" },
        { label: "Vytlačiť pracovný list z modulu (tlačidlo v časti „Vyskúšaj si to“)", href: "#/modul/1", kind: "" },
      ],
    },
    { t: "p", x: "Stránka **„Tlač celého manuálu“** otvorí všetky moduly v tlačiteľnej podobe (v nastavení tlače zvoľ „Uložiť ako PDF“, ak chceš PDF)." },
    {
      t: "callout", kind: "info", title: "O manuáli", blocks: [
        { t: "p", x: MZ.meta.org },
        { t: "p", x: "Nepoužívame oficiálne logá inštitúcií, lebo neboli dodané grafické podklady ani súhlas s ich použitím. Vizuálny štýl nadväzuje na farebnú paletu UNIZA a písmo Public Sans (licencia OFL)." },
      ],
    },
  ];

  /* ---------- Slovník ---------- */
  MZ.glossary = [
    ["Abstrakt (Abstract)", "Stručné zhrnutie článku napísané autormi. Nie je celý článok."],
    ["API", "Rozhranie, cez ktoré programy získavajú dáta z databázy. Pri OpenAlex je od 13. 2. 2026 potrebný bezplatný kľúč. Študent API nepotrebuje."],
    ["Boolean operátor", "Slovo AND, OR alebo NOT, ktorým spájaš pojmy vo vyhľadávaní."],
    ["Citácia", "Odkaz na zdroj v texte (Autor, rok) a v zozname literatúry."],
    ["Dataset (súbor údajov)", "Zbierka údajov, napr. štatistická tabuľka v Eurostate."],
    ["DOI", "Digital Object Identifier: trvalý identifikátor publikácie, zapisuje sa ako odkaz `https://doi.org/…`. Potvrdzuje existenciu, nie kvalitu."],
    ["Halucinácia (AI)", "Presvedčivo znejúci, ale nepravdivý alebo vymyslený výstup jazykového modelu, napr. neexistujúci článok."],
    ["Impact factor / CiteScore", "Metriky časopisov založené na citáciách. Nehovoria nič o kvalite jednotlivého článku."],
    ["Kľúčové slovo", "Pojem, ktorý zadávaš do vyhľadávača."],
    ["Metadáta", "Údaje o publikácii (autori, rok, časopis, DOI), nie jej obsah."],
    ["Metodika", "Opis postupu, ako autori získali výsledky (vzorka, nástroje, analýza)."],
    ["Open Access (otvorený prístup)", "Plný text je legálne zdarma dostupný všetkým."],
    ["Parafráza", "Myšlienka zdroja vyjadrená vlastnými slovami a štruktúrou, vždy so zdrojom."],
    ["Peer review (recenzné konanie)", "Posúdenie rukopisu nezávislými odborníkmi pred uverejnením. Filter kvality, nie záruka pravdivosti."],
    ["Plagiát", "Vydávanie cudzieho textu alebo myšlienky za vlastné bez uvedenia zdroja."],
    ["Predátorský časopis", "Časopis, ktorý uprednostňuje zisk pred kvalitou: zavádzajúce informácie, nedodržiavanie redakčných štandardov, netransparentnosť, agresívne oslovovanie (podľa konsenzuálnej definície Grudniewicz et al., 2019)."],
    ["Preprint", "Verzia článku pred recenziou, často zverejnená vo verejnom archíve."],
    ["Primárny zdroj", "Pôvodné dáta alebo pôvodný výskum."],
    ["Prompt", "Pokyn alebo otázka, ktorú zadáš AI nástroju."],
    ["Relevantnosť", "Miera, v akej zdroj odpovedá na tvoju otázku v správnom kontexte."],
    ["Rešerš", "Systematické vyhľadávanie a výber zdrojov k téme."],
    ["Retraction (stiahnutie článku)", "Oficiálne stiahnutie článku časopisom (napr. pre chybu alebo porušenie pravidiel)."],
    ["Sekundárny zdroj", "Zhrnutie alebo interpretácia primárnych zdrojov."],
    ["Systematický prehľad", "Štúdia, ktorá podľa vopred daných pravidiel vyhľadá, vyberie a zhrnie veľa iných štúdií."],
    ["Šedá literatúra", "Odborné dokumenty mimo klasických časopisov (správy inštitúcií, záverečné práce)."],
    ["Transparentnosť", "Otvorenosť o dátach, postupe, financovaní a konfliktoch záujmov."],
    ["Vzorka", "Skupina ľudí alebo prípadov, na ktorej sa výskum uskutočnil."],
  ];

  /* ---------- Použité zdroje: dokumentácia a oficiálne stránky ---------- */
  MZ.refDocs = [
    { g: "Databázy a vyhľadávače", items: [
      { t: "Google Scholar: Search Help", u: "https://scholar.google.com/intl/en/scholar/help.html", use: "pokrytie, limit 1 000 výsledkov, operátor author:, prístup k plným textom" },
      { t: "Semantic Scholar: About", u: "https://www.semanticscholar.org/about", use: "rozsah indexu a poslanie (Ai2)" },
      { t: "OpenAlex: Searching (dokumentácia)", u: "https://help.openalex.org/api/searching/", use: "booleovské operátory, zátvorky, úvodzovky" },
      { t: "OpenAlex", u: "https://openalex.org/", use: "oficiálna stránka katalógu" },
      { t: "Crossref", u: "https://www.crossref.org/", use: "overenie DOI a metadát (Crossref REST API použité pri kontrole všetkých ukážkových publikácií)" },
      { t: "Crossref: Retraction Watch data", u: "https://www.crossref.org/documentation/retrieve-metadata/retraction-watch/", use: "údaje o stiahnutých článkoch" },
      { t: "Elsevier: What is Scopus Preview?", u: "https://www.elsevier.support/scopus/answer/what-is-scopus-preview", use: "obmedzený bezplatný prístup" },
      { t: "Elsevier: Scopus search tips (vývojárska dokumentácia)", u: "https://dev.elsevier.com/sc_search_tips.html", use: "syntax TITLE-ABS-KEY, AND NOT, W/n" },
      { t: "Web of Science (Clarivate)", u: "https://www.webofscience.com/", use: "oficiálna stránka" },
      { t: "DOAJ", u: "https://doaj.org/", use: "adresár časopisov v otvorenom prístupe" },
      { t: "Žilinská univerzitná knižnica", u: "https://ukzu.uniza.sk/", use: "knižničné služby UNIZA" },
    ] },
    { g: "Štatistiky a inštitúcie", items: [
      { t: "Eurostat Data Browser", u: "https://ec.europa.eu/eurostat/databrowser/", use: "datasety trng_lfse_01 a sdg_04_60" },
      { t: "Eurostat: Adult learning statistics (Statistics Explained)", u: "https://ec.europa.eu/eurostat/statistics-explained/index.php/Adult_learning_statistics", use: "metodika a rozdiely medzi AES a LFS" },
      { t: "Štatistický úrad SR", u: "https://slovak.statistics.sk/", use: "DATAcube, STATdat, otvorené dáta" },
      { t: "DATAcube (ŠÚ SR)", u: "https://datacube.statistics.sk/", use: "databáza tabuliek" },
      { t: "Európska komisia", u: "https://commission.europa.eu/", use: "politiky a dokumenty EÚ" },
      { t: "OECD", u: "https://www.oecd.org/", use: "správy o vzdelávaní" },
    ] },
    { g: "AI nástroje: oficiálne stránky a podmienky", items: [
      { t: "Undermind", u: "https://www.undermind.ai/", use: "funkcie, bezplatný a platený plán" },
      { t: "Undermind: Terms of Use", u: "https://undermind.ai/terms", use: "minimálny vek 18 rokov (verzia 1.3)" },
      { t: "Claude: Get started (podpora Anthropic)", u: "https://support.claude.com/en/articles/8114491-get-started-with-claude", use: "vek 18+, bezplatný plán, limity" },
      { t: "Anthropic: Web search (oznámenie)", u: "https://www.anthropic.com/news/web-search", use: "webové vyhľadávanie vo všetkých plánoch" },
      { t: "OpenAI: Using ChatGPT without an account", u: "https://help.openai.com/en/articles/9125172-how-can-i-use-chatgpt-without-an-account", use: "použitie bez účtu" },
      { t: "OpenAI: Terms of use", u: "https://openai.com/policies/terms-of-use/", use: "veková hranica a súhlas rodiča" },
      { t: "Perplexity: Terms of Service", u: "https://perplexity.ai/hub/legal/terms-of-service", use: "podmienky služby (veková hranica neoverená z oficiálneho znenia)" },
      { t: "ChatGPT", u: "https://chatgpt.com/", use: "oficiálna stránka" },
      { t: "Claude", u: "https://claude.ai/", use: "oficiálna stránka" },
      { t: "Perplexity", u: "https://www.perplexity.ai/", use: "oficiálna stránka" },
    ] },
    { g: "Citovanie: ISO 690 a nástroje", items: [
      { t: "ISO 690:2021: Information and documentation, Guidelines for bibliographic references and citations to information resources (ISO)", u: "https://www.iso.org/standard/72642.html", use: "oficiálna stránka medzinárodnej normy ISO 690 (plné znenie normy je platené)" },
      { t: "UPJŠ: Návod na tvorbu bibliografických odkazov a ich citovanie podľa STN ISO 690:2022 (PDF)", u: "https://www.upjs.sk/app/uploads/sites/16/2024/03/CITOVANIE-PODLA-NORMY-ISO-690_odporucanie.pdf", use: "tvar záznamov v systéme mena a dátumu (článok v online časopise, kniha, správa)" },
      { t: "UKF: Implementácia STN ISO 690:2022 (PDF)", u: "https://www.uk.ukf.sk/data/dokumenty/2026_citacna_norma_690_2022%20_%20AI_uprava.pdf", use: "tri systémy citovania, citovanie v texte a bibliografický záznam" },
      { t: "Zotero", u: "https://www.zotero.org/", use: "správa zdrojov a generovanie citácií" },
      { t: "MyBib", u: "https://www.mybib.com/", use: "online generátor citácií" },
    ] },
    { g: "Metodika a citovanie", items: [
      { t: "APA Style: Citing generative AI in APA Style (blog, 2025)", u: "https://apastyle.apa.org/blog/cite-generative-ai-references", use: "vzor citovania AI rozhovoru (stránku som nevedel automaticky prečítať; vzor podľa výňatku z vyhľadávača)" },
      { t: "APA Style: How to cite ChatGPT", u: "https://apastyle.apa.org/blog/how-to-cite-chatgpt", use: "staršie pravidlo pre citovanie AI nástroja (2023)" },
      { t: "Think. Check. Submit.", u: "https://thinkchecksubmit.org/", use: "kontrolný zoznam na posúdenie časopisu" },
    ] },
  ];

  /* ---------- Čo som nevedel overiť ---------- */
  MZ.unverified = [
    "Aktuálne **licencie a postup prístupu** k Web of Science a Scopus pre študentov UNIZA a najmä pre stredoškolákov (údaje CVTI SR a Elsevier sú všeobecné a nemusia byť aktuálne).",
    "Operátory **OR, − a intitle:** v Google Scholar (podľa knižničných príručiek, nie z oficiálnej nápovedy) a presná syntax **Web of Science** (`TS=`).",
    "**Limity Perplexity bez účtu** a veková hranica podľa oficiálneho znenia podmienok (údaj je zo sekundárnych zdrojov).",
    "**Plné znenie APA** stránok o citovaní generatívnej AI (stránky sa v automatickom nástroji nenačítali; vzor je podľa výňatku z oficiálneho blogu).",
    "**Aktuálna dostupnosť webového rozhrania OpenAlex** bez API kľúča a podmienky Semantic Scholar API (len sekundárne informácie).",
    "Stav migrácie **DATAcube → STATdata** (podľa informácií na webe ŠÚ SR; web blokuje automatizované čítanie).",
    "**Ďalšie AI nástroje** (Elicit, Consensus, ResearchRabbit, NotebookLM): zámerne nehodnotené, nepodarilo sa overiť z oficiálnych zdrojov.",
    "**Plné znenie normy ISO 690 / STN ISO 690:2022** (je platené): tvar záznamov vychádza z metodík škôl (UPJŠ, UKF) a líši sa v detailoch. Zápis čísla článku (ak časopis nemá strany) nebol z metodík potvrdený.",
    "**Štýl ISO 690 v nástrojoch Zotero a MyBib**: či ho ponúkajú a v akom variante, sa z oficiálnych stránok nepodarilo overiť. Ceny, úložisko a podmienky oboch nástrojov sú tiež neoverené.",
  ];
})();
