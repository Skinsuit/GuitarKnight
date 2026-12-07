// Everything the app remembers about the players, and how it is saved on the device.
//
// The save lives in the browser's localStorage under SAVE_KEY as { version, profiles }. When the
// format changes, bump SAVE_VERSION and add a step to MIGRATIONS that turns the old shape into the
// new one, so nobody loses their progress. The very first format (version 1, a bare array under
// "strumlab.profiles") is read once and upgraded; that old entry is left in place as a backup.
// A new optional field (like `skills`) needs no new version: older saves just don't have it yet, and
// the code that uses it fills it in (learning/skillState.ts seeds skills from finished lessons).
import type { Profession } from '../rewards/heroes';
import type { Slot } from '../rewards/knight';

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

/** How a practice run went: 3 = clean, 2 = a few slips, 1 = had to stop. */
export type Rating = 1 | 2 | 3;

/** One practice run of a skill. */
export interface SkillRun {
  /** When (ms since 1970). */
  t: number;
  r: Rating;
  /** The tempo (BPM) or changes a minute it was played at, when that is measured. */
  v?: number;
  /** The microphone check's score (0–100), if one ran. */
  mic?: number;
}

/** What the app knows about one skill for one player. See learning/skillState.ts. */
export interface SkillRecord {
  /** Practice runs, oldest first (only the latest ones are kept). */
  runs: SkillRun[];
  /** Days (YYYY-MM-DD) on which the skill's target was met cleanly. */
  metOn: string[];
  /** When the target had been met on enough days to count as learned. */
  learned?: number;
  /** Best measure in a clean run (BPM, or changes a minute). */
  best?: number;
  /** Adaptive tempo: the tempo (or changes a minute) to practice at next … */
  tempo?: number;
  /** … and how many clean runs in a row have been played since it last changed. */
  streak: number;
  /** Spaced review: days until the next review, and when that review falls due (ms since 1970). */
  interval: number;
  due: number;
  /** Marked as known by the placement check (or by lessons finished before skills were tracked), not yet practiced. */
  placed?: boolean;
}

/** One player's progress through the quest and their rewards. */
/** One lesson, checkpoint, warm-up or practice-room challenge, as the lesson log keeps it. */
export interface LessonLogEntry {
  /**
   * A lesson id, "replay:<lesson>" (a quick replay of a lesson whose skills are learned), "checkpoint:<unit>",
   * "review", "practice" ("practise" in older saves), "song", "companion:<song>" (a song played with its
   * companion when it was due) or "room:<song>/<challenge>" (the challenge "recruit" recruits its companion).
   */
  id: string;
  title: string;
  /** When it was opened. */
  t: number;
  /** Minutes on screen. */
  min: number;
  /** How it ended: finished, skipped, left part-way, or (checkpoints) passed or not yet. */
  end: 'done' | 'skipped' | 'left' | 'passed' | 'notyet';
  /** Each rating given, in order (3 clean, 2 a few slips, 1 had to stop). */
  r: Rating[];
  /** How often "Try again" was tapped. */
  again?: number;
  /** The player's answer to "How was that?". */
  feel?: 'easy' | 'right' | 'hard';
  /** They tapped "I wasn't sure what to do". */
  lost?: boolean;
  /** The pace it was played at, when not standard. */
  pace?: 'gentle' | 'stretch';
}

