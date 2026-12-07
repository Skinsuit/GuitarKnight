// The hero: each player's knight (or rock star, pilot, naval aviator or Roman legionary; rewards/heroes.ts),
// who walks the quest from the first rank to the ninth. What he wears comes from the skill path in the
// plan: five slots (head, body, hands, ride, guitar), each with five items, and every item is earned by
// one lesson. Every world's checkpoint gives a new rank. All five heroes share the lessons and ranks;
// only the names and pictures differ. Pure, so it is tested; the Quest screen, the reward screen and
// the world map draw him with ui/hero/Hero.svelte.
//
// An item is earned the first time the player finishes its lesson with the "on your own" part clean
// at its tempo (soloPassed; for the dress rehearsal, its concert songs), through Quest.svelte → earnGear, when a checkpoint is passed (it covers its whole unit), or
// when the placement check passed the lesson over because the player already knows it. Lessons
// finished before the knight arrived count too: `seedGear` turns them into gear once.
//
// Each hero has his own quest: lessons, checkpoints, gear, what he wears and his companions (HERO_FIELDS). The active
// hero's quest lives in the progress record itself, where everything else reads it; the others wait in
// `progress.heroes` until the player switches back (switchHero). Skills, reviews, song mastery and the
// lesson log belong to the player, not the hero, so they carry over.
import type { Step, Unit } from '../content/curriculum/types';
import type { Profile, Progress } from '../storage/saveData';
import { covered } from '../learning/questProgress';
import { HERO_KINDS, isProfession, type Profession } from './heroes';

export type Slot = 'head' | 'body' | 'hands' | 'ride' | 'guitar';

export interface SlotInfo {
  id: Slot;
  name: string;
  /** The kind of skill its items follow. */
  skill: string;
  /** What the knight wears there before earning anything. */
  start: string;
}

export const SLOTS: SlotInfo[] = [
  { id: 'head', name: 'Head', skill: 'finding single notes', start: 'Bare head' },
  { id: 'body', name: 'Body', skill: 'chord changes', start: 'Patched tunic and rope belt' },
  { id: 'hands', name: 'Hands', skill: 'strumming and picking', start: 'Empty hands' },
  { id: 'ride', name: 'Ride', skill: 'keeping time', start: 'Barefoot' },
  { id: 'guitar', name: 'Guitar', skill: 'whole songs', start: 'Stick-and-string guitar' }
];

export interface GearItem {
  slot: Slot;
  /** 1–5: its place in the slot's ladder (0 is the starting gear). */
  level: number;
  name: string;
  /** The lesson that earns it. */
  lesson: string;
}

const ladder = (slot: Slot, items: [lesson: string, name: string][]): GearItem[] =>
  items.map(([lesson, name], k) => ({ slot, level: k + 1, name, lesson }));

/** The knight's 25 items, slot by slot, in ladder order. */
export const KNIGHT_GEAR: GearItem[] = [
  ...ladder('head', [
    ['ec1', 'Leather hood'],
    ['ec7', 'Chainmail hood'],
    ['ep6', 'Nasal helm'],
    ['cc10', 'Great helm'],
    ['ff10', 'Plumed armet']
  ]),
  ...ladder('body', [
    ['mv2', 'Wool cloak'],
    ['ww3', 'Leather jerkin'],
    ['mm3', 'Chainmail'],
    ['ff1', 'Brigandine with fur-lined cape'],
    ['kc8', 'Full plate armor']
  ]),
  ...ladder('hands', [
    ['ww2', 'Wooden shield'],
    ['ec4', 'Lantern'],
    ['ep5', 'Sword and dragon-scale shield'],
    ['cc8', 'Banner with his own crest'],
    ['ff6', 'Plate gauntlets']
  ]),
  ...ladder('ride', [
    ['mv6', 'Leather boots'],
    ['mm4', 'A pony'],
    ['ep7', 'A warhorse'],
    ['cc7', 'Golden spurs'],
    ['kc9', 'A flying dragon']
  ]),
  ...ladder('guitar', [
    ['mv7', 'Cigar-box guitar'],
    ['mm7', 'Acoustic guitar'],
    ['cc9', 'Acoustic painted with his crest'],
    ['rl9', 'The shining lute-guitar'],
    ['kc10', 'Gold-and-silver magic lute-guitar']
  ])
];

