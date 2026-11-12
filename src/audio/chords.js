// Chord voicings, low E string to high E. null = muted string.
const OPEN = [40, 45, 50, 55, 59, 64]; // E2 A2 D3 G3 B3 E4
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

// Friendly open shapes (preferred when available)
const SHAPES = {
  C: [null, 3, 2, 0, 1, 0], C7: [null, 3, 2, 3, 1, 0],
  D: [null, null, 0, 2, 3, 2], Dm: [null, null, 0, 2, 3, 1], D7: [null, null, 0, 2, 1, 2],
  E: [0, 2, 2, 1, 0, 0], Em: [0, 2, 2, 0, 0, 0], E7: [0, 2, 0, 1, 0, 0], Em7: [0, 2, 0, 0, 0, 0],
  F: [null, null, 3, 2, 1, 1],
  G: [3, 2, 0, 0, 0, 3], G7: [3, 2, 0, 0, 0, 1],
  A: [null, 0, 2, 2, 2, 0], Am: [null, 0, 2, 2, 1, 0], A7: [null, 0, 2, 0, 2, 0], Am7: [null, 0, 2, 0, 1, 0],
  B7: [null, 2, 1, 2, 0, 2], Bm: [null, 2, 4, 4, 3, 2]
};

// Movable barre shapes (offset by the barre fret)
const E_SHAPE = { maj: [0, 2, 2, 1, 0, 0], min: [0, 2, 2, 0, 0, 0], 7: [0, 2, 0, 1, 0, 0], m7: [0, 2, 0, 0, 0, 0] };
const POWER = { E: [0, 2, 2, null, null, null], A: [null, 0, 2, 2, null, null] };
const OPEN_POWER = { E5: [0, 2, 2, null, null, null], A5: [null, 0, 2, 2, null, null], D5: [null, null, 0, 2, 3, null] };
const A_SHAPE = { maj: [null, 0, 2, 2, 2, 0], min: [null, 0, 2, 2, 1, 0], 7: [null, 0, 2, 0, 2, 0], m7: [null, 0, 2, 0, 1, 0] };

// "F#m7/C#" -> { root:'F#', pc:6, quality:'m7', short:'F#m7' }
export function parseChordName(name) {
  const m = /^([A-G])([#b]?)([^/\s]*)(\/[A-G][#b]?)?$/.exec(String(name).trim());
  if (!m) return null;
  const [, letter, acc, rest] = m;
  const pc = (PC[letter] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0) + 12) % 12;
  if (rest === '5') return { root: letter + acc, pc, quality: 'pow', short: letter + acc + '5' };
  const isMaj7 = /^maj|^M/.test(rest);
  const minor = !isMaj7 && /^(m|min|-)/.test(rest);
  const seven = /7/.test(rest) && !isMaj7;
  const quality = minor ? (seven ? 'm7' : 'min') : seven ? '7' : 'maj';
  const suffix = { maj: '', min: 'm', 7: '7', m7: 'm7' }[quality];
  return { root: letter + acc, pc, quality, short: letter + acc + suffix };
}

export function isChord(name) { return parseChordName(name) !== null; }

export function chord(name) {
  const p = parseChordName(name);
  if (!p) throw new Error(`Unknown chord "${name}"`);
  let frets = p.quality === 'pow' ? OPEN_POWER[p.short] : SHAPES[p.short] ?? SHAPES[p.root + (p.quality === 'min' || p.quality === 'm7' ? 'm' : '')];
  if (!frets && p.quality === 'pow') {
    const eFret = (p.pc - 4 + 12) % 12, aFret = (p.pc - 9 + 12) % 12;
    frets = (eFret <= aFret ? POWER.E.map((f) => (f === null ? null : f + eFret)) : POWER.A.map((f) => (f === null ? null : f + aFret)));
  }
  if (!frets) {
    const eFret = (p.pc - 4 + 12) % 12, aFret = (p.pc - 9 + 12) % 12;
    const [shape, fret] = eFret <= aFret ? [E_SHAPE[p.quality], eFret] : [A_SHAPE[p.quality], aFret];
    frets = shape.map((f) => (f === null ? null : f + fret));
  }
  return {
    name: String(name).trim(),
    frets,
    midi: frets.map((f, i) => (f === null ? null : OPEN[i] + f)).filter((n) => n !== null),
    strings: frets.map((f, i) => (f === null ? null : OPEN[i] + f)), // low E → high E
    bass: 36 + ((p.pc - 0 + 12) % 12) // C2..B2
  };
}

export const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
