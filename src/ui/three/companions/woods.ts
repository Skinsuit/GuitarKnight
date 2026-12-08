// The Whispering Woods' companions as 3D toys: the same 12 parts, in the same order, as their 2D figures
// in rewards/characters/woods.ts. People share the toy body (shoes, legs, a torso up to the shoulders at
// y ≈ 1.29, arms from about (±0.3, 1.2), the kit's head and face).
import type { Group } from 'three';
import { ball, box, cone, cyl, dot, gem, pair, ring, star } from '../shapes';
import { GOLD, INK, PI, SKIN, SNOW, aim, arm, head, music, part, rod, span, stage, type Maker } from '../toyKit';

type V3 = [number, number, number];

const BLUSH = 0xf1948a,
  MOUTH = 0x8e3b46,
  RED = 0xc0392b,
  IVORY = 0xf4ecd8,
  TAN = 0xe3cf9e;

/** Moves parts up (or down) by dy, or sideways by dx. */
function shift(dx: number, dy: number, ...parts: Group[]): Group[] {
  for (const p of parts) p.position.set(p.position.x + dx, p.position.y + dy, p.position.z);
  return parts;
}

/** A small arc (a smile, a closed eye) with few segments. */
const arc = (r: number, tube: number, color: number, pos: V3, rot: V3, length = PI) =>
  ring(r, tube, color, pos, rot, length, [4, 8]);

/** A face on the kit's head: dot eyes (or happy closed ones), rosy cheeks and a smile, grin or "o". */
function face(mouth: 'smile' | 'grin' | 'o' | 'none' = 'smile', closed = false): Group {
  const eyes = closed
    ? pair((s) => arc(0.035, 0.011, INK, [s * 0.08, 1.55, 0.2], [0, 0, 0]))
    : pair((s) => dot(0.03, INK, [s * 0.08, 1.56, 0.2]));
  const mouths = {
    smile: arc(0.06, 0.013, INK, [0, 1.47, 0.2], [0, 0, PI]),
    grin: dot(0.075, MOUTH, [0, 1.425, 0.18], [1.15, 0.55, 0.45]),
    o: dot(0.04, MOUTH, [0, 1.43, 0.2], [1, 1.25, 0.5])
  };
  return part(
    'Face',
    ...eyes,
    ...pair((s) => dot(0.035, BLUSH, [s * 0.13, 1.48, 0.17], [1, 1, 0.5])),
    ...(mouth === 'none' ? [] : [mouths[mouth]])
  );
}

/** A box from a to b (its length along a → b), w wide and d deep: a banjo neck, a flag's edge. */
const plank = (w: number, d: number, color: number, a: V3, b: V3) => aim(box(w, span(a, b), d, color, [0, 0, 0]), a, b);

/** The point t of the way from a to b. */
const lerp = (a: V3, b: V3, t: number): V3 => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as V3;

/** Two shoes (or boots, h tall) on the stage. */
const shoes = (color: number, h = 0.12, z = 0.04) =>
  pair((s) => box(0.18, h, 0.28, color, [s * 0.12, 0.08 + h / 2, z]));
/** Two legs from y0 up to y1. */
const legs = (color: number, y0: number, y1: number, r = 0.09) =>
  pair((s) => cyl(r, r, y1 - y0, color, [s * 0.12, (y0 + y1) / 2, 0]));
/** A torso up to the shoulders (y 1.29), from `bottom`. */
const torso = (color: number, bottom = 0.61, w = 0.52, d = 0.32) =>
  box(w, 1.29 - bottom, d, color, [0, (1.29 + bottom) / 2, 0]);
/** Straps on the front and back of a torso (suspenders, a vest's edges), x apart from the middle. */
const straps = (color: number, x = 0.15, w = 0.05, bottom = 0.61) =>
  [0.165, -0.165].flatMap((z) =>
    pair((s) => box(w, 1.29 - bottom, 0.02, color, [s * x, (1.29 + bottom) / 2, z + Math.sign(z) * 0.005]))
  );

