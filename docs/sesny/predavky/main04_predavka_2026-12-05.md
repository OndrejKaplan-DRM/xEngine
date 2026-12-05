# Předávka — xEngine, svodná sešna main 04 — 2026-12-05

*Předávka – část 1/3*

## 0. Hlavička
- **Projekt / pracovní linie:** xEngine (repo `OndrejKaplan-DRM/xEngine`), svodná sešna „main 04“ (základ, `main` = `zaklad-2` = `integrace-1`). Souběžně běží sešna A (běh, větev `sesna-a`) a sešna B (obsah a nástroje, větev `sesna-b`).
- **Rozsah sešny:** 2 dny práce v jednom chatu „Vyvoj xEngine main04 25_11_2026“: 25. 11. 2026 16:23 až 17:43 (den 1) a 5. 12. 2026 22:32 až asi 23:45 (den 2). 4 Ondřejovy vstupy (start, odpovědi AskUserQuestion 17:00, N-301 ve 22:32, pořadí a/b/c ve 22:41), 18 mých commitů na `main` (s touto předávkou 19) a k tomu `149976f` hlavní sešny STANDARDS, fáze 1–11.
- **Úplnost:** den 1 a začátek dne 2 jsou v kontextu jen jako souhrn po kompresi; ověřené z přepisu chatu (`read_conversation`, položky „(přepis)“) a z dokumentů v repu („(dok.)“). Ladění variant E1 až E7 světla je jen ze souhrnu („(ze souhrnu)“). Konec dne 2 (fáze 8 až 11) je v kontextu celý.
- **Navazuje na:** `docs/sesny/predavky/main03_predavka_2026-11-25.md` (main 03, 25. 11. 1:04).

## 1. Cíl, motivace, rámec
- **Původní zadání (doslovně, 25. 11. 16:23):** „Ahoj Kristíno, pokračujeme v vývoji vlastního enginu, "xEngine". Info máš v repu v Gitu a v příloze. Toto je svodná sešna. Dál máme paralelní sešnu A a paralelní sešnu B.“ + startovní prompt: „… Načti skilly `xengine` a `session-handoff`. Připoj repo `OndrejKaplan-DRM/xEngine` s právem zápisu a přečti celou předávku `docs/sesny/predavky/main03_predavka_2026-11-25.md`, potom `TODO.md`, `CLAUDE.md`, `docs/00_ZADANI.md`, `docs/STATE.md` a `docs/sesny/START_SVOD.md`. Před čímkoli dalším `git fetch`, hlavy větví a stav obou sešen … **Push větví `main`, `zaklad-2` a `integrace-1` ti povoluji. Projekt v claude.ai je plný: nic do něj nepiš, stav piš do repa a posílej mi soubory.** Řekni mi v 8 řádcích, kde jsme, a navrhni další krok.“ (přepis)
- **Proč:** svodná sešna drží základ (formát xSpace, `src/xspace`, `src/kernel`, zlatý vzorek, xView, testy `t*`, dokumenty `docs/0*.md`), rozhoduje návrhy sešen A a B, slučuje nanečisto a píše dodatky do jejich zadání. Úspěch = základ zelený, návrhy rozhodnuté s čísly, sešny vědí, co dál, Ondřej dostane krátký stav a soubor.
- **Omezení:** do `main` se nesloučí práce sešen bez Ondřejova slova; push jen `main`, `zaklad-2`, `integrace-1`; do projektu claude.ai nic nepsat; jen jeden prohlížeč naráz (2 jádra, 8 GB); výkon jen z T460; soubor do 600 řádků; zlatý vzorek mění jen svodná.
- **Jak se cíl posunul:** den 1 původně „8 řádků a další krok“ → Ondřej zvolil návrhy sešny B (N-015 → N-014 → rozdělit `formats.js` → N-012). Den 2: nejdřív N-301 (standardy), potom Ondřejovo pořadí „(a), poté (b), poté (c)“ = světlo zlatého vzorku, zvuk z Arény, tahle předávka.

## 2. Výchozí stav a vstupy
- **Den 1, 16:25 (přepis):** `main` = `zaklad-2` = `integrace-1` = `eceb67e` (znění 10 + předávka main 03), `npm test` na čistém klonu 357 kontrol, 0 selhalo. Sešna A stála na `17b8176` (25. 11. 0:02, základ znění 4), čekalo na ni pět dodatků (znění 6 až 10). Sešna B jela: `36653bc` (16:20), 373 prefabů kus po kuse, dům o 4 podlažích `house_1` (89 buněk, 1 099 entit, `kit_home` 147 kusů). Na svodnou čekaly 3 návrhy B: N-015, N-014, N-012 (N-013 sklo je pro A).
- **Den 2, 22:32 (dok.):** základ znění 11 (`1f2e623`); na větvi `standardy` ležel návrh N-301 (audit sw-standardy 1.2.0, commit `149976f` z 20:38, udělala ho hlavní sešna STANDARDS). Hlavy: `sesna-a` = `57d00a0` (27. 11., znění 11 sloučené, okolní světlo už dělí π a v testech má `AMBIENT_PI = true`), `sesna-b` = `d053856` (25. 11., znění 10 sloučené). Obě se od 27. 11. nehnuly (ověřeno `git ls-remote` ve 23:12).
- **Co jsme na začátku nevěděli:** že `house_1` sešny B má mezi dvěma buňkami nádvoří otevřenou stěnu bez portálu (zjistila T1f až ve sloučení nanečisto dne 2); že lampy 20 cd z N-105 shodí testy sešny A; že klipy kroku z vlastního generátoru přetékají (zjistila T1h).

## 3. Časová osa (vrstva 1 – chronologie)

### Fáze 1 — Navázání a stav (25. 11. 16:23–16:30)
- **Spouštěč:** start sešny (citace v oddílu 1).
- **Co jsem udělala (přepis):** klon, `git ls-remote`, fetch větví sešen, kontrola, že B nesáhla do cizích složek, `npm install`, `npm test` na čistém klonu, hlavičky návrhů B.
- **Výsledek:** stav v 8 bodech (16:25, citace v registru); návrh: „vyřídit návrhy B v pořadí N-015 → N-014 → rozdělit `formats.js` (588 řádků) → N-012“. Zvuk ani N-105 jsem tehdy nedoporučila: „Základ už má dva zkušební formáty, zbraně a texturu světla, které zatím nic v běhu nečte. Třetí formát by jen zvětšil dluh sešny A. N-105 navíc čeká na čísla jasu od A.“
- **AskUserQuestion (4 otázky):** další krok, co se sešnou A, „vnitřní kompartmentizace“ (dotaz sešny B), potvrzení bodů 6/ až 8/ zadání.

