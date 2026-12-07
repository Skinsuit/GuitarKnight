// The daily warm-up: a short mix of the player's skills that are due for review (see skillState.ts).
//
//   * Shaky skills come first, then the most overdue.
//   * Different kinds are mixed (a couple of chord changes, a strum, a song, an ear game…): mixing
//     old skills, rather than repeating one, is what makes them stick.
//   * Each item starts at the player's working tempo, so it keeps stretching them a little.
//   * A minute of barre gym is added whenever the player has reached the finger gym, because finger
//     strength grows a little every day.
//   * If nothing is due, the warm-up keeps the least recently practiced skills fresh instead.
//
// Items are rebuilt from the course step that last practiced each skill (SkillMap.steps), so the
// warm-up always matches the course.
import type { ChangeStep, Step } from '../content/curriculum/types';
import type { Progress, SkillRecord } from '../storage/saveData';
import type { Song } from '../music/types';
import { arrangement } from '../music/songFormat';
import { dueSongSkills, isSongSkill } from '../rewards/companions';
import { describeSkill, targetText, type SkillKind, type SkillMap } from './skills';
import { cpmToBpm, dayKey, emptyRecord, reviewStart, skillStatus } from './skillState';
import { pacedSteps, pacedTarget, type Pace } from './pace';

/** The most of each kind in one warm-up. (Note reading is practiced through tunes.) */
const PER_KIND: Record<SkillKind, number> = { change: 2, strum: 1, song: 1, tune: 1, ear: 1, gym: 1, notes: 0 };
const MAX_ITEMS = 5;

export interface Review {
  /** The skills in this warm-up. */
  skills: string[];
  steps: Step[];
  /** How many of the player's skills are due or shaky (there may be more than fit in one warm-up). */
  due: number;
}

interface Candidate {
  id: string;
  kind: SkillKind;
  rec: SkillRecord;
  status: ReturnType<typeof skillStatus>;
  /** Course order (later lessons have higher numbers). */
  order: number;
}

const lastRun = (rec: SkillRecord) => rec.runs.at(-1)?.t ?? 0;

/**
 * Today's warm-up, or null when the player has fewer than two skills to practice. `only` narrows it to
 * some skills (a world's review stone reviews just that world's skills).
 */
export function buildReview(
  progress: Progress,
  map: SkillMap,
  now = Date.now(),
  only: (skillId: string) => boolean = () => true,
  pace?: Pace
): Review | null {
  const records = progress.skills ?? {};
  const today = dayKey(now);
  const order = [...map.skills.keys()];
  const candidates: Candidate[] = [];
  for (const [id, rec] of Object.entries(records)) {
    const skill = map.skills.get(id);
    if (!skill || !map.steps.has(id) || !only(id)) continue;
    candidates.push({ id, kind: skill.kind, rec, status: skillStatus(rec, now), order: order.indexOf(id) });
  }
  const isDueNow = (c: Candidate) => c.status === 'shaky' || c.rec.due <= now;
  const due = candidates.filter(isDueNow);
  due.sort(
    (a, b) => Number(b.status === 'shaky') - Number(a.status === 'shaky') || a.rec.due - b.rec.due || b.order - a.order
  );

  const picks: Candidate[] = [];
  const count = (kind: SkillKind) => picks.filter((p) => p.kind === kind).length;
  const add = (c: Candidate | undefined) => {
    if (c && !picks.includes(c) && picks.length < MAX_ITEMS && count(c.kind) < PER_KIND[c.kind]) picks.push(c);
  };
  due.forEach(add);

  // daily strength: the furthest gym the player has reached, unless done today
  const gyms = candidates.filter((c) => c.kind === 'gym').sort((a, b) => b.order - a.order);
  if (gyms.length && !gyms.some((g) => picks.includes(g)) && dayKey(lastRun(gyms[0].rec)) !== today) {
    if (picks.length >= MAX_ITEMS) picks.pop();
    add(gyms[0]);
  }

  // nothing much due: keep the least recently practiced skills fresh
  if (picks.length < 3) {
    candidates
      .filter((c) => !picks.includes(c) && dayKey(lastRun(c.rec)) !== today)
      .sort((a, b) => lastRun(a.rec) - lastRun(b.rec) || b.order - a.order)
      .forEach((c) => picks.length < 3 && add(c));
  }
  if (picks.length < 2) return null;

  // shaky and due items first, then the rest, but never two of a kind in a row where avoidable
  return {
    skills: picks.map((p) => p.id),
    steps: interleave(picks).map((c) => reviewStep(c, map, now, pace)),
    due: due.length
  };
}

/** Orders items so the same kind doesn't come twice in a row, if it can be helped. */
function interleave(items: Candidate[]): Candidate[] {
  const rest = [...items];
  const out: Candidate[] = [];
  while (rest.length) {
    const k = rest.findIndex((c) => c.kind !== out.at(-1)?.kind);
    out.push(rest.splice(Math.max(0, k), 1)[0]);
  }
  return out;
}

/**
 * The warm-up step for one skill, rebuilt from its course step at the player's working tempo. A
 * warm-up is recall: it is played on your own, so the app's help is off and the lesson-pattern
 * labels are dropped. `why` replaces the reason shown in the goal.
 */
