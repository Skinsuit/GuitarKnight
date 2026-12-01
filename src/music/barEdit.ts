// Editing one bar of melody, used by the notation editor. A bar is a timeline: notes keep their place
// and the gaps between them are always refilled with tidy rests, so a bar always adds up exactly.
import type { MelodyBar, MelodyNote } from './types';

const EPS = 1e-6;
/** Note and rest lengths the app can write, longest first: whole, dotted half, half, ... sixteenth. */
export const LENGTHS = [4, 3, 2, 1.5, 1, 0.75, 0.5, 0.25];

const LETTERS = 'CDEFGAB';
const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const KEY_SIGNATURES: Record<string, string> = {
  G: 'F#',
  D: 'F# C#',
  A: 'F# C# G#',
  E: 'F# C# G# D#',
  B: 'F# C# G# D# A#',
  F: 'Bb',
  Bb: 'Bb Eb',
  Eb: 'Bb Eb Ab',
  Em: 'F#',
  Bm: 'F# C#',
  'F#m': 'F# C# G#',
  'C#m': 'F# C# G# D#',
  Dm: 'Bb',
  Gm: 'Bb Eb',
  Cm: 'Bb Eb Ab'
};

/** A pitched note without timing. */
export type Pitch = Required<Pick<MelodyNote, 'letter' | 'acc' | 'oct'>> & { midi: number };

/** Which letters are sharp or flat in a key: "G" → { F: '#' }. Unknown keys have none. */
export function keyAccidentals(key: string): Record<string, string> {
  return Object.fromEntries(
    (KEY_SIGNATURES[key] ?? '')
      .split(' ')
      .filter(Boolean)
      .map((t) => [t[0], t.slice(1)])
  );
}

export function makePitch(letter: string, oct: number, acc: string): Pitch {
  return { letter, oct, acc, midi: 12 * (oct + 1) + PC[letter] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0) };
}

/** The lowest and highest staff positions the editor allows: E3 (open low E) to C6. */
export const LOWEST_POS = -7,
  HIGHEST_POS = 12;

/** Staff position (0 = bottom line E4, 1 = the space above, …) → a note, sharpened/flattened by the key. */
export function pitchAtPosition(pos: number, keyAcc: Record<string, string>): Pitch {
  const index = Math.max(LOWEST_POS, Math.min(HIGHEST_POS, pos)) + 30;
  const letter = LETTERS[index % 7];
  return makePitch(letter, Math.floor(index / 7), keyAcc[letter] ?? '');
}

/** A note's staff position (the inverse of pitchAtPosition). */
export const positionOf = (n: Pick<MelodyNote, 'letter' | 'oct'>): number =>
  n.oct! * 7 + LETTERS.indexOf(n.letter!) - 30;

/** Rests filling the gap from beat a to beat b: up to the next beat when off the beat, then the longest that fit. */
export function restsBetween(a: number, b: number): MelodyNote[] {
  const out: MelodyNote[] = [];
  let t = a;
  while (t < b - EPS) {
    const onBeat = Math.abs(t - Math.round(t)) < EPS;
    const room = onBeat ? b - t : Math.min(b, Math.ceil(t)) - t;
    const length = LENGTHS.find((d) => d <= room + EPS) ?? 0.25;
    out.push({ midi: null, start: t, beats: length });
    t += length;
  }
  return out;
}

/** Keeps the notes in order and rebuilds every rest so the bar adds up to `beatsPerBar`. */
export function tidyBar(notes: MelodyNote[], beatsPerBar: number): MelodyBar {
  const out: MelodyBar = [];
  let t = 0;
  for (const note of notes.filter((n) => n.midi !== null).sort((a, b) => a.start - b.start)) {
    if (note.start > t + EPS) out.push(...restsBetween(t, note.start));
    out.push(note);
    t = note.start + note.beats;
  }
  if (t < beatsPerBar - EPS) out.push(...restsBetween(t, beatsPerBar));
  return out;
}

/**
 * Puts a note (or a rest, when `pitch` is null) at `start` for `length` beats, trimming whatever was
 * there: a note it overlaps is shortened or removed. The length is cut to fit the bar.
 */
export function placeNote(
  bar: MelodyBar,
  beatsPerBar: number,
  start: number,
  length: number,
  pitch: Pitch | null
): MelodyBar {
  const fitted = LENGTHS.find((d) => d <= Math.min(length, beatsPerBar - start) + EPS)!;
  const end = start + fitted;
  const kept: MelodyNote[] = [];
  for (const n of bar) {
    const nEnd = n.start + n.beats;
    if (nEnd <= start + EPS || n.start >= end - EPS) kept.push(n);
    else if (n.midi !== null && n.start < start - EPS)
      kept.push({ ...n, beats: LENGTHS.find((d) => d <= start - n.start + EPS)! });
  }
  if (pitch)
    kept.push({ letter: pitch.letter, acc: pitch.acc, oct: pitch.oct, midi: pitch.midi, start, beats: fitted });
  return tidyBar(kept, beatsPerBar);
}