### Fáze 2 — Ondřejovy odpovědi a zpráva pro sešnu A (25. 11. 17:00–17:05)
- **Spouštěč:** odpovědi: „Návrhy B (Recommended)“, „Připrav zprávu pro A (Recommended)“, kompartmentizace „obojí“, body 6–8 „Potvrzuji, jak jsou“.
- **Co jsem udělala:** zapsala do `TODO.md` (Zodpovězeno 25. 11.) a do `00_ZADANI.md` (poznámka v oddílu B), commit `2707f6a` (17:02). Push tří větví naráz selhal („fatal error in commit_refs_rules“), po jedné prošel. Napsala jsem zprávu pro sešnu A (text k vložení, s větou o povolení pushe `sesna-a`; oprava stavu: A měla sloučené znění 4, ne 5). Sloučení `sesna-a` se zněním 10 nanečisto bez konfliktu.
- **Důsledek:** sešna A se po zprávě rozběhla a v 17:36 přešla na dělení okolního světla π (D-049).

### Fáze 3 — N-015, přehled xView (25. 11. 17:05–17:10)
- **Co jsem udělala:** kamera přehledu a půdorysu nad nejvyšší místo levelu, přepínač podlaží (buňky podle výšky podlahy, nové podlaží ≥ 2 m nad předchozím, řez rovinou 2 cm pod podlahou dalšího podlaží), `__xview.floors / floor / storey`; zkouška na `house_1` z worktree sešny B.
- **Výsledek:** xView 0.2 (`tools/xview/main.js`, 286 ř.), přehled `house_1` 3 → 85 odstínů, pět snímků xLabu bajtově stejných, T2 16 kontrol. D-056, commit `1d8ead0` (17:09).

### Fáze 4 — N-014, PVS do základu (25. 11. 17:10–17:14)
- **Co jsem udělala:** `levelPVS`, `portalSegment`, `visibleTris`, `VISIBLE_TRIS_LOW = 300000` ze `src/gen/pvs.js` sešny B beze změny výpočtu do `src/xspace/pvs.js` (198 ř.); `fitPVS` zůstává v generátoru. Test T1f s nezávislou kontrolou nadmnožiny náhodnými úsečkami proti kvádrům.
- **Výsledek:** T1f 19 kontrol; 171 000 úseček, 3 147 neprotne kvádr, 946 spojuje nesousední buňky, mimo PVS 0; `house_1` nejvýš 243 736 △ z `c_stair_01`. Rozpočet v `06_ROZPOCTY.md`: ≤ 300 tisíc △ z buňky podle PVS; prefab ≤ 1 500 △, sestava se sklem ≤ 3 000 △. D-057, commit `1766f03`.

### Fáze 5 — Rozdělení `formats.js` (25. 11. 17:14–17:15)
- `formats.js` 588 → 483 řádků (commit `467c4e4`; dnes 493): stavebnice popisu `schema.js` (21 ř.), zkušební zbraně `formats-weapon.js` (107 ř.). 31 exportů shodných (JSON) před a po, `02a_XSPACE_pole.md` beze změny.

### Fáze 6 — N-012, díly `lathe` a `rbox` (25. 11. 17:15–17:20)
- **Co jsem udělala:** `src/xspace/solids.js` (190 ř.: `latheMesh`, `rboxMesh`, `placeLathe`), dispatch v `geom.js` (`partMesh`, `partTris`), `STATIC_SHAPES` v `samples.js`, validátor `part.profile`, `part.radius`; navíc proti návrhu `axis` a `center` u lathe, `crease` jako pole indexů, `arc: [od, do]`, UV v metrech.
- **Výsledek:** síť bit po bitu jako xForge sešny B (52 případů), T1g 31 kontrol (uzavřené sítě, líc ven, objem válce = objem hranolu na 1e-9, rbox 108 / 300 / 588 / 972 △). D-058, commit `00cee81` (17:20).

### Fáze 7 — Regrese, nanečisto, dodatky znění 11, konec dne 1 (25. 11. 17:20–17:43)
- **Regrese na `main` `00cee81`:** 1 051 kontrol, 0 selhalo (základ 408, A 405 ve 26 sadách, B 201 v 7 sadách, A × B 37) (dok.).
- **Nanečisto** `main` `a599acb` + `sesna-a` `17b8176` + `sesna-b` `e37524b`: bez konfliktu; základ 411, A 430 / 29 sad, A × B 50, B 296 v 10 sadách s 1 selháním B-T5 (`house_1` se zapékal 82,4 s proti mezi 60 s; 180 072 vzorků; B sama 43,8–52,3 s; i `complex_7` 42,5 s proti 28,1 s, sandbox pomalejší). Nález: **B-T5 a B-T10 končí `finish();` bez `process.exit(...)`**, skupina B jejich selhání nepozná (dok.).
- Dodatky znění 11 pro A a B (`a599acb`), STATE znění 11 a TODO (`f98ab5b`), otázka na další krok (`1f2e623`, 17:43). Konec dne 1 se třemi volbami: „a) Okolní světlo zlatého vzorku vynásobit π a k tomu dodělat svítivosti (N-105) – doporučuju … b) Zvuk z Arény (Z-2). c) Předávka.“ (přepis)

### Fáze 8 — N-301, standardy (5. 12. 22:32–22:43)
- **Spouštěč (Ondřej, 22:32):** „Na větvi standardy leží návrh docs/navrhy/N-301-standardy.md (audit sw-standardy, STANDARDS 1.2.0). Rozhodni ho jako ostatní návrhy: co převezmeš do základu, co rozdáš sešně A (G4 kontrola WebGL 2, D4 ztráta kontextu, D2 test cyklu střídáním levelů) a co odložíš. Když přijmeš, slouč project.json a .std/ do základu a přidej do CLAUDE.md oddíl „Standardy“ … Licenci zatím neřeš, čeká na mě.“
- **Co jsem udělala:** skill `sw-standardy`, `add_repo` STANDARDS (push), klon `/home/claude/standards`; `main` rychlým posunem na `standardy`; `std session start` a `std check`; ověření nálezů na `main` i na `sesna-a` `57d00a0`; oprava **C3** v `src/kernel/store.js` (výchozí `localStorage` se čte uvnitř `try`; nový případ v T4, který se starým kódem selže); `docs/MAP.md` (149 souborů); `project.json` (modely, std 1.2.0, vlastníci → D-059); výjimky E5 a F4 do 30. 6. 2027; oddíl **Standardy** v `CLAUDE.md` (deník do STANDARDS **spojením řádků**, ne přepsáním); D-059, rozhodnutí v souboru N-301, řada „Návrhy zvenku (301+)“ v README návrhů; dodatky znění 12 pro A (G4, D4, D2, B2) a B; podněty do STANDARDS.
- **Výsledek:** S2 splněná, křivka 85 / 88 / 95 % proti cíli 25 / 50 / 75 %, průměr 0,89 → 0,92, ráčna bez regrese; regrese na `49bcd77` 1 052 kontrol, 0 selhalo (základ 409, A 405 / 26 sad, B 201 / 7, A × B 37; 22:38–22:42); push `main` = `zaklad-2` = `integrace-1` = `4db993b`; STANDARDS `7613bf4` (podněty, deník, `global.md`) (ze souhrnu).

