// Where to play a (sounding) MIDI note on a standard-tuned guitar.
// Prefers open position (frets 0–4), on the highest string that can reach it.
const OPEN = [40, 45, 50, 55, 59, 64]; // strings 6..1
export function tabFor(midi) {
  for (let i = 5; i >= 0; i--) {
    const f = midi - OPEN[i];
    if (f >= 0 && f <= 4) return { string: 6 - i, fret: f };
  }
  let best = null;
  for (let i = 5; i >= 0; i--) {
    const f = midi - OPEN[i];
    if (f >= 0 && (!best || f < best.fret)) best = { string: 6 - i, fret: f };
  }
  return best ?? { string: 6, fret: 0 };
}