function reviewStep(c: Candidate, map: SkillMap, now: number, pace?: Pace, why?: string): Step {
  const { step: course, lesson } = map.steps.get(c.id)!;
  const [source] = pacedSteps([course], pace); // the course's tempos at the player's pace
  const { part: _part, ...step } = source; // not part of a lesson pattern here
  const target = pacedTarget(map.skills.get(c.id)?.target ?? describeSkill(c.id, []).target, pace);
  why ??=
    c.status === 'shaky'
      ? 'This was tricky last time: nice and steady.'
      : c.status === 'placed'
        ? 'Show you know this one!'
        : c.rec.due <= now
          ? 'Time to check it is still there.'
          : 'Keeping it fresh.';
  const goal = `From “${lesson}”. ${why}`;
  switch (step.type) {
    case 'change': {
      // a drill around several chords becomes just this skill's pair
      const [a, b] = c.id.slice('change:'.length).split('|');
      const pick = (name: string) => step.chords.find((x) => x.replace(/:(easy|mini|full)$/, '') === name) ?? name;
      const chords = step.chords.length === 2 ? step.chords : [pick(a), pick(b)];
      const cpm = reviewStart(c.rec, target, step.bpm / step.beats);
      // slow change rates switch every 4 beats rather than crawl along at a very slow click
      let beats = step.beats;
      while (cpm * beats < 50 && beats < 4) beats *= 2;
      const drill: ChangeStep = {
        type: 'change',
        title: chords.map((x) => x.replace(/:(easy|mini|full)$/, '')).join(' ↔ '),
        chords,
        beats,
        bpm: cpm === step.bpm / step.beats ? step.bpm : cpmToBpm(cpm, beats),
        hear: false,
        goal
      };
      return drill;
    }
    case 'rhythm':
      return { ...step, hear: false, bpm: reviewStart(c.rec, target, step.bpm), goal };
    case 'song':
    case 'ladder': {
      const from = step.type === 'song' ? step.bpm : step.rungs[0];
      return {
        type: 'song',
        title: `Play: ${step.song}${step.level ? ` ${'★'.repeat(step.level + 1)}` : ''}${c.kind === 'tune' ? ' (tune)' : ''}`,
        song: step.song,
        ...(step.level ? { level: step.level } : {}),
        mode: c.kind === 'tune' ? 'melody' : 'chords',
        bpm: reviewStart(c.rec, target, from),
        help: false,
        goal
      };
    }
    case 'echo':
      return step; // its goal is the number of perfect rounds
    default:
      return { ...step, goal } as Step;
  }
}

/**
 * Extra practice for skills that haven't reached their target yet (the daily plan's "keep
 * practicing"): one on-your-own step each, at the player's working tempo.
 */
export function practiceSteps(progress: Progress, map: SkillMap, ids: string[], now = Date.now(), pace?: Pace): Step[] {
  return ids
    .filter((id) => map.steps.has(id) && map.skills.has(id))
    .map((id) => {
      const rec = progress.skills?.[id] ?? emptyRecord();
      const skill = map.skills.get(id)!;
      const best = rec.best ? ` Your best: ${Math.round(rec.best)}.` : '';
      const c: Candidate = { id, kind: skill.kind, rec, status: skillStatus(rec, now), order: 0 };
      return reviewStep(c, map, now, pace, `Aim: ${targetText(pacedTarget(skill.target, pace))}.${best}`);
    });
}

/**
 * A song played with its companion (rewards/companions.ts): one on-your-own play of each of the song's
 * skills that is due (its chords at each level, its tune; two at most), or of the one played least
 * recently when none is. `who` names the companion, for the goal.
 */
export function songReview(
  progress: Progress,
  map: SkillMap,
  song: Song,
  who: string,
  now = Date.now(),
  pace?: Pace
): Step[] {
  const records = progress.skills ?? {};
  let ids = dueSongSkills(progress, song.id, now).slice(0, 2);
  if (!ids.length)
    ids = Object.keys(records)
      .filter((id) => isSongSkill(song.id, id) && records[id].runs.length)
      .sort((a, b) => lastRun(records[a]) - lastRun(records[b]))
      .slice(0, 1);
  if (!ids.length) ids = [`song:${song.id}@0`];
  const why = `Your ${who} wants to play it with you!`;
  return ids.map((id) => {
    const rec = records[id] ?? emptyRecord();
    const kind: SkillKind = id.startsWith('tune:') ? 'tune' : 'song';
    if (map.steps.has(id))
      return reviewStep({ id, kind, rec, status: skillStatus(rec, now), order: 0 }, map, now, pace, why);
    // a level or tune the course never plays: straight from the song, at its practice tempo
    const level = kind === 'tune' ? 0 : Number(id.split('@')[1]) || 0;
    const [step] = pacedSteps(
      [
        {
          type: 'song',
          title: `Play: ${song.title}${level ? ` ${'★'.repeat(level + 1)}` : ''}${kind === 'tune' ? ' (tune)' : ''}`,
          song: song.title,
          songObj: song,
          ...(level ? { level } : {}),
          mode: kind === 'tune' ? 'melody' : 'chords',
          bpm: arrangement(song, level).practiceTempo,
          help: false,
          goal: why
        }
      ],
      pace
    );
    return step;
  });
}

/** Records a finished warm-up. True the first time on a given day. */
export function finishReview(progress: Progress, now = Date.now()): boolean {
  if (!progress.review) progress.review = { n: 0, seen: {}, day: '' };
  const r = progress.review; // read back: Svelte's reactive copy
  r.n++;
  const today = new Date(now).toDateString();
  const first = r.day !== today;
  r.day = today;
  return first;
}
