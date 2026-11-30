// Strum patterns: the named rhythms a song can be strummed with.
// Each pattern has one slot per eighth note (8 slots in 4/4, 6 in 3/4). See StrumSlot for the letters.
import type { BeatsPerBar, StrumSlot } from './types';

export const STRUMS: Record<BeatsPerBar, Record<string, StrumSlot[]>> = {
  4: {
    'All downs': ['D', '', 'D', '', 'D', '', 'D', ''],
    'Half time': ['D', '', '', '', 'D', '', '', ''],
    Folk: ['D', '', 'D', 'U', 'D', '', 'D', 'U'],
    'D-DU-UDU': ['D', '', 'D', 'U', '', 'U', 'D', 'U'],
    'Down-up': ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'],
    'Eighth downs': ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D'],
    Offbeat: ['', 'U', '', 'U', '', 'U', '', 'U'],
    Chuck: ['D', '', 'X', 'U', '', 'U', 'X', 'U'],
    'Palm-mute chug': ['M', 'M', 'M', 'M', 'M', 'M', 'M', 'M'],
    'Rock accent': ['D', 'M', 'M', 'D', 'M', 'M', 'D', 'M'],
    Shuffle: ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'],
    Arpeggio: ['B', '3', '2', '3', '1', '3', '2', '3'],
    'Boom-chick': ['B', '', 'D', '', 'B', '', 'D', 'U']
  },
  3: {
    Waltz: ['D', '', 'D', '', 'D', ''],
    'Waltz DU': ['D', '', 'D', 'U', 'D', 'U'],
    '3/4 Down-up': ['D', 'U', 'D', 'U', 'D', 'U'],
    'Waltz chuck': ['D', '', 'X', '', 'X', ''],
    'Arpeggio 3/4': ['B', '3', '2', '1', '2', '3']
  }
};

/** Difficulty (1 = easiest), whether it swings, and a one-line tip for each pattern. */
export const STRUM_INFO: Record<string, { level: number; swing?: boolean; tip: string }> = {
  'All downs': { level: 1, tip: 'One steady down-strum per beat. Start here.' },
  'Half time': { level: 1, tip: 'Strum on beats 1 and 3 and let it ring. Slow ballads.' },
  Folk: { level: 2, tip: 'Down, down-up, down, down-up. Campfire classic.' },
  'D-DU-UDU': { level: 3, tip: '"Old faithful" pop strum. Keep your hand moving; miss the strings on beat 3.' },
  'Down-up': { level: 2, tip: 'Every eighth note: down on the beat, up on the "and".' },
  'Eighth downs': { level: 2, tip: 'All downstrokes, twice per beat. Driving rock and punk.' },
  Offbeat: {
    level: 3,
    tip: 'Only the "ands" — reggae and ska. Your hand still moves down on the beat, just above the strings.'
  },
  Chuck: { level: 4, tip: 'X = slap the strings with your palm for a drum-like "chk" on 2 and 4.' },
  'Palm-mute chug': {
    level: 3,
    tip: 'Rest your picking-hand edge on the strings by the bridge and chug. Metal riff feel.'
  },
  'Rock accent': { level: 4, tip: 'Muted chugs with open accents — lift your palm on the big strums.' },
  Shuffle: { level: 3, swing: true, tip: 'Long-short, long-short. Blues and swing feel.' },
  Waltz: { level: 1, tip: 'Three downs per bar: ONE two three.' },
  'Waltz DU': { level: 2, tip: 'Down, down, down-up... wait, down, down-up, down-up!' },
  '3/4 Down-up': { level: 2, tip: 'Down-up on every beat, three beats per bar.' },
  Arpeggio: {
    level: 3,
    tip: "Pick one string at a time: B = the chord's bass note, then strings 3, 2, 1. Let every note ring."
  },
  'Arpeggio 3/4': {
    level: 3,
    tip: 'Bass note, then strings 3-2-1-2-3. The classic "Rising Sun" picking. Let it ring!'
  },
  'Waltz chuck': { level: 3, tip: 'Bass strum on 1, palm slaps on 2 and 3. Oom-pah-pah.' },
  'Boom-chick': {
    level: 3,
    tip: 'B = pick just the bass note on 1 and 3, strum on 2 and 4. The "boom-chick" of hymns and country songs.'
  }
};

/** The name of a pattern, preferring `name` when it matches (two names can share a pattern). */
export function strumNameOf(pattern: StrumSlot[], beats: BeatsPerBar, name?: string): string | undefined {
  if (name && STRUMS[beats]?.[name]?.join() === pattern.join()) return name;
  return Object.entries(STRUMS[beats] ?? {}).find(([, p]) => p.join() === pattern.join())?.[0];
}
