// Unit tests for the parent page's report: minutes per day, skill counts, what to help with, and
// what is getting faster.
import { describe, expect, it } from 'vitest';
import { skillOf } from '../content/skillMap';
import { emptyProgress, type Profile } from '../storage/saveData';
import { playerReport } from './report';
import { DAY, dayKey, logMinutes, markPlaced, recordRun } from './skillState';

const T0 = new Date(2026, 11, 1, 18).getTime(); // a Tuesday evening

function player(): Profile {
  const profile: Profile = { id: 1, name: 'A', color: '#000', minutes: 0, progress: emptyProgress() };
  const p = profile.progress!;
  logMinutes(profile, 12, T0 - 2 * DAY);
  logMinutes(profile, 9, T0 - DAY);
  logMinutes(profile, 15, T0);
  logMinutes(profile, 30, T0 - 10 * DAY); // last week
  // C ↔ G is getting faster
  for (const [k, v] of [15, 18, 22, 28].entries()) recordRun(p, skillOf('change:C|G'), 3, v, T0 - (3 - k) * DAY);
  // D ↔ G had to stop today
  recordRun(p, skillOf('change:D|G'), 3, 15, T0 - DAY);
  recordRun(p, skillOf('change:D|G'), 1, 20, T0);
  // Folk strum: slips twice
  recordRun(p, skillOf('strum:4/Folk'), 2, 70, T0 - DAY);
  recordRun(p, skillOf('strum:4/Folk'), 2, 70, T0);
  markPlaced(p, 'strum:4/All downs', T0);
  return profile;
}

describe('parent report', () => {
  it('minutes for each of the last 14 days, this week’s total and the streak', () => {
    const r = playerReport(player().progress, skillOf, T0);
    expect(r.days).toHaveLength(14);
    expect(r.days.at(-1)).toEqual({ day: dayKey(T0), label: 'Tue 1', minutes: 15 });
    expect(r.minutesThisWeek).toBe(36);
    expect(r.streak).toBe(4); // practice runs 3 days ago count too
  });

  it('counts skills by how they stand', () => {
    const r = playerReport(player().progress, skillOf, T0);
    expect(r.counts).toMatchObject({ learning: 1, shaky: 2, placed: 1 });
    expect(r.skills.find((s) => s.id === 'change:C|G')).toMatchObject({ best: '28 changes a minute' });
    expect(r.chords).toEqual(['C', 'G', 'D']);
  });

  it('suggests helping with shaky skills first, with a tip for each', () => {
    const r = playerReport(player().progress, skillOf, T0);
    expect(r.helpWith.map((h) => h.id)).toEqual(['change:D|G', 'strum:4/Folk']);
    expect(r.helpWith[0].why).toBe('Had to stop last time.');
    expect(r.helpWith[0].tip).toContain('D ↔ G');
  });

  it('shows the biggest speed-ups, from the first run to the best', () => {
    const r = playerReport(player().progress, skillOf, T0);
    expect(r.faster[0]).toMatchObject({ id: 'change:C|G', first: 15, best: 28, unit: 'changes a minute' });
    expect(r.faster[0].values).toHaveLength(4);
  });

  it('lists what was practised each day this week, newest first', () => {
    const r = playerReport(player().progress, skillOf, T0);
    expect(r.recent[0].label).toBe('Tue 1');
    expect(r.recent[0].names).toEqual(expect.arrayContaining(['C ↔ G change', 'D ↔ G change', 'Folk strum']));
  });

  it('a player who has never practised gets an empty report', () => {
    const r = playerReport(undefined, skillOf, T0);
    expect(r.minutesThisWeek).toBe(0);
    expect(r.skills).toEqual([]);
    expect(r.helpWith).toEqual([]);
  });
});
