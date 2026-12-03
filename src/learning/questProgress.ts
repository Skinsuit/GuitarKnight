// Where a player is on the quest: the lesson up next, and which worlds are open. Pure, so it is tested;
// the Quest screen and the world map use it.
//
// Worlds open in order. A world opens when the one before it is open and either its checkpoint is
// passed or every one of its lessons is done, skipped or passed over (📍). Players can always wander
// back. The recital festival is open any time; Frostfjord's winter carols open for everyone each
// winter; and a grown-up can open every world from the grown-ups' page.
import type { Unit } from '../content/curriculum/types';
import type { Progress } from '../storage/saveData';

/** A lesson the player has dealt with: finished, skipped, or passed over by placement. */
export const covered = (status: string | undefined): boolean =>
  status === 'done' || status === 'skipped' || status === 'placed';

/**
 * Up next: the first untouched lesson after the furthest one the player has finished or skipped, so
 * lessons added to earlier units later don't drag anyone backwards. Lessons passed over by the
 * placement check (📍) don't count as reached: gaps before them come first.
 */
export function upNext<L extends { id: string }>(
  lessons: L[],
  progress: Progress,
  isOpen = (_l: L) => true
): L | undefined {
  const status = (l: L) => progress.lessons[l.id];
  const reached = lessons.findLastIndex((l) => status(l) === 'done' || status(l) === 'skipped');
  return lessons.find((l, i) => i > reached && !status(l) && isOpen(l)) ?? lessons.find((l) => !status(l) && isOpen(l));
}

/** Winter, when Frostfjord's carols are open to everyone: 15 November to 15 January. */
export function isWinter(now = Date.now()): boolean {
  const d = new Date(now);
  const m = d.getMonth(),
    day = d.getDate();
  return (m === 10 && day >= 15) || m === 11 || (m === 0 && day <= 15);
}

export type OpenReason = 'first' | 'earned' | 'festival' | 'winter' | 'grown-up' | 'locked';

export interface WorldState {
  open: boolean;
  /** Why it is open (or 'locked'). */
  reason: OpenReason;
  /** Lessons done, skipped or passed over, out of all its lessons. */
  covered: number;
  total: number;
  /** Its checkpoint is passed. */
  passed: boolean;
  /** The unit before it in the quest (for "pass … to open"), if any. */
  after: Unit | null;
}

/** Each unit's state, by unit id. `allOpen`: a grown-up opened every world. */
export function worldStates(
  units: Unit[],
  progress: Progress,
  { now = Date.now(), allOpen = false }: { now?: number; allOpen?: boolean } = {}
): Map<string, WorldState> {
  const states = new Map<string, WorldState>();
  let previous: { unit: Unit; open: boolean; complete: boolean } | null = null;
  for (const unit of units) {
    const done = unit.lessons.filter((l) => covered(progress.lessons[l.id])).length;
    const passed = !!progress.tests[unit.id];
    let reason: OpenReason;
    if (unit.world === 'bonus') reason = 'festival';
    else if (!previous) reason = 'first';
    else if (previous.open && previous.complete) reason = 'earned';
    else if (allOpen) reason = 'grown-up';
    else if (unit.world === 'frostfjord' && isWinter(now)) reason = 'winter';
    else reason = 'locked';
    const state: WorldState = {
      open: reason !== 'locked',
      reason,
      covered: done,
      total: unit.lessons.length,
      passed,
      after: unit.world === 'bonus' ? null : (previous?.unit ?? null)
    };
    states.set(unit.id, state);
    if (unit.world !== 'bonus') previous = { unit, open: state.open, complete: passed || done === unit.lessons.length };
  }
  return states;
}
