// Výpočty zvukových událostí (N-202): jedna pravda pro běh (sešna A, A-6), nástroje a testy. Vzorce jsou z banky
// Arény v2 (`arena2/src/audio/bank.js`), bez Web Audio a bez Math.random: náhodu dodá volající (rngNext jádra),
// čas je čas simulace. Hlasitost v dB, zisk lineární.

import { SOUND_CATEGORIES, SOUND_LIMITS } from './formats-sound.js';

/** dB → lineární zisk. */
export const dbToGain = (db) => Math.pow(10, db / 20);

/** Hodnoty události doplněné z kategorie (výchozí SOUND_CATEGORIES, přepsání z bank.categories). */
export function soundSettings(bank, event) {
  const cat = { ...(SOUND_CATEGORIES[event.category] || SOUND_CATEGORIES.impact), ...(bank?.categories?.[event.category] || {}) };
  return {
    category: event.category,
    gain: event.gain ?? 0,
    gainVar: event.gainVar ?? 0,
    pitchVar: event.pitchVar ?? 0,
    voices: event.voices ?? 4,
    priority: event.priority ?? cat.priority,
    cooldown: event.cooldown ?? 0,
    burst: event.burst ?? 1,
    ref: event.ref ?? cat.ref,
    rolloff: event.rolloff ?? cat.rolloff,
    range: event.range ?? cat.range,
    send: event.send ?? cat.send,
    categoryVoices: cat.voices,
    loop: Boolean(event.loop),
  };
}

/** Vzdálená verze: jméno události, která hraje na vzdálenost d (far, je-li d > farFrom). */
export function soundResolve(bank, name, d) {
  const e = bank?.events?.[name];
  if (!e) return null;
  if (e.far && d > e.farFrom && bank.events[e.far]) return e.far;
  return name;
}

/**
 * Útlum vzdáleností (Aréna): do ref plná hlasitost, dál ref / (ref + rolloff × (d − ref)); od 70 % dosahu lineárně
 * do nuly na dosahu. Priorita ≥ 8 (hráč, výbuch, rozhraní) má dosah 1,6×.
 */
export function soundAttenuation(s, d) {
  let att = d > s.ref ? s.ref / (s.ref + s.rolloff * (d - s.ref)) : 1;
  const range = s.range * (s.priority >= 8 ? 1.6 : 1);
  if (d > range * 0.7) att *= Math.max(0, 1 - (d - range * 0.7) / (range * 0.3));
  return att;
}

/** Mez dolní propusti podle vzdálenosti (vzduch), Hz; ≥ 16 000 = bez filtru. */
export const soundCutoff = (d) => Math.max(900, 20000 * Math.exp(-d / 45));

/**
 * Výsledný zisk a rychlost přehrání. rnd() vrací [0, 1) (rngNext jádra). Pod prahem SOUND_LIMITS.cullDb vrací
 * gain 0 (nehraje se vůbec, nezabírá hlas).
 */
export function soundLevel(s, d, rnd, clipGainDb = 0) {
  const g = dbToGain(s.gain + clipGainDb + (rnd() * 2 - 1) * s.gainVar) * soundAttenuation(s, d);
  const rate = 1 + (rnd() * 2 - 1) * s.pitchVar;
  return { gain: g < dbToGain(SOUND_LIMITS.cullDb) ? 0 : g, rate };
}

/**
 * Varianta z „pytle“ bez opakování: zamíchá indexy 0…n−1, bere od konce; nový pytel nezačne klipem, kterým starý
 * skončil. state = { bag: [], last: −1 } se drží na událost.
 */
export function soundPick(state, n, rnd) {
  if (n <= 0) return -1;
  if (!state.bag || !state.bag.length) {
    const b = Array.from({ length: n }, (_, k) => k);
    for (let k = b.length - 1; k > 0; k--) {
      const j = Math.floor(rnd() * (k + 1));
      [b[k], b[j]] = [b[j], b[k]];
    }
    if (b.length > 1 && b[b.length - 1] === state.last) [b[0], b[b.length - 1]] = [b[b.length - 1], b[0]];
    state.bag = b;
  }
  state.last = state.bag.pop();
  return state.last;
}

/**
 * Cooldown s dávkou: true = smí hrát. state = { t: −∞, n: 0 } na událost, now = čas simulace v s.
 */
export function soundCooldown(state, now, cooldown, burst = 1) {
  if (!cooldown) return true;
  if (now - state.t < cooldown) {
    if (state.n >= burst) return false;
    state.n++;
    return true;
  }
  state.t = now;
  state.n = 1;
  return true;
}

/**
 * Místo pro nový hlas v rozsahu (událost, kategorie, celek). voices = hrající hlasy { priority, level, t0 } v tom
 * rozsahu. Vrací { ok: true } (je místo), { ok: true, victim } (ukrást victim: nejnižší priorita → nejtišší → nejstarší),
 * nebo { ok: false } (nový je méně důležitý než všechny hrající, zahodit).
 */
export function soundRoom(voices, limit, priority, level) {
  if (voices.length < limit) return { ok: true };
  let victim = null;
  for (const v of voices) {
    if (!victim || v.priority < victim.priority || (v.priority === victim.priority && (v.level < victim.level * 0.9 || (Math.abs(v.level - victim.level) <= victim.level * 0.1 && v.t0 < victim.t0)))) victim = v;
  }
  if (victim.priority > priority || (victim.priority === priority && victim.level > level * 1.5)) return { ok: false };
  return { ok: true, victim };
}
