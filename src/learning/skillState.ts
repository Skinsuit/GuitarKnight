// What each player can do: one record per skill, updated every time a skill is practiced and rated.
// The records drive three things:
//
//   * Mastery. A skill is learned when its target (see skills.ts) is met in a clean run on enough
//     different days. Doing it again on another day shows it has stuck, not just that it went well once.
//   * Spaced review. Each skill has a review date. A clean run pushes it further out (1, 2, 4, 8 …
//     days), a run with slips nudges it out a little, and a run that had to stop brings it back to
//     tomorrow. The daily warm-up is built from whatever is due (review.ts).
//   * Adaptive tempo. After 3 clean runs in a row the practice tempo goes up a step; after a run that
//     had to stop it comes down a step. This "3 up, 1 down" rule settles where about 80% of runs are
//     clean: hard enough to grow, easy enough to keep going.
//
// Every function takes `now` (ms since 1970) so the tests can run on a fake clock.
import type { Profile, Progress, Rating, SkillRecord } from '../storage/saveData';
import { emptyProgress } from '../storage/saveData';
import type { Skill, SkillMap, Target } from './skills';

export const DAY = 86_400_000;
/** The longest gap between reviews, in days. */
export const MAX_INTERVAL = 60;
/** Until a skill is learned, its reviews stay at most this many days apart. */
const LEARNING_INTERVAL = 4;
/** How many runs each skill keeps (enough for the parent page's charts). */
const KEEP_RUNS = 40;

export const RATINGS: { r: Rating; emoji: string; label: string }[] = [
  { r: 3, emoji: '😃', label: 'Clean' },
  { r: 2, emoji: '😬', label: 'A few slips' },
  { r: 1, emoji: '😣', label: 'Had to stop' }
];

