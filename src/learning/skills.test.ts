// Unit tests for the skill map (skills.ts) and the skill records (skillState.ts): mastery targets,
// spaced review dates, adaptive tempo, placement marks and practice minutes. Runs on a fake clock.
import { describe, expect, it } from 'vitest';
import { UNITS } from '../content/curriculum';
import { LEGACY_LESSON_SKILLS } from '../content/legacy';
import { SKILL_MAP } from '../content/skillMap';
import { library } from '../content/songs';
import { textToSong } from '../music/songFormat';
import { emptyProgress, type Profile, type Rating } from '../storage/saveData';
import {
  DAY,
  cpmToBpm,
  dayKey,
  dayStreak,
  lessonStart,
  logMinutes,
  markPlaced,
  recordRun,
  reviewStart,
  seedFromLessons,
  skillStatus,
  startOfDay
} from './skillState';
import { buildSkillMap, changeId, describeSkill, melodyStrings, stepSkills, stringOf, targetText } from './skills';

const tune = textToSong('title: Tune\ntempo: 100\nVerse: G C\n~ B4 A4 G4 A4 | E5:2 D4:2');
const songs = [tune];
/** 9 a.m. on a fixed day, and n days later. */
const T0 = new Date(2026, 11, 1, 9).getTime();
const day = (n: number, hour = 9) => T0 + n * DAY + (hour - 9) * 3_600_000;

describe('skill ids from lesson steps', () => {
  it('a two-chord drill is one change; a longer drill is every change around the loop', () => {
    expect(stepSkills({ type: 'change', title: '', chords: ['G', 'C'], bpm: 60, beats: 4 }, songs)).toEqual([
      'change:C|G'
    ]);
    expect(stepSkills({ type: 'change', title: '', chords: ['C', 'G', 'F'], bpm: 60, beats: 4 }, songs)).toEqual([
      'change:C|G',
      'change:F|G',
      'change:C|F'
    ]);
  });

  it('ignores barre sizes, so F:easy ↔ F:mini is not a change', () => {
    expect(changeId('F:easy', 'F:mini')).toBeNull();
    expect(changeId('Am', 'F:mini')).toBe('change:Am|F');
  });

  it('a melody practices its tune and the strings it is played on', () => {
    expect(stepSkills({ type: 'song', title: '', song: 'Tune', mode: 'melody', bpm: 70 }, songs)).toEqual([
      'tune:tune',
      'notes:3',
      'notes:1',
      'notes:2',
      'notes:4'
    ]);
    expect(stepSkills({ type: 'song', title: '', song: 'Tune', mode: 'chords', bpm: 70, level: 1 }, songs)).toEqual([
      'song:tune@1'
    ]);
    expect(stepSkills({ type: 'song', title: '', song: 'Tune', mode: 'duet', bpm: 70 }, songs)).toEqual([]);
    expect(stepSkills({ type: 'tip', title: '', text: '' }, songs)).toEqual([]);
  });

  it('finds the string of a written note in first position', () => {
    expect([76, 75, 71, 67, 62, 60, 57, 52].map(stringOf)).toEqual([1, 2, 2, 3, 4, 5, 5, 6]);
    expect(melodyStrings(tune)).toEqual([3, 1, 2, 4]); // most-used first: B A G A | E D
  });
});

describe('skill names and targets', () => {
  it('names each kind of skill for a child to read', () => {
    expect(describeSkill('change:C|G', songs).name).toBe('C ↔ G change');
    expect(describeSkill('strum:4/Folk', songs).name).toBe('Folk strum');
    expect(describeSkill('strum:3/Waltz', songs).name).toBe('Waltz strum');
    expect(describeSkill('strum:3/3/4 Down-up', songs).name).toBe('3/4 Down-up strum');
    expect(describeSkill('notes:2', songs).name).toBe('Notes on the B string');
    expect(describeSkill('song:tune@1', songs).name).toBe('Tune ★★');
    expect(describeSkill('tune:tune', songs).name).toBe('Tune (melody)');
  });

  it('barre changes aim lower than open-chord changes', () => {
    expect(describeSkill('change:C|G', songs).target).toEqual({ measure: 'cpm', value: 30, days: 2 });
    expect(describeSkill('change:Bm|G', songs).target.value).toBe(20);
    expect(targetText(describeSkill('change:C|G', songs).target)).toBe(
      '30 clean changes a minute, on 2 different days'
    );
    expect(describeSkill('song:tune@0', songs).target).toEqual({ measure: 'bpm', value: 100, days: 2 });
  });
});

