// The Echo Caverns' companions as 3D toys: the same 12 parts, in the same order, as their 2D figures in
// rewards/characters/caverns.ts.
import { ball, box, cone, cyl, dot, gem, pair, ring, star, starSlab } from '../shapes';
import { GOLD, INK, PI, SNOW, aim, arm, head, music, part, rod, stage, type Maker } from '../toyKit';
import { BLUSH, MOUTH, arc, face, headIn, legs, lerp, shift, shoes, torso, type V3 } from './body';

const RED = 0xc0392b,
  BLACK = 0x1c1c22;

export const CAVERNS_TOYS: Record<string, Maker> = {
  littleStar: () => {
    const STAR = 0xf7d354,
      CAP = 0x5b7fd6,
      cy = 1.03; // the star's middle
    const capBase: V3 = [0, 1.54, 0],
      bend: V3 = [0.08, 1.86, 0],
      tip: V3 = [0.46, 1.8, 0];
    return [
      stage(),
      part(
        'Cloud',
        ...(
          [
            [-0.48, 0.24, 0, 0.18],
            [-0.25, 0.32, 0.04, 0.21],
            [0, 0.35, 0, 0.23],
            [0.25, 0.32, 0.04, 0.21],
            [0.48, 0.24, 0, 0.18],
            [-0.2, 0.22, -0.18, 0.18],
            [0.2, 0.22, -0.18, 0.18]
          ] as const
        ).map(([x, y, z, r], k) => gem(r, k % 2 ? 0xeaf2f8 : SNOW, [x, y, z]))
      ),
      part(
        'Glow',
        ...[0, 1, 2, 3, 4].map((k) => {
          const a = PI / 2 + PI / 5 + (k * 2 * PI) / 5;
          const at = (d: number): V3 => [Math.cos(a) * d, cy + Math.sin(a) * d, -0.04];
          return rod(at(0.46), at(0.68), 0.022, 0xf9e79f, 4);
        })
      ),
      part('Star', starSlab(0.66, 0.33, 0.16, STAR, [0, cy, 0]), starSlab(0.72, 0.37, 0.1, 0xe0a82e, [0, cy, -0.03])),
      part(
        'Shine',
        dot(0.1, 0xfff8d6, [-0.23, 1.2, 0.11], [1, 0.5, 0.3], [0, 0, 0.6]),
        dot(0.03, 0xfff8d6, [-0.33, 1.08, 0.1], [1, 1, 0.4])
      ),
      part(
        'Little legs',
        ...pair((s) => rod([s * 0.1, 0.62, 0.1], [s * 0.13, 0.38, 0.28], 0.035, 0xe0a82e)),
        ...pair((s) => dot(0.08, CAP, [s * 0.14, 0.35, 0.33], [1, 0.6, 1.4]))
      ),
      part(
        'Eyes',
        ...pair((s) => dot(0.06, INK, [s * 0.14, 1.07, 0.16], [1, 1, 0.5])),
        ...pair((s) => dot(0.02, SNOW, [s * 0.14 + 0.02, 1.095, 0.19]))
      ),
      part('Cheeks', ...pair((s) => dot(0.055, BLUSH, [s * 0.25, 0.95, 0.12], [1, 1, 0.4]))),
      part('Smile', dot(0.07, MOUTH, [0, 0.93, 0.15], [1.1, 0.6, 0.4])),
      part(
        'Nightcap',
        cyl(0.2, 0.2, 0.09, SNOW, capBase, undefined, 12),
        aim(cyl(0.13, 0.19, 0.33, CAP, [0, 0, 0], undefined, 12), capBase, bend),
        dot(0.13, CAP, bend),
        aim(cone(0.13, 0.39, CAP, [0, 0, 0]), bend, tip),
        gem(0.07, SNOW, tip)
      ),
      part(
        'Twinkles',
        ...(
          [
            [-0.78, 1.66, 0.07],
            [0.8, 1.43, 0.06],
            [-0.74, 0.74, 0.05],
            [0.85, 0.71, 0.06],
            [0.69, 2.02, 0.05],
            [-0.55, 1.98, 0.04]
          ] as const
        ).map(([x, y, r]) => star(r, 0xfff3b0, [x, y, 0.1]))
      ),
      part(
        'Lullaby',
        ...music(
          [
            [0.84, 0.86],
            [1.0, 1.06],
            [0.86, 1.24]
          ],
          0xaed6f1
        )
      )
    ];
  },

  pierrot: () => {
    const PALE = 0xfbeee6;
    const smock = cyl(0.26, 0.42, 0.71, SNOW, [0, 0.935, 0], undefined, 12);
    smock.scale.z = 0.75;
    // where the smock's front is at height y
    const front = (y: number) => (0.26 + (0.16 * (1.29 - y)) / 0.71) * 0.75;
    const moon = ring(0.16, 0.06, 0xfdebd0, [-0.66, 1.86, -0.2], [0, 0, 1.4], 3.5, [6, 12]);
    return [
      part('Moonlight', cyl(0.75, 0.8, 0.08, 0x34495e, [0, 0.04, 0], undefined, 16), moon),
      part(
        'Slippers',
        ...pair((s) => dot(0.12, BLACK, [s * 0.14, 0.12, 0.05], [1, 0.45, 1.5])),
        ...pair((s) => dot(0.035, BLACK, [s * 0.16, 0.16, 0.24]))
      ),
      part('Baggy trousers', ...pair((s) => cyl(0.12, 0.15, 0.52, SNOW, [s * 0.14, 0.4, 0]))),
      part('Blouse', smock),
      part('Pompom buttons', ...[1.03, 0.85, 0.67].map((y) => dot(0.055, BLACK, [0, y, front(y) + 0.01]))),
      part(
        'Ruff',
        ...Array.from({ length: 9 }, (_, k) => {
          const a = (k / 9) * PI * 2;
          return dot(0.075, SNOW, [Math.sin(a) * 0.2, 1.29, Math.cos(a) * 0.17]);
        })
      ),
      part(
        'Long sleeves',
        ...arm(
          [
            [-0.3, 1.2, 0],
            [-0.39, 0.95, 0.04],
            [-0.37, 0.76, 0.06]
          ],
          SNOW,
          PALE,
          0.085
        ),
        ...arm(
          [
            [0.3, 1.2, 0],
            [0.53, 1.32, 0.02],
            [0.65, 1.58, 0.04]
          ],
          SNOW,
          PALE,
          0.085
        )
      ),
      headIn(PALE),
      face('small', false, ...pair((s) => arc(0.035, 0.009, INK, [s * 0.08, 1.615, 0.195], [0, 0, 0]))),
      part('Skullcap', ball(0.232, BLACK, [0, 1.7, -0.01], [1, 0.5, 1])),
      part(
        'Candlestick',
        cyl(0.12, 0.09, 0.035, GOLD, [0.66, 1.645, 0.04], undefined, 12),
        cyl(0.05, 0.05, 0.24, SNOW, [0.66, 1.78, 0.04], undefined, 8),
        dot(0.02, 0xd5dbdb, [0.69, 1.86, 0.08], [1, 1.6, 1]),
        ring(0.04, 0.012, GOLD, [0.8, 1.62, 0.04], [0, 0, -PI / 2], PI, [4, 8])
      ),
      part(
        'Flame',
        ball(0.05, 0xf5b041, [0.66, 1.96, 0.04], [1, 1.8, 1]),
        dot(0.025, 0xfdebd0, [0.66, 1.94, 0.08], [1, 1.5, 0.6])
      )
    ];
  },

  farmer: () => {
    const SHIRT = 0x82c99a,
      LINE = 0x1e8449,
      DENIM = 0x3b5b8c,
      STEEL = 0x7f8c8d,
      HAY = 0xe9c46a,
      pole = -0.5; // the pitchfork, before the farmer steps aside
    const person = (...parts: ReturnType<typeof part>[]) => shift(-0.16, 0, ...parts);
    const strap = (s: number) =>
      (
        [
          [s * 0.17, 1.1, 0.17],
          [s * 0.2, 1.3, 0.1],
          [s * 0.2, 1.3, -0.12],
          [s * 0.12, 0.95, -0.17]
        ] as V3[]
      ).flatMap((p, i, all) => (i ? [rod(all[i - 1], p, 0.03, DENIM, 4)] : []));
    return [
      part(
        'Farmyard',
        cyl(0.95, 1.0, 0.08, 0xc49a6c, [0, 0.04, 0], undefined, 16),
        ...(
          [
            [-0.72, 0.3],
            [-0.6, 0.5],
            [0.75, 0.45],
            [0.2, 0.7]
          ] as const
        ).map(([x, z]) => cone(0.04, 0.12, HAY, [x, 0.13, z], undefined, 5))
      ),
      ...person(
        part('Boots', ...shoes(0x2e4d3a, 0.16)),
        part('Overall legs', ...legs(DENIM, 0.24, 0.66)),
        part(
          'Plaid shirt',
          torso(SHIRT),
          ...[0.165, -0.165].flatMap((z) => [
            ...pair((s) => box(0.03, 0.68, 0.012, LINE, [s * 0.16, 0.95, z])),
            ...[1.1, 0.87].map((y) => box(0.52, 0.03, 0.012, LINE, [0, y, z]))
          ])
        ),
        part(
          'Overall bib',
          box(0.54, 0.23, 0.34, DENIM, [0, 0.69, 0]),
          box(0.37, 0.34, 0.02, DENIM, [0, 0.93, 0.17]),
          box(0.18, 0.11, 0.01, 0x2e4a7d, [0, 0.98, 0.185]),
          ...strap(1),
          ...strap(-1),
          ...pair((s) => dot(0.025, GOLD, [s * 0.15, 1.08, 0.19]))
        ),
        part(
          'Pitchfork',
          cyl(0.025, 0.025, 1.75, 0xa0522d, [pole, 0.95, 0.1], undefined, 6),
          box(0.26, 0.03, 0.03, STEEL, [pole, 1.83, 0.1]),
          ...[-0.115, -0.046, 0.046, 0.115].map((dx) =>
            cyl(0.012, 0.008, 0.26, STEEL, [pole + dx, 1.97, 0.1], undefined, 4)
          )
        ),
        part(
          'Arms',
          ...arm(
            [
              [-0.3, 1.2, 0],
              [-0.42, 0.92, 0.1],
              [pole + 0.01, 0.98, 0.13]
            ],
            SHIRT
          ),
          ...arm(
            [
              [0.3, 1.2, 0],
              [0.46, 0.97, 0],
              [0.3, 0.78, 0.08]
            ],
            SHIRT
          )
        ),
        head(),
        face(
          'smile',
          false,
          ...pair((s) => ring(0.055, 0.01, INK, [s * 0.08, 1.56, 0.205], [0, 0, 0], 2 * PI, [4, 10])),
          box(0.04, 0.012, 0.012, INK, [0, 1.565, 0.215]),
          ...pair((s) => dot(0.06, 0xecf0f1, [s * 0.05, 1.485, 0.205], [1.3, 0.55, 0.6], [0, 0, s * 0.3]))
        ),
        part(
          'Straw hat',
          cyl(0.4, 0.4, 0.03, 0xf4d03f, [0, 1.75, 0], undefined, 16),
          ball(0.22, 0xf7dc6f, [0, 1.76, 0], [1, 0.95, 1]),
          cyl(0.225, 0.225, 0.06, RED, [0, 1.8, 0], undefined, 12)
        )
      ),
      part(
        'Rooster’s tail',
        ...(
          [
            [0.78, 0.5, 0, 0.9, 0.92],
            [0.8, 0.48, 0.05, 1.0, 0.8],
            [0.78, 0.46, -0.05, 0.98, 0.62]
          ] as const
        ).map(([x0, y0, z, x1, y1]) => aim(cone(0.07, 0.46, 0x1e5631, [0, 0, 0]), [x0, y0, z], [x1, y1, z]))
      ),
      part(
        'Rooster',
        ...pair((s) => rod([0.6, 0.3, s * 0.05], [0.58, 0.08, s * 0.05], 0.02, 0xf1c40f, 4)),
        ball(0.17, 0xc0582b, [0.67, 0.44, 0], [1.15, 0.95, 0.9]),
        ...pair((s) => dot(0.12, 0x922b21, [0.71, 0.42, s * 0.13], [1, 0.7, 0.3])),
        aim(dot(0.075, 0xe59866, [0, 0, 0], [1, 1.9, 1]), [0.58, 0.5, 0], [0.54, 0.74, 0]),
        ball(0.1, 0xe59866, [0.54, 0.76, 0]),
        ...[0.48, 0.54, 0.6].map((x, k) => dot(0.045, 0xe74c3c, [x, 0.87 - Math.abs(k - 1) * 0.02, 0])),
        cone(0.035, 0.09, 0xf1c40f, [0.42, 0.75, 0], [0, 0, PI / 2], 4),
        dot(0.035, 0xe74c3c, [0.46, 0.66, 0], [1, 1.4, 0.8]),
        ...pair((s) => dot(0.018, INK, [0.5, 0.79, s * 0.085]))
      )
    ];
  },

  minuetDancer: () => {
    const COAT = 0xec9a94,
      LACE = SNOW,
      WIG = 0xf4f6f7,
      PARQUET = 0xc8a165;
    const skirtFront = (x: number, r: number) => Math.sqrt(r * r - x * x);
    const left: V3[] = [
        [-0.3, 1.2, 0],
        [-0.46, 1.0, 0.08],
        [-0.25, 1.03, 0.24]
      ],
      right: V3[] = [
        [0.3, 1.2, 0],
        [0.55, 1.03, 0.05],
        [0.76, 1.1, 0.08]
      ];
    return [
      part(
        'Ballroom floor',
        cyl(0.8, 0.85, 0.08, PARQUET, [0, 0.04, 0], undefined, 16),
        ...(
          [
            [0, 0.45],
            [-0.45, 0],
            [0.45, 0],
            [0, -0.45],
            [-0.32, 0.32],
            [0.32, 0.32]
          ] as const
        ).map(([x, z]) => box(0.2, 0.01, 0.2, 0xa47c48, [x, 0.085, z], [0, PI / 4, 0]))
      ),
      part(
        'Buckled shoes',
        ...shoes(0x5b2c6f),
        ...pair((s) => box(0.08, 0.05, 0.02, GOLD, [s * 0.12, 0.16, 0.19])),
        ...pair((s) => box(0.06, 0.06, 0.06, RED, [s * 0.12, 0.11, -0.12]))
      ),
      part('Stockings', ...legs(SNOW, 0.2, 0.46, 0.075)),
      part('Breeches', ...legs(0xc39bd3, 0.44, 0.66, 0.1)),
      part(
        'Frock coat',
        torso(COAT, 0.78),
        cyl(0.3, 0.42, 0.28, COAT, [0, 0.66, 0], undefined, 12),
        ...pair((s) => rod([s * 0.115, 1.28, 0.17], [s * 0.12, 0.8, 0.17], 0.012, GOLD, 4)),
        ...pair((s) =>
          rod(
            [s * 0.12, 0.8, skirtFront(0.12, 0.3) + 0.01],
            [s * 0.15, 0.53, skirtFront(0.15, 0.42) + 0.01],
            0.012,
            GOLD,
            4
          )
        )
      ),
      part(
        'Waistcoat',
        box(0.22, 0.48, 0.02, 0xfdf2e9, [0, 1.04, 0.165]),
        ...[1.08, 0.96, 0.86].map((y) => dot(0.02, GOLD, [0, y, 0.18]))
      ),
      part(
        'Lace jabot',
        ...(
          [
            [0, 1.25, 0.18],
            [-0.045, 1.17, 0.19],
            [0.045, 1.17, 0.19],
            [0, 1.1, 0.19]
          ] as const
        ).map(([x, y, z]) => dot(0.065, LACE, [x, y, z]))
      ),
      part(
        'Arms',
        ...arm(left, COAT),
        ...arm(right, COAT),
        dot(0.075, LACE, lerp(left[1], left[2], 0.8)),
        dot(0.075, LACE, lerp(right[1], right[2], 0.8))
      ),
      head(),
      face(
        'small',
        false,
        ...pair((s) => box(0.04, 0.012, 0.012, INK, [s * 0.115, 1.585, 0.19], [0, 0, s * 0.6])),
        dot(0.013, INK, [0.12, 1.5, 0.18])
      ),
      part(
        'Powdered wig',
        gem(0.15, WIG, [0, 1.74, -0.02]),
        ...pair((s) => gem(0.12, WIG, [s * 0.15, 1.69, 0])),
        gem(0.18, WIG, [0, 1.58, -0.12]),
        ...pair((s) => dot(0.085, WIG, [s * 0.23, 1.54, 0])),
        ...pair((s) => dot(0.08, WIG, [s * 0.24, 1.41, -0.02]))
      ),
      part(
        'Hair bow',
        ...pair((s) => cone(0.06, 0.13, BLACK, [0.17 + s * 0.08, 1.33, -0.14], [0, 0, (-s * PI) / 2], 4)),
        dot(0.035, BLACK, [0.17, 1.33, -0.14]),
        ...pair((s) => rod([0.17, 1.32, -0.14], [0.17 + s * 0.04, 1.18, -0.16], 0.015, BLACK, 4))
      )
    ];
  }
};
