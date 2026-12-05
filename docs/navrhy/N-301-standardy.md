# N-301: Standardy STANDARDS pro xEngine (audit sw-standardy)

Sešna: mimo sešny (audit sw-standardy, Kristína, na Ondřejovo zadání 2026-12-05) · Datum: 2026-12-05 · Stav: **přijat po částech (D-059, 5. 12. 2026)**

Řada 301+ je pro návrhy zvenku (audit, nástroje mimo sešny), aby se nesrazila s A (101+), B (001+) a svodnou (201+).

## Co potřebuju
Aby svodná sešna rozhodla, které nálezy auditu sw-standardy převezme, a rozdala opravy vlastníkům oblastí.

## Proč
Ondřej zavádí jednotné standardy pro své projekty (repo `OndrejKaplan-DRM/STANDARDS`, skill sw-standardy). xEngine byl první
reálný projekt, na kterém se kontroly kalibrovaly. **Etapu S2 splňuje** (křivka 77/85/95 % proti cíli 25/50/75 %, průměr
0,90). Zbývá několik skutečných nálezů, každý ověřený čtením kódu, ne jen podle čísla.

Na větvi `standardy` jsou **jen nové soubory**: `project.json`, `.std/` (deník, základna, výjimky) a tento návrh. Do oblastí
základu ani sešen se nezapisovalo.

## Nálezy a návrh (podle vlastníka)

| # | Nález (standard) | Kde | Vlastník | Návrh |
|---|---|---|---|---|
| 1 | Bez kontroly WebGL 2 před vytvořením rendereru: bez WebGL 2 výjimka a prázdná stránka (G4) | `src/render/render.js:30` | A (hláška: Shell = svodná) | Před `createRender` `document.createElement('canvas').getContext('webgl2')`; když `null`, hláška Shellu „Prohlížeč nemá WebGL 2 …“ místo výjimky. |
| 2 | Ztráta WebGL kontextu se neobsluhuje (D4; na S2 jen informace) | `makeRenderer` v `src/render/render.js` | A | `webglcontextlost` → `preventDefault()`, pauza, hláška; `webglcontextrestored` → three.js obnoví textury a geometrie, **ne obsah render targetů** (zkušenost FireLab D-057). Posluchač na každé nové plátno (přepnutí vyhlazování vyrábí nové). Stránku po ztrátě nenačítat sama. |
| 3 | `createStore(prefix, backend = globalThis.localStorage)`: výchozí parametr se vyhodnotí **mimo `try`**; v izolovaném iframu (artefakt) čtení `localStorage` hází `SecurityError` a Shell nenaběhne (C3) | `src/kernel/store.js:5` | svodná | `createStore(prefix, backend)` a uvnitř `try { const b = backend ?? globalThis.localStorage; … ls = b; }`. Test T4 rozšířit o případ „čtení úložiště hází“. |
| 4 | Test cyklu chybí (D2) | — | A | Přirozený cyklus je střídání levelů: level 1 → 2 → 1 × 5, pak `renderer.info.memory` (geometrie, textury) a počet těles v Rapieru zpátky na výchozí hodnotu. Únik při přepnutí levelu se jinak projeví až po hodině hraní. |
| 5 | p95 času snímku na T460 není zapsané (F2) | `?bench` | Ondřej (měření) | Při příštím měření `?bench` na `xlab_gen` zapsat p95 (`std.py attest F2 <ms> --note "T460, level N"`). F3 ukazuje jen procesor. |
| 6 | Licence projektu chybí (H1, I2) | kořen | Ondřej | Rozhodnout licenci (STANDARDS má MIT). Bez ní nikdo jiný nesmí kód použít. |
| 7 | Mapa pokrývá 74 % zdrojových souborů (B3) | `docs/` | svodná | `python3 STANDARDS/scripts/std.py map .` vygeneruje `docs/MAP.md` (soubor, řádky, účel z prvního komentáře); doplnit odkaz do tabulky v `CLAUDE.md`. |
| 8 | Dlouhé funkce (B2): `src/world/entities.js:48` 169 ř., `src/play/player.js:170` 141 ř. | | A | Nízká priorita; při příští úpravě rozdělit na pojmenované kroky. |
| 9 | `outline:none` na plátně (E5; na S2 jen informace) | `src/app/index.html:10–11` | A | U plátna hry je to obhajitelné: navrhuji výjimku s datem, ne opravu. |

