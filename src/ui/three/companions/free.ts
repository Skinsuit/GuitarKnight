// The free-play songs' companions as 3D toys: the same 12 parts, in the same order, as their 2D figures in
// rewards/characters/free.ts.
import { ball, box, cone, cyl, dot, gem, pair, ring, star } from '../shapes';
import { GOLD, INK, PI, SNOW, arm, head, part, rod, stage, type Maker } from '../toyKit';
import { arc, face, legs, pose, shoes, straps, torso, type V3 } from './body';

const TAN = 0xc98a4b,
  TAN_DARK = 0xa86e36,
  CAT = 0x5d6d7e,
  CAT_DARK = 0x4a5866,
  RED = 0xc0392b,
  STEEL = 0x5d6d7e;

/** Two rails along x on wooden ties, on a dark floor. */
const rails = () => [
  cyl(0.75, 0.8, 0.08, 0x34495e, [0, 0.04, 0], undefined, 16),
  ...[-0.5, -0.25, 0, 0.25, 0.5].map((x) => box(0.08, 0.03, 0.5, 0x8b5a2b, [x, 0.095, 0])),
  ...pair((s) => box(1.4, 0.035, 0.03, STEEL, [0, 0.125, s * 0.16]))
];

export const FREE_TOYS: Record<string, Maker> = {
  mason: () => {
    const SHIRT = 0xd6dbdf,
      APRON = 0x8b5a2b,
      BRICK = 0xc0392b;
    const hand: V3 = [0.6, 1.62, 0.04];
    return [
      stage(),
      part('Boots', ...shoes(0x4a2f1b, 0.14)),
      part('Trousers', ...legs(0x6e4c30, 0.2, 0.64)),
      part('Shirt', torso(SHIRT, 0.6)),
      part(
        'Leather apron',
        box(0.4, 0.66, 0.02, APRON, [0, 0.86, 0.17]),
        ...straps(APRON, 0.12, 0.04, 1.1).slice(0, 2)
      ),
      part(
        'Brick pile',
        ...(
          [
            [-0.72, 0.13, 0.16],
            [-0.52, 0.13, 0.16],
            [-0.62, 0.23, 0.16],
            [-0.72, 0.13, 0.36],
            [-0.52, 0.13, 0.36],
            [-0.62, 0.23, 0.36]
          ] as const
        ).map(([x, y, z]) => box(0.19, 0.09, 0.18, BRICK, [x, y, z]))
      ),
      part('Arms', ...arm(pose('down', -1), SHIRT), ...arm(pose('raise', 1), SHIRT)),
      head(),
      face('smile'),
      part(
        'Flat cap',
        dot(0.25, 0x7f8c8d, [0, 1.66, -0.02], [1, 0.5, 1]),
        box(0.28, 0.03, 0.14, 0x7f8c8d, [0, 1.66, 0.2], [-0.2, 0, 0])
      ),
      part(
        'Trowel',
        rod([hand[0], hand[1] - 0.06, hand[2]], [hand[0], hand[1] + 0.1, hand[2]], 0.025, 0x8b5a2b, 6),
        cone(0.1, 0.24, 0xaab7b8, [hand[0], hand[1] + 0.22, hand[2]], undefined, 3)
      ),
      part('Mortar', dot(0.06, 0x95a5a6, [hand[0], hand[1] + 0.2, hand[2] + 0.05], [1.2, 0.8, 0.8]))
    ];
  },

  pronghorn: () => {
    const neckBase: V3 = [-0.24, 0.86, 0],
      headAt: V3 = [-0.44, 1.26, 0];
    return [
      part(
        'Prairie',
        cyl(0.75, 0.8, 0.08, 0xd4c483, [0, 0.04, 0], undefined, 16),
        ...(
          [
            [-0.55, 0.3],
            [0.5, 0.35],
            [0.1, 0.55]
          ] as const
        ).flatMap(([x, z]) =>
          [-0.03, 0.03].map((dx) => cone(0.02, 0.1, 0x7d9a5b, [x + dx, 0.13, z], [0, 0, dx * 8], 4))
        )
      ),
      part('Back legs', ...pair((s) => rod([0.3, 0.64, s * 0.09], [0.32, 0.1, s * 0.09], 0.04, TAN_DARK))),
      part('Front legs', ...pair((s) => rod([-0.18, 0.64, s * 0.09], [-0.2, 0.1, s * 0.09], 0.04, TAN))),
      part('Body', ball(0.28, TAN, [0.06, 0.78, 0], [1.5, 0.75, 0.75])),
      part('White belly', ball(0.24, SNOW, [0.06, 0.7, 0], [1.4, 0.5, 0.82])),
      part('Rump patch', dot(0.14, SNOW, [0.44, 0.8, 0], [0.6, 1, 1.3])),
      part('Neck', rod(neckBase, headAt, 0.08, TAN)),
      part(
        'Throat bands',
        ...[0.3, 0.6].map((t) =>
          ring(
            0.085,
            0.02,
            SNOW,
            [neckBase[0] + (headAt[0] - neckBase[0]) * t, neckBase[1] + (headAt[1] - neckBase[1]) * t, 0],
            [PI / 2, 0, 0.5],
            undefined,
            [3, 10]
          )
        )
      ),
      part('Head', ball(0.12, TAN, headAt, [1.4, 1, 0.9]), dot(0.06, INK, [headAt[0] - 0.16, headAt[1] - 0.03, 0])),
      part(
        'Horns',
        ...pair((s) =>
          rod(
            [headAt[0] + 0.04, headAt[1] + 0.08, s * 0.05],
            [headAt[0] + 0.06, headAt[1] + 0.32, s * 0.06],
            0.02,
            INK,
            4
          )
        ),
        ...pair((s) =>
          rod(
            [headAt[0] + 0.05, headAt[1] + 0.2, s * 0.055],
            [headAt[0] - 0.03, headAt[1] + 0.24, s * 0.06],
            0.014,
            INK,
            4
          )
        )
      ),
      part(
        'Ears',
        ...pair((s) => cone(0.035, 0.13, TAN_DARK, [headAt[0] + 0.1, headAt[1] + 0.1, s * 0.1], [s * 1.1, 0, -0.3], 4))
      ),
      part(
        'Face',
        ...pair((s) => dot(0.022, INK, [headAt[0] - 0.04, headAt[1] + 0.03, s * 0.1])),
        ...pair((s) => box(0.08, 0.04, 0.01, SNOW, [headAt[0] - 0.06, headAt[1] - 0.06, s * 0.105]))
      )
    ];
  },

  locomotive: () => {
    const BODY = 0x1b2a4a,
      WHEEL = 0xc0392b,
      LIGHT = 0xfff3b0;
    const boilerY = 0.66;
    return [
      part('Rails', ...rails()),
      part(
        'Wheels',
        ...[-1, 1].flatMap((s) =>
          (
            [
              [-0.1, 0.18],
              [0.28, 0.18],
              [-0.46, 0.11]
            ] as const
          ).map(([x, r]) => cyl(r, r, 0.06, WHEEL, [x, 0.14 + r, s * 0.22], [PI / 2, 0, 0], 12))
        )
      ),
      part('Drive rods', ...pair((s) => box(0.42, 0.04, 0.02, 0xaab7b8, [0.09, 0.32, s * 0.26]))),
      part(
        'Boiler',
        cyl(0.22, 0.22, 0.7, BODY, [-0.24, boilerY, 0], [0, 0, PI / 2], 12),
        ...[-0.45, -0.1].map((x) => cyl(0.225, 0.225, 0.04, GOLD, [x, boilerY, 0], [0, 0, PI / 2], 12))
      ),
      part(
        'Cab',
        box(0.4, 0.66, 0.5, BODY, [0.32, 0.78, 0]),
        box(0.48, 0.05, 0.58, INK, [0.32, 1.13, 0]),
        ...pair((s) => box(0.14, 0.16, 0.02, GOLD, [0.32, 0.92, s * 0.25]))
      ),
      part(
        'Smokestack',
        cyl(0.07, 0.07, 0.24, INK, [-0.4, boilerY + 0.3, 0], undefined, 8),
        cyl(0.13, 0.08, 0.1, INK, [-0.4, boilerY + 0.46, 0], undefined, 8)
      ),
      part('Cowcatcher', cone(0.2, 0.28, WHEEL, [-0.72, 0.3, 0], [0, 0, PI / 2], 4)),
      part(
        'Bell',
        cone(0.06, 0.1, GOLD, [-0.1, boilerY + 0.27, 0], undefined, 8),
        dot(0.02, GOLD, [-0.1, boilerY + 0.33, 0])
      ),
      part(
        'Headlight',
        cyl(0.07, 0.08, 0.1, INK, [-0.62, boilerY + 0.12, 0], [0, 0, PI / 2], 8),
        dot(0.06, LIGHT, [-0.67, boilerY + 0.12, 0])
      ),
      part('Light beam', cone(0.16, 0.36, LIGHT, [-0.86, boilerY + 0.12, 0], [0, 0, -PI / 2], 8)),
      part(
        'Smoke',
        gem(0.09, 0xd5dbdb, [-0.42, 1.32, 0]),
        gem(0.11, 0xe5e8e8, [-0.3, 1.46, 0]),
        gem(0.13, 0xf2f3f4, [-0.12, 1.58, 0])
      ),
      part(
        'Moon and stars',
        ring(0.1, 0.04, 0xfdebd0, [0.56, 1.66, -0.1], [0, 0, 1.4], 3.5, [4, 10]),
        star(0.05, 0xfff3b0, [0.3, 1.82, 0]),
        star(0.04, 0xfff3b0, [0.78, 1.42, 0])
      )
    ];
  },

  engineer: () => {
    const OVERALLS = 0x7fa7d1,
      SHIRT = 0x2c3e66,
      LANTERN = 0xe74c3c;
    const lantern: V3 = [0.8, 1.0, 0.05],
      can: V3 = [-0.36, 0.6, 0.12];
    return [
      part('Rails', ...rails()),
      part('Boots', ...shoes(INK, 0.14)),
      part(
        'Striped overalls',
        ...legs(OVERALLS, 0.2, 0.66, 0.1),
        ...[-1, 1].flatMap((s) => [-0.04, 0.04].map((dx) => box(0.012, 0.44, 0.01, SNOW, [s * 0.12 + dx, 0.43, 0.1])))
      ),
      part('Shirt', torso(SHIRT, 0.62)),
      part(
        'Bib',
        box(0.36, 0.5, 0.02, OVERALLS, [0, 0.9, 0.17]),
        ...[-0.1, 0, 0.1].map((x) => box(0.012, 0.48, 0.01, SNOW, [x, 0.9, 0.185])),
        ...straps(OVERALLS, 0.13, 0.05, 1.05).slice(0, 2)
      ),
      part(
        'Red bandana',
        ring(0.12, 0.04, RED, [0, 1.29, 0], [PI / 2, 0, 0], undefined, [4, 10]),
        cone(0.07, 0.12, RED, [0, 1.2, 0.15], [PI, 0, 0], 3)
      ),
      part(
        'Arms',
        ...arm([[-0.3, 1.2, 0], [-0.4, 0.95, 0.05], can.map((v, i) => (i === 1 ? v + 0.16 : v)) as V3], SHIRT),
        ...arm(pose('out', 1), SHIRT)
      ),
      head(),
      face('grin'),
      part(
        'Striped cap',
        cyl(0.22, 0.24, 0.16, OVERALLS, [0, 1.72, 0], undefined, 12),
        ...[-0.08, 0, 0.08].map((x) => box(0.015, 0.16, 0.02, SNOW, [x, 1.72, 0.225])),
        box(0.28, 0.025, 0.14, OVERALLS, [0, 1.65, 0.24])
      ),
      part(
        'Oil can',
        cone(0.1, 0.18, 0x95a5a6, can, undefined, 10),
        rod([can[0] + 0.03, can[1] + 0.05, can[2]], [can[0] - 0.16, can[1] + 0.2, can[2]], 0.012, 0x95a5a6, 4)
      ),
      part(
        'Signal lantern',
        arc(0.04, 0.01, INK, [lantern[0], lantern[1] + 0.1, lantern[2]], [0, 0, 0]),
        box(0.1, 0.03, 0.1, INK, [lantern[0], lantern[1] + 0.07, lantern[2]]),
        box(0.08, 0.12, 0.08, LANTERN, [lantern[0], lantern[1] - 0.02, lantern[2]]),
        box(0.11, 0.03, 0.11, INK, [lantern[0], lantern[1] - 0.09, lantern[2]])
      )
    ];
  },

  coolCat: () => {
    const VEST = 0x1c1c22,
      SAX = 0xf2c14e;
    const sax: V3[] = [
      [0.04, 1.32, 0.24],
      [0.14, 1.22, 0.3],
      [0.17, 0.98, 0.32],
      [0.17, 0.74, 0.32]
    ];
    return [
      part(
        'Spotlight',
        cyl(0.75, 0.8, 0.08, 0x34495e, [0, 0.04, 0], undefined, 16),
        cyl(0.5, 0.5, 0.01, 0xf9e79f, [0, 0.085, 0], undefined, 16)
      ),
      part(
        'Tail',
        rod([0.18, 0.5, -0.16], [0.42, 0.42, -0.2], 0.04, CAT),
        rod([0.42, 0.42, -0.2], [0.52, 0.7, -0.2], 0.04, CAT),
        dot(0.045, CAT_DARK, [0.52, 0.72, -0.2])
      ),
      part('Feet', ...pair((s) => dot(0.09, CAT, [s * 0.12, 0.12, 0.1], [1, 0.6, 1.5]))),
      part('Body', legs(CAT, 0.14, 0.62, 0.1)[0], legs(CAT, 0.14, 0.62, 0.1)[1], torso(CAT, 0.6, 0.48, 0.3)),
      part(
        'Vest',
        ...pair((s) => box(0.16, 0.5, 0.31, VEST, [s * 0.17, 0.98, 0])),
        box(0.2, 0.5, 0.02, VEST, [0, 0.98, -0.16]),
        ...[1.08, 0.92].map((y) => dot(0.02, GOLD, [-0.1, y, 0.16]))
      ),
      part('Head', ball(0.24, CAT, [0, 1.48, 0])),
      part(
        'Ears',
        ...pair((s) => cone(0.09, 0.16, CAT, [s * 0.15, 1.7, 0], [0, 0, -s * 0.35], 4)),
        ...pair((s) => cone(0.05, 0.09, 0xf5b7b1, [s * 0.15, 1.68, 0.05], [0, 0, -s * 0.35], 4))
      ),
      part(
        'Face',
        dot(0.1, 0xd5dbdb, [0, 1.38, 0.18], [1.2, 0.8, 0.6]),
        dot(0.025, 0xf1948a, [0, 1.42, 0.24]),
        ...[-1, 1].flatMap((s) =>
          [-0.02, 0.02].map((dy) => rod([s * 0.08, 1.39, 0.22], [s * 0.3, 1.41 + dy * 3, 0.16], 0.005, SNOW, 3))
        )
      ),
      part(
        'Shades',
        ...pair((s) => box(0.13, 0.08, 0.02, INK, [s * 0.09, 1.52, 0.22])),
        box(0.06, 0.02, 0.02, INK, [0, 1.53, 0.23])
      ),
      part(
        'Porkpie hat',
        cyl(0.27, 0.27, 0.025, INK, [0, 1.7, 0], undefined, 14),
        cyl(0.17, 0.18, 0.12, INK, [0, 1.77, 0], undefined, 12),
        cyl(0.182, 0.182, 0.035, RED, [0, 1.73, 0], undefined, 12)
      ),
      part(
        'Saxophone',
        ...sax.slice(1).map((p, k) => rod(sax[k], p, 0.035, SAX)),
        ring(0.07, 0.035, SAX, [0.24, 0.74, 0.32], [0, 0, PI], PI, [4, 8]),
        cone(0.09, 0.2, SAX, [0.31, 0.86, 0.32], [0, 0, -0.2], 10),
        ...[1.05, 0.95, 0.85].map((y) => dot(0.02, 0xd4ac0d, [0.13, y, 0.36]))
      ),
      part(
        'Paws',
        ...arm(
          [
            [-0.3, 1.2, 0],
            [-0.26, 0.98, 0.2],
            [0.1, 1.08, 0.36]
          ],
          CAT,
          CAT
        ),
        ...arm(
          [
            [0.3, 1.2, 0],
            [0.42, 0.98, 0.12],
            [0.22, 0.86, 0.36]
          ],
          CAT,
          CAT
        )
      )
    ];
  }
};
