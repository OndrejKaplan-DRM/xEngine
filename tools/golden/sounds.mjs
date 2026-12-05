// Zvuky zlatého vzorku (N-202): dvě události z kusu Z-2, výstřel plazmy (3 varianty) a krok po kameni (4 varianty).
// Klipy jsou syntetické WAV 22 050 Hz, 16 bitů, mono, vyrobené deterministicky (vlastní generátor, žádný Math.random),
// takže zlatý vzorek zůstává bajtově opakovatelný. Hodnoty událostí jsou z banky Arény v2 (plasma.fire, step.stone).

const RATE = 22050;

/** Lineární kongruenční generátor (Numerical Recipes); vrací [−1, 1). */
function lcg(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2147483648 - 1;
  };
}

/** Pole vzorků −1…1 → soubor WAV PCM 16 bitů mono. */
function wav(samples) {
  const n = samples.length;
  const buf = new Uint8Array(44 + n * 2);
  const v = new DataView(buf.buffer);
  const str = (o, t) => [...t].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  str(0, 'RIFF');
  v.setUint32(4, 36 + n * 2, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, RATE, true);
  v.setUint32(28, RATE * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), true);
  return buf;
}

/** Výstřel plazmy: tón klesající z f0 na 260 Hz, šum, rychlý útlum. */
function plasma(f0, seed) {
  const noise = lcg(seed);
  const n = Math.round(RATE * 0.22);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const f = 260 + (f0 - 260) * Math.exp(-t / 0.05);
    phase += (2 * Math.PI * f) / RATE;
    const env = Math.min(1, t / 0.003) * Math.exp(-t / 0.06);
    out[i] = 0.7 * env * (0.75 * Math.sin(phase) + 0.25 * noise());
  }
  return out;
}

/** Krok po kameni: šum přes jednopólovou dolní propust a tlumený úder 90 Hz. */
function step(cut, seed) {
  const noise = lcg(seed);
  const n = Math.round(RATE * 0.11);
  const out = new Float32Array(n);
  const a = Math.exp((-2 * Math.PI * cut) / RATE);
  let y = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    y = a * y + (1 - a) * noise();
    const env = Math.min(1, t / 0.002) * Math.exp(-t / 0.03);
    out[i] = env * (2.2 * y + 0.35 * Math.sin(2 * Math.PI * 90 * t));
  }
  return out;
}

export function goldenSounds(SRC) {
  const files = [];
  const clips = {};
  const add = (id, samples) => {
    // špička nejvýš 0,89 (−1 dBFS): šum kroku by jinak přetekl a ořízl se (T1h hlídá)
    const peak = samples.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
    if (peak > 0.89) for (let i = 0; i < samples.length; i++) samples[i] *= 0.89 / peak;
    const path = `sounds/${id.replace(/\./g, '_')}.wav`;
    files.push({ path, bytes: wav(samples) });
    clips[id] = { file: path };
  };
  [1100, 1180, 1040].forEach((f0, k) => add(`plasma.fire.${k + 1}`, plasma(f0, 101 + k)));
  [1800, 2400, 1500, 2100].forEach((cut, k) => add(`step.stone.${k + 1}`, step(cut, 201 + k)));
  const sounds = {
    xspace: 1,
    kind: 'sounds',
    source: { ...SRC, generator: 'tools/golden/sounds.mjs', date: '2026-12-05' },
    clips,
    steps: { concrete: 'step.stone', stone: 'step.stone', tile: 'step.stone' },
    events: {
      'plasma.fire': { category: 'weapon', clips: ['plasma.fire.1', 'plasma.fire.2', 'plasma.fire.3'], gain: -8, gainVar: 1.5, pitchVar: 0.05, voices: 4 },
      'step.stone': { category: 'step', clips: ['step.stone.1', 'step.stone.2', 'step.stone.3', 'step.stone.4'], gain: 0, gainVar: 2, pitchVar: 0.06, voices: 2, cooldown: 0.12 },
    },
  };
  return { files, sounds };
}
