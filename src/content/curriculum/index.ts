// The GuitarKnight course: three stages of units, each unit a handful of lessons plus a test.
//   Squire (beginner):     units 1–7  (squire.ts)
//   Knight (intermediate): units 8–11 (knight.ts)
//   Bonus:                 recital prep and seasonal songbooks (bonus.ts) — open any time
// Lessons take about 10–15 minutes. Nothing is locked: any lesson can be opened or skipped, and passing
// a unit's test completes the whole unit. Step types are described in types.ts.
//
// Three threads run through the course:
//   * Song quests — lessons built from one song's own chart (helpers.ts → learning/songWorkout.ts).
//   * Song levels — later units come back to earlier songs at ★★ / ★★★ with richer chords.
//   * Finger gym — a minute or two of barre strength work from unit 4, so the full barre in
//     unit 11 is one more small step rather than a wall.
import { BONUS_UNITS } from './bonus';
import { KNIGHT_UNITS } from './knight';
import { SQUIRE_UNITS } from './squire';
import type { Lesson, Stage, StageId, Unit } from './types';

export type { Lesson, Stage, StageId, Step, Unit } from './types';

export const STAGES: Record<StageId, Stage> = {
  squire: { title: 'Squire', emoji: '⚔️', about: 'Beginner: open chords, steady strumming, reading melodies.' },
  knight: {
    title: 'Knight',
    emoji: '🛡️',
    about: 'Intermediate: colour chords, walking bass lines, and barre chords — one small step at a time.'
  },
  bonus: {
    title: 'Bonus',
    emoji: '🎁',
    about: 'Recital prep and seasonal songbooks. Open them any time — they never get in the way of the main quest.'
  }
};

/** Every unit, in course order. */
export const UNITS: Unit[] = [...SQUIRE_UNITS, ...KNIGHT_UNITS, ...BONUS_UNITS];

/** Every lesson in course order, each with a link back to its unit. */
export const ALL_LESSONS: (Lesson & { unit: Unit })[] = UNITS.flatMap((u) => u.lessons.map((l) => ({ ...l, unit: u })));
