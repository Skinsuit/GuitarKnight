// Chord voicings, low E string to high E. null = muted string.
// frets: what the player presses (for diagrams); midi: the notes that sound.
const OPEN = [40, 45, 50, 55, 59, 64]; // E2 A2 D3 G3 B3 E4

const SHAPES = {
  C:  [null, 3, 2, 0, 1, 0],
  G:  [3, 2, 0, 0, 0, 3],
  Am: [null, 0, 2, 2, 1, 0],
  F:  [null, null, 3, 2, 1, 1],
  Em: [0, 2, 2, 0, 0, 0],
  D:  [null, null, 0, 2, 3, 2],
  E:  [0, 2, 2, 1, 0, 0],
  A:  [null, 0, 2, 2, 2, 0],
  Dm: [null, null, 0, 2, 3, 1]
};

const ROOTS = { C: 48, D: 50, E: 52, F: 53, G: 43, A: 45 };

export function chord(name) {
  const frets = SHAPES[name];
  if (!frets) throw new Error(`Unknown chord ${name}`);
  return {
    name,
    frets,
    midi: frets.map((f, i) => (f === null ? null : OPEN[i] + f)).filter((n) => n !== null),
    bass: ROOTS[name[0]] - 12
  };
}

export const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
