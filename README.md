# OD INFORMÁCIE K POZNANIU

Praktický sprievodca vyhľadávaním, overovaním a využívaním odborných zdrojov s podporou umelej inteligencie.

Interaktívny vzdelávací manuál pre stredoškolákov, ktorí pracujú na odborných a výskumných projektoch. Vznikol ako vzdelávací materiál v rámci spolupráce Žilinskej univerzity v Žiline (UNIZA), Žilinského samosprávneho kraja (ŽSK) a zapojených stredných škôl. Oficiálne logá sa nepoužívajú (neboli dodané podklady ani súhlas).

Statická webová aplikácia **bez frameworku, bez build kroku, bez registrácie, bez API kľúčov a bez externých závislostí** (písmo je lokálne). Funguje aj z `file://` a aj bez internetu. Architektúra nadväzuje na súrodenecký projekt `prezentacia.stredne.skoly` (statické HTML/CSS/JS, obsah oddelený v dátových súboroch, nasadenie z `main` / root).

## Čo manuál obsahuje

| Modul | Téma |
| --- | --- |
| 1 | Ako pracovať s odbornými informáciami (typy zdrojov, relevantnosť, primárne/sekundárne zdroje, aktuálnosť) |
| 2 | Kde vyhľadávať kvalitné zdroje: Google Scholar, Web of Science, Scopus, Semantic Scholar, OpenAlex, Crossref, Eurostat, ŠÚ SR, EK/OECD (+ výber nástroja „Čo hľadám?“) |
| 3 | Ako efektívne vyhľadávať (kľúčové slová, synonymá, AND/OR/NOT, fráza, zátvorky, angličtina) + generátor reťazca |
| 4 | AI pri rešerši: ChatGPT, Claude, Perplexity, **Undermind**, 12 prompty na kopírovanie |
| 5 | Dôveryhodnosť zdroja: 10 kritérií, peer review, DOI, predátorské časopisy, interaktívny kontrolný zoznam |
| 6 | Čítanie odborného článku + šablóna záznamu |
| 7 | Použitie zdroja v texte: parafráza, plagiát, **APA 7**, generátor citácií, test parafrázy |
| 8 | Zodpovedná práca s AI + generátor hlásenia o využití AI |
| 9 | Záverečný workshop: pracovná plocha s 10 krokmi, export CSV/JSON, tlač |
| 10 | Záverečný test (18 otázok, vysvetlenia, skóre, odporúčanie modulov) |

Pomôcky: slovník pojmov, použité zdroje (so stavom overenia), tlač celého manuálu (`tlac.html`), hotové PDF (`tlac/OD-INFORMACIE-K-POZNANIU.pdf`).

Každý modul 1–8 má rovnakú štruktúru: *Čo sa naučíš? → Vysvetlenie → Praktický príklad → Na čo si dať pozor? → Vyskúšaj si to → Čo si zapamätať?*. Pri dôležitých tvrdeniach je značka **Overený fakt / Metodické odporúčanie / Ilustračný príklad / Vlastné vysvetlenie**.

## Spustenie lokálne

Bez inštalácie: otvor `index.html` v prehliadači (Chrome, Edge, Firefox, Safari). Alebo cez lokálny server:

```bash
python3 -m http.server 8080
```

potom otvor `http://localhost:8080`.

## Publikovanie cez GitHub Pages (presný postup)

1. Nahraj obsah repozitára do vetvy `main` (súbor `index.html` musí byť v koreni; súbor `.nojekyll` je pripravený).
2. Na GitHube otvor **Settings → Pages**.
3. V časti **Build and deployment → Source** vyber **Deploy from a branch**.
4. Vyber vetvu **`main`** a priečinok **`/ (root)`**, klikni **Save**.
5. Po 1 – 2 minútach bude stránka na adrese `https://<používateľ>.github.io/manual_zdroje/` (adresu zobrazí Pages na tej istej obrazovke).
6. Overenie: otvor adresu, skontroluj, že sa zobrazí úvodná stránka a že tlačidlo **Tlač** otvorí `tlac.html`.

Všetky odkazy v aplikácii sú relatívne, preto funguje aj v podadresári (`/manual_zdroje/`). Po publikovaní môžeš do `robots.txt` doplniť riadok `Sitemap:` s vlastným `sitemap.xml` (adresa závisí od tvojej domény, preto sa negeneruje vopred).

## Ako upravovať obsah

Obsah je oddelený od prezentácie:

| Čo | Kde |
| --- | --- |
| Texty modulov 1–10 (bloky: odseky, tabuľky, callouty, mini-kvízy, úlohy…) | `js/content/m01.js` … `m10.js` |
| Prompty (12) | `js/content/prompts.js` |
| Databázy a AI nástroje (opis, obmedzenia, vek, dátum overenia) | `js/content/tools.js` |
| Overené publikácie použité ako ukážky | `js/content/pubs.js` |
| 10 kritérií dôveryhodnosti | `js/content/m05.js` (`MZ.criteria`) |
| Otázky záverečného testu | `js/content/quiz-data.js` |
| Úvod, slovník, zoznam zdrojov, „čo som nevedel overiť“ | `js/content/pages.js` |
| Vzhľad | `css/styles.css`, `css/print.css` |
| Interaktívne nástroje | `js/widgets/*.js` |