## Deník vedle DECISIONS.md (volitelné)
`docs/DECISIONS.md` zůstává pravdou rozhodnutí. `.std/journal.jsonl` je na pokusy, neúspěchy s podmínkou návratu
(`revisit`: verze knihovny, prohlížeč, datum) a cenu v minutách. Tři sešny do něj mohou zapisovat souběžně:
`.std/.gitattributes` nastavuje `merge=union`, takže sloučení větví spojí řádky bez konfliktu.

## Co se ve standardech změnilo díky xEngine
- Ořez dt přes `Math.min(…, maxFrame)` a strop kroků kontrola dřív nepoznala (falešný poplach, opraveno ve sw-standardy 1.1).
- Záznam verzí v `docs/STATE.md` se počítá jako changelog (`project.json` → `std.changelog`).
- `std.py init --minimal`: pro repa s vlastníky oblastí mění jen `project.json` a `.std/`.

## Rozhodnutí
Svodná sešna main 04, 5. 12. 2026 (Ondřej: „Rozhodni ho jako ostatní návrhy … Licenci zatím neřeš“), D-059. Nálezy jsem
ověřila v kódu `main` i na `sesna-a` `57d00a0` (A od auditu pokročila; G4, D4, D2 a E5 tam platí dál).

| # | Rozhodnutí |
|---|---|
| 1 G4 | **Sešna A.** Kontrola WebGL 2 před `new THREE.WebGLRenderer` (na `sesna-a` `src/render/render.js:20`). Hlášku ukáže vlastním prvkem stránky (`src/app`); API Shellu pro jednu hlášku zatím nepřidávám. |
| 2 D4 | **Sešna A.** `webglcontextlost` / `webglcontextrestored` podle návrhu; pozor na `render.js:429`, kde se při přepnutí vyhlazování záměrně ztrácí kontext starého plátna (`WEBGL_lose_context`): posluchač patří jen na aktuální plátno. |
| 3 C3 | **Přijato a provedeno v základu:** `createStore(prefix, backend)`, výchozí `localStorage` se čte uvnitř `try`, `null` = bez trvalého úložiště. T4: nový případ (čtení `localStorage` hází) se starým kódem selže, s novým projde. |
| 4 D2 | **Sešna A.** Test cyklu střídáním levelů (1 → 2 → 1 pětkrát; `renderer.info.memory` a počet těles v Rapieru zpátky na výchozí), výsledek `std attest D2`. |
| 5 F2 | **Odloženo** do příštího `?bench` na T460 (Ondřej): běh z 25. 11. měl chybu měření (N-011, 30 snímků/s), neatestuji ho. Totéž F3 (volání a trojúhelníky na T460). |
| 6 H1, I2 | **Odloženo**, licence čeká na Ondřeje. Brána H1 je proto na S2 jen částečně splněná. |
| 7 B3 | **Přijato a provedeno:** `docs/MAP.md` (149 souborů), odkaz v tabulce `CLAUDE.md`; po každém sloučení vygenerovat znovu. |
| 8 B2 | **Sešna A**, nízká priorita: `instantiate` v `src/world/entities.js` (na `sesna-a` 190 řádků) rozdělit při příští úpravě. |
| 9 E5 | **Výjimka** do 30. 6. 2027 (plátno hry se ovládá zámkem kurzoru). |
| navíc F4 | **Výjimka** do 30. 6. 2027: D-054 povoluje hru do 80 MB jako jeden HTML; kontrola F4 má mez 30 MB a meze z `project.json` nečte (podnět ve STANDARDS). |

Deník: `project.json`, `.std/` a oddíl Standardy v `CLAUDE.md` jsou v základu. Deník se do STANDARDS přenáší
**spojením řádků**, ne přepsáním, protože sešny A, B a svodná píšou každá na své větvi.
