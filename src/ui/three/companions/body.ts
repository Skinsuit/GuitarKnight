// The toy body that people share, for the companions' toys: shoes, legs and a torso up to the shoulders
// at y ≈ 1.29 (arms hang from about (±0.3, 1.2), see the kit's `arm` and the poses below), the kit's
// head, and a face with a choice of mouth; gowns, hair and hats. Also small helpers for placing pieces
// along a line.
import type { Group, Object3D } from 'three';
import { ball, box, cyl, dot, pair, ring } from '../shapes';
import { INK, PI, SKIN, aim, arm, part, span } from '../toyKit';

export type V3 = [number, number, number];

export const BLUSH = 0xf1948a,
  MOUTH = 0x8e3b46;

/** Moves parts sideways by dx and up (or down) by dy. */
export function shift(dx: number, dy: number, ...parts: Group[]): Group[] {
  for (const p of parts) p.position.set(p.position.x + dx, p.position.y + dy, p.position.z);
  return parts;
}

/** A small arc (a smile, a closed eye, a brow) with few segments. */
export const arc = (r: number, tube: number, color: number, pos: V3, rot: V3, length = PI) =>
  ring(r, tube, color, pos, rot, length, [4, 8]);

export type Mouth = 'smile' | 'small' | 'grin' | 'o' | 'none';

/** A face on the kit's head: dot eyes (or happy closed ones), rosy cheeks and a mouth, and anything else it wears. */
export function face(mouth: Mouth = 'smile', closed = false, ...extra: Object3D[]): Group {
  const eyes = closed
    ? pair((s) => arc(0.035, 0.011, INK, [s * 0.08, 1.55, 0.2], [0, 0, 0]))
    : pair((s) => dot(0.03, INK, [s * 0.08, 1.56, 0.2]));
  const mouths = {
    smile: arc(0.06, 0.013, INK, [0, 1.47, 0.2], [0, 0, PI]),
    small: arc(0.04, 0.012, INK, [0, 1.46, 0.205], [0, 0, PI]),
    grin: dot(0.075, MOUTH, [0, 1.425, 0.18], [1.15, 0.55, 0.45]),
    o: dot(0.04, MOUTH, [0, 1.43, 0.2], [1, 1.25, 0.5])
  };
  return part(
    'Face',
    ...eyes,
    ...pair((s) => dot(0.035, BLUSH, [s * 0.13, 1.48, 0.17], [1, 1, 0.5])),
    ...(mouth === 'none' ? [] : [mouths[mouth]]),
    ...extra
  );
}

/** The kit's neck and head in another skin (a clown's white, a snowman's snow). */
export const headIn = (skin = SKIN) =>
  part('Head', cyl(0.06, 0.06, 0.12, skin, [0, 1.3, 0]), ball(0.22, skin, [0, 1.52, 0]));

/** A box from a to b (its length along a → b), w wide and d deep: a banjo neck, a flag's edge. */
export const plank = (w: number, d: number, color: number, a: V3, b: V3) =>
  aim(box(w, span(a, b), d, color, [0, 0, 0]), a, b);

/** The point t of the way from a to b. */
export const lerp = (a: V3, b: V3, t: number): V3 => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as V3;

/** Two shoes (or boots, h tall) on the stage. */
export const shoes = (color: number, h = 0.12, z = 0.04) =>
  pair((s) => box(0.18, h, 0.28, color, [s * 0.12, 0.08 + h / 2, z]));
/** Two legs from y0 up to y1. */
export const legs = (color: number, y0: number, y1: number, r = 0.09) =>
  pair((s) => cyl(r, r, y1 - y0, color, [s * 0.12, (y0 + y1) / 2, 0]));
/** A torso up to the shoulders (y 1.29), from `bottom`. */
export const torso = (color: number, bottom = 0.61, w = 0.52, d = 0.32) =>
  box(w, 1.29 - bottom, d, color, [0, (1.29 + bottom) / 2, 0]);
/** Straps on the front and back of a torso (suspenders, a vest's edges), x apart from the middle. */
export const straps = (color: number, x = 0.15, w = 0.05, bottom = 0.61) =>
  [0.165, -0.165].flatMap((z) =>
    pair((s) => box(w, 1.29 - bottom, 0.02, color, [s * x, (1.29 + bottom) / 2, z + Math.sign(z) * 0.005]))
  );

/**
 * Arm poses, as the right arm's joints (shoulder, elbow, hand); the left arm is the mirror image.
 * down: hanging; hip: hand on the hip; chest: hands meeting in front of the chest; front: holding
 * something at the waist; raise: waving up high; out: holding something out to the side.
 */
const POSES = {
  down: [
    [0.3, 1.2, 0],
    [0.36, 0.95, 0.04],
    [0.36, 0.74, 0.08]
  ],
  hip: [
    [0.3, 1.2, 0],
    [0.46, 0.97, 0],
    [0.3, 0.8, 0.08]
  ],
  chest: [
    [0.3, 1.2, 0],
    [0.38, 0.96, 0.14],
    [0.08, 1.02, 0.3]
  ],
  front: [
    [0.3, 1.2, 0],
    [0.38, 0.96, 0.12],
    [0.22, 0.86, 0.32]
  ],
  raise: [
    [0.3, 1.2, 0],
    [0.5, 1.34, 0.02],
    [0.6, 1.62, 0.04]
  ],
  out: [
    [0.3, 1.2, 0],
    [0.55, 1.03, 0.05],
    [0.8, 1.12, 0.05]
  ]
} satisfies Record<string, V3[]>;
export type Pose = keyof typeof POSES;

/** A pose's joints for the right (s = 1) or left (s = -1) arm. */
export const pose = (p: Pose, s: 1 | -1): V3[] => POSES[p].map(([x, y, z]) => [s * x, y, z]);
/** Where a pose puts the hand. */
export const handOf = (p: Pose, s: 1 | -1): V3 => pose(p, s)[2];
/** Both arms, in sleeves of one color. */
export const arms = (left: Pose, right: Pose, sleeve: number, hand = SKIN, r?: number) => [
  ...arm(pose(left, -1), sleeve, hand, r),
  ...arm(pose(right, 1), sleeve, hand, r)
];

/** A long skirt or gown, flaring from `top` (at the waist) down to the hem. */
export const gown = (color: number, top = 0.95, hem = 0.1, rTop = 0.24, rBottom = 0.52) =>
  cyl(rTop, rBottom, top - hem, color, [0, (top + hem) / 2, 0], undefined, 14);

/** Hair over the top and back of the kit's head, leaving the face clear. */
export const hairCap = (color: number) => ball(0.24, color, [0, 1.58, -0.06]);

/** A hat: a brim of radius `brim` at height y and a crown on it (rTop, rBottom, h). */
export const brimHat = (
  color: number,
  y: number,
  brim: number,
  rTop: number,
  rBottom: number,
  h: number,
  band?: number
) => [
  cyl(brim, brim, 0.03, color, [0, y, 0], undefined, 14),
  cyl(rTop, rBottom, h, color, [0, y + h / 2, 0], undefined, 12),
  ...(band === undefined ? [] : [cyl(rBottom + 0.005, rBottom + 0.005, 0.05, band, [0, y + 0.04, 0], undefined, 12)])
];
