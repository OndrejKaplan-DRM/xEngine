// T1h: zvukové události (N-202, D-061, zkušební formát). Zlatý vzorek má soubor zvuků bez nálezů a platné WAV
// klipy v assets; validátor chytí chybná data; vzorce src/xspace/sound.js dávají totéž co banka Arény v2
// (útlum, propust, mez slyšitelnosti, pytel variant, cooldown s dávkou, krádež hlasů); spojení balíků.

import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { checkPackDir } from '../tools/lib/read-pack.mjs';
import * as X from '../src/xspace/index.js';
import { mergePacks } from '../src/xspace/load.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'packs/golden');
const { pack, res } = await checkPackDir(dir);

let pass = 0;
let fail = 0;
function ok(cond, name, detail = '') {
  if (cond) pass++;
  else fail++;
  console.log(`${cond ? '  ok  ' : 'CHYBA '} ${name}${detail ? '  [' + detail + ']' : ''}`);
}
const clone = (x) => JSON.parse(JSON.stringify(x));
const codes = (r) => [...r.errors, ...r.warnings].map((x) => x.code);
const errCodes = (r) => r.errors.map((x) => x.code);
/** Deterministická náhoda [0, 1) (stejný generátor jako tools/golden/sounds.mjs, jen pro test). */
function lcg(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// ---- 1. zlatý vzorek -------------------------------------------------------------------
const S = pack.sounds;
ok(res.ok && res.errors.length === 0, 'zlatý vzorek se zvuky projde validátorem', res.errors.slice(0, 2).map((e) => e.code + ' ' + e.path).join(' | '));
ok(S && S.kind === 'sounds' && Object.keys(S.events).length === res.stats.soundEvents && res.stats.soundEvents >= 2, 'soubor zvuků načten, počet událostí ve statistice sedí', `${res.stats.soundEvents} událostí, ${Object.keys(S?.clips || {}).length} klipů`);
const wpn = pack.weapons.find((w) => w.data?.primary?.sounds);
ok(wpn && S.events[wpn.data.primary.sounds.fire], 'zbraň zlatého vzorku odkazuje na existující událost výstřelu', wpn ? wpn.data.primary.sounds.fire : 'žádná zbraň se zvukem');
ok(Object.values(S.steps).every((e) => S.events[e]) && Object.keys(S.steps).every((k) => X.SURFACES.includes(k)), 'kroky: povrch z SURFACES → existující událost', Object.entries(S.steps).map(([k, v]) => `${k}→${v}`).join(', '));

// WAV: hlavička RIFF/WAVE, PCM, mono, 16 bitů, délka dat = velikost souboru − 44; soubor je v assets s licencí
const assets = new Map(pack.manifest.assets.map((a) => [a.path, a]));
let wavBad = [];
let wavInfo = '';
for (const [id, clip] of Object.entries(S.clips)) {
  const a = assets.get(clip.file);
  const b = await readFile(path.join(dir, clip.file));
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const tag = (o) => String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);
  const fmt = { pcm: dv.getUint16(20, true), ch: dv.getUint16(22, true), rate: dv.getUint32(24, true), bits: dv.getUint16(34, true), data: dv.getUint32(40, true) };
  const good = tag(0) === 'RIFF' && tag(8) === 'WAVE' && tag(12) === 'fmt ' && tag(36) === 'data' && fmt.pcm === 1 && fmt.ch === 1 && fmt.bits === 16 && fmt.data === b.length - 44 && dv.getUint32(4, true) === b.length - 8;
  // vzorky nejsou ticho ani přebuzené (špička pod plným rozsahem)
  let peak = 0;
  for (let o = 44; o < b.length; o += 2) peak = Math.max(peak, Math.abs(dv.getInt16(o, true)));
  if (!good || !a || !a.license || peak < 1000 || peak >= 32767) wavBad.push(`${id}: ${good ? '' : 'hlavička '}${a ? '' : 'není v assets '}${peak < 1000 ? 'ticho ' : ''}${peak >= 32767 ? 'přebuzeno' : ''}`);
  wavInfo = `${fmt.rate} Hz, ${fmt.bits} b, ${(fmt.data / 2 / fmt.rate).toFixed(2)} s, špička ${peak}`;
}
ok(wavBad.length === 0, 'klipy zlatého vzorku jsou platné WAV (PCM, mono, 16 b) v assets s licencí, nejsou ticho ani přebuzené', wavBad.join(' | ') || `${Object.keys(S.clips).length} klipů, poslední ${wavInfo}`);

