# N-202: Zvukové události (Z-2 ze soupisu Arény)

Sešna: svodná · Datum: 2026-12-05 · Stav: přijatý ke zkoušce (D-061)

Svodná sešna čísluje své návrhy od 201. Jako N-201 je tento zároveň zadáním zkoušky: formát je v základu jako **zkušební** (pole se smějí po zkoušce změnit bez zachování zpětné slučitelnosti), zlatý vzorek nese dvě události, sešny A a B na nich zkusí celou cestu. Po zkoušce se formát zmrazí (D-030) a z oddílu „Zkušební“ v `02_KONTRAKTY.md` se přesune mezi závazné.

## Co potřebuju

Zvuk jako data xSpace: zbraň vystřelí, krok po kameni zní jinak než po dřevě, výbuch je slyšet daleko a dusí ambienci, smyčka stroje hraje, dokud entita existuje. Hodnoty, kategorie a vzorce z banky Arény v2 (`docs/prevzeti/ARENA.md`, Z-2, A-6, B-1).

## Proč to bez toho nejde

Formát dosud znal jen odkazy na „id zvuku“ (`components.sound` prefabu, `sounds` režimu zbraně), ale ne zvuk sám. Aréna má banku hotovou (150 událostí, 545 klipů CC0 z 84 balíčků, Ogg Opus 1 549 723 B), jenže jako jeden soubor s posuny do blobu a se zkratkami polí, kterým bez kódu `bank.js` nikdo nerozumí.

## Návrh

### Soubor balíku

| Soubor | Druh (`kind`) | Manifest | Obsah |
|---|---|---|---|
| `sounds.json` | `sounds` | `sounds: "sounds.json"` | klipy, události, kroky po povrchu, přepis kategorií |

Každý klip je samostatný soubor v `assets` manifestu (velikost, SHA-256, licence, autor, zdroj), stejně jako textury. Přípony `.ogg`, `.opus`, `.wav`, `.mp3`.

### Pole a jejich původ v Aréně

| xSpace | Aréna (`bank.json`) | Význam |
|---|---|---|
| `clips.<id>.file` | `clips.<id>.o`, `n` (posun v `bank.b64`) | soubor klipu v balíku |
| `clips.<id>.gain` | — | úprava hlasitosti klipu, dB |
| `events.<id>.category` | `c` | kategorie (`weapon`, `impact`, `explosion`, `prop`, `player`, `step`, `pickup`, `ui`, `creature`, `ambient`; Aréna `amb`) |
| `clips` | `clips` | varianty, hrají z „pytle“ bez opakování |
| `gain`, `gainVar` | `v`, `vj` | hlasitost a její rozptyl ±, dB |
| `pitchVar` | `pj` | rozptyl rychlosti přehrávání ± |
| `voices` | `max` | nejvýš hlasů události (výchozí 4) |
| `priority` | `pri` | 0–10, výchozí z kategorie |
| `cooldown`, `burst` | `cd`, `burst` | nejkratší odstup a kolik přehrání smí v něm |
| `ref`, `rolloff`, `range` | `ref`, `roll`, `maxD` | plná hlasitost do `ref`, dál `ref / (ref + rolloff · (d − ref))`, od 70 % dosahu lineárně do nuly |
| `send` | `send` | podíl do dozvuku |
| `loop` | `loop` | smyčka |
| `far`, `farFrom` | `far`, `farD` | vzdálená verze od dané vzdálenosti |
| `duck` | `duck` | ztlumení ambience, dB |
| `steps.<povrch>` | (v kódu `audio.js`) | krok po povrchu materiálu (`SURFACES`) |
| `categories.<k>` | `CAT` v kódu | přepis výchozích hodnot kategorie |
| `voices` (celkem) | `MAXV` 40 | strop hlasů |

### Výpočty

Jen `src/xspace/sound.js`, bez Web Audio a bez `Math.random`: `soundSettings` (událost doplněná z kategorie), `soundResolve` (vzdálená verze), `soundAttenuation` (útlum; priorita ≥ 8 má dosah 1,6×), `soundCutoff` (dolní propust `max(900, 20000 · e^(−d/45))` Hz), `soundLevel` (zisk a rychlost; pod −48 dB zisk 0 = nehraje a nezabírá hlas), `soundPick` (pytel), `soundCooldown`, `soundRoom` (krádež hlasu: nejnižší priorita → nejtišší → nejstarší; nový méně důležitý se zahodí). Náhodu `rnd()` dodá volající (`rngNext` jádra), čas je čas simulace.

### Validátor

`src/xspace/check-sound.js`: `sound.id` (tvar id), `sound.file` (přípona), `ref.asset` (klip mimo assets), `ref.clip`, `sound.far` (na sebe, chybí `farFrom`, řetěz), `sound.range` (`ref` ≥ 70 % dosahu), `sound.category` (neznámá kategorie nebo povrch), `ref.sound` (odkaz z prefabu, zbraně nebo kroku; balík bez `sounds.json` a balík s nenačtenými `requires` jen varování), `pack.missingFile`, při spojení balíků `pack.dupeSound`.

## Zkouška

1. **Svodná (hotovo 5. 12. 2026):** formát, vzorce, validátor, zlatý vzorek `plasma.fire` (3 varianty, kategorie `weapon`, −8 dB) a `step.stone` (4 varianty, kroky po `concrete`, `stone`, `tile`, cooldown 0,12 s); klipy jsou deterministické WAV 22 050 Hz z `tools/golden/sounds.mjs`; T1h.
2. **Sešna A (A-6):** systém zvuku v `src/play` nebo `src/app` nad Web Audio, který volá jen funkce `sound.js`; výstřel z události `weapon:fired`, kroky podle povrchu pod hráčem, smyčky a výstupy z `components.sound`, dozvuk podle objemu buňky; test: zvuky zlatého vzorku hrají, limity hlasů a mez slyšitelnosti platí, žádný `Math.random`.
3. **Sešna B (B-1):** převodník banky Arény (`bank.json` + `bank.b64`, `CREDITS.md`) na balík se `sounds.json` a klipem na soubor v assets (Ogg Opus beze změny bajtů, licence CC0 a autor z kreditů u každého klipu).
4. Po zkoušce A i B svodná formát zmrazí nebo upraví.

## Dopad

Nový zkušební druh a pole `sounds` v manifestu. Balík bez `sounds` se nemění. Zlatý vzorek má 7 klipů (3 × 9 746 B a 4 × 4 896 B) a `primary.sounds.fire` pušky.

## Rozhodnutí

**Přijato ke zkoušce** (svodná sešna, 5. 12. 2026, D-061).
