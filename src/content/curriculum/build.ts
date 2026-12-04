// The lesson builders. Every lesson in the quest is written with one of these, so every lesson follows
// the same pattern, whatever it teaches:
//
//   👀 Watch     the app shows and plays the new thing; the player just watches and listens
//   🤝 With help the player plays along while the app plays it too
//   🎸 On your own the app's help is switched off
//   🎵 In a song the new thing is used straight away in a real song
//
// (plus 🔀 Mix it up, mixing the new thing with an older one, and 👂 By ear, the Echo game, where
// they fit). A lesson is a few lines of content; the builder turns it into steps. Songs are named by
// their exact title; a mistake is caught by the unit tests. See CONTENT_GUIDE.md.
import { hardestBars, keyChanges } from '../../learning/songWorkout';
import { chord } from '../../music/chords';
import { arrangement, stars } from '../../music/songFormat';
import type { Song } from '../../music/types';
import { library } from '../songs';
import type { ChangeStep, EchoStep, GymStep, Lesson, RhythmStep, SongStep, Step, TipStep, TuneStep } from './types';

/** A song to use a new skill in: its title, or the title with a level, mode or tempo. */
export type SongRef = string | { title: string; level?: number; mode?: 'chords' | 'melody'; bpm?: number };

function findSong(title: string): Song {
  const song = library.find((s) => s.title === title);
  if (!song) throw new Error(`No song called "${title}"`);
  return song;
}
const name = (c: string) => chord(c).name;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const round5 = (n: number) => Math.round(n / 5) * 5;

/** The tuner step. */
export const tune: TuneStep = { type: 'tune', title: 'Tune up' };

/** A tip: something to read and try, with pictures of any chords it shows how to make. */
export const tip = (title: string, text: string, chords?: string[]): TipStep => ({
  type: 'tip',
  title,
  text,
  ...(chords?.length ? { chords } : {})
});

/** The 🎵 step: the new skill in a real song, with the band playing along. */
export function useIn(ref: SongRef, goal = 'Play along with the band. Keep going even if you miss a chord!'): SongStep {
  const r = typeof ref === 'string' ? { title: ref } : ref;
  const song = findSong(r.title);
  const level = r.level ?? 0;
  return {
    type: 'song',
    part: 'song',
    title: `Use it: ${song.title}${level ? ` ${stars(level)}` : ''}`,
    song: song.title,
    ...(level ? { level } : {}),
    mode: r.mode ?? 'chords',
    bpm: r.bpm ?? arrangement(song, level).practiceTempo,
    goal
  };
}

interface Extras {
  /** Steps in front (the tuner, a tip). */
  before?: Step[];
}

export interface ChangeLesson extends Extras {
  /** The two chords. A barre size can be forced: "F:mini". */
  chords: [string, string];
  /** How to make the change, in a sentence or two (shown while watching). */
  tip: string;
  /** The song that uses it straight away. */
  song: SongRef;
  /** Tempo of the drills (default 60) and beats between changes (default 4). */
  bpm?: number;
  beats?: number;
  /** An older chord to mix in at the end. */
  mix?: string;
}

/** A new chord change. */
export function changeLesson(id: string, title: string, o: ChangeLesson): Lesson {
  const bpm = o.bpm ?? 60,
    beats = o.beats ?? 4;
  const pair = o.chords.map(name).join(' ↔ ');
  const drill = (part: ChangeStep['part'], stepTitle: string, goal: string, hear: boolean): ChangeStep => ({
    type: 'change',
    part,
    title: stepTitle,
    chords: o.chords,
    bpm: part === 'watch' ? Math.min(bpm, 50) : bpm,
    beats: part === 'watch' ? 4 : beats,
    hear,
    goal
  });
  const steps: Step[] = [
    ...(o.before ?? []),
    drill('watch', `Watch: ${pair}`, o.tip, true),
    drill('help', 'With help', 'Strum once on beat 1 with the app, then get ready for the next chord.', true),
    drill(
      'alone',
      'On your own',
      'Just the click now. Change on beat 1: lift your fingers together, land them together.',
      false
    ),
    useIn(o.song)
  ];
  if (o.mix)
    steps.push({
      type: 'change',
      part: 'mix',
      title: `Mix: ${[o.mix, ...o.chords].map(name).join(' ↔ ')}`,
      chords: [o.mix, ...o.chords],
      bpm,
      beats,
      hear: false,
      goal: 'An older chord joins in. Round and round, all three.'
    });
  return { id, title, steps };
}

