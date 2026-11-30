// Unit tests for the music logic: chord names and shapes, melody text, the song format and text edits.
import { describe, expect, it } from 'vitest';
import { chord, isBarreChord, isChord, parseChordName } from './chords';
import { melodyToText, parseMelody } from './melody';
import { arrangement, levelCount, songToText, textToSong, SongError } from './songFormat';
import { rewriteSection } from './songTextEdit';
import { chordProToSong, importSong } from './songImport';
import { tabFor } from './tab';

describe('chords', () => {
  it('takes chord names apart', () => {
    expect(parseChordName('F#m7/C#')).toMatchObject({
      root: 'F#',
      pc: 6,
      quality: 'm7',
      short: 'F#m7',
      bass: 'C#',
      bassPc: 1
    });
    expect(parseChordName('Dsus')).toMatchObject({ quality: 'sus4', short: 'Dsus4' });
    expect(parseChordName('E5')).toMatchObject({ quality: 'pow' });
    expect(parseChordName('F:full')).toMatchObject({ voicing: 'full', display: 'F' });
    expect(isChord('H7')).toBe(false);
  });

  it('prefers friendly open shapes', () => {
    expect(chord('G').frets).toEqual([3, 2, 0, 0, 0, 3]);
    expect(chord('D/F#').frets).toEqual([2, null, 0, 2, 3, 2]);
    expect(chord('Am').voicing).toBeNull();
  });

  it('draws barre chords at the player’s stage', () => {
    expect(chord('F', 0)).toMatchObject({ voicing: 'easy', frets: [null, null, 3, 2, 1, 0] });
    expect(chord('F', 1)).toMatchObject({ voicing: 'mini', frets: [null, null, 3, 2, 1, 1] });
    expect(chord('F', 2)).toMatchObject({ voicing: 'full', frets: [1, 3, 3, 2, 1, 1] });
    expect(chord('F', 2).barre).toEqual({ fret: 1, from: 0, to: 5 });
    expect(chord('F:full', 0).voicing).toBe('full'); // a size in the name wins
    expect(isBarreChord('F')).toBe(true);
    expect(isBarreChord('C')).toBe(false);
  });

  it('gives the slash note to the bass', () => {
    expect(chord('G/B').bass % 12).toBe(11);
  });

  it('finds tab positions in open position', () => {
    expect(tabFor(55)).toEqual({ string: 3, fret: 0 }); // sounding G3 = the open G string
    expect(tabFor(67)).toEqual({ string: 1, fret: 3 }); // sounding G4 = high E, fret 3
    expect(tabFor(40)).toEqual({ string: 6, fret: 0 });
  });
});

describe('melody text', () => {
  it('reads notes, lengths, rests and sixteenths', () => {
    const { bars, errors } = parseMelody('G4:0.75 G4:0.25 G4:1.5 A4:0.5 | r:2 F#4 Bb4', 3, 'Test', 2);
    expect(errors).toEqual(['Test, bar 2: melody adds up to 4 beats, needs 3.']);
    expect(bars[0].map((n) => n.start)).toEqual([0, 0.75, 1, 2.5]);
    expect(bars[1][1]).toMatchObject({ letter: 'F', acc: '#', oct: 4, midi: 66 });
    expect(bars[1][0]).toMatchObject({ midi: null, beats: 2 });
  });

  it('reports a bar count that does not match the chords', () => {
    expect(parseMelody('C4:4', 4, 'Verse', 2).errors[0]).toMatch(/1 bars but the chords have 2/);
  });

  it('writes melodies back unchanged', () => {
    const text = 'C4 D4:0.5 E4:0.5 F#4:2 | r:4';
    expect(melodyToText(parseMelody(text, 4, 'X', 2).bars)).toBe(text);
  });
});

const SAMPLE = `title: Sample
key: G
tempo: 100
time: 4/4
strum: Folk
Verse x2: G [C D] G D   # a comment
~ G4:4 | C5:2 D5:2 | G4:4 | D5:4
Chorus: C G

level: Colour
strum: D-DU-UDU
Verse x2: G [Cadd9 D] G Dsus4
Chorus: Cadd9 G

level: Picked
strum: Arpeggio`;

describe('song format', () => {
  it('reads sections, repeats and two-chord bars', () => {
    const song = textToSong(SAMPLE);
    expect(song.sections.map((s) => [s.name, s.repeat, s.bars.length])).toEqual([
      ['Verse', 2, 4],
      ['Chorus', 1, 2]
    ]);
    expect(song.sections[0].bars[1]).toEqual(['C', 'D']);
    expect(song.practiceTempo).toBe(80);
  });

  it('lets levels build on each other', () => {
    const song = textToSong(SAMPLE);
    expect(levelCount(song)).toBe(3);
    const colour = arrangement(song, 1);
    expect(colour.sections[0].melody).toBe(song.sections[0].melody); // same name + bar count keeps the tune
    expect(colour.sections[0].melodySrc).toEqual({ block: 0, index: 0 });
    const picked = arrangement(song, 2);
    expect(picked.sections).toBe(song.levels[0].sections); // no sections of its own: plays the level below
    expect(picked.strumName).toBe('Arpeggio');
  });

  it('round-trips through text', () => {
    const song = textToSong(SAMPLE);
    expect(textToSong(songToText(song))).toEqual(song);
  });

  it('lists every problem at once', () => {
    try {
      textToSong('tempo: 500\nVerse: G H7');
      expect.unreachable();
    } catch (err) {
      expect(err).toBeInstanceOf(SongError);
      expect((err as SongError).list).toEqual([
        'Missing title.',
        'Tempo should be 40–220 BPM (got "500").',
        'Unknown chord "H7" in Verse.'
      ]);
    }
  });
});

describe('editing song text in place', () => {
  it('rewrites one section and leaves comments and other lines alone', () => {
    const out = rewriteSection(SAMPLE, 1, 1, { melody: 'r:4 | G4:4' });
    expect(out).toContain('Chorus: Cadd9 G\n~ r:4 | G4:4');
    expect(out).toContain('# a comment');
    expect(textToSong(out).levels[0].sections![1].melody).toBe('r:4 | G4:4');
  });

  it('changes chords without touching the melody', () => {
    const out = rewriteSection(SAMPLE, 0, 0, { bars: [['G'], ['C'], ['G'], ['D']] });
    expect(out).toContain('Verse x2: G C G D\n~ G4:4');
  });
});

describe('importing', () => {
  it('reads ChordPro, keeping chords and dropping lyrics', () => {
    const song = chordProToSong('{title: Test}\n{start_of_verse}\n[G]Hello [C]there\n{end_of_verse}');
    expect(song.title).toBe('Test');
    expect(song.sections[0].bars).toEqual([['G'], ['C']]);
  });

  it('strips code fences from AI replies', () => {
    expect(importSong('```\ntitle: X\nVerse: G\n```').title).toBe('X');
  });
});
