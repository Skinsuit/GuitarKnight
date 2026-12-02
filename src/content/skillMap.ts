// The course's skill map, read off the lessons (see learning/skills.ts), and a lookup for any skill —
// including skills from the player's own songs, which the practice room can drill.
import { buildSkillMap, describeSkill, type Skill } from '../learning/skills';
import { songInfo, type SongInfo } from '../learning/songLibrary';
import type { Song } from '../music/types';
import { loadMySongs } from '../storage/mySongs';
import { ALL_LESSONS, UNITS, WORLD_ORDER, type WorldId } from './curriculum';
import { library } from './songs';

export const SKILL_MAP = buildSkillMap(UNITS, library);

/** Every song the app knows: built in, plus the player's own. */
export const allSongs = () => [...library, ...loadMySongs()];

/** A skill's name, kind and target. */
export function skillOf(id: string): Skill {
  return SKILL_MAP.skills.get(id) ?? describeSkill(id, allSongs());
}

/** The quest's worlds in order, without the festival: what the song list sorts and rates by. */
const WORLDS_IN_ORDER: WorldId[] = WORLD_ORDER.filter((w) => w !== 'bonus');

/** The world position (0 = Meadowvale) of a lesson, or null for the festival. */
export function worldOfLesson(lessonId: string): number | null {
  const world = ALL_LESSONS.find((l) => l.id === lessonId)?.unit.world;
  const i = world ? WORLDS_IN_ORDER.indexOf(world) : -1;
  return i >= 0 ? i : null;
}

const infoCache = new Map<string, SongInfo>();
/** A song's skills, stars, world and themes (worked out once per built-in song; the player's own songs can change). */
export function infoFor(song: Song): SongInfo {
  if (song.mine) return songInfo(song, SKILL_MAP, worldOfLesson, WORLDS_IN_ORDER.length);
  if (!infoCache.has(song.id)) infoCache.set(song.id, songInfo(song, SKILL_MAP, worldOfLesson, WORLDS_IN_ORDER.length));
  return infoCache.get(song.id)!;
}

/** The world at a position (from infoFor(...).world). */
export const worldAt = (i: number) => WORLDS_IN_ORDER[i];
