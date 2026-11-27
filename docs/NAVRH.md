# ETAPA 1 – Návrh

## 1. Analýza existujúceho stavu

- Repozitár `manual_zdroje` bol pri začiatku práce **prázdny** (žiadny commit).
- Súrodenecký projekt `prezentacia.stredne.skoly` (rovnaký autor, UNIZA / FPEDAS) používa: statické HTML + CSS + vanilla JS, **bez frameworku, bez build kroku, bez sieťových závislostí** (písmo lokálne), dáta oddelené v `js/data.js`, nasadenie cez GitHub Pages z `main` / root a súbor `.nojekyll`.
- Z toho preberáme **architektúru** (statická aplikácia, otvoriteľná aj z `file://`, obsah oddelený od kódu) a **vizuálny jazyk** (Public Sans, paleta UNIZA, pravé uhly, ploché plochy, jeden akcent). Nepoužívame oficiálne logá UNIZA ani ŽSK.

## 2. Informačná architektúra

```
Úvod  ─ Ako manuál používať (označenia typov tvrdení, vekové podmienky AI nástrojov)
Modul 1  Odborné informácie        Modul 6  Čítanie odborného článku
Modul 2  Kde hľadať                Modul 7  Použitie zdroja v texte (APA 7)
Modul 3  Ako vyhľadávať            Modul 8  Zodpovedná práca s AI
Modul 4  AI pri rešerši + prompty  Modul 9  Záverečný workshop (pracovná plocha)
Modul 5  Dôveryhodnosť zdroja      Modul 10 Záverečný test
Pomôcky: Slovník · Použité zdroje · Tlač celého manuálu
```

Každý modul (1–8) má **rovnakú didaktickú kostru**: Čo sa naučíš? → Vysvetlenie → Praktický príklad → Na čo si dať pozor? → Vyskúšaj si to → Čo si zapamätať?

## 3. Používateľská cesta študenta

1. Úvod → prečo manuál, označenia (fakt / metodika / príklad / vysvetlenie), vekové podmienky AI nástrojov.
2. Moduly 1 → 8 v poradí (indikátor postupu, mini-kontroly, úlohy, pracovné listy).
3. Modul 9: workshop – celý proces nanečisto na jednej téme, výstup = rešeršný prehľad (tlač / CSV / JSON).
4. Modul 10: test → skóre → odporúčanie, ktoré moduly zopakovať.
5. Kedykoľvek: pomôcky (nástroj na výber databázy, generátor vyhľadávacieho reťazca, kontrola zdroja, generátor APA 7, hlásenie o využití AI).

## 4. Technológie

| Oblasť | Rozhodnutie | Dôvod |
| --- | --- | --- |
| Jazyk | HTML + CSS + vanilla JS (bez modulov ES) | Funguje z `file://` aj z GitHub Pages, bez build kroku |
| Obsah | `js/content/*.js` (dáta + jednoduchý blokový formát) | Oddelenie obsahu od prezentácie, úprava bez znalosti HTML |
| Vykresľovanie | `js/render.js` (bloky → DOM) | Jeden renderer pre web aj tlač |
| Ukladanie | `localStorage` s `try/catch` + záloha v pamäti | Funguje aj v súkromnom režime, bez registrácie |
| Smerovanie | hash (`#/modul/3`) | Bez servera, obnovenie stránky zachová polohu |
| Písmo | Public Sans (lokálne, OFL) | Bez externých požiadaviek |
| Tlač | `css/print.css` + stránka `tlac.html` + pracovné listy | Tlač celého manuálu aj jednotlivých listov |
| Externé závislosti | **žiadne** (ani CDN, ani API kľúče) | Dlhodobá funkčnosť v školách |

## 5. Identifikované riziká a ich ošetrenie

| Riziko | Ošetrenie |
| --- | --- |
| Zastarané údaje o nástrojoch (ceny, limity, funkcie sa menia) | Každý nástroj má pole „stav overenia“ s dátumom; prominentné upozornenie; README → „Ako aktualizovať zdroje“ |
| Vymyslené publikácie / DOI | Všetky ukážkové publikácie sú overené cez Crossref API (skript `tools/verify-doi.py`), v dátach majú dátum overenia |
| Odkazy prestanú fungovať | `tools/check-links.py` kontroluje všetky odkazy; niektoré weby blokujú roboty (HTTP 403) – rozlišujeme „nefunguje“ a „blokuje robota“ |
| Vekové obmedzenia AI nástrojov (Claude, Undermind: 18+; ChatGPT, Perplexity: 13+ so súhlasom rodiča) | Osobitný upozorňujúci box v úvode aj v module 4; úlohy sa dajú splniť aj bez AI účtu (učiteľ / škola / rodič) |
| Školský prístup k WoS / Scopus nie je zaručený | Označené ako „platený / inštitucionálny prístup“; alternatívy s otvoreným prístupom |
| Pocit, že „výskum = opýtať sa AI“ | Test, úlohy a workshop vyžadujú overenie existencie zdroja vo vlastnej databáze (Crossref / DOI) |
| Osobné údaje | Nič sa neodosiela; údaje len v `localStorage`; export/import lokálne |
| Prístupnosť | Sémantické HTML, klávesnica, kontrasty, `prefers-reduced-motion`, skip-link |

## 6. Plán implementácie

1. Dizajnový systém (`css/styles.css`, `css/print.css`).
2. Jadro: `store.js`, `render.js`, `diagrams.js`, `app.js` (router, postup).
3. Obsah: `sources.js` (overené publikácie, nástroje, zdroje), `m01–m08`, `prompts.js`, `quiz-data.js`.
4. Nástroje: výber databázy, generátor reťazca, kontrola zdroja, generátor APA 7, hlásenie o AI.
5. Workshop (modul 9) a test (modul 10).
6. Tlač (`tlac.html`), README, testy (Playwright), kontrola odkazov a DOI.
