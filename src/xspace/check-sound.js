// Validátor zvukových událostí (N-202, zkušební): tvar sounds.json, klipy v assets, odkazy událostí na klipy a na
// vzdálenou verzi, kroky po povrchu a odkazy na události z prefabů (components.sound) a režimů zbraní (sounds).
// Kódy: sound.id, sound.file, sound.far, sound.range, sound.category, ref.clip, ref.sound, pack.missingFile.

import { FORMATS, SURFACES, SOUND_CATEGORIES, SOUND_EXTS, SOUND_ID } from './formats.js';
import { checkShape } from './check.js';

const ext = (f) => (typeof f === 'string' && f.includes('.') ? f.slice(f.lastIndexOf('.')).toLowerCase() : '');

/**
 * @param pack balík z loadPack nebo mergePacks; `sounds` = obsah sounds.json (u spojeného balíku sjednocený)
 * @param assetPaths cesty z assets manifestu hlavního balíku
 * @param external balík stojí na nenačtených balících z requires: neznámá událost je jen varování
 * @returns {{ events: Set<string>, clips: Set<string> }}
 */
export function checkSounds(pack, assetPaths, external, c) {
  const m = pack.manifest;
  const file = m?.sounds || 'sounds.json';
  const S = pack.sounds;
  const events = new Set();
  const clips = new Set();
  if (S && typeof S === 'object') {
    checkShape(FORMATS.sounds, S, file, c);
    const own = (id) => !pack.soundFrom || pack.soundFrom[id] === undefined || pack.soundFrom[id] === m?.id;
    for (const [id, clip] of Object.entries(S.clips && typeof S.clips === 'object' ? S.clips : {})) {
      clips.add(id);
      if (!SOUND_ID.test(id)) c.err('sound.id', `${file}.clips.${id}`, 'id klipu: malá písmena, číslice, podtržítko, části oddělené tečkou');
      if (!own(id) || typeof clip?.file !== 'string') continue;
      if (!SOUND_EXTS.includes(ext(clip.file))) c.err('sound.file', `${file}.clips.${id}.file`, `přípona „${ext(clip.file)}“; zvuk má být ${SOUND_EXTS.join(', ')}`);
      if (!assetPaths.has(clip.file)) c.err('ref.asset', `${file}.clips.${id}.file`, `soubor „${clip.file}“ není v seznamu assets manifestu (velikost, otisk, licence)`);
    }
    const all = S.events && typeof S.events === 'object' ? S.events : {};
    for (const id of Object.keys(all)) events.add(id);
    for (const [id, e] of Object.entries(all)) {
      const path = `${file}.events.${id}`;
      if (!SOUND_ID.test(id)) c.err('sound.id', path, 'id události: malá písmena, číslice, podtržítko, části oddělené tečkou');
      if (!e || typeof e !== 'object') continue;
      for (const k of Array.isArray(e.clips) ? e.clips : []) if (!clips.has(k)) c.err('ref.clip', `${path}.clips`, `klip „${k}“ neexistuje`);
      if (e.far !== undefined) {
        if (e.far === id || !events.has(e.far)) c.err('sound.far', `${path}.far`, e.far === id ? 'vzdálená verze nesmí být táž událost' : `událost „${e.far}“ neexistuje`);
        else if (all[e.far]?.far !== undefined) c.err('sound.far', `${path}.far`, `vzdálená verze „${e.far}“ má sama vzdálenou verzi; řetěz není dovolen`);
        if (e.farFrom === undefined) c.err('sound.far', `${path}.farFrom`, 'vzdálená verze potřebuje farFrom (od kolika metrů hraje)');
      }
      const cat = { ...(SOUND_CATEGORIES[e.category] || {}), ...(S.categories?.[e.category] || {}) };
      const ref = e.ref ?? cat.ref;
      const range = e.range ?? cat.range;
      if (Number.isFinite(ref) && Number.isFinite(range) && ref >= range * 0.7) c.err('sound.range', path, `plná hlasitost do ${ref} m, ale dozní už od ${+(range * 0.7).toFixed(2)} m (70 % dosahu ${range} m)`);
    }
    for (const k of Object.keys(S.categories && typeof S.categories === 'object' ? S.categories : {})) {
      if (!(k in SOUND_CATEGORIES)) c.err('sound.category', `${file}.categories.${k}`, `kategorie „${k}“ neexistuje (${Object.keys(SOUND_CATEGORIES).join(', ')})`);
    }
    for (const [surface, ev] of Object.entries(S.steps && typeof S.steps === 'object' ? S.steps : {})) {
      if (!SURFACES.includes(surface)) c.err('sound.category', `${file}.steps.${surface}`, `povrch „${surface}“ neexistuje (${SURFACES.join(', ')})`);
      if (!events.has(ev)) c.err('ref.sound', `${file}.steps.${surface}`, `událost „${ev}“ neexistuje`);
    }
  } else if (m?.sounds && S === null) c.err('pack.missingFile', 'pack.json.sounds', `soubor „${m.sounds}“ se nenačetl`);

  // odkazy na události: prefaby (components.sound) a zbraně (sounds); bez souboru zvuků jen varování
  const refer = (ev, where) => {
    if (typeof ev !== 'string' || events.has(ev)) return;
    if (!S || external) c.warn('ref.sound', where, `zvuková událost „${ev}“ ${S ? 'není v tomto balíku; očekává se v balíku z requires' : 'není definovaná (balík nemá sounds.json)'}`);
    else c.err('ref.sound', where, `zvuková událost „${ev}“ neexistuje`);
  };
  for (const { file: f, data, from } of pack.prefabs || []) {
    const snd = data?.components?.sound;
    if (from || !snd || typeof snd !== 'object') continue;
    refer(snd.loop, `${f}.components.sound.loop`);
    for (const [out, ev] of Object.entries(snd.events && typeof snd.events === 'object' ? snd.events : {})) refer(ev, `${f}.components.sound.events.${out}`);
  }
  for (const { file: f, data: w, from } of pack.weapons || []) {
    if (from || !w || typeof w !== 'object') continue;
    for (const mode of ['primary', 'alt']) {
      const snd = w[mode]?.sounds;
      if (snd && typeof snd === 'object') for (const [k, ev] of Object.entries(snd)) refer(ev, `${f}.${mode}.sounds.${k}`);
    }
  }
  return { events, clips };
}
