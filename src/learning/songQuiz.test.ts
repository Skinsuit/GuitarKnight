// Unit tests for the song quiz: every built-in song at every level gets a full quiz whose answers are
// right, with a mix of questions, asking only about what the song uses.
import { describe, expect, it } from 'vitest';
import { parseChordName } from '../music/chords';
import { levelCount } from '../music/songFormat';
import { STRUMS } from '../music/strums';
import { library } from '../content/songs';
import { HAPPY, SAD, partRef, placeOf, quizKinds, songQuiz } from './songQuiz';

const byTitle = (title: string) => library.find((s) => s.title === title)!;

/** A repeatable stand-in for Math.random. */
function seeded(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const songsAndLevels = library.flatMap((song) =>
  Array.from(
    { length: levelCount(song) },
    (_, level) => [`${song.title} ${'★'.repeat(level + 1)}`, song, level] as const
  )
);

describe('the song quiz', () => {
  it.each(songsAndLevels)('%s: six questions, each with one right answer among different options', (_, song, level) => {
    for (let seed = 1; seed <= 5; seed++) {
      const quiz = songQuiz(song, level, 6, seeded(seed));
      expect(quiz).toHaveLength(6);
      for (const q of quiz) {
        expect(q.options.length).toBeGreaterThanOrEqual(2);
        expect(new Set(q.options).size).toBe(q.options.length);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.options.length);
        const right = q.options[q.answer];
        if (q.kind === 'shape' && q.show?.type === 'diagram') expect(right).toBe(q.show.chord);
        if (q.kind === 'hear' && q.sound?.type === 'chord') expect(right).toBe(q.sound.chord);
        if (q.kind === 'mood' && q.sound?.type === 'chord')
          expect(right).toBe(parseChordName(q.sound.chord)!.quality === 'min' ? SAD : HAPPY);
        if (q.kind === 'beats') expect(right).toBe(`${song.timeSig} beats`);
        if (q.kind === 'strum') {
          expect(q.sound?.type === 'strum' && q.sound.pattern.join()).toBe(STRUMS[song.timeSig][right].join());
          expect(q.patterns?.map((p) => p.join())).toEqual(q.options.map((o) => STRUMS[song.timeSig][o].join()));
        }
        if (q.kind === 'tune' && q.show?.type === 'tune') {
          expect(q.show.bar.filter((n) => n.midi !== null)).toHaveLength(3);
          expect(q.show.bar.reduce((sum, n) => sum + n.beats, 0)).toBe(q.show.beats);
        }
      }
    }
  });

  it('asks a mix of questions, not the same one six times', () => {
    const kinds = new Set(songQuiz(byTitle('House of the Rising Sun'), 0, 6, seeded(3)).map((q) => q.kind));
    expect(kinds.size).toBeGreaterThanOrEqual(5);
  });

  it('asks only about what the song uses', () => {
    // happy or sad only where the song has both kinds of chord
    expect(quizKinds(byTitle('House of the Rising Sun'))).toContain('mood');
    expect(quizKinds(byTitle('Twinkle, Twinkle, Little Star'))).not.toContain('mood');
    // the tune only in a song with one
    const noTune = library.find((s) => s.sections.every((sec) => !sec.melody))!;
    expect(quizKinds(noTune)).not.toContain('tune');
    expect(quizKinds(byTitle('Twinkle, Twinkle, Little Star'))).toContain('tune');
  });

  it('the same luck gives the same questions', () => {
    const song = byTitle('Ode to Joy');
    expect(songQuiz(song, 0, 6, seeded(11))).toEqual(songQuiz(song, 0, 6, seeded(11)));
  });

  it('says where a written note is played, as the tab does', () => {
    expect(placeOf(67)).toBe('G string, open'); // G4: written an octave above where it sounds
    expect(placeOf(60)).toBe('A string, fret 3'); // C4
    expect(placeOf(76)).toBe('high E string, open'); // E5
  });

  it('names the song’s parts the way you’d say them', () => {
    expect(partRef('Verse')).toBe('the verse');
    expect(partRef('B')).toBe('part B');
    expect(partRef('Last A')).toBe('the last A');
    expect(partRef('Verse 2')).toBe('verse 2');
  });
});
