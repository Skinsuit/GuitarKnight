// Songs the players wrote or imported, saved on this device (localStorage), separate from progress.
import type { Song } from '../music/types';

export const MY_SONGS_KEY = 'guitarknight.songs';

export function loadMySongs(): Song[] {
  try {
    return JSON.parse(localStorage.getItem(MY_SONGS_KEY) ?? '[]') ?? [];
  } catch {
    return [];
  }
}

export function saveMySongs(list: Song[]): void {
  try {
    localStorage.setItem(MY_SONGS_KEY, JSON.stringify(list));
  } catch {
    /* storage full or blocked */
  }
}
