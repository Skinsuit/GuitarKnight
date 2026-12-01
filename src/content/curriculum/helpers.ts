// Small builders used by the curriculum files, so common steps are written the same way everywhere.
import { songWorkout } from '../../learning/songWorkout';
import { library } from '../songs';
import type { GymStep, Lesson, Step, TuneStep } from './types';

/** The tuner step. */
export const tune: TuneStep = { type: 'tune', title: 'Tune up' };

/** A finger-gym step: one finger across `strings` strings at `fret`. */
export const gym = (fret: number, strings: number, goal?: string): GymStep => ({
  type: 'gym',
  title: `Finger gym: ${strings} string${strings === 1 ? '' : 's'}, fret ${fret}`,
  fret,
  strings,
  goal: goal ?? 'Make every string ring, then do the squeezes. Stop if your hand gets sore.'
});

/**
 * A lesson built around one song from its own chart (see learning/songWorkout.ts), so it always
 * matches the song. `before` adds steps in front (usually a tip).
 */
export function songQuest(id: string, title: string, level = 0, before: Step[] = []): Lesson {
  const song = library.find((s) => s.title === title);
  if (!song) throw new Error(`Song quest: no song called "${title}"`);
  const workout = songWorkout(song, level);
  // drop the embedded song objects: curriculum steps refer to songs by title
  const steps = workout.steps.map((step) => {
    const { songObj: _unused, ...rest } = step as Step & { songObj?: unknown };
    return rest as Step;
  });
  return { id, title: `Song quest: ${workout.title}`, quest: true, steps: [...before, ...steps] };
}
