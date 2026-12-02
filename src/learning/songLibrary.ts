// What the song list knows about each song, so a child can find one in a tap or two: the technique
// skills it needs, how hard it is (stars), the world where the quest uses it, its themes, and
// whether a player is ready for it. Pure, so it is tested.
import { arrangement } from '../music/songFormat';
import type { Song } from '../music/types';
import type { Progress, SkillRecord } from '../storage/saveData';
import { changeId, isTechnique, type SkillMap } from './skills';
import { skillStatus } from './skillState';
import { analyseSong } from './songWorkout';

/** Theme buttons, each gathering a few of the songs' tags. */
export const THEMES: { id: string; emoji: string; label: string; tags: string[] }[] = [
  { id: 'christmas', emoji: '🎄', label: 'Christmas', tags: ['christmas'] },
  { id: 'folk', emoji: '🏕️', label: 'Folk & campfire', tags: ['folk', 'campfire', 'bluegrass', 'shanty'] },
  { id: 'rock', emoji: '🎸', label: 'Rock & blues', tags: ['rock', 'blues'] },
  { id: 'hymns', emoji: '🙏', label: 'Hymns', tags: ['hymn', 'spiritual'] },
  { id: 'kids', emoji: '🧸', label: 'Kids', tags: ['kids', 'first songs'] },
  { id: 'classical', emoji: '🎻', label: 'Classical', tags: ['classical'] },
  { id: 'originals', emoji: '⚔️', label: 'Originals', tags: ['original'] }
];

export interface SongInfo {
  /** Technique skills the basic version needs: its chord changes and its strum. */
  skills: string[];
  /** Difficulty, 1–5 stars: how far into the quest its hardest skill is taught. */
  stars: number;
  /** The world (its position in the quest, from 0) where the quest first plays this song; null = free play. */
  world: number | null;
  /** Theme ids (see THEMES). */
  themes: string[];
}

/**
 * Works out a song's info. `worldOf` gives the world position of a lesson; `worlds` is how many
 * worlds there are (for the star scale). Skills the quest never teaches don't count towards stars.
 */
export function songInfo(
  song: Song,
  map: SkillMap,
  worldOf: (lessonId: string) => number | null,
  worlds: number
): SongInfo {
  const arr = arrangement(song, 0);
  const skills = [
    ...new Set([
      ...analyseSong(arr)
        .changes.map((c) => changeId(c.chords[0], c.chords[1]))
        .filter((id): id is string => !!id),
      `strum:${arr.timeSig}/${arr.strumName}`
    ])
  ];
  const rank = (id: string) => {
    const lesson = map.skills.get(id)?.firstLesson;
    return lesson ? worldOf(lesson) : null;
  };
  const ranks = skills.map(rank).filter((r): r is number => r != null);
  const hardest = ranks.length ? Math.max(...ranks) : 0;
  const uses = [...map.skills.keys()].filter((id) => id.startsWith(`song:${song.id}@`) || id === `tune:${song.id}`);
  const worldsUsing = uses.map(rank).filter((r): r is number => r != null);
  return {
    skills,
    stars: Math.min(5, 1 + Math.floor((hardest * 5) / Math.max(1, worlds))),
    world: worldsUsing.length ? Math.min(...worldsUsing) : null,
    themes: THEMES.filter((t) => t.tags.some((tag) => song.tags.includes(tag))).map((t) => t.id)
  };
}

/** True when the player has this skill: learned, placed by the placement check, or played cleanly. */
export const hasSkill = (rec: SkillRecord | undefined): boolean =>
  !!rec && (!!rec.learned || !!rec.placed || rec.runs.some((run) => run.r === 3));

export type Readiness = 'ready' | 'almost' | 'later';

/** Is the player ready for this song? Ready: has every skill it needs; almost: all but one. */
export function readiness(info: SongInfo, progress: Progress | undefined): { level: Readiness; missing: string[] } {
  const missing = info.skills.filter((id) => !hasSkill(progress?.skills?.[id]));
  return { level: missing.length === 0 ? 'ready' : missing.length === 1 ? 'almost' : 'later', missing };
}

/** Technique skills the player is learning right now (practised in the last two weeks, not yet learned). */
export function learningNow(progress: Progress | undefined, now = Date.now()): string[] {
  const twoWeeks = now - 14 * 86_400_000;
  return Object.entries(progress?.skills ?? {})
    .filter(([id, rec]) => {
      const status = skillStatus(rec, now);
      return isTechnique(id) && (status === 'learning' || status === 'shaky') && (rec.runs.at(-1)?.t ?? 0) >= twoWeeks;
    })
    .sort((a, b) => (b[1].runs.at(-1)?.t ?? 0) - (a[1].runs.at(-1)?.t ?? 0))
    .map(([id]) => id);
}

export type SongSort = 'az' | 'world' | 'stars' | 'recent';

/** Sorts songs (a copy). Recently played first for 'recent'; never-played songs keep A–Z order after. */
export function sortSongs<T extends Song>(
  songs: T[],
  sort: SongSort,
  info: (song: T) => SongInfo,
  played: Record<string, number> = {}
): T[] {
  const az = (a: T, b: T) => a.title.localeCompare(b.title);
  const by: Record<SongSort, (a: T, b: T) => number> = {
    az,
    world: (a, b) => (info(a).world ?? 99) - (info(b).world ?? 99) || az(a, b),
    stars: (a, b) => info(a).stars - info(b).stars || az(a, b),
    recent: (a, b) => (played[b.id] ?? 0) - (played[a.id] ?? 0) || az(a, b)
  };
  return [...songs].sort(by[sort]);
}