export interface StrumLesson extends Extras {
  /** A pattern name from music/strums.ts. */
  strum: string;
  /** The chord to strum it on. */
  chord: string;
  timeSig?: 3 | 4;
  tip: string;
  song?: SongRef;
  /** Tempo on your own (default 70; with help it starts at 60). */
  bpm?: number;
}

/** A new strum pattern. */
export function strumLesson(id: string, title: string, o: StrumLesson): Lesson {
  const base = {
    type: 'rhythm' as const,
    pattern: o.strum,
    chord: o.chord,
    ...(o.timeSig ? { timeSig: o.timeSig } : {})
  };
  const bpm = o.bpm ?? 70;
  const steps: Step[] = [
    ...(o.before ?? []),
    { ...base, part: 'watch', title: `Watch: ${o.strum}`, bpm: Math.min(bpm, 60), hear: true, goal: o.tip },
    {
      ...base,
      part: 'help',
      title: 'With help',
      bpm: Math.min(bpm, 60),
      hear: true,
      goal: 'Strum along with the app. Keep your hand swinging, even when it misses the strings.'
    },
    {
      ...base,
      part: 'alone',
      title: 'On your own',
      bpm,
      hear: false,
      goal: 'Just the click: 8 bars without stopping. Try 🎤 Check my timing!'
    } satisfies RhythmStep
  ];
  if (o.song) steps.push(useIn(o.song));
  return { id, title, steps };
}

export interface SongLesson extends Extras {
  song: string;
  level?: number;
  /** What to listen for (shown while watching). */
  tip?: string;
  /** End with a performance at the real tempo (default true). */
  perform?: boolean;
}

/**
 * Learning a whole song: listen, drill its hardest changes and loop its hardest two bars with help,
 * play it all on your own, then perform it.
 */
export function songLesson(id: string, title: string, o: SongLesson): Lesson {
  const song = findSong(o.song);
  const level = o.level ?? 0;
  const arr = arrangement(song, level);
  const ref = { song: song.title, ...(level ? { level } : {}), mode: 'chords' as const };
  const slow = clamp(round5(arr.practiceTempo - 10), 50, 90);
  const steps: Step[] = [
    ...(o.before ?? []),
    {
      type: 'song',
      part: 'watch',
      ...ref,
      title: 'Listen',
      bpm: arr.practiceTempo,
      help: true,
      goal: o.tip ?? 'Listen once all the way through. Follow the chord boxes and hum the tune.'
    }
  ];
  // the two trickiest changes, slowly, with help
  keyChanges(arr)
    .slice(-2)
    .forEach((d) =>
      steps.push({
        type: 'change',
        part: 'help',
        title: d.chords.map(name).join(' ↔ '),
        chords: d.chords,
        bpm: slow,
        beats: Math.max(2, d.beats),
        hear: true,
        goal: `This change comes up ${d.count} time${d.count === 1 ? '' : 's'} in the song.`
      })
    );
  const span = hardestBars(arr);
  if (span && arr.sections.reduce((n, s) => n + s.bars.length, 0) > 2)
    steps.push({
      type: 'song',
      part: 'help',
      ...ref,
      title: 'Loop the trickiest bars',
      loop: span.section,
      bars: [span.from, span.to],
      bpm: slow,
      help: true,
      goal: 'Round and round, slow and clean, until your fingers know the way.'
    });
  steps.push({
    type: 'song',
    part: 'alone',
    ...ref,
    title: 'The whole song',
    bpm: arr.practiceTempo,
    help: false,
    goal: 'All the way through. The band leaves the strumming to you.'
  });
  if (o.perform !== false)
    steps.push({
      type: 'song',
      part: 'song',
      ...ref,
      title: `🎤 Perform it (${arr.tempo})`,
      bpm: arr.tempo,
      help: false,
      stage: true,
      goal: 'At the real tempo, start to finish. If you slip, keep going!'
    });
  return { id, title, steps };
}

export interface MelodyLesson extends Extras {
  song: string;
  level?: number;
  /** Which notes are new and where they are (shown while listening). */
  tip: string;
  /** The ear game after: an Echo level (0–4), or 'song' for phrases from this song. */
  echo?: number | 'song';
}

