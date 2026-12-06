// The skill map: every skill the course teaches, named once, with a target that says when it counts
// as learned.
//
// Skills are not listed by hand. They are read off the course itself: each lesson step practices one
// or more skills, found by `stepSkills`. A skill's id says what it is:
//
//   change:C|G         switching between two chords (names sorted; barre sizes ignored)
//   strum:4/Folk       a strum pattern, in 4/4 or 3/4
//   notes:2            reading and playing notes on one string, first position (1 = high E … 6 = low E)
//   ear:1              an Echo ear-game level (0 = open strings … 4 = song phrases)
//   gym:5x2            the barre finger gym: one finger across 2 strings at fret 5
//   song:<id>@<level>  strumming a song's chords at one of its levels (0 = ★, 1 = ★★, ...)
//   tune:<id>          playing a song's melody
//
// `buildSkillMap` walks the course in order: the first lesson that practices a skill teaches it, and
// every lesson lists the skills it teaches and the older skills it uses (its prerequisites).
import type { Step, Unit } from '../content/curriculum/types';
import { isBarreChord } from '../music/chords';
import { parseMelody } from '../music/melody';
import { STRUM_INFO } from '../music/strums';
import { arrangement } from '../music/songFormat';
import type { Song } from '../music/types';

export type SkillKind = 'change' | 'strum' | 'notes' | 'ear' | 'gym' | 'song' | 'tune';

/** What counts as learned: the measure reached cleanly on `days` different days. */
export interface Target {
  /** Changes a minute, beats per minute, or simply a clean run. */
  measure: 'cpm' | 'bpm' | 'clean';
  /** The changes a minute or tempo to reach (not used for 'clean'). */
  value: number;
  /** On how many different days. Doing it again on another day shows it has stuck. */
  days: number;
}

export interface Skill {
  id: string;
  kind: SkillKind;
  /** A short name a child can read: "G ↔ C change", "Folk strum", "Notes on the B string". */
  name: string;
  target: Target;
}

/** Changes a minute to aim for with open chords, and with barre chords. */
export const CHANGE_TARGET = 30;
export const BARRE_CHANGE_TARGET = 20;

const STRING_NAMES = ['', 'high E', 'B', 'G', 'D', 'A', 'low E'];
/** Echo's levels, in the order Echo lists them. */
export const EAR_LEVELS = ['open strings', 'the high E string', 'two strings', 'the C major scale', 'song phrases'];

/** The kinds in the order a parent or child reads them. */
export const KIND_LABEL: Record<SkillKind, string> = {
  change: 'Chord changes',
  strum: 'Strums',
  notes: 'Reading notes',
  ear: 'Ear training',
  gym: 'Barre strength',
  song: 'Songs (chords)',
  tune: 'Songs (melody)'
};

/** "F:mini" → "F": barre sizes don't make a different change. */
const plainChord = (name: string): string => name.replace(/:(easy|mini|full)$/, '');

/** The id of the change between two chords, or null if they are the same chord. */
export function changeId(a: string, b: string): string | null {
  const [x, y] = [plainChord(a), plainChord(b)].sort();
  return x === y ? null : `change:${x}|${y}`;
}

/**
 * The string a written note is played on in first position (1 = high E … 6 = low E).
 * Written pitch: guitar music is written an octave above how it sounds (C4 = A string, fret 3).
 */
export function stringOf(writtenMidi: number): number {
  // lowest written note on each string, from the high E down: E5, B4, G4, D4, A3, E3
  const opens = [76, 71, 67, 62, 57];
  const i = opens.findIndex((open) => writtenMidi >= open);
  return i === -1 ? 6 : i + 1;
}

