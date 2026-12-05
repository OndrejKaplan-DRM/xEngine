// Vrstva úložiště: localStorage, při nedostupnosti paměť (převzato z vibe-game-frameworks, 02_SHELL oddíl 5).
// Hodnoty jsou JSON. `persistent` říká, jestli data přežijí zavření stránky;
// volající to má uživateli sdělit, ne tiše selhat.

// Výchozí úložiště se čte až uvnitř try: v izolovaném iframu (artefakt na claude.ai, sandbox bez allow-same-origin)
// hází už samotné čtení globalThis.localStorage (SecurityError) a výchozí hodnota parametru by se vyhodnotila mimo try
// (N-301, nález C3 auditu sw-standardy). backend === null znamená „bez trvalého úložiště“.
export function createStore(prefix, backend) {
  let ls = null;
  try {
    const b = backend === undefined ? globalThis.localStorage : backend;
    const probe = `${prefix}__zkouska`;
    b.setItem(probe, '1');
    b.removeItem(probe);
    ls = b;
  } catch {
    ls = null;
  }
  const memory = new Map();

  return {
    get persistent() {
      return ls !== null;
    },
    /** Vrací uloženou hodnotu, nebo null (i když je záznam poškozený). */
    get(key) {
      const k = prefix + key;
      let raw = null;
      try {
        raw = ls ? ls.getItem(k) : (memory.get(k) ?? null);
      } catch {
        raw = memory.get(k) ?? null;
      }
      if (raw === null) return null;
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    },
    /** Vrací true, pokud se hodnota uložila trvale. */
    set(key, value) {
      const k = prefix + key;
      const raw = JSON.stringify(value);
      if (ls) {
        try {
          ls.setItem(k, raw);
          return true;
        } catch {
          ls = null; // plné nebo zakázané úložiště: dál jen v paměti
        }
      }
      memory.set(k, raw);
      return false;
    },
    remove(key) {
      const k = prefix + key;
      memory.delete(k);
      try {
        ls?.removeItem(k);
      } catch {
        /* nic */
      }
    },
  };
}