/** Reading and playing a tune: listen and hum, play along with it, play it alone, then echo it by ear. */
export function melodyLesson(id: string, title: string, o: MelodyLesson): Lesson {
  const song = findSong(o.song);
  const level = o.level ?? 0;
  const arr = arrangement(song, level);
  const ref = { song: song.title, ...(level ? { level } : {}), mode: 'melody' as const };
  const slow = clamp(round5(arr.practiceTempo - 10), 50, 90);
  const steps: Step[] = [
    ...(o.before ?? []),
    { type: 'song', part: 'watch', ...ref, title: 'Listen and hum', bpm: arr.practiceTempo, help: true, goal: o.tip },
    {
      type: 'song',
      part: 'help',
      ...ref,
      title: 'Play along with the tune',
      bpm: slow,
      help: true,
      goal: 'The band plays the tune too, so you can hear if you match.'
    },
    {
      type: 'song',
      part: 'alone',
      ...ref,
      title: 'The tune on your own',
      bpm: arr.practiceTempo,
      help: false,
      goal: 'Now the tune is all yours. Try 🎤 Check my notes!'
    }
  ];
  if (o.echo != null) {
    const echo: EchoStep =
      o.echo === 'song'
        ? {
            type: 'echo',
            part: 'ear',
            title: `Echo: ${song.title}`,
            level: 4,
            goal: 3,
            song: song.title,
            songLevel: level
          }
        : { type: 'echo', part: 'ear', title: 'Echo game', level: o.echo, goal: 3 };
    steps.push(echo);
  }
  return { id, title, steps };
}

export interface GymLesson extends Extras {
  fret: number;
  strings: number;
  tip: string;
  song?: SongRef;
}

/** A step up the barre ladder: one finger across more strings, or lower down the neck. */
export function gymLesson(id: string, title: string, o: GymLesson): Lesson {
  const where = `${o.strings} strings at fret ${o.fret}`;
  const steps: Step[] = [
    ...(o.before ?? []),
    { type: 'tip', part: 'watch', title: `How: ${where}`, text: o.tip, barre: { fret: o.fret, strings: o.strings } },
    {
      type: 'gym',
      part: 'help',
      title: 'Ring check',
      fret: o.fret,
      strings: o.strings,
      squeezes: 3,
      goal: 'Make every string ring, one at a time. Then 3 squeezes.'
    } satisfies GymStep,
    {
      type: 'gym',
      part: 'alone',
      title: 'The full gym',
      fret: o.fret,
      strings: o.strings,
      goal: 'Every squeeze. Stop if your hand gets sore: strength grows a little each day.'
    }
  ];
  if (o.song) steps.push(useIn(o.song));
  return { id, title, steps };
}

/** Checkpoint steps: each is played on its own, at the tempo that shows the skill is really there. */
export const check = {
  change(a: string, b: string, bpm: number, beats: number): ChangeStep {
    return {
      type: 'change',
      title: `${name(a)} ↔ ${name(b)} at ${bpm}`,
      chords: [a, b],
      bpm,
      beats,
      hear: false,
      goal: `Clean changes every ${beats} beats at ${bpm} BPM, for a whole minute.`
    };
  },
  strum(pattern: string, chordName: string, bpm: number, timeSig?: 3 | 4): RhythmStep {
    return {
      type: 'rhythm',
      title: `${pattern} at ${bpm}`,
      pattern,
      chord: chordName,
      bpm,
      ...(timeSig ? { timeSig } : {}),
      hear: false,
      goal: '8 clean bars with just the click.'
    };
  },
  song(title: string, bpm: number, level = 0, mode: 'chords' | 'melody' = 'chords'): SongStep {
    return {
      type: 'song',
      title: `${title}${level ? ` ${stars(level)}` : ''}${mode === 'melody' ? ' (tune)' : ''} at ${bpm}`,
      song: title,
      ...(level ? { level } : {}),
      mode,
      bpm,
      help: false,
      goal: 'All the way through, clean, on your own.'
    };
  },
  echo(level: number, rounds = 3): EchoStep {
    return { type: 'echo', title: `Echo level ${level + 1}`, level, goal: rounds };
  }
};
