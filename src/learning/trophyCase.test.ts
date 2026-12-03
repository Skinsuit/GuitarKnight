// Unit tests for the trophy case: medals for worlds and songs, which shelf each trophy goes on, and
// the workshop of builds.
import { describe, expect, it } from 'vitest';
import { UNITS } from '../content/curriculum';
import { emptyProgress } from '../storage/saveData';
import { medalCount, songMedal, trophyShelves, worldMedal, type Hero } from './trophyCase';

const meadowvale = UNITS[0];
const hero = (done: number, total = 12, mastered = false): Hero => ({
  songId: 'mary',
  title: 'Mary Had a Little Lamb',
  character: 'herald',
  done,
  total,
  mastered
});

describe('medals', () => {
  it('a world: gold for the checkpoint, silver for every lesson, bronze at half', () => {
    const p = emptyProgress();
    expect(worldMedal(meadowvale, p)).toBeNull();
    meadowvale.lessons.slice(0, 4).forEach((l) => (p.lessons[l.id] = 'done'));
    expect(worldMedal(meadowvale, p)).toBe('bronze');
    meadowvale.lessons.forEach((l) => (p.lessons[l.id] = 'placed'));
    expect(worldMedal(meadowvale, p)).toBe('silver');
    p.tests[meadowvale.id] = true;
    expect(worldMedal(meadowvale, p)).toBe('gold');
  });

  it('a song: gold when mastered, silver at two thirds, bronze at a third', () => {
    expect(songMedal(hero(3))).toBeNull();
    expect(songMedal(hero(4))).toBe('bronze');
    expect(songMedal(hero(8))).toBe('silver');
    expect(songMedal(hero(12, 12, true))).toBe('gold');
  });
});

describe('shelves', () => {
  it('every world gets a shelf, with its cup and its songs’ statues; other songs go to free play', () => {
    const p = emptyProgress();
    p.tests.meadowvale = true;
    const heroes = [hero(12, 12, true), { ...hero(5), songId: 'mine', title: 'My song' }];
    const shelves = trophyShelves(UNITS, p, heroes, (id) => (id === 'mary' ? 'meadowvale' : null));
    expect(shelves.slice(0, UNITS.length).map((s) => s.id)).toEqual(UNITS.map((u) => u.id));
    const home = shelves[0];
    expect(home.trophies.map((t) => t.kind)).toEqual(['cup', 'statue']);
    expect(home.trophies[0]).toMatchObject({ medal: 'gold', title: 'Gold Meadowvale cup' });
    expect(shelves.find((s) => s.id === 'free')!.trophies).toEqual([
      expect.objectContaining({ kind: 'statue', medal: 'bronze', title: 'My song' })
    ]);
    expect(medalCount(shelves)).toEqual({ gold: 2, silver: 0, bronze: 1 });
  });

  it('the workshop holds finished builds and the one being built', () => {
    const p = emptyProgress();
    p.gallery = ['robot', 'rocket'];
    p.build = { kind: 'airplane', parts: 5 };
    const workshop = trophyShelves(UNITS, p, [], () => null).at(-1)!;
    expect(workshop.id).toBe('workshop');
    expect(workshop.trophies).toEqual([
      { kind: 'toy', build: 'robot', parts: 12, finished: true },
      { kind: 'toy', build: 'rocket', parts: 12, finished: true },
      { kind: 'toy', build: 'airplane', parts: 5, finished: false }
    ]);
  });

  it('a song character still short of a statue waits in the workshop, as far as it has got', () => {
    const shelves = trophyShelves(UNITS, emptyProgress(), [hero(2, 13)], () => 'meadowvale');
    expect(shelves[0].trophies).toEqual([]);
    expect(shelves.at(-1)!.trophies).toEqual([
      { kind: 'toy', build: 'herald', parts: 2, finished: false, song: 'Mary Had a Little Lamb' }
    ]);
    // once it earns bronze it moves to its world's shelf as a statue
    const later = trophyShelves(UNITS, emptyProgress(), [hero(5, 13)], () => 'meadowvale');
    expect(later[0].trophies).toEqual([expect.objectContaining({ kind: 'statue', medal: 'bronze' })]);
    expect(later.some((s) => s.id === 'workshop')).toBe(false);
  });

  it('a new player has empty world shelves and no extra shelves', () => {
    const shelves = trophyShelves(UNITS, emptyProgress(), [], () => null);
    expect(shelves).toHaveLength(UNITS.length);
    expect(shelves.every((s) => s.trophies.length === 0)).toBe(true);
  });
});
