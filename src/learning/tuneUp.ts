// The tune-up report: what the lesson log (learning/lessonLog.ts) says about how the course fits a
// player. Where they struggled (felt too hard, had to stop, kept trying again, checkpoints not yet),
// what was too easy (felt too easy and clean first time), what was unclear (they weren't sure what to
// do, skipped it, or left part-way), and whether a gentler or stretchier pace would suit them. The grown-ups' page shows
// it and can copy it all as plain text, to send back for the course to be tuned. Pure, so it is tested.
import { VERSION } from '../app/version';
import type { LessonLogEntry, Profile } from '../storage/saveData';
import { PACES, type Pace } from './pace';

/** How far back the report looks. */
export const TUNE_UP_DAYS = 14;

export interface Spot {
  id: string;
  label: string;
  /** What happened, in words: "felt too hard ×2 · had to stop ×3". */
  why: string;
  /** How strongly (for sorting). */
  score: number;
}

export interface TuneUp {
  runs: number;
  minutes: number;
  days: number;
  feel: { easy: number; right: number; hard: number; lost: number };
  hard: Spot[];
  easy: Spot[];
  unclear: Spot[];
  /** A pace worth trying, and why (null: the current pace looks right, or too little to go on). */
  suggest: { pace: Pace; why: string } | null;
}

// Older saves logged extra practice as "practise"; both spellings are extra practice, not quest lessons.
// A quick replay ("replay:<lesson>", Lance I) is a review of skills already learned, not a new lesson, and
// so is a song played with its companion ("companion:<song>", Lance II).
const isQuest = (e: LessonLogEntry) => !/^(room:|replay:|companion:|review$|practi[cs]e$|song$)/.test(e.id);
const stops = (e: LessonLogEntry) => e.r.filter((r) => r === 1).length;
const allClean = (e: LessonLogEntry) => e.r.length > 0 && e.r.every((r) => r === 3) && !e.again;
/** A run that shows a struggle: felt too hard, two stops, three tries again, or a checkpoint not yet. */
const struggled = (e: LessonLogEntry) =>
  e.feel === 'hard' || stops(e) >= 2 || (e.again ?? 0) >= 3 || e.end === 'notyet';
/** A run that was too easy: said so, and clean all the way with no tries again. */
const breezed = (e: LessonLogEntry) => e.feel === 'easy' && allClean(e);

function plural(n: number, word: string) {
  return n === 1 ? word : `${word} ×${n}`;
}

/** The tune-up report for one player. `label` names a log id for grown-ups (defaults to its title). */
export function tuneUp(
  profile: Profile,
  now = Date.now(),
  label: (id: string, title: string) => string = (_id, title) => title
): TuneUp {
  const since = now - TUNE_UP_DAYS * 86_400_000;
  const log = (profile.progress?.log ?? []).filter((e) => e.t >= since);
  const byId = new Map<string, LessonLogEntry[]>();
  for (const e of log) byId.set(e.id, [...(byId.get(e.id) ?? []), e]);

  const hard: Spot[] = [];
  const easy: Spot[] = [];
  const unclear: Spot[] = [];
  for (const [id, runs] of byId) {
    const name = label(id, runs.at(-1)!.title);
    const count = (f: (e: LessonLogEntry) => boolean | number) => runs.reduce((n, e) => n + Number(f(e)), 0);
    const feltHard = count((e) => e.feel === 'hard');
    const stopped = count(stops);
    const again = count((e) => e.again ?? 0);
    const notYet = count((e) => e.end === 'notyet');
    const score = feltHard * 2 + stopped + again + notYet * 2;
    if (runs.some(struggled)) {
      const why = [
        feltHard && plural(feltHard, 'felt too hard'),
        stopped && plural(stopped, 'had to stop'),
        again && plural(again, 'tried again'),
        notYet && plural(notYet, 'checkpoint not yet')
      ].filter(Boolean);
      hard.push({ id, label: name, why: why.join(' · '), score });
    }
    const easyRuns = count(breezed);
    if (easyRuns && !runs.some(struggled))
      easy.push({
        id,
        label: name,
        why: `felt too easy, clean first time${easyRuns > 1 ? ` ×${easyRuns}` : ''}`,
        score: easyRuns
      });
    const lost = count((e) => !!e.lost);
    const skipped = count((e) => e.end === 'skipped');
    // left part-way after playing something (not just opened and closed again)
    const left = count((e) => e.end === 'left' && (e.min >= 1 || e.r.length > 0));
    if (lost || skipped || left)
      unclear.push({
        id,
        label: name,
        why: [
          lost && plural(lost, 'not sure what to do'),
          skipped && plural(skipped, 'skipped'),
          left && plural(left, 'left part-way')
        ]
          .filter(Boolean)
          .join(' · '),
        score: lost * 2 + skipped + left
      });
  }
  const byScore = (a: Spot, b: Spot) => b.score - a.score || a.label.localeCompare(b.label);

  // a pace to try: judged on the latest quest lessons and checkpoints (not reviews or practice rooms)
  const recent = log.filter(isQuest).slice(-10);
  const pace = profile.pace ?? 'standard';
  let suggest: TuneUp['suggest'] = null;
  if (recent.length >= 4) {
    const tough = recent.filter(struggled).length / recent.length;
    const breezy = recent.filter(breezed).length / recent.length;
    if (tough >= 0.4 && pace !== 'gentle')
      suggest = {
        pace: pace === 'stretch' ? 'standard' : 'gentle',
        why: `${Math.round(tough * 100)}% of the latest lessons were a struggle.`
      };
    else if (breezy >= 0.6 && pace !== 'stretch')
      suggest = {
        pace: pace === 'gentle' ? 'standard' : 'stretch',
        why: `${Math.round(breezy * 100)}% of the latest lessons felt too easy and were clean first time.`
      };
  }

  return {
    runs: log.length,
    minutes: Math.round(log.reduce((n, e) => n + e.min, 0)),
    days: new Set(log.map((e) => new Date(e.t).toDateString())).size,
    feel: {
      easy: log.filter((e) => e.feel === 'easy').length,
      right: log.filter((e) => e.feel === 'right').length,
      hard: log.filter((e) => e.feel === 'hard').length,
      lost: log.filter((e) => e.lost).length
    },
    hard: hard.sort(byScore),
    easy: easy.sort(byScore),
    unclear: unclear.sort(byScore),
    suggest
  };
}

