// The kit for the 3D toys: colors, and the pieces several toys share (a part, a person's head and face,
// a stage, a little guitar, music notes). Toys stand on y = 0, about 2 units tall, facing +z; a 2D
// figure's 200 × 200 box maps to it at about 87 px a unit, with x = 100 and the shadow (y = 188) at 0.
import { Group, Vector3, type Mesh, type Object3D } from 'three';
import { ball, box, cyl, dot, pair, ring } from './shapes';

export const INK = 0x14161c,
  GOLD = 0xf2c14e,
  SKIN = 0xf5cba7,
  RED = 0xe4572e,
  BLUE = 0x2e86ab,
  GREEN = 0x3bb273,
  GRAY = 0xaab7b8,
  DGRAY = 0x5d6d7e,
  WHITE = 0xecf0f1,
  SNOW = 0xfdfefe,
  LBLUE = 0x5dade2,
  PURPLE = 0x7d3c98,
  CRIMSON = 0xc0392b,
  BROWN = 0x4a2f1b,
  ORANGE = 0xd35400;
export const PI = Math.PI;

/** A part: its name (as in the 2D figure) and its pieces. */
export function part(name: string, ...pieces: Object3D[]): Group {
  const g = new Group();
  g.name = name;
  pieces.forEach((p) => g.add(p));
  return g;
}

/** A little guitar, standing up, its body at the origin. */
export function guitar(x: number, y: number, z: number, tilt: number, size = 1, color = ORANGE): Group {
  const g = new Group();
  g.add(
    ball(0.22, color, [0, 0, 0], [1, 1, 0.35]),
    ball(0.17, color, [0, 0.24, 0], [1, 1, 0.35]),
    cyl(0.06, 0.06, 0.02, INK, [0, 0.12, 0.08], [PI / 2, 0, 0]),
    box(0.07, 0.62, 0.04, 0x8e5b2f, [0, 0.62, 0.02]),
    box(0.11, 0.13, 0.05, INK, [0, 0.98, 0.02])
  );
  g.position.set(x, y, z);
  g.rotation.set(0, 0, tilt);
  g.scale.setScalar(size);
  return g;
}

/** A person's neck and head. */
export const head = () => part('Head', cyl(0.06, 0.06, 0.12, SKIN, [0, 1.3, 0]), ball(0.22, SKIN, [0, 1.52, 0]));
/** Dot eyes, rosy cheeks and a smile on that head, with anything else the face wears (`extra`). */
export const face = (name = 'Face', ...extra: Object3D[]) =>
  part(
    name,
    ...pair((s) => dot(0.03, INK, [s * 0.08, 1.56, 0.2])),
    ...pair((s) => dot(0.035, 0xf1948a, [s * 0.13, 1.48, 0.17], [1, 1, 0.5])),
    ring(0.06, 0.013, INK, [0, 1.47, 0.2], [0, 0, PI], PI),
    ...extra
  );
export const stage = () => part('Stage', cyl(0.75, 0.8, 0.08, 0x34495e, [0, 0.04, 0], undefined, 16));

export type Maker = () => Group[];

/** Music notes (a head and a stem each) floating at [x, y] points, behind the toy. */
export const music = (at: readonly (readonly [number, number])[], color = GOLD): Object3D[] =>
  at.flatMap(([x, y]) => [
    dot(0.05, color, [x, y, 0], [1.2, 0.9, 0.6]),
    box(0.012, 0.16, 0.012, color, [x + 0.05, y + 0.08, 0])
  ]);

type V3 = [number, number, number];

const UP = new Vector3(0, 1, 0);
/** Places a mesh halfway from a to b with its up axis pointing from a to b (a rod, a feather, an oar blade). */
export function aim<T extends Object3D>(mesh: T, a: V3, b: V3): T {
  const d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
  mesh.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  mesh.quaternion.setFromUnitVectors(UP, d);
  return mesh;
}

/** The distance from a to b. */
export const span = (a: V3, b: V3) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);

/** A rod (a thin six-sided cylinder) from point a to point b: an arm, a leg, an oar, a pole. */
export const rod = (a: V3, b: V3, r: number, color: number, sides = 6): Mesh =>
  aim(cyl(r, r, span(a, b), color, [0, 0, 0], undefined, sides), a, b);

/** An arm in a sleeve of `color` through its joints (shoulder, elbow, wrist), ending in a hand. */
export function arm(joints: V3[], color: number, hand = SKIN, r = 0.075): Object3D[] {
  const out: Object3D[] = [];
  joints.forEach((j, i) => {
    if (i) out.push(rod(joints[i - 1], j, r, color));
    if (i && i < joints.length - 1) out.push(dot(r, color, j));
  });
  out.push(dot(0.08, hand, joints[joints.length - 1]));
  return out;
}