/** The local calendar day of a time, as YYYY-MM-DD. */
export function dayKey(t: number): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Midnight at the start of a time's local day. */
export function startOfDay(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** A fresh record for a skill never practiced. */
export const emptyRecord = (): SkillRecord => ({ runs: [], metOn: [], streak: 0, interval: 0, due: 0 });

/** The player's records, created on first use. (Read back after assigning, so Svelte's reactive copy is returned.) */
export function skillRecords(progress: Progress): Record<string, SkillRecord> {
  if (!progress.skills) progress.skills = {};
  return progress.skills;
}

/** How far adaptive tempo moves in one step: bigger while still far below the target. */
export function tempoStep(target: Target, value: number): number {
  const far = value < target.value * 0.7;
  return target.measure === 'cpm' ? (far ? 4 : 2) : far ? 10 : 5;
}
const lowestTempo = (target: Target) => (target.measure === 'cpm' ? 6 : 40);

/**
 * Records one practice run of a skill and updates its mastery, review date and adaptive tempo.
 * `value` is the tempo or changes a minute it was played at (when the skill measures one);
 * `mic` is the microphone check's score, if one ran.
 */
export function recordRun(
  progress: Progress,
  skill: Skill,
  rating: Rating,
  value?: number,
  now = Date.now(),
  mic?: number
): SkillRecord {
  const records = skillRecords(progress);
  if (!records[skill.id]) records[skill.id] = emptyRecord();
  const rec = records[skill.id];
  const { target } = skill;
  const measured = target.measure !== 'clean' && value != null && value > 0;
  const today = dayKey(now);
  const practicedToday = rec.runs.some((run) => dayKey(run.t) === today);

  rec.runs.push({ t: now, r: rating, ...(measured ? { v: value } : {}), ...(mic != null ? { mic } : {}) });
  if (rec.runs.length > KEEP_RUNS) rec.runs.splice(0, rec.runs.length - KEEP_RUNS);
  delete rec.placed;

  // Mastery: the target met cleanly, counted once per day.
  const meets = rating === 3 && (target.measure === 'clean' || (measured && value! >= target.value));
  if (meets && !rec.metOn.includes(today)) rec.metOn.push(today);
  if (!rec.learned && rec.metOn.length >= target.days) rec.learned = now;
  if (rating === 3 && measured) rec.best = Math.max(rec.best ?? 0, value!);

  // Adaptive tempo: 3 clean in a row → up a step; had to stop → down a step.
  if (measured) {
    if (rating === 3) {
      rec.tempo = Math.max(rec.tempo ?? value!, value!);
      if (++rec.streak >= 3) {
        rec.tempo += tempoStep(target, rec.tempo);
        rec.streak = 0;
      }
    } else if (rating === 2) {
      rec.streak = 0;
      rec.tempo ??= value!;
    } else {
      rec.streak = 0;
      const from = Math.min(rec.tempo ?? value!, value!);
      rec.tempo = Math.max(lowestTempo(target), from - tempoStep(target, from));
    }
  } else if (rating < 3) rec.streak = 0;

  // Spaced review. The gap grows once a day at most, so practicing twice today doesn't skip ahead.
  if (rating === 1) rec.interval = 1;
  else if (!practicedToday || rec.interval === 0) {
    const grown = rec.interval === 0 ? 1 : Math.round(rec.interval * (rating === 3 ? 2 : 1.2));
    rec.interval = Math.min(rec.learned ? MAX_INTERVAL : LEARNING_INTERVAL, Math.max(1, grown));
  }
  rec.due = startOfDay(now) + rec.interval * DAY;
  return rec;
}

export type SkillStatus = 'new' | 'placed' | 'learning' | 'shaky' | 'due' | 'learned';

export const STATUS_LABEL: Record<SkillStatus, string> = {
  new: 'Not started',
  placed: 'To check',
  learning: 'Learning',
  shaky: 'Shaky',
  due: 'Due for review',
  learned: 'Learned'
};

/**
 * Where a skill stands. Shaky: the last run had to stop, or two of the last three weren't clean.
 * Due: learned, and its review date has come.
 */
export function skillStatus(rec: SkillRecord | undefined, now = Date.now()): SkillStatus {
  if (!rec || (!rec.runs.length && !rec.placed)) return 'new';
  if (rec.placed) return 'placed';
  const recent = rec.runs.slice(-3);
  if (recent.at(-1)!.r === 1 || recent.filter((run) => run.r < 3).length >= 2) return 'shaky';
  if (!rec.learned) return 'learning';
  return rec.due <= now ? 'due' : 'learned';
}

/** True when the skill's review date has come. */
export const isDue = (rec: SkillRecord | undefined, now = Date.now()): boolean => !!rec && rec.due <= now;

/**
 * The tempo a lesson step starts at: the step's own tempo, unless the player struggled with this skill
 * last time, in which case their comfortable tempo (if it is slower).
 */
export function lessonStart(rec: SkillRecord | undefined, stepValue: number): number {
  const last = rec?.runs.at(-1);
  if (rec?.tempo != null && last && last.r < 3 && rec.tempo < stepValue) return rec.tempo;
  return stepValue;
}

/** The tempo a review starts at: the player's working tempo, never far past the target. */
export function reviewStart(rec: SkillRecord | undefined, target: Target, stepValue: number): number {
  const working = rec?.tempo ?? stepValue;
  return target.measure === 'clean' ? stepValue : Math.min(working, Math.round(target.value * 1.25));
}

/** Changes a minute → a click tempo, switching every `beats` beats (rounded to 5, at least 30). */
export const cpmToBpm = (cpm: number, beats: number): number => Math.max(30, Math.round((cpm * beats) / 5) * 5);

/**
 * Marks a skill as known without testing it (placement check, or lessons finished before skills were
 * tracked). It is reviewed within a few days, which shows whether it really is known; `spread` staggers
 * those reviews so they don't all land on one day.
 */
export function markPlaced(progress: Progress, id: string, now = Date.now(), spread = 0): void {
  const records = skillRecords(progress);
  if (records[id]) return;
  records[id] = { ...emptyRecord(), placed: true, interval: 2, due: startOfDay(now) + (1 + (spread % 4)) * DAY };
}

/**
 * For players who finished lessons before skills were tracked: every skill their finished lessons
 * taught is marked as placed. Runs once (when the player has no skill records yet). `legacy` lists the
 * skills of lessons from an older course that are no longer in the map.
 */
export function seedFromLessons(
  progress: Progress,
  map: SkillMap,
  now = Date.now(),
  legacy: Record<string, string[]> = {}
): void {
  if (progress.skills) return;
  skillRecords(progress);
  let n = 0;
  for (const [lessonId, status] of Object.entries(progress.lessons)) {
    if (status !== 'done') continue;
    for (const id of map.lessons.get(lessonId)?.teaches ?? legacy[lessonId] ?? []) markPlaced(progress, id, now, n++);
  }
}

/** Adds practice time to the player's total and to today's minutes. */
export function logMinutes(profile: Profile, minutes: number, now = Date.now()): void {
  if (!(minutes > 0)) return;
  profile.minutes = Math.round((profile.minutes + minutes) * 10) / 10;
  if (!profile.progress) profile.progress = emptyProgress();
  const p = profile.progress;
  if (!p.days) p.days = {};
  const today = dayKey(now);
  p.days[today] = Math.round(((p.days[today] ?? 0) + minutes) * 10) / 10;
}

/** Days practiced in a row, up to today (or up to yesterday, if today hasn't started yet). */
export function dayStreak(progress: Progress, now = Date.now()): number {
  const active = new Set(Object.keys(progress.days ?? {}).filter((d) => progress.days![d] > 0));
  for (const rec of Object.values(progress.skills ?? {})) for (const run of rec.runs) active.add(dayKey(run.t));
  let day = startOfDay(now);
  if (!active.has(dayKey(day))) day -= DAY;
  let n = 0;
  while (active.has(dayKey(day))) {
    n++;
    day = startOfDay(day - DAY / 2);
  }
  return n;
}
