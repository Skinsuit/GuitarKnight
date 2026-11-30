// Songs the players wrote or imported, saved on this device (localStorage), separate from progress.
import type { Song } from '../music/types';

const KEY = 'guitarknight.songs';

export function loadMySongs(): Song[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') ?? [];
  } catch {
    return [];
  }
}

export function saveMySongs(list: Song[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage full or blocked */
  }
}
