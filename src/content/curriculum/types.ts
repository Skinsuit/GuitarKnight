// The shape of the course: stages hold units, units hold lessons (plus a unit test), and lessons
// hold steps. A step is one activity on screen (a tip, the tuner, a strum pattern, a song, ...).
import type { Song } from '../../music/types';

interface StepBase {
  title: string;
  /** The target shown above the activity ("Switch on beat 1 for a full minute."). */
  goal?: string;
}

/** Read-and-try instructions. */
export interface TipStep extends StepBase {
  type: 'tip';
  text: string;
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
}

/** Switching between chords on the beat. "F:easy" / "F:mini" / "F:full" force a barre size. */
export interface ChangeStep extends StepBase {
  type: 'change';
  chords: string[];
  bpm: number;
  /** Beats between changes. */
  beats: number;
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

export type StageId = 'squire' | 'knight' | 'bonus';

export interface Unit {
  id: string;
  stage: StageId;
  title: string;
  emoji: string;
  about: string;
  lessons: Lesson[];
  /** Passing the test completes every lesson in the unit. */
  test: Step[];
}

export interface Stage {
  title: string;
  emoji: string;
  about: string;
}
