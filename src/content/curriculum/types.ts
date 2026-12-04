// The shape of the course: worlds hold units, units hold lessons (plus a checkpoint test), and lessons
// hold steps. A step is one activity on screen (a tip, the tuner, a strum pattern, a song, ...).
import type { Song } from '../../music/types';

/**
 * Where a step sits in a lesson's pattern. Every lesson teaches its new thing the same way:
 * watch and listen, play with help, play on your own, then use it in a real song (and sometimes mix
 * it with older skills). Watch steps are not rated; the rest are.
 */
export type LessonPart = 'watch' | 'help' | 'alone' | 'song' | 'mix' | 'ear';

interface StepBase {
  title: string;
  /** The target shown above the activity ("Switch on beat 1 for a full minute."). */
  goal?: string;
  /** Which part of the lesson pattern this step is. */
  part?: LessonPart;
}

/** Read-and-try instructions. */
export interface TipStep extends StepBase {
  type: 'tip';
  text: string;
  /**
   * Chord pictures shown beside the words, by chord name ("F:mini" forces a size). A tip that says where
   * fingers go needs one: children copy a picture far more easily than they follow a sentence.
   */
  chords?: string[];
  /** A barre picture instead: one finger across the top `strings` strings at `fret`. */
  barre?: { fret: number; strings: number };
}

/** The tuner. */
export interface TuneStep extends StepBase {
  type: 'tune';
}

/** A strum pattern with a click. */
export interface RhythmStep extends StepBase {
  type: 'rhythm';
  /** A name from music/strums.ts. */
  pattern: string;
  timeSig?: 3 | 4;
  bpm: number;
  chord?: string;
  /** Hear the app strum the pattern (default true); off = just the click, the player strums alone. */
  hear?: boolean;
}

/** Switching between chords on the beat. "F:easy" / "F:mini" / "F:full" force a barre size. */
export interface ChangeStep extends StepBase {
  type: 'change';
  chords: string[];
  bpm: number;
  /** Beats between changes. */
  beats: number;
  /** Hear the app strum each chord (default true). */
  hear?: boolean;
}

/** The Echo ear game. `level` is Echo's level (0–4); with `song`, phrases come from that song only. */
export interface EchoStep extends Omit<StepBase, 'goal'> {
  type: 'echo';
  level: number;
  /** Perfect rounds needed. */
  goal: number;
  song?: string;
  songObj?: Song;
  /** Which level of the song to take phrases from. */
  songLevel?: number;
}

/** Barre finger gym: one finger across `strings` strings at `fret`, then timed squeezes. */
export interface GymStep extends StepBase {
  type: 'gym';
  fret: number;
  strings: number;
  squeezes?: number;
  hold?: number;
}

/** Playing a song with the band. */
export interface SongStep extends StepBase {
  type: 'song';
  /** The song's title (looked up in the library), or the song itself in `songObj`. */
  song: string;
  songObj?: Song;
  /** 0 = basic, 1 = ★★, ... */
  level?: number;
  mode: 'chords' | 'melody' | 'duet';
  bpm: number;
  /** Section index to loop. */
  loop?: number;
  /** With `loop`: only these bars of the section, [first, last + 1) — e.g. the hardest two bars. */
  bars?: [number, number];
  /**
   * true: the band plays the player's part too (the guitar strums in chords mode, the tune in melody
   * mode) so they can play along; false: the band leaves that part to the player. Default: the
   * player's usual settings.
   */
  help?: boolean;
  /** Chord names and notes hidden, with a Peek button. */
  memory?: boolean;
  /** Start from a random section. */
  jump?: boolean;
  /** Performance: whole song, applause at the end. */
  stage?: boolean;
}

/** The same song at faster and faster tempos, one rung at a time. */
export interface LadderStep extends StepBase {
  type: 'ladder';
  song: string;
  songObj?: Song;
  level?: number;
  mode?: 'chords' | 'melody';
  loop?: number;
  rungs: number[];
}

/** A six-question quiz made from a song. */
export interface QuizStep extends StepBase {
  type: 'quiz';
  song: string;
  songObj?: Song;
  level?: number;
  /** Right answers needed to pass. */
  pass: number;
}

export type Step = TipStep | TuneStep | RhythmStep | ChangeStep | EchoStep | GymStep | SongStep | LadderStep | QuizStep;

export interface Lesson {
  id: string;
  title: string;
  steps: Step[];
  /** True for lessons generated from a song chart ("Song quest: …"). */
  quest?: boolean;
}

/** The eight worlds of the quest, in order; 'bonus' holds festivals (the recital) open any time. */
export type WorldId =
  'meadowvale' | 'woods' | 'caverns' | 'marsh' | 'peaks' | 'citadel' | 'frostfjord' | 'castle' | 'bonus';

export interface Unit {
  id: string;
  world: WorldId;
  title: string;
  emoji: string;
  about: string;
  lessons: Lesson[];
  /** The checkpoint: passing it (every part clean at its tempo) completes every lesson in the unit. */
  test: Step[];
}

export interface World {
  name: string;
  emoji: string;
  /** What is learned there, in a line. */
  about: string;
  /** The art style its map will be drawn in. */
  art: string;
}
