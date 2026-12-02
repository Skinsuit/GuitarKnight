// Unit tests for today's plan: which items it holds, what fits the daily minutes, ticking items off,
// and the skills that "keep going" practises.
import { describe, expect, it } from 'vitest';
import { ALL_LESSONS } from '../content/curriculum';
import { SKILL_MAP } from '../content/skillMap';
import { emptyProgress, type Profile } from '../storage/saveData';
import { dailyPlan, markDone, stillLearning, type PlanInput } from './dailyPlan';
import { logMinutes, recordRun } from './skillState';

const T0 = new Date(2026, 11, 2, 16).getTime();
const DAY = 86_400_000;
const full: PlanInput = {
  warmup: { items: 4, due: 6 },
  practise: { ids: ['change:C|G'], names: ['C ↔ G change'] },
  next: { title: 'G to D', where: 'World 1 · Meadowvale' },
  song: { title: 'Mary Had a Little Lamb' }
};

describe('daily plan', () => {
  it('lists warm-up, keep going, the next lesson, and a song if it fits', () => {
    const plan = dailyPlan(emptyProgress(), 20, full, T0);
    expect(plan.items.map((i) => i.kind)).toEqual(['warmup', 'practise', 'lesson', 'song']);
    expect(plan.items[0]).toMatchObject({ minutes: 6, detail: '6 skills are due' });
    expect(plan.finished).toBe(false);
  });

  it('leaves the song out when the day is already full', () => {
    const plan = dailyPlan(emptyProgress(), 15, full, T0); // 6 + 2 + 8 = 16 minutes already
    expect(plan.items.map((i) => i.kind)).toEqual(['warmup', 'practise', 'lesson']);
  });

  it('ticks items off as they are done today, and is finished when all are', () => {
    const p = emptyProgress();
    markDone(p, 'warmup', T0);
    markDone(p, 'lesson', T0);
    recordRun(p, SKILL_MAP.skills.get('change:C|G')!, 3, 15, T0); // keep going: practised today
    const plan = dailyPlan(p, 15, full, T0);
    expect(plan.items.every((i) => i.done)).toBe(true);
    expect(plan.items.find((i) => i.kind === 'lesson')!.title).toBe('▶ G to D');
    expect(plan.finished).toBe(true);
    expect(dailyPlan(p, 15, full, T0 + DAY).items.some((i) => i.done)).toBe(false); // a new day
  });

  it('reaching the day’s minutes also counts as finished, and the streak is counted', () => {
    const profile: Profile = { id: 1, name: 'A', color: '#000', minutes: 0, progress: emptyProgress() };
    logMinutes(profile, 10, T0 - DAY);
    logMinutes(profile, 16, T0);
    const plan = dailyPlan(profile.progress!, 15, full, T0);
    expect(plan).toMatchObject({ minutesToday: 16, finished: true, streak: 2 });
  });

  it("a finished lesson stays on the list under its own name; the next one isn't marked done", () => {
    const p = emptyProgress();
    markDone(p, 'lesson', T0, 'C to G');
    const lesson = dailyPlan(p, 15, full, T0).items.find((i) => i.kind === 'lesson')!;
    expect(lesson).toMatchObject({ title: '▶ C to G', done: true });
  });

  it('a done warm-up stays on the list even when nothing more is due', () => {
    const p = emptyProgress();
    markDone(p, 'warmup', T0);
    const plan = dailyPlan(p, 15, { ...full, warmup: null }, T0);
    expect(plan.items[0]).toMatchObject({ kind: 'warmup', done: true });
  });
});

describe('keep going', () => {
  const order = ALL_LESSONS.map((l) => l.id);

  it('practises new techniques from the latest finished lessons that are not learned yet', () => {
    const p = emptyProgress();
    p.lessons = { mv1: 'done', mv2: 'done', mv4: 'done' };
    expect(stillLearning(p, SKILL_MAP, order, T0)).toEqual(['change:C|G', 'change:D|G']);
  });

  it('drops a skill once it is learned', () => {
    const p = emptyProgress();
    p.lessons = { mv2: 'done' };
    const cg = SKILL_MAP.skills.get('change:C|G')!;
    recordRun(p, cg, 3, 30, T0 - DAY);
    recordRun(p, cg, 3, 30, T0);
    expect(stillLearning(p, SKILL_MAP, order, T0)).toEqual([]);
  });
});
