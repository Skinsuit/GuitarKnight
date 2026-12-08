// Song characters: each song has a character that is built one part at a time as the player masters
// the song (learning/mastery.ts), and joins the hero's party as a companion once it is mastered
// (rewards/companions.ts). Every built-in song has a companion of its own, taken from its words or
// story; one file per world:
//
//   first.ts       the Herald and the Angel (their carols), the Minstrel and the Snowman
//   meadowvale.ts  Meadowvale's songs
//   woods.ts       the Whispering Woods' songs
//   caverns.ts     the Echo Caverns' songs
//   marsh.ts       the Moonlit Marsh's songs
//   peaks.ts       the Ember Peaks' songs
//   citadel.ts     the Cloud Citadel's songs
//   frostfjord.ts  Frostfjord's songs
//   castle.ts      the Knight's Castle's songs
//   free.ts        songs no world plays (free play)
//
// A song with no companion drawn yet, and every song a player adds himself, builds one of the
// SPARE_CHARACTERS instead (the Minstrel unless the player picks another).
import { CASTLE } from './castle';
import { CAVERNS } from './caverns';
import { CITADEL } from './citadel';
import { FIRST } from './first';
import { FREE } from './free';
import { FROSTFJORD } from './frostfjord';
import type { Figure } from './kit';
import { MARSH } from './marsh';
import { MEADOWVALE } from './meadowvale';
import { PEAKS } from './peaks';
import { WOODS } from './woods';

export type { Figure } from './kit';

/** Every figure has this many parts. */
export const CHARACTER_PARTS = 12;

export const CHARACTERS: Record<string, Figure> = {
  ...FIRST,
  ...MEADOWVALE,
  ...WOODS,
  ...CAVERNS,
  ...MARSH,
  ...PEAKS,
  ...CITADEL,
  ...FROSTFJORD,
  ...CASTLE,
  ...FREE
};

/** Song id → the character that is that song's own companion. */
export const SONG_COMPANIONS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(CHARACTERS).flatMap(([kind, f]) => (f.song ? [[f.song, kind]] : []))
);

/** What a song without a companion of its own can build (the practice room's "change character"). */
export const SPARE_CHARACTERS = ['minstrel', 'herald', 'angel', 'snowman'];

/**
 * The character a song builds: its own companion when it has one, whatever was saved before; otherwise
 * the saved choice (`saved`, if it is a real character), or `fallback`.
 */
export function songCharacter(songId: string, saved?: string, fallback = 'minstrel'): string {
  return SONG_COMPANIONS[songId] ?? (saved && CHARACTERS[saved] ? saved : fallback);
}
