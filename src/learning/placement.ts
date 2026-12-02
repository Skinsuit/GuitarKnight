// The placement check: a few quick questions so a player who already plays doesn't start from
// scratch. They say which chords, strums and notes they know, and do one timed chord change; the
// answers become a set of known technique skills (skills.ts).
//
// A course lesson is "placed" (passed over, marked 📍) when every technique skill it teaches or
// uses is known. Lessons that only add songs are placed if they come before the first lesson with
// something new. Placed skills are not trusted blindly: they get reviews in the next few days
// (skillState.ts → markPlaced), which shows whether the player really knows them.
import type { Unit } from '../content/curriculum/types';
import type { Progress, Rating } from '../storage/saveData';
import { isTechnique, type SkillMap } from './skills';
import { markPlaced, recordRun } from './skillState';

/** Chords offered in the check. "power" and "colour" stand for whole families. */
export const PLACEMENT_CHORDS = [
  'Em',
  'Am',
  'E',
  'A',
  'D',
  'G',
  'C',
  'Dm',
  'D7',
  'A7',
  'E7',
  'G7',
  'B7',
  'F:mini',
  'F:full',
  'Bm',
  'power',
  'colour'
];
/** Strums offered in the check (names from music/strums.ts; each counts in 3/4 and 4/4). */
export const PLACEMENT_STRUMS = [
  'All downs',
  'Folk',
  'Down-up',
  'Waltz',
  'D-DU-UDU',
  'Arpeggio',
  'Palm-mute chug',
  'Chuck',
  'Shuffle'
];

export interface PlacementAnswers {
  chords: string[];
  strums: string[];
  /** Reading notes on the staff: not yet, the top three strings, or all six. */
  notes: 'none' | 'top' | 'all';
  /** How the timed chord change went (null if it was skipped). Had to stop = changes aren't counted as known. */
  check: Rating | null;
}

/** Strums that count as known when the player knows all of the listed ones. */
const IMPLIED: Record<string, string[]> = {
  'Half time': ['All downs'],
  'Eighth downs': ['All downs', 'Down-up'],
  '3/4 Down-up': ['Down-up'],
  'Waltz DU': ['Waltz', 'Down-up'],
  'Arpeggio 3/4': ['Arpeggio'],
  'Boom-chick': ['Arpeggio', 'All downs'],
  'Rock accent': ['Palm-mute chug'],
  'Waltz chuck': ['Waltz', 'Chuck']
};
const knowsStrum = (pattern: string, answers: PlacementAnswers) =>
  answers.strums.includes(pattern) || (IMPLIED[pattern]?.every((p) => answers.strums.includes(p)) ?? false);

const plain = (name: string) => name.replace(/:(easy|mini|full)$/, '');
const COLOUR = /(sus|add|maj7|m7|6|9|\/)/;

/** True if the answers say the player can play this chord. */
function knowsChord(name: string, answers: PlacementAnswers): boolean {
  const known = new Set(answers.chords.map(plain));
  const c = plain(name);
  if (known.has(c)) return true;
  if (/5$/.test(c)) return known.has('power');
  if (COLOUR.test(c)) return known.has('colour');
  return false;
}

/** Every technique skill in the course that the answers say the player has. */
export function knownSkills(answers: PlacementAnswers, map: SkillMap): Set<string> {
  const known = new Set<string>();
  const fullBarre = answers.chords.includes('F:full');
  const smallBarre = fullBarre || answers.chords.includes('F:mini') || answers.chords.includes('Bm');
  const strings = answers.notes === 'all' ? 6 : answers.notes === 'top' ? 3 : 0;
  const earLevels = answers.notes === 'all' ? 4 : answers.notes === 'top' ? 2 : -1;
  for (const [id, skill] of map.skills) {
    const [, rest] = id.split(/:(.*)/s);
    switch (skill.kind) {
      case 'change': {
        if (answers.check === 1) break;
        const [a, b] = rest.split('|');
        if (knowsChord(a, answers) && knowsChord(b, answers)) known.add(id);
        break;
      }
      case 'strum':
        if (knowsStrum(rest.split(/\/(.*)/s)[1], answers)) known.add(id);
        break;
      case 'notes':
        if (Number(rest) <= strings) known.add(id);
        break;
      case 'ear':
        if (Number(rest) <= earLevels) known.add(id);
        break;
      case 'gym':
        if (fullBarre || (smallBarre && Number(rest.split('x')[1]) <= 3)) known.add(id);
        break;
    }
  }
  return known;
}

