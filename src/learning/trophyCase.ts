// What goes on the trophy hall's shelves: one shelf per world, plus the workshop (builds) and free
// play (songs no world plays). Trophies are earned by mastery, in gold, silver or bronze:
//
//   🏆 a world's cup     gold: checkpoint passed · silver: every lesson dealt with · bronze: half of them
//   🗿 a song's statue   gold: song mastered · silver: two thirds of its challenges · bronze: a third
//   🤖 builds            finished builds, the one being built, and song characters still on their way
//                        to a statue (as far as each has got)
//
// Pure, so it is tested; the hall (features/trophies) draws it in 3D, or in 2D on older devices.
import type { Unit } from '../content/curriculum/types';
import type { Progress } from '../storage/saveData';
import { partsFor } from './mastery';
import { covered } from './questProgress';

export type Medal = 'gold' | 'silver' | 'bronze';

export interface CupTrophy {
  kind: 'cup';
  medal: Medal;
  unitId: string;
  title: string;
  /** How it was won, for the label. */
  how: string;
}

export interface StatueTrophy {
  kind: 'statue';
  medal: Medal;
  songId: string;
  /** The character the statue shows (a key of CHARACTERS). */
  character: string;
  title: string;
  how: string;
}

export interface ToyTrophy {
  kind: 'toy';
  /** A key of BUILDS, or of CHARACTERS for a song character still being built. */
  build: string;
  parts: number;
  finished: boolean;
  /** For a song character: the song's title. */
  song?: string;
}

export type Trophy = CupTrophy | StatueTrophy | ToyTrophy;

export interface Shelf {
  id: string;
  title: string;
  emoji: string;
  trophies: Trophy[];
}

/** A song the player has started mastering, as the trophy case needs it. */
export interface Hero {
  songId: string;
  title: string;
  character: string;
  done: number;
  total: number;
  mastered: boolean;
}

/** The medal for a world: gold when its checkpoint is passed, silver when every lesson is dealt with, bronze at half. */
export function worldMedal(unit: Unit, progress: Progress): Medal | null {
  if (progress.tests[unit.id]) return 'gold';
  const done = unit.lessons.filter((l) => covered(progress.lessons[l.id])).length;
  if (done === unit.lessons.length) return 'silver';
  return done * 2 >= unit.lessons.length ? 'bronze' : null;
}

/** The medal for a song's statue: gold when mastered, silver at two thirds of its challenges, bronze at a third. */
export function songMedal(hero: Hero): Medal | null {
  if (hero.mastered) return 'gold';
  if (hero.done * 3 >= hero.total * 2) return 'silver';
  return hero.done * 3 >= hero.total ? 'bronze' : null;
}

const MEDAL_WORD: Record<Medal, string> = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' };

/**
 * The shelves, in quest order: each world (and the festival) with its cup and the statues of songs it
 * plays first, then free play, then the workshop. `shelfOfSong` gives the unit id a song belongs to
 * (null: free play). Every world gets a shelf, even an empty one, so there is always something to win.
 */
export function trophyShelves(
  units: Unit[],
  progress: Progress,
  heroes: Hero[],
  shelfOfSong: (songId: string) => string | null
): Shelf[] {
  const shelves: Shelf[] = units.map((u) => ({ id: u.id, title: u.title, emoji: u.emoji, trophies: [] }));
  const free: Shelf = { id: 'free', title: 'Free play', emoji: '🎒', trophies: [] };

  for (const unit of units) {
    const medal = worldMedal(unit, progress);
    if (!medal) continue;
    const how = medal === 'gold' ? 'Checkpoint passed' : medal === 'silver' ? 'Every lesson done' : 'Halfway through';
    shelves
      .find((s) => s.id === unit.id)!
      .trophies.push({ kind: 'cup', medal, unitId: unit.id, title: `${MEDAL_WORD[medal]} ${unit.title} cup`, how });
  }

  const medalRank: Record<Medal, number> = { gold: 0, silver: 1, bronze: 2 };
  const onTheirWay: ToyTrophy[] = [];
  for (const hero of heroes) {
    const medal = songMedal(hero);
    if (!medal) {
      // not a statue yet: the character waits in the workshop, as far as it has got
      const parts = partsFor(hero.done, hero.total);
      if (parts > 0) onTheirWay.push({ kind: 'toy', build: hero.character, parts, finished: false, song: hero.title });
      continue;
    }
    const statue: StatueTrophy = {
      kind: 'statue',
      medal,
      songId: hero.songId,
      character: hero.character,
      title: hero.title,
      how: hero.mastered ? 'Song mastered' : `${hero.done} of ${hero.total} challenges`
    };
    const home = shelfOfSong(hero.songId);
    (shelves.find((s) => s.id === home) ?? free).trophies.push(statue);
  }
  for (const shelf of [...shelves, free])
    shelf.trophies.sort(
      (a, b) =>
        Number(b.kind === 'cup') - Number(a.kind === 'cup') ||
        ('medal' in a && 'medal' in b ? medalRank[a.medal] - medalRank[b.medal] : 0)
    );

  const workshop: Shelf = {
    id: 'workshop',
    title: 'Workshop',
    emoji: '🔧',
    trophies: [
      ...(progress.gallery ?? []).map((build): ToyTrophy => ({ kind: 'toy', build, parts: 12, finished: true })),
      ...(progress.build?.parts
        ? [{ kind: 'toy', build: progress.build.kind, parts: progress.build.parts, finished: false } as ToyTrophy]
        : []),
      ...onTheirWay
    ]
  };
  return [...shelves, ...(free.trophies.length ? [free] : []), ...(workshop.trophies.length ? [workshop] : [])];
}

/** How many trophies of each medal the player has (for the hall's sign). */
export function medalCount(shelves: Shelf[]): Record<Medal, number> {
  const count: Record<Medal, number> = { gold: 0, silver: 0, bronze: 0 };
  for (const shelf of shelves) for (const t of shelf.trophies) if (t.kind !== 'toy') count[t.medal]++;
  return count;
}
