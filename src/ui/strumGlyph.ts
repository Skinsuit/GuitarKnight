// The arrow or letter shown for each strum-pattern slot.
import type { StrumSlot } from '../music/types';

export const GLYPH: Partial<Record<StrumSlot, string>> = { D: '↓', U: '↑', M: '⇣', X: '✕', '': '·' };

/** ↓ ↑ ⇣ ✕ for strums, B for the bass note, 1–6 for a picked string, · for a rest. */
export const glyph = (slot: StrumSlot | string): string =>
  GLYPH[slot as StrumSlot] ?? (slot === 'B' ? 'B' : /^[1-6]$/.test(slot) ? slot : '·');