/** Which strings a song's melody uses (at one of its levels), most-used first. */
export function melodyStrings(song: Song, level = 0): number[] {
  const arr = arrangement(song, level);
  const counts = new Map<number, number>();
  for (const section of arr.sections) {
    if (!section.melody) continue;
    const { bars } = parseMelody(section.melody, arr.timeSig, section.name, section.bars.length);
    for (const note of bars.flat()) {
      if (note.midi === null) continue;
      const s = stringOf(note.midi);
      counts.set(s, (counts.get(s) ?? 0) + 1);
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([s]) => s);
}

function findSong(title: string, own: Song | undefined, songs: Song[]): Song | undefined {
  return own ?? songs.find((s) => s.title === title);
}

/**
 * The skills a step practices, the main one first. The main skill is the one its rating measures
 * (a tempo, or changes a minute); the rest are practiced along the way. Tips, the tuner, quizzes,
 * duets and "watch" steps practice nothing that is tracked.
 */
export function stepSkills(step: Step, songs: Song[]): string[] {
  if (step.part === 'watch') return []; // watching isn't practicing
  switch (step.type) {
    case 'change': {
      const c = step.chords;
      const pairs = c.length === 2 ? [[c[0], c[1]]] : c.map((x, i) => [x, c[(i + 1) % c.length]]);
      const ids = pairs.map(([a, b]) => changeId(a, b)).filter((id): id is string => !!id);
      return [...new Set(ids)];
    }
    case 'rhythm':
      return [`strum:${step.timeSig ?? 4}/${step.pattern}`];
    case 'echo':
      return [`ear:${step.song ? 4 : step.level}`];
    case 'gym':
      return [`gym:${step.fret}x${step.strings}`];
    case 'song':
    case 'ladder': {
      const song = findSong(step.song, step.songObj, songs);
      if (!song) return [];
      const mode = step.mode ?? 'chords';
      if (mode === 'chords') return [`song:${song.id}@${step.level ?? 0}`];
      if (mode === 'melody')
        return [`tune:${song.id}`, ...melodyStrings(song, step.level ?? 0).map((s) => `notes:${s}`)];
      return [];
    }
    default:
      return [];
  }
}

/** A skill's name, kind and target, worked out from its id. Unknown ids get a plain fallback. */
export function describeSkill(id: string, songs: Song[]): Skill {
  const [kind, rest] = id.split(/:(.*)/s) as [SkillKind, string];
  switch (kind) {
    case 'change': {
      const [a, b] = rest.split('|');
      const barre = isBarreChord(a) || isBarreChord(b);
      return {
        id,
        kind,
        name: `${a} ↔ ${b} change`,
        target: { measure: 'cpm', value: barre ? BARRE_CHANGE_TARGET : CHANGE_TARGET, days: 2 }
      };
    }
    case 'strum': {
      const [beats, pattern] = rest.split(/\/(.*)/s);
      const level = STRUM_INFO[pattern]?.level ?? 2;
      const named3 = /3\/4|waltz/i.test(pattern);
      return {
        id,
        kind,
        name: `${pattern} strum${beats === '3' && !named3 ? ' (3/4)' : ''}`,
        target: { measure: 'bpm', value: level >= 3 ? 70 : 80, days: 2 }
      };
    }
    case 'notes':
      return {
        id,
        kind,
        name: `Notes on the ${STRING_NAMES[Number(rest)] ?? '?'} string`,
        target: { measure: 'clean', value: 0, days: 3 }
      };
    case 'ear':
      return {
        id,
        kind,
        name: `Echo: ${EAR_LEVELS[Number(rest)] ?? 'level ' + rest}`,
        target: { measure: 'clean', value: 0, days: 2 }
      };
    case 'gym': {
      const [fret, strings] = rest.split('x').map(Number);
      return {
        id,
        kind,
        name: `Barre gym: ${strings} strings at fret ${fret}`,
        target: { measure: 'clean', value: 0, days: 3 }
      };
    }
    case 'song':
    case 'tune': {
      const [songId, level] = rest.split('@');
      const song = songs.find((s) => s.id === songId);
      const n = Number(level ?? 0);
      const title = song?.title ?? songId;
      return {
        id,
        kind,
        name: kind === 'tune' ? `${title} (melody)` : `${title} ${'★'.repeat(n + 1)}`,
        target: { measure: 'bpm', value: song?.tempo ?? 90, days: 2 }
      };
    }
    default:
      return { id, kind: 'song', name: id, target: { measure: 'clean', value: 0, days: 2 } };
  }
}

/** The target in words: "30 clean changes a minute, on 2 different days". */
export function targetText(target: Target): string {
  const days = `on ${target.days} different days`;
  if (target.measure === 'cpm') return `${target.value} clean changes a minute, ${days}`;
  if (target.measure === 'bpm') return `Clean at ${target.value} BPM, ${days}`;
  return `Clean, ${days}`;
}

/** The unit a skill's measure is shown in. */
export const measureUnit = (target: Target): string =>
  target.measure === 'cpm' ? 'changes a minute' : target.measure === 'bpm' ? 'BPM' : '';

/** Skills a lesson teaches (first time in the course) and needs (taught by an earlier lesson). */
export interface LessonSkills {
  teaches: string[];
  needs: string[];
}

export interface SkillMap {
  /** Every skill in the course, in the order the course first teaches them. */
  skills: Map<string, Skill & { firstLesson: string }>;
  lessons: Map<string, LessonSkills>;
  /** The latest course step for each skill, with its lesson's title: what a review practices. */
  steps: Map<string, { step: Step; lesson: string; lessonId: string }>;
}

/** Reads the skill map off the course. `songs` is the song library, to look songs up by title. */
export function buildSkillMap(units: Unit[], songs: Song[]): SkillMap {
  const map: SkillMap = { skills: new Map(), lessons: new Map(), steps: new Map() };
  for (const unit of units) {
    for (const lesson of unit.lessons) {
      const teaches: string[] = [];
      const needs: string[] = [];
      for (const step of lesson.steps) {
        for (const id of stepSkills(step, songs)) {
          if (!map.skills.has(id)) {
            map.skills.set(id, { ...describeSkill(id, songs), firstLesson: lesson.id });
            teaches.push(id);
          } else if (!teaches.includes(id) && !needs.includes(id)) needs.push(id);
          map.steps.set(id, { step, lesson: lesson.title, lessonId: lesson.id });
        }
      }
      map.lessons.set(lesson.id, { teaches, needs });
    }
  }
  return map;
}

/** Technique skills (not whole songs): what a placement check can ask about. */
export const isTechnique = (id: string): boolean => !id.startsWith('song:') && !id.startsWith('tune:');
