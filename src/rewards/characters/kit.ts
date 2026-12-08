// The drawing kit for song characters: the figure format and the shapes and colors they share. A figure
// is 12 SVG parts in a 200 × 200 box, drawn in order, standing on a shadow at y ≈ 188 (the same format
// as the builds in rewards/builds.ts), so it can be built up one part at a time.
//
// People share one body: shoulders at y 76 (x 76–124), a neck and a round head centered at (100, 56),
// legs from about y 136 down to shoes at 186. The arm poses below put the hands where a figure needs
// them; `move` shifts a whole person sideways to make room for a pony, a mule or a rooster.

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
  BLUSH = '#f1948a',
  WHITE = '#fdfefe',
  EDGE = '#cfd8dc';

/** A soft shadow to stand on. */
export const shadow = '<ellipse cx="100" cy="188" rx="58" ry="8" fill="#000" opacity=".25"/>';

/** Two music notes floating beside the figure. */
export const notes = `<text x="148" y="56" font-size="24" fill="${GOLD}">♪</text><text x="36" y="50" font-size="20" fill="${GOLD}">♫</text>`;

/** Three music notes rising from (x, y). */
export const song = (x: number, y: number, color = GOLD) =>
  `<g fill="${color}"><text x="${x}" y="${y}" font-size="22">♪</text><text x="${x + 18}" y="${y - 18}" font-size="18">♫</text><text x="${x - 6}" y="${y - 34}" font-size="16">♪</text></g>`;

/** A color darkened (f < 1) or lightened toward white (f > 1). */
export function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  return (
    '#' +
    [n >> 16, (n >> 8) & 255, n & 255]
      .map((v) => Math.max(0, Math.min(255, Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1)))))
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

/** A puffy cloud of circles ([cx, cy, r] each) with a soft outline: wool, a chef's hat, a cloud, a beard. */
export function puff(circles: [number, number, number][], fill = WHITE, edge = EDGE): string {
  const ring = circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 2}"/>`).join('');
  const body = circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
  return `<g fill="${edge}">${ring}</g><g fill="${fill}">${body}</g>`;
}

