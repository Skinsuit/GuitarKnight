// The Moonlit Marsh's companions as 3D toys: the same 12 parts, in the same order, as their 2D figures
// in rewards/characters/marsh.ts.
import { ball, box, cone, cyl, dot, gem, pair, ring, star } from '../shapes';
import { GOLD, INK, PI, SKIN, SNOW, aim, arm, head, part, rod, stage, type Maker } from '../toyKit';
import {
  BLUSH,
  MOUTH,
  arc,
  arms,
  brimHat,
  face,
  gown,
  hairCap,
  handOf,
  legs,
  plank,
  pose,
  shift,
  shoes,
  torso,
  type V3
} from './body';

const HAIR = 0x6e3b1f,
  WOOD = 0xa0522d,
  NAVY = 0x1b2631,
  RED = 0xc0392b;

/** A floor of `color` with darker boards across it. */
const boards = (color: number, line: number) => [
  cyl(0.75, 0.8, 0.08, color, [0, 0.04, 0], undefined, 16),
  ...[-0.45, -0.15, 0.15, 0.45].map((z) => box(1.4 - Math.abs(z) * 1.2, 0.01, 0.02, line, [0, 0.085, z]))
];

/** A little bow: two cones point to point, and a knot. */
const bow = (color: number, at: V3, size = 0.07) => [
  ...pair((s) => cone(size * 0.7, size * 1.5, color, [at[0] + s * size * 0.75, at[1], at[2]], [0, 0, (s * PI) / 2], 4)),
  dot(size * 0.45, color, at)
];

