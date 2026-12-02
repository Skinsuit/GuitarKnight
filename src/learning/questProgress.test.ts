// Unit tests for quest progress: the lesson up next, worlds opening in order, the winter carols,
// the grown-up override, and a world's own review.
import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, UNITS } from '../content/curriculum';
import { SKILL_MAP } from '../content/skillMap';
import { emptyProgress } from '../storage/saveData';
import { upNext, isWinter, worldStates } from './questProgress';
import { buildReview } from './review';
import { recordRun } from './skillState';

const SUMMER = new Date(2026, 6, 1).getTime();
const DECEMBER = new Date(2026, 11, 2).getTime();
const byWorld = (w: string) => UNITS.find((u) => u.world === w)!;

describe('up next', () => {
  it('is the first lesson for a new player, then the one after the furthest finished', () => {
    const p = emptyProgress();
    expect(upNext(ALL_LESSONS, p)!.id).toBe('mv1');
    p.lessons = { mv1: 'done', mv3: 'done' };
    expect(upNext(ALL_LESSONS, p)!.id).toBe('mv4'); // mv2 stays open on the map, but doesn't drag back
  });

  it('placed lessons are not "reached": a gap before them comes first', () => {
    const p = emptyProgress();
    p.lessons = { mv2: 'placed', mv3: 'placed' };
    expect(upNext(ALL_LESSONS, p)!.id).toBe('mv1');
  });

  it('skips lessons in worlds that are not open', () => {
    const p = emptyProgress();
    const open = (l: (typeof ALL_LESSONS)[number]) => l.unit.world === 'castle';
    expect(upNext(ALL_LESSONS, p, open)!.id).toBe('kc1');
  });
});

describe('worlds open in order', () => {
  it('only the first world and the festival are open at the start (outside winter)', () => {
    const states = worldStates(UNITS, emptyProgress(), { now: SUMMER });
    const open = UNITS.filter((u) => states.get(u.id)!.open).map((u) => u.world);
    expect(open).toEqual(['meadowvale', 'bonus']);
    expect(states.get('woods')).toMatchObject({ open: false, reason: 'locked', after: byWorld('meadowvale') });
  });

  it('a passed checkpoint opens the next world', () => {
    const p = emptyProgress();
    p.tests.meadowvale = true;
    const states = worldStates(UNITS, p, { now: SUMMER });
    expect(states.get('woods')).toMatchObject({ open: true, reason: 'earned' });
    expect(states.get('caverns')!.open).toBe(false);
  });

  it('so does every lesson being done, skipped or passed over', () => {
    const p = emptyProgress();
    byWorld('meadowvale').lessons.forEach((l, i) => (p.lessons[l.id] = i % 2 ? 'placed' : 'done'));
    const states = worldStates(UNITS, p, { now: SUMMER });
    expect(states.get('meadowvale')).toMatchObject({ covered: 7, total: 7 });
    expect(states.get('woods')!.open).toBe(true);
  });

  it('Frostfjord’s carols open for everyone in winter', () => {
    expect(isWinter(DECEMBER)).toBe(true);
    expect(isWinter(new Date(2027, 0, 10).getTime())).toBe(true);
    expect(isWinter(SUMMER)).toBe(false);
    expect(worldStates(UNITS, emptyProgress(), { now: DECEMBER }).get('frostfjord')).toMatchObject({
      open: true,
      reason: 'winter'
    });
  });

  it('a grown-up can open every world', () => {
    const states = worldStates(UNITS, emptyProgress(), { now: SUMMER, allOpen: true });
    expect([...states.values()].every((s) => s.open)).toBe(true);
  });
});

describe("a world's review stone", () => {
  it('reviews only skills that world teaches', () => {
    const p = emptyProgress();
    const t = SUMMER;
    for (const id of ['change:C|G', 'change:D|G', 'change:Am|C', 'change:C|Dm'])
      recordRun(p, SKILL_MAP.skills.get(id)!, 3, 15, t);
    const meadowvale = new Set(byWorld('meadowvale').lessons.map((l) => l.id));
    const only = (id: string) => meadowvale.has(SKILL_MAP.skills.get(id)?.firstLesson ?? '');
    const review = buildReview(p, SKILL_MAP, t + 2 * 86_400_000, only)!;
    expect(review.skills.sort()).toEqual(['change:C|G', 'change:D|G']);
  });
});
