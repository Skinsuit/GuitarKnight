// Unit tests for the learning logic: song workouts, practice-room challenges and rewards, and the warm-up review.
import { describe, expect, it } from 'vitest';
import { UNITS } from '../content/curriculum';
import { library } from '../content/songs';
import { textToSong } from '../music/songFormat';
import { emptyProgress } from '../storage/saveData';
import { completeChallenge, ladderRungs, masteryOf, partsFor, songChallenges } from './mastery';
import { buildReview, finishReview } from './review';
import { analyseSong, keyChanges, songWorkout } from './songWorkout';
import { arrangement } from '../music/songFormat';

const song = textToSong(
  'title: Drill\ntempo: 100\nVerse x2: G C G D | G C D G\n~ G4:4 | E4:4 | D4:4 | B3:4 | G4:4 | E4:4 | D4:4 | G4:4'
);
const hark = library.find((s) => s.title.startsWith('Hark'))!;

describe('song workout', () => {
  it('finds every chord change, with how often it happens', () => {
    const { chords, changes } = analyseSong(arrangement(song));
    expect(chords).toEqual(['G', 'C', 'D']);
    const gc = changes.find((c) => c.chords.includes('G') && c.chords.includes('C'))!;
    expect(gc.count).toBe(6); // 3 times each pass (G→C, C→G, G→C), and the verse is played twice
  });

  it('drills the key changes easiest first, then loops and the whole song', () => {
    const drills = keyChanges(arrangement(song));
    expect(drills.map((d) => d.cost)).toEqual([...drills.map((d) => d.cost)].sort((a, b) => a - b));
    const steps = songWorkout(song).steps;
    expect(steps[0].type).toBe('tip');
    expect(steps.at(-1)).toMatchObject({ type: 'song', bpm: 100 });
  });
});

describe('practice room', () => {
  it('builds challenges for every level of a song', () => {
    const ids = songChallenges(hark).map((c) => c.id);
    expect(ids).toContain('chords0');
    expect(ids).toContain('chords4');
    expect(ids.at(-1)).toBe('perform');
  });

  it('climbs the tempo ladder up to the real tempo', () => {
    const rungs = ladderRungs(70, 100);
    expect(rungs[0]).toBe(60);
    expect(rungs.at(-1)).toBe(100);
  });

  it('gives a part for the first challenge and saves the last part for mastery', () => {
    expect(partsFor(0, 13)).toBe(0);
    expect(partsFor(1, 13)).toBe(1);
    expect(partsFor(12, 13)).toBe(11);
    expect(partsFor(13, 13)).toBe(12);
  });

  it('records challenges and masters the song when all are done', () => {
    const progress = emptyProgress();
    const all = songChallenges(song);
    let last;
    for (const c of all) last = completeChallenge(progress, song, c.id);
    expect(last).toMatchObject({ justMastered: true, parts: 12, done: all.length });
    expect(completeChallenge(progress, song, all[0].id).first).toBe(false);
  });

  it('counts older "Learn it" records as chord challenges', () => {
    const progress = { ...emptyProgress(), songs: { [`${song.id}@0`]: 123 } };
    expect(masteryOf(progress, song).done.chords0).toBe(123);
  });
});

describe('warm-up review', () => {
  it('waits until a few lessons are done', () => {
    expect(buildReview(emptyProgress(), UNITS)).toBeNull();
  });

  it('mixes items from finished lessons and earns a part once a day', () => {
    const progress = emptyProgress();
    for (const lesson of UNITS[0].lessons.concat(UNITS[1].lessons)) progress.lessons[lesson.id] = 'done';
    const review = buildReview(progress, UNITS)!;
    expect(review.steps.length).toBeGreaterThanOrEqual(3);
    expect(finishReview(progress, review.keys)).toBe(true);
    expect(finishReview(progress, review.keys)).toBe(false);
  });
});
