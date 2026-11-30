/* Prompty pre modul 4. Prvé tri sú podľa zadania projektu. Ostatné sú metodické návrhy (nie sú overené "recepty",
   ale postupy s kontrolou). Zátvorky [DOPLŇ …] študent nahradí vlastným obsahom. */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  MZ.prompts = [
    {
      id: "p-najdi", title: "Vyhľadanie odborných zdrojov",
      when: "Na prvé zmapovanie témy, keď chceš dostať nápady, **čo** hľadať. Výsledok vždy len overuješ, nikdy ho nepoužiješ priamo.",
      fill: "[DOPLŇ TÉMU] – ideálne formuluj konkrétne (napr. „využitie generatívnej AI pri vzdelávaní zamestnancov vo firmách“), nie jedným slovom.",
      evaluate: "Každý zdroj vyhľadaj podľa presného názvu v Google Scholar a DOI v Crossrefe. Zhodujú sa autori, rok a časopis? Ak nie, zdroj vyraď. Údaje, ktoré AI označila ako neoverené, overuj osobitne.",
      text: "Správaj sa ako akademický rešeršér. Hľadám odborné a vedecké publikácie na tému [DOPLŇ TÉMU]. Vyhľadaj relevantné publikácie, ktoré sa tejto téme venujú. Pri každom zdroji uveď názov, autorov, rok vydania, časopis alebo vydavateľa, DOI alebo stabilný odkaz a stručné vysvetlenie jeho relevantnosti. Neuvádzaj vymyslené publikácie ani neoverené bibliografické údaje. Ak nevieš niektorý údaj overiť, výslovne to označ.",
    },
    {
      id: "p-vysvetli", title: "Vysvetlenie vedeckého článku",
      when: "Keď si zdroj už našiel a overil, že existuje, a potrebuješ mu porozumieť. Vlož do chatu skutočný text článku alebo abstrakt.",
      fill: "Pod prompt vlož text článku (alebo jeho časť). Nedávaj mu iba názov.",
      evaluate: "Porovnaj odpoveď s článkom. Nájdi v texte aspoň dve tvrdenia z odpovede (cieľ, vzorka, výsledky). Ak sa nedajú nájsť, AI si ich domyslela. Skontroluj, či je oddelené „autori uvádzajú“ a „interpretácia AI“.",
      text: "Analyzuj tento odborný článok. Vysvetli mi jeho cieľ, výskumnú otázku, metodiku, vzorku, hlavné zistenia, obmedzenia a význam pre moju tému. Používaj zrozumiteľný jazyk vhodný pre stredoškoláka. Rozlišuj medzi tým, čo autori skutočne uvádzajú, a tvojou interpretáciou.",
    },
    {
      id: "p-doveryhodnost", title: "Kontrola dôveryhodnosti zdroja",
      when: "Keď máš zdroj, o ktorom si nie si istý (neznámy časopis, podozrivý web, citácia z AI). Je to **pomoc pri checkliste z modulu 5**, nie jeho náhrada.",
      fill: "[ODKAZ ALEBO BIBLIOGRAFICKÝ ZÁZNAM] – skopíruj odkaz alebo celú citáciu.",
      evaluate: "Overené údaje si vždy potvrď sám (Crossref, web časopisu). Ak AI napíše „nemám prístup na internet“ alebo „nemôžem overiť“, je to poctivá odpoveď. Podozrivé sú plynulé odpovede s presnými údajmi bez zdroja.",
      text: "Pomôž mi overiť dôveryhodnosť nasledujúceho zdroja: [ODKAZ ALEBO BIBLIOGRAFICKÝ ZÁZNAM]. Skontroluj identitu autorov, vydavateľa, časopis, rok vydania, DOI, existenciu publikácie a dostupné informácie o jej metodike. Nevyvodzuj závery na základe samotného názvu alebo abstraktu. Rozdeľ overené údaje, neoverené údaje a potenciálne riziká.",
    },
    {
      id: "p-undermind", title: "Výskumný cieľ pre hĺbkové vyhľadávanie (Undermind, po anglicky)",
      when: "Pred hĺbkovým vyhľadávaním vedeckej literatúry v nástroji Undermind (používanie je dovolené od 18 rokov). Cieľ má byť samostatný text v angličtine: téma, kontext, čo chceš zistiť a čo nie.",
      fill: "[TOPIC IN ENGLISH] (téma anglicky, použi odborné pojmy z modulu 3), [CONTEXT IN ENGLISH] (kontext: kto, kde, v akej situácii), [WHAT TO EXCLUDE] (čo vylúčiť).",
      evaluate: "Pozri zoznam od najvyššej zhody, ale **každý DOI otvor a over** (Crossref). Ak sú výsledky mimo, spresni kontext a hľadaj znova.",
      text: "I am looking for peer-reviewed studies on [TOPIC IN ENGLISH]. Context: [CONTEXT IN ENGLISH]. I am interested in reported benefits, risks, and how the effects were evaluated. Please exclude [WHAT TO EXCLUDE].",
    },
    {
      id: "p-klucove", title: "Kľúčové slová, synonymá a odborné výrazy (SK → EN)",
      when: "Na začiatku rešerše, keď poznáš tému len slovensky alebo bežnými slovami.",
      fill: "[TÉMA SLOVENSKY] a stručne kontext (napr. „vzdelávanie zamestnancov vo firmách“).",
      evaluate: "Vyber len pojmy, ktorým rozumieš. Over ich vo výsledkoch Google Scholar: ak pojem nevracia relevantné články, vyraď ho. Pozor na „falošných priateľov“ (slová, ktoré v odbore znamenajú niečo iné).",
      text: "Pomôž mi s vyhľadávaním odborných publikácií. Moja téma je: [TÉMA SLOVENSKY]. Navrhni (1) 3 až 5 hlavných pojmov, (2) ku každému pojmu synonymá a príbuzné odborné výrazy v angličtine, (3) pojmy, ktoré by mohli viesť na nerelevantné výsledky. Pri každom anglickom výraze stručne uveď, či ide o bežný odborný výraz alebo skôr o preklad slovo za slovom. Neuvádzaj žiadne publikácie.",
    },
    {
      id: "p-retazec", title: "Zostavenie vyhľadávacieho reťazca pre databázu",
      when: "Keď máš zoznam pojmov a potrebuješ zapísať dotaz so správnou syntaxou pre konkrétnu databázu.",
      fill: "[NÁZOV DATABÁZY] (napr. Scopus, Google Scholar, OpenAlex) a skupiny pojmov (modul 3).",
      evaluate: "Skopíruj reťazec do databázy a pozri, či nedáva chybu. Počet výsledkov má byť v desiatkach až tisíckach, nie nula a nie milióny. Syntax overuj v nápovede databázy, AI sa v nej často mýli.",
      text: "Mám tieto skupiny pojmov (v rámci skupiny platí OR, medzi skupinami AND): Skupina 1: [POJMY]. Skupina 2: [POJMY]. Zostav vyhľadávací reťazec pre databázu [NÁZOV DATABÁZY]. Použi presnú syntaxu tejto databázy a stručne vysvetli každú jej súčasť. Ak si nie si istý, ktoré operátory databáza podporuje, napíš to výslovne a nevymýšľaj.",
    },
    {
      id: "p-otazka", title: "Spresnenie výskumnej otázky (AI ako tréner)",
      when: "Keď je tvoja téma príliš široká („umelá inteligencia“) alebo príliš vágna. AI ti **nedáva odpoveď**, len kladie otázky.",
      fill: "[TÉMA A PRVÝ NÁVRH OTÁZKY].",
      evaluate: "Po rozhovore napíš otázku vlastnými slovami. Skontroluj: je konkrétna, odpovedateľná a týka sa jedného kontextu (kto, v čom, ako)?",
      text: "Chcem spracovať odborný projekt na tému [TÉMA]. Môj prvý návrh výskumnej otázky je: [NÁVRH]. Správaj sa ako tréner výskumných zručností. Nezačínaj písať odpoveď ani zoznam zdrojov. Kladie mi po jednej otázke, ktoré mi pomôžu otázku spresniť (kontext, cieľová skupina, obdobie, čo konkrétne chcem zistiť). Po piatich otázkach mi navrhni dve konkrétnejšie formulácie a vysvetli, v čom sú lepšie.",
    },
    {
      id: "p-zaznam", title: "Záznam o článku podľa šablóny (len z vloženého textu)",
      when: "Keď si prečítal článok a chceš si skontrolovať vlastné poznámky, alebo si ho rýchlo zorganizovať. Najprv vypracuj záznam sám, potom porovnaj s AI.",
      fill: "Pod prompt vlož text článku (abstrakt a časti Methodology, Results, Discussion).",
      evaluate: "Každé zistenie z odpovede nájdi v texte. Údaje, ktoré sú v odpovedi, ale nie v článku, sú vymyslené. Prázdne polia „nie je uvedené“ sú dobré, znamenajú, že AI nehalucinuje.",
      text: "Z VLOŽENÉHO textu vytvor záznam podľa polí: cieľ štúdie, výskumná otázka, metodika, vzorka, hlavné zistenia, obmedzenia podľa autorov, význam pre moju tému: [TÉMA]. Používaj iba informácie z vloženého textu. Ak nejaká informácia v texte nie je, napíš „nie je uvedené“. Nič nedopĺňaj z vlastných znalostí. Ku každému zisteniu pridaj krátky citát z textu.",
    },
    {
      id: "p-parafraza", title: "Kontrola mojej parafrázy",
      when: "Keď si napísal vlastnú parafrázu a chceš skontrolovať, či je dosť odlišná a vecne správna. AI parafrázu **nepíše za teba**.",
      fill: "[PÔVODNÝ TEXT] a [MOJA PARAFRÁZA].",
      evaluate: "Porovnaj s nástrojom „Test parafrázy“ v module 7. Over, či sa nezmenil význam (čísla, rozsah tvrdenia). Zdroj musí byť vždy uvedený.",
      text: "Porovnaj PÔVODNÝ TEXT a MOJU PARAFRÁZU. Neprepisuj ju a nenavrhuj hotovú verziu. Odpovedz: (1) ktoré časti sú príliš blízke pôvodnému textu, (2) či sa zmenil význam alebo rozsah tvrdenia (čísla, zovšeobecnenie), (3) čo chýba. Pôvodný text: [PÔVODNÝ TEXT] Moja parafráza: [MOJA PARAFRÁZA]",
    },
    {
      id: "p-literatura", title: "Kontrola formy zoznamu literatúry",
      when: "Keď máš hotový zoznam literatúry a chceš skontrolovať formu zápisu podľa APA 7. **Existenciu zdrojov AI neoverí.**",
      fill: "[ZOZNAM LITERATÚRY] – vlož celý zoznam.",
      evaluate: "Vyber 2 – 3 záznamy a skontroluj formu s pravidlami APA 7 (modul 7) a údaje s Crossrefom. AI môže „opraviť“ aj správne údaje na nesprávne.",
      text: "Skontroluj iba formálnu stránku nasledujúceho zoznamu literatúry podľa APA 7 (poradie autorov, interpunkcia, kurzíva, formát DOI ako https://doi.org/…). Nemeň údaje o autoroch, roku, názve ani DOI. Ak niečo vyzerá nepravdepodobne alebo si nie si istý, označ to ako „treba overiť v Crossrefe“. Nehovor, že publikácia existuje, ak to nevieš overiť. Zoznam: [ZOZNAM LITERATÚRY]",
    },
    {
      id: "p-limity", title: "Obmedzenia a kritika štúdie",
      when: "Keď chceš pochopiť, kde štúdia môže byť slabá, aby si s ňou zaobchádzal kriticky.",
      fill: "Vlož abstrakt alebo metodiku a závery štúdie.",
      evaluate: "Porovnaj s tým, čo uvádzajú autori v diskusii o limitoch. Dôležité: AI môže vymýslieť výhrady, ktoré sa štúdie netýkajú. Použi len tie, ktoré dokážeš ukázať v texte.",
      text: "Z VLOŽENÉHO textu štúdie vypíš: (1) obmedzenia, ktoré autori sami uvádzajú, (2) ďalšie možné obmedzenia vyplývajúce z metodiky (veľkosť a typ vzorky, spôsob merania, kontext), každé s odôvodnením odkazujúcim na text, (3) na čo sa z tejto štúdie nedá zovšeobecniť. Rozlišuj, čo je v texte a čo je tvoj úsudok. Text: [TEXT ŠTÚDIE]",
    },
    {
      id: "p-statistika", title: "Vysvetlenie štatistického údaja",
      when: "Keď si našiel tabuľku alebo graf (napr. v Eurostate) a nerozumieš pojmom.",
      fill: "[NÁZOV UKAZOVATEĽA, DEFINÍCIA Z METADÁT, ČÍSLA ALEBO TABUĽKA].",
      evaluate: "AI často mýli podiel a počet, percentá a percentuálne body, či obdobie. Skontroluj to v metadátach datasetu. Čísla si prepočítaj sám.",
      text: "Vysvetli mi, čo hovorí tento štatistický údaj a čo NEhovorí. Nepridávaj žiadne čísla, ktoré nie sú v texte. Ukazovateľ: [NÁZOV]. Definícia z metadát: [DEFINÍCIA]. Údaje: [ČÍSLA]. Odpovedz: (1) čo ukazovateľ meria, (2) aké obdobie a populáciu pokrýva, (3) čo z neho nemožno vyvodiť, (4) na čo si dať pozor pri porovnaní krajín.",
    },
    {
      id: "p-odsek", title: "Spätná väzba na môj odsek",
      when: "Keď máš napísaný odsek s citáciami a chceš poradiť s logikou a zrozumiteľnosťou. Autorom zostávaš ty.",
      fill: "[MÔJ ODSEK] a (voliteľne) text zdrojov, ktoré v ňom používaš.",
      evaluate: "Prijmi len rady, ktorým rozumieš. Skontroluj, aby AI nepridala nové tvrdenia ani zdroje. Odsek následne prepíš vlastnými slovami.",
      text: "Dostaneš môj odsek odborného textu. Neprepisuj ho. Napíš (1) čo je v ňom nejasné alebo nelogické, (2) ktoré tvrdenia nie sú podložené žiadnym zdrojom, (3) kde sa nedá rozlíšiť názor autorov od môjho vlastného záveru. Nepridávaj nové zdroje ani tvrdenia. Odsek: [MÔJ ODSEK]",
    },
  ];
})();