/** A thick stroked path with a darker outline (a sleeve, a strap, a banjo neck). */
export const limb = (d: string, color: string, edge = shade(color, 0.75), w = 16) =>
  `<path d="${d}" stroke="${edge}" stroke-width="${w + 4}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

/** A neck and a round head of radius r, centered at (cx, y). */
export const head = (y = 56, skin = SKIN, cx = 100, r = 20) =>
  `<rect x="${cx - 7}" y="${y + r - 6}" width="14" height="8" fill="${skin}"/><circle cx="${cx}" cy="${y}" r="${r}" fill="${skin}"/>`;

export type Mouth = 'smile' | 'grin' | 'small' | 'o';
export interface FaceOptions {
  y?: number;
  cx?: number;
  mouth?: Mouth;
  /** Happy closed eyes (singing, playing, laughing). */
  closed?: boolean;
  blush?: string;
}

/** Dot eyes (or happy closed ones), rosy cheeks and a mouth, for a head centered at (cx, y). */
export function faceOf({ y = 56, cx = 100, mouth = 'smile', closed = false, blush = BLUSH }: FaceOptions = {}): string {
  const eye = (x: number) =>
    closed
      ? `<path d="M${x - 3.5} ${y + 1} q3.5 -4 7 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
      : `<circle cx="${x}" cy="${y}" r="2.6" fill="${INK}"/>`;
  const cheek = (x: number) => `<circle cx="${x}" cy="${y + 7}" r="3" fill="${blush}" opacity=".7"/>`;
  const line = (d: string) => `<path d="${d}" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  const mouths: Record<Mouth, string> = {
    smile: line(`M${cx - 7} ${y + 9} q7 6 14 0`),
    small: line(`M${cx - 4} ${y + 10} q4 3 8 0`),
    grin: `<path d="M${cx - 8} ${y + 8} q8 10 16 0 z" fill="#8e3b46" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`,
    o: `<ellipse cx="${cx}" cy="${y + 11}" rx="3.5" ry="4.5" fill="#8e3b46"/>`
  };
  return eye(cx - 7) + eye(cx + 7) + cheek(cx - 12) + cheek(cx + 12) + mouths[mouth];
}

/** The plain face: dot eyes, rosy cheeks and a smile. */
export const face = (y = 56, cx = 100): string => faceOf({ y, cx });

/** Arm poses for the right arm (the viewer's right), shoulder at (124, 84): shoulder, elbow, wrist. */
const POSES = {
  down: [124, 84, 134, 106, 132, 122],
  hip: [124, 84, 142, 104, 126, 120],
  up: [124, 84, 146, 74, 156, 52],
  out: [124, 84, 148, 98, 166, 92],
  front: [124, 84, 136, 106, 116, 116]
} as const;
export type Pose = keyof typeof POSES;
type Side = 'l' | 'r';

function joints(side: Side, pose: Pose): [number, number][] {
  const p = POSES[pose];
  return [0, 2, 4].map((i) => [side === 'l' ? 200 - p[i] : p[i], p[i + 1]]);
}

/** Where the hand of an arm in this pose is (a little past the wrist). */
export function hand(side: Side, pose: Pose): [number, number] {
  const [, [ex, ey], [wx, wy]] = joints(side, pose);
  const len = Math.hypot(wx - ex, wy - ey);
  return [Math.round((wx + ((wx - ex) / len) * 3) * 10) / 10, Math.round((wy + ((wy - ey) / len) * 3) * 10) / 10];
}

/** A hand at (x, y). */
export const handAt = (x: number, y: number, skin = SKIN) => `<circle cx="${x}" cy="${y}" r="7" fill="${skin}"/>`;

/** One arm in a sleeve of `color`, with its hand: `l` is the viewer's left, mirroring the poses. */
export const arm = (side: Side, pose: Pose, color: string, skin = SKIN) =>
  limb(
    'M' +
      joints(side, pose)
        .map((p) => p.join(' '))
        .join(' L'),
    color
  ) + handAt(...hand(side, pose), skin);

/** Both arms. */
export const arms = (left: Pose, right: Pose, color: string, skin = SKIN) =>
  arm('l', left, color, skin) + arm('r', right, color, skin);

/** Tall boots from y = top down to the floor. */
export const boots = (color: string, top = 170) =>
  `<rect x="76" y="${top}" width="20" height="${186 - top}" rx="4" fill="${color}"/><rect x="104" y="${top}" width="20" height="${186 - top}" rx="4" fill="${color}"/>`;

/** Low shoes, toes turned out. */
export const shoes = (color: string) =>
  `<path d="M74 174 h22 v12 h-28 q0 -8 6 -12z" fill="${color}"/><path d="M104 174 h22 q6 4 6 12 h-28z" fill="${color}"/>`;

/** A tunic, coat or shirt from the shoulders down to `bottom`, flaring out by `flare`. */
export const tunic = (color: string, bottom = 144, flare = 6) =>
  `<path d="M76 76 L124 76 L${124 + flare} ${bottom} L${76 - flare} ${bottom} z" fill="${color}"/>`;

/** Bands across a tunic of the same `bottom` and `flare`, starting at each of `ys`, h tall. */
export function tunicStripes(ys: number[], h: number, color: string, bottom = 144, flare = 6): string {
  const half = (y: number) => Math.round((24 + (flare * (y - 76)) / (bottom - 76)) * 10) / 10;
  return ys
    .map(
      (y) =>
        `<path d="M${100 - half(y)} ${y} H${100 + half(y)} L${100 + half(y + h)} ${y + h} H${100 - half(y + h)}z" fill="${color}"/>`
    )
    .join('');
}

/** Moves markup sideways (a whole person, to make room beside them). */
export const move = (dx: number, svg: string) => `<g transform="translate(${dx} 0)">${svg}</g>`;
