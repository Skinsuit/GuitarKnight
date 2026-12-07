// Unit tests for the five heroes: their gear and ranks follow the knight's lessons and worlds, each
// hero keeps his own quest when the player switches, dressing up never loses gear, and old saves
// become a knight.
import { describe, expect, it } from 'vitest';
import { UNITS } from '../content/curriculum';
import { emptyProgress, loadProfiles, migrate, type Profile } from '../storage/saveData';
import { CALL_SIGN_RANK, HERO_KINDS, PROFESSIONS, cleanCallSign, heroTitle } from './heroes';
import {
  KNIGHT_GEAR,
  SLOTS,
  dressedDown,
  earnGear,
  gains,
  gearOf,
  heroKindOf,
  heroProgress,
  lessonsDoneByAnyHero,
  lookOf,
  rankIndex,
  ranksOf,
  switchHero,
  wearBest,
  wearItem,
  wornLook
} from './knight';

const player = (): Profile => ({
  id: 1,
  name: 'Leo',
  color: '#e4572e',
  minutes: 0,
  hero: { name: 'Leo', livery: '#1f5fa8', cape: '#8e1b1b', hair: '#a0642d', skin: '#e8b48f' },
  progress: emptyProgress()
});

describe('the five heroes', () => {
  it('each name six things in every slot and nine ranks', () => {
    for (const kind of PROFESSIONS) {
      const H = HERO_KINDS[kind];
      for (const s of SLOTS) {
        expect(H.gear[s.id], `${kind} ${s.id}`).toHaveLength(6);
        expect(new Set(H.gear[s.id]).size, `${kind} ${s.id}`).toBe(6);
      }
      expect(H.ranks, kind).toHaveLength(9);
    }
  });

  it("earn their gear from the knight's lessons, in the same slots and order", () => {
    for (const kind of PROFESSIONS) {
      const gear = gearOf(kind);
      expect(gear.map((i) => [i.slot, i.level, i.lesson])).toEqual(KNIGHT_GEAR.map((i) => [i.slot, i.level, i.lesson]));
    }
    expect(gearOf('knight').map((i) => i.name)).toEqual(KNIGHT_GEAR.map((i) => i.name));
    expect(gearOf('rock').find((i) => i.lesson === 'kc9')!.name).toBe('Private jet');
    expect(gearOf('naval').find((i) => i.slot === 'hands' && i.level === 5)!.name).toBe('Pickle switch');
    expect(gearOf('civil').find((i) => i.slot === 'hands' && i.level === 3)!.name).toBe('Night-flying flashlight');
  });

  it('are promoted by the same worlds, under their own titles', () => {
    expect(ranksOf('roman').map((r) => r.unit)).toEqual(ranksOf('knight').map((r) => r.unit));
    const p = emptyProgress();
    const before = { items: [], rank: 0 };
    expect(gains(before, { items: [], rank: 8 }, 'rock').rank!.title).toBe('Rock Legend');
    expect(gains(before, { items: [], rank: 3 }, 'naval').rank!.note).toMatch(/wings/);
    expect(gains(before, { items: [], rank: 6 }).rank!.note).toBe('dubbed by the Herald');
    expect(rankIndex(UNITS, p)).toBe(0);
  });

  it('are called by their names, ranks and call signs', () => {
    expect(heroTitle('knight', 'Leo', 0)).toBe('Sir Leo');
    expect(heroTitle('knight', ' ', 0)).toBe('Sir Knight');
    expect(heroTitle('rock', 'Leo', 8)).toBe('Leo');
    expect(heroTitle('civil', 'Leo', 7)).toBe('Leo');
    expect(heroTitle('civil', 'Leo', 8)).toBe('Captain Leo');
    expect(heroTitle('naval', 'Leo', CALL_SIGN_RANK - 1, 'STRUM')).toBe('Leo');
    expect(heroTitle('naval', 'Leo', CALL_SIGN_RANK, 'STRUM')).toBe('Leo “Strum”');
    expect(heroTitle('naval', 'Leo', 8)).toBe('Leo');
  });

  it('take call signs of letters only', () => {
    expect(cleanCallSign('ma<v>er1ck!')).toBe('MAVERCK');
    expect(cleanCallSign('thunderbolt')).toBe('THUNDERB');
  });
});