// ---- 2. validátor chytí chybná data -----------------------------------------------------
/** mut(p): mutace kopie balíku; čeká se kód v chybách (warn = jen ve varováních, ne v chybách). */
function expect(name, code, mut, warn = false) {
  const m = clone(pack);
  mut(m);
  const r = X.validatePack(m);
  const found = warn ? codes(r).includes(code) && !errCodes(r).includes(code) : errCodes(r).includes(code);
  ok(found, `validátor chytí: ${name}`, found ? code : `čekáno ${code}${warn ? ' (varování)' : ''}, nalezeno: ${codes(r).join(' ') || 'nic'}`);
}
const ev0 = Object.keys(pack.sounds.events)[0];
const clip0 = Object.keys(pack.sounds.clips)[0];
expect('id klipu s velkým písmenem', 'sound.id', (m) => { m.sounds.clips.Plasma = { file: m.sounds.clips[clip0].file }; });
expect('id události s mezerou', 'sound.id', (m) => { m.sounds.events['plasma fire'] = clone(m.sounds.events[ev0]); });
expect('klip s příponou, která není zvuk', 'sound.file', (m) => { m.sounds.clips[clip0].file = 'sounds/x.txt'; });
expect('klip mimo seznam assets', 'ref.asset', (m) => { m.sounds.clips[clip0].file = 'sounds/nic.wav'; });
expect('událost s neexistujícím klipem', 'ref.clip', (m) => { m.sounds.events[ev0].clips.push('nic.1'); });
expect('vzdálená verze odkazuje sama na sebe', 'sound.far', (m) => { Object.assign(m.sounds.events[ev0], { far: ev0, farFrom: 20 }); });
expect('vzdálená verze bez farFrom', 'sound.far', (m) => { m.sounds.events.daleko = clone(m.sounds.events[ev0]); m.sounds.events[ev0].far = 'daleko'; });
expect('řetěz vzdálených verzí', 'sound.far', (m) => {
  m.sounds.events.d1 = clone(m.sounds.events[ev0]);
  m.sounds.events.d2 = clone(m.sounds.events[ev0]);
  Object.assign(m.sounds.events[ev0], { far: 'd1', farFrom: 20 });
  Object.assign(m.sounds.events.d1, { far: 'd2', farFrom: 40 });
});
expect('plná hlasitost dál než začátek dozvívání (ref ≥ 70 % dosahu)', 'sound.range', (m) => { Object.assign(m.sounds.events[ev0], { ref: 30, range: 40 }); });
expect('neznámá kategorie v přepisu kategorií', 'sound.category', (m) => { m.sounds.categories = { hudba: { voices: 2 } }; });
expect('krok na neznámém povrchu', 'sound.category', (m) => { m.sounds.steps.lava = ev0; });
expect('krok odkazuje na neexistující událost', 'ref.sound', (m) => { m.sounds.steps.stone = 'nic'; });
expect('zbraň odkazuje na neexistující událost', 'ref.sound', (m) => { m.weapons.find((w) => w.data?.primary?.sounds).data.primary.sounds.fire = 'nic.vystrel'; });
expect('prefab odkazuje na neexistující smyčku', 'ref.sound', (m) => { m.prefabs[0].data.components = { ...(m.prefabs[0].data.components || {}), sound: { loop: 'nic.smycka' } }; });
expect('událost s kategorií mimo výčet', 'shape.enum', (m) => { m.sounds.events[ev0].category = 'hudba'; });
expect('událost bez klipů', 'shape.required', (m) => { delete m.sounds.events[ev0].clips; });
expect('manifest uvádí soubor zvuků, který se nenačetl', 'pack.missingFile', (m) => { m.sounds = null; });
expect('balík bez souboru zvuků: odkaz zbraně je jen varování', 'ref.sound', (m) => { m.sounds = null; delete m.manifest.sounds; }, true);

