// Meadowvale's companions as 3D toys: the same 12 parts, in the same order, as their 2D figures in
// rewards/characters/meadowvale.ts.
import type { Object3D } from 'three';
import { ball, box, cone, cyl, dot, gem, pair, ring, star } from '../shapes';
import {
  BROWN,
  CRIMSON,
  GOLD,
  INK,
  PI,
  SKIN,
  SNOW,
  WHITE,
  face,
  head,
  music,
  part,
  stage,
  type Maker
} from '../toyKit';

const GRASS = 0x7dbb5a,
  WOOD = 0xa0522d,
  DARK_WOOD = 0x8b5a2b,
  BLUSH = 0xf1948a,
  WOOL_EDGE = 0xcfd8dc,
  PINK = 0xf1948a,
  SKY = 0x5dade2,
  LEAF = 0x27ae60;

/** A grassy disc to stand on. */
const meadow = (color = GRASS) => cyl(0.85, 0.9, 0.08, color, [0, 0.04, 0], undefined, 16);

/** A "Z" of three thin bars, facing the front, `size` tall. */
function zed(x: number, y: number, size: number, color: number): Object3D[] {
  const t = size * 0.18;
  return [
    box(size, t, t, color, [x, y + size / 2, 0]),
    box(t, size * 1.25, t, color, [x, y, 0], [0, 0, -0.9]),
    box(size, t, t, color, [x, y - size / 2, 0])
  ];
}

/** Rosy cheeks on a face centered at (x, y), its front at z. */
const cheeks = (x: number, y: number, z: number, apart = 0.13) =>
  pair((s) => dot(0.035, BLUSH, [x + s * apart, y, z], [1, 1, 0.5]));

