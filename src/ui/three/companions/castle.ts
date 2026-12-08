// The Knight's Castle's companions as 3D toys: the same 12 parts, in the same order, as their 2D figures
// in rewards/characters/castle.ts.
import { Group, type Object3D } from 'three';
import { ball, box, cone, cyl, dot, gem, pair, ring, star } from '../shapes';
import { GOLD, INK, PI, SNOW, arm, head, music, part, rod, stage, type Maker } from '../toyKit';
import { arc, face, gown, legs, lerp, plank, pose, shoes, torso, type V3 } from './body';

const BRASS = 0xf2c14e,
  BRASS_EDGE = 0xc99a2e,
  GOAT = 0xf4f1e8,
  GOAT_EDGE = 0xcfc9b8,
  RED = 0xc0392b;

/** A white cloud of gems along a row of [x, y, z, r]. */
const cloud = (puffs: readonly (readonly [number, number, number, number])[]) =>
  puffs.map(([x, y, z, r], k) => gem(r, k % 2 ? 0xeaf2f8 : SNOW, [x, y, z]));

export const CASTLE_TOYS: Record<string, Maker> = {
  saint: () => {
    const ROBE = 0xfbfcfc,
      MANTLE = 0x2e86c1,
      BEARD = 0xecf0f1;
    const mouth: V3 = [0, 1.44, 0.22],
      far: V3 = [-0.78, 1.44, 0.3];
    return [
      stage(),
      part('Sandals', ...pair((s) => dot(0.09, 0x8b5a2b, [s * 0.11, 0.1, 0.24], [1, 0.4, 1.6]))),
      part('Robe', gown(ROBE, 1.29, 0.14, 0.24, 0.4)),
      part('Gold hem', ring(0.4, 0.03, GOLD, [0, 0.16, 0], [PI / 2, 0, 0], undefined, [3, 14])),
      part(
        'Blue mantle',
        plank(0.14, 0.03, MANTLE, [-0.22, 1.27, 0.2], [0.24, 0.72, 0.32]),
        box(0.5, 0.6, 0.03, MANTLE, [0, 0.98, -0.2], [0.06, 0, 0])
      ),
      part(
        'Trombone',
        rod(mouth, far, 0.02, BRASS_EDGE, 6),
        rod([mouth[0] - 0.1, 1.34, 0.3], [far[0] + 0.05, 1.34, 0.3], 0.02, BRASS, 6),
        ring(0.05, 0.02, BRASS, [mouth[0] - 0.1, 1.39, 0.3], [0, 0, PI / 2], PI, [3, 8]),
        cone(0.1, 0.18, BRASS, [far[0] - 0.05, 1.44, 0.3], [0, 0, PI / 2], 10)
      ),
      part(
        'Arms',
        ...arm(
          [
            [-0.3, 1.2, 0],
            [-0.5, 1.12, 0.2],
            [-0.56, 1.36, 0.3]
          ],
          ROBE
        ),
        ...arm(
          [
            [0.3, 1.2, 0],
            [0.26, 1.08, 0.24],
            [0.02, 1.36, 0.3]
          ],
          ROBE
        )
      ),
      head(),
      face('o', true),
      part(
        'Curly beard',
        ...(
          [
            [-0.16, 1.42, 0.12],
            [-0.1, 1.36, 0.16],
            [0.1, 1.36, 0.16],
            [0.16, 1.42, 0.12],
            [-0.05, 1.31, 0.15],
            [0.05, 1.31, 0.15]
          ] as const
        ).map(([x, y, z]) => dot(0.065, BEARD, [x, y, z])),
        ...pair((s) => dot(0.06, BEARD, [s * 0.2, 1.66, 0.04]))
      ),
      part('Halo', ring(0.2, 0.025, GOLD, [0, 1.9, -0.02], [PI / 2 - 0.2, 0, 0], undefined, [4, 16])),
      part(
        'Marching music',
        ...music([
          [0.6, 1.6],
          [0.75, 1.82],
          [-0.62, 1.82]
        ])
      )
    ];
  },

  chariot: () => {
    const BODY = 0xf4d03f,
      TRIM = 0xd4ac0d,
      WING = 0xf9e79f;
    const wheel: V3 = [-0.06, 0.5, 0.3];
    return [
      part(
        'Clouds',
        ...cloud([
          [-0.55, 0.24, -0.1, 0.18],
          [-0.25, 0.28, -0.15, 0.22],
          [0.1, 0.3, -0.15, 0.24],
          [0.45, 0.26, -0.1, 0.2],
          [0.7, 0.22, 0, 0.15]
        ])
      ),
      part(
        'Rail',
        rod([-0.48, 1.02, 0.24], [0.42, 1.02, 0.24], 0.025, TRIM),
        rod([-0.48, 1.02, -0.24], [0.42, 1.02, -0.24], 0.025, TRIM)
      ),
      part(
        'Chariot',
        box(0.9, 0.42, 0.5, BODY, [-0.02, 0.76, 0]),
        cyl(0.25, 0.25, 0.5, BODY, [-0.47, 0.82, 0], [PI / 2, 0, 0], 10),
        cone(0.12, 0.3, BODY, [-0.66, 1.04, 0], [0, 0, 0.6], 8)
      ),
      part(
        'Gold trim',
        box(0.92, 0.04, 0.52, TRIM, [-0.02, 0.56, 0]),
        box(0.92, 0.04, 0.52, TRIM, [-0.02, 0.97, 0]),
        dot(0.06, TRIM, [-0.74, 1.18, 0])
      ),
      part('Wheel', ring(0.24, 0.035, 0xb9770e, wheel, [0, 0, 0], undefined, [4, 16])),
      part('Spokes', ...[0, 1, 2, 3].map((k) => box(0.46, 0.022, 0.02, 0xb9770e, wheel, [0, 0, (k * PI) / 4]))),
      part('Hub', dot(0.06, TRIM, [wheel[0], wheel[1], wheel[2] + 0.02])),
      part('Eyes', ...pair((s) => dot(0.035, INK, [0.2 + s * 0.08, 0.84, 0.26], [1, 1.2, 0.5]))),
      part('Smile', arc(0.06, 0.014, INK, [0.2, 0.74, 0.26], [0, 0, PI])),
      part(
        'Wings',
        ...[0, 1, 2, 3].map((k) =>
          cone(0.08, 0.5 - k * 0.06, WING, [0.42 + k * 0.08, 1.1 + k * 0.04, -0.05], [0, 0, -0.5 - k * 0.25], 6)
        )
      ),
      part(
        'Sparkles',
        ...(
          [
            [-0.7, 1.5],
            [0.75, 1.62],
            [0.1, 1.55],
            [-0.3, 1.8]
          ] as const
        ).map(([x, y], k) => star(k % 2 ? 0.05 : 0.07, 0xfff3b0, [x, y, 0.05]))
      ),
      part(
        'Front clouds',
        ...cloud([
          [-0.5, 0.22, 0.32, 0.14],
          [-0.25, 0.18, 0.4, 0.16],
          [0.25, 0.18, 0.4, 0.16],
          [0.5, 0.22, 0.32, 0.14]
        ])
      )
    ];
  },

  canonTwins: () => {
    const COAT = 0x5b7fd6,
      BREECHES = SNOW,
      HAIR = 0xf4d03f;
    // One twin, its inner hand raised to meet the other's. Each part holds both twins, small, side by side.
    const twin = (inner: 1 | -1): Object3D[][] => {
      const high: V3[] = [
        [inner * 0.3, 1.2, 0],
        [inner * 0.46, 1.42, 0.04],
        [inner * 0.56, 1.68, 0.06]
      ];
      return [
        [...shoes(INK, 0.1)],
        [...legs(SNOW, 0.18, 0.4, 0.07)],
        pair((s) => cyl(0.1, 0.1, 0.2, BREECHES, [s * 0.12, 0.5, 0], undefined, 6)),
        [torso(COAT, 0.62), cyl(0.3, 0.33, 0.14, COAT, [0, 0.62, 0], undefined, 10)],
        [dot(0.12, SNOW, [0, 1.26, 0.06], [1.3, 0.5, 1])],
        [...arm(high, COAT), ...arm(pose('hip', -inner as 1 | -1), COAT)],
        [head()],
        [face('smile')],
        [dot(0.25, HAIR, [0, 1.58, -0.05]), ...pair((s) => dot(0.07, HAIR, [s * 0.22, 1.48, 0]))],
        [
          ...pair((s) => cone(0.04, 0.08, RED, [s * 0.05, 1.42, -0.24], [0, 0, (s * PI) / 2], 4)),
          dot(0.03, RED, [0, 1.42, -0.24])
        ]
      ];
    };
    const left = twin(1),
      right = twin(-1);
    const place = (pieces: Object3D[], x: number) => {
      const g = new Group();
      pieces.forEach((p) => g.add(p));
      g.scale.setScalar(0.72);
      g.position.x = x;
      return g;
    };
    const names = [
      'Shoes',
      'Stockings',
      'Breeches',
      'Matching coats',
      'Lace collars',
      'Arms',
      'Heads',
      'Faces',
      'Curly hair',
      'Bows'
    ];
    return [
      stage(),
      ...names.map((name, i) => part(name, place(left[i], -0.36), place(right[i], 0.36))),
      part(
        'Echo notes',
        ...music([
          [-0.62, 1.5],
          [0.62, 1.62]
        ])
      )
    ];
  },

  mountainGoat: () => {
    const ROCK = 0x95a5a6;
    const headAt: V3 = [-0.5, 1.12, 0];
    return [
      part(
        'Rocky ledge',
        cyl(0.75, 0.8, 0.08, 0x5d6d7e, [0, 0.04, 0], undefined, 16),
        gem(0.3, ROCK, [-0.3, 0.12, 0], [1.6, 0.5, 1.2]),
        gem(0.24, ROCK, [0.35, 0.1, 0.05], [1.5, 0.45, 1.1])
      ),
      part(
        'Back legs',
        ...pair((s) => rod([0.32, 0.62, s * 0.1], [0.34, 0.2, s * 0.1], 0.045, GOAT_EDGE)),
        ...pair((s) => dot(0.05, INK, [0.34, 0.19, s * 0.1], [1, 0.7, 1]))
      ),
      part(
        'Front legs',
        ...pair((s) => rod([-0.2, 0.62, s * 0.1], [-0.22, 0.24, s * 0.1], 0.045, GOAT)),
        ...pair((s) => dot(0.05, INK, [-0.22, 0.23, s * 0.1], [1, 0.7, 1]))
      ),
      part('Body', ball(0.3, GOAT, [0.06, 0.76, 0], [1.5, 0.8, 0.8])),
      part(
        'Shaggy coat',
        ...[-0.25, -0.08, 0.1, 0.28].flatMap((x) => pair((s) => dot(0.07, GOAT_EDGE, [x, 0.56, s * 0.12])))
      ),
      part('Tail', cone(0.05, 0.14, GOAT, [0.5, 0.92, 0], [0, 0, -0.6], 6)),
      part('Head', rod([-0.26, 0.86, 0], headAt, 0.09, GOAT), ball(0.13, GOAT, headAt, [1.3, 1, 0.9])),
      part(
        'Ears',
        ...pair((s) => cone(0.035, 0.14, GOAT_EDGE, [headAt[0] + 0.08, headAt[1] + 0.06, s * 0.13], [s * 1.2, 0, 0], 4))
      ),
      part(
        'Horns',
        ...pair((s) =>
          ring(0.1, 0.025, 0x7f8c8d, [headAt[0] + 0.14, headAt[1] + 0.12, s * 0.06], [0, 0, 0.3], PI * 0.9, [3, 8])
        )
      ),
      part(
        'Face',
        ...pair((s) => dot(0.022, INK, [headAt[0] - 0.02, headAt[1] + 0.04, s * 0.11])),
        dot(0.03, 0xf1948a, [headAt[0] - 0.17, headAt[1] - 0.03, 0])
      ),
      part('Beard', cone(0.04, 0.14, GOAT_EDGE, [headAt[0] - 0.08, headAt[1] - 0.16, 0], [PI, 0, 0], 6)),
      part(
        'Red bandana',
        ring(0.11, 0.03, RED, lerp([-0.26, 0.86, 0], headAt, 0.3), [PI / 2, 0, 0.9], undefined, [3, 10]),
        cone(0.08, 0.14, RED, [-0.36, 0.82, 0], [0, 0, PI + 0.9], 3)
      )
    ];
  }
};