describe('dressing up', () => {
  it('wears his best, or any item he has earned, and never one he has not', () => {
    const p = emptyProgress();
    p.gear = { mv2: 1, ww3: 1, mm3: 1 }; // body items 1–3
    expect(wornLook(p).body).toBe(3);
    wearItem(p, 'body', 1);
    expect(wornLook(p).body).toBe(1);
    expect(lookOf(p).body).toBe(3); // still his
    expect(dressedDown(p)).toBe(true);
    wearItem(p, 'body', 4); // not earned
    expect(wornLook(p).body).toBe(1);
    wearItem(p, 'body', 0); // the starting gear is always his
    expect(wornLook(p).body).toBe(0);
    wearItem(p, 'body', 3); // his best clears the choice
    expect(p.wear).toEqual({});
    expect(dressedDown(p)).toBe(false);
  });

  it('puts new gear on as soon as it is earned, and "Wear my best" puts everything back', () => {
    const p = emptyProgress();
    p.gear = { mv2: 1, ec1: 1, ec7: 1 };
    wearItem(p, 'body', 0);
    wearItem(p, 'head', 1);
    earnGear(p, 'ww3'); // a new body item
    expect(wornLook(p)).toMatchObject({ body: 2, head: 1 });
    wearBest(p);
    expect(wornLook(p)).toEqual(lookOf(p));
  });
});

describe('switching heroes', () => {
  it('parks the hero on the quest and starts the new one from the beginning', () => {
    const profile = player();
    const p = profile.progress!;
    p.lessons = { mv1: 'done', mv2: 'done' };
    p.tests = { meadowvale: true };
    p.gear = { mv2: 5 };
    p.wear = { body: 0 };
    p.skills = { 'chord:C': { runs: [], metOn: [], streak: 0, interval: 3, due: 9 } };
    expect(heroKindOf(profile)).toBe('knight');

    switchHero(profile, 'rock');
    expect(heroKindOf(profile)).toBe('rock');
    expect(p.lessons).toEqual({});
    expect(p.tests).toEqual({});
    expect(p.gear).toEqual({});
    expect(p.wear).toBeUndefined();
    expect(p.skills!['chord:C']).toBeDefined(); // skills belong to the player
    expect(p.heroes!.knight).toEqual({
      lessons: { mv1: 'done', mv2: 'done' },
      tests: { meadowvale: true },
      gear: { mv2: 5 },
      wear: { body: 0 }
    });
    expect(rankIndex(UNITS, heroProgress(profile, 'knight'))).toBe(rankIndex(UNITS, { ...p, ...p.heroes!.knight }));
    expect(heroProgress(profile, 'knight').lessons).toEqual({ mv1: 'done', mv2: 'done' });
    expect(heroProgress(profile, 'naval').lessons).toEqual({});

    p.lessons.mv3 = 'done';
    expect([...lessonsDoneByAnyHero(p)].sort()).toEqual(['mv1', 'mv2', 'mv3']);

    switchHero(profile, 'knight');
    expect(p.lessons).toEqual({ mv1: 'done', mv2: 'done' });
    expect(p.wear).toEqual({ body: 0 });
    expect(p.heroes!.knight).toBeUndefined();
    expect(p.heroes!.rock!.lessons).toEqual({ mv3: 'done' });
  });

  it('does nothing when the hero is already on the quest', () => {
    const profile = player();
    profile.progress!.lessons = { mv1: 'done' };
    switchHero(profile, 'knight');
    expect(profile.progress!.lessons).toEqual({ mv1: 'done' });
    expect(profile.progress!.heroes).toBeUndefined();
  });
});

describe('the Lance I save', () => {
  it('turns the hero a player already has into a knight, and leaves players without one alone', () => {
    const v2 = {
      version: 2,
      profiles: [
        { ...player(), hero: { name: 'Leo', livery: '#1', cape: '#2', hair: '#3', skin: '#4' } },
        { id: 2, name: 'Mia', color: '#2e86ab', minutes: 0 }
      ]
    };
    const up = migrate(v2);
    expect(up.version).toBe(4); // on through the companions upgrade
    expect(up.profiles[0].hero!.kind).toBe('knight');
    expect(up.profiles[0].hero!.name).toBe('Leo');
    expect(up.profiles[1].hero).toBeUndefined();
    const loaded = loadProfiles({ getItem: () => JSON.stringify(v2) });
    expect(heroKindOf(loaded[0])).toBe('knight');
  });
});