export interface Rank {
  title: string;
  /** The world whose checkpoint gives it (null: the start). */
  unit: string | null;
  /** How it is given, where that is part of the story. */
  note?: string;
}

/** The knight's nine ranks: the start, then one for each world's checkpoint. */
export const KNIGHT_RANKS: Rank[] = [
  { title: 'Peasant', unit: null },
  { title: 'Stable boy', unit: 'meadowvale' },
  { title: 'Page', unit: 'woods' },
  { title: 'Sword-apprentice', unit: 'caverns' },
  { title: 'Armor-apprentice', unit: 'marsh' },
  { title: 'Squire', unit: 'peaks' },
  { title: 'Knight', unit: 'citadel', note: 'dubbed by the Herald' },
  { title: 'Master of Horse', unit: 'frostfjord' },
  { title: 'Champion', unit: 'castle', note: 'crowned by the Knight King' }
];

/** A world counts as cleared when its checkpoint is passed or every lesson in it is done or known. */
export function cleared(unit: Unit, progress: Progress): boolean {
  return !!progress.tests[unit.id] || unit.lessons.every((l) => covered(progress.lessons[l.id]));
}

/** How many ranks up the knight is (0 = Peasant): one for each world cleared. */
export function rankIndex(units: Unit[], progress: Progress): number {
  const worlds = new Set(KNIGHT_RANKS.map((r) => r.unit));
  const n = units.filter((u) => worlds.has(u.id) && cleared(u, progress)).length;
  return Math.min(n, KNIGHT_RANKS.length - 1);
}

/** Is this item his? */
export function hasItem(item: GearItem, progress: Progress): boolean {
  return !!progress.gear?.[item.lesson] || progress.lessons[item.lesson] === 'placed';
}

/** What the knight wears: the highest item earned in each slot (0 = the starting gear). */
export type Look = Record<Slot, number>;

export function lookOf(progress: Progress): Look {
  const look: Look = { head: 0, body: 0, hands: 0, ride: 0, guitar: 0 };
  for (const item of KNIGHT_GEAR) if (hasItem(item, progress)) look[item.slot] = Math.max(look[item.slot], item.level);
  return look;
}

/** A hero's 25 items: the knight's ladder (same lessons, same order) with the hero's own names. */
const GEAR_OF = new Map<Profession, GearItem[]>();
export function gearOf(kind: Profession = 'knight'): GearItem[] {
  let gear = GEAR_OF.get(kind);
  if (!gear) {
    gear = KNIGHT_GEAR.map((i) => ({ ...i, name: HERO_KINDS[kind].gear[i.slot][i.level] }));
    GEAR_OF.set(kind, gear);
  }
  return gear;
}

/** A hero's nine ranks: the knight's worlds with the hero's own titles. */
export const ranksOf = (kind: Profession = 'knight'): Rank[] =>
  KNIGHT_RANKS.map((r, k) => {
    const note = HERO_KINDS[kind].notes[k];
    return { title: HERO_KINDS[kind].ranks[k], unit: r.unit, ...(note ? { note } : {}) };
  });

/** What a slot is called for this hero before he earns anything there. */
export const startName = (slot: Slot, kind: Profession = 'knight'): string => HERO_KINDS[kind].gear[slot][0];

/** Every item earned so far. */
export const earnedItems = (progress: Progress, kind: Profession = 'knight'): GearItem[] =>
  gearOf(kind).filter((i) => hasItem(i, progress));

/** The next item to earn in each slot (the lowest one not yet his), slot order; none for a full slot. */
export function nextItems(progress: Progress, kind: Profession = 'knight'): GearItem[] {
  const gear = gearOf(kind);
  return SLOTS.map((s) => gear.find((i) => i.slot === s.id && !hasItem(i, progress))).filter((i): i is GearItem => !!i);
}

/** The item a lesson earns, if any. */
export const itemFor = (lessonId: string, kind: Profession = 'knight'): GearItem | undefined =>
  gearOf(kind).find((i) => i.lesson === lessonId);

