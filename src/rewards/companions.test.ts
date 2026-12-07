// Unit tests for song companions: mastering a song sends its character into the hero's party (or to his
// home when the party is full), the party is swapped at home, each hero keeps his own companions, a
// companion asks to play when its song is due, and songs mastered before Lance II join every hero.
import { describe, expect, it } from 'vitest';
import { emptyProgress, migrate, type Profile, type SkillRecord } from '../storage/saveData';
import {
  PARTY_SIZE,
  addToParty,
  atHome,
  companionState,
  companionsOf,
  dueSongSkills,
  joinHero,
  partyOf,
  sendHome,
  wantsToPlay
} from './companions';
import { switchHero } from './knight';
import { buildSkillMap } from '../learning/skills';
import { songReview } from '../learning/review';
import { UNITS } from '../content/curriculum';
import { library } from '../content/songs';

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 7, 12);

const mastered = (when: number) => ({ title: 'x', character: 'minstrel', done: {}, mastered: when });
const record = (due: number, runs = 1): SkillRecord => ({
  runs: Array.from({ length: runs }, (_, k) => ({ t: due - DAY + k, r: 3 })),
  metOn: [],
  streak: 0,
  interval: 1,
  due
});

describe('companions joining the hero', () => {
  it('fills the party first, then waits at home', () => {
    const p = emptyProgress();
    expect(companionState(p, 'a')).toBe('waiting');
    p.mastery = { a: mastered(1) };
    expect(companionState(p, 'a')).toBe('ready');
    expect(joinHero(p, 'a', 1)).toBe('party');
    expect(joinHero(p, 'a', 2)).toBeNull(); // already with him
    expect(joinHero(p, 'b', 2)).toBe('party');
    expect(joinHero(p, 'c', 3)).toBe('party');
    expect(joinHero(p, 'd', 4)).toBe('home');
    expect(partyOf(p)).toEqual(['a', 'b', 'c']);
    expect(partyOf(p)).toHaveLength(PARTY_SIZE);
    expect(companionState(p, 'a')).toBe('party');
    expect(companionState(p, 'd')).toBe('home');
    expect(companionsOf(p)).toEqual(['d', 'c', 'b', 'a']);
    expect(atHome(p)).toEqual(['d']);
  });

  it('swaps companions at home, never more than three, never one who has not joined', () => {
    const p = emptyProgress();
    ['a', 'b', 'c', 'd'].forEach((id, k) => joinHero(p, id, k));
    expect(addToParty(p, 'd')).toBe(false); // full
    sendHome(p, 'b');
    expect(partyOf(p)).toEqual(['a', 'c']);
    expect(addToParty(p, 'd')).toBe(true);
    expect(partyOf(p)).toEqual(['a', 'c', 'd']);
    expect(atHome(p)).toEqual(['b']);
    sendHome(p, 'a');
    expect(addToParty(p, 'zzz')).toBe(false);
    expect(partyOf(p)).toEqual(['c', 'd']);
  });

  it('ignores a party list that names companions twice or ones who left the save', () => {
    const p = emptyProgress();
    p.companions = { a: 1, b: 2 };
    p.party = ['a', 'a', 'ghost', 'b'];
    expect(partyOf(p)).toEqual(['a', 'b']);
  });
});

describe('companions and heroes', () => {
  it('each hero keeps his own: the next one recruits a mastered song himself', () => {
    const profile: Profile = {
      id: 1,
      name: 'Leo',
      color: '#e4572e',
      minutes: 0,
      hero: { name: 'Leo', livery: '#1', cape: '#2', hair: '#3', skin: '#4', kind: 'knight' },
      progress: emptyProgress()
    };
    const p = profile.progress!;
    p.mastery = { a: mastered(1) };
    joinHero(p, 'a', 1);
    switchHero(profile, 'rock');
    expect(p.companions).toBeUndefined();
    expect(companionState(p, 'a')).toBe('ready'); // mastery is the player's
    expect(p.heroes!.knight).toMatchObject({ companions: { a: 1 }, party: ['a'] });
    joinHero(p, 'a', 5);
    switchHero(profile, 'knight');
    expect(partyOf(p)).toEqual(['a']);
    expect(p.heroes!.rock).toMatchObject({ companions: { a: 5 }, party: ['a'] });
  });
});

describe('asking to play', () => {
  it('sits down when one of its song skills is due, and stands up once it is played', () => {
    const p = emptyProgress();
    p.skills = {
      'song:a@0': record(NOW + DAY),
      'tune:a': record(NOW - DAY),
      'song:ab@0': record(NOW - 2 * DAY), // another song
      'change:C|G': record(NOW - 3 * DAY)
    };
    expect(dueSongSkills(p, 'a', NOW)).toEqual(['tune:a']);
    expect(wantsToPlay(p, 'a', NOW)).toBe(true);
    p.skills['tune:a'].due = NOW + DAY;
    expect(wantsToPlay(p, 'a', NOW)).toBe(false);
    p.skills['song:a@0'] = { ...record(NOW - DAY), placed: true }; // placed, never played: not asked for
    expect(wantsToPlay(p, 'a', NOW)).toBe(false);
  });

  it('plays the due parts of the song, or its chords when nothing is due', () => {
    const map = buildSkillMap(UNITS, library);
    const song = library[0];
    const p = emptyProgress();
    p.skills = { [`tune:${song.id}`]: record(NOW - DAY), [`song:${song.id}@1`]: record(NOW - 2 * DAY) };
    const steps = songReview(p, map, song, 'Minstrel', NOW);
    expect(steps).toHaveLength(2);
    expect(steps.map((s) => s.type === 'song' && s.mode)).toEqual(['chords', 'melody']);
    expect(steps[0].title).toContain('★★');
    steps.forEach((s) => expect(s.goal).toContain('Minstrel'));
    const fresh = songReview(emptyProgress(), map, song, 'Minstrel', NOW);
    expect(fresh).toHaveLength(1);
    expect(fresh[0]).toMatchObject({ type: 'song', mode: 'chords' });
  });
});

describe('the Lance II save', () => {
  it('sends the songs already mastered to every hero the player has, the latest three in the party', () => {
    const progress = {
      ...emptyProgress(),
      mastery: {
        a: mastered(1),
        b: mastered(4),
        c: mastered(2),
        d: mastered(3),
        e: { ...mastered(0), mastered: undefined }
      },
      heroes: { rock: { lessons: {}, tests: {} } }
    };
    const out = migrate({ version: 3, profiles: [{ id: 1, name: 'Leo', color: '#1', minutes: 0, progress }] });
    const p = out.profiles[0].progress!;
    expect(out.version).toBe(4);
    expect(p.companions).toEqual({ a: 1, b: 4, c: 2, d: 3 });
    expect(p.party).toEqual(['b', 'd', 'c']);
    expect(p.heroes!.rock).toMatchObject({ companions: { a: 1, b: 4, c: 2, d: 3 }, party: ['b', 'd', 'c'] });
    const none = migrate({
      version: 3,
      profiles: [{ id: 2, name: 'Mia', color: '#2', minutes: 0, progress: emptyProgress() }]
    });
    expect(none.profiles[0].progress!.companions).toBeUndefined();
  });
});
