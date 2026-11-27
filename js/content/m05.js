/* MODUL 5 – Ako overiť dôveryhodnosť zdroja? */
(function () {
  var MZ = (window.MZ = window.MZ || {});

  /* 10 kritérií: používa ich tabuľka v module, interaktívny nástroj aj pracovná plocha (modul 9) */
  MZ.criteria = [
    { id: "autor", n: 1, name: "Autor", q: "Kto publikáciu napísal a akú má odbornú kvalifikáciu?", where: "meno autora v databáze, stránka pracoviska (univerzita, ústav), ORCID, ďalšie publikácie autora", red: "autor nie je uvedený alebo sa o ňom nedá nič dohľadať", green: "dohľadáš pracovisko a ďalšie odborné publikácie; inštitúcia ako autor je v poriadku (napr. OECD)" },
    { id: "vydavatel", n: 2, name: "Vydavateľ", q: "Kto obsah publikoval?", where: "web vydavateľa („About“, kontakt, redakčná politika), údaj v Crossrefe", red: "neznámy vydavateľ bez adresy a kontaktov", green: "univerzita, odborná spoločnosť alebo etablovaný vydavateľ s verejnou politikou" },
    { id: "casopis", n: 3, name: "Časopis", q: "Ide o skutočný odborný alebo vedecký časopis?", where: "web časopisu (redakčná rada, opis recenzie, ISSN), DOAJ, Scopus Sources alebo Web of Science Master Journal List (ak máš prístup)", red: "široký nesúvisiaci záber, sľub rýchleho prijatia, neprehľadná redakčná rada, agresívne e-maily", green: "jasná redakčná rada a opis peer review, ISSN, uvedený v dôveryhodných zoznamoch" },
    { id: "rok", n: 4, name: "Rok vydania", q: "Je zdroj dostatočne aktuálny?", where: "záznam v Crossrefe, tituly stránky; pri dátach dátum aktualizácie", red: "v rýchlo meniacej téme je starší ako ~5 rokov bez zdôvodnenia; chýba dátum", green: "aktuálny pre tému alebo ide o zámerne klasický zdroj" },
    { id: "doi", n: 5, name: "DOI", q: "Existuje DOI a vedie na správnu publikáciu?", where: "`https://doi.org/<DOI>` alebo Crossref: porovnaj názov, autorov a rok", red: "DOI neexistuje alebo vedie na iný článok", green: "DOI vedie na presne tú publikáciu; **pozor, to ešte nie je záruka kvality**" },
    { id: "metodika", n: 6, name: "Metodika", q: "Ako autori získali svoje výsledky?", where: "časť Methodology / Methods; opis vzorky, nástrojov, analýzy", red: "metodika chýba, vzorka a postup nie sú opísané", green: "jasne opísaná vzorka, postup a analýza, ktoré by sa dali zopakovať" },
    { id: "citacie", n: 7, name: "Citácie", q: "Odkazuje publikácia na ďalšie relevantné zdroje?", where: "zoznam literatúry na konci článku, odkazy pri tvrdeniach v texte", red: "žiadne zdroje alebo len vlastné, tvrdenia bez odkazu", green: "odkazy na rôzne nezávislé, odborné zdroje" },
    { id: "objektivita", n: 8, name: "Objektivita", q: "Neobsahuje zdroj zavádzajúce alebo jednostranné tvrdenia?", where: "jazyk textu, zovšeobecnenia, uvedenie obmedzení, konflikt záujmov", red: "absolútne tvrdenia („100 %“), emocionálny jazyk, predaj produktu, žiadne limity", green: "vyvážený jazyk, uvedené obmedzenia, vysvetlená neistota" },
    { id: "relevantnost", n: 9, name: "Relevantnosť", q: "Odpovedá zdroj na otázku, ktorú skúmame?", where: "abstrakt, ciele, kontext (krajina, vek, odvetvie)", red: "zhoduje sa len slovami, ale kontext je iný", green: "rieši tvoju otázku alebo jej významnú časť v správnom kontexte" },
    { id: "transparentnost", n: 10, name: "Transparentnosť", q: "Sú dostupné informácie o dátach, postupe a financovaní výskumu?", where: "sekcie Funding, Data availability, Conflict of interest, Acknowledgements", red: "žiadne informácie o financovaní, dátach a záujmoch", green: "uvedené financovanie, prípadné konflikty záujmov a dostupnosť dát" },
  ];

  MZ.modules.push({
    id: 5, short: "Dôveryhodnosť zdroja", icon: "shield", min: 50,
    title: "Ako overiť dôveryhodnosť zdroja?",
    lead: "Zdroj, ktorý vyzerá odborne, nemusí byť kvalitný. Dostaneš systém 10 kontrol a naučíš sa rozpoznať varovné signály bez toho, aby si hneď zavrhol každý netypický zdroj.",
    learn: [
      "overíš, či publikácia **skutočne existuje** (DOI, Crossref),",
      "použiješ **10 kritérií**: autor, vydavateľ, časopis, rok, DOI, metodika, citácie, objektivita, relevantnosť, transparentnosť,",
      "vysvetlíš, čo je **peer review**, **DOI** a **predátorský časopis**,",
      "pochopíš, prečo **DOI ani počet citácií** nie sú dôkazom pravdivosti,",
      "vyhodnotíš zdroj pomocou **interaktívneho kontrolného zoznamu**.",
    ],
    explain: [
      { t: "p", x: "Kontrola zdroja má dve fázy. **Najprv overíš existenciu** (je to skutočná publikácia?). Až potom zhodnotíš **kvalitu** (stojí na dobrej metodike a poctivom procese?). Ak neprejde prvá fáza, druhá nemá zmysel." },
      { t: "h3", x: "Fáza 1: overenie existencie" },
      { t: "fig", name: "verify", cap: "Ak citáciu nevieš nájsť vlastným vyhľadávaním, zdroj nepoužívaj, nech znie akokoľvek vierohodne." },
      { t: "h3", x: "Fáza 2: 10 kritérií" },
      {
        t: "html", x: (function () {
          var rows = MZ.criteria.map(function (c) {
            var U = MZ.util;
            return "<tr><th scope='row'>" + c.n + ". " + U.esc(c.name) + "</th><td>" + U.inl(c.q) + "</td><td>" + U.inl(c.where) + "</td><td>" + U.inl(c.red) + "</td><td>" + U.inl(c.green) + "</td></tr>";
          }).join("");
          return '<div class="tbl-wrap"><table><caption class="sr">Desať kritérií dôveryhodnosti zdroja</caption><thead><tr><th scope="col">Kritérium</th><th scope="col">Otázka</th><th scope="col">Kde to zistíš</th><th scope="col">Varovný signál</th><th scope="col">Dobrý signál</th></tr></thead><tbody>' + rows + "</tbody></table></div>";
        })(),
      },
      { t: "p", x: "Pri väčšine zdrojov **nezistíš všetko naraz**. Keď sa ti niečo nepodarí overiť, zapíš „neviem“ a skús to ďalším krokom. Dôležité je poctivo rozlíšiť **overené**, **neoverené** a **rizikové**.", tag: "metodika" },

      { t: "h3", x: "Dôležité pojmy" },
      {
        t: "details", title: "Čo je peer review (recenzné konanie)?", blocks: [
          { t: "p", x: "Nezávislí odborníci posúdia rukopis predtým, než ho časopis uverejní. Cieľom je odhaliť chyby a posúdiť kvalitu a význam práce." },
          { t: "p", x: "Peer review je užitočný filter, **nie dôkaz pravdivosti**. Tennant a Ross-Hellauer (2020) píšu, že sa chápe ako spôsob zabezpečenia kvality, a pritom v mnohých ohľadoch zostáva málo pochopený. Postupy sa líšia medzi časopismi, a hodnotitelia môžu robiť chyby alebo mať predsudky. ([DOI](https://doi.org/10.1186/s41073-020-00092-1), otvorený prístup)", tag: "fakt" },
          { t: "p", x: "Tip: na webe časopisu hľadaj stránku o postupe recenzie (kto hodnotí, koľko hodnotiteľov, ako dlho)." },
        ],
      },
      {
        t: "details", title: "Čo je DOI a čo nehovorí?", blocks: [
          { t: "p", x: "**DOI** (Digital Object Identifier) je trvalý identifikátor publikácie, napr. `10.1038/s41598-023-41032-5`. Pri správnom zápise sa píše ako odkaz `https://doi.org/10.1038/s41598-023-41032-5`; pri jeho otvorení sa presmeruješ na publikáciu." },
          { t: "p", x: "**Existencia DOI nie je záruka kvality.** DOI dostane aj zlý či neskôr stiahnutý článok. Neslúži ako pečať, ale ako „adresa“: pomáha overiť, že publikácia existuje a jej údaje zodpovedajú citácii. Mnohé zdroje (knihy, webové správy) DOI vôbec nemajú a to nie je samo osebe problém." },
        ],
      },
      {
        t: "details", title: "Čo je predátorský časopis?", blocks: [
          { t: "p", x: "Takto ho vymedzila medzinárodná skupina expertov v konsenzuálnej definícii (Grudniewicz et al., 2019):" },
          { t: "html", x: '<blockquote style="border-left:6px solid var(--navy);padding:10px 16px;background:var(--paper);margin-top:12px">“Predatory journals and publishers are entities that prioritize self-interest at the expense of scholarship and are characterized by false or misleading information, deviation from best editorial and publication practices, a lack of transparency, and/or the use of aggressive and indiscriminate solicitation practices.”<div class="small mute" style="margin-top:6px">Grudniewicz et al. (2019). <a href="https://doi.org/10.1038/d41586-019-03759-y" target="_blank" rel="noopener noreferrer">doi.org/10.1038/d41586-019-03759-y</a></div></blockquote>' },
          { t: "p", x: "Jednoducho: ide o „časopisy“, ktorým ide hlavne o poplatky, nie o kvalitu vedy. Dávajú zavádzajúce informácie, nedodržiavajú redakčné štandardy, nie sú transparentné a agresívne oslovujú autorov.", tag: "vysvetlenie" },
          { t: "p", x: "Hranica medzi poctivým a predátorským časopisom nie je vždy ostrá. Preto sa nespoliehaj na jediný znak a kombinuj kritériá: redakčná rada, opis recenzie, ISSN, zaradenie do dôveryhodných zoznamov (DOAJ, Scopus, Web of Science), prehľadnosť poplatkov a spôsob, akým ťa časopis oslovil.", tag: "metodika" },
        ],
      },
      {
        t: "details", title: "Prečo vysoký počet citácií automaticky neznamená pravdivosť?", blocks: [
          { t: "p", x: "Citácie ukazujú, že sa o práci hovorí. Citovať ju však môžu aj autori, ktorí ju **kritizujú** alebo opravujú. Tiež sa môže stať, že práca bola neskôr **stiahnutá (retracted)**." },
          { t: "p", x: "Príklad: článok z časopisu The Lancet z roku 1998 ([DOI](https://doi.org/10.1016/S0140-6736(97)11096-0)) je v Crossrefe označený ako *RETRACTED* a časopis ho oficiálne stiahol ([oznámenie o stiahnutí z roku 2010](https://doi.org/10.1016/S0140-6736(10)60175-4)). Podľa Crossrefu ho (k 27. 11. 2026) cituje viac než 2 000 prác. Vysoký počet citácií teda nehovorí nič o jeho správnosti.", tag: "fakt" },
          { t: "p", x: "Stiahnuté články si skontroluj v Crossrefe a v databáze Retraction Watch, ktorú Crossref od roku 2023 prevádzkuje ([dokumentácia Crossrefu](https://www.crossref.org/documentation/retrieve-metadata/retraction-watch/))." },
        ],
      },
      {
        t: "details", title: "Prečo nestačí dôverovať zdroju len preto, že ho odporučila AI?", blocks: [
          { t: "ul", items: [
            "AI **negarantuje, že zdroj existuje** (Walters & Wilder, 2023: vymyslených bolo 55 % citácií pri ChatGPT-3.5 a 18 % pri GPT-4).",
            "AI nevie, **ako zdroj vznikol** (recenzia, metodika, financovanie), ak jej to nevložíš a ak sa nepýtaš na konkrétne časti.",
            "Odporúčanie je **štatistický odhad slov**, nie odborné posúdenie. Môže ti odporučiť aj slabý alebo zastaraný zdroj.",
            "**Rozhodnutie o dôveryhodnosti urobíš ty**, na základe 10 kritérií vyššie.",
          ] },
        ],
      },

      { t: "h3", x: "Varovné signály a ich výklad" },
      { t: "callout", kind: "warn", title: "Jeden varovný signál ešte neznamená nedôveryhodný zdroj", x: "Nový časopis nemusí byť predátorský. Text s preklepmi môže napísať autor v cudzom jazyku. Webová správa môže byť bez DOI a pritom kvalitná. Zhodnoť **viac signálov spolu**, ak sa ti niečo nepáči, zisti viac." },
      {
        t: "table", rowHead: true, head: ["Varovný signál", "Prečo varuje", "Prečo ešte nemusí ísť o problém"], cap: "Varovné signály",
        rows: [
          ["Autor nie je uvedený", "nemáš koho overiť", "inštitúcia môže byť autorom (OECD, Eurostat)"],
          ["Časopis, ktorý nepoznáš", "môže ísť o nekvalitný alebo predátorský časopis", "nový, regionálny alebo špecializovaný časopis môže byť poctivý. Skontroluj redakčnú radu a ISSN"],
          ["Chýba DOI", "ťažšie sa overuje existencia", "knihy, správy a webové dokumenty ho často nemajú"],
          ["Veľa gramatických chýb", "môže signalizovať slabé redakčné spracovanie", "autori nepíšu vždy vo svojom rodnom jazyku"],
          ["„Prijatie do 3 dní“", "recenzia nemusí byť dôkladná", "niektoré časopisy majú rýchle procesy"],
          ["Prehnané tvrdenia („100 % účinné“)", "výskum má vždy neistotu", "reklamný text sa niekedy cituje aj v poctivom zdroji, treba ísť k pôvodnému"],
          ["Žiadne zdroje v texte", "tvrdenia sa nedajú overiť", "krátky komentár nemusí mať zoznam literatúry"],
        ],
      },
    ],
    example: [
      {
        t: "example", title: "Praktický príklad: posúdenie skutočného článku podľa 10 kritérií", blocks: [
          { t: "p", x: "Posúdime **Callari & Puppione (2025)**, *Journal of Workplace Learning*, 37(3), 266–283, DOI `10.1108/JWL-11-2024-0258`. Údaje vychádzajú z Crossrefu a abstraktu. Čo som z nich **nevedel zistiť**, je poctivo označené ako „neviem“." },
          {
            t: "table", rowHead: true, head: ["Kritérium", "Zistenie", "Hodnotenie"], cap: "Ukážkové hodnotenie 10 kritérií",
            rows: [
              ["1. Autor", "Tiziana C. Callari a Lucia Puppione (Crossref). Pracovisko a ich ďalšie publikácie som neoveril", "**neviem** (dohľadaj)"],
              ["2. Vydavateľ", "Emerald (podľa Crossrefu)", "áno"],
              ["3. Časopis", "Journal of Workplace Learning existuje v Crossrefe. Zaradenie v databázach som neoveril", "čiastočne"],
              ["4. Rok", "2025, aktuálne pre tému generatívnej AI", "áno"],
              ["5. DOI", "overené v Crossrefe: sedí názov, autori, ročník 37, číslo 3, strany 266–283", "**áno**"],
              ["6. Metodika", "Podľa abstraktu: prieskum s 357 účastníkmi, analyzované otvorené odpovede reflexívnou tematickou analýzou", "áno (z abstraktu)"],
              ["7. Citácie", "Zoznam literatúry som nečítal", "**neviem**"],
              ["8. Objektivita", "Skúma **vnímanie** zamestnancov jednej firmy a jedného nástroja, nezovšeobecňuj na všetky firmy a nástroje", "čiastočne"],
              ["9. Relevantnosť", "Priamo súvisí s témou AI a učením na pracovisku", "áno"],
              ["10. Transparentnosť", "Financovanie a dostupnosť dát som neoveril", "**neviem**"],
            ],
          },
          { t: "callout", kind: "tip", title: "Záver hodnotenia", x: "Existenciu a základnú kvalitu sa podarilo overiť (DOI, metodika), ale **tri kritériá zostali otvorené**. Správny postup: **otvor plný text** a doplň autorov, zoznam literatúry a financovanie. Až potom zdroj bezpečne použiješ ako kľúčový." },
          { t: "h4", x: "Ilustračný príklad varovného signálu (e-mail od „vydavateľa“)" },
          { t: "html", x: '<blockquote style="border-left:6px solid #D99A00;padding:10px 16px;background:var(--warn-bg);margin-top:8px;font-size:.95rem">Dear Esteemed Professor, we invite you to submit your manuscript to our International Journal of Everything Science. <strong>Guaranteed acceptance within 72 hours!</strong> Publication fee only $99. Our impact factor is 9.8 (calculated by us).<div class="small mute" style="margin-top:6px">Vymyslená ukážka pre výučbu, nepochádza z reálneho e-mailu ani časopisu.</div></blockquote>' },
          { t: "p", x: "Signály: zaručené prijatie, ultrarýchla recenzia, vlastná „vypočítaná“ metrika, extrémne široký záber časopisu a oslovenie bez konkrétnej témy. Samostatne by nemuseli stačiť, spolu však silne varujú." },
        ],
      },
    ],
    watch: [
      { t: "callout", kind: "bad", title: "Existencia nie je kvalita", x: "Nájsť článok v Crossrefe alebo Google Scholar neznamená, že je dobrý. Najprv overíš existenciu a **potom** posudzuješ kvalitu." },
      { t: "callout", kind: "warn", title: "Nenechaj sa oklamať „vedeckým vzhľadom“", x: "PDF s abstraktom, grafmi a zoznamom literatúry môže vytvoriť ktokoľvek. Rozhodujú proces (recenzia), transparentnosť a metodika." },
      { t: "callout", kind: "warn", title: "Skontroluj, či nebol článok stiahnutý", x: "Zadaj DOI do Crossrefu alebo hľadaj v databáze Retraction Watch. Stiahnutý článok nepoužívaj ako dôkaz." },
      { t: "callout", kind: "tip", title: "Keď nevieš, pýtaj sa", x: "Požiadaj o radu učiteľa, školiteľa alebo knižnicu. Zapíš do práce, čo si overil a čo nie." },
    ],
    tryit: [
      { t: "widget", name: "sourceCheck" },
      {
        t: "mq", id: "m5-q1", q: "Zdroj má DOI, ktorý sa po zadaní do doi.org správne otvorí. Čo z toho vyplýva?",
        opts: ["Zdroj je kvalitný a recenzovaný", "Zdroj existuje a údaje v citácii môžeš porovnať. Kvalitu musíš posúdiť ďalšími kritériami", "Zdroj je určite pravdivý", "Zdroj môžeš citovať bez čítania"], correct: 1,
        why: "DOI je trvalá „adresa“ publikácie. Potvrdzuje existenciu, nie kvalitu. Na kvalitu používaš 10 kritérií (časopis, metodika, transparentnosť…).",
      },
      {
        t: "mq", id: "m5-q2", q: "Článok má viac ako 2 000 citácií, ale je v Crossrefe označený ako RETRACTED. Čo to znamená?",
        opts: ["Je to najspoľahlivejší zdroj, lebo ho veľa ľudí cituje", "Vysoký počet citácií nezaručuje pravdivosť. Stiahnutý článok sa nesmie použiť ako dôkaz", "Citácie sú vymyslené", "Znamená to, že článok je nový"], correct: 1,
        why: "Citácie merajú pozornosť, nie správnosť. Retraction (stiahnutie) znamená, že časopis oficiálne vyhlásil, že práca nemá byť považovaná za spoľahlivý zdroj. Pozri oznámenie o stiahnutí.",
      },
      {
        t: "mq", id: "m5-q3", q: "Časopis ti pošle e-mail so zárukou publikácie do troch dní za poplatok. Ako postupuješ?",
        opts: ["Okamžite publikuješ, je to rýchle", "Nepoužiješ ho ako dôkaz a pozrieš viac kritérií (redakčná rada, recenzia, ISSN, DOAJ, spôsob oslovenia). Silné varovanie", "Pošleš e-mail kamarátom", "Zaplatíš a skontroluješ neskôr"], correct: 1,
        why: "Garantované prijatie a extrémna rýchlosť sú typické znaky predátorských praktík. Konsenzuálna definícia hovorí aj o agresívnom a bezcieľnom oslovovaní. Skontroluj viac signálov.",
      },
      {
        t: "task", id: "m5-t1", title: "Posúď jeden zdroj zo svojej témy",
        blocks: [{ t: "p", x: "Vyber zdroj, ktorý by si chcel použiť (napr. z modulu 3). Použi nástroj vyššie a zapíš výsledok. Potom doplň, čo ešte musíš otvoriť a skontrolovať." }],
        fields: [
          { id: "m5-f1", label: "Zdroj (autori, rok, názov, časopis, DOI)", rows: 3 },
          { id: "m5-f2", label: "Čo som overil a čo ostáva overiť", rows: 4 },
          { id: "m5-f3", label: "Moje rozhodnutie: použiť / použiť s výhradou / nepoužiť (a prečo)", rows: 3 },
        ],
      },
    ],
    remember: [
      "Najprv **existencia** (názov → Google Scholar, DOI → Crossref), až potom **kvalita**.",
      "Použi **10 kritérií**: autor, vydavateľ, časopis, rok, DOI, metodika, citácie, objektivita, relevantnosť, transparentnosť.",
      "**Peer review, DOI ani počet citácií nie sú dôkazom pravdivosti.** Sú to indikátory, ktoré kombinuješ.",
      "**Jeden varovný signál ešte neznamená nedôveryhodnosť**; viac signálov spolu už silno varuje.",
      "Odporúčanie od AI nie je kontrola kvality. **Rozhodnutie robíš ty**, na základe overených údajov.",
    ],
  });
})();