/** The steps that earn a lesson's item: its "on your own" steps, or for a concert (no such step), its songs. */
export function soloSteps(steps: Step[]): Step[] {
  const alone = steps.filter((s) => s.part === 'alone');
  return alone.length ? alone : steps.filter((s) => s.type === 'song');
}

/**
 * Did this run of a lesson earn its item? Yes when its solo steps were all clean at their tempo:
 * `missed` is the titles of the steps that weren't (Lesson.svelte's result).
 */
export function soloPassed(steps: Step[], missed: string[]): boolean {
  const miss = new Set(missed);
  return soloSteps(steps).every((s) => !miss.has(s.title));
}

/** Gives the item a lesson earns, and he puts it on. Returns it when it is new. */
export function earnGear(
  progress: Progress,
  lessonId: string,
  now = Date.now(),
  kind: Profession = 'knight'
): GearItem | undefined {
  const item = itemFor(lessonId, kind);
  if (!item || hasItem(item, progress)) return undefined;
  progress.gear = { ...progress.gear, [lessonId]: now };
  if (progress.wear?.[item.slot] !== undefined) {
    const { [item.slot]: _, ...rest } = progress.wear;
    progress.wear = rest; // new gear goes straight on
  }
  return item;
}

/**
 * The first time the knight arrives, lessons already finished (or known) bring their gear with them,
 * so nobody starts again from a bare head. Runs once per player: afterwards `gear` exists.
 */
export function seedGear(progress: Progress, now = Date.now()): void {
  if (progress.gear) return;
  progress.gear = {};
  for (const item of KNIGHT_GEAR) if (progress.lessons[item.lesson] === 'done') progress.gear[item.lesson] = now;
}

/** What changed between two moments: new items, and the new rank if it went up. */
export function gains(
  before: { items: GearItem[]; rank: number },
  after: { items: GearItem[]; rank: number },
  kind: Profession = 'knight'
): { items: GearItem[]; rank: Rank | null } {
  const had = new Set(before.items.map((i) => i.lesson));
  return {
    items: after.items.filter((i) => !had.has(i.lesson)),
    rank: after.rank > before.rank ? ranksOf(kind)[after.rank] : null
  };
}

// Dressing up: he can wear a lesser item he has earned (or his starting gear) instead of his best.
// `progress.wear` holds only the slots where he does; the rank badge is drawn whatever he wears.

/** Has he earned the item at this level of the slot? (Level 0, the starting gear, is always his.) */
export const hasLevel = (progress: Progress, slot: Slot, level: number): boolean =>
  level === 0 || KNIGHT_GEAR.some((i) => i.slot === slot && i.level === level && hasItem(i, progress));

/** What he has on: his best in each slot, or what he chose to wear there instead. */
export function wornLook(progress: Progress): Look {
  const look = lookOf(progress);
  for (const s of SLOTS) {
    const w = progress.wear?.[s.id];
    if (w !== undefined && w < look[s.id] && hasLevel(progress, s.id, w)) look[s.id] = w;
  }
  return look;
}

/** Puts on an item he has (or the starting gear); his best one clears the choice. */
export function wearItem(progress: Progress, slot: Slot, level: number): void {
  if (!hasLevel(progress, slot, level)) return;
  const { [slot]: _, ...rest } = progress.wear ?? {};
  progress.wear = level < lookOf(progress)[slot] ? { ...rest, [slot]: level } : rest;
}

/** "Wear my best": every slot back to its highest item. */
export function wearBest(progress: Progress): void {
  delete progress.wear;
}

/** Is he wearing something other than his best? */
export const dressedDown = (progress: Progress): boolean => {
  const best = lookOf(progress);
  const worn = wornLook(progress);
  return SLOTS.some((s) => worn[s.id] < best[s.id]);
};

// Switching heroes.

/** What each hero keeps for himself; everything else in the progress record belongs to the player. */
export const HERO_FIELDS = ['lessons', 'tests', 'gear', 'wear', 'companions', 'party'] as const;
export type HeroQuest = Pick<Progress, (typeof HERO_FIELDS)[number]>;

