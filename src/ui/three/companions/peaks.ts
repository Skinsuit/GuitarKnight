// The Ember Peaks' companions as 3D toys: the same 12 parts, in the same order, as their 2D figures in
// rewards/characters/peaks.ts.
import { ball, box, cone, cyl, dot, gem, pair, ring, star } from '../shapes';
import { GOLD, INK, PI, SKIN, SNOW, aim, arm, head, music, part, rod, span, type Maker } from '../toyKit';
import { BLUSH, arc, arms, brimHat, face, hairCap, handOf, legs, lerp, plank, torso, type V3 } from './body';

const RED = 0xc0392b,
  TROLL = 0x8fa37a,
  TROLL_DARK = 0x6b7d5c,
  STEEL = 0xbdc3c7,
  STEEL_DARK = 0x839192,
  SHADOW = 0x5b4a8b,
  SHADOW_LIGHT = 0x7d6bb0,
  ROCK = 0x7f8c8d;

/** A little flower: a stem and a head of petals around a middle. */
const flower = (at: V3, petals: number, middle = GOLD, size = 0.03) => [
  rod([at[0], 0.08, at[2]], at, 0.008, 0x27ae60, 4),
  dot(size * 1.4, petals, at, [1, 1, 0.5]),
  dot(size * 0.6, middle, [at[0], at[1], at[2] + size * 0.6])
];