export const MEADOWVALE_TOYS: Record<string, Maker> = {
  lamb: () => {
    const hx = -0.5; // the head, out in front of the fleece on the left
    const parts = [
      part('Meadow', meadow(), ...[-0.6, 0.55, 0.1].map((x) => cone(0.05, 0.14, 0x4e8a35, [x, 0.14, 0.55]))),
      part(
        'Back legs',
        ...pair((s) => cyl(0.065, 0.065, 0.4, 0x5f5450, [0.32, 0.25, s * 0.18])),
        ...pair((s) => box(0.14, 0.07, 0.14, 0x2e2622, [0.32, 0.05, s * 0.18]))
      ),
      part(
        'Front legs',
        ...pair((s) => cyl(0.065, 0.065, 0.4, 0x6d615c, [-0.3, 0.25, s * 0.18])),
        ...pair((s) => box(0.14, 0.07, 0.14, 0x2e2622, [-0.3, 0.05, s * 0.18]))
      ),
      part(
        'Fleece',
        gem(0.42, WHITE, [0, 0.78, 0], [1.35, 0.85, 0.95]),
        ...(
          [
            [-0.35, 1.0, 0.12],
            [-0.05, 1.08, 0.16],
            [0.3, 1.0, 0.12],
            [0.1, 1.04, -0.2],
            [-0.3, 0.96, -0.18],
            [0.5, 0.8, 0]
          ] as const
        ).map(([x, y, z]) => gem(0.2, WHITE, [x, y, z]))
      ),
      part(
        'Curls',
        ...(
          [
            [-0.15, 0.9, 0.4],
            [0.2, 0.82, 0.4],
            [0.05, 0.62, 0.42],
            [0.35, 0.6, 0.34]
          ] as const
        ).map(([x, y, z]) => dot(0.05, WOOL_EDGE, [x, y, z], [1, 1, 0.5]))
      ),
      part('Tail', gem(0.12, WHITE, [0.68, 0.92, 0])),
      part('Head', ball(0.22, 0xf2d7c0, [hx, 1.06, 0.18], [0.95, 1.1, 1])),
      part(
        'Ears',
        ...pair((s) => ball(0.1, 0xe2bea0, [hx + s * 0.24, 1.12, 0.12], [1.5, 0.5, 0.7], [0, 0, -s * 0.35]))
      ),
      part(
        'Wool cap',
        ...(
          [
            [-0.08, 1.27, 0.12],
            [0.08, 1.27, 0.12],
            [0, 1.32, 0.02]
          ] as const
        ).map(([x, y, z]) => gem(0.09, WHITE, [hx + x, y, z]))
      ),
      part(
        'Face',
        ...pair((s) => dot(0.03, INK, [hx + s * 0.07, 1.08, 0.37])),
        ...cheeks(hx, 1.0, 0.35, 0.12),
        cone(0.035, 0.05, 0xb0605a, [hx, 0.99, 0.38], [PI, 0, 0], 3)
      ),
      part('Bell collar', cyl(0.15, 0.17, 0.06, CRIMSON, [hx, 0.88, 0.16]), dot(0.06, GOLD, [hx, 0.8, 0.32])),
      part(
        'School bag',
        box(0.32, 0.24, 0.08, CRIMSON, [0.2, 0.82, 0.42]),
        box(0.33, 0.07, 0.09, 0xa93226, [0.2, 0.9, 0.43]),
        box(0.07, 0.06, 0.02, GOLD, [0.2, 0.84, 0.47]),
        box(0.05, 0.05, 0.5, 0x8e5b2f, [0.2, 1.02, 0.18], [0.5, 0, 0])
      )
    ];
    // short legs: everything above them sits a little lower
    for (const p of parts.slice(3)) p.position.y -= 0.1;
    return parts;
  },

  baker: () => [
    stage(),
    part('Clogs', ...pair((s) => box(0.18, 0.14, 0.3, 0x6e4b2a, [s * 0.12, 0.15, 0.04]))),
    part('Checked trousers', ...pair((s) => cyl(0.09, 0.09, 0.42, 0x5d6d7e, [s * 0.12, 0.43, 0]))),
    part('Baker’s whites', box(0.52, 0.68, 0.32, SNOW, [0, 0.95, 0])),
    part(
      'Apron',
      box(0.46, 0.5, 0.02, 0xaed6f1, [0, 0.68, 0.17]),
      ...[-0.12, 0, 0.12].map((x) => box(0.035, 0.5, 0.01, SKY, [x, 0.68, 0.185])),
      box(0.56, 0.05, 0.36, SKY, [0, 0.93, 0])
    ),
    part(
      'Neckerchief',
      cone(0.1, 0.16, CRIMSON, [0, 1.18, 0.17], [PI, 0, 0], 3),
      ...pair((s) => dot(0.025, WOOL_EDGE, [s * 0.1, 1.08, 0.17]))
    ),
    part(
      'Arms',
      cyl(0.08, 0.08, 0.46, SNOW, [-0.33, 0.95, 0.05], [0, 0, 0.25]),
      ball(0.07, SKIN, [-0.38, 0.7, 0.08]),
      cyl(0.08, 0.08, 0.54, SNOW, [0.44, 1.42, 0], [0, 0, -0.59]),
      ball(0.07, SKIN, [0.6, 1.66, 0])
    ),
    head(),
    face('Face', ...pair((s) => dot(0.06, 0x6e4b2a, [s * 0.055, 1.44, 0.2], [1.2, 0.5, 0.5], [0, 0, s * 0.3]))),
    part(
      'Chef’s hat',
      cyl(0.2, 0.2, 0.12, SNOW, [0, 1.72, 0]),
      gem(0.17, SNOW, [0, 1.9, 0], [1.3, 0.9, 1.3]),
      ...pair((s) => gem(0.12, SNOW, [s * 0.15, 1.86, 0]))
    ),
    part('Baking tray', box(0.66, 0.04, 0.38, WOOD, [0.62, 1.74, 0])),
    part(
      'Hot cross buns',
      ...[0.42, 0.62, 0.82].flatMap((x, k) => [
        ball(0.1, 0xd68a3c, [x, 1.81, k === 1 ? 0.06 : -0.04], [1, 0.65, 1]),
        box(0.14, 0.015, 0.025, 0xfdf2e9, [x, 1.875, k === 1 ? 0.06 : -0.04]),
        box(0.025, 0.015, 0.14, 0xfdf2e9, [x, 1.875, k === 1 ? 0.06 : -0.04])
      ])
    )
  ],

  brotherJohn: () => [
    stage(),
    part(
      'Sandals',
      ...pair((s) => box(0.18, 0.05, 0.3, 0x6e4b2a, [s * 0.14, 0.1, 0.12])),
      ...pair((s) => ball(0.07, SKIN, [s * 0.14, 0.14, 0.22], [1.1, 0.6, 1]))
    ),
    part('Habit', cyl(0.24, 0.5, 1.25, 0x7b4a2a, [0, 0.7, 0])),
    part('Cowl', ring(0.24, 0.08, 0x5e3720, [0, 1.3, 0])),
    part(
      'Rope belt',
      cyl(0.335, 0.335, 0.04, 0xf0e6d2, [0, 0.9, 0]),
      cyl(0.015, 0.015, 0.3, 0xf0e6d2, [-0.1, 0.74, 0.37]),
      ...[0.74, 0.6].map((y) => dot(0.035, 0xf0e6d2, [-0.1, y, 0.38]))
    ),
    part(
      'Sleeves',
      ...pair((s) => cyl(0.09, 0.14, 0.46, 0x8d5a36, [s * 0.16, 1.05, 0.14], [-0.9, 0, -s * 0.5])),
      ...pair((s) => dot(0.065, SKIN, [s * 0.05, 0.94, 0.32]))
    ),
    head(),
    part('Fringe', ring(0.175, 0.05, 0x8b5a2b, [0, 1.65, 0]), dot(0.07, 0xfdfefe, [-0.05, 1.74, 0.03], [1, 0.4, 0.8])),
    part(
      'Sleepy face',
      ...pair((s) => box(0.07, 0.016, 0.02, INK, [s * 0.08, 1.56, 0.205])),
      ...cheeks(0, 1.48, 0.17),
      dot(0.04, 0x922b21, [0, 1.44, 0.2], [1, 1.2, 0.5])
    ),
    part('Zzz', ...zed(-0.4, 1.86, 0.1, SKY), ...zed(-0.55, 2.04, 0.14, SKY), ...zed(-0.74, 2.26, 0.18, SKY)),
    part(
      'Bell post',
      box(0.09, 2.1, 0.09, DARK_WOOD, [0.82, 1.05, -0.1]),
      box(0.56, 0.08, 0.1, WOOD, [0.6, 2.08, -0.1]),
      box(0.05, 0.3, 0.05, DARK_WOOD, [0.7, 1.9, -0.1], [0, 0, -0.75])
    ),
    part(
      'Morning bell',
      cyl(0.03, 0.03, 0.06, INK, [0.48, 2.0, -0.1]),
      cyl(0.07, 0.18, 0.26, GOLD, [0.5, 1.84, -0.1], [0, 0, 0.25]),
      dot(0.045, 0xa67c00, [0.53, 1.68, -0.1])
    )
  ],

  page: () => [
    part('Snow', meadow(SNOW)),
    part('Cloak', cone(0.5, 1.0, 0xa93226, [0, 0.75, -0.12]), ring(0.48, 0.05, SNOW, [0, 0.27, -0.12])),
    part(
      'Fur boots',
      ...pair((s) => box(0.18, 0.14, 0.28, 0x6e4b2a, [s * 0.12, 0.15, 0.04])),
      ...pair((s) => cyl(0.11, 0.11, 0.07, SNOW, [s * 0.12, 0.25, 0.02]))
    ),
    part('Hose', ...pair((s) => cyl(0.07, 0.07, 0.42, 0x1e8449, [s * 0.12, 0.45, 0]))),
    part('Tunic', box(0.5, 0.66, 0.3, 0x2e86ab, [0, 0.95, 0]), box(0.52, 0.06, 0.32, GOLD, [0, 0.65, 0])),
    part(
      'Belt and pouch',
      box(0.54, 0.07, 0.34, BROWN, [0, 0.86, 0]),
      box(0.08, 0.08, 0.02, GOLD, [0, 0.86, 0.17]),
      box(0.12, 0.14, 0.06, DARK_WOOD, [0.16, 0.74, 0.17])
    ),
    part(
      'Arms',
      ...pair((s) => cyl(0.075, 0.075, 0.46, 0x2e86ab, [s * 0.3, 0.98, 0.1], [-0.5, 0, -s * 0.3])),
      ...pair((s) => ball(0.07, SKIN, [s * 0.36, 0.8, 0.22]))
    ),
    head(),
    face(),
    part(
      'Fur hat',
      cone(0.21, 0.32, 0xa93226, [0, 1.86, 0]),
      cyl(0.24, 0.24, 0.09, SNOW, [0, 1.7, 0]),
      dot(0.05, SNOW, [0, 2.04, 0])
    ),
    part(
      'Pine logs',
      ...(
        [
          [-0.38, 0.9],
          [-0.38, 1.04],
          [-0.52, 0.97]
        ] as const
      ).flatMap(([x, y]) => [
        cyl(0.065, 0.065, 0.56, DARK_WOOD, [x, y, 0.12], [PI / 2, 0, 0], 8),
        cyl(0.055, 0.055, 0.01, 0xe5c49a, [x, y, 0.405], [PI / 2, 0, 0], 8)
      ])
    ),
    part(
      'Snowfall',
      ...(
        [
          [-0.8, 1.7, 0.2],
          [0.7, 1.9, 0],
          [0.85, 1.2, 0.3],
          [-0.9, 1.0, 0],
          [0.6, 0.6, 0.5],
          [-0.5, 2.1, -0.2]
        ] as const
      ).map(([x, y, z]) => star(0.05, SNOW, [x, y, z])),
      ...(
        [
          [-0.55, 0.45],
          [-0.4, 0.62],
          [0.45, 0.55],
          [0.6, 0.38]
        ] as const
      ).map(([x, z]) => dot(0.06, 0xaab7b8, [x, 0.085, z], [1, 0.15, 1.6]))
    )
  ],

  beethoven: () => [
    stage(),
    part('Tailcoat', cone(0.5, 1.0, 0x1a5276, [0, 0.75, -0.12])),
    part(
      'Buckled shoes',
      ...pair((s) => box(0.18, 0.12, 0.28, INK, [s * 0.12, 0.14, 0.04])),
      ...pair((s) => box(0.08, 0.06, 0.02, GOLD, [s * 0.12, 0.16, 0.19]))
    ),
    part('Breeches', ...pair((s) => cyl(0.08, 0.08, 0.42, 0xf3e5ab, [s * 0.12, 0.43, 0]))),
    part(
      'Waistcoat',
      box(0.5, 0.66, 0.3, 0x1a5276, [0, 0.95, 0]),
      box(0.24, 0.62, 0.02, 0xd4ac0d, [0, 0.95, 0.155]),
      ...[1.08, 0.94, 0.8].map((y) => dot(0.022, 0x7d6608, [0, y, 0.17]))
    ),
    part('Cravat', gem(0.1, SNOW, [0, 1.22, 0.14], [1.3, 1, 0.8]), gem(0.07, SNOW, [0, 1.12, 0.17])),
    part(
      'Arms',
      cyl(0.075, 0.075, 0.46, 0x1a5276, [-0.3, 1.0, 0.12], [-0.7, 0, 0.4]),
      ball(0.07, SKIN, [-0.38, 0.86, 0.3]),
      cyl(0.075, 0.075, 0.52, 0x1a5276, [0.42, 1.42, 0], [0, 0, -0.55]),
      ball(0.07, SKIN, [0.58, 1.66, 0])
    ),
    head(),
    face('Face', ...pair((s) => box(0.1, 0.025, 0.02, 0x4d5656, [s * 0.08, 1.63, 0.2], [0, 0, -s * 0.2]))),
    part(
      'Wild hair',
      ...(
        [
          [0, 1.78, -0.02],
          [-0.15, 1.72, -0.04],
          [0.15, 1.72, -0.04],
          [-0.23, 1.58, -0.04],
          [0.23, 1.58, -0.04],
          [-0.24, 1.44, -0.07],
          [0.24, 1.44, -0.07],
          [0, 1.62, -0.18],
          [-0.13, 1.66, -0.15],
          [0.13, 1.66, -0.15]
        ] as const
      ).map(([x, y, z]) => gem(0.11, 0x7b7d7d, [x, y, z])),
      cone(0.05, 0.16, 0x7b7d7d, [-0.36, 1.66, -0.05], [0, 0, 1.1], 5),
      cone(0.05, 0.16, 0x7b7d7d, [0.36, 1.68, -0.05], [0, 0, -1.1], 5),
      cone(0.05, 0.16, 0x7b7d7d, [0.06, 1.92, -0.04], [0, 0, -0.3], 5)
    ),
    part(
      'Score',
      box(0.34, 0.26, 0.02, SNOW, [-0.4, 1.0, 0.38], [-0.3, 0, 0.2]),
      ...[-0.48, -0.4, -0.32].map((x, k) => dot(0.022, INK, [x, 0.98 + k * 0.03, 0.4]))
    ),
    part(
      'Baton',
      cyl(0.012, 0.012, 0.42, SNOW, [0.72, 1.84, 0], [0, 0, -0.7]),
      ...music([
        [0.85, 1.35],
        [-0.7, 1.7]
      ])
    )
  ],

  cake: () => {
    const drips = (r: number, y: number, n: number) =>
      Array.from({ length: n }, (_, k) => {
        const a = (k / n) * PI * 2;
        return dot(0.06, SNOW, [Math.cos(a) * r, y, Math.sin(a) * r], [1, 1.5, 1]);
      });
    return [
      part(
        'Cake stand',
        cyl(0.18, 0.25, 0.14, 0xaed6f1, [0, 0.07, 0]),
        cyl(0.82, 0.82, 0.05, 0xd6eaf8, [0, 0.165, 0], undefined, 16)
      ),
      part('Bottom layer', cyl(0.6, 0.6, 0.6, PINK, [0, 0.49, 0], undefined, 16)),
      part('Frosting', cyl(0.62, 0.62, 0.07, SNOW, [0, 0.8, 0], undefined, 16), ...drips(0.6, 0.74, 10)),
      part('Top layer', cyl(0.42, 0.42, 0.42, PINK, [0, 1.04, 0], undefined, 16)),
      part('Icing', cyl(0.44, 0.44, 0.07, SNOW, [0, 1.27, 0], undefined, 16), ...drips(0.42, 1.21, 8)),
      part(
        'Sprinkles',
        ...(
          [
            [0.2, 1.31, 0.2, GOLD],
            [-0.25, 1.31, 0.05, SKY],
            [0.05, 1.31, -0.25, 0x58d68d],
            [-0.4, 0.85, 0.35, 0xaf7ac5],
            [0.45, 0.85, 0.3, GOLD],
            [0.15, 0.85, 0.52, SKY]
          ] as const
        ).map(([x, y, z, c], k) => box(0.07, 0.02, 0.025, c, [x, y, z], [0, k, 0]))
      ),
      part(
        'Strawberries',
        ...[-0.9, 0.9, 2.3, -2.3].flatMap((a) => {
          const x = Math.sin(a) * 0.52,
            z = Math.cos(a) * 0.52;
          return [
            cone(0.07, 0.13, 0xe74c3c, [x, 0.9, z], [PI, 0, 0], 8),
            cone(0.06, 0.04, LEAF, [x, 0.98, z], undefined, 6)
          ];
        })
      ),
      part(
        'Arms',
        ...pair((s) => cyl(0.035, 0.035, 0.42, PINK, [s * 0.75, 0.66, 0], [0, 0, s * 0.85])),
        ...pair((s) => gem(0.08, SNOW, [s * 0.92, 0.82, 0]))
      ),
      part(
        'Face',
        ...pair((s) => dot(0.045, INK, [s * 0.13, 0.56, 0.59])),
        ...cheeks(0, 0.46, 0.585, 0.22),
        ball(0.07, 0x922b21, [0, 0.43, 0.58], [1.3, 0.8, 0.4])
      ),
      part(
        'Candles',
        ...pair((s) => cyl(0.04, 0.04, 0.3, SNOW, [s * 0.18, 1.45, 0])),
        ...pair((s) => cyl(0.045, 0.045, 0.03, s < 0 ? SKY : 0xe74c3c, [s * 0.18, 1.4, 0], undefined, 8)),
        ...pair((s) => cyl(0.045, 0.045, 0.03, s < 0 ? SKY : 0xe74c3c, [s * 0.18, 1.5, 0], undefined, 8))
      ),
      part(
        'Flames',
        ...pair((s) => cone(0.05, 0.14, GOLD, [s * 0.18, 1.7, 0])),
        ...pair((s) => dot(0.03, 0xe67e22, [s * 0.18, 1.66, 0.02]))
      ),
      part(
        'Confetti',
        ...(
          [
            [-0.85, 1.5, 0.1, SKY],
            [0.8, 1.55, 0.1, 0xf4d03f],
            [-0.6, 1.95, -0.1, 0xaf7ac5],
            [0.55, 1.95, -0.1, 0x58d68d],
            [-0.95, 1.1, 0.2, 0xe74c3c],
            [0.95, 1.1, 0.2, SKY],
            [0, 2.05, 0, 0xf4d03f]
          ] as const
        ).map(([x, y, z, c], k) => box(0.06, 0.1, 0.015, c, [x, y, z], [k * 0.7, k, k * 0.4]))
      )
    ];
  },

  mockingbird: () => [
    part(
      'Valley',
      meadow(),
      gem(0.3, GRASS, [-0.55, 0.08, -0.35], [1.3, 0.5, 1]),
      gem(0.25, GRASS, [0.6, 0.08, -0.4], [1.3, 0.5, 1])
    ),
    part(
      'Fence post',
      box(0.32, 0.8, 0.32, WOOD, [0, 0.48, 0]),
      cone(0.25, 0.12, DARK_WOOD, [0, 0.94, 0], [0, PI / 4, 0], 4)
    ),
    part(
      'Tail',
      box(0.16, 0.05, 0.72, 0x4d5656, [0, 1.05, -0.45], [-0.55, 0, 0]),
      box(0.16, 0.055, 0.1, SNOW, [0, 0.88, -0.75], [-0.55, 0, 0])
    ),
    part('Feet', ...pair((s) => cyl(0.02, 0.02, 0.14, 0x4d5656, [s * 0.08, 1.02, 0.05]))),
    part('Body', gem(0.38, 0x95a5a6, [0, 1.3, 0], [0.95, 0.85, 1.05])),
    part('Belly', gem(0.27, 0xf2f3f4, [0, 1.22, 0.15], [0.9, 0.95, 0.8])),
    part(
      'Wings',
      ...pair((s) => ball(0.28, 0x5d6d7e, [s * 0.3, 1.32, -0.06], [0.35, 0.7, 1.1], [0.35, 0, 0])),
      ...pair((s) => box(0.02, 0.05, 0.3, SNOW, [s * 0.4, 1.3, 0])),
      ...pair((s) => box(0.02, 0.05, 0.26, SNOW, [s * 0.4, 1.2, 0]))
    ),
    part('Head', ball(0.24, 0x95a5a6, [0, 1.76, 0.08]), ball(0.15, 0xf2f3f4, [0, 1.66, 0.2], [1, 0.8, 0.8])),
    part(
      'Face',
      ...pair((s) => box(0.16, 0.04, 0.03, 0x4d5656, [s * 0.11, 1.81, 0.26], [0, -s * 0.5, s * 0.15])),
      ...pair((s) => dot(0.045, 0xf4d03f, [s * 0.1, 1.8, 0.28])),
      ...pair((s) => dot(0.025, INK, [s * 0.1, 1.8, 0.32])),
      ...cheeks(0, 1.7, 0.29, 0.14)
    ),
    part(
      'Beak',
      cone(0.05, 0.22, INK, [0, 1.76, 0.42], [PI / 2 - 0.25, 0, 0], 6),
      cone(0.04, 0.18, INK, [0, 1.7, 0.4], [PI / 2 + 0.3, 0, 0], 6)
    ),
    part(
      'Wildflowers',
      ...(
        [
          [-0.6, 0.45, 0xf4d03f],
          [-0.45, 0.62, 0xaf7ac5],
          [0.55, 0.5, 0xf4d03f],
          [0.68, 0.3, 0xaf7ac5]
        ] as const
      ).flatMap(([x, z, c]) => [cyl(0.012, 0.012, 0.22, LEAF, [x, 0.19, z]), dot(0.05, c, [x, 0.31, z])])
    ),
    part(
      'Song',
      ...music([
        [-0.6, 2.0],
        [-0.85, 1.7],
        [0.7, 2.1]
      ])
    )
  ]
};
