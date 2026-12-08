// Song mastery: every song has a set of practice challenges. Each challenge completed adds parts
// to that song's character; finishing them all masters the song and the character joins the
// player's trophy room.
//
// Saved per player as progress.mastery[songId] (see SongMastery in storage/saveData.ts).
import type { SongStep, Step } from '../content/curriculum/types';
import { arrangement, levelCount, stars } from '../music/songFormat';
import type { Arrangement, Song } from '../music/types';
import { CHARACTERS, CHARACTER_PARTS, songCharacter } from '../rewards/characters';
import type { Progress, SongMastery } from '../storage/saveData';
import { songWorkout } from './songWorkout';

export type ChallengeGroup = 'start' | 'challenge' | 'levels' | 'show';

/** One practice-room challenge: a short lesson made from the song. */
export interface Challenge {
  /** Stable id stored in the player's progress ("chords0", "quiz", "ladder", ...). */
  id: string;
  group: ChallengeGroup;
  emoji: string;
  title: string;
  about: string;
  steps: Step[];
}

/**
 * The character a song builds unless the player picks another: its own companion (rewards/characters),
 * or, until that is drawn, the Snowman for a carol and the Minstrel for the rest and for a player's own songs.
 */
export function defaultCharacter(song: Song): string {
  return songCharacter(song.id, undefined, !song.mine && song.tags?.includes('christmas') ? 'snowman' : 'minstrel');
}

/** The character a song builds for this player: its own companion, else the one he picked, else the default. */
export function characterOf(progress: Progress | undefined, song: Song): string {
  return songCharacter(song.id, progress?.mastery?.[song.id]?.character, defaultCharacter(song));
}

const round5 = (n: number) => Math.max(40, Math.round(n / 5) * 5);
const hasTune = (arr: Arrangement) => arr.sections.some((s) => s.melody);

/** Tempo-ladder rungs from a little under practice speed up to the song's real tempo. */
export function ladderRungs(practice: number, tempo: number, n = 5): number[] {
  const lo = round5(practice * 0.85),
    hi = Math.max(lo + 10, tempo);
  return [...new Set(Array.from({ length: n }, (_, k) => round5(lo + ((hi - lo) * k) / (n - 1))))];
}

/** The practice room's groups, in display order. */
export const GROUPS: [ChallengeGroup, string][] = [
  ['start', '🚀 Get started'],
  ['challenge', '🔥 Challenges'],
  ['levels', '⭐ Harder levels'],
  ['show', '🎤 Showtime']
];

