// Everything the app remembers about the players, and how it is saved on the device.
//
// The save lives in the browser's localStorage under SAVE_KEY as { version, profiles }. When the
// format changes, bump SAVE_VERSION and add a step to MIGRATIONS that turns the old shape into the
// new one, so nobody loses their progress. The very first format (version 1, a bare array under
// "strumlab.profiles") is read once and upgraded; that old entry is left in place as a backup.

/** Progress on one song in its practice room. */
export interface SongMastery {
  title: string;
  /** Which character this song builds (a key of CHARACTERS). */
  character: string;
  /** Finished challenges: challenge id → when (ms since 1970). */
  done: Record<string, number>;
  /** How many challenges the song had when last updated. */
  total?: number;
  /** When every challenge was done. */
  mastered?: number;
}

/** One player's progress through the quest and their rewards. */
export interface Progress {
  /** Lesson id → finished or skipped. */
  lessons: Record<string, 'done' | 'skipped'>;
  /** Unit id → test passed. */
  tests: Record<string, boolean>;
  /** The build in progress (robot, airplane, ...), or null if none is chosen. */
  build: { kind: string; parts: number } | null;
  /** Parts earned while no build was chosen. */
  bank: number;
  /** Finished builds, in order. */
  gallery: string[];
  lastFinished?: string;
  /** Warm-up review history: run count, when each item was last reviewed, and the last day it earned a part. */
  review?: { n: number; seen: Record<string, number>; day: string };
  /** Older "Learn it" records (song id@level → time); read by the practice room. */
  songs?: Record<string, number>;
  /** Song id → practice-room progress. */
  mastery?: Record<string, SongMastery>;
}

export interface Profile {
  id: number;
  name: string;
  color: string;
  avatar?: string;
  /** Minutes practised with the metronome. */
  minutes: number;
  /** Barre chord size: 0 easy shapes, 1 small shapes (default), 2 full barres. */
  barre?: number;
  progress?: Progress;
}

export interface SaveFile {
  version: number;
  profiles: Profile[];
}

export const SAVE_KEY = 'guitarknight.save';
export const SAVE_VERSION = 2;
const VERSION_1_KEY = 'strumlab.profiles';

export function emptyProgress(): Progress {
  return { lessons: {}, tests: {}, build: null, bank: 0, gallery: [] };
}

export function defaultProfiles(): Profile[] {
  return [
    { id: 1, name: 'Player 1', color: '#e4572e', minutes: 0 },
    { id: 2, name: 'Player 2', color: '#2e86ab', minutes: 0 }
  ];
}

/**
 * Upgrade steps: MIGRATIONS[n] turns a version-n save into version n + 1.
 * Each step must accept anything an older app version could have written.
 */
const MIGRATIONS: Record<number, (save: SaveFile) => SaveFile> = {
  // 1 → 2: a version number around the profile list, and every profile gets a complete progress record.
  1: (save) => ({
    version: 2,
    profiles: save.profiles.map((p) => ({
      ...p,
      minutes: p.minutes ?? 0,
      progress: p.progress ? { ...emptyProgress(), ...p.progress } : undefined
    }))
  })
};

/** Brings any older save up to SAVE_VERSION. */
export function migrate(save: SaveFile): SaveFile {
  let current = save;
  while (current.version < SAVE_VERSION) {
    const step = MIGRATIONS[current.version];
    if (!step) throw new Error(`No migration from save version ${current.version}`);
    current = step(current);
  }
  return current;
}

/** Reads the save from `storage` (localStorage by default), upgrading old formats. */
export function loadProfiles(storage: Pick<Storage, 'getItem'> = localStorage): Profile[] {
  try {
    const saved = storage.getItem(SAVE_KEY);
    if (saved) return migrate(JSON.parse(saved)).profiles;
    const versionOne = storage.getItem(VERSION_1_KEY);
    if (versionOne) {
      const profiles = JSON.parse(versionOne);
      if (Array.isArray(profiles)) return migrate({ version: 1, profiles }).profiles;
    }
  } catch {
    /* unreadable save: start fresh rather than crash */
  }
  return defaultProfiles();
}

/** Writes the save. Quietly does nothing where storage is unavailable (private browsing, previews). */
export function saveProfiles(profiles: Profile[], storage: Pick<Storage, 'setItem'> = localStorage): void {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_VERSION, profiles } satisfies SaveFile));
  } catch {
    /* storage full or blocked */
  }
}