// ---- 3. vzorce = banka Arény v2 ---------------------------------------------------------
// Doslovný přepis z arena2/src/audio/bank.js (play, ř. 129–135 a 147); kategorie CAT tamtéž (ř. 17–26).
const CAT = {
  weapon: { max: 10, pri: 7, send: 0.35, ref: 3, roll: 1, maxD: 60 },
  impact: { max: 12, pri: 4, send: 0.9, ref: 3, roll: 1, maxD: 60 },
  explosion: { max: 6, pri: 9, send: 1.0, ref: 8, roll: 0.6, maxD: 500 },
  prop: { max: 10, pri: 4, send: 0.9, ref: 3, roll: 1, maxD: 60 },
  player: { max: 4, pri: 8, send: 0.4, ref: 3, roll: 1, maxD: 40 },
  step: { max: 6, pri: 2, send: 0.6, ref: 2, roll: 1.2, maxD: 30 },
  pickup: { max: 3, pri: 6, send: 0.3, ref: 3, roll: 1, maxD: 30 },
  ui: { max: 4, pri: 10, send: 0, ref: 3, roll: 1, maxD: 1e9 },
  creature: { max: 12, pri: 5, send: 0.9, ref: 4, roll: 0.9, maxD: 80 },
  ambient: { max: 4, pri: 1, send: 1.0, ref: 6, roll: 0.7, maxD: 45 },
};
function arenaAtt(C, e, pri, d) {
  const ref = e.ref || C.ref, roll = e.roll || C.roll, mx = (e.maxD || C.maxD) * (pri >= 8 ? 1.6 : 1);
  let att = d > ref ? ref / (ref + roll * (d - ref)) : 1;
  if (d > mx * 0.7) att *= Math.max(0, 1 - (d - mx * 0.7) / (mx * 0.3));
  return att;
}
const arenaCut = (d) => Math.max(900, 20000 * Math.exp(-d / 45));

const catKeys = Object.keys(CAT);
ok(catKeys.every((k) => X.SOUND_CATEGORIES[k]) && Object.keys(X.SOUND_CATEGORIES).length === catKeys.length, 'kategorie formátu = kategorie Arény', Object.keys(X.SOUND_CATEGORIES).join(', '));
let catBad = [];
for (const k of catKeys) {
  const a = CAT[k];
  const b = X.SOUND_CATEGORIES[k];
  if (a.max !== b.voices || a.pri !== b.priority || a.send !== b.send || a.ref !== b.ref || a.roll !== b.rolloff || a.maxD !== b.range) catBad.push(k);
}
ok(catBad.length === 0, 'výchozí hodnoty kategorií = tabulka CAT Arény (hlasy, priorita, dozvuk, ref, strmost, dosah)', catBad.join(', ') || `${catKeys.length} kategorií`);

let attMax = 0;
let attN = 0;
const extra = [{}, { ref: 5 }, { rolloff: 2 }, { range: 120 }, { priority: 9 }];
for (const k of catKeys) {
  for (const ex of extra) {
    const s = X.soundSettings({}, { category: k, clips: ['x'], ...ex });
    const e = { ref: ex.ref, roll: ex.rolloff, maxD: ex.range };
    const pri = ex.priority ?? CAT[k].pri;
    for (let d = 0; d <= 900; d += 0.37) {
      attMax = Math.max(attMax, Math.abs(X.soundAttenuation(s, d) - arenaAtt(CAT[k], e, pri, d)));
      attN++;
    }
  }
}
ok(attMax < 1e-12, 'útlum vzdáleností = Aréna (všechny kategorie, přepsané ref, strmost, dosah, priorita ≥ 8)', `${attN} bodů, největší rozdíl ${attMax.toExponential(1)}`);
let cutMax = 0;
for (let d = 0; d <= 500; d += 0.5) cutMax = Math.max(cutMax, Math.abs(X.soundCutoff(d) - arenaCut(d)));
ok(cutMax === 0 && X.soundCutoff(0) === 20000 && X.soundCutoff(1000) === 900, 'dolní propust podle vzdálenosti = Aréna (20 kHz u zdroje, nejníž 900 Hz)', `rozdíl ${cutMax}`);

