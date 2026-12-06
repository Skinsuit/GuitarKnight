// Today's plan: a short daily session built for each player, fitted into their daily minutes (15 by
// default; a grown-up can choose 10, 15 or 20 on the grown-ups' page). In order:
//
//   1. 🔁 Warm-up      skills due for review (review.ts), about a minute and a half an item
//   2. 💪 Keep going   new skills from the latest lessons that haven't reached their target yet:
//                      mastery before moving on (the next lesson stays open; this simply comes first)
//   3. ▶ Next lesson   about 8 minutes
//   4. 🎵 A song       one the player is ready for, if there is time left
//
// Each item is checked off once it is done today. The day's streak is celebrated; a missed day is never
// mentioned. Pure, so it is tested; the Quest screen shows it and opens each item.
import type { Progress } from '../storage/saveData';
import { isTechnique, type SkillMap } from './skills';
import { dayKey, dayStreak, skillStatus } from './skillState';

export type PlanKind = 'warmup' | 'practice' | 'lesson' | 'song';

export interface PlanItem {
  kind: PlanKind;
  title: string;
  detail: string;
  /** About how long it takes. */
  minutes: number;
  done: boolean;
}

export interface DailyPlan {
  goal: number;
  minutesToday: number;
  items: PlanItem[];
  /** Every item ticked off, or the day's minutes reached. */
  finished: boolean;
  streak: number;
}

export interface PlanInput {
  /** The warm-up: how many items, if there is one today. */
  warmup: { items: number; due: number } | null;
  /** New skills still short of their target (see stillLearning). */
  practice: { ids: string[]; names: string[] } | null;
  next: { title: string; where: string } | null;
  song: { title: string } | null;
}

/** Daily minutes a grown-up can choose; 15 unless they choose otherwise. */
export const GOALS = [10, 15, 20];
export const DEFAULT_GOAL = 15;

/** Marks one kind of item done for today. For a lesson, `title` is the lesson that was finished. */
export function markDone(progress: Progress, kind: PlanKind, now = Date.now(), title?: string): void {
  const today = dayKey(now);
  if (!progress.plan || progress.plan.day !== today) progress.plan = { day: today, done: [] };
  const plan = progress.plan; // read back: Svelte's reactive copy
  if (!plan.done.includes(kind)) plan.done.push(kind);
  if (kind === 'lesson' && title) plan.labels = { ...plan.labels, lesson: title };
}

/**
 * Technique skills taught by the player's latest finished lessons (the last `lessons` of them, in
 * quest order) that are not learned yet: what "keep going" practices, at most `max`.
 */
export function stillLearning(
  progress: Progress,
  map: SkillMap,
  lessonOrder: string[],
  now = Date.now(),
  lessons = 2,
  max = 3
): string[] {
  const recent = lessonOrder.filter((id) => progress.lessons[id] === 'done').slice(-lessons);
  const ids = recent.flatMap((id) => map.lessons.get(id)?.teaches ?? []).filter(isTechnique);
  return [...new Set(ids)]
    .filter((id) => {
      const status = skillStatus(progress.skills?.[id], now);
      return status === 'learning' || status === 'shaky' || status === 'new';
    })
    .slice(0, max);
}

/** Today's plan for one player. `goal` is their daily minutes. */
export function dailyPlan(progress: Progress, goal: number, input: PlanInput, now = Date.now()): DailyPlan {
  const today = dayKey(now);
  const done = new Set(progress.plan?.day === today ? progress.plan.done : []);
  const practicedToday = (id: string) => progress.skills?.[id]?.runs.some((r) => dayKey(r.t) === today) ?? false;

  const items: PlanItem[] = [];
  if (input.warmup || done.has('warmup'))
    items.push({
      kind: 'warmup',
      title: '🔁 Warm-up',
      detail: input.warmup?.due
        ? `${input.warmup.due} ${input.warmup.due === 1 ? 'skill is' : 'skills are'} due`
        : 'Keep your skills fresh',
      minutes: Math.max(2, Math.ceil((input.warmup?.items ?? 3) * 1.5)),
      done: done.has('warmup')
    });
  if (input.practice?.ids.length)
    items.push({
      kind: 'practice',
      title: '💪 Keep going',
      detail: input.practice.names.join(', '),
      minutes: 2 * input.practice.ids.length,
      done: done.has('practice') || input.practice.ids.every(practicedToday)
    });
  // once today's lesson is done, the item shows that lesson (the next one is a bonus)
  const finished = progress.plan?.day === today ? progress.plan.labels?.lesson : undefined;
  if (input.next || done.has('lesson'))
    items.push({
      kind: 'lesson',
      title: `▶ ${done.has('lesson') && finished ? finished : (input.next?.title ?? '')}`,
      detail: done.has('lesson') ? "Today's lesson" : (input.next?.where ?? ''),
      minutes: 8,
      done: done.has('lesson')
    });
  const used = items.reduce((sum, item) => sum + item.minutes, 0);
  if (input.song && (used + 3 <= goal || done.has('song')))
    items.push({
      kind: 'song',
      title: `🎵 ${input.song.title}`,
      detail: 'A song you are ready for',
      minutes: 3,
      done: done.has('song')
    });

  const minutesToday = Math.round(progress.days?.[today] ?? 0);
  return {
    goal,
    minutesToday,
    items,
    finished: items.every((i) => i.done) || minutesToday >= goal,
    streak: dayStreak(progress, now)
  };
}
