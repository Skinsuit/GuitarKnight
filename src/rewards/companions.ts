// Song characters as companions. Every song has a character (rewards/characters.ts) that the practice
// room builds part by part (learning/mastery.ts). Mastering the song completes it, and it joins the
// hero's party:
//
//   * Up to PARTY_SIZE companions follow the hero along the map; the rest wait at his home (the trophy
//     tab), where the player swaps them in and out.
//   * When a song's review is due, its companion sits down with a music note in a speech bubble, until
//     the song is played again (any run moves its review date on, learning/skillState.ts → recordRun).
//   * Mastery belongs to the player, companions to the hero: `companions` and `party` are hero fields
//     (rewards/knight.ts → HERO_FIELDS). Another hero recruits a mastered song's companion himself, with
//     one clean play-through of the song in its practice room.
//
// Companions are kept by song id, so a song's companion is whatever character its practice room builds.
import type { Progress } from '../storage/saveData';

/** How many companions follow the hero on the map. */
export const PARTY_SIZE = 3;

/** Where a song's companion stands with the active hero. */
export type CompanionState =
  /** Its song isn't mastered yet: the character waits at the song's spot on the map, as far as it is built. */
  | 'waiting'
  /** The song is mastered, but this hero hasn't recruited it (one clean play-through does). */
  | 'ready'
  /** It walks with the hero. */
  | 'party'
  /** It joined, and waits at the hero's home. */
  | 'home';

/** Has this song's companion joined the active hero? */
export const hasJoined = (progress: Progress, songId: string): boolean =>
  !!progress.companions && Object.prototype.hasOwnProperty.call(progress.companions, songId);

export function companionState(progress: Progress, songId: string): CompanionState {
  if (hasJoined(progress, songId)) return partyOf(progress).includes(songId) ? 'party' : 'home';
  return progress.mastery?.[songId]?.mastered ? 'ready' : 'waiting';
}

/** The song ids of the companions following the hero, in order (only ones that have joined him). */
export function partyOf(progress: Progress): string[] {
  return (progress.party ?? [])
    .filter((id, k, all) => hasJoined(progress, id) && all.indexOf(id) === k)
    .slice(0, PARTY_SIZE);
}

/** Every companion who has joined the hero, newest first. */
export function companionsOf(progress: Progress): string[] {
  return Object.entries(progress.companions ?? {})
    .sort(([, a], [, b]) => b - a)
    .map(([id]) => id);
}

/** The companions waiting at his home: joined, but not in the party. Newest first. */
export function atHome(progress: Progress): string[] {
  const party = partyOf(progress);
  return companionsOf(progress).filter((id) => !party.includes(id));
}

/**
 * A song's companion joins the active hero (its song just mastered, or recruited). Like new gear, it
 * goes straight into the party when there is room. Says where it went, or null if it had joined already.
 */
export function joinHero(progress: Progress, songId: string, now = Date.now()): 'party' | 'home' | null {
  if (hasJoined(progress, songId)) return null;
  progress.companions = { ...progress.companions, [songId]: now };
  return addToParty(progress, songId) ? 'party' : 'home';
}

/** Brings a companion from his home into the party. False when the party is full (or it hasn't joined). */
export function addToParty(progress: Progress, songId: string): boolean {
  const party = partyOf(progress);
  if (party.includes(songId)) return true;
  if (!hasJoined(progress, songId) || party.length >= PARTY_SIZE) return false;
  progress.party = [...party, songId];
  return true;
}

/** Sends a companion back to wait at his home. */
export function sendHome(progress: Progress, songId: string): void {
  progress.party = partyOf(progress).filter((id) => id !== songId);
}

/** The skills that make up a song: its chords at each level ("song:<id>@<level>") and its tune ("tune:<id>"). */
export const isSongSkill = (songId: string, skillId: string): boolean =>
  skillId.startsWith(`song:${songId}@`) || skillId === `tune:${songId}`;

/** The song's skills that are due for review, most overdue first. */
export function dueSongSkills(progress: Progress, songId: string, now = Date.now()): string[] {
  return Object.entries(progress.skills ?? {})
    .filter(([id, rec]) => isSongSkill(songId, id) && rec.runs.length > 0 && !rec.placed && rec.due <= now)
    .sort(([, a], [, b]) => a.due - b.due)
    .map(([id]) => id);
}

/** Is the companion sitting down, asking to play its song again? */
export const wantsToPlay = (progress: Progress, songId: string, now = Date.now()): boolean =>
  dueSongSkills(progress, songId, now).length > 0;
