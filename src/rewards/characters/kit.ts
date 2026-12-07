// The drawing kit for song characters: the figure format and the shapes and colors they share. A figure
// is 12 SVG parts in a 200 × 200 box, drawn in order, standing on a shadow at y ≈ 188 (the same format
// as the builds in rewards/builds.ts), so it can be built up one part at a time.

/** A buildable figure: a name, and its parts as [part name, SVG markup] in drawing order. */
export interface Figure {
  name: string;
  emoji: string;
  about?: string;
  /** The built-in song this character is the companion of (its id), if it belongs to one. */
  song?: string;
  parts: [string, string][];
}

export const SKIN = '#f5cba7',
  INK = '#14161c',
  GOLD = '#f2c14e',
  BLUSH = '#f1948a';

/** A soft shadow to stand on. */
export const shadow = '<ellipse cx="100" cy="188" rx="58" ry="8" fill="#000" opacity=".25"/>';

/** Dot eyes, rosy cheeks and a smile, for a head centered at (cx, y − 0). */
export const face = (y = 56, cx = 100): string =>
  `<circle cx="${cx - 7}" cy="${y}" r="2.6" fill="${INK}"/><circle cx="${cx + 7}" cy="${y}" r="2.6" fill="${INK}"/><circle cx="${cx - 12}" cy="${y + 7}" r="3" fill="${BLUSH}" opacity=".7"/><circle cx="${cx + 12}" cy="${y + 7}" r="3" fill="${BLUSH}" opacity=".7"/><path d="M${cx - 7} ${y + 9} q7 6 14 0" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;

/** Two music notes floating beside the figure. */
export const notes = `<text x="148" y="56" font-size="24" fill="${GOLD}">♪</text><text x="36" y="50" font-size="20" fill="${GOLD}">♫</text>`;