export const PEAKS_TOYS: Record<string, Maker> = {
  troll: () => {
    const VEST = 0x8b5a2b;
    const vest = cyl(0.36, 0.44, 0.5, VEST, [0, 0.86, -0.02], undefined, 12);
    vest.scale.z = 0.7; // open at the front, where the round tummy shows
    return [
      part(
        'Rocks',
        cyl(0.75, 0.8, 0.08, 0x34495e, [0, 0.04, 0], undefined, 16),
        gem(0.16, ROCK, [-0.68, 0.12, 0.1], [1.4, 0.7, 1]),
        gem(0.13, ROCK, [0.7, 0.1, 0.05], [1.4, 0.7, 1])
      ),
      part('Big feet', ...pair((s) => gem(0.14, TROLL_DARK, [s * 0.2, 0.13, 0.1], [1.1, 0.55, 1.5]))),
      part('Legs', ...pair((s) => cyl(0.11, 0.12, 0.26, TROLL, [s * 0.18, 0.32, 0]))),
      part('Round body', ball(0.42, TROLL, [0, 0.8, 0], [1, 0.95, 0.85])),
      part(
        'Fur vest',
        vest,
        ...[-1, 1].flatMap((s) => [1.0, 0.86, 0.72].map((y) => dot(0.045, 0xb9770e, [s * 0.2, y, 0.3])))
      ),
      part(
        'Long arms',
        ...[-1, 1].flatMap((s) =>
          arm(
            [
              [s * 0.36, 1.0, 0],
              [s * 0.54, 0.7, 0.04],
              [s * 0.5, 0.38, 0.12]
            ],
            TROLL,
            TROLL_DARK,
            0.09
          )
        )
      ),
      part('Head', ball(0.27, TROLL, [0, 1.36, 0.02])),
      part('Ears', ...pair((s) => cone(0.08, 0.26, TROLL, [s * 0.35, 1.42, 0], [0, 0, (-s * PI) / 2], 6))),
      part('Big nose', gem(0.1, TROLL_DARK, [0, 1.36, 0.28], [1, 1.1, 1])),
      part(
        'Grumpy face',
        ...pair((s) => dot(0.035, INK, [s * 0.11, 1.46, 0.24])),
        ...pair((s) => rod([s * 0.05, 1.53, 0.25], [s * 0.17, 1.55, 0.21], 0.016, 0x4d5a40, 4)),
        arc(0.07, 0.015, INK, [0, 1.22, 0.24], [0, 0, 0]),
        ...pair((s) => cone(0.02, 0.06, SNOW, [s * 0.06, 1.24, 0.26], undefined, 4))
      ),
      part(
        'Mossy hair',
        ...(
          [
            [0, 1.62, 0, 0.09],
            [-0.12, 1.6, 0.02, 0.07],
            [0.12, 1.6, 0.02, 0.07],
            [0, 1.58, -0.14, 0.08]
          ] as const
        ).map(([x, y, z, r]) => dot(r, 0x27ae60, [x, y, z]))
      ),
      part(
        'Tiny crown',
        cyl(0.08, 0.08, 0.06, GOLD, [0.06, 1.71, 0], undefined, 8),
        ...[0, 1, 2, 3].map((k) =>
          cone(
            0.02,
            0.06,
            GOLD,
            [0.06 + Math.sin((k * PI) / 2) * 0.07, 1.77, Math.cos((k * PI) / 2) * 0.07],
            undefined,
            4
          )
        )
      )
    ];
  },

  flowerFairy: () => {
    const WING = 0xd2b4de,
      PETAL = 0xf5b7b1,
      PETAL_DARK = 0xec7063,
      LEAF = 0x27ae60,
      HAIR = 0x1c1c22;
    const wand: V3 = handOf('raise', 1);
    const bloom: V3 = [wand[0] + 0.03, wand[1] + 0.24, wand[2]];
    return [
      part(
        'Flower bed',
        cyl(0.75, 0.8, 0.08, 0x34495e, [0, 0.04, 0], undefined, 16),
        ...flower([-0.5, 0.18, 0.3], PETAL_DARK),
        ...flower([0.45, 0.16, 0.36], SNOW),
        ...flower([0.6, 0.2, -0.1], PETAL_DARK)
      ),
      part(
        'Wings',
        ...pair((s) => gem(0.2, WING, [s * 0.3, 1.24, -0.2], [1.1, 1.6, 0.12])),
        ...pair((s) => gem(0.15, WING, [s * 0.24, 0.9, -0.18], [1.1, 1.4, 0.12]))
      ),
      part('Wing shimmer', ...pair((s) => dot(0.09, 0xe8daef, [s * 0.32, 1.28, -0.16], [1, 1.6, 0.3]))),
      part(
        'Legs',
        ...legs(SKIN, 0.14, 0.62, 0.06),
        ...pair((s) => dot(0.07, LEAF, [s * 0.12, 0.12, 0.06], [1, 0.6, 1.5]))
      ),
      part(
        'Petal skirt',
        ...Array.from({ length: 8 }, (_, k) => {
          const a = (k / 8) * PI * 2,
            top: V3 = [Math.sin(a) * 0.1, 0.88, Math.cos(a) * 0.08],
            tip: V3 = [Math.sin(a) * 0.32, 0.56, Math.cos(a) * 0.26];
          return aim(cone(0.11, span(top, tip), k % 2 ? PETAL : PETAL_DARK, [0, 0, 0], undefined, 6), tip, top);
        })
      ),
      part(
        'Leaf bodice',
        torso(LEAF, 0.84, 0.4, 0.26),
        ...pair((s) => cone(0.05, 0.12, LEAF, [s * 0.12, 0.8, 0.1], [PI, 0, 0], 4))
      ),
      part('Arms', ...arms('hip', 'raise', SKIN)),
      head(),
      part('Black hair', hairCap(HAIR), box(0.4, 0.42, 0.1, HAIR, [0, 1.36, -0.16])),
      face('smile'),
      part(
        'Flower crown',
        ...Array.from({ length: 7 }, (_, k) => {
          const a = ((k - 3) / 3) * 1.25;
          return dot(0.04, [RED, SNOW, GOLD][k % 3], [
            Math.sin(a) * 0.23,
            1.68 + Math.cos(a) * 0.02,
            Math.cos(a) * 0.12
          ]);
        })
      ),
      part(
        'Wildflower',
        rod(wand, bloom, 0.01, LEAF, 4),
        ...[0, 1, 2, 3, 4].map((k) => {
          const a = (k / 5) * PI * 2;
          return dot(
            0.04,
            0xc39bd3,
            [bloom[0] + Math.sin(a) * 0.05, bloom[1] + Math.cos(a) * 0.05, bloom[2]],
            [1, 1, 0.5]
          );
        }),
        dot(0.025, GOLD, [bloom[0], bloom[1], bloom[2] + 0.02])
      )
    ];
  },

  rockingArmor: () => {
    const AMP = 0x2c2c34,
      neckLow: V3 = [0.02, 0.95, 0.34],
      neckHigh: V3 = [-0.5, 1.28, 0.36];
    return [
      part(
        'Amp',
        cyl(0.75, 0.8, 0.08, 0x34495e, [0, 0.04, 0], undefined, 16),
        box(0.36, 0.42, 0.24, AMP, [0.6, 0.29, 0.02]),
        box(0.3, 0.26, 0.02, 0x566573, [0.6, 0.25, 0.145]),
        ...[0.52, 0.6, 0.68].map((x) => dot(0.018, GOLD, [x, 0.45, 0.15]))
      ),
      part('Sabatons', ...pair((s) => cone(0.1, 0.32, STEEL_DARK, [s * 0.13, 0.12, 0.08], [PI / 2, 0, 0], 4))),
      part('Greaves', ...legs(STEEL, 0.14, 0.64, 0.1), ...pair((s) => dot(0.08, STEEL_DARK, [s * 0.13, 0.42, 0.05]))),
      part(
        'Breastplate',
        cyl(0.28, 0.22, 0.62, STEEL, [0, 0.96, 0], undefined, 12),
        ring(0.23, 0.03, STEEL_DARK, [0, 0.68, 0], [PI / 2, 0, 0], undefined, [3, 12])
      ),
      part('Pauldrons', ...pair((s) => dot(0.14, STEEL, [s * 0.32, 1.24, 0], [1, 0.75, 1]))),
      part(
        'Helmet',
        cyl(0.2, 0.22, 0.34, STEEL, [0, 1.47, 0], undefined, 12),
        ball(0.2, STEEL, [0, 1.64, 0], [1, 0.7, 1])
      ),
      part(
        'Visor eyes',
        box(0.3, 0.09, 0.03, INK, [0, 1.5, 0.21]),
        ...pair((s) => dot(0.025, SNOW, [s * 0.07, 1.5, 0.23]))
      ),
      part(
        'Plume',
        gem(0.07, RED, [0, 1.8, -0.02]),
        gem(0.06, RED, [0.02, 1.9, -0.1]),
        gem(0.05, RED, [0.06, 1.97, -0.2]),
        gem(0.04, RED, [0.12, 2.0, -0.29])
      ),
      part(
        'Guitar',
        dot(0.17, RED, [0.08, 0.86, 0.33], [1, 0.85, 0.35]),
        dot(0.13, RED, [-0.08, 0.97, 0.33], [1, 0.85, 0.35]),
        dot(0.05, INK, [0.02, 0.9, 0.39], [1, 1, 0.3])
      ),
      part(
        'Guitar neck',
        plank(0.06, 0.03, 0x784212, neckLow, neckHigh),
        box(0.08, 0.12, 0.03, INK, lerp(neckLow, neckHigh, 1.08), [0, 0, 0.55])
      ),
      part(
        'Gauntlets',
        ...arm(
          [
            [-0.3, 1.2, 0],
            [-0.46, 1.0, 0.16],
            [-0.36, 1.2, 0.36]
          ],
          STEEL,
          STEEL_DARK,
          0.085
        ),
        ...arm(
          [
            [0.3, 1.2, 0],
            [0.42, 0.98, 0.18],
            [0.18, 0.9, 0.4]
          ],
          STEEL,
          STEEL_DARK,
          0.085
        )
      ),
      part(
        'Rock waves',
        ...music([
          [-0.72, 1.3],
          [-0.62, 1.55],
          [0.62, 1.2]
        ]),
        star(0.06, GOLD, [0.75, 0.72, 0.1]),
        star(0.05, GOLD, [0.86, 0.86, 0.1])
      )
    ];
  },

  penguin: () => {
    const BODY = 0x2c3e50,
      ORANGE = 0xf39c12;
    const cane: V3 = [-0.52, 0.09, 0.2];
    return [
      part(
        'Ice floe',
        cyl(0.74, 0.8, 0.1, 0xd6eaf8, [0, 0.05, 0], undefined, 9),
        ...pair((s) => box(0.3, 0.01, 0.02, 0xaed6f1, [s * 0.35, 0.105, 0.3 + s * 0.1], [0, s * 0.5, 0]))
      ),
      part('Feet', ...pair((s) => dot(0.1, ORANGE, [s * 0.13, 0.12, 0.16], [1.1, 0.4, 1.5]))),
      part('Body', ball(0.42, BODY, [0, 0.84, 0], [0.95, 1.4, 0.85])),
      part('White belly', ball(0.33, SNOW, [0, 0.78, 0.17], [1, 1.25, 0.65])),
      part(
        'Flippers',
        aim(gem(0.12, BODY, [0, 0, 0], [0.4, 1.5, 0.8]), [0.36, 1.0, 0], [0.62, 1.3, 0.05]),
        aim(gem(0.12, BODY, [0, 0, 0], [0.4, 1.5, 0.8]), [-0.36, 1.0, 0.05], [-0.5, 0.72, 0.2])
      ),
      part(
        'Eyes',
        ...pair((s) => dot(0.055, SNOW, [s * 0.1, 1.3, 0.3], [1, 1, 0.6])),
        ...pair((s) => dot(0.03, INK, [s * 0.1, 1.3, 0.34]))
      ),
      part('Beak', cone(0.06, 0.14, ORANGE, [0, 1.2, 0.38], [PI / 2, 0, 0], 6)),
      part('Rosy cheeks', ...pair((s) => dot(0.045, BLUSH, [s * 0.2, 1.18, 0.28], [1, 1, 0.4]))),
      part(
        'Bow tie',
        ...[-1, 1].map((s) => cone(0.05, 0.1, RED, [s * 0.05, 1.04, 0.34], [0, 0, (s * PI) / 2], 4)),
        dot(0.03, RED, [0, 1.04, 0.35])
      ),
      part('Straw boater', ...brimHat(0xf4d58d, 1.42, 0.29, 0.18, 0.18, 0.12, 0x2e86c1)),
      part(
        'Cane',
        rod(cane, [-0.52, 0.72, 0.2], 0.02, INK, 4),
        ring(0.06, 0.02, INK, [-0.46, 0.72, 0.2], [0, 0, 0], PI, [4, 8])
      ),
      part(
        'Shuffle notes',
        ...music([
          [0.66, 1.5],
          [0.8, 1.72],
          [-0.7, 1.4]
        ])
      )
    ];
  },

  shyShadow: () => {
    const LANTERN = 0xf5b041,
      lantern: V3 = [0.5, 0.7, 0.18];
    return [
      part(
        'Soft glow',
        cyl(0.75, 0.8, 0.08, 0x34495e, [0, 0.04, 0], undefined, 16),
        cyl(0.78, 0.78, 0.04, 0x463870, [0, 1.0, -0.45], [PI / 2, 0, 0], 16)
      ),
      part(
        'Wispy tail',
        gem(0.14, SHADOW, [0.22, 0.2, 0], [1.4, 0.6, 1]),
        gem(0.1, SHADOW, [0.42, 0.16, 0.04], [1.4, 0.6, 1]),
        gem(0.06, SHADOW_LIGHT, [0.56, 0.2, 0.06])
      ),
      part(
        'Body',
        ball(0.42, SHADOW, [0, 0.88, 0], [1, 1.2, 0.9]),
        cyl(0.38, 0.3, 0.34, SHADOW, [0, 0.4, 0], undefined, 12)
      ),
      part('Tummy glow', dot(0.22, SHADOW_LIGHT, [0, 0.72, 0.26], [1, 1.2, 0.45])),
      part('Tiny horns', ...pair((s) => cone(0.05, 0.14, SHADOW_LIGHT, [s * 0.17, 1.42, 0], [0, 0, -s * 0.3], 6))),
      part('Big eyes', ...pair((s) => dot(0.075, SNOW, [s * 0.13, 1.06, 0.34], [1, 1.15, 0.5]))),
      part(
        'Pupils',
        ...pair((s) => dot(0.045, INK, [s * 0.13 + 0.01, 1.04, 0.37], [1, 1.1, 0.5])),
        ...pair((s) => dot(0.015, SNOW, [s * 0.13 + 0.03, 1.07, 0.39]))
      ),
      part('Blush', ...pair((s) => dot(0.05, BLUSH, [s * 0.25, 0.96, 0.3], [1, 1, 0.4]))),
      part('Shy smile', arc(0.04, 0.012, INK, [0, 0.95, 0.375], [0, 0, PI])),
      part(
        'Little arms',
        ...[-1, 1].flatMap((s) =>
          arm(
            [
              [s * 0.36, 0.86, 0.06],
              [s * 0.32, 0.92, 0.28]
            ],
            SHADOW,
            SHADOW_LIGHT,
            0.06
          )
        )
      ),
      part(
        'Lantern',
        rod([0.36, 0.86, 0.12], [lantern[0], lantern[1] + 0.14, lantern[2]], 0.012, INK, 4),
        cyl(0.05, 0.05, 0.03, INK, [lantern[0], lantern[1] + 0.12, lantern[2]], undefined, 8),
        ball(0.1, LANTERN, lantern, [1, 1.15, 1]),
        cyl(0.05, 0.05, 0.03, INK, [lantern[0], lantern[1] - 0.12, lantern[2]], undefined, 8)
      ),
      part(
        'Fireflies',
        ...(
          [
            [-0.62, 1.5, 0.1],
            [0.7, 1.4, 0.05],
            [-0.75, 0.9, 0.1],
            [0.6, 1.75, 0],
            [-0.45, 1.85, 0],
            [0.78, 1.05, 0.1]
          ] as const
        ).map(([x, y, z]) => dot(0.035, 0xf9e79f, [x, y, z]))
      )
    ];
  }
};
