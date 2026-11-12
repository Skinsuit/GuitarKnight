const KEY = 'guitarknight.songs';
export function loadMySongs() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? []; } catch { return []; }
}
export function saveMySongs(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} }
