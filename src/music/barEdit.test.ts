// Unit tests for editing a bar of melody (the notation editor's engine).
import { describe, expect, it } from 'vitest';
import { keyAccidentals, pitchAtPosition, placeNote, positionOf, restsBetween } from './barEdit';
import { melodyToText, parseMelody } from './melody';

const bar = (text: string, beats = 4) => parseMelody(text, beats, 'test', 1).bars[0];
const text = (b: ReturnType<typeof bar>) => melodyToText([b]);

describe('pitches on the staff', () => {
  it('maps staff positions to notes, following the key', () => {
    expect(pitchAtPosition(0, {})).toMatchObject({ letter: 'E', oct: 4, midi: 64 });
    expect(pitchAtPosition(-1, keyAccidentals('G'))).toMatchObject({ letter: 'D', acc: '' });
    expect(pitchAtPosition(1, keyAccidentals('G'))).toMatchObject({ letter: 'F', acc: '#', midi: 66 });
    expect(positionOf({ letter: 'B', oct: 4 })).toBe(4);
  });

  it('stays between open low E and high C', () => {
    expect(pitchAtPosition(-30, {})).toMatchObject({ letter: 'E', oct: 3 });
    expect(pitchAtPosition(30, {})).toMatchObject({ letter: 'C', oct: 6 });
  });
});

describe('rests', () => {
  it('fills up to the next beat first, then whole beats', () => {
    expect(restsBetween(0.5, 4).map((r) => r.beats)).toEqual([0.5, 3]);
    expect(restsBetween(0, 4).map((r) => r.beats)).toEqual([4]);
  });
});

describe('placing notes', () => {
  it('puts a note into an empty bar', () => {
    expect(text(placeNote(bar('r:4'), 4, 1, 1, pitchAtPosition(4, {})))).toBe('r B4 r:2');
  });

  it('shortens a note it overlaps and keeps the bar full', () => {
    const out = placeNote(bar('D5:1.5 C5:0.5 B4:2'), 4, 3.5, 0.5, pitchAtPosition(8, {}));
    expect(text(out)).toBe('D5:1.5 C5:0.5 B4:1.5 F5:0.5');
  });

  it('turns a note into a rest', () => {
    expect(text(placeNote(bar('C4 D4 E4 F4'), 4, 1, 1, null))).toBe('C4 r E4 F4');
  });

  it('makes a note longer by replacing what follows', () => {
    const note = bar('C4 D4 E4 F4')[0];
    expect(text(placeNote(bar('C4 D4 E4 F4'), 4, 0, 2, note as never))).toBe('C4:2 E4 F4');
  });

  it('cuts a note that would run past the end of the bar', () => {
    expect(text(placeNote(bar('r:3', 3), 3, 2, 4, pitchAtPosition(0, {})))).toBe('r:2 E4');
  });
});