export interface Progress {
  /** Lesson id → finished, skipped, or passed over by the placement check. */
  lessons: Record<string, 'done' | 'skipped' | 'placed'>;
  /** Unit id → test passed. */
  tests: Record<string, boolean>;
  /**
   * The build in progress (robot, airplane, ...), or null if none is chosen. Builds are no longer earned
   * (the knight replaced them); those already made stay in the trophy hall's workshop.
   */
  build: { kind: string; parts: number } | null;
  /** Parts earned while no build was chosen. */
  bank: number;
  /** Finished builds, in order. */
  gallery: string[];
  lastFinished?: string;
  /** Warm-up review history: run count, when each item was last reviewed, and the last day one was done. */
  review?: { n: number; seen: Record<string, number>; day: string };
  /** Older "Learn it" records (song id@level → time); read by the practice room. */
  songs?: Record<string, number>;
  /** Song id → practice-room progress. */
  mastery?: Record<string, SongMastery>;
  /** Skill id → what the player can do (see learning/skills.ts for the ids). */
  skills?: Record<string, SkillRecord>;
  /** Minutes practiced on each day (YYYY-MM-DD). */
  days?: Record<string, number>;
  /** Today's plan: which kinds of item were done on `day` (see learning/dailyPlan.ts). */
  plan?: {
    day: string;
    done: ('warmup' | 'practice' | 'lesson' | 'song')[];
    /** What was done, where it matters: the title of the lesson finished today. */
    labels?: { lesson?: string };
  };
  /** Song id → when it was last played (for "recently played" in the song list). */
  played?: Record<string, number>;
  /** Which version of the course the lesson statuses belong to (see learning/placement.ts → placeFromSkills). */
  course?: number;
  /** The placement check's result: when, whether the player had played before, and the lesson it placed them at. */
  placement?: { when: number; experienced: boolean; lesson: string | null };
  /** The lesson log, oldest first (learning/lessonLog.ts). */
  log?: LessonLogEntry[];
  /** The active hero's gear: lesson id → when its item was earned (rewards/knight.ts). */
  gear?: Record<string, number>;
  /** Slots where the active hero wears a lesser item than his best: slot → level (rewards/knight.ts → wornLook). */
  wear?: Partial<Record<Slot, number>>;
  /** Song characters who have joined the active hero: song id → when (rewards/companions.ts). */
  companions?: Record<string, number>;
  /** The ones following him on the map (song ids, at most three, in order); the rest wait at his home. */
  party?: string[];
  /**
   * The player's other heroes, waiting while another one is on the quest: their own lessons, checkpoints,
   * gear, wear, companions and party (rewards/knight.ts → switchHero). Those fields above are the active
   * hero's.
   */
  heroes?: Partial<Record<Profession, Pick<Progress, 'lessons' | 'tests' | 'gear' | 'wear' | 'companions' | 'party'>>>;
}

export interface Profile {
  id: number;
  name: string;
  color: string;
  avatar?: string;
  /** Minutes practiced with the metronome. */
  minutes: number;
  /** Barre chord size: 0 easy shapes, 1 small shapes (default), 2 full barres. */
  barre?: number;
  /** Daily practice minutes a grown-up chose (10, 15 or 20; 15 if not set). */
  dailyGoal?: number;
  /** A grown-up opened every world of the quest (normally they open in order). */
  allWorlds?: boolean;
  /** How hard the course's tempos and targets are for this player (learning/pace.ts); standard if not set. */
  pace?: 'gentle' | 'standard' | 'stretch';
  /** false: don't ask "How was that?" after lessons (a grown-up turned it off). */
  askFeel?: boolean;
  /**
   * The player's hero: which one he is (a knight if not set), his name, colors and, for the naval aviator,
   * his call sign (rewards/heroes.ts). Not set until the player meets him.
   */
  hero?: {
    name: string;
    livery: string;
    cape: string;
    hair: string;
    skin: string;
    kind?: Profession;
    callSign?: string;
  };
  progress?: Progress;
}

export interface SaveFile {
  version: number;
  profiles: Profile[];
}

export const SAVE_KEY = 'guitarknight.save';
export const SAVE_VERSION = 4;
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
  }),
  // 2 → 3 (Lance I, five heroes): the hero a player already has is a knight, with the quest so far.
  2: (save) => ({
    version: 3,
    profiles: save.profiles.map((p) => (p.hero ? { ...p, hero: { ...p.hero, kind: p.hero.kind ?? 'knight' } } : p))
  }),
  // 3 → 4 (Lance II, companions): songs mastered before there were companions send their characters to
  // every hero the player already has, the latest three walking with him.
  3: (save) => ({
    version: 4,
    profiles: save.profiles.map((p) => (p.progress ? { ...p, progress: withEarlyCompanions(p.progress) } : p))
  })
};

/** Every mastered song's companion joins the active hero and every waiting one (the 3 → 4 upgrade). */
function withEarlyCompanions(progress: Progress): Progress {
  const mastered = Object.entries(progress.mastery ?? {})
    .filter(([, m]) => m.mastered)
    .sort(([, a], [, b]) => b.mastered! - a.mastered!);
  if (!mastered.length) return progress;
  const companions = Object.fromEntries(mastered.map(([id, m]) => [id, m.mastered!]));
  const party = mastered.slice(0, 3).map(([id]) => id);
  const heroes = progress.heroes
    ? Object.fromEntries(
        Object.entries(progress.heroes).map(([k, q]) => [
          k,
          q ? { ...q, companions: { ...companions }, party: [...party] } : q
        ])
      )
    : undefined;
  return { ...progress, companions, party, ...(heroes ? { heroes } : {}) };
}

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