Obsahové bloky (`t:` je typ): `p`, `ul`, `ol`, `h3`, `table`, `steps`, `cards`, `compare`, `callout` (`kind`: info/warn/bad/tip), `example`, `details`, `check`, `copy`, `prompt`, `mq` (mini-kvíz), `task` (úloha s poľami), `widget`, `tools`, `fig`. Ľubovoľný blok môže mať `tag: "fakt" | "metodika" | "priklad" | "vysvetlenie"`. V texte funguje `**tučné**`, `*kurzíva*`, `` `kód` `` a `[text](https://odkaz)`. Pri pridávaní mini-kvízu, úlohy alebo poľa dbaj na **unikátne `id`** (kontroluje to test).

## Ako aktualizovať informačné zdroje

Funkcie, ceny a podmienky nástrojov sa menia. Pri každom nástroji (`js/content/tools.js`) je pole `verified` s dátumom a spôsobom overenia. Postup:

1. Skontroluj oficiálnu stránku nástroja, uprav text a dátum v `verified`.
2. **Publikácie**: pridaj záznam do `js/content/pubs.js` a over ho skriptom:
   ```bash
   python3 tools/verify-doi.py
   ```
   Skript porovná názov, autorov, rok, časopis, ročník a strany s Crossref REST API (potrebuje Node.js a internet).
3. **Odkazy**: skontroluj ich a obnov stav v časti „Použité zdroje“:
   ```bash
   python3 tools/check-links.py
   ```
   Skript zapíše výsledok do `js/content/link-status.js`. Stav `bot` znamená, že server blokuje automatické nástroje (v prehliadači zvyčajne funguje), `net` že server nebol z prostredia dostupný, `fail` že odkaz treba opraviť.
4. Spusti testy (nižšie) a podľa potreby obnov PDF.

## Testy a PDF

Vyžaduje Node.js a Playwright (`npm i -D playwright`, `npx playwright install chromium`).

```bash
node tests/e2e.js            # 43 testov: navigácia, kopírovanie, kvízy, ukladanie, export/import, APA, responzivita, tlač
node tests/smoke.js          # rýchla kontrola načítania všetkých stránok
node tools/build-pdf.js      # obnoví tlac/OD-INFORMACIE-K-POZNANIU.pdf
```

## Ukladanie údajov a súkromie

Všetko (odpovede, postup, pracovná plocha, test) sa ukladá **iba v `localStorage` prehliadača**; nič sa neodosiela. Export z pracovnej plochy: **CSV** (zdroje; oddeľovač `;`, UTF-8 s BOM, otvoríš v Exceli), **JSON** (všetko, s možnosťou importu). Tlač: pracovné listy modulov, rešeršný prehľad aj celý manuál (`tlac.html` → „Uložiť ako PDF“). Ak `localStorage` nie je dostupný (súkromný režim), aplikácia funguje, ale údaje zostanú len do zatvorenia stránky.

## Prehľad hotových funkcií

- 10 modulov so šesťdielnou didaktickou štruktúrou, navigácia, indikátor postupu, rýchle kontroly vedomostí, úlohy s ukladaním, pracovné listy na tlač
- Kopírovanie 12 promptov jedným klikom (s náhradnou metódou bez Clipboard API)
- Nástroje: výber databázy, generátor vyhľadávacieho reťazca (všeobecný, Scopus, WoS, OpenAlex, Google Scholar), kontrola zdroja (10 kritérií), generátor APA 7 (článok, správa, dataset, web; 21+ autorov), test parafrázy, šablóna záznamu, hlásenie o využití AI
- Pracovná plocha workshopu (10 krokov, kontrola citácií v odseku, zoznam literatúry, rešeršný prehľad, export CSV/JSON, import, tlač)
- Záverečný test (18 otázok: výber, problematický zdroj, citovanie, hodnotenie AI, rozhodovanie) so skóre a odporúčaním
- Responzívny, klávesnicovo ovládateľný dizajn (kontrasty overené testom), tlačová verzia, SEO metaúdaje

## Obmedzenia (poctivo)

- **Čo sa nepodarilo overiť** z oficiálnych zdrojov (je to uvedené v manuáli, v časti „Použité zdroje“): aktuálne licencie a prístup k Web of Science / Scopus pre študentov UNIZA a stredoškolákov; operátory `OR`, `-`, `intitle:` v Google Scholar a presná syntax Web of Science; limity Perplexity bez účtu a jej veková hranica podľa oficiálnych podmienok; plné znenie stránok APA o citovaní AI; ďalšie AI nástroje (Elicit, Consensus, ResearchRabbit, NotebookLM) sú zámerne nehodnotené.
- **Vekové hranice**: Claude a Undermind len od 18 rokov, ChatGPT od 13 s povolením rodiča do 18 (podľa ich podmienok k 27. 11. 2026). Úlohy sa dajú splniť aj bez AI nástroja.
- Niektoré servery (Scopus, OECD, ŠÚ SR, DOAJ, claude.ai) blokujú automatické nástroje (HTTP 403), preto kontrola odkazov hlási „bot“; v prehliadači fungujú.
- Aplikácia je renderovaná JavaScriptom a používa hash trasy (`#/modul/3`), preto je vyhľadávačmi indexovaná len základne (úvodná stránka a metaúdaje).
- Údaje sú len v jednom prehliadači; medzi zariadeniami sa prenášajú exportom JSON.
- Generátor APA 7 pokrýva najčastejšie typy zdrojov, nie všetky pravidlá APA. Školy môžu vyžadovať iný štýl (napr. STN ISO 690).

## Licencie

Písmo Public Sans: SIL OFL 1.1 (`assets/fonts/OFL.txt`). Abstrakt Zawacki-Richter et al. (2019) a krátke citáty z Walters & Wilder (2023) pochádzajú z článkov v otvorenom prístupe (CC BY 4.0). Vlastné texty a kód: podľa rozhodnutia vlastníka repozitára.
