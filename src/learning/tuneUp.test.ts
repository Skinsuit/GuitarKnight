// Unit tests for the lesson log and the tune-up report built from it.
import { describe, expect, it } from 'vitest';
import { emptyProgress, type LessonLogEntry, type Profile } from '../storage/saveData';
import { KEEP_LOG, logLesson } from './lessonLog';
import { logLine, tuneUp, tuneUpText } from './tuneUp';
import { VERSION } from '../app/version';

const NOW = new Date(2026, 11, 10, 18).getTime();
const DAY = 86_400_000;
const entry = (over: Partial<LessonLogEntry>): LessonLogEntry => ({
  id: 'mv1',
  title: 'Your first chord',
  t: NOW - DAY,
  min: 6,
  end: 'done',
  r: [3, 3],
  ...over
});
const player = (log: LessonLogEntry[], pace?: Profile['pace']): Profile => ({
  id: 1,
  name: 'Sam',
  color: '#e4572e',
  minutes: 0,
  ...(pace ? { pace } : {}),
  progress: { ...emptyProgress(), log }
});

describe('lesson log', () => {
  it('keeps the latest entries only', () => {
    const p = emptyProgress();
    for (let k = 0; k < KEEP_LOG + 5; k++) logLesson(p, entry({ t: k }));
    expect(p.log).toHaveLength(KEEP_LOG);
    expect(p.log![0].t).toBe(5);
  });
});

describe('tune-up report', () => {
  it('finds hard spots, too-easy spots and unclear ones', () => {
    const r = tuneUp(
      player([
        entry({ id: 'mv5', title: 'C ↔ D', r: [1, 1, 2], again: 2, feel: 'hard' }),
        entry({ id: 'mv5', title: 'C ↔ D', r: [2, 3], feel: 'right' }),
        entry({ id: 'mv2', title: 'G', r: [3, 3, 3], feel: 'easy' }),
        entry({ id: 'mv3', title: 'Strum', r: [3], feel: 'right', lost: true }),
        entry({ id: 'mv4', title: 'Skip me', r: [], end: 'skipped' }),
        entry({ id: 'mv6', title: 'Left', r: [1], end: 'left', min: 0.4 }),
        entry({ id: 'mv7', title: 'Just looked', r: [], end: 'left', min: 0.2 }),
        entry({ id: 'checkpoint:meadowvale', title: 'Test', r: [3, 2], end: 'notyet', feel: 'right' }),
        entry({ id: 'old', title: 'Long ago', t: NOW - 30 * DAY, feel: 'hard' })
      ]),
      NOW
    );
    expect(r.runs).toBe(8);
    expect(r.days).toBe(1);
    expect(r.feel).toEqual({ easy: 1, right: 3, hard: 1, lost: 1 });
    expect(r.hard.map((s) => [s.id, s.why])).toEqual([
      ['mv5', 'felt too hard · had to stop ×2 · tried again ×2'],
      ['checkpoint:meadowvale', 'checkpoint not yet']
    ]);
    expect(r.easy.map((s) => s.id)).toEqual(['mv2']);
    expect(r.unclear.map((s) => [s.id, s.why])).toEqual([
      ['mv3', 'not sure what to do'],
      ['mv6', 'left part-way'], // same score as a skip: by name
      ['mv4', 'skipped']
    ]);
  });

  it('suggests a gentler pace after a run of struggles, and a stretch when it is all too easy', () => {
    const tough = Array.from({ length: 5 }, (_, k) =>
      entry({ id: `l${k}`, r: [1, 1], feel: k < 3 ? 'hard' : 'right' })
    );
    expect(tuneUp(player(tough), NOW).suggest?.pace).toBe('gentle');
    expect(tuneUp(player(tough, 'gentle'), NOW).suggest).toBeNull();
    expect(tuneUp(player(tough, 'stretch'), NOW).suggest?.pace).toBe('standard');
    const easy = Array.from({ length: 5 }, (_, k) => entry({ id: `l${k}`, feel: 'easy' }));
    expect(tuneUp(player(easy), NOW).suggest?.pace).toBe('stretch');
    expect(tuneUp(player(easy.slice(0, 3)), NOW).suggest).toBeNull(); // too little to go on
    // reviews and practice rooms don't count toward the pace
    const rooms = easy.map((e) => ({ ...e, id: `room:x/${e.id}` }));
    expect(tuneUp(player(rooms), NOW).suggest).toBeNull();
  });

  it('writes a plain-text report with every log line', () => {
    const e = entry({ id: 'mv5', title: 'C ↔ D', r: [3, 2, 1], again: 1, feel: 'hard', lost: true, pace: 'gentle' });
    expect(logLine(e)).toMatch(/^2026-12-09 18:00 · mv5 C ↔ D · 6 min · ✓~✗ · again 1 · done · 😵 🤔 · \(gentle\)$/);
    const profile = player([e]);
    const text = tuneUpText([{ profile, report: tuneUp(profile, NOW), shaky: ['C ↔ D change'] }], '3D 60 fps', NOW);
    expect(text).toContain(`GuitarKnight ${VERSION} tune-up report · 2026-12-10 18:00`);
    expect(text).toContain('== Sam · pace Standard · daily goal 15 min ==');
    expect(text).toContain('Hard spots:\n- C ↔ D: felt too hard · had to stop · tried again');
    expect(text).toContain('Shaky skills: C ↔ D change');
    expect(text).toContain('  2026-12-09 18:00 · mv5 C ↔ D');
  });
});
