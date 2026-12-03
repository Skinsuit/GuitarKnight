// Unit tests for a player's pace: tempos, changes a minute and targets scaled, standard untouched.
import { describe, expect, it } from 'vitest';
import { paced, pacedSkill, pacedSteps, pacedTarget } from './pace';
import { practiceSteps } from './review';
import { SKILL_MAP } from '../content/skillMap';
import { emptyProgress } from '../storage/saveData';
import type { Step } from '../content/curriculum/types';

const steps: Step[] = [
  { type: 'tip', title: 'Hold it', text: 'Sit up tall.' },
  { type: 'rhythm', title: 'Strum', pattern: 'Folk', bpm: 80 },
  { type: 'change', title: 'C ↔ G', chords: ['C', 'G'], bpm: 60, beats: 2 },
  { type: 'song', title: 'Play', song: 'Mary', mode: 'chords', bpm: 100 },
  { type: 'ladder', title: 'Faster', song: 'Mary', rungs: [60, 80, 100] }
];

describe('pace', () => {
  it('standard leaves everything as written', () => {
    expect(pacedSteps(steps, 'standard')).toBe(steps);
    expect(pacedSteps(steps, undefined)).toBe(steps);
    expect(paced(80, 'bpm')).toBe(80);
  });

  it('gentle slows tempos about 15% (to the nearest 5 BPM); stretch speeds them up', () => {
    const gentle = pacedSteps(steps, 'gentle');
    expect(gentle.map((s) => ('bpm' in s ? s.bpm : 'rungs' in s ? s.rungs : null))).toEqual([
      null,
      70,
      50,
      85,
      [50, 70, 85]
    ]);
    const stretch = pacedSteps(steps, 'stretch');
    expect(stretch[1]).toMatchObject({ bpm: 90 });
    expect(steps[1]).toMatchObject({ bpm: 80 }); // the course itself is untouched
  });

  it('targets follow the pace; clean-run targets do not', () => {
    expect(pacedTarget({ measure: 'cpm', value: 30, days: 2 }, 'gentle')).toEqual({
      measure: 'cpm',
      value: 26,
      days: 2
    });
    expect(pacedTarget({ measure: 'bpm', value: 80, days: 2 }, 'stretch').value).toBe(90);
    const clean = { measure: 'clean', value: 0, days: 3 } as const;
    expect(pacedTarget(clean, 'gentle')).toBe(clean);
    const skill = {
      id: 'change:C|G',
      kind: 'change',
      name: 'C ↔ G change',
      target: { measure: 'cpm', value: 30, days: 2 }
    } as const;
    expect(pacedSkill(skill, 'gentle').target.value).toBe(26);
    expect(pacedSkill(skill, 'standard')).toBe(skill);
  });

  it('never goes absurdly slow', () => {
    expect(paced(30, 'bpm', 'gentle')).toBe(30);
    expect(paced(6, 'cpm', 'gentle')).toBe(6);
  });

  it('practice steps for a new skill start at the paced course tempo and aim at the paced target', () => {
    const p = emptyProgress();
    const [standard] = practiceSteps(p, SKILL_MAP, ['change:C|G'], 0);
    const [gentle] = practiceSteps(p, SKILL_MAP, ['change:C|G'], 0, 'gentle');
    expect(standard.type === 'change' && gentle.type === 'change').toBe(true);
    if (standard.type !== 'change' || gentle.type !== 'change') return;
    expect(gentle.bpm / gentle.beats).toBeLessThan(standard.bpm / standard.beats);
    expect(standard.goal).toContain('Aim: 30 clean changes a minute');
    expect(gentle.goal).toContain('Aim: 26 clean changes a minute');
  });
});