/** Which hero the player is now (a knight, for anyone who met the hero before there were others). */
export const heroKindOf = (profile: Pick<Profile, 'hero'>): Profession =>
  isProfession(profile.hero?.kind) ? profile.hero.kind : 'knight';

/** Takes the active hero's quest out of the progress record. */
function park(progress: Progress): HeroQuest {
  const quest: HeroQuest = { lessons: progress.lessons, tests: progress.tests };
  if (progress.gear) quest.gear = progress.gear;
  if (progress.wear) quest.wear = progress.wear;
  if (progress.companions) quest.companions = progress.companions;
  if (progress.party) quest.party = progress.party;
  return quest;
}

/**
 * Makes `to` the active hero: the one on the quest now waits in `progress.heroes`, and `to` picks up
 * where he left off (or starts at the beginning, with an empty quest and nothing earned yet).
 */
export function switchHero(profile: Profile, to: Profession): void {
  if (!profile.hero || !profile.progress) return;
  const from = heroKindOf(profile);
  if (from === to) return;
  const p = profile.progress;
  const waiting = { ...p.heroes, [from]: park(p) };
  const back = waiting[to];
  delete waiting[to];
  p.lessons = back?.lessons ?? {};
  p.tests = back?.tests ?? {};
  p.gear = back?.gear ?? {};
  if (back?.wear) p.wear = back.wear;
  else delete p.wear;
  if (back?.companions) p.companions = back.companions;
  else delete p.companions;
  if (back?.party) p.party = back.party;
  else delete p.party;
  p.heroes = waiting;
  profile.hero.kind = to;
}

/** Any hero's progress record, to show him: the active hero's own, or the player's with another hero's quest in it. */
export function heroProgress(profile: Profile, kind: Profession): Progress {
  const p = profile.progress ?? { lessons: {}, tests: {}, build: null, bank: 0, gallery: [] };
  if (kind === heroKindOf(profile)) return p;
  const q = p.heroes?.[kind];
  return {
    ...p,
    lessons: q?.lessons ?? {},
    tests: q?.tests ?? {},
    gear: q?.gear ?? {},
    wear: q?.wear,
    companions: q?.companions,
    party: q?.party
  };
}

/** Every hero's quest, the active one first: for what counts for the player, not the hero. */
export const allQuests = (progress: Progress): HeroQuest[] => [
  park(progress),
  ...Object.values(progress.heroes ?? {}).filter((q): q is HeroQuest => !!q)
];

/** Lessons finished by any of the player's heroes (for the grown-ups' page and "new player" checks). */
export function lessonsDoneByAnyHero(progress: Progress): Set<string> {
  const done = new Set<string>();
  for (const q of allQuests(progress))
    for (const [id, st] of Object.entries(q.lessons)) if (st === 'done') done.add(id);
  return done;
}

/** His colors, picked by the player: livery (tunic, shield, banner), cape, hair and skin. */
export interface KnightColors {
  livery: string;
  cape: string;
  hair: string;
  skin: string;
}

export const LIVERY = ['#c0392b', '#1f5fa8', '#2e7d4f', '#7b3fa0', '#d68910', '#1a1a2e', '#b0306f', '#127a7a'];
export const CAPES = ['#8e1b1b', '#173f73', '#1e5a36', '#4d2370', '#9a5b0c', '#2b2b2b', '#f2c14e', '#e8e8e8'];
export const HAIR = ['#2b1a10', '#5a3a22', '#a0642d', '#e0b860', '#c4471c', '#1c1c1c', '#cfcfcf'];
export const SKINS = ['#f6d2b5', '#e8b48f', '#c98e64', '#a26a42', '#6e4428'];

/** His colors before the player picks any (or for a player who has not met him yet). */
export const DEFAULT_COLORS: KnightColors = { livery: LIVERY[1], cape: CAPES[0], hair: HAIR[2], skin: SKINS[1] };

/** Everything needed to draw a player's hero as he is now (maps, cards). */
export interface HeroLook {
  kind: Profession;
  look: Look;
  colors: KnightColors;
  rank: number;
  callSign?: string;
}

/** "Sir Leo": the knight's name as he is called (heroes.ts → heroTitle names the others). */
export const knightName = (name: string): string => `Sir ${name.trim() || 'Knight'}`;