const sWeapon = X.soundSettings(pack.sounds, pack.sounds.events[wpn.data.primary.sounds.fire]);
const zero = () => 0.5; // střed náhody: bez rozptylu hlasitosti i výšky
const near = X.soundLevel(sWeapon, 1, zero);
ok(Math.abs(near.gain - X.dbToGain(sWeapon.gain)) < 1e-12 && near.rate === 1, 'hlasitost u zdroje = zisk události v dB, výška beze změny', `${near.gain.toFixed(4)} = ${sWeapon.gain} dB`);
const far = X.soundLevel(sWeapon, sWeapon.range * 0.999, zero);
ok(far.gain === 0, 'pod mezí slyšitelnosti (−48 dB, Aréna CULL 0,004) je zisk 0: nehraje a nezabírá hlas', `útlum na kraji dosahu ${X.soundAttenuation(sWeapon, sWeapon.range * 0.999).toExponential(2)}`);
ok(Math.abs(X.dbToGain(X.SOUND_LIMITS.cullDb) - 0.004) < 1e-4 && X.SOUND_LIMITS.voices === 40, 'meze banky: −48 dB ≈ 0,004 a 40 hlasů jako v Aréně', `${X.dbToGain(X.SOUND_LIMITS.cullDb).toFixed(5)}`);
const rnd = lcg(7);
let gMin = Infinity, gMax = 0, rMin = Infinity, rMax = 0;
for (let i = 0; i < 2000; i++) {
  const l = X.soundLevel(sWeapon, 0, rnd);
  gMin = Math.min(gMin, l.gain); gMax = Math.max(gMax, l.gain);
  rMin = Math.min(rMin, l.rate); rMax = Math.max(rMax, l.rate);
}
const gLo = X.dbToGain(sWeapon.gain - sWeapon.gainVar);
const gHi = X.dbToGain(sWeapon.gain + sWeapon.gainVar);
ok(gMin >= gLo - 1e-12 && gMax <= gHi + 1e-12 && gMax - gMin > (gHi - gLo) * 0.9 && rMin >= 1 - sWeapon.pitchVar && rMax <= 1 + sWeapon.pitchVar, 'rozptyl hlasitosti ±gainVar dB a výšky ±pitchVar, náhodu dodá volající', `zisk ${gMin.toFixed(4)}–${gMax.toFixed(4)}, výška ${rMin.toFixed(3)}–${rMax.toFixed(3)}`);

// vzdálená verze
const bank = { events: { blizko: { category: 'explosion', clips: ['a'], far: 'daleko', farFrom: 40 }, daleko: { category: 'explosion', clips: ['b'] } } };
ok(X.soundResolve(bank, 'blizko', 39) === 'blizko' && X.soundResolve(bank, 'blizko', 41) === 'daleko' && X.soundResolve(bank, 'nic', 1) === null, 'vzdálená verze hraje od farFrom dál', 'blizko → daleko za 40 m');
const over = X.soundSettings({ categories: { step: { range: 12 } } }, { category: 'step', clips: ['a'] });
ok(over.range === 12 && over.ref === X.SOUND_CATEGORIES.step.ref && over.priority === X.SOUND_CATEGORIES.step.priority, 'kategorie se dá v balíku přepsat po polích', `dosah kroků ${over.range} m`);

// ---- 4. pytel variant, cooldown, hlasy ---------------------------------------------------
let repeat = 0;
let bagBad = 0;
for (const n of [2, 3, 4, 7]) {
  const st = { bag: [], last: -1 };
  const r = lcg(n * 11);
  const seq = Array.from({ length: n * 60 }, () => X.soundPick(st, n, r));
  for (let i = 1; i < seq.length; i++) if (seq[i] === seq[i - 1]) repeat++;
  for (let i = 0; i < seq.length; i += n) if (new Set(seq.slice(i, i + n)).size !== n) bagBad++;
}
ok(repeat === 0 && bagBad === 0, 'pytel variant: žádný klip dvakrát po sobě, každý pytel obsahuje každý klip jednou', `opakování ${repeat}, vadných pytlů ${bagBad}`);
ok(X.soundPick({ bag: [], last: -1 }, 1, lcg(1)) === 0 && X.soundPick({ bag: [], last: -1 }, 0, lcg(1)) === -1, 'jeden klip vrací 0, žádný −1');