### Fáze 9 — (a) Okolní světlo × π a N-105 (5. 12. 22:41–23:12)
- **Spouštěč (Ondřej, 22:41, uprostřed práce):** „Chci -> (a), poté (b), poté (c), tedy nakonec /session-handoff“.
- **Co jsem udělala:** `env.ambient` zlatého vzorku × π; xView `AmbientLight` síla π → 1; N-105 varianta 3. Ladění osmi variant E1 až E8 skriptem `/home/claude/scr/jas.cjs` (snímky z enginu sešny A ve worktree `/home/claude/wt_m`, větev `jas-zkouska`: start s lampou, start se zhasnutou lampou, chodba, laboratoř, hala; průměrná luma, p95, přepálené ≥ 245, černé ≤ 8) a `variant.py` (ze souhrnu). První commit `63b7f86` (22:47: lampy 20 cd, bez pevných světel v místě lamp, chodba a laboratoř 8 cd) shodil ve zkoušce E6 testy sešny A `a_18` (světlo startu dveřmi) a `a_26` (hala bez lamp tmavší než polovina) → `6c6ec88` (23:00): `l_start` 6 cd u dveří [2,5; 2,7; 1,2], lampy 30 cd, hala beze změny (= E8). Současně pravidlo validátoru **`level.openFace`** (T1f ve sloučení nanečisto našla v `house_1` 50 úseček mimo PVS, první `c_yard_12 → c_yard_11`).
- **Výsledek (jas, luma z 255, před → E8):** start s lampou 169,5 → 128,4; start, lampa zhasnutá 87,6 → 55,9; chodba 169,6 → 121,0; laboratoř 210,2 → 162,3; hala 154,3 → 153,6; přepálených nejvýš 1,7 % (výpočet z uložených PNG v `/home/claude/out/jas_*`).
- **Sloučení nanečisto z14** (23:00, `main` `6c6ec88` + A + B, `AMBIENT_PI = false`): A selhala ve 2 kontrolách „snímek ze startu odpovídá xView“ (rozdíl 37,65, jas xView 43,5 × xLab 81,0) a „pohled start s prefaby“ (38,45). **Příčina nebyla v datech:** `npm test` skončil na T1f za 4 s dřív než `build`, `dist/xview.html` zůstal z 22:57. Skript skupin dostal vlastní krok `npm run build` a v **z15** (23:13–23:25) prošla A celá: 510 kontrol ve 35 sadách, 0 selhalo (`a_12` rozdíl 1,31, jas 80,4 × 81,0).

### Fáze 10 — (b) Zvuk z Arény, Z-2 (5. 12. asi 23:00–23:13; část kódu vznikla během čekání na testy (a), ze souhrnu)
- **Co jsem udělala:** zkušební druh `sounds` (`src/xspace/formats-sound.js`), načtení a spojení balíků (`load.js`: `sounds`, `soundFrom`, `pack.dupeSound`), validátor `check-sound.js`, výpočty `sound.js` přepsané z banky Arény (`/home/claude/arena/arena2/src/audio/bank.js`, repo `OndrejKaplan-DRM/arena` `a04e8c0`), zvuky zlatého vzorku `tools/golden/sounds.mjs` (deterministické WAV), `primary.sounds.fire` pušky, manifest `sounds`. Test **T1h** (47 kontrol) našel dvě chyby: přebuzené klipy kroku (špička 32 767 → normalizace na 0,89 v generátoru) a ztracený `source` po spojení balíků (hlavní balík dává `source` a `voices`). Commity `4de1d89` (23:09) a `80b881c` (23:13; D-060 až D-062, N-202, kontrakty, architektura).
- **Výsledek:** `xspace-check packs/golden --strict` 0 / 0; `test:node` zelený; T1h 47 / 0.

### Fáze 11 — Dokumenty, regrese, předávka (5. 12. 23:13–)
- Dodatky znění 13 (A: `AMBIENT_PI = false`, A-6 zvuk za běhu s tabulkou „Hotovo, když“; B: oprava generátoru domu, předvolby × π, B-1 převodník banky Arény), N-105 „proveden“, README návrhů (N-202), `START_SVOD` body 6 a 6a, `TODO.md`, deník `.std/journal.jsonl` (6 záznamů), STATE znění 13; commit `293cdc9` (23:29). Regrese na samotném `main` z16 a tahle předávka.
*Předávka – část 2/3*