/** Every challenge for a song, in the order they are suggested. */
export function songChallenges(song: Song): Challenge[] {
  const ref = { songObj: song, song: song.title };
  const basic = arrangement(song, 0);
  const tune = hasTune(basic);
  const practice = basic.practiceTempo;
  const top = levelCount(song) - 1;
  const list: Challenge[] = [];
  const add = (id: string, group: ChallengeGroup, emoji: string, title: string, about: string, steps: Step[]) =>
    list.push({ id, group, emoji, title, about, steps });

  add(
    'chords0',
    'start',
    '🎸',
    'Learn the chords',
    'The chord changes this song really uses, its strum, each part on a loop, then the whole song.',
    songWorkout(song, 0).steps
  );

  if (tune) {
    const parts = basic.sections
      .map((s, i) => ({ s, i }))
      .filter(({ s }, k, all) => s.melody && all.findIndex((x) => x.s.name === s.name) === k);
    add('tune', 'start', '🎼', 'Learn the tune', 'Each part of the melody on a loop, slowly — then all of it.', [
      ...parts.map(({ s, i }): SongStep => ({
        type: 'song',
        ...ref,
        title: `Tune: ${s.name}`,
        mode: 'melody',
        bpm: round5(practice * 0.8),
        loop: i,
        goal: `Loop the ${s.name.toLowerCase()} until the notes feel easy.`
      })),
      {
        type: 'song',
        ...ref,
        title: 'The whole tune',
        mode: 'melody',
        bpm: practice,
        goal: 'All the way through, without stopping.'
      }
    ]);
  }

  add(
    'quiz',
    'start',
    '🧠',
    'Song quiz',
    'Six quick questions about this song: its chords, strum, parts and tune, some to answer by ear. New questions every time.',
    [{ type: 'quiz', ...ref, title: 'Song quiz', pass: 5, goal: 'Get 5 out of 6 right.' }]
  );

  add('ladder', 'challenge', '🪜', 'Tempo ladder', 'Climb from slow to full speed, one rung at a time.', [
    {
      type: 'ladder',
      ...ref,
      title: 'Tempo ladder',
      mode: 'chords',
      rungs: ladderRungs(practice, song.tempo),
      goal: 'Clean at every speed — no stopping.'
    }
  ]);

  if (tune)
    add(
      'echo',
      'challenge',
      '👂',
      'Echo the tune',
      'The app plays a little bit of the tune — you play it back by ear.',
      [{ type: 'echo', ...ref, title: 'Echo the tune', level: 4, songLevel: 0, goal: 3 }]
    );

  add(
    'jump',
    'challenge',
    '🎲',
    'Jump in!',
    'Start from a random part of the song, just like jumping back in after a slip.',
    [1, 2, 3].map((k): SongStep => ({
      type: 'song',
      ...ref,
      title: `Jump in #${k}`,
      mode: 'chords',
      bpm: practice,
      jump: true,
      goal: 'Find your place and come in on beat 1. Press 🎲 New spot to try another.'
    }))
  );

  add(
    'memory',
    'challenge',
    '🙈',
    'From memory',
    `The chord names${tune ? ' and notes' : ''} disappear. Hold Peek if you get lost.`,
    [
      {
        type: 'song',
        ...ref,
        title: 'Chords from memory',
        mode: 'chords',
        bpm: practice,
        memory: true,
        goal: 'All the way through, peeking as little as you can.'
      },
      ...(tune
        ? [
            {
              type: 'song' as const,
              ...ref,
              title: 'Tune from memory',
              mode: 'melody' as const,
              bpm: practice,
              memory: true,
              goal: 'Play the tune with the notes hidden.'
            }
          ]
        : [])
    ]
  );

  if (tune)
    add('duet', 'challenge', '👥', 'Duet', 'Play it with a friend: one on chords, one on the tune. Then swap!', [
      { type: 'song', ...ref, title: 'Duet', mode: 'duet', bpm: practice, goal: 'Together, all the way through.' },
      {
        type: 'tip',
        title: 'Swap!',
        text: 'Now swap: whoever played the chords plays the tune, and the other way round.'
      },
      {
        type: 'song',
        ...ref,
        title: 'Duet, swapped',
        mode: 'duet',
        bpm: practice,
        goal: 'Swapped parts, all the way through.'
      }
    ]);

  for (let l = 1; l <= top; l++) {
    const a = arrangement(song, l);
    add(
      `chords${l}`,
      'levels',
      '⭐',
      `${stars(l)} ${a.levelName}`,
      a.notes || 'A harder way to play the song.',
      songWorkout(song, l).steps
    );
  }

  const last = arrangement(song, top);
  add(
    'perform',
    'show',
    '🎤',
    'Performance',
    `The whole song at full speed${top ? ` (${stars(top)} ${last.levelName})` : ''}, like on stage. Applause guaranteed!`,
    [
      {
        type: 'tip',
        title: 'Stage time',
        text: 'Before you start: sit tall, breathe out slowly, and count yourself in. If you make a mistake, keep going — keep the beat and jump back in at the next chord. When it ends: smile and take a bow!'
      },
      {
        type: 'song',
        ...ref,
        title: 'Performance',
        mode: 'chords',
        level: top,
        bpm: song.tempo,
        stage: true,
        goal: 'All the way through at full speed, no stopping.'
      }
    ]
  );
  return list;
}

/**
 * The player's mastery record for a song (created on first use). Call from event handlers or
 * component setup, not from inside $derived (it may write to the save).
 */
export function masteryOf(progress: Progress, song: Song): SongMastery {
  progress.mastery ??= {};
  progress.mastery[song.id] ??= { title: song.title, character: defaultCharacter(song), done: {} };
  const m = progress.mastery[song.id]; // read back, so it's the live (reactive) record, not a copy
  // a song's own companion, once drawn, takes over from an earlier pick (the parts built carry over)
  const kind = characterOf(progress, song);
  if (m.character !== kind) m.character = kind;
  // "Learn it" from before the practice room counts as the matching chord challenge
  Object.entries(progress.songs ?? {}).forEach(([k, t]) => {
    const at = k.lastIndexOf('@');
    if (k.slice(0, at) === song.id) m.done[`chords${k.slice(at + 1)}`] ??= t;
  });
  return m;
}

export function countDone(m: SongMastery, challenges: Challenge[]): number {
  return challenges.filter((c) => m.done[c.id]).length;
}

/** How many of the character's parts to draw for `done` challenges out of `total`. */
export function partsFor(done: number, total: number): number {
  if (!total) return 0;
  // round up so the very first challenge always adds a part; the last part waits for the last challenge
  return done >= total ? CHARACTER_PARTS : Math.min(CHARACTER_PARTS - 1, Math.ceil((done * CHARACTER_PARTS) / total));
}

/** Records a finished challenge and returns what changed, for the reward screen. */
export function completeChallenge(progress: Progress, song: Song, id: string) {
  const m = masteryOf(progress, song);
  const challenges = songChallenges(song);
  const before = partsFor(countDone(m, challenges), challenges.length);
  const first = !m.done[id];
  if (first) m.done[id] = Date.now();
  const done = countDone(m, challenges);
  m.total = challenges.length;
  m.title = song.title;
  const justMastered = done >= challenges.length && !m.mastered;
  if (justMastered) m.mastered = Date.now();
  return {
    first,
    done,
    total: challenges.length,
    before,
    parts: partsFor(done, challenges.length),
    justMastered,
    character: m.character
  };
}

export const characterName = (kind: string): string => CHARACTERS[kind]?.name ?? 'Hero';
