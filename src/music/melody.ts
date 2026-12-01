// Melody text: the line written under a section with "~".
//
//   Verse: C F C G
//   ~ C4 E4 G4 E4 | F4:2 A4:2 | G4 E4 C4:2 | D4:4
//
// One bar per "|" (it must match the chord bars). A note is its name and octave (C4 = A string,
// fret 3; G4 = open G string; E5 = open high E), ":n" is its length in beats (default 1; also
// 0.5 eighth, 0.25 sixteenth, 0.75 dotted eighth, 1.5, 2, 3, 4) and "r" is a rest.
import type { MelodyBar, MelodyNote } from './types';

const NOTE_PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const TOKEN = /^(r|([A-G])([#b]?)(\d))(?::(\d*(?:\.(?:5|25|75))?))?$/i;

/** Parses a section's melody. Problems are returned as readable messages, not thrown. */
export function parseMelody(
  text: string,
  beatsPerBar: number,
  sectionName: string,
  barCount: number
): { bars: MelodyBar[]; errors: string[] } {
  const errors: string[] = [];
  const barTexts = text
    .split('|')
    .map((b) => b.trim())
    .filter((b, i, all) => b || i < all.length - 1);
  if (barTexts.length !== barCount) {
    errors.push(`${sectionName}: melody has ${barTexts.length} bars but the chords have ${barCount}.`);
  }

  const bars = barTexts.map((barText, barIndex) => {
    let position = 0;
    const notes: MelodyNote[] = [];
    for (const token of barText.split(/\s+/).filter(Boolean)) {
      const m = TOKEN.exec(token);
      if (!m) {
        errors.push(`${sectionName}, bar ${barIndex + 1}: can't read note "${token}".`);
        continue;
      }
      const beats = m[5] ? Number(m[5]) : 1;
      if (!(beats > 0)) {
        errors.push(`${sectionName}, bar ${barIndex + 1}: note "${token}" has no length.`);
        continue;
      }
      const isRest = m[1].toLowerCase() === 'r';
      const note: MelodyNote = { midi: null, start: position, beats };
      if (!isRest) {
        const letter = m[2].toUpperCase(),
          acc = m[3],
          oct = Number(m[4]);
        note.midi = 12 * (oct + 1) + NOTE_PC[letter] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0);
        Object.assign(note, { letter, acc, oct });
      }
      notes.push(note);
      position += beats;
    }
    if (Math.abs(position - beatsPerBar) > 1e-6) {
      errors.push(`${sectionName}, bar ${barIndex + 1}: melody adds up to ${position} beats, needs ${beatsPerBar}.`);
    }
    return notes;
  });
  return { bars, errors };
}

/** One note (or rest) back to text: "F#4:0.5", "r:2". */
export function noteToken(n: MelodyNote): string {
  const length = n.beats === 1 ? '' : `:${n.beats}`;
  return n.midi === null ? `r${length}` : `${n.letter}${n.acc ?? ''}${n.oct}${length}`;
}

/** A whole melody back to text. */
export const melodyToText = (bars: MelodyBar[]): string => bars.map((b) => b.map(noteToken).join(' ')).join(' | ');
