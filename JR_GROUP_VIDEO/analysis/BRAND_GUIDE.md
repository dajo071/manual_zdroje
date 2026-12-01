# BRAND_GUIDE – JR Group (PRVOTNÁ VERZIA)

Zdroj: oficiálna stránka https://www.jrgroup.eu/ (stiahnuté 2026-12-01). Všetko, čo nie je z webu potvrdené, je označené **neoverené**.

## Logo – overené súbory (`assets/branding/`)
| Súbor | Rozmer | Použitie | Stav |
|---|---|---|---|
| `logo-na-web-white.png` | 374×110, RGBA | Biele logo „JR Group" (JR monogram + nápis). Presne to, čo je v hlavičke webu na červenom pozadí. | **overené – hlavné logo** |
| `jr-tr.png` | 600×400, RGBA | Biely JR monogram bez nápisu | overené |
| `favicon-jr-300x300.png` | 300×300, RGBA | JR monogram sivo-červený (na svetlé pozadie) | overené (favicon) |

Plnofarebná verzia celého nápisu „JR Group" na svetlom pozadí na webe **nie je k dispozícii** – na svetlom pozadí preto logo vždy umiestňujeme na červenú plochu (#BD2428), tak ako na webe. SVG verzia na webe nie je; PNG má len 374 px na šírku, preto sa nesmie zväčšovať nad ~1× (v 1080p videu ho držíme do ~374 px šírky; pre väčšie použitie je potrebný originál od JR Group).

## Iné značky na webe – NEZAMIEŇAŤ
Uložené v `assets/branding/_other_brands_DO_NOT_USE_AS_JR_GROUP/`:
- **QI** (červené Q + modré i) – logo informačného systému QI (produkt), nie JR Group.
- **JR advanced** (sivo-červené JR + „advanced®") – samostatná značka/divízia, nie JR Group.

## Farby (z globálnych štýlov webu, Elementor)
| Rola | HEX |
|---|---|
| Primárna / akcent červená | `#BD2428` |
| Tmavá červená | `#9E0F12` |
| Jasná červená | `#D50003` |
| Text | `#2C2C2C` |
| Sivá | `#A3A1A1` |
| Svetlosivá | `#C0C1C2` |
| Svetlé pozadie | `#EAEDED` |
| Biela | `#FFFFFF` |
Hero sekcia webu: tmavé (takmer čierno-modré) pozadie so sieťou bodov a čiar, šikmý sivý delič.

## Typografia
- Písmo webu: **Poppins** (400 text, 500 akcent, 600 nadpisy) – overené z CSS.
- Poppins nie je v systéme; pridané cez npm `@fontsource/poppins` (licencia OFL) do `assets/graphics/fonts/` vrátane latin-ext (slovenská diakritika).

## Pravidlá používania loga (navrhnuté, neoficiálne)
1. Len originálne súbory vyššie; žiadne prekresľovanie, žiadna zmena proporcií/farieb.
2. Biele logo len na červenej (#BD2428/#9E0F12) alebo tmavej ploche.
3. Logo QI zobrazovať len ako logo produktu QI, vždy oddelene od JR Group.
4. Oficiálny brand manuál JR Group nebol nájdený → pravidlá sú **neoverené**.
