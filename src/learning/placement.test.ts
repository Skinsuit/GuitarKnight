// Unit tests for the placement check: which skills the answers mean, which lessons are passed over,
// and what gets saved.
import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, UNITS } from '../content/curriculum';
import { SKILL_MAP } from '../content/skillMap';
import { emptyProgress } from '../storage/saveData';
import {
  applyPlacement,
  checkChange,
  knownSkills,
  placeFromSkills,
  placeLessons,
  type PlacementAnswers
} from './placement';
import { recordRun } from './skillState';
import { skillStatus } from './skillState';

const T0 = new Date(2026, 11, 1, 9).getTime();
const beginner: PlacementAnswers = { chords: [], strums: [], notes: 'none', check: null };
const campfire: PlacementAnswers = {
  chords: ['Em', 'Am', 'E', 'A', 'D', 'G', 'C', 'Dm', 'D7', 'A7', 'E7', 'G7', 'F:mini'],
  strums: ['All downs', 'Folk', 'Down-up', 'Waltz'],
  notes: 'top',
  check: 3
};

describe('known skills', () => {
  it('knowing two chords means knowing the change between them', () => {
    const known = knownSkills(campfire, SKILL_MAP);
    expect(known.has('change:C|G')).toBe(true);
    expect(known.has('change:C|F')).toBe(true); // F, the small shape
    expect(known.has('change:Bm|G')).toBe(false);
    expect(known.has('change:Cadd9|G')).toBe(false); // no colour chords
  });

  it('strums count in both time signatures, and easier relatives come along', () => {
    const known = knownSkills(campfire, SKILL_MAP);
    expect(known.has('strum:4/Folk')).toBe(true);
    expect(known.has('strum:4/Half time')).toBe(true); // implied by All downs
    expect(known.has('strum:3/Waltz DU')).toBe(true); // Waltz + Down-up
    expect(known.has('strum:4/D-DU-UDU')).toBe(false);
  });

  it('notes on the top strings, the matching ear levels, and the small-barre gym', () => {
    const known = knownSkills(campfire, SKILL_MAP);
    expect(['notes:1', 'notes:2', 'notes:3'].every((id) => known.has(id))).toBe(true);
    expect(known.has('notes:4')).toBe(false);
    expect(known.has('ear:2')).toBe(true);
    expect(known.has('ear:3')).toBe(false);
    expect(known.has('gym:5x2')).toBe(true);
    expect(known.has('gym:5x6')).toBe(false);
  });

  it('a timed change that had to stop means changes are not known yet', () => {
    const known = knownSkills({ ...campfire, check: 1 }, SKILL_MAP);
    expect([...known].some((id) => id.startsWith('change:'))).toBe(false);
    expect(known.has('strum:4/Folk')).toBe(true);
  });
});

describe('placing lessons', () => {
  it('a beginner starts at the very first lesson', () => {
    const p = placeLessons(UNITS, SKILL_MAP, knownSkills(beginner, SKILL_MAP));
    expect(p.start).toBe(ALL_LESSONS[0].id);
    expect(p.placed).toEqual([]);
  });

  it('a campfire player passes over what they know, but not lessons with something new', () => {
    const p = placeLessons(UNITS, SKILL_MAP, knownSkills(campfire, SKILL_MAP));
    expect(p.placed).toContain('mv2'); // C to G
    expect(p.placed).toContain('mv4'); // G to D
    expect(p.placed.length).toBeGreaterThan(4);
    expect(p.placed).not.toContain('ep1'); // D-DU-UDU is new
    expect(p.start).not.toBeNull();
    expect(p.placed).not.toContain(p.start);
    expect(p.placed.every((id) => !id.startsWith('rl'))).toBe(true); // never the recital festival
  });

  it('saves the placement: lessons marked 📍, skills to check soon, the timed change as a real run', () => {
    const progress = emptyProgress();
    progress.lessons.mv2 = 'done';
    const change = checkChange(campfire, SKILL_MAP)!;
    const result = applyPlacement(progress, campfire, UNITS, SKILL_MAP, { skill: change, cpm: 30 }, T0);
    expect(progress.lessons.mv2).toBe('done'); // finished lessons stay finished
    expect(progress.lessons.mv4).toBe('placed');
    expect(progress.placement).toEqual({ when: T0, experienced: true, lesson: result.start });
    expect(skillStatus(progress.skills!['change:C|G'], T0)).toBe('placed');
    expect(progress.skills![change].runs).toEqual([{ t: T0, r: 3, v: 30 }]);
  });

  it('the timed change is the latest change in the course the player has chords for', () => {
    expect(checkChange({ ...beginner, chords: ['G', 'C'] }, SKILL_MAP)).toBe('change:C|G');
    expect(checkChange({ ...beginner, chords: ['G'] }, SKILL_MAP)).toBeNull();
  });
});

describe('carrying progress into a rewritten course', () => {
  it('a player from the old course gets lessons placed whose skills they already have, once', () => {
    const p = emptyProgress();
    p.lessons = { u1l2: 'done' }; // a lesson from the old course
    const mary = [...SKILL_MAP.skills.values()].find((s) => s.name === 'Mary Had a Little Lamb ★')!;
    recordRun(p, SKILL_MAP.skills.get('change:C|G')!, 3, 20, T0);
    recordRun(p, mary, 3, 75, T0);
    expect(placeFromSkills(p, UNITS, SKILL_MAP)).toBeGreaterThan(0);
    expect(p.lessons.mv2).toBe('placed'); // C ↔ G and Mary: both played cleanly
    expect(p.lessons.mv4).toBeUndefined(); // G ↔ D: never played
    expect(p.course).toBe(2);
    recordRun(p, SKILL_MAP.skills.get('change:D|G')!, 3, 20, T0);
    expect(placeFromSkills(p, UNITS, SKILL_MAP)).toBe(0); // runs once per course version
  });

  it('a brand-new player is left alone', () => {
    const p = emptyProgress();
    expect(placeFromSkills(p, UNITS, SKILL_MAP)).toBe(0);
    expect(p.lessons).toEqual({});
    expect(p.course).toBe(2);
  });
});
