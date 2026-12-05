// xSpace: zkušební formát zvukových událostí (Z-2 ze soupisu Arény, N-202, D-061). Oddělený od formats.js kvůli mezi
// 600 řádků; formats.js ho vkládá do FORMATS a znovu vyváží jeho výčty. Model a výchozí hodnoty jsou z banky Arény v2
// (`arena2/src/audio/bank.js`, `assets/sfx/bank.json`): událost = několik klipů (varianta z „pytle“ bez opakování),
// rozptyl výšky a hlasitosti, útlum vzdáleností s dosahem, limity hlasů na událost, kategorii a celkem, cooldown s
// dávkou, smyčka, vzdálená verze. Výpočty jsou v sound.js (jedna pravda pro běh i nástroje).

import { str, num, int, bool, en, arr, map, obj, R } from './schema.js';

/**
 * Kategorie zvuků a jejich výchozí hodnoty (Aréna `CAT`): voices = nejvýš hlasů kategorie, priority 0–10 (vyšší
 * se krade později), send = podíl do dozvuku, ref = vzdálenost plné hlasitosti v m, rolloff = strmost útlumu,
 * range = dosah v m (za 70 % dosahu zvuk dozní do nuly). Balík je smí přepsat v `categories`.
 */
export const SOUND_CATEGORIES = {
  weapon: { voices: 10, priority: 7, send: 0.35, ref: 3, rolloff: 1, range: 60 },
  impact: { voices: 12, priority: 4, send: 0.9, ref: 3, rolloff: 1, range: 60 },
  explosion: { voices: 6, priority: 9, send: 1, ref: 8, rolloff: 0.6, range: 500 },
  prop: { voices: 10, priority: 4, send: 0.9, ref: 3, rolloff: 1, range: 60 },
  player: { voices: 4, priority: 8, send: 0.4, ref: 3, rolloff: 1, range: 40 },
  step: { voices: 6, priority: 2, send: 0.6, ref: 2, rolloff: 1.2, range: 30 },
  pickup: { voices: 3, priority: 6, send: 0.3, ref: 3, rolloff: 1, range: 30 },
  ui: { voices: 4, priority: 10, send: 0, ref: 3, rolloff: 1, range: 1e9 },
  creature: { voices: 12, priority: 5, send: 0.9, ref: 4, rolloff: 0.9, range: 80 },
  ambient: { voices: 4, priority: 1, send: 1, ref: 6, rolloff: 0.7, range: 45 },
};
/** Celkový strop hlasů a práh slyšitelnosti (Aréna MAXV 40, CULL −48 dB). */
export const SOUND_LIMITS = { voices: 40, cullDb: -48 };
/** Tvar id události a klipu: malá písmena, číslice, podtržítko, části oddělené tečkou (plasma.fire, step.stone.2). */
export const SOUND_ID = /^[a-z0-9_]+(\.[a-z0-9_]+)*$/;
/** Přípony zvukových souborů v assets. */
export const SOUND_EXTS = ['.ogg', '.opus', '.wav', '.mp3'];

const category = obj(
  {
    voices: int('nejvýš hlasů kategorie', { min: 1, max: 64 }),
    priority: int('priorita 0–10; při nedostatku hlasů se krade nejnižší', { min: 0, max: 10 }),
    send: num('podíl do dozvuku 0–1', { min: 0, max: 1 }),
    ref: num('vzdálenost plné hlasitosti, m', { min: 0.1, max: 100 }),
    rolloff: num('strmost útlumu za ref', { min: 0.05, max: 10 }),
    range: num('dosah, m; za 70 % dosahu zvuk dozní do nuly', { min: 1, max: 1e9 }),
  },
  'přepsání výchozích hodnot kategorie',
);

/** Druh souboru sounds; head a source dodá formats.js (společná hlavička a původ). */
export function soundFormats({ head, source }) {
  return {
    sounds: obj(
      {
        ...head('sounds'),
        source: R(source),
        voices: int(`nejvýš hlasů celkem; výchozí ${SOUND_LIMITS.voices}`, { min: 1, max: 128 }),
        categories: map(category, 'kategorie → přepsání výchozích hodnot (SOUND_CATEGORIES)'),
        clips: R(
          map(
            obj({
              file: R(str('cesta ke zvukovému souboru balíku (.ogg, .opus, .wav, .mp3); musí být v assets manifestu')),
              gain: num('úprava hlasitosti klipu, dB', { min: -60, max: 12 }),
            }),
            'id klipu → soubor',
          ),
        ),
        steps: map(str('id události kroku'), 'povrch materiálu (pole surface, SURFACES) → událost kroku po něm'),
        events: R(
          map(
            obj({
              category: R(en(Object.keys(SOUND_CATEGORIES), 'kategorie (limity hlasů, útlum, dozvuk)')),
              clips: R(arr(str('id klipu'), 'varianty; hraje se náhodně bez opakování („pytel“)', { minLen: 1, maxLen: 64 })),
              gain: num('hlasitost události, dB', { min: -60, max: 12 }),
              gainVar: num('náhodný rozptyl hlasitosti ±, dB', { min: 0, max: 24 }),
              pitchVar: num('náhodný rozptyl výšky ± (0,05 = ±5 % rychlosti přehrávání)', { min: 0, max: 0.5 }),
              voices: int('nejvýš hlasů této události; výchozí 4', { min: 1, max: 32 }),
              priority: int('priorita 0–10; výchozí z kategorie', { min: 0, max: 10 }),
              cooldown: num('nejkratší odstup přehrání, s', { min: 0, max: 10 }),
              burst: int('kolik přehrání smí v jednom cooldownu; výchozí 1', { min: 1, max: 16 }),
              ref: num('vzdálenost plné hlasitosti, m; výchozí z kategorie', { min: 0.1, max: 100 }),
              rolloff: num('strmost útlumu; výchozí z kategorie', { min: 0.05, max: 10 }),
              range: num('dosah, m; výchozí z kategorie', { min: 1, max: 1e9 }),
              send: num('podíl do dozvuku; výchozí z kategorie', { min: 0, max: 1 }),
              loop: bool('smyčka (hraje, dokud ji běh nezastaví)'),
              far: str('id vzdálené verze, která hraje místo této dál než farFrom'),
              farFrom: num('od jaké vzdálenosti hraje vzdálená verze, m', { min: 1, max: 1e4 }),
              duck: num('ztlumení ambience při přehrání, dB (výbuch)', { min: -40, max: 0 }),
            }),
            'id události (např. plasma.fire, step.stone) → událost',
          ),
        ),
      },
      'zvukové události balíku (sounds.json, zkušební, N-202)',
    ),
  };
}