## 4. Zvraty a přehodnocení
| # | Původně | Nově | Proč | Kdo / fáze |
|---|---|---|---|---|
| 1 | Další krok základu: zvuk z Arény nebo N-105 (otázka z main 03) | návrhy sešny B (N-015 → N-014 → `formats.js` → N-012) | sešna A tehdy nic ze zkušebních formátů nečetla; třetí formát by zvětšil její dluh | moje doporučení, Ondřej 25. 11. 17:00 / fáze 1–2 |
| 2 | Sešna A má sloučené znění 5 základu | znění 4 (znění 5 bylo sloučení její práce do základu) | oprava mého stavu z 16:25 | já / fáze 2 |
| 3 | Push tří větví jedním příkazem | `main` samotná, potom `zaklad-2` a `integrace-1` | „fatal error in commit_refs_rules“ (už podruhé, 25. 11. 17:01 i 17:02) | fáze 2 |
| 4 | Deník standardů do STANDARDS kopírovat (přepsat) | **spojit řádky** (`awk '!s[$0]++'`) | tři větve (svodná, A, B) mají každá své řádky; přepsání z jedné smaže ostatní | já / fáze 8 (podnět do STANDARDS) |
| 5 | Výjimka E5 „fokus ukazuje Shell“ | „plátno hry se ovládá zámkem kurzoru, ne přechodem Tab“ | první znění tvrdilo neověřenou věc | já / fáze 8 |
| 6 | N-105: lampy 20 cd, žádné pevné světlo v místě lampy (`63b7f86`) | lampy 30 cd, `l_start` slabě (6 cd) u dveří, hala beze změny (`6c6ec88`) | E6 shodila `a_18` (světlo startu dveřmi) a `a_26` (hala bez lamp < ½ s lampami) | fáze 9 |
| 7 | Rozdíl xView × xLab v z14 = chyba světla v datech nebo v xView | stará `dist/xview.html` ze sloučení nanečisto | `npm test` skončil na T1f dřív než build | fáze 9 |
| 8 | „`level.openFace` jen u `house_1`“ | v `house_1` jedna dvojice, ale generátor domu ji dělá u **všech 50** domů testu B | test B „dům: validátor bez chyb“ hlásí `{"level.openFace":50}` | fáze 9–11 |
| 9 | Validátor v prohlížeči u `complex_7`, `complex_21`, `catacombs_3` má vlastní chybu | je to tatáž chyba `house_1`: xView validuje celý balík | čtení `test/b_t4_levely.cjs` | fáze 11 |
| 10 | Klipy kroku zlatého vzorku hotové | přebuzené (špička 32 767) → normalizace špičky na 0,89 | T1h | fáze 10 |
| 11 | `mergePacks`: `source` zvuků z prvního balíku | z hlavního balíku (spojuje se poslední) | po spojení chyběl `source` → `shape.required` | fáze 10 |

## 5. Osoby a obsazení
| Kdo | Role | Vztah k věci | Co řekl / rozhodl / chce | Jak s ním jednat |
|---|---|---|---|---|
| Ondřej Kaplan | zadavatel, vlastník všech rep | rozhoduje kroky základu, slučování vln, licenci | 25. 11.: návrhy B, zpráva pro A, kompartmentizace obojí, body 6–8 potvrzené; 5. 12.: N-301 rozhodnout, licenci neřešit; pořadí (a) → (b) → (c); „Projekt v claude.ai je plný: nic do něj nepiš“ | česky, tykat, stručně, čísla jen změřená, volby a/b/c; #SPM (bez lichocení, rozporovat) |
| Sešna A | běh (`src/render`, `world`, `play`, `app`, `phys`, `test/a_*`) | `sesna-a` `57d00a0` (27. 11.), od té doby stojí | na ni čeká dodatek 12 (G4, D4, D2, B2) a 13 (`AMBIENT_PI = false`, A-6 zvuk), dřívější A3.1 zbraně, N-010, kostra v kroku, textura světla | dodatky v `START_A.md`; zprávu k vložení napíše svodná, když Ondřej chce |
| Sešna B | obsah a nástroje (`src/gen`, `tools/forge|bake|searcher|designer`, `packs/*` kromě golden, `test/b_*`) | `sesna-b` `d053856` (25. 11.) | ptala se na „vnitřní kompartmentizaci“ (Ondřej: obojí); čeká ji dodatek 13 (oprava `level.openFace` v generátoru domu, předvolby × π, B-1 banka Arény) | dodatky v `START_B.md` |
| Hlavní sešna STANDARDS | ladí skill `sw-standardy` a repo STANDARDS | udělala audit a větev `standardy` (`149976f`) | podněty z xEngine jí jdou přes `denik/podnety/xengine.md` | do jejích souborů nezasahovat (jen `denik/`) |

## 6. Rozhodnutí (platná)
- **D-056** N-015 přijat a proveden: xView 0.2, kamera nad nejvyšším místem, přepínač podlaží s řezem — já po Ondřejově volbě „Návrhy B“ — 25. 11., fáze 3.
- **D-057** N-014 přijat: PVS v základu (`pvs.js`), rozpočet ≤ 300 tisíc △ z buňky podle PVS, nezávislá kontrola nadmnožiny v T1f; zkouška horní a dolní meze pro sešnu A (dodatek znění 11) — 25. 11., fáze 4.
- **D-058** N-012 přijat: díly `lathe` a `rbox`, síť bit po bitu jako xForge, pevné díly nesou vzorky světla, `axis` a `center` navíc — 25. 11., fáze 6.
- `formats.js` rozdělen (`schema.js`, `formats-weapon.js`), navenek beze změny — 25. 11., fáze 5.
- Kompartmentizace = obojí (přihrádky a police + kresba dřeva); body 6/ až 8/ zadání potvrzené beze změny — Ondřej, AskUserQuestion 25. 11. 17:00.
- **D-059** N-301 přijat po částech: do základu `project.json`, `.std/`, oprava C3, `docs/MAP.md`, oddíl Standardy v `CLAUDE.md`; sešně A G4, D4, D2, B2; výjimky E5 a F4 do 30. 6. 2027; odloženo F2, F3 (příští `?bench`), licence H1 a I2 (Ondřej), H4, I5 — já na Ondřejovo zadání 5. 12. 22:32, fáze 8.
- **D-060** světlo zlatého vzorku: ambient × π, N-105 varianta 3 (hodnoty v registru) — Ondřej „(a)“ 22:41, fáze 9.
- **D-061** zvukové události (Z-2, N-202) ke zkoušce: zkušební druh `sounds`, vzorce v `sound.js`, validátor, dvě události ve zlatém vzorku; zmrazí se po zkoušce A-6 a B-1 — Ondřej „(b)“, fáze 10.
- **D-062** `level.openFace` je chyba validátoru — já, fáze 9.
- Stálé pravidlo z `CLAUDE.md`: na konci sešny deník do `STANDARDS/denik/journal/xengine.jsonl` spojením řádků, `digest --global`, push do STANDARDS, „neptej se“ — D-059.

