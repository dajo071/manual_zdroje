/* Databázy a nástroje (modul 2 a 4).
   Údaje boli overené 27. 11. 2026 z oficiálnych stránok alebo oficiálnej dokumentácie, ak je to v poli `verified` uvedené.
   Funkcie, ceny, limity a podmienky sa menia. Pri aktualizácii zmeň dátum a text v `verified`. */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var F = { k: "free" }, P = { k: "paid" }, X = { k: "mixed" }, I = { k: "inst" };
  function a(k, t) { return { k: k, t: t }; }

  MZ.tools = [
    /* ====================== MODUL 2: databázy ====================== */
    {
      id: "scholar", abbr: "GS", name: "Google Scholar", url: "https://scholar.google.com/", host: "scholar.google.com",
      sub: "Vyhľadávanie odborných publikácií",
      access: [a("free", "Vyhľadávanie: bezplatné, bez registrácie"), a("mixed", "Plný text: niekedy otvorený, často platený")],
      rows: [
        ["Na čo slúži", "Rýchle vyhľadávanie odborných textov u rôznych vydavateľov a v repozitároch; sledovanie citácií („Cited by“) a príbuzných prác („Related articles“); hľadanie voľne dostupnej verzie („All versions“, odkaz [PDF])."],
        ["Čo v ňom nájdeš", "Podľa oficiálnej nápovedy: články z časopisov a konferencií, diplomové a dizertačné práce, odborné knihy, preprinty, abstrakty, technické správy a ďalšiu odbornú literatúru (okrem toho aj súdne rozhodnutia a patenty). Pri väčšine článkov je zdarma aspoň abstrakt."],
        ["Kedy ho použiť", "Na prvé zmapovanie témy, na overenie existencie článku podľa presného názvu a na hľadanie voľne dostupných verzií."],
        ["Obmedzenia", [
          "Zobrazí najviac 1 000 výsledkov na jeden dotaz a neposkytuje hromadný prístup k záznamom (oficiálna nápoveda).",
          "Nezaručuje úplné pokrytie a výber ani poradie výsledkov nie je transparentné.",
          "Obsahuje aj preprinty, záverečné práce a iné neodrecenzované texty – **nie všetko je recenzované**.",
          "Štúdia Gusenbauera a Haddawaya (2020) porovnávala 28 vyhľadávacích systémov a dospela k záveru, že Google Scholar nie je vhodný ako hlavný vyhľadávací systém pre systematické prehľady. Pre školský projekt je užitočný ako **doplnok**, nie ako jediný nástroj.",
        ]],
        ["Ako začať", ["Otvor Google Scholar a zadaj anglické kľúčové slová.", "Frázy dávaj do úvodzoviek, napr. `\"workplace learning\"`.", "V ľavom paneli (na mobile v ponuke „Year“) nastav rok vydania.", "Pri zaujímavom výsledku skús „Cited by“, „Related articles“ a „All versions“.", "Pred použitím over údaje v Crossrefe alebo u vydavateľa. Tlačidlo „Cite“ môže obsahovať chyby."], "ol"],
        ["Operátory", "Oficiálna nápoveda dokumentuje `author:` a presné frázy v úvodzovkách. Operátory `OR`, `-` (vylúčenie) a `intitle:` popisujú knižničné príručky; **zátvorky Google Scholar oficiálne nedokumentuje**, preto zložité reťazce rozdeľ na viac jednoduchších dotazov."],
        ["Prístup a cena", "Vyhľadávanie je bezplatné. Plné texty sú len niekedy otvorené; ak ti článok požaduje platbu, skús „All versions“, knižnicu, alebo kontaktuj autora."],
      ],
      verified: "Overené 27. 11. 2026: oficiálna nápoveda Google Scholar (scholar.google.com/intl/en/scholar/help.html); operátory `OR`, `-`, `intitle:` podľa knižničných príručiek, nie z oficiálnej nápovedy.",
    },
    {
      id: "wos", abbr: "WoS", name: "Web of Science", url: "https://www.webofscience.com/", host: "webofscience.com",
      sub: "Kurátorovaná citačná databáza (Clarivate)",
      access: [a("paid", "Platený produkt"), a("inst", "Prístup cez inštitúciu")],
      rows: [
        ["Na čo slúži", "Vyhľadávanie vo vybraných vedeckých časopisoch a konferenciách a sledovanie citačných väzieb medzi publikáciami."],
        ["Čo v ňom nájdeš", "Záznamy (metadáta, abstrakty, zoznamy citovanej literatúry) z vybraných časopisov a konferenčných zborníkov vo všetkých odboroch, najmä v jadrovej zbierke Web of Science Core Collection. Plný text sprístupní až vydavateľ alebo knižnica."],
        ["Kedy ho použiť", "Keď potrebuješ kvalitne zdokumentovanú literatúru a citačné väzby, alebo overiť časopis. **Len ak ti k nemu škola alebo univerzita sprístupní prístup.**"],
        ["Obmedzenia", ["Bez licencie cez inštitúciu ho nemôžeš používať.", "Selektívny výber: nové, regionálne alebo slovenské časopisy a práce môžu chýbať.", "Silne anglicky orientovaná a zameraná na časopisecké články."]],
        ["Ako začať", ["Zisti, či má tvoja škola alebo UNIZA prístup (opýtaj sa knižnice, napr. [Žilinskej univerzitnej knižnice](https://ukzu.uniza.sk/)).", "Po prihlásení vyber zbierku Core Collection a pole „Topic“.", "Zadaj reťazec s `AND`, `OR`, `NOT` a úvodzovkami; použi filtre (rok, typ dokumentu, otvorený prístup)."], "ol"],
        ["Prístup a cena", "Licencovaný produkt. Podľa propagačného materiálu CVTI SR patrila Žilinská univerzita medzi inštitúcie so sprístupneným Core Collection. **Aktuálne licencie a postup prístupu pre študentov som z dostupných zdrojov neoveril. Opýtaj sa knižnice.**"],
      ],
      verified: "Overené 27. 11. 2026: stránka je dostupná; licenčný model a slovenský prístup podľa informácií CVTI SR (vyhľadávanie, dokument môže byť zastaraný). Platnosť licencie na rok 2026 a podmienky pre stredoškolákov: neoverené.",
    },
    {
      id: "scopus", abbr: "Sc", name: "Scopus", url: "https://www.scopus.com/", host: "scopus.com",
      extra: [{ t: "Čo je Scopus Preview (Elsevier)", u: "https://www.elsevier.support/scopus/answer/what-is-scopus-preview" }],
      sub: "Databáza abstraktov a citácií (Elsevier)",
      access: [a("paid", "Platený produkt"), a("inst", "Prístup cez inštitúciu"), a("mixed", "Preview: obmedzene bezplatne")],
      rows: [
        ["Na čo slúži", "Vyhľadávanie v databáze recenzovaných časopisov, kníh a konferenčných zborníkov, analýza citácií a autorov, informácie o časopisoch (napr. metrika CiteScore)."],
        ["Čo v ňom nájdeš", "Metadáta, abstrakty a citácie publikácií, profily autorov a zoznam zdrojov (časopisov) s metrikami."],
        ["Kedy ho použiť", "Pri hľadaní kvalitnej odbornej literatúry a pri overovaní časopisov a autorov, ak máš cez školu alebo univerzitu prístup."],
        ["Obmedzenia", ["Podľa podpory Elsevier je vyhľadávanie článkov len pre predplatiteľov. Bez predplatného je dostupný obmedzený „Scopus Preview“ (najmä vyhľadávanie autorov a metriky zdrojov).", "Je to databáza **abstraktov a citácií**, nie knižnica plných textov.", "Selektívny výber obsahu a silná orientácia na angličtinu."]],
        ["Ako začať", ["Over si prístup cez knižnicu.", "Otvor rozšírené vyhľadávanie („Advanced search“).", "Zapíš napr. `TITLE-ABS-KEY(\"artificial intelligence\") AND TITLE-ABS-KEY(\"workplace learning\")`. Vylúčenie sa píše `AND NOT`; približnosť `W/n`; skracovanie `*`.", "Filtruj podľa roka, typu dokumentu a otvoreného prístupu."], "ol"],
        ["Prístup a cena", "Podľa Elsevier je Scopus dostupný organizáciám; jednotlivec sa má obrátiť na knižnicu. Zoznam databáz, ktoré cez CVTI SR (projekt NISPEZ) sprístupňujú slovenským inštitúciám, obsahuje Scopus (dátum údaja nie je uvedený). **Stav pre rok 2026 a pre stredoškolákov som neoveril.**"],
      ],
      verified: "Overené 27. 11. 2026: informácie o Scopus Preview z podpory Elsevier (vyhľadávanie) a syntax z vývojárskej dokumentácie Elsevier; stránka scopus.com blokuje automatizované čítanie (HTTP 403), odkaz funguje v prehliadači.",
    },
    {
      id: "s2", abbr: "S2", name: "Semantic Scholar", url: "https://www.semanticscholar.org/", host: "semanticscholar.org",
      sub: "Bezplatné vyhľadávanie podporené AI (Ai2)",
      access: [a("free", "Vyhľadávanie bezplatné"), a("mixed", "Plný text len ak je otvorený")],
      rows: [
        ["Na čo slúži", "Vyhľadávanie vedeckých prác, rýchle pochopenie článku (stručné AI zhrnutia – TLDR), prehľad citácií a príbuzných prác, ukladanie do knižnice a upozornenia na nové práce."],
        ["Čo v ňom nájdeš", "Podľa oficiálnej stránky indexuje viac než 200 miliónov akademických prác z partnerstiev s vydavateľmi, od poskytovateľov dát a z webových crawlov. Prevádzkuje ho výskumný tím neziskového inštitútu Ai2."],
        ["Kedy ho použiť", "Pri prvom orientovaní sa v téme, pri hľadaní citujúcich a príbuzných prác a pri sledovaní nových publikácií."],
        ["Obmedzenia", ["Zhrnutia generuje AI – môžu byť nepresné a **nenahrádzajú abstrakt ani samotný článok**.", "Pokrytie sa líši podľa odboru; plný text je dostupný len ak je otvorený.", "Registrácia („Create Free Account“) je potrebná na knižnicu a upozornenia; API má vlastné podmienky a limity."]],
        ["Ako začať", ["Zadaj anglický dotaz (aj frázy v úvodzovkách).", "Použi filtre pod vyhľadávacím poľom (rok, odbor, dostupnosť PDF).", "Pri výsledku si prečítaj abstrakt, pozri citácie a skús odkaz na voľne dostupné PDF.", "DOI vždy over v Crossrefe."], "ol"],
        ["Prístup a cena", "Podľa oficiálnej stránky poskytuje bezplatné nástroje na vyhľadávanie a objavovanie; ide o neziskovú aktivitu. Presné limity API a funkcie účtu sa menia – pozri oficiálne stránky."],
      ],
      verified: "Overené 27. 11. 2026: oficiálna stránka „About“ (semanticscholar.org/about). Funkcie typu TLDR a upozornenia podľa oficiálnych a informačných stránok, limity API neoverené.",
    },
    {
      id: "openalex", abbr: "OA", name: "OpenAlex", url: "https://openalex.org/", host: "openalex.org",
      extra: [{ t: "Dokumentácia: vyhľadávanie", u: "https://help.openalex.org/api/searching/" }],
      sub: "Otvorený katalóg vedeckých publikácií a výskumných metadát",
      access: [a("free", "Otvorené metadáta"), a("mixed", "API: bezplatný kľúč")],
      rows: [
        ["Na čo slúži", "Vyhľadávanie a analýza metadát o vedeckých prácach, autoroch, inštitúciách, časopisoch a témach. Na jeho dátach stoja aj iné nástroje."],
        ["Čo v ňom nájdeš", "Metadáta (nie plné texty) o vedeckých prácach vrátane odkazov na otvorené verzie tam, kde existujú."],
        ["Kedy ho použiť", "Pri hľadaní prehľadov o téme, autoroch a inštitúciách, pri filtrovaní podľa roka či otvoreného prístupu a pri práci s otvorenými dátami."],
        ["Obmedzenia", ["Časť metadát vzniká automaticky; môžu obsahovať chyby (priradenie autorov, tém, inštitúcií). Dôležité údaje over u vydavateľa alebo v Crossrefe.", "Je to katalóg, nie knižnica plných textov.", "Od 13. 2. 2026 vyžaduje programový prístup (API) kľúč; podľa dokumentácie je bezplatný a obsahuje dennú bezplatnú kvótu. Podmienky webového rozhrania som neoveril."]],
        ["Ako začať", ["Otvor openalex.org a použi vyhľadávanie.", "Operátory `AND`, `OR`, `NOT` píš **veľkými písmenami**, frázy v úvodzovkách, zátvorky určujú poradie (oficiálna dokumentácia). Slová bez operátora sa chápu ako `AND`.", "Nájdený DOI over v Crossrefe."], "ol"],
        ["Prístup a cena", "Otvorené dáta. Pre API je od 13. 2. 2026 potrebný bezplatný kľúč; pri veľkom objeme sa uplatňuje cenník. Pre študentský projekt API nepotrebuješ."],
      ],
      verified: "Overené 27. 11. 2026: oficiálna dokumentácia vyhľadávania (Boolean, úvodzovky, zátvorky) a oznámenie o povinnom API kľúči od 13. 2. 2026. Webové rozhranie ako SPA nebolo možné automaticky prečítať.",
    },
    {
      id: "crossref", abbr: "Cr", name: "Crossref", url: "https://www.crossref.org/", host: "crossref.org",
      extra: [{ t: "Overenie DOI: doi.org", u: "https://doi.org/" }, { t: "Retraction Watch v Crossrefe", u: "https://www.crossref.org/documentation/retrieve-metadata/retraction-watch/" }],
      sub: "Overovanie bibliografických údajov a DOI",
      access: [a("free", "Vyhľadávanie metadát bezplatné")],
      rows: [
        ["Na čo slúži", "Overiť, že publikácia s daným DOI existuje, a zistiť jej správne údaje (autori, rok, časopis, ročník, strany). Je to **tvoj hlavný nástroj na kontrolu citácií od umelej inteligencie**."],
        ["Čo v ňom nájdeš", "Metadáta o publikáciách, ktoré vydavatelia zaregistrovali cez Crossref (články, knihy, správy…). Od roku 2023 sú v Crossrefe aj údaje databázy Retraction Watch o stiahnutých článkoch."],
        ["Kedy ho použiť", "Vždy, keď máš citáciu alebo DOI od AI alebo zo zoznamu literatúry, a pred vložením zdroja do vlastného zoznamu literatúry."],
        ["Obmedzenia", ["Nie všetky publikácie majú DOI a nie všetky DOI sa registrujú cez Crossref (existujú aj iné agentúry, napr. DataCite).", "Crossref potvrdzuje, že záznam existuje a aké má metadáta. **Nepotvrdzuje kvalitu ani recenziu.**", "Metadáta zadávajú vydavatelia a môžu byť neúplné; abstrakt nie je vždy dostupný."]],
        ["Ako začať", ["Vyhľadaj názov alebo DOI vo vyhľadávači metadát Crossref.", "Pre pokročilých: adresa `https://api.crossref.org/works/<DOI>` vráti záznam vo formáte JSON.", "Porovnaj názov, autorov, rok a časopis s tým, čo uviedla AI. Akýkoľvek rozdiel je varovný signál."], "ol"],
        ["Prístup a cena", "Verejné metadáta sú bezplatne dostupné cez web aj API (overené 27. 11. 2026 priamym dopytom na api.crossref.org)."],
      ],
      verified: "Overené 27. 11. 2026: domovská stránka Crossref a funkčné REST API (api.crossref.org). Sú v ňom overené všetky ukážkové publikácie tohto manuálu.",
    },
    {
      id: "eurostat", abbr: "ES", name: "Eurostat", url: "https://ec.europa.eu/eurostat", host: "ec.europa.eu/eurostat",
      extra: [{ t: "Data Browser", u: "https://ec.europa.eu/eurostat/databrowser/" }, { t: "Statistics Explained", u: "https://ec.europa.eu/eurostat/statistics-explained/" }],
      sub: "Oficiálne štatistiky Európskej únie",
      access: [a("free", "Bezplatné")],
      rows: [
        ["Na čo slúži", "Porovnateľné štatistické údaje za krajiny EÚ: vzdelávanie, trh práce, digitálne zručnosti, demografia, ekonomika a ďalšie."],
        ["Čo v ňom nájdeš", "Tabuľky (datasety) s kódmi. Napríklad `trng_lfse_01` – Participation rate in education and training (last 4 weeks) a `sdg_04_60` – Adult participation in learning by sex. Obe boli v Eurostat API overené (posledná aktualizácia 30. 10. 2026). Články Statistics Explained vysvetľujú pojmy a metodiku."],
        ["Kedy ho použiť", "Keď potrebuješ čísla, trendy a medzinárodné porovnanie (napr. účasť dospelých na vzdelávaní)."],
        ["Obmedzenia", ["Rôzne zisťovania (napr. AES a LFS) majú iné referenčné obdobia a nie sú priamo porovnateľné. Vždy si prečítaj definíciu ukazovateľa.", "Údaje sa aktualizujú a niekedy spätne revidujú – ukladaj si dátum prevzatia a verziu.", "Štatistika odpovedá na otázku „koľko“, nie „prečo“."]],
        ["Ako začať", ["Otvor Data Browser a zadaj kód datasetu alebo kľúčové slová.", "Nastav krajinu (SK), obdobie, vek, pohlavie.", "Prečítaj si metadáta a definíciu ukazovateľa.", "Na citovanie použi názov, rok a DOI datasetu (napr. `https://doi.org/10.2908/TRNG_LFSE_01`)."], "ol"],
        ["Prístup a cena", "Údaje sú verejne dostupné bezplatne."],
      ],
      verified: "Overené 27. 11. 2026: stránka Eurostat Data Browser (HTTP 200); datasety trng_lfse_01 a sdg_04_60 cez Eurostat API; DOI datasetu sa rozlišuje.",
    },
    {
      id: "susr", abbr: "ŠÚ", name: "Štatistický úrad Slovenskej republiky", url: "https://slovak.statistics.sk/", host: "slovak.statistics.sk",
      extra: [{ t: "DATAcube", u: "https://datacube.statistics.sk/" }],
      sub: "Oficiálne slovenské štatistiky",
      access: [a("free", "Bezplatné")],
      rows: [
        ["Na čo slúži", "Údaje o Slovensku: obyvateľstvo, školstvo, trh práce, ekonomika, regióny."],
        ["Čo v ňom nájdeš", "Databázy DATAcube (viacrozmerné tabuľky, názvy tabuliek končia 8-miestnym kódom), STATdat (verejná databáza na platforme IBM Cognos) a otvorené dáta. Podľa informácií na webe úradu sa DATAcube postupne presúva do novej databázy STATdata."],
        ["Kedy ho použiť", "Pre slovenské údaje a regionálne porovnania a ako doplnenie európskeho obrazu z Eurostatu."],
        ["Obmedzenia", ["Databázy sa presúvajú (DATAcube → STATdata), preto sa odkazy a tabuľky môžu meniť. Cituj konkrétnu tabuľku, jej kód a dátum prevzatia.", "Definície a metodika sa môžu líšiť od Eurostatu.", "Stránka sa v automatických nástrojoch načíta zle (ochrana proti robotom); v prehliadači funguje."]],
        ["Ako začať", ["Otvor stránku úradu a vyber „Databázy“.", "Zvoľ DATAcube alebo STATdat, tému (napr. vzdelávanie) a tabuľku.", "Skontroluj obdobie, merné jednotky a metodiku; ulož si názov, kód tabuľky a dátum prevzatia."], "ol"],
        ["Prístup a cena", "Podľa informácií úradu sú údaje zverejnené na portáli (vrátane DATAcube a STATdat) bezplatné; otvorené dáta sa uvádzajú s licenciou CC BY 4.0."],
      ],
      verified: "Overené 27. 11. 2026: informácie o DATAcube/STATdat podľa vyhľadávania stránok úradu; slovak.statistics.sk blokuje automatizované čítanie (HTTP 403), datacube.statistics.sk je dostupný. Podrobnosti o migrácii si over na webe úradu.",
    },
    {
      id: "inst", abbr: "EK", name: "Európska komisia, OECD a ďalšie inštitúcie", url: "https://commission.europa.eu/", host: "commission.europa.eu",
      extra: [{ t: "OECD", u: "https://www.oecd.org/" }],
      sub: "Oficiálne správy, politiky a analýzy",
      access: [a("free", "Väčšina bezplatne"), a("mixed", "Niektoré publikácie platené")],
      rows: [
        ["Na čo slúži", "Politické dokumenty, správy, analýzy a dáta: Európska komisia (politiky EÚ), OECD (porovnávacie analýzy vzdelávania a práce), UNESCO a podobné inštitúcie."],
        ["Čo v ňom nájdeš", "Napríklad **OECD (2023): Education at a glance 2023: OECD indicators** (DOI 10.1787/e13bef63-en) a **UNESCO (2023): Guidance for generative AI in education and research** (DOI 10.54675/EWZM9535). Existenciu obidvoch DOI som overil v Crossrefe."],
        ["Kedy ho použiť", "Pre kontext, politiky a medzinárodné porovnanie, a ako doplnok k štatistikám."],
        ["Obmedzenia", ["Nejde o recenzované články, ale o správy inštitúcií s vlastným mandátom. Vždy zváž účel a perspektívu autora.", "Správy sa často presúvajú na nové adresy – ukladaj si DOI alebo trvalý odkaz.", "Niektoré publikácie sú platené alebo dostupné len čiastočne."]],
        ["Ako začať", ["Na webe inštitúcie nájdi sekciu Publikácie alebo Správy a filtruj podľa témy a roka.", "Vyhľadaj DOI alebo trvalý odkaz a over ho v Crossrefe.", "Ako autora uvádzaj inštitúciu."], "ol"],
        ["Prístup a cena", "Väčšina oficiálnych publikácií je verejná; niektoré vydavateľstvá inštitúcií (napr. OECD Publishing) predávajú plné verzie."],
      ],
      verified: "Overené 27. 11. 2026: dostupnosť commission.europa.eu (HTTP 200); www.oecd.org blokuje automatizované čítanie (HTTP 403), v prehliadači funguje; DOI publikácií OECD a UNESCO overené v Crossrefe.",
    },
    {
      id: "ukzu", abbr: "UK", name: "Žilinská univerzitná knižnica", url: "https://ukzu.uniza.sk/", host: "ukzu.uniza.sk",
      sub: "Knižnica UNIZA: zdroj odbornej pomoci",
      access: [a("inst", "Služby pre študentov a zamestnancov UNIZA")],
      rows: [
        ["Na čo slúži", "Knižničné a informačné služby; kontakt pre otázky o licencovaných databázach a vzdialenom prístupe."],
        ["Čo tam nájdeš", "Podľa webu knižnice: digitálnu knižnicu (plné texty článkov a príspevkov publikovaných na UNIZA, záznamy s DOI), e-skriptá a e-knihy s opisom vzdialeného prístupu."],
        ["Obmedzenia", ["Podmienky prístupu pre stredoškolákov, ktorí nie sú študentmi UNIZA, som z webu **nezistil**. Opýtaj sa knižnice, školy alebo konzultanta z UNIZA.", "Zoznam licencovaných databáz som z webu neoveril."]],
        ["Prístup a cena", "Neoverené pre externých študentov. Kontaktuj knižnicu."],
      ],
      verified: "Overené 27. 11. 2026: vyhľadávaním zistené stránky knižnice (digitálna knižnica, e-skriptá). Aktuálny zoznam databáz a postup prístupu neoverené.",
    },
    {
      id: "doaj", abbr: "DOAJ", name: "DOAJ – Directory of Open Access Journals", url: "https://doaj.org/", host: "doaj.org",
      sub: "Adresár časopisov s otvoreným prístupom",
      access: [a("free", "Bezplatné")],
      rows: [
        ["Na čo slúži", "Overiť, či je časopis s otvoreným prístupom zaradený do verejného adresára DOAJ, a nájsť články v otvorenom prístupe."],
        ["Obmedzenia", ["Zaradenie do DOAJ je jeden z indikátorov, **nie záruka kvality konkrétneho článku**.", "Neobsahuje časopisy, ktoré nie sú v otvorenom prístupe."]],
        ["Ako začať", ["Vyhľadaj názov časopisu v DOAJ.", "Skontroluj ISSN, vydavateľa a krajinu. Zhodujú sa s údajmi na webe časopisu?"], "ol"],
      ],
      verified: "Overené 27. 11. 2026: stránka sa v automatickom nástroji nenačítala (ochrana proti robotom, HTTP 403); existencia DOAJ a záznamy článkov (napr. doaj.org/article/…) sa objavili vo vyhľadávaní. Funkcie over v prehliadači.",
    },

    /* ====================== MODUL 7: nástroje na citovanie ====================== */
    {
      id: "zotero", abbr: "Zo", name: "Zotero", url: "https://www.zotero.org/", host: "zotero.org",
      sub: "Bezplatný nástroj na správu zdrojov a citácií (open source)",
      access: [a("free", "Zdarma, open source"), a("mixed", "Synchronizácia: účet")],
      rows: [
        ["Na čo slúži", "Ukladá zdroje (aj PDF) do tvojej knižnice a z nich vytvára citácie v texte a zoznam literatúry v zvolenom štýle. Hodí sa na dlhšie projekty s desiatkami zdrojov."],
        ["Ako s ním začať", ["Nainštaluj aplikáciu Zotero a do prehliadača doplnok **Zotero Connector** (podľa informačných stránok je dostupný pre Chrome, Firefox, Edge a Safari).", "Pri otvorenom článku alebo webe klikni na ikonu doplnku: údaje sa uložia do knižnice.", "**Skontroluj uložené údaje** (autori, rok, časopis, DOI). Doplnok niekedy zachytí chybu alebo neúplný záznam.", "Pri tvorbe zoznamu literatúry zvoľ štýl, ktorý vyžaduje tvoja škola (ISO 690, APA 7)."], "ol"],
        ["Štýly citovania", "Zotero formátuje citácie pomocou štýlov v jazyku CSL a ďalšie štýly sa dajú pridať z repozitára štýlov. **Dostupnosť štýlu ISO 690 a jeho presný variant som z oficiálnych stránok neoveril.** Vyhľadaj ho v repozitári a porovnaj výsledok so vzorom zo svojej školy."],
        ["Obmedzenia", ["Vygenerovaný záznam môže mať chyby (neúplné metadáta z webu). Vždy ho skontroluj, napr. v Crossrefe.", "Štýl ISO 690 existuje vo viacerých variantoch (podľa škôl). Zvoľ ten, ktorý škola vyžaduje.", "Inštalácia aplikácie môže byť na školských počítačoch obmedzená."]],
        ["Cena a účet", "Podľa informačných stránok je Zotero bezplatný a open source. Účet je potrebný najmä na synchronizáciu medzi zariadeniami a väčšie úložisko môže byť spoplatnené. **Ceny a podmienky som neoveril, pozri oficiálnu stránku.**"],
      ],
      verified: "Čiastočne overené 30. 11. 2026: opis (open source, Zotero Connector, štýly CSL) podľa informačných stránok a knižničných príručiek (vyhľadávanie). Podmienky, ceny a štýl ISO 690 neoverené z oficiálnych stránok.",
    },
    {
      id: "mybib", abbr: "MB", name: "MyBib", url: "https://www.mybib.com/", host: "mybib.com",
      sub: "Online generátor citácií, základ bez povinnej registrácie",
      access: [a("free", "Základ zdarma"), a("mixed", "Účet voliteľný")],
      rows: [
        ["Na čo slúži", "Rýchlo vytvorí citáciu a zoznam literatúry zo zadaného odkazu, DOI alebo ručne zadaných údajov. Vhodný na krátke práce s niekoľkými zdrojmi."],
        ["Ako ho použiť", ["Otvor MyBib a zvoľ štýl citovania.", "Vlož odkaz, DOI alebo názov zdroja, alebo údaje zadaj ručne.", "Pridaj záznam do bibliografie, **skontroluj a uprav ho**, potom ho skopíruj do dokumentu."], "ol"],
        ["Štýly citovania", "Podľa informačných stránok ponúka APA, MLA, Harvard a ďalšie štýly (uvádzaný počet štýlov sa v zdrojoch líši). **Či obsahuje ISO 690 a v ktorom variante, som neoveril.** Ak ho nenájdeš, použi Zotero alebo vzor z tohto manuálu."],
        ["Obmedzenia", ["Údaje sa načítavajú automaticky z webu a môžu byť neúplné alebo chybné.", "Vygenerovaná citácia nemusí zodpovedať presne tvaru, ktorý vyžaduje tvoja škola.", "Je to online služba: nevkladaj osobné údaje a pozri si podmienky služby."]],
        ["Cena a účet", "Podľa informačných stránok sa základné funkcie dajú používať zdarma a bez účtu, registrácia je voliteľná (napr. ukladanie citácií). **Platené tarify a presné podmienky som neoveril.**"],
      ],
      verified: "Čiastočne overené 30. 11. 2026: opis (zdarma, bez povinného účtu, APA/MLA/Harvard) podľa knižničných príručiek a recenzií (vyhľadávanie). ISO 690 a podmienky služby neoverené z oficiálnych stránok.",
    },

    /* ====================== MODUL 4: AI nástroje ====================== */
    {
      id: "chatgpt", abbr: "GPT", name: "ChatGPT (OpenAI)", url: "https://chatgpt.com/", host: "chatgpt.com",
      extra: [{ t: "Použitie bez účtu (nápoveda OpenAI)", u: "https://help.openai.com/en/articles/9125172-how-can-i-use-chatgpt-without-an-account" }],
      sub: "Univerzálny AI asistent",
      access: [a("mixed", "Bezplatné použitie s obmedzeniami"), a("paid", "Platené plány"), a("inst", "13+ (do 18 s rodičom)")],
      rows: [
        ["Na čo sa hodí", "Návrh kľúčových slov a synoným, preklad odborných výrazov medzi slovenčinou a angličtinou, vysvetlenie pojmov, zhrnutie textu, ktorý mu **sám vložíš**, spätná väzba na štruktúru odseku."],
        ["V čom je výhoda", "Rýchle vysvetlenia na úrovni, ktorú si určíš; zvláda slovenčinu aj angličtinu; pomôže zorientovať sa, kde ďalej hľadať."],
        ["Obmedzenia", ["Vie vytvárať presvedčivé, ale vymyslené tvrdenia a citácie. Walters a Wilder (2023): v 84 krátkych literárnych prehľadoch s 636 citáciami bolo vymyslených 55 % citácií pri ChatGPT-3.5 a 18 % pri GPT-4. Aj pri skutočných citáciách bolo 43 % (GPT-3.5), resp. 24 % (GPT-4) podstatne chybných.", "Funkcie (webové vyhľadávanie, hĺbková rešerš) a limity sa líšia podľa plánu a menia sa.", "Nepozná tvoj projekt ani to, čo si prečítal. Zodpovednosť za zdroje je na tebe."]],
        ["Ako s ním správne pracovať", ["Pýtaj sa na kľúčové slová a postup, **nie na hotové citácie**.", "Ak ti dá zdroje, over **každý** (Google Scholar, Crossref).", "Vlož skutočný text článku a pýtaj sa na neho. Žiadaj, aby odlišoval, čo píšu autori a čo je jeho výklad.", "Odpovede neprepisuj do práce."]],
        ["Registrácia a cena", "Podľa oficiálnej nápovedy OpenAI je ChatGPT zdarma a dá sa použiť aj pred vytvorením účtu; účet ponúka ďalšie funkcie a existujú aj platené plány. Presný rozsah a limity sa menia – pozri oficiálne stránky."],
        ["Vek", "Podľa podmienok OpenAI musíš mať aspoň 13 rokov (alebo minimálny vek v tvojej krajine) a **pod 18 rokov len so súhlasom rodiča alebo zákonného zástupcu**."],
        ["Ako overiť výstupy", "Každú publikáciu vyhľadaj podľa presného názvu a DOI (Google Scholar, Crossref). Porovnaj autorov, rok, časopis. Tvrdenia over v pôvodnom článku."],
      ],
      verified: "Overené 27. 11. 2026: oficiálna nápoveda OpenAI (použitie bez účtu) a podmienky používania (vek) – podľa vyhľadávania; štúdia Walters & Wilder (2023) v Crossrefe. Aktuálne limity a plány neoverené.",
    },
    {
      id: "claude", abbr: "Cl", name: "Claude (Anthropic)", url: "https://claude.ai/", host: "claude.ai",
      extra: [{ t: "Začíname s Claude (podpora Anthropic)", u: "https://support.claude.com/en/articles/8114491-get-started-with-claude" }],
      sub: "Univerzálny AI asistent",
      access: [a("mixed", "Bezplatný plán s limitom"), a("paid", "Platené plány"), a("inst", "Len 18+")],
      rows: [
        ["Na čo sa hodí", "Práca s dlhším vloženým textom, vysvetľovanie, kritická spätná väzba na tvoj text, návrh štruktúry a kľúčových slov."],
        ["V čom je výhoda", "Vie spracovať dlhší vložený text; podľa oznámenia Anthropic je webové vyhľadávanie dostupné vo všetkých plánoch (od mája 2025)."],
        ["Obmedzenia", ["Rovnako ako ostatné jazykové modely môže vytvárať nepravdivé tvrdenia a citácie. Preto platí rovnaký postup overovania.", "Bezplatný plán má podľa oficiálnej nápovedy limit využitia, ktorý sa obnovuje po piatich hodinách.", "Je dostupný len v podporovaných krajinách."]],
        ["Ako s ním správne pracovať", ["Vkladaj text článku a pýtaj sa na konkrétne časti.", "Žiadaj odlíšenie „čo píšu autori“ a „tvoj výklad“.", "Pri odkazoch na zdroje ich vždy otvor a over."]],
        ["Registrácia a cena", "Je potrebný účet (prihlásenie cez Google alebo e-mail – podľa oficiálnej nápovedy). Existuje bezplatný plán aj platené plány."],
        ["Vek", "Podľa oficiálnej nápovedy Claude **musíš mať aspoň 18 rokov** a byť v podporovanej krajine. Študenti mladší ako 18 rokov preto **nemajú vytvárať vlastný účet**."],
        ["Ako overiť výstupy", "Rovnako ako pri ChatGPT: názov a DOI vyhľadaj v Google Scholar alebo Crossrefe, otvor zdroj a porovnaj."],
      ],
      verified: "Overené 27. 11. 2026: oficiálne články podpory Anthropic (vek 18+, bezplatný plán, prihlásenie); web search podľa oznámenia Anthropic. claude.ai blokuje roboty (HTTP 403), v prehliadači funguje.",
    },
    {
      id: "perplexity", abbr: "Px", name: "Perplexity", url: "https://www.perplexity.ai/", host: "perplexity.ai",
      extra: [{ t: "Podmienky služby", u: "https://perplexity.ai/hub/legal/terms-of-service" }],
      sub: "Vyhľadávač s odpoveďami a odkazmi na zdroje",
      access: [a("mixed", "Základ zdarma, funkcie sa menia"), a("paid", "Platené plány"), a("inst", "13+ (do 18 s rodičom) – over")],
      rows: [
        ["Na čo sa hodí", "Rýchly prehľad témy s odkazmi na webové zdroje, ktoré si môžeš otvoriť a overiť; hľadanie aktuálnych informácií."],
        ["V čom je výhoda", "Pri tvrdeniach ukazuje odkazy, takže overovanie je rýchlejšie ako pri odpovediach bez zdrojov."],
        ["Obmedzenia", ["Odkazované zdroje môžu byť aj blogy, diskusie a nevedecké weby. **Odkaz neznamená odbornosť.**", "Odpoveď môže zdroj nesprávne zhrnúť. Otvor ho a prečítaj.", "Režimy zamerané na akademické zdroje (ak sú dostupné) nemusia obmedziť výsledky len na recenzované práce. Túto informáciu som z oficiálnych stránok nevedel potvrdiť."]],
        ["Ako s ním správne pracovať", ["Použi ho na orientáciu a nájdenie odkazov, nie ako zdroj.", "Zo zoznamu odkazov vyber odborné zdroje a otvor ich.", "Dôležité tvrdenia hľadaj vždy aspoň v jednom ďalšom nezávislom zdroji."]],
        ["Registrácia a cena", "Podľa viacerých zdrojov funguje základné vyhľadávanie aj bez účtu, obmedzene. **Presné limity a funkcie som z oficiálnej nápovedy nepotvrdil a menia sa.** Existujú aj platené plány."],
        ["Vek", "Podľa sekundárnych zdrojov, ktoré citujú podmienky služby: minimálne 13 rokov a do 18 rokov so súhlasom rodiča alebo zákonného zástupcu. **Over v oficiálnom znení podmienok.**"],
        ["Ako overiť výstupy", "Otvor každý odkaz, over autora a typ zdroja (modul 5) a porovnaj tvrdenie s pôvodným textom."],
      ],
      verified: "Čiastočne overené 27. 11. 2026: dostupnosť stránky (HTTP 200). Limity bez účtu a veková hranica podľa sekundárnych zdrojov, **neoverené z oficiálnych podmienok** – skontroluj sám.",
    },
    {
      id: "undermind", abbr: "UM", name: "Undermind", url: "https://www.undermind.ai/", host: "undermind.ai",
      extra: [{ t: "Podmienky používania", u: "https://undermind.ai/terms" }],
      sub: "AI nástroj na hĺbkové vyhľadávanie vedeckej literatúry",
      access: [a("mixed", "Bezplatný plán s limitmi"), a("paid", "Platený plán Pro"), a("inst", "Vyžaduje účet, len 18+")],
      rows: [
        ["Na čo sa hodí", "Hĺbkové vyhľadávanie odbornej literatúry k jasne formulovanému výskumnému cieľu. Nástroj niekoľko minút opakovane hľadá, hodnotí zhodu s tvojím zadaním a vráti zoradený zoznam prác s odkazmi na PDF, ak sú voľne dostupné."],
        ["V čom je výhoda", "Pracuje nad databázou vedeckých prác, nie nad všeobecným webom. V zozname je vidieť zhodu so zadaním (Match), rok, počet citácií za rok a dostupnosť PDF – vieš posúdiť, **prečo** je práca navrhnutá. Podľa oficiálnej stránky vie čítať voľne dostupné plné texty a odpovedať na otázky k nim."],
        ["Obmedzenia", ["Je zameraný na vedeckú literatúru. Slovenské a regionálne zdroje, firemné správy a štatistiky (Eurostat, ŠÚ SR) v ňom nehľadaj.", "Výrobca uvádza vlastné porovnanie s všeobecnými AI nástrojmi. Ide o tvrdenia výrobcu, **nie nezávislé hodnotenie**.", "Hĺbkové vyhľadávanie trvá niekoľko minút a spotrebúva limity bezplatného plánu.", "Aj tu sú možné chyby. Tvoje overenie DOI a prečítanie zdroja je povinné."]],
        ["Ako s ním správne pracovať", ["Formuluj cieľ ako 1 – 3 samostatné vety: téma, kontext, čo presne chceš zistiť (nie jedno slovo).", "Použi anglické odborné pojmy z modulu 3.", "Po dokončení si prejdi zoznam od najvyššej zhody a **otvor DOI každého zdroja**, ktorý chceš použiť.", "Ak výsledky nesedia, spresni cieľ (iný kontext, obdobie, populácia) a spusti nové hľadanie.", "Do pracovnej plochy (modul 9) ulož zdroj až po overení."]],
        ["Registrácia a cena", "Je potrebný účet („Sign up free“). Podľa oficiálnej stránky existuje bezplatný plán so štandardnými limitmi a platený plán Pro. Ceny a limity sa menia – pozri oficiálny cenník."],
        ["Vek", "Podľa Podmienok používania (verzia 1.3, 31. 7. 2026) je používanie **dovolené len osobám od 18 rokov**. Mladší študenti nemajú vytvárať účet. Postup s databázami z modulu 2 zvládneš aj bez neho. Prípadnú ukážku nástroja môže viesť dospelý (učiteľ, konzultant) v súlade s podmienkami."],
        ["Ako overiť výstupy", "Pri každej práci: DOI → Crossref alebo doi.org; skontroluj časopis a autorov; prečítaj abstrakt a metodiku (modul 6). Nespoliehaj sa na tvrdenie „každá citácia je overená“, ktoré uvádza web výrobcu."],
      ],
      verified: "Overené 27. 11. 2026: oficiálna domovská stránka undermind.ai (funkcie, bezplatný a platený plán) a Podmienky používania v1.3 (vek 18+) – podľa vyhľadávania. Ceny nezapisujem, často sa menia.",
    },
    {
      id: "others", abbr: "…", name: "Ďalšie AI nástroje na rešerš", url: "https://www.semanticscholar.org/about", host: "semanticscholar.org",
      sub: "Nástroje, ktoré som nevedel dostatočne overiť",
      access: [a("mixed", "Dostupnosť a podmienky overuj sám")],
      rows: [
        ["Čo existuje", "Okrem nástrojov v tomto module existujú ďalšie (napríklad Elicit, Consensus, ResearchRabbit či NotebookLM). Ich funkcie, ceny a podmienky som z oficiálnych zdrojov neoveril, preto ich v manuáli nehodnotím a neodporúčam."],
        ["Ako ich posúdiť", ["Prečítaj si oficiálne podmienky (vek, ceny, ochrana údajov).", "Otestuj ich na téme, ktorú poznáš, a skontroluj každý výsledok cez Crossref.", "Prejdi 10 kritérií z modulu 5: kto nástroj vyrába, odkiaľ berie zdroje, čo uvádza o obmedzeniach."]],
        ["Overený príklad s AI funkciou", "Semantic Scholar (modul 2) – AI zhrnutia (TLDR) pri vedeckých prácach; oficiálne bezplatný."],
      ],
      verified: "Zámerne neoverené nástroje sú označené ako také. Dôvod: zadanie vyžaduje uvádzať len informácie, ktoré sa dajú overiť.",
    },
  ];

  MZ.tool = function (id) {
    return MZ.tools.filter(function (t) { return t.id === id; })[0];
  };
})();
