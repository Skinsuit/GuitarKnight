const KEY = 'strumlab.profiles';
export function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? null; } catch { return null; }
}
export function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {} }