## 7. Slepé uličky a zamítnuté varianty
- **N-105 bod 1 (expozice 0,6 → 0,25):** zamítnuto; ztmaví i halu a dvojí světlo v datech zůstane (D-060).
- **N-105 bod 2 (všechny svítivosti / 2,5):** zamítnuto; neřeší dvojí osvětlení téhož místa (D-060).
- **Lampy 20 cd a odebrané `l_start` (E6, commit `63b7f86`):** shodilo `a_18` a `a_26` sešny A; poučení: data zlatého vzorku jsou zároveň testovací scéna sešny A, každou změnu světla zkoušet nanečisto s její větví.
- **Push tří větví jedním příkazem:** server ho odmítá (`commit_refs_rules`); vždy `main` zvlášť.
- **Kopie deníku přepsáním:** smaže řádky jiných větví; spojovat řádky.
- **Zvuky jako součást prefabu nebo zbraně, Web Audio v základu, `bank.json` Arény beze změny:** zamítnuto v D-061 (sdílené události, běh patří A, zkratky polí `v`, `vj`, `pj`, `cd`, `maxD` nejsou čitelná data).
- **`level.openFace` jako varování nebo otevřená stěna brát jako portál:** zamítnuto v D-062.
- **API Shellu pro hlášku G4:** odloženo (předčasné pro jednu hlášku), hláška vlastním prvkem stránky v `src/app` sešny A.
- **Úprava běžícího skriptu `run_groups.sh`:** bash čte skript po částech; z14 neskončil řádkem KONEC. Kopie pod novým jménem (`run_groups2.sh`).

## 8. Registr faktů
| Kategorie | Položka | Hodnota (přesně) | Zdroj | Jistota |
|---|---|---|---|---|
| repo | xEngine | `https://github.com/OndrejKaplan-DRM/xEngine.git`, klon `/home/claude/xengine` | git | 5/5 |
| repo | STANDARDS | `OndrejKaplan-DRM/STANDARDS`, klon `/home/claude/standards`, std 1.2.0 | git | 5/5 |
| repo | Aréna | `OndrejKaplan-DRM/arena`, `a04e8c0` („docs: stav v11 (v2.9 stabilní demo)“), klon `/home/claude/arena` | git | 5/5 |
| větve | základ na začátku dne 1 | `eceb67e` (znění 10) | přepis | 5/5 |
| větve | základ na konci dne 1 | `1f2e623` (znění 11) | git | 5/5 |
| větve | větev `standardy` | `149976f` (5. 12. 20:38) | git | 5/5 |
| větve | základ po N-301 | `4db993b` (znění 12, pushnuto) | git | 5/5 |
| větve | `main` = `zaklad-2` = `integrace-1` na konci | pushnuté 5. 12. po 23:35 (`d7fe46c` znění 13, `f742ef5` předávka, poslední commit je oprava předávky); hlavu ukáže `git ls-remote` | git | 5/5 |
| větve | sešna A | `57d00a0` (27. 11.; „Stav: znění 11, N-014 (test:a 510, npm test 408, test:axb 37)“) | `git ls-remote` 23:12 | 5/5 |
| větve | sešna B | `d053856` (25. 11.; B_STAV kroky 27 a 28) | `git ls-remote` 23:12 | 5/5 |
| větve | worktree nanečisto | `/home/claude/wt_m`, větev `jas-zkouska` = `59937c3` (`80b881c` + A + B + `AMBIENT_PI = false`); nikdy nepushnuto, na konci sešny smazáno | git | 5/5 |
| čísla | stav 16:25 | `npm test` 357 / 0; B: 373 prefabů, `house_1` 89 buněk, 1 099 entit, `kit_home` 147 kusů | přepis | 5/5 |
| čísla | regrese `main` `00cee81` (25. 11.) | 1 051 / 0 (základ 408, A 405 / 26 sad, B 201 / 7, A × B 37) | dok. STATE 11 | 5/5 |
| čísla | nanečisto 25. 11. | základ 411, A 430 / 29, A × B 50, B 296 / 10 s 1 selháním (B-T5 `house_1` 82,4 s, 180 072 vzorků) | dok. | 5/5 |
| čísla | N-014 T1f | 171 000 úseček, 3 147 volných, 946 mezi nesousedními, mimo PVS 0; `house_1` max 243 736 △ (`c_stair_01`) | dok. | 5/5 |
| čísla | N-012 | 52 případů bit po bitu; rbox 108 / 300 / 588 / 972 △; T1g 31 | dok. | 5/5 |
| čísla | N-301 `std check` | S2 splněná; křivka 85 / 88 / 95 % (cíl 25 / 50 / 75); průměr 0,89 → 0,92; MAP 149 souborů; T4 47 | dok. D-059 | 5/5 |
| čísla | regrese `main` `49bcd77` (5. 12. 22:38–22:42) | 1 052 / 0 (základ 409, A 405 / 26, B 201 / 7, A × B 37) | dok. STATE 12 | 5/5 |
| světlo | ambient zlatého vzorku | `[0.06, 0.065, 0.08]` → `[0.1885, 0.2042, 0.2513]`; expozice 0,6; mlha `[0.02, 0.02, 0.03]`, hustota 0,004 | `make.mjs` | 5/5 |
| světlo | lampa `lamp_ceiling_01` | 60 → 30 cd, dosah 12 m, `on: false` | `make.mjs` | 5/5 |
| světlo | `l_start` | `[3, 2.7, 3]` 12 cd → `[2.5, 2.7, 1.2]` 6 cd, dosah 9 | `make.mjs` | 5/5 |
| světlo | `l_corr_1`, `l_corr_2` | `[3, 2.7, -2.5]`, `[3, 2.7, -6.5]`; 20 → 8 cd, dosah 8 | `make.mjs` | 5/5 |
| světlo | `l_lab_1`, `l_lab_2` | `[6.5, 2.8, -5.2]`, `[10, 2.8, -5.2]`; 30 → 8 cd (COOL), dosah 9 | `make.mjs` | 5/5 |
| světlo | `l_store`, `l_hall_1..4` | 10 cd beze změny; 4 × 140 cd beze změny | `make.mjs` | 5/5 |
| světlo | jas N-105 podle sešny A (22. 11.) | start s lampou 170, chodba 179, laboratoř 217, hala 162; bez lamp start 86 | N-105 | 5/5 |
| světlo | jas před → E8 (luma, swiftshader) | start s lampou 169,5 → 128,4 (p95 216 → 181); start zhasnuto 87,6 → 55,9 (p95 178 → 107); chodba 169,6 → 121,0; laboratoř 210,2 → 162,3; hala 154,3 → 153,6; přepálených ≤ 1,7 % | výpočet z `/home/claude/out/jas_*.png` | 5/5 |
| nanečisto | z14 (23:00, `7b0a533`) | A 2 falešná selhání (stará `xview.html`: rozdíl 37,65 a 38,45; jas 43,5 × 81,0) | log | 5/5 |
| nanečisto | z15 (23:13–23:25, `59937c3`) | A 510 / 0 ve 35 sadách (`a_12` rozdíl 1,31, jas 80,4 × 81,0; `a_14` 1,87 / 1,08 / 0,46); základ 459 / 1 (T1f `house_1`); B 289 / 8 (8 z 10 sad prošlo); A × B 49 / 1 | log | 5/5 |
| nanečisto | časy B v z15 | zapečení `house_1` 61,7 s (z13 63,6 s, z14 71,0 s) při 207 307 vzorcích; generování domu nejhůř 1 209,3 ms (medián 347,1; z13 751,0; z14 996,4) | log | 5/5 |
| openFace | nález | `levels/house_1.json.cells[99]`: `c_yard_11` × `c_yard_12`, stěna 79,12 m², portály 0 m²; T1f: 60 000 úseček, 2 699 volných, 1 091 mezi nesousedními, 50 mimo PVS | log | 5/5 |
| zvuk | banka Arény | 150 událostí, 545 klipů, 84 balíčků CC0, Ogg Opus 1 549 723 B; pole `c`, `clips`, `v`, `vj`, `pj`, `max`, `cd`, `pri`, `send`, `maxD`, `loop`, `burst`, `duck`, `roll`, `far`, `farD`, `ref`; klip `{o, n, d, s}` | `bank.json` | 5/5 |
| zvuk | meze | `MAXV` 40, `CULL` 0,004 (≈ −48 dB), propust `max(900, 20000·e^(−d/45))` Hz, dosah ×1,6 při prioritě ≥ 8, dozvívání od 70 % dosahu | `bank.js` ř. 28–29, 130–147 | 5/5 |
| zvuk | kategorie (hlasy, priorita, send, ref, rolloff, dosah) | weapon 10/7/0,35/3/1/60; impact 12/4/0,9/3/1/60; explosion 6/9/1/8/0,6/500; prop 10/4/0,9/3/1/60; player 4/8/0,4/3/1/40; step 6/2/0,6/2/1,2/30; pickup 3/6/0,3/3/1/30; ui 4/10/0/3/1/1e9; creature 12/5/0,9/4/0,9/80; ambient 4/1/1/6/0,7/45 | `bank.js` ř. 17–26 | 5/5 |
| zvuk | zlatý vzorek | `plasma.fire`: weapon, 3 klipy (f0 1 100 / 1 180 / 1 040 Hz, 0,22 s), gain −8, gainVar 1,5, pitchVar 0,05, voices 4; `step.stone`: step, 4 klipy (propust 1 800 / 2 400 / 1 500 / 2 100 Hz, 0,11 s), gain 0, gainVar 2, pitchVar 0,06, voices 2, cooldown 0,12; kroky `concrete`, `stone`, `tile`; WAV 22 050 Hz 16 b mono, 3 × 9 746 B + 4 × 4 896 B, licence `own` | `sounds.mjs`, `sounds.json` | 5/5 |
| testy | základ na `main` 5. 12. 23:29 | 457 / 0: T0 41, T1 156, T1b 14, T1c 27, T1d 31, T1e 16, T1f 19, T1g 31, T1h 47, T4 47, T2 16, T3 12 | log z16 | 5/5 |
| soubory | délky | `formats.js` 493, `validate.js` 375, `geom.js` 503, `make.mjs` 489, `formats-sound.js` 93, `sound.js` 110, `check-sound.js` 78, `sounds.mjs` 96, `t1h_sound.mjs` 217 | `wc -l` | 5/5 |
| proces | push | `git -c push.negotiate=true push -q https://github.com/OndrejKaplan-DRM/xEngine.git main`, potom `main:refs/heads/zaklad-2 main:refs/heads/integrace-1`, ověřit `git ls-remote` | zkušenost | 5/5 |
| proces | commit | `-c user.name="Kristína (Claude)" -c user.email="noreply@anthropic.com"`, na konci `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` a `Claude-Session: https://claude.ai/code/session_011CupjVyt4r5sHp4PTAhkfX` | systém | 5/5 |
| proces | skripty sandboxu | `/home/claude/scr/run_groups2.sh <strom> <štítek>` (stav do `/home/claude/log/<štítek>_status.txt`), `jas.cjs`, `variant.py`, `openface.mjs`, `leak.mjs`, `iso_shot.cjs`, `floor_shot.cjs`, `cmp_lathe.mjs` | jen v kontejneru – po sešně ztraceno | 5/5 |
*Předávka – část 3/3*

