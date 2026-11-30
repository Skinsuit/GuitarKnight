// Checks all built-in content: every song file parses and survives a round trip through the text
// format, and every lesson, test and practice-room challenge points at real songs, sections and chords.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseMelody } from '../music/melody';
import { arrangement, levelCount, songToText, textToSong } from '../music/songFormat';
import { ALL_LESSONS, UNITS } from './curriculum';
import { library } from './songs';
import { validateCourse } from './validate';

const songDir = new URL('./songs/', import.meta.url);
const songFiles = readdirSync(songDir).filter((f) => f.endsWith('.txt'));

describe('song files', () => {
  it('every file loads into the library', () => {
    expect(library.length).toBe(songFiles.length);
  });

  it.each(songFiles)('%s parses without problems', (file) => {
    expect(() => textToSong(readFileSync(new URL(file, songDir), 'utf8'))).not.toThrow();
  });

  it('song titles and ids are unique', () => {
    expect(new Set(library.map((s) => s.title)).size).toBe(library.length);
    expect(new Set(library.map((s) => s.id)).size).toBe(library.length);
  });

  it.each(library.map((s) => [s.title, s] as const))('%s survives text → song → text', (_title, song) => {
    const { builtIn: _a, ...original } = song;
    expect(textToSong(songToText(song))).toEqual(original);
  });

  it.each(library.map((s) => [s.title, s] as const))(
    '%s: every level keeps melodies that match its bars',
    (_title, song) => {
      for (let level = 0; level < levelCount(song); level++) {
        for (const section of arrangement(song, level).sections) {
          if (section.melody)
            expect(parseMelody(section.melody, song.timeSig, section.name, section.bars.length).errors).toEqual([]);
        }
      }
    }
  );
});

describe('course', () => {
  it('has no broken lessons, tests or practice-room challenges', () => {
    expect(validateCourse()).toEqual([]);
  });

  it('every unit has lessons and a test', () => {
    for (const unit of UNITS) {
      expect(unit.lessons.length, unit.id).toBeGreaterThan(0);
      expect(unit.test.length, unit.id).toBeGreaterThan(0);
    }
    expect(ALL_LESSONS.length).toBeGreaterThan(50);
  });
});