describe('the course skill map', () => {
  it('every lesson step that practices something maps to named skills', () => {
    expect(SKILL_MAP.skills.size).toBeGreaterThan(80);
    for (const skill of SKILL_MAP.skills.values()) {
      expect(skill.name).not.toMatch(/undefined|\?/);
      expect(skill.target.days).toBeGreaterThan(0);
    }
  });

  it('the first lesson teaches its skills; later lessons list them as needed', () => {
    const first = SKILL_MAP.lessons.get('mv2')!;
    expect(first.teaches).toContain('change:C|G');
    const later = [...SKILL_MAP.lessons.entries()].find(([id, l]) => id !== 'mv2' && l.needs.includes('change:C|G'));
    expect(later).toBeTruthy();
    expect(SKILL_MAP.skills.get('change:C|G')!.firstLesson).toBe('mv2');
  });

  it('remembers the latest step for each skill, to build reviews from', () => {
    const { step } = SKILL_MAP.steps.get('change:C|G')!;
    expect(step.type).toBe('change');
  });

  it('is the same every time it is built', () => {
    const again = buildSkillMap(UNITS, library);
    expect([...again.skills.keys()]).toEqual([...SKILL_MAP.skills.keys()]);
  });
});

describe('skill records', () => {
  const change = describeSkill('change:C|G', songs); // 30 a minute, 2 days
  const run = (p = emptyProgress(), runs: [Rating, number | undefined, number][]) => {
    for (const [r, v, t] of runs) recordRun(p, change, r, v, t);
    return p.skills!['change:C|G'];
  };

  it('is learned only when the target is met cleanly on two different days', () => {
    const p = emptyProgress();
    run(p, [
      [3, 30, day(0)],
      [3, 32, day(0, 10)]
    ]);
    expect(p.skills!['change:C|G'].learned).toBeUndefined();
    expect(skillStatus(p.skills!['change:C|G'], day(0))).toBe('learning');
    run(p, [[2, 30, day(1)]]); // slips don't count
    expect(p.skills!['change:C|G'].learned).toBeUndefined();
    const rec = run(p, [[3, 31, day(2)]]);
    expect(rec.learned).toBe(day(2));
    expect(rec.best).toBe(32);
    expect(rec.metOn).toEqual([dayKey(day(0)), dayKey(day(2))]);
  });

  it('a clean run below the target is practice, not mastery', () => {
    const rec = run(undefined, [
      [3, 15, day(0)],
      [3, 15, day(1)]
    ]);
    expect(rec.metOn).toEqual([]);
    expect(rec.best).toBe(15);
  });

  it('review gaps double after clean runs, grow a little after slips, and reset after a stop', () => {
    const rec = run(undefined, [
      [3, 30, day(0)],
      [3, 30, day(1)] // learned
    ]);
    expect(rec.interval).toBe(2);
    expect(rec.due).toBe(startOfDay(day(1)) + 2 * DAY);
    const p = emptyProgress();
    p.skills = { 'change:C|G': rec };
    recordRun(p, change, 3, 30, day(3));
    expect(rec.interval).toBe(4);
    recordRun(p, change, 3, 30, day(7));
    expect(rec.interval).toBe(8);
    recordRun(p, change, 2, 30, day(15));
    expect(rec.interval).toBe(10);
    recordRun(p, change, 1, 30, day(25));
    expect(rec.interval).toBe(1);
    expect(skillStatus(rec, day(25))).toBe('shaky');
  });

  it('practicing twice in one day does not push the review out twice', () => {
    const rec = run(undefined, [
      [3, 30, day(0)],
      [3, 30, day(1)],
      [3, 30, day(1, 15)]
    ]);
    expect(rec.interval).toBe(2);
  });

  it('keeps reviews close together until the skill is learned', () => {
    const rec = run(undefined, [
      [3, 10, day(0)],
      [3, 10, day(1)],
      [3, 10, day(3)],
      [3, 10, day(7)]
    ]);
    expect(rec.learned).toBeUndefined();
    expect(rec.interval).toBe(4);
  });

  it('adaptive tempo: up a step after 3 clean runs in a row, down a step after a stop', () => {
    const rec = run(undefined, [
      [3, 15, day(0)],
      [3, 15, day(1)],
      [2, 15, day(2)], // slips break the streak
      [3, 15, day(3)],
      [3, 15, day(4)],
      [3, 15, day(5)]
    ]);
    expect(rec.tempo).toBe(19); // 15 is far below 30, so a big step (4)
    const p = emptyProgress();
    p.skills = { 'change:C|G': rec };
    recordRun(p, change, 1, 19, day(6));
    expect(rec.tempo).toBe(15);
    expect(rec.streak).toBe(0);
  });

  it('a clean run faster than the working tempo raises it', () => {
    const rec = run(undefined, [
      [3, 15, day(0)],
      [3, 24, day(1)]
    ]);
    expect(rec.tempo).toBe(24);
  });

  it('lessons slow down only after a struggle; reviews start at the working tempo', () => {
    const p = emptyProgress();
    recordRun(p, change, 1, 20, day(0));
    const rec = p.skills!['change:C|G'];
    expect(rec.tempo).toBe(16);
    expect(lessonStart(rec, 20)).toBe(16);
    recordRun(p, change, 3, 16, day(1));
    expect(lessonStart(rec, 20)).toBe(20);
    expect(reviewStart(rec, change.target, 15)).toBe(16);
    expect(reviewStart(undefined, change.target, 15)).toBe(15);
    expect(cpmToBpm(16, 4)).toBe(65);
    expect(cpmToBpm(5, 2)).toBe(30);
  });

  it('placed skills are reviewed within a few days, spread out', () => {
    const p = emptyProgress();
    markPlaced(p, 'change:C|G', day(0), 0);
    markPlaced(p, 'strum:4/Folk', day(0), 2);
    expect(skillStatus(p.skills!['change:C|G'])).toBe('placed');
    expect(p.skills!['change:C|G'].due).toBe(startOfDay(day(1)));
    expect(p.skills!['strum:4/Folk'].due).toBe(startOfDay(day(3)));
    recordRun(p, change, 3, 30, day(1));
    expect(skillStatus(p.skills!['change:C|G'], day(1))).toBe('learning');
  });

  it('players with finished lessons get those lessons’ skills marked, once (old-course lessons too)', () => {
    const p = emptyProgress();
    p.lessons = { u1l1: 'done', u1l2: 'done', u1l3: 'skipped' };
    seedFromLessons(p, SKILL_MAP, day(0), LEGACY_LESSON_SKILLS);
    const mary = library.find((s) => s.title === 'Mary Had a Little Lamb')!;
    expect(Object.keys(p.skills!)).toEqual(
      expect.arrayContaining(['strum:4/All downs', 'change:C|G', `song:${mary.id}@0`])
    );
    expect(p.skills!['ear:0']).toBeUndefined(); // u1l3 was skipped
    p.lessons.u1l3 = 'done';
    seedFromLessons(p, SKILL_MAP, day(1), LEGACY_LESSON_SKILLS);
    expect(p.skills!['ear:0']).toBeUndefined(); // already seeded: runs only once
  });

  it('lessons of the current course seed their skills too', () => {
    const p = emptyProgress();
    p.lessons = { mv2: 'done' };
    seedFromLessons(p, SKILL_MAP, day(0));
    expect(skillStatus(p.skills!['change:C|G'])).toBe('placed');
  });
});

describe('practice time', () => {
  it('adds minutes to the total and to today, and counts days in a row', () => {
    const profile: Profile = { id: 1, name: 'A', color: '#000', minutes: 3 };
    logMinutes(profile, 2.5, day(0));
    logMinutes(profile, 1, day(1));
    logMinutes(profile, 4, day(2));
    expect(profile.minutes).toBe(10.5);
    expect(profile.progress!.days).toEqual({ [dayKey(day(0))]: 2.5, [dayKey(day(1))]: 1, [dayKey(day(2))]: 4 });
    expect(dayStreak(profile.progress!, day(2))).toBe(3);
    expect(dayStreak(profile.progress!, day(3))).toBe(3); // today not started yet
    expect(dayStreak(profile.progress!, day(4))).toBe(0);
  });
});