## 9. Tematický přehled (vrstva 2 – podle témat)

### Návrhy sešny B N-015, N-014, N-012 (den 1)
- **Stav:** všechny přijaté a v základu (D-056 až D-058), znění 11. Oddíl „Rozhodnutí“ v souborech N-012, N-014 a N-015 na větvi `sesna-b` se doplní až při sloučení vlny (`START_SVOD` bod 4d).
- **Cesta:** Ondřej 17:00 zvolil návrhy B před zvukem a N-105. Kód PVS a lathe/rbox převzat beze změny výpočtu a ověřen nezávisle (náhodné úsečky, bit po bitu proti xForge).
- **Otevřené:** sešna A má udělat zkoušku horní a dolní meze PVS (dodatek 11); sešna B má importovat PVS ze základu a přepnout xForge na `lathe` / `rbox`.

### Standardy STANDARDS, N-301 (den 2)
- **Stav:** přijato po částech (D-059), S2 splněná, průměr 0,92; ráčna 23:34 bez regrese, základna přijata, mapa 153 souborů.
- **Cesta:** audit hlavní sešny STANDARDS → nálezy ověřené v kódu `main` i `sesna-a` → C3 opraven s testem, který starý kód shodí → rozdělení podle vlastníků (G4, D4, D2, B2 sešně A).
- **Otevřené:** licence (Ondřej, TODO řádek 1); F2 a F3 z příštího `?bench` na T460 (TODO řádek 2); G4, D4, D2, B2 u sešny A; 4 podněty v `STANDARDS/denik/podnety/xengine.md` (F4 meze z `project.json`, F4 podle necommitovaného `dist/`, F3 hledá i v `.std/`, deník spojením řádků) čekají na hlavní sešnu STANDARDS.