export interface Placement {
  /** Lessons passed over, in course order. */
  placed: string[];
  /** The first lesson to do, or null if every lesson was placed. */
  start: string | null;
  /** The skills those lessons teach (which get marked as known). */
  skills: string[];
}

/** Which lessons of the main course (not the bonus units) the known skills let the player pass over. */
export function placeLessons(units: Unit[], map: SkillMap, known: Set<string>): Placement {
  const result: Placement = { placed: [], start: null, skills: [] };
  let gap = false; // a lesson with something new has come up
  for (const unit of units) {
    if (unit.world === 'bonus') continue;
    for (const lesson of unit.lessons) {
      const { teaches = [], needs = [] } = map.lessons.get(lesson.id) ?? {};
      const techniques = [...teaches, ...needs].filter(isTechnique);
      const allKnown = techniques.every((id) => known.has(id));
      if (allKnown && (techniques.length > 0 || !gap)) {
        result.placed.push(lesson.id);
        result.skills.push(...teaches.filter(isTechnique));
      } else {
        gap = true;
        result.start ??= lesson.id;
      }
    }
  }
  return result;
}

/**
 * Applies the check's answers: marks the placed lessons (unless already done or skipped), marks their
 * skills as known-but-to-be-checked, records the timed change as a real practice run, and remembers
 * the result.
 */
export function applyPlacement(
  progress: Progress,
  answers: PlacementAnswers,
  units: Unit[],
  map: SkillMap,
  timedChange: { skill: string; cpm: number } | null,
  now = Date.now()
): Placement {
  const placement = placeLessons(units, map, knownSkills(answers, map));
  placement.placed.forEach((id) => {
    if (!progress.lessons[id]) progress.lessons[id] = 'placed';
  });
  if (timedChange && answers.check) {
    const skill = map.skills.get(timedChange.skill);
    if (skill) recordRun(progress, skill, answers.check, timedChange.cpm, now);
  }
  placement.skills.forEach((id, n) => markPlaced(progress, id, now, n));
  progress.placement = { when: now, experienced: true, lesson: placement.start };
  return placement;
}

/** The course version. Bump it when lessons are rewritten with new ids (see placeFromSkills). */
export const COURSE_VERSION = 2;

/**
 * When the course is rewritten, players keep their progress through their skills (learned, placed,
 * or played cleanly at least once). As in the placement check, a lesson is passed over when the player
 * has every technique it teaches or uses; the songs in it don't hold it back. A lesson with no
 * techniques at all is passed over only if its songs are known. Runs once per course version, and
 * only for players who had started the older course.
 */
export function placeFromSkills(progress: Progress, units: Unit[], map: SkillMap): number {
  if ((progress.course ?? 1) >= COURSE_VERSION) return 0;
  const started = Object.keys(progress.lessons).length > 0;
  progress.course = COURSE_VERSION;
  if (!started) return 0;
  const known = (id: string) => {
    const rec = progress.skills?.[id];
    return !!rec && (!!rec.learned || !!rec.placed || rec.runs.some((run) => run.r === 3));
  };
  let placed = 0;
  for (const unit of units)
    for (const lesson of unit.world === 'bonus' ? [] : unit.lessons) {
      if (progress.lessons[lesson.id]) continue;
      const { teaches = [], needs = [] } = map.lessons.get(lesson.id) ?? {};
      const skills = [...teaches, ...needs];
      const techniques = skills.filter(isTechnique);
      const pass = techniques.length ? techniques.every(known) : skills.length > 0 && skills.every(known);
      if (pass) {
        progress.lessons[lesson.id] = 'placed';
        placed++;
      }
    }
  return placed;
}

/** The chord change for the timed check: the one taught latest in the course among the player's chords. */
export function checkChange(answers: PlacementAnswers, map: SkillMap): string | null {
  let pick: string | null = null;
  for (const [id, skill] of map.skills) {
    if (skill.kind !== 'change') continue;
    const [a, b] = id.slice('change:'.length).split('|');
    if (answers.chords.map(plain).includes(a) && answers.chords.map(plain).includes(b)) pick = id;
  }
  return pick;
}
