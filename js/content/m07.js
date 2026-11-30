/* MODUL 7 – Ako použiť zdroj vo vlastnom texte? (APA 7)
   Citačné ukážky = overené publikácie z pubs.js. Zhoda s generátorom citácií sa kontroluje v tests/. */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var CD = "2026-11-30"; /* dátum citovania v ukážkach ISO 690 */
  function P(id) { return MZ.pub(id); }
  function isoRef(id) { return MZ.iso.reference(P(id), CD); }
  function isoIn(id, k) { return MZ.iso.inText(P(id).authors, P(id).year, k); }
  function recLines(ids) {
    return '<div class="out apa" style="font-family:var(--f);white-space:normal;text-indent:0;padding-left:var(--s2)">' + ids.map(function (r) {
      return '<p style="padding-left:2rem;text-indent:-2rem;margin:0 0 10px"><strong>' + r[0] + ":</strong> " + isoRef(r[1]) + "</p>";
    }).join("") + "</div>";
  }

  MZ.modules.push({
    id: 7, short: "Použitie zdroja v texte", icon: "quote", min: 60,
    title: "Ako použiť zdroj vo vlastnom texte?",
    lead: "Kvalitný zdroj treba aj správne použiť. Naučíš sa parafrázovať, prepájať viac zdrojov, citovať podľa APA 7 a vyhnúť sa plagiátorstvu.",
    learn: [
      "rozlíšiš **priamu citáciu** a **parafrázu** a správne parafrázuješ,",
      "prepojíš **viac zdrojov** do súvislého odseku a oddelíš ich závery od vlastných,",
      "zapíšeš citácie podľa **APA 7**: jeden autor, dvaja, traja a viac, inštitúcia, štatistika, DOI,",
      "vysvetlíš, **prečo nestačí kopírovať abstrakt** a ako sa vyhnúť plagiátorstvu.",
    ],
    explain: [
      { t: "fig", name: "cite", cap: "Dva spôsoby použitia cudzej myšlienky. V oboch prípadoch uvádzaš zdroj." },
      { t: "h3", x: "Priama citácia a parafráza" },
      {
        t: "table", rowHead: true, head: ["", "Priama citácia", "Parafráza"], cap: "Priama citácia a parafráza",
        rows: [
          ["Čo to je", "doslovný text zo zdroja v úvodzovkách", "myšlienka zdroja **tvojimi slovami a vetnou stavbou**"],
          ["Zápis", "úvodzovky + autor, rok a **strana** (alebo časť)", "autor a rok (strana je odporúčaná pri dlhších alebo zložitých zdrojoch)"],
          ["Kedy použiť", "keď je presné znenie dôležité (definícia, krátky výrok)", "väčšinou: je to bežný spôsob v odbornom texte"],
          ["Riziko", "príliš veľa citácií = nič nesyntetizuješ", "skreslenie významu alebo príliš blízke znenie"],
        ],
      },
      { t: "p", x: "Príklad priamej citácie (kratšie než 40 slov sa píše do textu v úvodzovkách):" },
      { t: "p", x: "Autori zhrnuli, že „Although GPT-4 is a major improvement over GPT-3.5, problems remain“ (Walters & Wilder, 2023, Abstract).", tag: "priklad" },
      { t: "p", x: "Pri zdrojoch bez čísel strán (napr. články s číslom článku) sa uvedie **nadpis alebo číslo odseku** namiesto strany. Pri tlačených zdrojoch: (Autor, rok, s. 12) alebo (Autor, rok, p. 12).", tag: "metodika" },

      { t: "h3", x: "Ako správne parafrázovať (5 krokov)" },
      {
        t: "steps", items: [
          { h: "Porozumej", x: "Prečítaj odsek celý a vlastnými slovami si povedz, o čo ide. Ak to nevieš, ešte nemôžeš parafrázovať." },
          { h: "Zakry zdroj", x: "Napíš to z hlavy alebo z poznámok, **bez pohľadu do textu**." },
          { h: "Zmeň štruktúru, nielen slová", x: "Výmena niekoľkých slov za synonymá (a preklad slovo za slovom) **nie je parafráza**. Zmeň poradie myšlienok, vetnú stavbu a spôsob vyjadrenia." },
          { h: "Porovnaj so zdrojom", x: "Zachoval si význam, čísla a rozsah tvrdenia? Nepridal si nič, čo autori netvrdia?" },
          { h: "Uveď zdroj", x: "Parafrázu **vždy** sprevádza citácia. Bez nej ide o plagiát." },
        ],
      },
      { t: "p", x: "Pomôcka: nástroj „Test parafrázy“ nižšie zvýrazní úseky, ktoré sú príliš blízke originálu. Je to len pomôcka, nie rozhodca.", tag: "metodika" },

      { t: "h3", x: "Ako prepojiť viac zdrojov" },
      { t: "p", x: "Dobrý odsek nie je zoznam „podľa A… podľa B… podľa C…“. **Syntéza** znamená, že zdroje **porovnáš, spojíš alebo postavíš proti sebe** a z toho vyvodíš vlastný záver. Pomáha vzorec:" },
      { t: "ol", items: ["**Tvrdenie**: o čom odsek je (jedna myšlienka).", "**Dôkaz**: 2 a viac zdrojov (parafráza + citácia).", "**Vlastný záver**: čo z toho vyplýva pre tvoju tému (bez citácie, označený ako vlastný záver)."] },
      {
        t: "table", rowHead: true, head: ["Čo chceš povedať", "Pomocné frázy"], cap: "Frázy na prepájanie zdrojov",
        rows: [
          ["Zdroje sa zhodujú", "„Rovnako ako … aj … zistili, že …“, „Tento záver podporuje aj …“"],
          ["Zdroje sa líšia", "„Na rozdiel od … ukazuje … iný obraz“, „… dospel k odlišnému záveru“"],
          ["Dopĺňajú sa", "„… navyše ukázal …“, „… rozširuje toto zistenie o …“"],
          ["Vlastný záver", "„Z uvedených zistení **vyplýva**, že …“, „Podľa môjho záveru …“ (bez zdroja, označ ako vlastný)"],
        ],
      },

      { t: "h3", x: "Ako rozlíšiť vlastné závery od záverov autorov" },
      {
        t: "compare", cols: [
          { kind: "good", t: "Správne označené", items: [
            "**Autori:** „Callari a Puppione (2025) zistili, že…“",
            "**Vlastný záver:** „Z toho vyplýva, že firmy by mali… (vlastný záver)“",
          ] },
          { kind: "bad", t: "Zmiešané (zavádzajúce)", items: [
            "„Umelá inteligencia zlepšuje učenie zamestnancov (Callari & Puppione, 2025).“ Citáciu dostal tvoj záver, ktorý autori netvrdia.",
          ] },
        ],
      },
      { t: "p", x: "Štúdia Callari & Puppione (2025) skúmala **vnímanie** zamestnancov (kvalitatívny prieskum 357 účastníkov v jednej nadnárodnej spoločnosti). Tvrdenie „AI zlepšuje učenie“ je silnejšie, než koľko štúdia dokazuje. Pri parafráze **drž rozsah tvrdenia** presne taký, ako ho uvádzajú autori.", tag: "priklad" },

      { t: "h3", x: "Prečo nekopírovať abstrakty" },
      {
        t: "ul", items: [
          "Abstrakt je **zhrnutie vytvorené autormi** a patrí im. Prekopírovaný text bez úvodzoviek a zdroja je plagiát, aj keď je krátky.",
          "Abstrakt nie je celý článok: chýbajú obmedzenia, detaily metodiky a súvislosti.",
          "Ak sa spoliehaš len na abstrakt, môžeš skresliť, čo štúdia **naozaj** dokázala.",
          "Hotové kusy cudzieho textu ti nepomôžu naučiť sa myslieť a písať. Cieľom je, aby si téme rozumel.",
        ],
      },

      { t: "h3", x: "Citácia v texte a záznam na konci: dve časti jednej citácie" },
      { t: "p", x: "Každý zdroj citujete **dvakrát**: krátko **v texte** (aby čitateľ videl, odkiaľ informácia pochádza) a **úplne na konci dokumentu** (aby zdroj vedel nájsť). Obe časti sa musia zhodovať. Klikni na citáciu v texte." },
      {
        t: "citeflow",
        before: "Vymyslených bolo 55 % citácií staršieho modelu a 18 % novšieho",
        cite: isoIn("walters2023", "paren"), after: ".",
        noteText: "V texte stačí **autor a rok** (pri doslovnej citácii aj strana).",
        record: isoRef("walters2023"),
        noteRec: "Na konci je **úplný bibliografický záznam**: autori, rok, názov, zdroj, ročník, číslo, DOI a dátum citovania. Zoznam sa radí abecedne.",
      },
      { t: "h4", x: "Z čoho sa záznam skladá (klikni na časť)" },
      {
        t: "anatomy", parts: MZ.iso.parts(P("walters2023"), CD),
      },
      { t: "h3", x: "Citovanie podľa normy: ISO 690 alebo APA 7" },
      { t: "p", x: "Ktorú normu použiť, určuje **tvoja škola alebo školiteľ**. Na slovenských školách sa najčastejšie používa **ISO 690**, v zahraničných odborných článkoch často APA. Vyber normu:" },
      {
        t: "tabs", tabs: [
          {
            t: "ISO 690 (slovenské školy)", blocks: [
              { t: "p", x: "**ISO 690** je medzinárodná norma o bibliografických odkazoch a citáciách (najnovšie vydanie ISO 690:2021). Na Slovensku ju preberá **STN ISO 690:2022**. Norma pozná tri systémy citovania v texte:", tag: "fakt" },
              {
                t: "tiles", cols: 3, items: [
                  { ic: "user", kind: "signal", t: "Systém mena a dátumu", x: "Harvardský systém. V texte (Autor, rok), na konci zoznam abecedne. **Najčastejší na školách a použitý nižšie.**" },
                  { ic: "hash", t: "Číselný systém", x: "Vancouverský systém. V texte číslo zdroja [5], zoznam podľa poradia prvej citácie." },
                  { ic: "pin", t: "Priebežné poznámky", x: "Číslo v texte odkazuje na poznámku (zvyčajne pod čiarou) s odkazom na zdroj." },
                ],
              },
              { t: "h4", x: "Citácia v texte (systém mena a dátumu)" },
              {
                t: "table", as: "cards", rowHead: true, head: ["Situácia", "V zátvorke", "Autor v texte vety"], cap: "Citácie v texte podľa ISO 690",
                rows: [
                  ["1 autor", isoIn("gusenbauer2019", "paren"), isoIn("gusenbauer2019", "narr")],
                  ["2 autori", isoIn("walters2023", "paren"), isoIn("walters2023", "narr")],
                  ["3 autori", isoIn("chen2020", "paren"), isoIn("chen2020", "narr")],
                  ["4 a viac autorov", isoIn("zawacki2019", "paren"), isoIn("zawacki2019", "narr")],
                  ["Inštitúcia", isoIn("oecd2023", "paren"), isoIn("oecd2023", "narr")],
                  ["Doslovná citácia so stranou", "(Pavlík, 2019, s. 6)", "Pavlík (2019, s. 6)"],
                ],
              },
              { t: "p", x: "Pri viacerých zdrojoch naraz sa oddelia bodkočiarkou: (Callari a Puppione, 2025; Zawacki-Richter et al., 2019). Ak má autor v jednom roku viac prác, rok sa doplní písmenom (2021a, 2021b). Ukážka s „Pavlík“ je ilustračná.", tag: "metodika" },
              { t: "h4", x: "Zoznam použitej literatúry (úplné záznamy na konci)" },
              {
                t: "html", x: recLines([["Článok, 1 autor", "gusenbauer2019"], ["Článok, 2 autori", "walters2023"], ["Článok, 3 autori", "chen2020"], ["Správa inštitúcie", "oecd2023"], ["Štatistika (dataset)", "eurostat_trng"]]),
              },
              {
                t: "tiles", cols: 2, items: [
                  { ic: "list", t: "Poradie", x: "Zoznam sa radí **abecedne** podľa priezviska prvého autora a potom podľa roka." },
                  { ic: "user", t: "Autori", x: "PRIEZVISKO veľkými písmenami, potom meno. Viac autorov oddeľuje bodkočiarka, posledného spája „a“. Pri 6 a viac autoroch prvý a „et al.“ (podľa školy aj všetci)." },
                  { ic: "link", t: "DOI a online zdroj", x: "Zapíš ako odkaz `https://doi.org/…` po slovách „Dostupné na:“ a za ním dátum citovania." },
                  { ic: "check", t: "Zhoda s textom", x: "Každá citácia v texte má záznam v zozname a naopak." },
                ],
              },
              { t: "callout", kind: "warn", title: "Tvar sa líši podľa školy", x: "Metodiky škôl sa v detailoch odlišujú: „Dostupné na:“ alebo „Dostupné z:“, „[citované 2026-11-30]“ alebo „[cit. 2026-11-30]“, počet uvádzaných autorov, čiarka za autorom. Ukážky vychádzajú z metodík UPJŠ a UKF k STN ISO 690:2022. **Vždy porovnaj výsledok so vzorom svojej školy.** Zápis čísla článku (keď časopis nemá strany) som z metodík nevedel potvrdiť: over ho u svojej školy." },
            ],
          },
          { t: "APA 7", blocks: [
            { t: "p", x: "**APA 7** (American Psychological Association) je ďalšia bežná norma, najmä v zahraničných odborných článkoch. V príkladoch o parafráze nižšie je zápis podľa APA: v zátvorke sa píše „&“ (podľa ISO 690 „a“)." },
      { t: "p", x: "APA (American Psychological Association) 7. vydanie je jeden z najpoužívanejších štýlov. **Vždy sa však najprv riaď pokynmi svojej školy alebo školiteľa**, môžu žiadať iný štýl." },
      {
        t: "table", rowHead: true, head: ["Počet autorov", "V zátvorke", "V texte (naratívne)", "Zoznam literatúry"], cap: "Citovanie podľa počtu autorov",
        rows: [
          ["1 autor", "(Gusenbauer, 2019)", "Gusenbauer (2019)", "Gusenbauer, M. (2019)."],
          ["2 autori", "(Walters & Wilder, 2023)", "Walters a Wilder (2023)", "Walters, W. H., & Wilder, E. I. (2023)."],
          ["3 a viac autorov", "(Zawacki-Richter et al., 2019)", "Zawacki-Richter et al. (2019)", "uvedú sa **všetci** autori (do 20)."],
          ["Inštitúcia", "(OECD, 2023)", "OECD (2023)", "OECD. (2023)."],
          ["Štatistika", "(Eurostat, 2026)", "Eurostat (2026)", "Eurostat. (2026)."],
          ["Viac zdrojov naraz", "(Callari & Puppione, 2025; Zawacki-Richter et al., 2019)", "–", "oddelené bodkočiarkou, abecedne podľa prvého autora"],
        ],
      },
      { t: "p", x: "Pri **troch a viacerých autoroch** sa podľa APA 7 skracuje na „et al.“ **už pri prvej citácii**. V slovenskom texte sa v naratívnej forme zvyčajne píše „a“ namiesto „and“ a v zátvorke „&“. Konvencie sa v školách líšia, drž sa pokynov školiteľa.", tag: "metodika" },
      {
        t: "details", title: "Inštitúcia ako autor: skratky a pravidlo prvej citácie", blocks: [
          { t: "p", x: "Ak je autorom organizácia a jej skratka je známa, pri prvej citácii uvedieš celý názov a skratku v hranatých zátvorkách, neskôr len skratku. Ilustračný príklad: prvá citácia (World Health Organization [WHO], 2020), ďalšie (WHO, 2020). Pri OECD a Eurostate je názov už sám skratkou alebo krátky." },
        ],
      },
      {
        t: "details", title: "21 a viac autorov: pravidlo skracovania zoznamu", blocks: [
          { t: "p", x: "Do 20 autorov sa v zozname literatúry uvedú všetci. Pri **21 a viac** autoroch sa uvedie prvých 19, trojbodka a posledný autor. Príklad so skutočnou publikáciou, ktorá má 35 autorov (v texte stále len *Grudniewicz et al., 2019*):" },
          { t: "html", x: '<p class="out apa">Grudniewicz, A., Moher, D., Cobey, K. D., Bryson, G. L., Cukier, S., Allen, K., Ardern, C., Balcom, L., Barros, T., Berger, M., Ciro, J. B., Cugusi, L., Donaldson, M. R., Egger, M., Graham, I. D., Hodgkinson, M., Khan, K. M., Mabizela, M., Manca, A., . . . Lalu, M. M. (2019). Predatory journals: No definition, no defence. <em>Nature, 576</em>(7786), 210–212. https://doi.org/10.1038/d41586-019-03759-y</p>' },
        ],
      },

      { t: "h3", x: "Zoznam literatúry: overené ukážky" },
      { t: "p", x: "Pravidlá: priezvisko a iniciály, rok v zátvorke, **názov článku bez zvýraznenia (veľké len prvé písmeno)**, **názov časopisu a ročník kurzívou**, číslo (v zátvorke bez kurzívy), strany alebo číslo článku, **DOI vo forme odkazu** `https://doi.org/…` (bez „doi:“ a bez „Retrieved from“). Zoznam sa radí **abecedne** podľa priezviska prvého autora." },
      {
        t: "html", x: '<div class="out apa" style="font-family:var(--f);white-space:normal;text-indent:0;padding-left:var(--s2)">' +
          '<p style="padding-left:2rem;text-indent:-2rem;margin:0 0 10px"><strong>1 autor:</strong> Gusenbauer, M. (2019). Google Scholar to overshadow them all? Comparing the sizes of 12 academic search engines and bibliographic databases. <em>Scientometrics, 118</em>(1), 177–214. https://doi.org/10.1007/s11192-018-2958-5</p>' +
          '<p style="padding-left:2rem;text-indent:-2rem;margin:0 0 10px"><strong>2 autori:</strong> Walters, W. H., &amp; Wilder, E. I. (2023). Fabrication and errors in the bibliographic citations generated by ChatGPT. <em>Scientific Reports, 13</em>(1), Article 14045. https://doi.org/10.1038/s41598-023-41032-5</p>' +
          '<p style="padding-left:2rem;text-indent:-2rem;margin:0 0 10px"><strong>3 autori:</strong> Chen, L., Chen, P., &amp; Lin, Z. (2020). Artificial intelligence in education: A review. <em>IEEE Access, 8</em>, 75264–75278. https://doi.org/10.1109/ACCESS.2020.2988510</p>' +
          '<p style="padding-left:2rem;text-indent:-2rem;margin:0 0 10px"><strong>4 autori:</strong> Zawacki-Richter, O., Marín, V. I., Bond, M., &amp; Gouverneur, F. (2019). Systematic review of research on artificial intelligence applications in higher education – where are the educators? <em>International Journal of Educational Technology in Higher Education, 16</em>(1), Article 39. https://doi.org/10.1186/s41239-019-0171-0</p>' +
          '<p style="padding-left:2rem;text-indent:-2rem;margin:0 0 10px"><strong>Inštitúcia (správa):</strong> OECD. (2023). <em>Education at a glance 2023: OECD indicators</em>. OECD Publishing. https://doi.org/10.1787/e13bef63-en</p>' +
          '<p style="padding-left:2rem;text-indent:-2rem;margin:0"><strong>Štatistika (dataset):</strong> Eurostat. (2026). <em>Participation rate in education and training (last 4 weeks)</em> [Data set]. https://doi.org/10.2908/TRNG_LFSE_01</p></div>',
      },
      {
        t: "callout", kind: "info", title: "Vzor pre slovenské štatistické tabuľky", blocks: [
          { t: "p", x: "Ak citujete tabuľku zo Štatistického úradu SR, použije sa rovnaký princíp: **autor (inštitúcia), rok, názov tabuľky (kurzívou), typ [Data set], zdroj a odkaz**. Napríklad:" },
          { t: "html", x: '<p class="out apa" style="font-family:var(--f)">Štatistický úrad Slovenskej republiky. ([rok]). <em>[Názov tabuľky podľa databázy]</em> [Data set]. DATAcube. [Odkaz na tabuľku]</p>' },
          { t: "p", x: "Hranaté zátvorky nahraď skutočnými údajmi z tabuľky, ktorú si použil. Zapíš si aj **dátum prevzatia**, lebo databázy sa menia (DATAcube sa presúva do STATdata). Formát je **vzor, nie overený záznam konkrétnej tabuľky**. Záznam si overíš podľa pokynov ŠÚ SR pre citovanie.", tag: "metodika" },
        ],
      },
      {
        t: "details", title: "Ako citovať použitie AI nástroja (APA, stav z vyhľadávania, over na apastyle.apa.org)", blocks: [
          { t: "p", x: "Podľa blogu APA Style „Citing generative AI in APA Style: Part 1“ (september 2025) sa **AI nikdy neuvádza ako autor myšlienok**. Uvádza sa spoločnosť ako autor a tool sa opíše ako software alebo chat. Vzor pre konkrétny rozhovor (formát podľa výňatku z oficiálneho blogu, plné znenie som nemohol prečítať, preto si ho over):" },
          { t: "html", x: '<p class="out apa" style="font-family:var(--f)">OpenAI. ([rok], [mesiac] [deň]). <em>[Názov rozhovoru]</em> [Generative AI chat]. ChatGPT. [Odkaz na zdieľaný rozhovor]</p>' },
          { t: "p", x: "V texte: (OpenAI, [rok]). **Dôležité:** to, že si AI použil, ešte neznamená, že môžeš citovať jej tvrdenia ako fakty. Fakty cituješ z **pôvodných zdrojov**. Transparentný zápis použitia AI nájdeš v module 8.", tag: "metodika" },
        ],
      },
          ] },
        ],
      },
      { t: "h3", x: "Nástroje, ktoré s citovaním pomôžu" },
      { t: "p", x: "Citáciu nemusíš písať ručne. Pomôcť môže nástroj na správu zdrojov alebo generátor citácií. **Žiadny z nich nenahrádza tvoju kontrolu.**" },
      { t: "toolgrid", groups: [{ t: "Správa zdrojov a generátory citácií", x: "Klikni na kartičku pre podrobnosti.", ids: ["zotero", "mybib"], cols: 2 }] },
      {
        t: "callout", kind: "bad", title: "Vygenerovanú citáciu vždy skontroluj a uprav", blocks: [
          { t: "ul", items: [
            "Údaje sa často načítajú automaticky z webu a môžu byť **neúplné alebo chybné** (autori, rok, časopis, DOI).",
            "Nástroj nemusí poznať **presný tvar normy**, ktorú vyžaduje tvoja škola (ISO 690 má viac variantov). Porovnaj s ukážkou zo školy.",
            "Porovnaj údaje s Crossrefom a doplň, čo chýba (napr. DOI, dátum citovania).",
            "Skontroluj, že každá citácia v texte má záznam v zozname a naopak.",
          ] },
        ],
      },
      { t: "h3", x: "Čo je plagiátorstvo a ako sa mu vyhnúť" },
      {
        t: "compare", cols: [
          { kind: "bad", t: "Plagiátorstvo je aj…", items: [
            "doslovné kopírovanie bez úvodzoviek a zdroja,",
            "**parafráza bez citácie**,",
            "výmena niekoľkých slov v cudzom texte (patchwriting),",
            "preklad cudzieho textu bez uvedenia zdroja,",
            "text vytvorený AI **vydávaný za vlastný**,",
            "vymyslené alebo nepoužité zdroje v zozname literatúry.",
          ] },
          { kind: "good", t: "Ako sa mu vyhnúť", items: [
            "poznámky si rob **vlastnými slovami** a vždy pridaj zdroj,",
            "citáciu píš **hneď** pri tvrdení, nie „potom“,",
            "úvodzovky pri doslovných častiach,",
            "zoznam literatúry kontroluj proti textu: každý zdroj v texte aj v zozname,",
            "použitie AI uveď (modul 8).",
          ] },
        ],
      },
    ],
    example: [
      {
        t: "example", title: "Praktický príklad: nesprávna a správna parafráza toho istého textu", blocks: [
          { t: "p", x: "**Originálny text** (abstrakt Walters & Wilder, 2023, otvorený prístup, CC BY 4.0):" },
          { t: "html", x: '<blockquote style="border-left:6px solid var(--navy);padding:10px 16px;background:var(--paper);margin-top:8px">“Within this set of documents, 55% of the GPT-3.5 citations but just 18% of the GPT-4 citations are fabricated.”</blockquote>' },
          { t: "p", x: "Autori v ňom (ako súčasť väčšej štúdie) uvádzajú podiel vymyslených citácií pre dva modely. Pozri štyri možné spracovania:" },
          {
            t: "compare", cols: [
              { kind: "bad", t: "A: preklad slovo za slovom, bez zdroja", x: "„V tomto súbore dokumentov bolo 55 % citácií GPT-3.5, ale iba 18 % citácií GPT-4 vymyslených.“", items: ["Chýba zdroj.", "Ide o prekladový plagiát (patchwriting): zachovaná štruktúra aj poradie."] },
              { kind: "bad", t: "B: vlastné slová, ale bez zdroja", x: "„ChatGPT-3.5 si vymýšľal 55 % citácií a GPT-4 len 18 %.“", items: ["Tvrdenie je správne, ale **zdroj chýba**. Číslo je cudzie, takže ide o plagiát.", "Čitateľ si ho nevie overiť."] },
              { kind: "bad", t: "C: zdroj je, ale význam je skreslený", x: "„Výskum ukázal, že ChatGPT si vymýšľa väčšinu citácií (Walters & Wilder, 2023).“", items: ["Zdroj je uvedený, ale tvrdenie **skresľuje** výsledok: väčšina platí len pre GPT-3.5 (55 %), nie pre GPT-4 (18 %).", "Zovšeobecnenie na „ChatGPT“ ako celok je nepresné."] },
              { kind: "good", t: "D: správna parafráza so zdrojom", x: "„Walters a Wilder (2023) nechali ChatGPT-3.5 a GPT-4 napísať krátke literárne prehľady a skontrolovali 636 citácií. Vymyslených bolo 55 % citácií staršieho modelu a 18 % novšieho.“", items: ["Vlastná štruktúra vety, presné čísla a kontext.", "Zdroj je uvedený hneď pri tvrdení.", "Rozsah tvrdenia zodpovedá zdroju."] },
            ],
          },
          { t: "p", x: "A potom pridáš **vlastný záver** (bez citácie, ale označený ako tvoj): „Z toho vyplýva, že citácie od AI musím overovať aj pri novších modeloch.“" },
        ],
      },
      {
        t: "example", title: "Praktický príklad: odsek s viacerými zdrojmi", blocks: [
          { t: "p", x: "Takto môže vyzerať odsek, ktorý spája **tri overené zdroje** a končí vlastným záverom (model je ilustračný, ale tvrdenia zodpovedajú abstraktom zdrojov):" },
          { t: "html", x: '<p class="out apa" style="font-family:var(--f);text-indent:0;padding-left:var(--s2);white-space:normal">Využívanie generatívnej AI pri učení zamestnancov skúmajú len prvé štúdie. Callari a Puppione (2025) na základe odpovedí 357 zamestnancov nadnárodnej spoločnosti opísali, že nástroj Microsoft 365 Copilot podporuje plnenie úloh aj neformálne učenie a že dôležitú úlohu zohráva aj organizačná kultúra. Prehľad výskumu AI vo vysokoškolskom vzdelávaní z rokov 2007 – 2018 zároveň poukázal na takmer chýbajúcu kritickú reflexiu výziev a rizík (Zawacki-Richter et al., 2019). Riziká pritom nie sú len teoretické: pri generovaní citácií bolo v štúdii Walters a Wilder (2023) vymyslených 55 % citácií od ChatGPT-3.5 a 18 % od GPT-4. <strong>Z toho vyplýva (vlastný záver)</strong>, že pri využívaní AI vo firemnom vzdelávaní je potrebné výstupy systematicky overovať.</p>' },
          { t: "ul", items: [
            "**Tvrdenie** (1. veta) → **dôkazy** z troch zdrojov → **vlastný záver** (posledná veta).",
            "Každé číslo a tvrdenie má pri sebe zdroj. Vlastný záver je zreteľne označený.",
            "Zdroje sa dopĺňajú: jeden ukazuje prax, druhý chýbajúcu kritiku, tretí konkrétne riziko.",
          ] },
          { t: "p", x: "Poznámka: Zawacki-Richter et al. skúmali vysoké školy a obdobie do roku 2018, nie firmy. V odseku to naznačuje formulácia „vo vysokoškolskom vzdelávaní z rokov 2007 – 2018“. Pri finálnom texte tento rozdiel výslovne napíš.", tag: "metodika" },
        ],
      },
    ],
    watch: [
      { t: "callout", kind: "bad", title: "Parafráza bez citácie je plagiát", x: "Zmena slov nič nemení na tom, že myšlienka alebo údaj patrí niekomu inému." },
      { t: "callout", kind: "warn", title: "Strojové „parafrázovače“ ťa neochránia", x: "Text prepísaný nástrojom je stále cudzia myšlienka. Zdroj musíš uviesť a obsah musíš rozumieť." },
      { t: "callout", kind: "warn", title: "Citáciu z Google Scholar alebo od AI nekopíruj bez kontroly", x: "Vygenerované citácie môžu obsahovať chyby (veľké písmená, chýbajúce časti, nesprávny rok). Údaje over v Crossrefe a formu podľa APA 7." },
      { t: "callout", kind: "warn", title: "Každá citácia v texte musí byť v zozname a naopak", x: "Pred odovzdaním prejdi text a zoznam. Zdroj, ktorý si nepoužil, tam nemá byť." },
      { t: "callout", kind: "tip", title: "Konvencie sa líšia", x: "Slovenské školy a fakulty môžu mať vlastné pravidlá (napr. STN ISO 690, alebo upravené APA). Vždy sa riaď **pokynmi svojej školy a školiteľa**." },
    ],
    tryit: [
      { t: "widget", name: "citeBuilder" },
      { t: "widget", name: "paraphraseTest" },
      {
        t: "mq", id: "m7-q1", q: "Ako správne zapíšeš v texte (v zátvorke) citáciu práce **Chen, Chen a Lin (2020)**?",
        opts: ["(Chen, Chen, & Lin, 2020)", "(Chen a spol., 2020, 1. vydanie)", "(2020, Chen)", "(Chen et al., 2020)"], correct: 3,
        why: "Podľa APA 7 sa pri troch a viac autoroch píše už pri prvej citácii skrátená forma „Prvý autor et al., rok“. V zozname literatúry uvedieš všetkých troch autorov.",
      },
      {
        t: "mq", id: "m7-q2", q: "Ktorý záznam v zozname literatúry je vo forme APA 7 správny?",
        opts: ["Gusenbauer, Michael (2019) Google Scholar to overshadow them all, Scientometrics 118: 177-214, doi:10.1007/s11192-018-2958-5", "Gusenbauer, M. (2019). Google Scholar to overshadow them all? Comparing the sizes of 12 academic search engines and bibliographic databases. *Scientometrics, 118*(1), 177–214. https://doi.org/10.1007/s11192-018-2958-5", "M. Gusenbauer, „Google Scholar to overshadow them all?“, Scientometrics, roč. 118, 2019.", "Gusenbauer M. 2019. Google Scholar To Overshadow Them All? Scientometrics. Retrieved from the Internet."], correct: 1,
        why: "Správny záznam má priezvisko a iniciálu, rok v zátvorke s bodkou, názov článku, kurzívou názov časopisu a ročník, číslo v zátvorke, strany s pomlčkou a DOI ako odkaz. Ostatné možnosti miešajú iné štýly alebo vynechávajú údaje.",
      },
      {
        t: "mq", id: "m7-q3", q: "Originál: „55 % citácií GPT-3.5, ale len 18 % citácií GPT-4 je vymyslených.“ Ktorá z možností je **správna parafráza**?",
        opts: ["„Walters a Wilder (2023) zistili, že staršia verzia vymyslela vyše polovicu citácií a novšia menej než pätinu.“", "„ChatGPT si vymýšľa väčšinu citácií (Walters & Wilder, 2023).“", "„V tomto súbore dokumentov bolo 55 % citácií GPT-3.5 a 18 % citácií GPT-4 vymyslených.“", "„ChatGPT-3.5 si vymýšľa 55 % citácií a GPT-4 18 %.“"], correct: 0,
        why: "Správna parafráza má vlastnú štruktúru aj zdroj a zachováva rozsah tvrdenia (starší model vs. novší). Verzia „ChatGPT si vymýšľa väčšinu“ skresľuje (väčšina platí len pre GPT-3.5), doslovný preklad je prekladový plagiát bez zdroja a posledná verzia nemá zdroj.",
      },
      {
        t: "task", id: "m7-t1", title: "Vlastný odsek s dvoma zdrojmi (nanečisto)",
        blocks: [{ t: "p", x: "Napíš krátky odsek (4 – 6 viet), v ktorom použiješ **aspoň dva zdroje** z rôznych tvojich záznamov a zakončíš ho vlastným záverom. Citácie napíš v tvare (Autor, rok). Konečnú verziu s kontrolou zdrojov urobíš vo workshope (modul 9)." }],
        fields: [{ id: "m7-f1", label: "Môj odsek", rows: 8, ph: "Tvrdenie … (Autor, rok). … (Autor, rok). Z toho vyplýva (vlastný záver) …" }],
        selfcheck: [{ t: "ul", items: ["Je v odseku jedna hlavná myšlienka?", "Má každé tvrdenie z cudzieho zdroja pri sebe citáciu?", "Sú zdroje **prepojené**, nie len vymenované?", "Je vlastný záver zreteľne označený a nie je pripisovaný autorom?", "Zachoval si rozsah tvrdenia (napr. „podľa vnímania zamestnancov“ ≠ „dokázalo sa“)?"] }],
      },
    ],
    remember: [
      "**Parafráza** = tvoje slová a štruktúra + **zdroj**. Zmena niekoľkých slov nestačí a bez zdroja ide o plagiát.",
      "Cituj podľa počtu autorov: 1 (Autor, rok), 2 (A & B, rok), 3+ (**A et al., rok**), inštitúcia (OECD, 2023).",
      "V zozname literatúry: priezvisko + iniciály, rok, názov, **časopis a ročník kurzívou**, DOI ako `https://doi.org/…`.",
      "**Oddeľ**, čo tvrdia autori, od vlastného záveru a drž rozsah tvrdenia.",
      "Nekopíruj abstrakty a neber citácie z Google Scholar ani od AI bez kontroly.",
    ],
  });
})();
