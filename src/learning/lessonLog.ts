// The lesson log: one short line for every lesson, checkpoint, warm-up or practice-room challenge a
// player opens: how long it took, how each part was rated, how often they tried again, how it ended,
// and (for lessons) how it felt to them. It feeds the grown-ups' tune-up report (learning/tuneUp.ts),
// which shows where the course is too hard, too easy, or unclear. Only the latest entries are kept.
import type { LessonLogEntry, Progress } from '../storage/saveData';

/** How many entries each player keeps (a few months of daily practice). */
export const KEEP_LOG = 200;

export type Feel = NonNullable<LessonLogEntry['feel']>;

/** The kids' answers to "How was that?", in the order they are shown. */
export const FEELS: { feel: Feel; emoji: string; label: string }[] = [
  { feel: 'easy', emoji: '😴', label: 'Too easy' },
  { feel: 'right', emoji: '🙂', label: 'Just right' },
  { feel: 'hard', emoji: '😵', label: 'Too hard' }
];

export function logLesson(progress: Progress, entry: LessonLogEntry): void {
  if (!progress.log) progress.log = [];
  const log = progress.log; // read back: Svelte's reactive copy
  log.push(entry);
  if (log.length > KEEP_LOG) log.splice(0, log.length - KEEP_LOG);
}