export const WOODS_TOYS: Record<string, Maker> = {
  yankeeDoodle: () => {
    const PONY = 0xa0652f,
      PONY_DARK = 0x7a4a22,
      MANE = 0x4a2c14,
      COAT = 0x2e4a8b,
      BOOT = 0x2c1e14;
    const muzzle: V3 = [-0.79, 0.93, 0];
    return [
      stage(),
      part(
        'Pony legs',
        ...[-0.28, 0.38].flatMap((x) => pair((s) => cyl(0.055, 0.055, 0.42, PONY_DARK, [x, 0.29, s * 0.13]))),
        ...[-0.28, 0.38].flatMap((x) => pair((s) => box(0.13, 0.08, 0.13, 0x2e2622, [x, 0.12, s * 0.13])))
      ),
      part(
        'Pony',
        ball(0.25, PONY, [0.05, 0.64, 0], [2.1, 1, 1.15]),
        rod([-0.3, 0.72, 0], [-0.52, 1.16, 0], 0.12, PONY, 8)
      ),
      part(
        'Mane and tail',
        rod([-0.43, 1.28, 0], [-0.17, 0.86, 0], 0.06, MANE),
        ...[0.2, 0.5, 0.8].map((t) => dot(0.07, MANE, lerp([-0.45, 1.27, 0], [-0.19, 0.86, 0], t))),
        aim(ball(0.08, MANE, [0, 0, 0], [1, 3.2, 0.8]), [0.54, 0.8, 0], [0.76, 0.3, 0])
      ),
      part(
        'Pony’s head',
        ball(0.13, PONY, [-0.66, 1.08, 0], [1, 1.55, 1], [0, 0, -0.75]),
        dot(0.1, 0xc8925a, muzzle, [1.1, 0.9, 1]),
        ...pair((s) => cone(0.05, 0.16, PONY, [-0.52, 1.34, s * 0.07], [0, 0, -0.3])),
        ...pair((s) => dot(0.028, INK, [-0.62, 1.15, s * 0.115])),
        ...pair((s) => dot(0.032, BLUSH, [-0.7, 1.01, s * 0.12], [1, 1, 0.5])),
        ...pair((s) => dot(0.018, INK, [-0.87, 0.95, s * 0.04]))
      ),
      part(
        'Saddle',
        box(0.5, 0.05, 0.6, RED, [0.04, 0.9, 0]),
        ...pair((s) => box(0.5, 0.28, 0.03, RED, [0.04, 0.76, s * 0.3])),
        ...pair((s) => box(0.52, 0.035, 0.035, GOLD, [0.04, 0.62, s * 0.3])),
        box(0.36, 0.09, 0.34, 0x5a3618, [0.04, 0.95, 0])
      ),
      part(
        'Riding boots',
        ...pair((s) => rod([0.02, 0.97, s * 0.14], [0, 0.76, s * 0.33], 0.075, TAN)),
        ...pair((s) => cyl(0.08, 0.08, 0.26, BOOT, [0, 0.64, s * 0.33])),
        ...pair((s) => cyl(0.085, 0.085, 0.05, 0x8b5a2b, [0, 0.76, s * 0.33])),
        ...pair((s) => box(0.2, 0.07, 0.11, BOOT, [-0.05, 0.5, s * 0.33]))
      ),
      part(
        'Blue coat',
        box(0.46, 0.5, 0.28, COAT, [0, 1.11, 0]),
        box(0.14, 0.46, 0.02, 0xf4ecd8, [0, 1.12, 0.145]),
        ...[1.24, 1.12, 1.0].map((y) => dot(0.022, GOLD, [0, y, 0.16])),
        ...arm(
          [
            [-0.26, 1.3, 0],
            [-0.37, 1.05, 0.1],
            [-0.5, 1.03, 0.15]
          ],
          COAT
        ),
        rod([-0.52, 1.03, 0.15], [muzzle[0] + 0.02, muzzle[1], 0.06], 0.012, 0x5a3618),
        ...arm(
          [
            [0.26, 1.3, 0],
            [0.41, 1.33, 0.04],
            [0.49, 1.57, 0.04]
          ],
          COAT
        )
      ),
      ...shift(0, 0.07, head(), face('grin')),
      part(
        'Tricorn hat',
        cyl(0.34, 0.3, 0.09, 0x2c2c34, [0, 1.8, 0], undefined, 3),
        cyl(0.345, 0.345, 0.025, GOLD, [0, 1.84, 0], undefined, 3),
        ball(0.18, 0x2c2c34, [0, 1.86, 0], [1, 0.6, 1])
      ),
      part(
        'Feather',
        aim(ball(0.07, SNOW, [0, 0, 0], [1, 4.2, 0.3]), [-0.16, 1.85, 0.06], [-0.62, 2.12, 0.06]),
        rod([-0.18, 1.86, 0.08], [-0.58, 2.1, 0.08], 0.01, 0xcfd8dc)
      )
    ];
  },

  buttermilkFly: () => {
    const JUG = 0xe8dcc4,
      JUG_EDGE = 0xc8b89a,
      CREAM = 0xfffdf5,
      WING = 0xd6eaf8,
      VEIN = 0x85b8d9,
      BODY = 0x3d566e;
    // The wings: [x, y, rx, ry, tilt] for the left side; the right mirrors them.
    const wings = [
      [-0.345, 1.29, 0.345, 0.17, -0.52],
      [-0.276, 1.01, 0.23, 0.115, -0.17]
    ] as const;
    return [
      stage(),
      part(
        'Buttermilk jug',
        ball(0.34, JUG, [0, 0.38, 0], [1, 0.88, 1]),
        cyl(0.16, 0.16, 0.18, JUG, [0, 0.66, 0], undefined, 12),
        cyl(0.18, 0.18, 0.04, JUG_EDGE, [0, 0.75, 0], undefined, 12),
        cyl(0.35, 0.35, 0.05, 0x5d8aa8, [0, 0.34, 0], undefined, 16),
        ring(0.13, 0.03, JUG_EDGE, [0.33, 0.44, 0], [0, 0, -PI / 2], PI, [4, 8])
      ),
      part(
        'Buttermilk',
        cyl(0.15, 0.15, 0.03, CREAM, [0, 0.765, 0], undefined, 12),
        ...[-0.08, 0.02, 0.1].map((x, k) => dot(0.035, CREAM, [x, 0.7 - k * 0.02, 0.16], [1, 1.6, 0.6])),
        dot(0.03, CREAM, [-0.26, 0.86, 0.1]),
        dot(0.025, CREAM, [0.28, 0.9, 0.05])
      ),
      part(
        'Wings',
        ...wings.flatMap(([x, y, rx, ry, tilt]) =>
          pair((s) => (rx > 0.3 ? ball : dot)(rx, WING, [s * -x, y, -0.12], [1, ry / rx, 0.08], [0, 0, s * -tilt]))
        )
      ),
      part(
        'Wing veins',
        ...wings.flatMap(([x, y, rx, , tilt]) =>
          [0.35, 0.8].flatMap((t) =>
            pair((s) => {
              const tip: V3 = [s * -(x - Math.cos(tilt) * rx * t), y - Math.sin(tilt) * rx * t, -0.09];
              return rod([s * 0.04, y - 0.12, -0.09], tip, 0.008, VEIN, 4);
            })
          )
        )
      ),
      part(
        'Legs',
        ...pair((s) => rod([s * 0.12, 0.85, 0.08], [s * 0.24, 0.79, 0.12], 0.02, INK, 4)),
        ...pair((s) => rod([s * 0.24, 0.79, 0.12], [s * 0.2, 0.77, 0.16], 0.02, INK, 4)),
        ...pair((s) => rod([s * 0.05, 0.75, 0.12], [s * 0.08, 0.76, 0.2], 0.02, INK, 4)),
        ...pair((s) => rod([s * 0.12, 1.08, 0.05], [s * 0.29, 1.1, 0.1], 0.02, INK, 4)),
        ...pair((s) => rod([s * 0.29, 1.1, 0.1], [s * 0.37, 1.25, 0.12], 0.02, INK, 4))
      ),
      part(
        'Tummy',
        ball(0.2, BODY, [0, 0.95, 0], [1, 0.88, 0.95]),
        cyl(0.198, 0.198, 0.04, 0x7f9bb5, [0, 1.0, 0], undefined, 12),
        cyl(0.19, 0.19, 0.04, 0x7f9bb5, [0, 0.88, 0], undefined, 12)
      ),
      part('Chest', ball(0.16, 0x2c3e50, [0, 1.13, 0], [1, 0.75, 0.9])),
      part('Head', ball(0.21, BODY, [0, 1.36, 0])),
      part(
        'Big eyes',
        ...pair((s) => gem(0.09, SNOW, [s * 0.1, 1.39, 0.15])),
        ...pair((s) => dot(0.055, INK, [s * 0.1, 1.38, 0.225], [1, 1, 0.5])),
        ...pair((s) => dot(0.018, SNOW, [s * 0.08, 1.41, 0.255]))
      ),
      part(
        'Smile',
        ...pair((s) => dot(0.035, BLUSH, [s * 0.14, 1.28, 0.145], [1, 1, 0.5])),
        arc(0.05, 0.012, SNOW, [0, 1.28, 0.2], [0, 0, PI])
      ),
      part(
        'Antennae',
        ...pair((s) => rod([s * 0.07, 1.53, 0.05], [s * 0.14, 1.68, 0.05], 0.015, INK, 4)),
        ...pair((s) => rod([s * 0.14, 1.68, 0.05], [s * 0.23, 1.77, 0.04], 0.015, INK, 4)),
        ...pair((s) => dot(0.045, 0xf39c12, [s * 0.23, 1.77, 0.04]))
      )
    ];
  },

  banjoPicker: () => {
    const SHIRT = RED,
      PLAID = 0x7b241c,
      NECK = 0x6e4420,
      pot: V3 = [0.16, 0.8, 0.28],
      nut: V3 = [-0.6, 1.34, 0.27];
    return [
      stage(),
      part('Boots', ...shoes(0x5a3a22, 0.16)),
      part('Trousers', ...legs(0x4a6fa5, 0.22, 0.64)),
      part(
        'Plaid shirt',
        torso(SHIRT, 0.6),
        ...[0.165, -0.165].flatMap((z) => [
          ...[-0.17, 0, 0.17].map((x) => box(0.035, 0.69, 0.012, PLAID, [x, 0.945, z])),
          ...[1.08, 0.84].map((y) => box(0.52, 0.035, 0.012, PLAID, [0, y, z]))
        ])
      ),
      part(
        'Suspenders',
        ...straps(0x3e2723, 0.15, 0.05, 0.6),
        ...pair((s) => dot(0.022, GOLD, [s * 0.15, 0.68, 0.18]))
      ),
      part(
        'Banjo neck',
        plank(0.07, 0.04, NECK, pot, nut),
        plank(0.13, 0.05, 0x4a2c14, nut, lerp(pot, nut, 1.22)),
        ...[0.04, 0.12].flatMap((t) => {
          const [x, y, z] = lerp(nut, lerp(pot, nut, 1.22), t + 0.25);
          return pair((s) => dot(0.022, SNOW, [x + s * 0.05, y + s * 0.04, z + 0.02]));
        })
      ),
      part(
        'Banjo',
        cyl(0.24, 0.24, 0.08, 0xaab4bc, pot, [PI / 2, 0, 0], 16),
        cyl(0.2, 0.2, 0.09, 0xf8f4ea, [pot[0], pot[1], pot[2] + 0.01], [PI / 2, 0, 0], 16),
        box(0.13, 0.035, 0.02, NECK, [pot[0], pot[1] - 0.02, 0.34]),
        box(0.04, 0.14, 0.02, 0x7f8c8d, [pot[0] + 0.01, pot[1] - 0.13, 0.335]),
        ...[-0.02, 0.02].map((dx) =>
          rod([pot[0] + dx, pot[1] - 0.08, 0.345], [nut[0] + dx, nut[1], 0.3], 0.005, 0xb3b6b7, 4)
        )
      ),
      part(
        'Arms',
        ...arm(
          [
            [-0.3, 1.2, 0],
            [-0.44, 0.97, 0.18],
            [-0.44, 1.22, 0.29]
          ],
          SHIRT
        ),
        ...arm(
          [
            [0.3, 1.2, 0],
            [0.42, 0.96, 0.14],
            [0.26, 0.86, 0.37]
          ],
          SHIRT
        )
      ),
      head(),
      face('grin'),
      part(
        'Straw boater',
        cyl(0.34, 0.34, 0.03, 0xe9c46a, [0, 1.76, 0], undefined, 16),
        cyl(0.21, 0.21, 0.18, 0xf4d58d, [0, 1.86, 0], undefined, 16),
        cyl(0.215, 0.215, 0.06, RED, [0, 1.81, 0], undefined, 16)
      ),
      part(
        'Song',
        ...music([
          [0.62, 1.45],
          [0.82, 1.66],
          [0.58, 1.86]
        ])
      )
    ];
  },

  boatman: () => {
    const SWEATER = 0x2e4a8b,
      HULL = RED,
      RIM = 0x7b241c,
      OAR = 0xb9770e;
    // the hull: a box with a pointed bow and stern (squares turned 45°)
    const hull = (h: number, y: number, color: number, grow = 0) => [
      box(0.76 + grow, h, 1.1, color, [0, y, 0]),
      ...[1, -1].map((s) => box(0.54 + grow, h, 0.54 + grow, color, [0, y, s * 0.55], [0, PI / 4, 0]))
    ];
    const water = cyl(1, 1, 0.1, 0x5dade2, [0, 0.05, 0], undefined, 16);
    water.scale.set(1.15, 1, 1.05);
    const hand = (s: number): V3 => [s * 0.2, 0.88, 0.34];
    const blade = (s: number): [V3, V3] => [
      [s * 0.93, 0.22, 0.02],
      [s * 1.12, 0.02, -0.06]
    ];
    return [
      part('River', water),
      part('Oars', ...pair((s) => rod([s * 0.15, 0.9, 0.36], blade(s)[0], 0.025, OAR))),
      part('Sweater', torso(SWEATER, 0.5, 0.5, 0.3)),
      part('Stripes', ...[1.11, 0.93, 0.75].map((y) => box(0.52, 0.08, 0.32, SNOW, [0, y, 0]))),
      part(
        'Rowboat',
        ...hull(0.4, 0.34, HULL),
        box(0.7, 0.02, 1.0, 0xa0522d, [0, 0.55, 0]),
        ...pair((s) => box(0.05, 0.06, 1.1, RIM, [s * 0.38, 0.57, 0])),
        ...[1, -1].flatMap((f) => pair((s) => rod([s * 0.38, 0.57, f * 0.55], [0, 0.57, f * 0.93], 0.03, RIM, 4)))
      ),
      part('Boat stripe', ...hull(0.05, 0.36, SNOW, 0.02)),
      part('Arms', ...[-1, 1].flatMap((s) => arm([[s * 0.3, 1.2, 0], [s * 0.42, 0.97, 0.12], hand(s)], SWEATER))),
      head(),
      face('grin'),
      part(
        'Knit cap',
        cyl(0.235, 0.235, 0.08, 0xba4a00, [0, 1.66, 0], undefined, 12),
        cyl(0.11, 0.22, 0.2, 0xe67e22, [0, 1.79, 0], undefined, 12),
        ball(0.11, 0xe67e22, [0, 1.89, 0], [1, 0.5, 1]),
        gem(0.07, SNOW, [0, 1.97, 0])
      ),
      part('Oar blades', ...pair((s) => aim(ball(0.1, 0xd68910, [0, 0, 0], [0.9, 1.6, 0.25]), ...blade(s)))),
      part(
        'Ripples',
        ...(
          [
            [-1.0, 0.45],
            [0.95, 0.5],
            [-0.3, 0.92],
            [0.35, 0.88]
          ] as const
        ).map(([x, z]) => dot(0.08, SNOW, [x, 0.1, z], [1.6, 0.12, 0.5]))
      )
    ];
  },

  flagBearer: () => {
    const JACKET = 0x1f3a93,
      POLE: [number, number] = [0.46, 0.08];
    // the flag waves: each stripe in two halves, turned a little toward and away from the front
    const halves = [
      [0.635, 0.3],
      [0.945, -0.3]
    ] as const;
    const onFlag = (x: number, y: number, front: number): V3 => [x, y, 0.08 - (x - 0.635) * Math.tan(0.3) + front];
    return [
      stage(),
      part('Buckled shoes', ...shoes(0x1c1c22), ...pair((s) => box(0.08, 0.06, 0.02, GOLD, [s * 0.12, 0.16, 0.19]))),
      part('Stockings', ...legs(SNOW, 0.2, 0.5, 0.085)),
      part('Breeches', ...legs(TAN, 0.49, 0.67, 0.095)),
      part(
        'Blue jacket',
        torso(JACKET),
        box(0.54, 0.09, 0.34, RED, [0, 0.65, 0]),
        ...[1.17, 0.76].flatMap((y) => pair((s) => dot(0.022, GOLD, [s * 0.09, y, 0.17])))
      ),
      part(
        'Cross belts',
        ...[0.17, -0.17].flatMap((z) => pair((s) => box(0.06, 0.8, 0.02, SNOW, [0, 0.95, z], [0, 0, s * 0.65]))),
        dot(0.06, GOLD, [0, 0.95, 0.185], [1, 1, 0.5])
      ),
      part(
        'Flagpole',
        cyl(0.025, 0.025, 1.92, 0x8b5a2b, [POLE[0], 1.04, POLE[1]], undefined, 6),
        dot(0.05, GOLD, [POLE[0], 2.03, POLE[1]])
      ),
      part(
        'Arms',
        ...arm(
          [
            [-0.3, 1.2, 0],
            [-0.22, 0.88, 0.2],
            [0.43, 0.8, 0.13]
          ],
          JACKET
        ),
        ...arm(
          [
            [0.3, 1.2, 0],
            [0.5, 0.98, 0.06],
            [0.43, 1.24, 0.12]
          ],
          JACKET
        )
      ),
      head(),
      face('grin'),
      part(
        'Shako',
        cyl(0.21, 0.19, 0.32, 0x1c2833, [0, 1.82, 0], undefined, 12),
        cyl(0.215, 0.215, 0.04, GOLD, [0, 1.96, 0], undefined, 12),
        dot(0.06, GOLD, [0, 1.82, 0.2], [1, 1, 0.4]),
        ball(0.16, 0x0b0f14, [0, 1.67, 0.13], [1, 0.18, 0.8]),
        ball(0.06, RED, [0, 2.08, 0], [1, 1.6, 1])
      ),
      part(
        'Flag',
        ...[0, 1, 2, 3, 4, 5, 6].flatMap((i) =>
          halves.map(([x, turn]) =>
            box(0.315, 0.058, 0.02, i % 2 ? SNOW : RED, [x, 1.96 - i * 0.057, 0.08], [0, turn, 0])
          )
        ),
        box(0.29, 0.23, 0.045, JACKET, onFlag(0.63, 1.875, 0), [0, 0.3, 0]),
        ...[0, 1, 2].flatMap((r) =>
          [0, 1, 2].map((c) => dot(0.018, SNOW, onFlag(0.55 + c * 0.08, 1.95 - r * 0.07, 0.025)))
        )
      )
    ];
  },

  cowboy: () => {
    const SHIRT = 0x85c1e9,
      VEST = 0x8b5a2b,
      HAT = 0xc8a165,
      BRIM = 0xb07d48,
      ROPE = 0xd4a259;
    const loop = ring(0.25, 0.022, ROPE, [0.86, 1.5, 0.05], [0, 0.4, 0]);
    loop.scale.set(1, 1.25, 1);
    return [
      part(
        'Valley',
        cyl(0.85, 0.9, 0.08, 0x8bb85a, [0, 0.04, 0], undefined, 16),
        ring(0.7, 0.025, 0xb03a2e, [0, 0.085, 0], [PI / 2, 0, 0], PI, [4, 12])
      ),
      part(
        'Boots and spurs',
        ...shoes(0x8b4513, 0.24, 0.03),
        ...pair((s) => box(0.185, 0.02, 0.285, 0xd4a259, [s * 0.12, 0.28, 0.03])),
        ...pair((s) => dot(0.045, 0xbdc3c7, [s * 0.22, 0.13, -0.06]))
      ),
      part('Jeans', ...legs(0x3b5b8c, 0.3, 0.64)),
      part('Shirt', torso(SHIRT)),
      part(
        'Vest',
        ...pair((s) => box(0.2, 0.68, 0.02, VEST, [s * 0.15, 0.95, 0.165])),
        box(0.53, 0.68, 0.02, VEST, [0, 0.95, -0.165]),
        ...pair((s) => box(0.02, 0.68, 0.33, VEST, [s * 0.265, 0.95, 0]))
      ),
      part(
        'Belt buckle',
        box(0.54, 0.07, 0.34, 0x5a3618, [0, 0.64, 0]),
        ball(0.07, GOLD, [0, 0.64, 0.17], [1.2, 0.85, 0.35])
      ),
      part(
        'Bandana',
        cyl(0.085, 0.1, 0.07, RED, [0, 1.29, 0], undefined, 8),
        cone(0.13, 0.2, RED, [0, 1.2, 0.17], [PI, 0, 0], 3),
        ...(
          [
            [-0.03, 1.25],
            [0.03, 1.25],
            [0, 1.19]
          ] as const
        ).map(([x, y]) => dot(0.014, SNOW, [x, y, 0.23 - (1.3 - y) * 0.3]))
      ),
      part(
        'Arms',
        ...arm(
          [
            [-0.3, 1.2, 0],
            [-0.46, 0.97, 0],
            [-0.3, 0.78, 0.08]
          ],
          SHIRT
        ),
        ...arm(
          [
            [0.3, 1.2, 0],
            [0.55, 1.03, 0.05],
            [0.8, 1.12, 0.05]
          ],
          SHIRT
        )
      ),
      head(),
      face('grin'),
      part(
        'Cowboy hat',
        ball(0.4, BRIM, [0, 1.75, 0], [1, 0.12, 0.85]),
        ...pair((s) => dot(0.12, BRIM, [s * 0.33, 1.8, 0], [0.6, 0.35, 2.2], [0, 0, s * 0.7])),
        cyl(0.16, 0.2, 0.24, HAT, [0, 1.88, 0], undefined, 12),
        cyl(0.205, 0.205, 0.05, 0x6e4b2a, [0, 1.79, 0], undefined, 12),
        ball(0.16, HAT, [0, 2.0, 0], [1, 0.3, 1])
      ),
      part(
        'Lasso',
        loop,
        ...(
          [
            [0.82, 1.19, 0.05],
            [0.98, 0.82, 0.05],
            [0.8, 0.45, 0.05],
            [0.74, 0.27, 0.05],
            [0.9, 0.12, 0.05]
          ] as V3[]
        ).flatMap((p, i, all) => (i ? [rod(all[i - 1], p, 0.022, ROPE), dot(0.022, ROPE, p)] : []))
      )
    ];
  },

  prospector: () => {
    const MULE = 0x8d7b6a,
      SHIRT = RED,
      BEARD = 0xe5e7e9,
      mx = 0.6;
    const person = (...parts: Group[]) => shift(-0.18, 0, ...parts);
    return [
      part(
        'Canyon',
        cyl(0.95, 1.0, 0.08, 0xd68a4c, [0, 0.04, 0], undefined, 16),
        gem(0.2, 0xa04000, [-0.72, 0.12, -0.15], [1.2, 0.8, 1])
      ),
      part(
        'Mule',
        ...[mx - 0.24, mx + 0.25].flatMap((x) =>
          pair((s) => cyl(0.05, 0.05, 0.62, 0x6f5f50, [x, 0.38, s * 0.11], undefined, 6))
        ),
        ball(0.25, MULE, [mx, 0.74, -0.03], [1.55, 0.92, 0.95]),
        rod([mx + 0.26, 0.82, -0.03], [mx + 0.33, 1.12, 0.02], 0.09, MULE, 8),
        ball(0.12, MULE, [mx + 0.33, 1.2, 0.05], [0.95, 1.35, 1.1]),
        dot(0.09, 0xb8a898, [mx + 0.35, 1.06, 0.13]),
        ...pair((s) => dot(0.05, MULE, [mx + 0.33 + s * 0.07, 1.42, 0.02], [1, 3, 0.6], [0, 0, -s * 0.26])),
        ...pair((s) => dot(0.026, INK, [mx + 0.33 + s * 0.06, 1.26, 0.165])),
        box(0.34, 0.22, 0.56, 0xa0522d, [mx - 0.02, 0.97, -0.03]),
        box(0.035, 0.225, 0.565, 0x5a3618, [mx - 0.02, 0.97, -0.03]),
        rod([mx - 0.38, 0.8, -0.03], [mx - 0.46, 0.5, -0.03], 0.025, 0x6f5f50, 4),
        dot(0.05, 0x5d4c3b, [mx - 0.47, 0.46, -0.03], [1, 1.5, 1])
      ),
      ...person(
        part('Boots', ...shoes(0x3e2723, 0.16)),
        part('Patched trousers', ...legs(0x7d6650, 0.24, 0.66), box(0.1, 0.1, 0.02, 0xb0a08a, [0.12, 0.42, 0.09])),
        part(
          'Red shirt',
          torso(SHIRT),
          box(0.025, 0.5, 0.01, 0x922b21, [0, 1.04, 0.165]),
          ...[1.17, 1.03, 0.89].map((y) => dot(0.02, SNOW, [0, y, 0.17]))
        ),
        part('Suspenders', ...straps(0x3e2723)),
        part(
          'Arms',
          ...[-1, 1].flatMap((s) =>
            arm(
              [
                [s * 0.3, 1.2, 0],
                [s * 0.38, 0.96, 0.12],
                [s * 0.22, 0.86, 0.32]
              ],
              SHIRT
            )
          )
        ),
        head(),
        face('none'),
        part(
          'Bushy beard',
          ...(
            [
              [-0.15, 1.44, 0.12],
              [-0.09, 1.35, 0.15],
              [0.09, 1.35, 0.15],
              [0.15, 1.44, 0.12],
              [0, 1.3, 0.16],
              [0, 1.39, 0.18]
            ] as const
          ).map(([x, y, z]) => dot(0.1, BEARD, [x, y, z])),
          ...pair((s) => dot(0.06, 0xd5d8dc, [s * 0.06, 1.47, 0.21], [1.4, 0.6, 0.7])),
          arc(0.035, 0.01, INK, [0, 1.41, 0.28], [0, 0, PI])
        ),
        part(
          'Floppy hat',
          ball(0.2, 0x8d6e63, [0, 1.77, 0], [1, 0.85, 1]),
          cyl(0.36, 0.36, 0.035, 0x6d4c41, [0, 1.71, 0], [0.12, 0, 0.06], 16),
          box(0.02, 0.1, 0.02, 0x6d4c41, [0, 1.9, 0.12], [0.5, 0, 0])
        ),
        part(
          'Gold pan',
          cyl(0.27, 0.2, 0.06, 0x7f8c8d, [0, 0.84, 0.36], [0.35, 0, 0], 16),
          cyl(0.21, 0.21, 0.02, 0x95a5a6, [0, 0.87, 0.37], [0.35, 0, 0], 16),
          ...(
            [
              [-0.07, 0.89, 0.4],
              [0.03, 0.9, 0.34],
              [0.1, 0.88, 0.42]
            ] as const
          ).map(([x, y, z]) => dot(0.03, GOLD, [x, y, z])),
          star(0.05, 0xfff3b0, [0.07, 0.99, 0.42])
        )
      )
    ];
  },

  bagpiper: () => {
    const TARTAN = 0x1e6b52,
      DARK = 0x0b3d2e,
      JACKET = 0x1c2833,
      BAG = 0xa93226;
    // the kilt flares from r 0.29 at its top (y 0.83) to 0.36 at its hem (y 0.41)
    const kiltR = (y: number) => 0.29 + (0.07 * (0.83 - y)) / 0.42;
    const drones: [V3, V3][] = [
      [
        [0.34, 1.1, 0.08],
        [0.42, 1.92, -0.05]
      ],
      [
        [0.42, 1.08, 0.06],
        [0.6, 1.84, -0.08]
      ],
      [
        [0.5, 1.04, 0.04],
        [0.78, 1.72, -0.1]
      ]
    ];
    const chanter: [V3, V3] = [
      [0.2, 0.96, 0.3],
      [0.1, 0.46, 0.44]
    ];
    const stripes = Array.from({ length: 8 }, (_, k) => {
      const a = (k + 0.5) * (PI / 4),
        r = kiltR(0.62) + 0.005;
      const m = box(0.035, 0.42, 0.02, DARK, [Math.sin(a) * r, 0.62, Math.cos(a) * r]);
      m.rotation.order = 'YXZ';
      m.rotation.set(-0.165, a, 0);
      return m;
    });
    return [
      stage(),
      part(
        'Brogues and hose',
        ...legs(SKIN, 0.41, 0.53, 0.08),
        ...legs(0xecf0f1, 0.18, 0.42),
        ...pair((s) => box(0.03, 0.08, 0.02, RED, [s * 0.18, 0.37, 0.07])),
        ...shoes(0x1c1c22)
      ),
      part(
        'Kilt',
        cyl(0.29, 0.36, 0.42, TARTAN, [0, 0.62, 0], undefined, 12),
        ...[0.72, 0.53].map((y) => cyl(kiltR(y) + 0.006, kiltR(y) + 0.006, 0.04, DARK, [0, y, 0], undefined, 12)),
        cyl(kiltR(0.63) + 0.008, kiltR(0.63) + 0.008, 0.015, RED, [0, 0.63, 0], undefined, 12),
        ...stripes
      ),
      part(
        'Sporran',
        ball(0.08, 0xecf0f1, [0, 0.7, 0.33], [1, 1.2, 0.5]),
        box(0.17, 0.035, 0.05, 0xbdc3c7, [0, 0.8, 0.32]),
        ...[-0.04, 0, 0.04].map((x) => box(0.02, 0.08, 0.01, INK, [x, 0.66, 0.375]))
      ),
      part(
        'Jacket',
        box(0.52, 0.5, 0.32, JACKET, [0, 1.04, 0]),
        ...[1.15, 1.01].flatMap((y) => pair((s) => dot(0.022, 0xbdc3c7, [s * 0.07, y, 0.17])))
      ),
      part(
        'Bag',
        ball(0.2, BAG, [0.36, 1.02, 0.14], [1.05, 0.75, 0.8], [0, 0, 0.44]),
        rod([0.22, 1.1, 0.23], [0.46, 0.94, 0.25], 0.015, 0x641e16, 4),
        rod([0.26, 0.94, 0.24], [0.48, 1.12, 0.2], 0.015, 0x641e16, 4)
      ),
      part(
        'Drones',
        ...drones.flatMap(([a, b]) => [
          rod(a, b, 0.035, INK),
          dot(0.045, IVORY, b),
          dot(0.042, IVORY, lerp(a, b, 0.55))
        ]),
        rod(lerp(...drones[0], 0.75), lerp(...drones[1], 0.72), 0.012, RED, 4),
        rod(lerp(...drones[1], 0.72), lerp(...drones[2], 0.68), 0.012, RED, 4)
      ),
      part(
        'Chanter',
        rod(...chanter, 0.035, INK),
        dot(0.045, IVORY, chanter[1]),
        rod([0.3, 1.12, 0.2], [0.03, 1.42, 0.24], 0.022, INK)
      ),
      part(
        'Arms',
        ...arm(
          [
            [-0.3, 1.2, 0],
            [-0.36, 0.9, 0.2],
            [0.13, 0.62, 0.42]
          ],
          JACKET
        ),
        ...arm(
          [
            [0.3, 1.2, 0],
            [0.5, 0.98, 0.22],
            [0.18, 0.86, 0.35]
          ],
          JACKET
        )
      ),
      head(),
      face('o', true),
      part(
        'Tam o’ shanter',
        ball(0.27, TARTAN, [0.03, 1.77, 0], [1, 0.32, 1], [0, 0, 0.14]),
        cyl(0.19, 0.19, 0.05, RED, [0, 1.67, 0], undefined, 12),
        gem(0.06, RED, [0.05, 1.87, 0])
      )
    ];
  }
};
