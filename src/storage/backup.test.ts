// Unit tests for backup files: a backup reads back exactly what was saved, an older backup is upgraded
// like an old save, files that aren't backups (or come from a newer app) are refused with a message a
// grown-up can act on, and restoring replaces the save and songs while keeping the old copy.
import { describe, expect, it } from 'vitest';
import {
  BEFORE_RESTORE_KEY,
  backupAge,
  backupFileName,
  lastBackup,
  makeBackup,
  noteBackup,
  readBackup,
  restoreBackup
} from './backup';
import { MY_SONGS_KEY } from './mySongs';
import { SAVE_KEY, SAVE_VERSION, defaultProfiles, emptyProgress, loadProfiles, type Profile } from './saveData';
import type { Song } from '../music/types';

/** A Storage stand-in over a plain object. */
function memory(start: Record<string, string> = {}) {
  const data = { ...start };
  return {
    data,
    getItem: (k: string) => data[k] ?? null,
    setItem: (k: string, v: string) => void (data[k] = v)
  };
}

const players = (): Profile[] => {
  const [a, b] = defaultProfiles();
  return [
    { ...a, name: 'Leo', minutes: 42, progress: { ...emptyProgress(), lessons: { mv1: 'done' }, bank: 3 } },
    { ...b, name: 'Max' }
  ];
};
const song = { id: 'mine-1', title: 'My Tune', mine: true } as unknown as Song;

describe('backup files', () => {
  it('read back exactly what was saved', () => {
    const when = new Date('2026-12-12T16:00:00Z');
    const text = JSON.stringify(makeBackup(players(), [song], 'Lance VI', when));
    const back = readBackup(text);
    expect(back.profiles).toEqual(players());
    expect(back.songs).toEqual([song]);
    expect(back.app).toBe('Lance VI');
    expect(back.savedAt.getTime()).toBe(when.getTime());
  });

  it('upgrade a backup from an older app like an old save', () => {
    const old = {
      kind: 'guitarknight-backup',
      savedAt: '2026-01-01T00:00:00Z',
      app: 'old',
      save: { version: 2, profiles: [{ id: 1, name: 'Leo', color: '#000', minutes: 0, hero: { name: 'Leo' } }] },
      songs: []
    };
    const back = readBackup(JSON.stringify(old));
    expect(back.profiles[0].hero?.kind).toBe('knight');
  });

  it.each([
    ['not JSON', 'hello', 'can’t be read'],
    ['some other JSON', '{"a":1}', 'isn’t a GuitarKnight backup'],
    [
      'no players',
      JSON.stringify({ kind: 'guitarknight-backup', save: { version: SAVE_VERSION, profiles: [] } }),
      'damaged'
    ],
    [
      'a newer app',
      JSON.stringify({ kind: 'guitarknight-backup', save: { version: SAVE_VERSION + 1, profiles: players() } }),
      'newer version'
    ],
    [
      'broken songs',
      JSON.stringify({ kind: 'guitarknight-backup', save: { version: SAVE_VERSION, profiles: players() }, songs: [1] }),
      'songs'
    ]
  ])('refuse %s, saying why', (_, text, words) => {
    expect(() => readBackup(text)).toThrow(words);
  });

  it('restoring replaces the save and songs, and keeps the old copy', () => {
    const storage = memory({ [SAVE_KEY]: 'old save', [MY_SONGS_KEY]: '[]' });
    restoreBackup(readBackup(JSON.stringify(makeBackup(players(), [song], 'Lance VI'))), storage);
    expect(loadProfiles(storage)).toEqual(players());
    expect(JSON.parse(storage.data[MY_SONGS_KEY])).toEqual([song]);
    expect(JSON.parse(storage.data[BEFORE_RESTORE_KEY])).toEqual({ save: 'old save', songs: '[]' });
  });

  it('remember when the last one was saved, in words', () => {
    const storage = memory();
    expect(lastBackup(storage)).toBeNull();
    const now = new Date(2026, 11, 12, 9);
    noteBackup(now, storage);
    expect(lastBackup(storage)?.getTime()).toBe(now.getTime());
    expect(backupAge(null, now)).toBe('never');
    expect(backupAge(new Date(2026, 11, 12, 1), now)).toBe('today');
    expect(backupAge(new Date(2026, 11, 11, 23), now)).toBe('yesterday');
    expect(backupAge(new Date(2026, 11, 7, 12), now)).toBe('5 days ago');
  });

  it('are named by the date', () => {
    expect(backupFileName(new Date(2026, 0, 5))).toBe('guitarknight-backup-2026-01-05.json');
  });
});
