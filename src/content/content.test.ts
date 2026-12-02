// Checks all built-in content: every song file parses and survives a round trip through the text
// format, and every lesson, test and practice-room challenge points at real songs, sections and chords.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseMelody } from '../music/melody';
import { arrangement, levelCount, songToText, textToSong } from '../music/songFormat';
import { ALL_LESSONS, UNITS } from './curriculum';
import { library } from './songs';
import { validateCourse } from './validate';
import { SKILL_MAP } from './skillMap';
import { isTechnique } from '../learning/skills';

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

  it('lesson ids are unique', () => {
    const ids = ALL_LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  const worldLessons = UNITS.filter((u) => u.world !== 'bonus').flatMap((u) => u.lessons);

  it.each(worldLessons.map((l) => [l.id, l] as const))(
    '%s follows the pattern: watch, then on your own, after any help',
    (_id, lesson) => {
      const parts = lesson.steps.map((s) => s.part).filter(Boolean);
      expect(parts[0]).toBe('watch');
      expect(parts).toContain('alone');
      const order = ['watch', 'help', 'alone', 'song', 'mix', 'ear'];
      const seen = parts.map((p) => order.indexOf(p!));
      expect(seen).toEqual([...seen].sort((a, b) => a - b));
    }
  );

  it('every chord-change and strum lesson uses its new skill in a real song straight away', () => {
    for (const lesson of worldLessons) {
      const watch = lesson.steps.find((s) => s.part === 'watch');
      if (watch?.type === 'change' || watch?.type === 'rhythm')
        expect(
          lesson.steps.some((s) => s.part === 'song' && s.type === 'song'),
          lesson.id
        ).toBe(true);
    }
  });

  it('on-your-own steps switch the help off; checkpoints are played on your own', () => {
    for (const lesson of worldLessons)
      for (const step of lesson.steps.filter((s) => s.part === 'alone')) {
        if (step.type === 'change' || step.type === 'rhythm') expect(step.hear, lesson.id).toBe(false);
        if (step.type === 'song') expect(step.help, lesson.id).toBe(false);
      }
    for (const unit of UNITS.filter((u) => u.world !== 'bonus'))
      for (const step of unit.test) {
        if (step.type === 'change' || step.type === 'rhythm') expect(step.hear, unit.id).toBe(false);
        if (step.type === 'song') expect(step.help, unit.id).toBe(false);
      }
  });

  it('each lesson brings at most two new techniques (one new thing at a time)', () => {
    for (const lesson of worldLessons) {
      const techniques = SKILL_MAP.lessons.get(lesson.id)!.teaches.filter(isTechnique);
      // a reading lesson counts its new strings and echo level as one thing; song lessons may hold a change or two
      const counted = techniques.filter((id) => !id.startsWith('notes:') && !id.startsWith('ear:'));
      expect(counted.length, `${lesson.id}: ${counted.join(', ')}`).toBeLessThanOrEqual(2);
    }
  });
});
