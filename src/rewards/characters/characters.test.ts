// Unit tests for the song characters: every companion belongs to a real song and no song has two, every
// world drawn so far gives each of its songs a companion of its own, and a song's own companion takes
// over from whatever the player picked before (keeping the parts built), while other songs keep the pick.
import { describe, expect, it } from 'vitest';
import { CHARACTERS, CHARACTER_PARTS, SONG_COMPANIONS, SPARE_CHARACTERS, songCharacter } from '.';
import { infoFor } from '../../content/skillMap';
import { library } from '../../content/songs';
import { characterOf, defaultCharacter, masteryOf } from '../../learning/mastery';
import type { Song } from '../../music/types';
import { emptyProgress } from '../../storage/saveData';

const byTitle = (title: string) => library.find((s) => s.title === title)!;
const MARY = byTitle('Mary Had a Little Lamb');
const TWINKLE = byTitle('Twinkle, Twinkle, Little Star');
const JINGLE = byTitle('Jingle Bells');
// Built-in songs whose companion isn't drawn (as every song was before its world was): stand-ins, so the
// tests hold as more worlds are drawn.
const PLAIN: Song = { ...TWINKLE, id: 'a-song-with-no-companion-yet' };
const CAROL: Song = { ...JINGLE, id: 'a-carol-with-no-companion-yet' };

describe('song characters', () => {
  it.each(Object.entries(CHARACTERS))('%s has 12 differently named parts', (_, figure) => {
    expect(figure.parts).toHaveLength(CHARACTER_PARTS);
    expect(new Set(figure.parts.map(([name]) => name)).size).toBe(CHARACTER_PARTS);
  });

  it('every companion belongs to a built-in song, and no song has two', () => {
    const songs = Object.values(CHARACTERS).flatMap((f) => (f.song ? [f.song] : []));
    expect(new Set(songs).size).toBe(songs.length);
    for (const id of songs) expect(library.some((s) => s.id === id)).toBe(true);
  });

  it.each([
    ['Meadowvale', 0, 7],
    ['the Whispering Woods', 1, 8],
    ['the Echo Caverns', 2, 4],
    ['the Moonlit Marsh', 3, 8],
    ['the Ember Peaks', 4, 5],
    ['the Cloud Citadel', 5, 6],
    ['Frostfjord', 6, 6]
  ])('every song %s plays first has a companion of its own', (_, world, atLeast) => {
    const songs = library.filter((s) => infoFor(s).world === world);
    expect(songs.length).toBeGreaterThanOrEqual(atLeast);
    for (const song of songs) expect(SONG_COMPANIONS[song.id], song.title).toBeDefined();
  });

  it('companions come from their songs: the lamb is Mary’s, the feather in his cap Yankee Doodle’s', () => {
    expect(SONG_COMPANIONS[MARY.id]).toBe('lamb');
    expect(SONG_COMPANIONS[byTitle('Yankee Doodle').id]).toBe('yankeeDoodle');
    expect(SONG_COMPANIONS[byTitle('Auld Lang Syne').id]).toBe('bagpiper');
    expect(SONG_COMPANIONS[TWINKLE.id]).toBe('littleStar');
  });

  it('the Herald and the Angel keep their carols; the spare characters are real', () => {
    expect(SONG_COMPANIONS[byTitle('Hark! The Herald Angels Sing').id]).toBe('herald');
    expect(SONG_COMPANIONS[byTitle('Angels We Have Heard on High').id]).toBe('angel');
    for (const k of SPARE_CHARACTERS) expect(CHARACTERS[k]).toBeDefined();
  });
});

describe('which character a song builds', () => {
  it('its own companion, even over an earlier pick', () => {
    expect(songCharacter(MARY.id, 'herald')).toBe('lamb');
    const p = emptyProgress();
    p.mastery = { [MARY.id]: { title: MARY.title, character: 'herald', done: {} } };
    expect(characterOf(p, MARY)).toBe('lamb');
  });

  it('without one: the pick, else the Minstrel, or the Snowman for a carol', () => {
    const p = emptyProgress();
    expect(characterOf(p, PLAIN)).toBe('minstrel');
    expect(defaultCharacter(CAROL)).toBe('snowman');
    p.mastery = { [PLAIN.id]: { title: PLAIN.title, character: 'angel', done: {} } };
    expect(characterOf(p, PLAIN)).toBe('angel');
    // a pick that is no character at all falls back
    expect(songCharacter(PLAIN.id, 'dragon')).toBe('minstrel');
  });

  it("a player's own song builds the Minstrel, even a carol", () => {
    const mine: Song = { ...JINGLE, id: 'mine-1', mine: true };
    expect(defaultCharacter(mine)).toBe('minstrel');
  });

  it("the practice room rewrites an earlier pick to the song's own companion, keeping the parts built", () => {
    const p = emptyProgress();
    p.mastery = { [MARY.id]: { title: MARY.title, character: 'snowman', done: { chords0: 1, quiz: 2 } } };
    const m = masteryOf(p, MARY);
    expect(m.character).toBe('lamb');
    expect(m.done).toEqual({ chords0: 1, quiz: 2 });
    // other songs keep the pick
    p.mastery[PLAIN.id] = { title: PLAIN.title, character: 'herald', done: {} };
    expect(masteryOf(p, PLAIN).character).toBe('herald');
  });
});