### Světlo zlatého vzorku, D-049 / N-105 / D-060 (den 2, a)
- **Stav:** v základu (znění 13). Ve sloučení nanečisto s kódem A `57d00a0` a `AMBIENT_PI = false` prošla celá skupina A (510). Na samotném `main` padá 5 kontrol A (stará kopie kódu A bez dělení π), přechodně.
- **Cesta:** D-049 (24. 11.) řekla, že `env.ambient` je osvětlení E a běh ho dělí π; sešna A to udělala 25. 11. v 17:36; svodná teď data × π. N-105 (22. 11., A: xLab přesvícený, jas 162–217) varianta 3 laděná v osmi krocích proti testům A.
- **Otevřené:** sešna A po sloučení přepne `AMBIENT_PI`; hvězda na stropě od `l_start` 0,3 m pod stropem (vlastnost světla po vrcholech, vyřeší textura světla N-110); předvolby generátoru B × π.

### `level.openFace`, D-062 (den 2)
- **Stav:** pravidlo v `validate.js` (smyčka dvojic buněk, plocha společné stěny proti ploše portálů, tolerance 1e-3 m²), mutace v T1. Ve všech balících jediný nález: `house_1`.
- **Cesta:** T1f (nezávislá kontrola nadmnožiny PVS z 25. 11.) ve sloučení nanečisto našla 50 úseček mimo PVS → příčina otevřená stěna 79,12 m² mezi `c_yard_11` a `c_yard_12` → pravidlo, aby to chytil i validátor a generátor B.
- **Otevřené:** sešna B opraví generátor domu (všech 50 domů v jejím testu má nález). Do té doby padá B-T4, test domu, `xspace-check packs/gen_demo --strict` a `test:axb` (hned na validátoru, další kroky A × B se nespustí; ve z15 jsem je pustila ručně: `t5_axb_view` 12 / 0).

### Zvukové události Z-2, N-202 / D-061 (den 2, b)
- **Stav:** zkušební formát v základu, vzorce, validátor, dvě události ve zlatém vzorku, T1h 47. Engine je zatím nepřehrává (A-6), banka Arény není převedená (B-1).
- **Cesta:** soupis převzetí z Arény (`docs/prevzeti/ARENA.md`: Z-2, A-6, B-1; pořadí 3) → formát s čitelnými jmény polí (převodní tabulka v N-202) → výpočty z `bank.js` bez Web Audio a bez `Math.random` → test proti doslovnému přepisu.
- **Otevřené:** A-6 (tabulka „Hotovo, když“ v dodatku 13 `START_A.md`), B-1 (převodník do `packs/sfx_arena`, 150 událostí, 545 klipů, CC0 z `CREDITS.md`), potom zmrazit (D-030). Kroky po povrchu jsou v Aréně v kódu (`audio.js`), B je doplní do `steps`.

### Sloučení nanečisto a regrese (průběžně)
- **Stav:** poslední nanečisto z15 (`59937c3`): A 510 / 0, základ 459 / 1, B 289 / 8, A × B 49 / 1; `main` z16: základ 457 / 0, A 400 / 5, B 201 / 0, A × B 37 / 0.
- **Otevřené:** sloučení vlny (A a B do základu) jen na Ondřejovo slovo; časové meze testů B (zapečení `house_1` 61,7–82,4 s proti 60 s, generování domu nejhůř 751–1 209 ms proti 1 s) jsou v sandboxu nestabilní.

