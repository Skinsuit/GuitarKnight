// Unit tests for the song list's knowledge: each song's skills, stars, world and themes, whether a
// player is ready for it, and sorting.
import { describe, expect, it } from 'vitest';
import { infoFor, SKILL_MAP, worldAt } from '../content/skillMap';
import { library } from '../content/songs';
import { textToSong } from '../music/songFormat';
import { emptyProgress } from '../storage/saveData';
import { recordRun, markPlaced } from './skillState';
import { learningNow, readiness, sortSongs, THEMES } from './songLibrary';

const T0 = new Date(2026, 11, 1, 9).getTime();
const song = (title: string) => library.find((s) => s.title === title)!;

describe('song info', () => {
  it('lists the changes and strum a song needs', () => {
    const mary = infoFor(song('Mary Had a Little Lamb'));
    expect(mary.skills).toEqual(['change:C|G', 'strum:4/All downs']);
  });

  it('rates easy songs low and barre songs high', () => {
    expect(infoFor(song('Mary Had a Little Lamb')).stars).toBe(1);
    expect(infoFor(song('Canon in D')).stars).toBeGreaterThanOrEqual(4);
    for (const s of library) {
      const { stars } = infoFor(s);
      expect(stars).toBeGreaterThanOrEqual(1);
      expect(stars).toBeLessThanOrEqual(5);
    }
  });

  it('knows the world where the quest first plays a song, or none for free play', () => {
    expect(worldAt(infoFor(song('Mary Had a Little Lamb')).world!)).toBe('meadowvale');
    expect(worldAt(infoFor(song('Jingle Bells')).world!)).toBe('frostfjord');
    const free = library.filter((s) => infoFor(s).world === null).map((s) => s.title);
    expect(free).toContain('Wabash Cannonball');
    expect(free.length).toBeGreaterThan(0);
  });

  it('gathers tags into themes', () => {
    expect(infoFor(song('Jingle Bells')).themes).toContain('christmas');
    expect(infoFor(song('Knight Riff')).themes).toEqual(expect.arrayContaining(['rock', 'originals']));
    expect(THEMES.every((t) => library.some((s) => infoFor(s).themes.includes(t.id)))).toBe(true);
  });

  it("works for a player's own song", () => {
    const mine = { ...textToSong('title: Mine\nstrum: Folk\nVerse: G C G D'), mine: true };
    expect(infoFor(mine)).toMatchObject({ world: null, stars: expect.any(Number) });
    expect(infoFor(mine).skills).toContain('strum:4/Folk');
  });
});

describe('ready for you', () => {
  const mary = infoFor(song('Mary Had a Little Lamb'));

  it('ready once every skill is played cleanly or placed; almost with one missing', () => {
    const p = emptyProgress();
    expect(readiness(mary, p)).toEqual({ level: 'later', missing: mary.skills });
    recordRun(p, SKILL_MAP.skills.get('change:C|G')!, 3, 15, T0);
    expect(readiness(mary, p)).toEqual({ level: 'almost', missing: ['strum:4/All downs'] });
    markPlaced(p, 'strum:4/All downs', T0);
    expect(readiness(mary, p).level).toBe('ready');
  });

  it('a run that had to stop does not count as having the skill', () => {
    const p = emptyProgress();
    recordRun(p, SKILL_MAP.skills.get('change:C|G')!, 1, 15, T0);
    expect(readiness(mary, p).missing).toContain('change:C|G');
  });

  it('lists the techniques being learned right now, newest first', () => {
    const p = emptyProgress();
    recordRun(p, SKILL_MAP.skills.get('change:C|G')!, 3, 15, T0);
    recordRun(p, SKILL_MAP.skills.get('strum:4/Folk')!, 2, 70, T0 + 1000);
    recordRun(p, SKILL_MAP.skills.get('change:D|G')!, 3, 15, T0 - 30 * 86_400_000); // a month ago
    expect(learningNow(p, T0 + 2000)).toEqual(['strum:4/Folk', 'change:C|G']);
  });
});

describe('sorting', () => {
  const songs = ['Ode to Joy', 'Canon in D', 'Mary Had a Little Lamb', 'Jingle Bells'].map(song);
  const titles = (list: typeof songs) => list.map((s) => s.title);

  it('A to Z, by world, by stars, and recently played first', () => {
    expect(titles(sortSongs(songs, 'az', infoFor))).toEqual([
      'Canon in D',
      'Jingle Bells',
      'Mary Had a Little Lamb',
      'Ode to Joy'
    ]);
    expect(titles(sortSongs(songs, 'world', infoFor)).at(-1)).toBe('Canon in D'); // the castle comes last
    expect(titles(sortSongs(songs, 'stars', infoFor))[0]).toBe('Mary Had a Little Lamb');
    const played = { [song('Jingle Bells').id]: T0, [song('Ode to Joy').id]: T0 + 1 };
    expect(titles(sortSongs(songs, 'recent', infoFor, played)).slice(0, 2)).toEqual(['Ode to Joy', 'Jingle Bells']);
  });
});