const cd = { t: -Infinity, n: 0 };
const one = [0, 0.05, 0.11, 0.12, 0.2, 0.25].map((t) => X.soundCooldown(cd, t, 0.12));
ok(one.join() === 'true,false,false,true,false,true', 'cooldown 0,12 s: další zvuk až po uplynutí', one.map((b) => (b ? 'ano' : 'ne')).join(' '));
const cb = { t: -Infinity, n: 0 };
const three = [0, 0.01, 0.02, 0.03, 0.5].map((t) => X.soundCooldown(cb, t, 0.1, 3));
ok(three.join() === 'true,true,true,false,true', 'cooldown s dávkou 3: tři rychle za sebou, čtvrtý ne', three.map((b) => (b ? 'ano' : 'ne')).join(' '));
ok(X.soundCooldown({ t: 0, n: 9 }, 0, 0) === true, 'bez cooldownu hraje vždy');

const V = (priority, level, t0) => ({ priority, level, t0 });
const r1 = X.soundRoom([V(5, 1, 0)], 2, 5, 1);
const r2 = X.soundRoom([V(5, 1, 0), V(3, 1, 1), V(7, 0.1, 2)], 3, 5, 1);
const r3 = X.soundRoom([V(5, 1, 0), V(5, 0.5, 1)], 2, 5, 1);
const r4 = X.soundRoom([V(5, 1, 0), V(5, 1, 3)], 2, 5, 1);
const r5 = X.soundRoom([V(6, 1, 0), V(7, 1, 1)], 2, 5, 1);
const r6 = X.soundRoom([V(5, 1, 0), V(5, 1, 1)], 2, 5, 0.5);
ok(r1.ok && !r1.victim, 'hlasů méně než mez: hraje bez krádeže');
ok(r2.ok && r2.victim?.priority === 3, 'plno: krade se nejnižší priorita (i když je jiný hlas tišší)', `oběť priorita ${r2.victim?.priority}`);
ok(r3.ok && r3.victim?.level === 0.5, 'plno, stejná priorita: krade se nejtišší', `oběť hlasitost ${r3.victim?.level}`);
ok(r4.ok && r4.victim?.t0 === 0, 'plno, stejná priorita i hlasitost: krade se nejstarší', `oběť začala v ${r4.victim?.t0}`);
ok(!r5.ok, 'nový s nižší prioritou než všechny hrající se zahodí');
ok(!r6.ok, 'nový se stejnou prioritou, ale o víc než 1,5× tišší než oběť se zahodí');

// ---- 5. spojení balíků ------------------------------------------------------------------
const dep = { manifest: { id: 'dep' }, materials: null, prefabs: [], levels: [], ammo: null, weapons: [], loadErrors: [], sounds: { xspace: 1, kind: 'sounds', clips: { 'dep.a': { file: 'sounds/a.ogg' } }, events: { 'dep.e': { category: 'prop', clips: ['dep.a'] } }, steps: { wood: 'dep.e' } } };
const main = clone(pack);
main.manifest.requires = ['dep'];
const merged = mergePacks(main, [dep]);
ok(merged.sounds.events['dep.e'] && merged.sounds.events[ev0] && merged.sounds.steps.wood === 'dep.e' && merged.soundFrom['dep.a'] === 'dep' && merged.soundFrom[clip0] === pack.manifest.id, 'spojený balík má události obou balíků a klip si pamatuje svůj balík', `${Object.keys(merged.sounds.events).length} událostí`);
const mr = X.validatePack(merged);
ok(!errCodes(mr).includes('ref.asset'), 'klip z balíku v requires se nehledá v assets hlavního balíku', errCodes(mr).join(' ') || 'bez chyb');
const dupe = clone(dep);
dupe.sounds.events[ev0] = clone(pack.sounds.events[ev0]);
ok(mergePacks(main, [dupe]).mergeErrors.some((e) => e.code === 'pack.dupeSound'), 'táž událost ve dvou balících je chyba spojení', 'pack.dupeSound');

console.log(`\nT1h zvukové události: ${pass} prošlo, ${fail} selhalo`);
process.exit(fail ? 1 : 0);
