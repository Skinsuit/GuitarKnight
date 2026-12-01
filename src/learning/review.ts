// Warm-up review: a short lesson mixed from lessons the player has already finished, so old chord
// changes, strums and songs keep coming back. Least-recently-reviewed first.
import type { Step, Unit } from '../content/curriculum/types';
import type { Progress } from '../storage/saveData';

type ReviewKind = 'change' | 'rhythm' | 'song' | 'gym';
interface Candidate {
  key: string;
  step: Step;
  /** The lesson it came from. */
  from: string;
  /** Position in the course; later lessons have higher numbers. */
  order: number;
}

/** A key that identifies the same practice item across lessons (null = not reviewable). */
function reviewKey(step: Step): string | null {
  switch (step.type) {
    case 'change':
      return step.chords.length <= 3 ? `c:${step.chords.join('|')}` : null;
    case 'rhythm':
      return `r:${step.timeSig ?? 4}:${step.pattern}`;
    case 'song':
      return step.mode === 'chords' && step.loop == null ? `s:${step.song}@${step.level ?? 0}` : null;
    case 'gym':
      return `g:${step.fret}x${step.strings}`;
    default:
      return null;
  }
}

/** Today's warm-up, or null if the player hasn't finished enough lessons yet. */
export function buildReview(progress: Progress, units: Unit[]): { keys: string[]; steps: Step[] } | null {
  const seen = progress.review?.seen ?? {};
  const pool: Record<ReviewKind, Map<string, Candidate>> = {
    change: new Map(),
    rhythm: new Map(),
    song: new Map(),
    gym: new Map()
  };
  let order = 0;
  for (const unit of units) {
    for (const lesson of unit.lessons) {
      if (progress.lessons[lesson.id] !== 'done') continue;
      for (const step of lesson.steps) {
        const key = reviewKey(step);
        // a later lesson's version of the same item wins
        if (key) pool[step.type as ReviewKind].set(key, { key, step, from: lesson.title, order: order++ });
      }
    }
  }
  const oldest = (kind: ReviewKind) =>
    [...pool[kind].values()].sort((a, b) => (seen[a.key] ?? 0) - (seen[b.key] ?? 0) || a.order - b.order);
  const newest = (kind: ReviewKind) => [...pool[kind].values()].sort((a, b) => b.order - a.order)[0];

  const picks: Candidate[] = [];
  const add = (item: Candidate | undefined) => {
    if (item && !picks.includes(item)) picks.push(item);
  };
  add(newest('gym')); // today's strength work: the latest gym the player reached
  const changes = oldest('change');
  add(changes[0]);
  add(newest('change')); // keep the newest change fresh too
  add(changes[1]);
  add(oldest('rhythm')[0]);
  add(oldest('song')[0]);
  if (picks.length < 2) return null;

  return {
    keys: picks.map((p) => p.key),
    steps: picks.map(({ step, from }): Step =>
      step.type === 'echo'
        ? step
        : {
            ...step,
            goal: `Flashback from “${from}”. ${step.type === 'change' ? 'One smooth minute.' : (step.goal ?? '')}`.trim()
          }
    )
  };
}

/** Records a finished review. True the first time on a given day (that earns a build part). */
export function finishReview(progress: Progress, keys: string[]): boolean {
  const r = (progress.review ??= { n: 0, seen: {}, day: '' });
  r.n++;
  keys.forEach((k) => (r.seen[k] = r.n));
  const today = new Date().toDateString();
  const first = r.day !== today;
  r.day = today;
  return first;
}
