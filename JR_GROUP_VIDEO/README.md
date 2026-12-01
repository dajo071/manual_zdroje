# JR_GROUP_VIDEO – redizajn videa o elektronickej fakturácii

## Stav (2026-12-01): FÁZA 1 je zablokovaná – chýba pôvodné video
- Odkaz na Google Drive vracia **401 (vyžaduje prihlásenie)** – súbor nie je zdieľaný „každý s odkazom". Video nebolo stiahnuté, preto **neexistuje** prepis, scény ani `CONTENT_ANALYSIS.md`, `FACT_CHECK.md`, `VOICEOVER_SCRIPT.md`, `STORYBOARD.md`. Nič z obsahu videa nebolo vymyslené.
- FÁZA 2 (identita) – hotová pre web: `analysis/BRAND_GUIDE.md`, logo v `assets/branding/`. Fact-check čaká na obsah videa.
- FÁZA 4 (predbežne) – 3 štýlové návrhy úvodnej scény: `renders/previews/navrh_*.png` (zdroj: `production/scenes/prototypes/`). Používajú iba overené prvky (logo, farby, Poppins, názov témy, web). Scéna s vysvetlením procesu sa nedá robiť bez obsahu videa.

## Nástroje v prostredí (overené)
FFmpeg 6.1 (drawtext, subtitles/libass, xfade), Python 3.13 (numpy, Pillow), Node 22 + Playwright/Chromium (HTML→PNG snímky), Inter/DejaVu fonty + Poppins (npm). 4 CPU, 16 GB RAM, ~60 GB disk.
**Chýba:** Whisper/STT (modely sú na blokovanej doméne – treba overiť cez pip/npm), lokálne TTS (espeak a pod.), After Effects. TTS pre kvalitný slovenský hlas = externá služba (ElevenLabs a pod.) – vyžaduje API kľúč a poplatok → **iba so súhlasom používateľa**.
Sieť: povolené boli `drive.google.com`, `drive.usercontent.google.com`, `docs.google.com`, `jrgroup.eu` (pridané do Default prostredia).

## Štruktúra
Viď zadanie; priečinky `original/`, `assets/`, `analysis/`, `production/`, `renders/` sú založené.
