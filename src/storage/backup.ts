// Backup files: everything the players have done on this device (the save, with every player's
// progress, and the songs they wrote or imported) in one JSON file a grown-up keeps somewhere safe, and
// reads back in if the device's data is lost. The grown-ups' page saves and restores them.
//
// A backup holds the save as it was written, with its version, so a backup from an older app is
// upgraded by the same migrations as an old save. A backup from a newer app than this one is refused
// rather than half read. Restoring keeps what it replaced under BEFORE_RESTORE_KEY, so one mistaken
// restore can still be undone by hand.
import type { Song } from '../music/types';
import { MY_SONGS_KEY } from './mySongs';
import { SAVE_KEY, SAVE_VERSION, migrate, type Profile, type SaveFile } from './saveData';

export const BACKUP_KIND = 'guitarknight-backup';
/** Where the last backup's date is kept, for the "last backup" line. */
export const LAST_BACKUP_KEY = 'guitarknight.lastBackup';
/** What a restore replaced: { save, songs } as they stood just before it. */
export const BEFORE_RESTORE_KEY = 'guitarknight.beforeRestore';

export interface Backup {
  kind: typeof BACKUP_KIND;
  /** When it was made (ISO date and time). */
  savedAt: string;
  /** The app version that made it ("Lance VI"), for people reading the file. */
  app: string;
  save: SaveFile;
  songs: Song[];
}

/** What a backup file holds, read and upgraded, ready to restore. */
export interface ReadBackup {
  savedAt: Date;
  app: string;
  profiles: Profile[];
  songs: Song[];
}

export function makeBackup(profiles: Profile[], songs: Song[], app: string, now = new Date()): Backup {
  return {
    kind: BACKUP_KIND,
    savedAt: now.toISOString(),
    app,
    save: { version: SAVE_VERSION, profiles },
    songs
  };
}

/** "guitarknight-backup-2026-12-12.json" (the local date). */
export function backupFileName(now = new Date()): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `guitarknight-backup-${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}.json`;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

/** Reads a backup file's text. Throws an Error whose message can be shown to a grown-up. */
export function readBackup(text: string): ReadBackup {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('This file isn’t a GuitarKnight backup (it can’t be read).');
  }
  if (!isObject(data) || data.kind !== BACKUP_KIND || !isObject(data.save))
    throw new Error('This file isn’t a GuitarKnight backup.');
  const { version, profiles } = data.save;
  if (typeof version !== 'number' || !Array.isArray(profiles))
    throw new Error('This backup is damaged: its players are missing.');
  if (version > SAVE_VERSION)
    throw new Error('This backup was made by a newer version of GuitarKnight. Update the app, then restore it.');
  if (!profiles.length || !profiles.every((p) => isObject(p) && typeof p.id === 'number' && typeof p.name === 'string'))
    throw new Error('This backup is damaged: its players are missing.');
  const songs = data.songs ?? [];
  if (!Array.isArray(songs) || !songs.every((s) => isObject(s) && typeof s.id === 'string'))
    throw new Error('This backup is damaged: its songs can’t be read.');
  const savedAt = new Date(typeof data.savedAt === 'string' ? data.savedAt : NaN);
  return {
    savedAt,
    app: typeof data.app === 'string' ? data.app : '',
    profiles: migrate({ version, profiles: profiles as Profile[] }).profiles,
    songs: songs as Song[]
  };
}

/**
 * Puts a read backup in place of this device's save and songs, keeping what it replaces under
 * BEFORE_RESTORE_KEY. Throws if storage refuses (full or blocked), so the page can say so.
 */
export function restoreBackup(backup: ReadBackup, storage: Pick<Storage, 'getItem' | 'setItem'> = localStorage): void {
  const before = { save: storage.getItem(SAVE_KEY), songs: storage.getItem(MY_SONGS_KEY) };
  try {
    storage.setItem(BEFORE_RESTORE_KEY, JSON.stringify(before));
  } catch {
    /* no room to keep the old copy: restore all the same */
  }
  storage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_VERSION, profiles: backup.profiles } satisfies SaveFile));
  storage.setItem(MY_SONGS_KEY, JSON.stringify(backup.songs));
}

/** When the last backup was saved on this device, if ever. */
export function lastBackup(storage: Pick<Storage, 'getItem'> = localStorage): Date | null {
  try {
    const t = Number(storage.getItem(LAST_BACKUP_KEY));
    return t > 0 ? new Date(t) : null;
  } catch {
    return null;
  }
}

export function noteBackup(now = new Date(), storage: Pick<Storage, 'setItem'> = localStorage): void {
  try {
    storage.setItem(LAST_BACKUP_KEY, String(now.getTime()));
  } catch {
    /* storage blocked */
  }
}

/** "today", "yesterday", "5 days ago", "never". */
export function backupAge(when: Date | null, now = new Date()): string {
  if (!when) return 'never';
  const day = (d: Date) => Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5);
  const days = Math.round(day(now) - day(when));
  return days <= 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`;
}
