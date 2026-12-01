// The course's skill map, read off the lessons (see learning/skills.ts), and a lookup for any skill —
// including skills from the player's own songs, which the practice room can drill.
import { buildSkillMap, describeSkill, type Skill } from '../learning/skills';
import { loadMySongs } from '../storage/mySongs';
import { UNITS } from './curriculum';
import { library } from './songs';

export const SKILL_MAP = buildSkillMap(UNITS, library);

/** Every song the app knows: built in, plus the player's own. */
export const allSongs = () => [...library, ...loadMySongs()];

/** A skill's name, kind and target. */
export function skillOf(id: string): Skill {
  return SKILL_MAP.skills.get(id) ?? describeSkill(id, allSongs());
}
