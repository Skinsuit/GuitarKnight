// Unit tests for the learning logic: song workouts, practice-room challenges and rewards, and the warm-up review.
import { describe, expect, it } from 'vitest';
import { UNITS } from '../content/curriculum';
import { library } from '../content/songs';
import { textToSong } from '../music/songFormat';
import { emptyProgress } from '../storage/saveData';
import { completeChallenge, ladderRungs, masteryOf, partsFor, songChallenges } from './mastery';
import { buildReview, finishReview } from './review';
import { recordRun, seedFromLessons } from './skillState';
import { SKILL_MAP } from '../content/skillMap';
import { analyseSong, hardestBars, keyChanges, songWorkout } from './songWorkout';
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

describe('hardest bars', () => {
  it('finds the two bars where the hand moves most, counting the loop back to the start', () => {
    const tricky = textToSong('title: T\nVerse: G G G G | C G G G\nChorus: G G [Bm F] G');
    const span = hardestBars(arrangement(tricky))!;
    expect(span).toMatchObject({ section: 1, from: 1, to: 3 }); // G | [Bm F]: ties go to the earlier bars
    expect(span.chords).toEqual(['G', 'Bm', 'F']);
  });

  it('a section shorter than two bars is looped whole', () => {
    const tiny = textToSong('title: T\nIntro: C\nVerse: G G');
    expect(hardestBars(arrangement(tiny))).toMatchObject({ section: 0, from: 0, to: 1 });
  });
});

describe('warm-up review', () => {
  const T0 = new Date(2026, 11, 1, 9).getTime();
  const DAY = 86_400_000;
  const skill = (id: string) => SKILL_MAP.skills.get(id)!;
  /** A player who has finished the first four worlds (skills seeded from those lessons). */
  function veteran() {
    const progress = emptyProgress();
    for (const lesson of UNITS.slice(0, 4).flatMap((u) => u.lessons)) progress.lessons[lesson.id] = 'done';
    seedFromLessons(progress, SKILL_MAP, T0);
    return progress;
  }

  it('waits until the player has skills to review', () => {
    expect(buildReview(emptyProgress(), SKILL_MAP, T0)).toBeNull();
  });

  it('mixes due skills of different kinds, at most five, and earns a part once a day', () => {
    const progress = veteran();
    const review = buildReview(progress, SKILL_MAP, T0 + 5 * DAY)!;
    expect(review.steps.length).toBe(5);
    expect(review.due).toBeGreaterThan(5);
    const kinds = review.skills.map((id) => skill(id).kind);
    expect(kinds.filter((k) => k === 'change').length).toBeLessThanOrEqual(2);
    expect(new Set(kinds).size).toBeGreaterThanOrEqual(3);
    for (let k = 1; k < review.steps.length; k++) expect(review.steps[k].type).not.toBe(review.steps[k - 1].type);
    expect(finishReview(progress, T0)).toBe(true);
    expect(finishReview(progress, T0 + 3600_000)).toBe(false);
    expect(finishReview(progress, T0 + DAY)).toBe(true);
  });

  it('puts shaky skills first and drills them at the slower working tempo', () => {
    const progress = veteran();
    recordRun(progress, skill('change:C|D'), 1, 15, T0); // C ↔ D had to stop: tempo comes down to 11
    const review = buildReview(progress, SKILL_MAP, T0 + DAY)!;
    expect(review.skills[0]).toBe('change:C|D');
    const drill = review.steps.find((s) => s.type === 'change' && [...s.chords].sort().join() === 'C,D')!;
    expect(drill.type === 'change' && drill.bpm / drill.beats).toBeCloseTo(11, 0); // 11 changes a minute
    expect(drill.goal).toContain('tricky');
  });

  it('a drill of several chords is reviewed as just the pair that is due', () => {
    const progress = emptyProgress();
    recordRun(progress, skill('change:F|G'), 3, 15, T0);
    recordRun(progress, skill('change:C|G'), 3, 15, T0);
    const review = buildReview(progress, SKILL_MAP, T0 + 2 * DAY)!;
    const drills = review.steps.filter((s) => s.type === 'change');
    const plain = (c: string) => c.replace(/:(easy|mini|full)$/, '');
    expect(drills.map((d) => (d.type === 'change' ? d.chords.map(plain).sort().join() : ''))).toEqual(
      expect.arrayContaining(['F,G', 'C,G'])
    );
  });

  it('adds a minute of barre gym every day once the player has reached the gym', () => {
    const progress = emptyProgress();
    recordRun(progress, skill('gym:5x2'), 3, undefined, T0);
    recordRun(progress, skill('change:C|G'), 3, 15, T0);
    recordRun(progress, skill('strum:4/Folk'), 3, 80, T0);
    const tomorrow = buildReview(progress, SKILL_MAP, T0 + DAY)!;
    expect(tomorrow.skills).toContain('gym:5x2');
  });

  it('keeps skills fresh when nothing is due, but not ones practised today', () => {
    const progress = emptyProgress();
    for (const t of [T0, T0 + DAY]) {
      for (const id of ['change:C|G', 'strum:4/Folk', 'change:D|G']) recordRun(progress, skill(id), 3, 80, t);
    }
    expect(buildReview(progress, SKILL_MAP, T0 + DAY + 3600_000)).toBeNull(); // all practised today
    const next = buildReview(progress, SKILL_MAP, T0 + 2 * DAY)!; // nothing due until the day after
    expect(next.due).toBe(0);
    expect(next.steps.length).toBe(3);
  });
});