const RATING_MARK = { 1: '✗', 2: '~', 3: '✓' } as const;
const two = (n: number) => String(n).padStart(2, '0');
const stamp = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`;
};

/** One log entry as a line: "2026-12-04 17:10 · mv3 C ↔ G · 6.5 min · ✓✓~✗ · again 1 · done · 😵 🤔". */
export function logLine(e: LessonLogEntry, label = e.title): string {
  const feel = { easy: '😴', right: '🙂', hard: '😵' } as const;
  return [
    stamp(e.t),
    `${e.id} ${label}`,
    `${e.min} min`,
    e.r.length ? e.r.map((r) => RATING_MARK[r]).join('') : null,
    e.again ? `again ${e.again}` : null,
    e.end,
    [e.feel && feel[e.feel], e.lost && '🤔'].filter(Boolean).join(' ') || null,
    e.pace ? `(${e.pace})` : null
  ]
    .filter(Boolean)
    .join(' · ');
}

/**
 * Everything as plain text, for a grown-up to copy and send back: each player's report, their
 * shaky skills, and their log for the last two weeks. `device` describes this device (3D speed etc.).
 */
export function tuneUpText(
  players: { profile: Profile; report: TuneUp; shaky: string[] }[],
  device: string,
  now = Date.now(),
  label: (id: string, title: string) => string = (_id, title) => title
): string {
  const out = [`GuitarKnight ${VERSION} tune-up report · ${stamp(now)}`, `Device: ${device}`];
  const spots = (title: string, list: Spot[]) =>
    list.length ? [title, ...list.slice(0, 8).map((s) => `- ${s.label}: ${s.why}`)] : [];
  for (const { profile, report: r, shaky } of players) {
    const pace = PACES[profile.pace ?? 'standard'];
    out.push(
      '',
      `== ${profile.name} · pace ${pace.label} · daily goal ${profile.dailyGoal ?? 15} min ==`,
      `Last ${TUNE_UP_DAYS} days: ${r.days} days, ${r.minutes} min in ${r.runs} lessons, reviews and challenges`,
      `How it felt: 😴 too easy ${r.feel.easy} · 🙂 just right ${r.feel.right} · 😵 too hard ${r.feel.hard} · 🤔 not sure what to do ${r.feel.lost}`,
      ...(r.suggest ? [`Try pace: ${PACES[r.suggest.pace].label} (${r.suggest.why})`] : []),
      ...spots('Hard spots:', r.hard),
      ...spots('Too easy:', r.easy),
      ...spots('Unclear, skipped or left part-way:', r.unclear),
      ...(shaky.length ? [`Shaky skills: ${shaky.join(', ')}`] : []),
      'Log:',
      ...(profile.progress?.log ?? [])
        .filter((e) => e.t >= now - TUNE_UP_DAYS * 86_400_000)
        .map((e) => `  ${logLine(e, label(e.id, e.title))}`)
    );
  }
  return out.join('\n');
}
