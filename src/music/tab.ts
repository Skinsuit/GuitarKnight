// Where to play a note on a standard-tuned guitar, for the tab line under the staff.

const OPEN = [40, 45, 50, 55, 59, 64]; // sounding pitch of the open strings, 6 (low E) → 1 (high E)

/** String (1 = high E … 6 = low E) and fret for a SOUNDING MIDI note. Prefers frets 0–4, on the highest string. */
export function tabFor(midi: number): { string: number; fret: number } {
  for (let i = 5; i >= 0; i--) {
    const fret = midi - OPEN[i];
    if (fret >= 0 && fret <= 4) return { string: 6 - i, fret };
  }
  let best: { string: number; fret: number } | null = null;
  for (let i = 5; i >= 0; i--) {
    const fret = midi - OPEN[i];
    if (fret >= 0 && (!best || fret < best.fret)) best = { string: 6 - i, fret };
  }
  return best ?? { string: 6, fret: 0 };
}
