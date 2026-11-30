// The shapes of the musical data used everywhere in the app.
// A song is written as text (see songFormat.ts), parsed into a `Song`, and played at one of its
// levels as an `Arrangement`.

/** Beats in a bar. The app supports 3/4 and 4/4 time. */
export type BeatsPerBar = 3 | 4;

/**
 * One slot of a strum pattern; a pattern has one slot per eighth note.
 * D = down, U = up, M = palm-muted down, X = "chuck" (percussive slap), '' = miss the strings,
 * B = pick the chord's bass note, '1'–'6' = pick that string (1 = high E).
 */
export type StrumSlot = 'D' | 'U' | 'M' | 'X' | '' | 'B' | '1' | '2' | '3' | '4' | '5' | '6';

/** A melody note or rest. `midi` is the WRITTEN pitch (guitar music sounds an octave lower); null = rest. */
export interface MelodyNote {
  midi: number | null;
  /** Where the note starts, in beats from the start of its bar. */
  start: number;
  /** Length in beats: 0.25 = sixteenth, 0.5 = eighth, 1 = quarter, 2 = half, 4 = whole (dotted values allowed). */
  beats: number;
  /** Note name, only for pitched notes: letter A–G, accidental '#' | 'b' | '', octave number. */
  letter?: string;
  acc?: string;
  oct?: number;
}

/** One bar of melody: its notes and rests in order, adding up to exactly one bar. */
export type MelodyBar = MelodyNote[];

/** Where a piece of song text lives: block 0 = the basic song, block n = level n; index = section position in that block. */
export interface TextPlace {
  block: number;
  index: number;
}

/** A named part of a song (Verse, Chorus, ...). */
export interface Section {
  name: string;
  /** One entry per bar; a bar holds one chord, or several that share the bar evenly. */
  bars: string[][];
  /** How many times the section is played in a row. */
  repeat: number;
  /** Melody text ("G4 A4:0.5 ... | ..."), if the section has a tune. */
  melody?: string;
  /** Where this section is written in the song text. */
  block: number;
  index: number;
  /** Where its melody is written (a level can inherit the tune from the level below). */
  melodySrc?: TextPlace;
}

/** The strum settings of a song or a level. */
export interface StrumSettings {
  strum: StrumSlot[];
  strumName: string;
  swing: boolean;
}

/** A harder arrangement of a song ("level: Colour chords" in the text). Anything left out comes from below. */
export interface SongLevel extends Partial<StrumSettings> {
  name: string;
  notes?: string;
  practiceTempo?: number;
  /** Only when the level rewrites the sections; otherwise the previous level's sections are played. */
  sections?: Section[];
}

/** A parsed, validated song. */
export interface Song extends StrumSettings {
  id: string;
  title: string;
  artist: string;
  key: string;
  /** The real tempo, in beats per minute. */
  tempo: number;
  /** A comfortable starting tempo for practice. */
  practiceTempo: number;
  timeSig: BeatsPerBar;
  tags: string[];
  notes: string;
  sections: Section[];
  levels: SongLevel[];
  /** Set on songs that ship with the app. */
  builtIn?: boolean;
  /** Set on songs the player wrote or imported. */
  mine?: boolean;
}

/** A song as played at one level: the level's settings laid over the song. */
export interface Arrangement extends Song {
  /** 0 = basic, 1 = the first harder level, ... */
  level: number;
  levelName: string;
}
