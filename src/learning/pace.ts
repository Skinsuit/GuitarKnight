// A player's pace: the course as written (standard), a little gentler, or a little more of a stretch.
// It scales every tempo the course asks for (strums, chord changes, songs, tempo ladders, checkpoints)
// and the targets skills are measured against, so the same course suits a 9-year-old and an
// 11-year-old. Set per player on the grown-ups' page. Reviews already start at the player's own
// working tempo, so only their caps and the targets they show change.
import type { Step } from '../content/curriculum/types';
import type { Profile } from '../storage/saveData';
import type { Skill, Target } from './skills';

export type Pace = NonNullable<Profile['pace']>;

export const PACES: Record<Pace, { emoji: string; label: string; factor: number; about: string }> = {
  gentle: {
    emoji: '🐢',
    label: 'Gentle',
    factor: 0.85,
    about: 'Tempos and targets about 15% lower: for a younger player, or a tricky patch.'
  },
  standard: { emoji: '🚶', label: 'Standard', factor: 1, about: 'The course as written.' },
  stretch: {
    emoji: '🚀',
    label: 'Stretch',
    factor: 1.15,
    about: 'Tempos and targets about 15% higher: for a player who finds it easy.'
  }
};

const factor = (pace?: Pace) => PACES[pace ?? 'standard']?.factor ?? 1;

/** A tempo (rounded to 5 BPM, never below 30) or changes a minute (whole, never below 6) at a pace. */
export function paced(value: number, measure: 'bpm' | 'cpm', pace?: Pace): number {
  const f = factor(pace);
  if (f === 1) return value;
  return measure === 'bpm' ? Math.max(30, Math.round((value * f) / 5) * 5) : Math.max(6, Math.round(value * f));
}

/** A skill's target at a pace (clean-run targets don't change). */
export function pacedTarget(target: Target, pace?: Pace): Target {
  if (target.measure === 'clean' || factor(pace) === 1) return target;
  return { ...target, value: paced(target.value, target.measure, pace) };
}

export const pacedSkill = (skill: Skill, pace?: Pace): Skill =>
  factor(pace) === 1 ? skill : { ...skill, target: pacedTarget(skill.target, pace) };

/** A lesson's steps with their tempos at a pace (the same steps for the standard pace). */
export function pacedSteps(steps: Step[], pace?: Pace): Step[] {
  if (factor(pace) === 1) return steps;
  return steps.map((s): Step => {
    switch (s.type) {
      case 'rhythm':
      case 'change':
      case 'song':
        return { ...s, bpm: paced(s.bpm, 'bpm', pace) };
      case 'ladder':
        return { ...s, rungs: s.rungs.map((r) => paced(r, 'bpm', pace)) };
      default:
        return s;
    }
  });
}
