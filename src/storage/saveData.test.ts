// Unit tests for the save file: old saves upgrade without losing progress.
import { describe, expect, it } from 'vitest';
import { loadProfiles, migrate, saveProfiles, SAVE_KEY, SAVE_VERSION } from './saveData';

/** A stand-in for localStorage. */
function fakeStorage(entries: Record<string, string> = {}) {
  const data = { ...entries };
  return { data, getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => void (data[k] = v) };
}

describe('save file', () => {
  it('starts with two players when nothing is saved', () => {
    expect(loadProfiles(fakeStorage()).map((p) => p.name)).toEqual(['Player 1', 'Player 2']);
  });

  it('upgrades a version-1 save (a bare list) and keeps all progress', () => {
    const v1 = [
      {
        id: 1,
        name: 'Ada',
        color: '#e4572e',
        minutes: 3,
        progress: {
          lessons: { u1l1: 'done' },
          tests: {},
          build: { kind: 'robot', parts: 8 },
          bank: 0,
          gallery: ['rocket'],
          mastery: { x: { title: 'X', character: 'angel', done: { quiz: 1 } } }
        }
      }
    ];
    const profiles = loadProfiles(fakeStorage({ 'strumlab.profiles': JSON.stringify(v1) }));
    expect(profiles[0]).toMatchObject({ name: 'Ada', minutes: 3 });
    expect(profiles[0].progress).toMatchObject({
      lessons: { u1l1: 'done' },
      build: { kind: 'robot', parts: 8 },
      gallery: ['rocket']
    });
    expect(profiles[0].progress!.mastery!.x.done.quiz).toBe(1);
  });

  it('fills in missing progress fields from very old saves', () => {
    const out = migrate({
      version: 1,
      profiles: [{ id: 1, name: 'A', color: '#fff', minutes: 0, progress: { lessons: {} } as never }]
    });
    expect(out.version).toBe(SAVE_VERSION);
    expect(out.profiles[0].progress).toMatchObject({ tests: {}, bank: 0, gallery: [], build: null });
  });

  it('writes the current version and reads it back', () => {
    const storage = fakeStorage();
    saveProfiles([{ id: 7, name: 'Bo', color: '#000', minutes: 1 }], storage);
    expect(JSON.parse(storage.data[SAVE_KEY]).version).toBe(SAVE_VERSION);
    expect(loadProfiles(storage)[0].name).toBe('Bo');
  });

  it('does not crash on a corrupted save', () => {
    expect(loadProfiles(fakeStorage({ [SAVE_KEY]: '{not json' }))).toHaveLength(2);
  });
});
