// What the parent page shows about one player, worked out from their save: practice time, how their
// skills stand, what is getting faster, and what a grown-up could help with. Pure, so it is tested.
import type { Progress, SkillRecord } from '../storage/saveData';
import { measureUnit, type Skill, type SkillKind } from './skills';
import { DAY, dayKey, dayStreak, skillStatus, startOfDay, type SkillStatus } from './skillState';

export interface DayMinutes {
  day: string;
  /** "Mon 30" */
  label: string;
  minutes: number;
}

export interface SkillLine {
  id: string;
  name: string;
  kind: SkillKind;
  status: SkillStatus;
  /** "28 changes a minute", "80 BPM", or "" for skills without a measure. */
  best: string;
}

export interface HelpItem extends SkillLine {
  why: string;
  tip: string;
}

export interface FasterItem {
  id: string;
  name: string;
  unit: string;
  first: number;
  best: number;
  /** Every measured run, oldest first (for the sparkline). */
  values: { t: number; v: number }[];
}

export interface PlayerReport {
  days: DayMinutes[];
  minutesThisWeek: number;
  streak: number;
  counts: Record<SkillStatus, number>;
  skills: SkillLine[];
  helpWith: HelpItem[];
  faster: FasterItem[];
  /** Chords used in chord changes the player has practised or placed, in the order they came up. */
  chords: string[];
  /** Skills practised in the last 7 days, newest day first. */
  recent: { day: string; label: string; names: string[] }[];
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const label = (t: number) => `${WEEKDAYS[new Date(t).getDay()]} ${new Date(t).getDate()}`;

/** A grown-up's way to help, for each kind of skill. */
function tipFor(skill: Skill): string {
  const [, rest = ''] = skill.id.split(/:(.*)/s);
  switch (skill.kind) {
    case 'change': {
      const [a, b] = rest.split('|');
      return `Sit with them for one slow minute of ${a} ↔ ${b}. Lifting all the fingers together and landing them as one shape beats speed.`;
    }
    case 'strum':
      return 'Clap or tap the beat while they strum, and count out loud together: “1 and 2 and…”.';
    case 'notes':
      return `Before they play, ask them to name the notes on the ${skill.name.replace(/^Notes on the /, '')} out loud.`;
    case 'ear':
      return 'Hum or sing a short tune and let them find it on the guitar: ear games are great car-journey practice too.';
    case 'gym':
      return 'One minute of finger gym a day is plenty. Strength comes slowly; stop if the hand is sore.';
    default:
      return `Ask for a performance of ${skill.name.replace(/ \(melody\)| ★+$/g, '')}: playing for someone is a big motivator.`;
  }
}

function bestText(skill: Skill, rec: SkillRecord): string {
  if (skill.target.measure === 'clean' || !rec.best) return '';
  return `${Math.round(rec.best)} ${measureUnit(skill.target)}`;
}

/** The parent page's view of one player. `describe` looks a skill up by id (see content/skillMap.ts). */
export function playerReport(
  progress: Progress | undefined,
  describe: (id: string) => Skill,
  now = Date.now()
): PlayerReport {
  const records = progress?.skills ?? {};
  const minutes = progress?.days ?? {};
  const today = startOfDay(now);

  const days: DayMinutes[] = [];
  for (let k = 13; k >= 0; k--) {
    const t = startOfDay(today - k * DAY + DAY / 2);
    days.push({ day: dayKey(t), label: label(t), minutes: Math.round(minutes[dayKey(t)] ?? 0) });
  }
  const minutesThisWeek = days.slice(-7).reduce((sum, d) => sum + d.minutes, 0);

  const counts: Record<SkillStatus, number> = { new: 0, placed: 0, learning: 0, shaky: 0, due: 0, learned: 0 };
  const skills: SkillLine[] = [];
  for (const [id, rec] of Object.entries(records)) {
    const skill = describe(id);
    const status = skillStatus(rec, now);
    counts[status]++;
    skills.push({ id, name: skill.name, kind: skill.kind, status, best: bestText(skill, rec) });
  }

  // Help with: shaky skills first (a stop last time first of all), then skills that keep having slips.
  const trouble = (rec: SkillRecord) => rec.runs.slice(-5).filter((r) => r.r < 3).length;
  const stopped = (id: string) => Number(records[id].runs.at(-1)?.r === 1);
  const helpWith: HelpItem[] = skills
    .filter((s) => s.status === 'shaky' || (s.status === 'learning' && trouble(records[s.id]) >= 2))
    .sort(
      (a, b) =>
        Number(b.status === 'shaky') - Number(a.status === 'shaky') ||
        stopped(b.id) - stopped(a.id) ||
        trouble(records[b.id]) - trouble(records[a.id]) ||
        (records[b.id].runs.at(-1)?.t ?? 0) - (records[a.id].runs.at(-1)?.t ?? 0)
    )
    .slice(0, 3)
    .map((s) => {
      const last = records[s.id].runs.at(-1)!;
      const why = last.r === 1 ? 'Had to stop last time.' : 'A few slips in recent practice.';
      return { ...s, why, tip: tipFor(describe(s.id)) };
    });

  // Getting faster: measured skills with at least two runs, biggest gain first.
  const faster: FasterItem[] = [];
  for (const [id, rec] of Object.entries(records)) {
    const values = rec.runs.filter((r) => r.v != null).map((r) => ({ t: r.t, v: r.v! }));
    if (values.length < 2 || rec.best == null) continue;
    const skill = describe(id);
    faster.push({ id, name: skill.name, unit: measureUnit(skill.target), first: values[0].v, best: rec.best, values });
  }
  faster.sort((a, b) => b.best / b.first - a.best / a.first || b.values.length - a.values.length);

  const chords: string[] = [];
  for (const id of Object.keys(records)) {
    if (!id.startsWith('change:')) continue;
    for (const c of id.slice('change:'.length).split('|')) if (!chords.includes(c)) chords.push(c);
  }

  const recent: PlayerReport['recent'] = [];
  for (let k = 0; k < 7; k++) {
    const t = startOfDay(today - k * DAY + DAY / 2);
    const key = dayKey(t);
    const names = Object.entries(records)
      .filter(([, rec]) => rec.runs.some((r) => dayKey(r.t) === key))
      .map(([id]) => describe(id).name);
    if (names.length) recent.push({ day: key, label: label(t), names });
  }

  return {
    days,
    minutesThisWeek,
    streak: progress ? dayStreak(progress, now) : 0,
    counts,
    skills,
    helpWith,
    faster: faster.slice(0, 6),
    chords,
    recent
  };
}