## 10. Co rezonovalo
- Ondřej volí rychle z nabídnutých možností (AskUserQuestion, „Chci -> (a), poté (b), poté (c)“); doporučenou volbu označenou „Recommended“ vzal dvakrát.
- Chce stav v repu, ne v projektu claude.ai („Projekt v claude.ai je plný: nic do něj nepiš, stav piš do repa a posílej mi soubory“).
- Licenci si nechává („Licenci zatím neřeš, čeká na mě“).
- Předávka je pro něj samostatný krok, který si sám objednává („tedy nakonec /session-handoff“).
- Makra (#…) v sešně nepoužil.

## 11. Výstupy a kde jsou
- **Repo xEngine, `main` = `zaklad-2` = `integrace-1`:** `d7fe46c` (znění 13, pushnuto 5. 12. 23:35), potom `f742ef5` (předávka, konec deníku standardů) a oprava předávky; STANDARDS `1dc900b` (deník, `global.md`) a `2d3824a` (lekce o řetězu testů).
- Dokumenty: `docs/STATE.md` (znění 11, 12, 13), `docs/DECISIONS.md` (D-056 až D-062), `docs/navrhy/N-202-zvukove-udalosti.md` (nový), `N-105-xlab-je-presviceny.md` (proveden), `N-301-standardy.md` (rozhodnutí), `docs/navrhy/README.md`, `docs/02_KONTRAKTY.md` (openFace, oddíl Zkušební: zvukové události), `docs/01_ARCHITEKTURA.md` (moduly zvuku, T1b až T1h), `docs/06_ROZPOCTY.md` (PVS), `docs/sesny/START_A.md` a `START_B.md` (dodatky 11, 12, 13), `docs/sesny/START_SVOD.md` (body 4d, 4e, 6, 6a), `TODO.md`, `CLAUDE.md` (oddíl Standardy), `project.json`, `.std/`, `docs/MAP.md`.
- Kód: `src/xspace/pvs.js`, `solids.js`, `schema.js`, `formats-weapon.js`, `formats-sound.js`, `sound.js`, `check-sound.js`, `load.js`, `validate.js`, `formats.js`, `index.js`, `src/kernel/store.js`, `tools/xview/main.js`, `tools/golden/make.mjs`, `tools/golden/sounds.mjs`, `packs/golden` (vč. `sounds.json`, `sounds/*.wav`); testy `t1f_pvs.mjs`, `t1g_solids.mjs`, `t1h_sound.mjs`, `t1_xspace.mjs`, `t2_xview.cjs`, `t4_shell_nastaveni.mjs`.
- Předávka: `docs/sesny/predavky/main04_predavka_2026-12-05.md` (doslovná kopie tohoto textu) a soubor poslaný do chatu.
- STANDARDS: `denik/podnety/xengine.md`, `denik/journal/xengine.jsonl`, `denik/global.md` (push na konci sešny).
- **Jen v kontejneru – po sešně ztraceno:** skripty `/home/claude/scr/*` (`jas.cjs` měření jasu, `variant.py` varianty světla, `run_groups.sh` / `run_groups2.sh`, `openface.mjs`, `leak.mjs`, `iso_shot.cjs`, `floor_shot.cjs`, `cmp_lathe.mjs`), snímky `/home/claude/out/` (`jas_pred_*`, `jas_E1..E8_*`, `house_montage.png`, `a12_cmp.png`), logy `/home/claude/log/`. Worktree `/home/claude/wt_m` (větev `jas-zkouska`) je smazaný. Čísla z nich jsou přepsaná v `STATE.md`, D-060 a v této předávce.

## 12. Ověřeno / neověřeno
- **Ověřeno:** základ na `main` 457 / 0 (z16); nanečisto A 510 / 0 s novým světlem (z15); `xspace-check packs/golden --strict` 0 / 0; T1h vzorce proti `bank.js` (rozdíl 0); C3 test selže se starým `store.js`; T1f nadmnožina na datech B (selže jen `house_1`, příčina známá); `std check --ratchet` bez regrese; push ověřen `git ls-remote`.
- **Neověřeno / limity:** jas je ze softwarového vykreslování (swiftshader), poměrný, ne z T460; zvuk se zatím nikde nepřehrává (běh A-6 neexistuje), WAV klipy jsem neslyšela, jen zkontrolovala hlavičku, délku a špičku; časové meze B kolísají se zátěží sandboxu; sešny A a B dodatky 12 a 13 ještě nečetly; skupina A na `main` je přechodně červená.

## 13. Rozpracované, čeká na koho, otevřené otázky
| Co | Stav | Čeká na | Od |
|---|---|---|---|
| Licence projektu (H1, I2) | otevřené | Ondřej | 5. 12. |
| `?bench` na T460: p95, volání, trojúhelníky (F2, F3) | otevřené | Ondřej | 5. 12. |
| Sloučit `zaklad-2`, `AMBIENT_PI = false`, G4, D4, D2, B2, A-6 zvuk, dřív A3.1 zbraně, N-010, kostra v kroku, textura světla | nezačato (A stojí od 27. 11.) | sešna A | 25. 11. / 5. 12. |
| Oprava `level.openFace` v generátoru domu, předvolby × π, B-1 banka Arény, B3.1 puška, zkouška textury na `complex_7`, B-T5 / B-T10 `process.exit`, časové meze | nezačato (B stojí od 25. 11.) | sešna B | 25. 11. / 5. 12. |
| Sloučení vlny (A a B do základu), aby skupina A na `main` byla zelená | čeká | Ondřejovo slovo | 5. 12. |
| Zmrazit zkušební zbraně (N-201) a zvuky (N-202) | po zkouškách | sešny A a B | 25. 11. / 5. 12. |
| `rig.noSpeed` (N-103), pole N-006 (D-030), zkoušky Shellu, xBench strop, `REQUIREMENTS.md`, `05_PARITA_2003.md`, úprava skillu `xengine` | fronta svodné | svodná | starší |
- **Otázky pro Ondřeje:** (1) sloučit vlnu teď, nebo počkat, až A a B dožene znění 13? (2) má svodná napsat zprávy k vložení do sešen A a B (dodatky 12 a 13)? (3) licence.

## 14. Pasti a know-how
- **Push:** tři refy jedním příkazem → „fatal error in commit_refs_rules“; `main` zvlášť, potom `zaklad-2` a `integrace-1`.
- **Sloučení nanečisto:** `npm test` se zastaví na prvním selhání (`&&`), takže po selhání T1f se nespustí T1g, T1h, T4, kontrola dokumentu, build ani T2 a T3; `dist/xview.html` zůstane starý a `a_12` / `a_14` hlásí falešný rozdíl. Skript skupin má vlastní `npm run build`; zbytek základu pusť ručně. Totéž `test:axb`: po selhání `t5_axb.mjs` se nesestaví `xlab_gen` ani nespustí `t5_axb_view`.
- **Běžící bash skript neupravovat** (čte se po částech); kopie pod novým jménem.
- **Jeden prohlížeč naráz:** dne 2 jsem jednou pustila `a_26` souběžně s `test:b` (porušení pravidla); Node testy souběžně snese, ale časové meze B pak padají.
- **Data zlatého vzorku jsou testovací scéna sešny A:** každou změnu světla nebo prefabu zkoušet nanečisto s `sesna-a`; testy A mají relativní meze (`a_18`, `a_26`).
- **xView validuje celý balík:** jedna chyba v jednom levelu shodí „validátor v prohlížeči“ u všech levelů balíku (B-T4).
- **`AmbientLight` v three.js:** příspěvek = albedo × barva × síla / π; data E a síla 1 = totéž co dřív 0,06 a síla π.
- **`id()` ve schématu nepouští tečky:** id zvuků (`plasma.fire`) kontroluje regex `SOUND_ID`.
- **Zbraň má zvuky v režimu** (`primary.sounds`, `alt.sounds`), ne nahoře.
- **Komentář `//` na konci řádku v generovaném `make.mjs`** spolkl zbytek řádku (syntax error); komentář na vlastní řádek.
- **`mergePacks` spojuje závislosti první a hlavní balík poslední:** co má dát hlavní balík (původ, celkové hlasy), nastavuj při `!from`.
- **Deník STANDARDS:** spojovat řádky (`awk '!s[$0]++' cíl zdroj`), ne přepsat; ve STANDARDS měnit jen `denik/`; `git pull --rebase` před pushem.
- **Regex `budget|rozpoč` v kontrole F3** najde slovo v `.std/waivers.json` (podnět).

## 15. Navázání
- **Další krok:** podle Ondřeje: buď zprávy pro sešny A a B (dodatky 12 a 13), nebo sloučení vlny. Svodná sama nemá co slučovat, dokud se A ani B nehnou.
- **Skilly k načtení:** `xengine` (role, pravidla, pasti), `session-handoff` (navázání), `sw-standardy` (deník, ráčna, konec sešny).
- **Startovní prompt pro novou sešnu (ke zkopírování):**
  > Jsi svodná sešna projektu xEngine („main 05“), navazuješ na „main 04“. Načti skilly `xengine`, `session-handoff` a `sw-standardy`. Připoj repo `OndrejKaplan-DRM/xEngine` s právem zápisu a repo `OndrejKaplan-DRM/STANDARDS` (push) a přečti celou předávku `docs/sesny/predavky/main04_predavka_2026-12-05.md`, potom `TODO.md`, `CLAUDE.md` (oddíl Standardy), `docs/00_ZADANI.md`, `docs/STATE.md` (znění 13) a `docs/sesny/START_SVOD.md`. Před čímkoli dalším `git fetch`, hlavy větví a stav obou sešen (`git show origin/sesna-a:TODO.md`, `origin/sesna-b:TODO.md`). Push větví `main`, `zaklad-2` a `integrace-1` ti povoluji. Projekt v claude.ai je plný: nic do něj nepiš, stav piš do repa a posílej mi soubory. Řekni mi v 8 řádcích, kde jsme, a navrhni další krok.