export const MARSH_TOYS: Record<string, Maker> = {
  elise: () => {
    const BLUE = 0xaed6f1,
      SASH = 0x5dade2;
    return [
      stage(),
      part('Slippers', ...pair((s) => dot(0.1, 0xf5b7b1, [s * 0.12, 0.11, 0.14], [1, 0.5, 1.5]))),
      part('Gown', gown(0xd6eaf8, 0.98, 0.12, 0.22, 0.5), cyl(0.2, 0.22, 0.31, BLUE, [0, 1.135, 0], undefined, 12)),
      part(
        'Sash',
        ring(0.225, 0.035, SASH, [0, 0.97, 0], [PI / 2, 0, 0], undefined, [4, 14]),
        ...bow(0x3498db, [-0.17, 0.97, 0.16]),
        ...pair((s) => rod([-0.17, 0.95, 0.17], [-0.19 + s * 0.05, 0.72, 0.24], 0.02, 0x3498db, 4))
      ),
      part('Puff sleeves', ...pair((s) => dot(0.11, BLUE, [s * 0.3, 1.2, 0]))),
      part('Arms', ...arms('chest', 'chest', SKIN)),
      part('Bun', hairCap(HAIR), dot(0.11, HAIR, [0, 1.8, -0.1])),
      head(),
      face('small'),
      part(
        'Curls',
        ...pair((s) => dot(0.05, HAIR, [s * 0.23, 1.44, 0.04])),
        ...pair((s) => dot(0.045, HAIR, [s * 0.235, 1.36, 0.04])),
        ...pair((s) => dot(0.04, HAIR, [s * 0.23, 1.29, 0.04]))
      ),
      part(
        'Ribbon',
        ring(0.235, 0.02, SASH, [0, 1.58, 0.02], [0.35, 0, 0], PI, [4, 10]),
        ...bow(0x3498db, [0.2, 1.72, 0.02], 0.06)
      ),
      part(
        'Letter',
        box(0.28, 0.19, 0.02, SNOW, [0, 1.06, 0.34], [0, 0, 0.14]),
        ...pair((s) => rod([s * 0.13, 1.16, 0.355], [0.01, 1.07, 0.355], 0.008, 0xd5dbdb, 4)),
        dot(0.03, RED, [0.01, 1.07, 0.36], [1, 1, 0.4])
      )
    ];
  },

  lighthouseKeeper: () => {
    const COAT = 0xf4d03f,
      LIGHT = 0xfff3b0,
      x = 0.78; // the lighthouse
    const tower = (y: number) => 0.2 - (0.06 * (y - 0.07)) / 1.42; // its radius at height y
    return [
      part(
        'Rocks',
        cyl(0.75, 0.8, 0.08, 0x34495e, [0, 0.04, 0], undefined, 16),
        gem(0.16, 0x7f8c8d, [-0.72, 0.12, 0.2], [1.3, 0.7, 1]),
        gem(0.2, 0x7f8c8d, [0.78, 0.1, 0.12], [1.5, 0.6, 1.2])
      ),
      part(
        'Lighthouse',
        cyl(0.14, 0.2, 1.42, SNOW, [x, 0.78, -0.1], undefined, 12),
        cyl(0.19, 0.19, 0.05, 0x2c3e50, [x, 1.51, -0.1], undefined, 12),
        cyl(0.11, 0.11, 0.18, 0xfdebd0, [x, 1.63, -0.1], undefined, 8),
        cone(0.15, 0.17, RED, [x, 1.805, -0.1], undefined, 8),
        box(0.09, 0.18, 0.02, 0x2c3e50, [x, 0.18, 0.1])
      ),
      part(
        'Stripes',
        ...[0.4, 0.76, 1.13].map((y) =>
          cyl(tower(y + 0.18) + 0.006, tower(y) + 0.006, 0.18, RED, [x, y + 0.09, -0.1], undefined, 12)
        )
      ),
      part(
        'Beam',
        cone(0.12, 0.55, LIGHT, [x - 0.33, 1.68, -0.1], [0, 0, PI / 2 - 0.25], 8),
        cone(0.1, 0.4, LIGHT, [x + 0.25, 1.62, -0.1], [0, 0, -PI / 2 + 0.2], 8)
      ),
      ...shift(
        -0.16,
        0,
        part('Rubber boots', ...shoes(0x1e5631, 0.3)),
        part(
          'Oilskin coat',
          cyl(0.27, 0.36, 0.92, COAT, [0, 0.83, 0], undefined, 12),
          rod([0, 1.28, 0.28], [0, 0.4, 0.36], 0.012, 0xd4ac0d, 4),
          ...[1.08, 0.9, 0.72].map((y) => box(0.08, 0.03, 0.02, 0x8b5a2b, [0.05, y, 0.33 - (y - 1.08) * 0.08]))
        ),
        part(
          'Arms',
          ...arm(
            [
              [-0.3, 1.2, 0],
              [-0.55, 1.05, 0.05],
              [-0.64, 1.18, 0.06]
            ],
            COAT
          ),
          ...arm(pose('hip', 1), COAT)
        ),
        head(),
        face('none'),
        part(
          'White beard',
          ...(
            [
              [-0.15, 1.44, 0.14, 0.07],
              [-0.08, 1.37, 0.17, 0.09],
              [0.08, 1.37, 0.17, 0.09],
              [0.15, 1.44, 0.14, 0.07],
              [0, 1.33, 0.16, 0.09]
            ] as const
          ).map(([x, y, z, r]) => dot(r, SNOW, [x, y, z])),
          arc(0.05, 0.014, INK, [0, 1.47, 0.24], [0, 0, PI])
        ),
        part(
          'Sou’wester',
          dot(0.245, COAT, [0, 1.62, -0.02], [1, 0.8, 1]),
          cyl(0.35, 0.35, 0.03, COAT, [0, 1.63, -0.05], [-0.25, 0, 0], 14)
        ),
        part(
          'Lantern',
          arc(0.05, 0.01, INK, [-0.64, 1.15, 0.06], [0, 0, 0]),
          box(0.13, 0.04, 0.13, 0x2c3e50, [-0.64, 1.07, 0.06]),
          cyl(0.06, 0.06, 0.15, 0xf9e79f, [-0.64, 0.97, 0.06], undefined, 6),
          box(0.15, 0.04, 0.15, 0x2c3e50, [-0.64, 0.88, 0.06]),
          dot(0.04, LIGHT, [-0.64, 0.97, 0.12])
        )
      )
    ];
  },

  barnDancer: () => {
    const CHECK = 0xe74c3c,
      BRAID = 0xd68910,
      skirt = (y: number) => 0.22 + (0.38 * (0.94 - y)) / 0.62; // the skirt's radius at height y
    return [
      part('Barn floor', ...boards(0xc49a6c, WOOD)),
      part('Boots', ...shoes(0x6e4420, 0.14), ...legs(SNOW, 0.2, 0.42, 0.07)),
      part(
        'Petticoat',
        ...Array.from({ length: 12 }, (_, k) => {
          const a = (k / 12) * PI * 2;
          return dot(0.09, SNOW, [Math.sin(a) * 0.56, 0.33, Math.cos(a) * 0.56]);
        })
      ),
      part('Gingham skirt', cyl(0.22, 0.6, 0.62, 0xfdedec, [0, 0.63, 0], undefined, 14)),
      part(
        'Checks',
        ...[0.5, 0.75].map((y) => ring(skirt(y) + 0.005, 0.022, CHECK, [0, y, 0], [PI / 2, 0, 0], undefined, [3, 14])),
        ...[-0.9, -0.45, 0, 0.45, 0.9].map((a) =>
          plank(
            0.05,
            0.01,
            CHECK,
            [Math.sin(a) * 0.23, 0.93, Math.cos(a) * 0.23],
            [Math.sin(a) * 0.6, 0.33, Math.cos(a) * 0.6]
          )
        )
      ),
      part('Blouse', torso(SNOW, 0.9, 0.48, 0.3), cyl(0.12, 0.12, 0.05, SNOW, [0, 1.29, 0], undefined, 10)),
      part(
        'Bodice',
        box(0.4, 0.34, 0.04, 0x2e86c1, [0, 1.08, 0.15]),
        ...pair((s) => rod([-0.05, 1.18 + s * 0.04, 0.175], [0.05, 1.1 + s * 0.04, 0.175], 0.01, SNOW, 4))
      ),
      part('Arms', ...arms('hip', 'raise', SNOW)),
      head(),
      part(
        'Braids',
        hairCap(BRAID),
        ...[-1, 1].flatMap((s) =>
          [0, 1, 2].map((k) => dot(0.065 - k * 0.006, BRAID, [s * (0.26 + k * 0.08), 1.44 - k * 0.07, -0.02]))
        )
      ),
      face('grin'),
      part(
        'Bows',
        ...[-1, 1].flatMap((s) => bow(CHECK, [s * 0.5, 1.26, -0.02], 0.05)),
        dot(0.05, CHECK, [0.14, 1.76, 0.05])
      )
    ];
  },

  sleepySun: () => {
    const SUN = 0xf7dc6f,
      RAY = 0xf5b041,
      CAP = 0x5b7fd6,
      cy = 1.18;
    const capBase: V3 = [0, 1.6, 0],
      bend: V3 = [0.1, 1.9, 0],
      tip: V3 = [0.46, 1.82, 0];
    return [
      part(
        'Dawn sky',
        cyl(0.75, 0.8, 0.08, 0x34495e, [0, 0.04, 0], undefined, 16),
        cyl(0.86, 0.86, 0.04, 0x5d6d9e, [0, cy, -0.42], [PI / 2, 0, 0], 16)
      ),
      part(
        'Rays',
        ...Array.from({ length: 10 }, (_, k) => {
          const a = (k / 10) * PI * 2;
          return cone(0.08, 0.2, RAY, [Math.sin(a) * 0.6, cy + Math.cos(a) * 0.6, -0.12], [0, 0, -a], 4);
        })
      ),
      part('Sun', ball(0.5, SUN, [0, cy, 0], [1, 1, 0.75])),
      part('Sleepy eyes', ...pair((s) => arc(0.07, 0.016, INK, [s * 0.17, 1.24, 0.37], [0, 0, 0]))),
      part('Rosy cheeks', ...pair((s) => dot(0.075, BLUSH, [s * 0.28, 1.1, 0.31], [1, 1, 0.4]))),
      part('Yawn', dot(0.07, MOUTH, [0, 1.02, 0.36], [1, 1.3, 0.4])),
      part(
        'Nightcap',
        cyl(0.24, 0.26, 0.09, SNOW, capBase, [0.1, 0, 0], 12),
        aim(cyl(0.13, 0.22, 0.3, CAP, [0, 0, 0], undefined, 12), capBase, bend),
        dot(0.13, CAP, bend),
        aim(cone(0.13, 0.37, CAP, [0, 0, 0]), bend, tip),
        gem(0.07, SNOW, tip)
      ),
      part(
        'Hills',
        ball(0.42, 0x58d68d, [-0.38, 0.12, 0.3], [1.5, 0.55, 0.8]),
        ball(0.36, 0x3bb273, [0.42, 0.1, 0.34], [1.5, 0.5, 0.8])
      ),
      part('House', box(0.3, 0.24, 0.24, 0xfdf2e9, [-0.42, 0.36, 0.42])),
      part('Roof', cone(0.25, 0.2, RED, [-0.42, 0.58, 0.42], [0, PI / 4, 0], 4)),
      part(
        'Door and window',
        box(0.08, 0.13, 0.02, 0x5dade2, [-0.48, 0.3, 0.545]),
        box(0.07, 0.07, 0.02, GOLD, [-0.34, 0.39, 0.545])
      ),
      part(
        'Morning birds',
        ...(
          [
            [0.62, 1.86],
            [0.82, 1.74]
          ] as const
        ).flatMap(([x, y]) => pair((s) => rod([x, y, 0.1], [x + s * 0.08, y + 0.04, 0.1], 0.012, INK, 4)))
      )
    ];
  },

  ladyGreensleeves: () => {
    const GREEN = 0x27ae60,
      SLEEVE = 0x58d68d,
      GOLDEN = 0xf4d03f;
    const sleeve = (s: 1 | -1) => {
      const [a, b, c] = pose('chest', s);
      return [
        rod(a, b, 0.12, SLEEVE),
        dot(0.12, SLEEVE, b),
        rod(b, c, 0.11, SLEEVE),
        dot(0.11, SLEEVE, [a[0], a[1], a[2]])
      ];
    };
    return [
      stage(),
      part('Gown', gown(GREEN, 0.96, 0.1, 0.24, 0.56)),
      part('Underskirt', plank(0.24, 0.02, GOLDEN, [0, 0.95, 0.25], [0, 0.12, 0.555])),
      part('Bodice', torso(0x1e8449, 0.94, 0.46, 0.3), plank(0.12, 0.02, GOLDEN, [0, 1.22, 0.155], [0, 0.95, 0.165])),
      part('Green sleeves', ...sleeve(-1), ...sleeve(1)),
      part('Arms', ...pair((s) => dot(0.08, SKIN, handOf('chest', s)))),
      part(
        'Neckline and pearls',
        box(0.34, 0.03, 0.02, GOLDEN, [0, 1.25, 0.165]),
        ...Array.from({ length: 7 }, (_, k) => {
          const a = ((k - 3) / 3) * 1.1;
          return dot(0.02, SNOW, [Math.sin(a) * 0.1, 1.31 - Math.cos(a) * 0.04, 0.06 + Math.cos(a) * 0.05]);
        })
      ),
      head(),
      part('Hair', hairCap(0x3b2314)),
      face('small'),
      part(
        'French hood',
        ring(0.25, 0.045, INK, [0, 1.56, -0.02], [-0.3, 0, 0], PI, [4, 12]),
        ring(0.25, 0.018, GOLDEN, [0, 1.56, 0.03], [-0.3, 0, 0], PI, [4, 12]),
        box(0.34, 0.42, 0.04, INK, [0, 1.42, -0.2])
      ),
      part(
        'Rose',
        gem(0.06, RED, [0, 1.08, 0.33]),
        rod([0, 1.03, 0.33], [0.02, 0.86, 0.34], 0.012, 0x1e8449, 4),
        dot(0.03, 0x1e8449, [0.04, 0.94, 0.35], [1.6, 0.6, 0.6])
      )
    ];
  },

  herbPeddler: () => {
    const SKIRT = 0x8b5a2b,
      SHAWL = 0x7d9a5b,
      WICKER = 0xc8a165;
    const sprig: V3 = handOf('raise', -1),
      basket: V3 = [0.42, 0.6, 0.14];
    return [
      part(
        'Market path',
        cyl(0.75, 0.8, 0.08, 0x85929e, [0, 0.04, 0], undefined, 16),
        ...(
          [
            [-0.5, 0.3],
            [-0.2, 0.55],
            [0.35, 0.45],
            [0.55, -0.1],
            [-0.55, -0.25]
          ] as const
        ).map(([x, z]) => dot(0.07, 0xaab7b8, [x, 0.08, z], [1.2, 0.3, 1]))
      ),
      part('Boots', ...shoes(0x4a2f1b)),
      part('Long skirt', gown(SKIRT, 0.95, 0.14, 0.24, 0.44)),
      part(
        'Apron',
        plank(0.34, 0.02, 0xfbfcfc, [0, 0.92, 0.255], [0, 0.26, 0.435]),
        ring(0.245, 0.02, 0xfbfcfc, [0, 0.93, 0], [PI / 2, 0, 0], undefined, [3, 14])
      ),
      part('Blouse', torso(0xfdf2e9, 0.9, 0.48, 0.3)),
      part(
        'Shawl',
        cyl(0.27, 0.34, 0.18, SHAWL, [0, 1.22, 0], undefined, 12),
        cone(0.12, 0.2, SHAWL, [0, 1.06, 0.2], [PI, 0, 0], 4)
      ),
      part('Arms', ...arm(pose('raise', -1), 0xfdf2e9), ...arm(pose('down', 1), 0xfdf2e9)),
      part(
        'Basket',
        cyl(0.15, 0.11, 0.16, WICKER, basket, undefined, 10),
        ring(0.13, 0.015, 0x9c7a4c, [basket[0], basket[1] + 0.08, basket[2]], [0, 0, 0], PI, [3, 10])
      ),
      part(
        'Herbs',
        ...([-0.06, 0, 0.06] as const).map((dx, k) =>
          gem(0.05, k === 1 ? 0x8e44ad : 0x52be80, [basket[0] + dx, basket[1] + 0.1, basket[2] + 0.02])
        ),
        rod(sprig, [sprig[0] - 0.02, sprig[1] + 0.26, sprig[2]], 0.012, 0x1e8449, 4),
        ...[0.08, 0.15, 0.22].map((h, k) =>
          dot(0.03, 0x52be80, [sprig[0] + (k % 2 ? 0.04 : -0.05), sprig[1] + h, sprig[2]], [1.5, 0.6, 0.6])
        )
      ),
      head(),
      face('smile'),
      part(
        'Headscarf',
        hairCap(RED),
        ...(
          [
            [-0.12, 1.74, 0.1],
            [0.1, 1.76, 0.1],
            [0, 1.8, -0.02],
            [-0.2, 1.62, 0.04],
            [0.2, 1.64, 0.04]
          ] as const
        ).map(([x, y, z]) => dot(0.022, SNOW, [x, y, z])),
        dot(0.06, RED, [0, 1.48, -0.26])
      )
    ];
  },

  shantySailor: () => {
    const ROPE = 0xd4a373,
      IRON = 0x5d6d7e;
    return [
      part('Deck', ...boards(0xb9770e, 0x784212)),
      part('Boots', ...shoes(INK)),
      part('Bell-bottoms', ...pair((s) => cyl(0.09, 0.14, 0.5, NAVY, [s * 0.12, 0.39, 0]))),
      part(
        'Striped jersey',
        torso(SNOW, 0.62),
        ...[0.72, 0.88, 1.04].map((y) => box(0.53, 0.06, 0.33, NAVY, [0, y, 0]))
      ),
      part(
        'Sailor collar',
        box(0.4, 0.26, 0.02, NAVY, [0, 1.17, -0.17]),
        ...pair((s) => plank(0.1, 0.02, NAVY, [s * 0.16, 1.29, 0.16], [s * 0.02, 1.08, 0.17]))
      ),
      part('Neckerchief', ...bow(RED, [0, 1.08, 0.18], 0.06), cone(0.05, 0.12, RED, [0, 0.99, 0.18], [PI, 0, 0], 4)),
      part('Arms', ...arms('hip', 'raise', NAVY)),
      head(),
      face('grin'),
      part(
        'Sailor cap',
        cyl(0.21, 0.23, 0.1, SNOW, [0, 1.71, 0], [-0.15, 0, 0], 12),
        cyl(0.235, 0.235, 0.04, NAVY, [0, 1.665, 0.01], [-0.15, 0, 0], 12)
      ),
      part(
        'Rope coil',
        ...[0.1, 0.15].map((y, k) =>
          ring(0.16 - k * 0.03, 0.03, ROPE, [-0.5, y, 0.25], [PI / 2, 0, 0], undefined, [4, 12])
        )
      ),
      part(
        'Anchor',
        rod([0.58, 0.14, 0.18], [0.58, 0.8, 0.18], 0.03, IRON),
        ring(0.06, 0.018, IRON, [0.58, 0.86, 0.18], [0, 0, 0], undefined, [4, 8]),
        rod([0.46, 0.68, 0.18], [0.7, 0.68, 0.18], 0.02, IRON, 4),
        ring(0.17, 0.03, IRON, [0.58, 0.28, 0.18], [0, 0, PI], PI, [4, 10]),
        ...pair((s) => cone(0.045, 0.1, IRON, [0.58 + s * 0.17, 0.3, 0.18], undefined, 4))
      )
    ];
  },

  wayfarer: () => {
    const COAT = 0x7e5a3c,
      SCARF = 0xd4ac0d,
      STAFF = 0x8b5a2b;
    const right: V3[] = [
        [0.3, 1.2, 0],
        [0.5, 1.0, 0.08],
        [0.55, 1.08, 0.12]
      ],
      left: V3[] = [
        [-0.3, 1.2, 0],
        [-0.46, 1.06, 0.1],
        [-0.3, 1.3, 0.16]
      ];
    const pack: V3 = [-0.62, 1.66, -0.32];
    return [
      part(
        'Road',
        cyl(0.75, 0.8, 0.08, 0xc8a165, [0, 0.04, 0], undefined, 16),
        ...(
          [
            [-0.5, 0.3],
            [0.4, 0.45],
            [0.55, -0.2]
          ] as const
        ).map(([x, z]) => dot(0.05, 0x9c7a4c, [x, 0.08, z], [1.2, 0.4, 1]))
      ),
      part('Worn boots', ...shoes(0x5b3a1e, 0.16), box(0.07, 0.06, 0.02, 0xa0522d, [0.12, 0.17, 0.19])),
      part('Trousers', ...legs(0x707b7c, 0.2, 0.5)),
      part(
        'Long coat',
        cyl(0.27, 0.34, 0.86, COAT, [0, 0.86, 0], undefined, 12),
        ...pair((s) => plank(0.07, 0.02, 0x6e4c30, [s * 0.1, 1.27, 0.27], [s * 0.04, 0.95, 0.3]))
      ),
      part(
        'Scarf',
        ring(0.13, 0.05, SCARF, [0, 1.3, 0], [PI / 2, 0, 0], undefined, [4, 10]),
        plank(0.1, 0.03, SCARF, [0.08, 1.27, 0.18], [0.12, 0.98, 0.3])
      ),
      part(
        'Walking staff',
        rod([0.56, 0.09, 0.12], [0.55, 1.6, 0.12], 0.025, STAFF),
        dot(0.045, 0x6e4420, [0.55, 1.62, 0.12])
      ),
      part(
        'Bindle',
        rod([-0.3, 1.24, 0.16], pack, 0.018, STAFF, 4),
        ball(0.13, RED, [pack[0], pack[1] - 0.08, pack[2]]),
        ...(
          [
            [-0.04, -0.02, 0.12],
            [0.07, -0.12, 0.1],
            [-0.1, -0.15, 0.06]
          ] as const
        ).map(([x, y, z]) => dot(0.02, SNOW, [pack[0] + x, pack[1] - 0.08 + y, pack[2] + z]))
      ),
      part('Arms', ...arm(left, COAT), ...arm(right, COAT)),
      head(),
      face('smile'),
      part('Hat', ...brimHat(0x566573, 1.64, 0.33, 0.17, 0.2, 0.18, INK)),
      part('Evening star', star(0.09, 0xfff3b0, [0.78, 1.85, 0]), star(0.04, 0xfff3b0, [0.6, 2.0, 0]))
    ];
  }
};
