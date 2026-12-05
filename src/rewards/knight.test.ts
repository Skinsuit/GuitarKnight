// Unit tests for the knight: every item has a real lesson, gear comes from lessons, ranks from the
// worlds' checkpoints, and progress made before the knight arrived carries over.
import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, UNITS } from '../content/curriculum';
import { emptyProgress } from '../storage/saveData';
import {
  KNIGHT_GEAR,
  KNIGHT_RANKS,
  SLOTS,
  earnGear,
  earnedItems,
  gains,
  lookOf,
  nextItems,
  rankIndex,
  seedGear,
  soloPassed,
  soloSteps
} from './knight';
import { daysUntil, recitalCountdown } from '../learning/countdown';

describe("the knight's gear", () => {
  it('has five items in each slot, each earned by a different lesson of the course', () => {
    for (const s of SLOTS)
      expect(KNIGHT_GEAR.filter((i) => i.slot === s.id).map((i) => i.level)).toEqual([1, 2, 3, 4, 5]);
    const ids = new Set(ALL_LESSONS.map((l) => l.id));
    for (const i of KNIGHT_GEAR) expect(ids.has(i.lesson), i.lesson).toBe(true);
    expect(new Set(KNIGHT_GEAR.map((i) => i.lesson)).size).toBe(25);
  });

  it('is earned by playing a lesson\'s "on your own" steps (or its concert songs) clean at their tempo', () => {
    for (const item of KNIGHT_GEAR) {
      const lesson = ALL_LESSONS.find((l) => l.id === item.lesson)!;
      const solo = soloSteps(lesson.steps);
      expect(solo.length, item.lesson).toBeGreaterThan(0);
      expect(soloPassed(lesson.steps, [])).toBe(true);
      expect(soloPassed(lesson.steps, [solo[solo.length - 1].title])).toBe(false);
      const others = lesson.steps.filter((s) => !solo.some((a) => a.title === s.title));
      expect(
        soloPassed(
          lesson.steps,
          others.map((s) => s.title)
        )
      ).toBe(true);
    }
    const rehearsal = ALL_LESSONS.find((l) => l.id === 'rl9')!;
    expect(soloSteps(rehearsal.steps).map((s) => s.title)).toEqual(['Concert: Hark!', 'Concert: Angels']);
  });

  it('starts bare, and each lesson earns its item once', () => {
    const p = emptyProgress();
    seedGear(p);
    expect(lookOf(p)).toEqual({ head: 0, body: 0, hands: 0, ride: 0, guitar: 0 });
    expect(earnGear(p, 'mv2')?.name).toBe('Wool cloak');
    expect(earnGear(p, 'mv2')).toBeUndefined(); // already his
    expect(earnGear(p, 'mv1')).toBeUndefined(); // no item for this lesson
    expect(lookOf(p).body).toBe(1);
  });

  it('shows the highest item in a slot, and offers the lowest one missing next', () => {
    const p = emptyProgress();
    p.gear = { mm3: 1 }; // chainmail, without the cloak or the jerkin
    expect(lookOf(p).body).toBe(3);
    expect(nextItems(p).find((i) => i.slot === 'body')!.name).toBe('Wool cloak');
    expect(nextItems(p)).toHaveLength(5);
  });

  it('carries over lessons finished before the knight arrived, and lessons the placement check passed over', () => {
    const p = emptyProgress();
    p.lessons = { mv2: 'done', mv6: 'skipped', mv7: 'placed' };
    seedGear(p);
    expect(earnedItems(p).map((i) => i.name)).toEqual(['Wool cloak', 'Cigar-box guitar']);
    p.lessons.ww3 = 'done'; // finished later: earns its gear only through earnGear
    seedGear(p);
    expect(earnedItems(p)).toHaveLength(2);
  });
});

describe("the knight's ranks", () => {
  it('has nine, one for each world after the start', () => {
    expect(KNIGHT_RANKS).toHaveLength(9);
    const worlds = UNITS.filter((u) => u.world !== 'bonus').map((u) => u.id);
    expect(KNIGHT_RANKS.slice(1).map((r) => r.unit)).toEqual(worlds);
  });

  it('goes up for each world cleared, by its checkpoint or by finishing every lesson', () => {
    const p = emptyProgress();
    expect(rankIndex(UNITS, p)).toBe(0);
    p.tests.meadowvale = true;
    expect(KNIGHT_RANKS[rankIndex(UNITS, p)].title).toBe('Stable boy');
    for (const l of UNITS.find((u) => u.id === 'woods')!.lessons) p.lessons[l.id] = 'placed';
    expect(KNIGHT_RANKS[rankIndex(UNITS, p)].title).toBe('Page');
    p.tests.recital = true; // the Christmas Recital gives no rank
    expect(rankIndex(UNITS, p)).toBe(2);
  });

  it('reports what a lesson or checkpoint brought', () => {
    const p = emptyProgress();
    seedGear(p);
    const before = { items: earnedItems(p), rank: rankIndex(UNITS, p) };
    earnGear(p, 'mv7');
    p.tests.meadowvale = true;
    const got = gains(before, { items: earnedItems(p), rank: rankIndex(UNITS, p) });
    expect(got.items.map((i) => i.name)).toEqual(['Cigar-box guitar']);
    expect(got.rank?.title).toBe('Stable boy');
  });
});

describe('the recital countdown', () => {
  it('counts whole days to the recital, and stops once it is over', () => {
    const dec5 = new Date(2026, 11, 5, 20, 30).getTime();
    expect(daysUntil('2027-01-30', dec5)).toBe(56);
    expect(recitalCountdown(dec5)).toMatch(/^56 days to the Christmas Recital \(Saturday 30 January\)$/);
    expect(recitalCountdown(new Date(2027, 0, 29, 8).getTime())).toBe('The Christmas Recital is tomorrow!');
    expect(recitalCountdown(new Date(2027, 0, 30, 23).getTime())).toMatch(/today/);
    expect(recitalCountdown(new Date(2027, 0, 31).getTime())).toBeNull();
  });
});
