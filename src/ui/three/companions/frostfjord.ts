// Frostfjord's companions as 3D toys: the same 12 parts, in the same order, as their 2D figures in
// rewards/characters/frostfjord.ts.
import { ball, box, cone, cyl, dot, gem, pair, ring, star, starSlab } from '../shapes';
import { GOLD, INK, PI, SKIN, SNOW, aim, arm, head, part, rod, span, stage, type Maker } from '../toyKit';
import { arc, face, gown, hairCap, handOf, legs, lerp, plank, pose, shoes, torso, type V3 } from './body';

const DEER = 0x9c6b43,
  DEER_DARK = 0x7b5236,
  HOLLY = 0x1e8449,
  BERRY = 0xc0392b,
  RED = 0xc0392b;

/** A snowy floor. */
const snow = () => cyl(0.75, 0.8, 0.08, 0xeaf2f8, [0, 0.04, 0], undefined, 16);

/** A holly sprig: two leaves and three berries at `at`. */
const holly = (at: V3, size = 1) => [
  ...pair((s) => dot(0.05 * size, HOLLY, [at[0] + s * 0.06 * size, at[1], at[2]], [1.6, 0.6, 0.4])),
  ...[-0.02, 0.02, 0].map((dx, k) =>
    dot(0.022 * size, BERRY, [at[0] + dx * size, at[1] + (k === 2 ? 0.03 : 0) * size, at[2] + 0.02])
  )
];

/** A rope hanging from a to b, sagging by `sag`, as a few straight pieces. */
function swag(a: V3, b: V3, sag: number, color: number, r = 0.025, pieces = 5): ReturnType<typeof rod>[] {
  const at = (t: number): V3 => {
    const p = lerp(a, b, t);
    return [p[0], p[1] - sag * 4 * t * (1 - t), p[2] + sag * 0.6 * 4 * t * (1 - t)];
  };
  return Array.from({ length: pieces }, (_, k) => rod(at(k / pieces), at((k + 1) / pieces), r, color, 4));
}

export const FROSTFJORD_TOYS: Record<string, Maker> = {
  reindeer: () => {
    const BLANKET = 0xc0392b;
    const neckBase: V3 = [-0.26, 0.86, 0],
      headAt: V3 = [-0.46, 1.24, 0];
    return [
      part('Snow', snow()),
      part(
        'Back legs',
        ...pair((s) => rod([0.34, 0.66, s * 0.11], [0.36, 0.12, s * 0.11], 0.05, DEER_DARK)),
        ...pair((s) => dot(0.06, INK, [0.36, 0.11, s * 0.11], [1, 0.6, 1.2]))
      ),
      part(
        'Front legs',
        ...pair((s) => rod([-0.18, 0.66, s * 0.11], [-0.2, 0.12, s * 0.11], 0.05, DEER)),
        ...pair((s) => dot(0.06, INK, [-0.2, 0.11, s * 0.11], [1, 0.6, 1.2]))
      ),
      part(
        'Body',
        ball(0.3, DEER, [0.08, 0.76, 0], [1.55, 0.85, 0.85]),
        dot(0.16, 0xd5b895, [0.02, 0.66, 0], [1.8, 0.5, 1.4])
      ),
      part('Tail', dot(0.07, SNOW, [0.56, 0.86, 0])),
      part(
        'Sleigh blanket',
        box(0.42, 0.05, 0.56, BLANKET, [0.1, 0.99, 0], [0, 0, 0]),
        ...pair((s) => box(0.42, 0.24, 0.03, BLANKET, [0.1, 0.86, s * 0.27])),
        ...pair((s) => box(0.44, 0.03, 0.035, GOLD, [0.1, 0.75, s * 0.275]))
      ),
      part(
        'Head',
        rod(neckBase, headAt, 0.1, DEER),
        ball(0.15, DEER, headAt, [1.2, 1, 0.9]),
        dot(0.09, 0xd5b895, [headAt[0] - 0.14, headAt[1] - 0.05, 0], [1.2, 0.9, 1])
      ),
      part(
        'Ears',
        ...pair((s) => cone(0.04, 0.14, DEER_DARK, [headAt[0] + 0.06, headAt[1] + 0.1, s * 0.13], [s * 1.0, 0, 0], 4))
      ),
      part(
        'Antlers',
        ...[-1, 1].flatMap((s) => {
          const base: V3 = [headAt[0] + 0.04, headAt[1] + 0.12, s * 0.06],
            mid: V3 = [headAt[0] + 0.1, headAt[1] + 0.32, s * 0.14],
            top: V3 = [headAt[0] + 0.24, headAt[1] + 0.48, s * 0.2];
          return [
            rod(base, mid, 0.022, 0x6e4420, 4),
            rod(mid, top, 0.018, 0x6e4420, 4),
            rod(mid, [mid[0] - 0.1, mid[1] + 0.12, mid[2]], 0.014, 0x6e4420, 4),
            rod(lerp(mid, top, 0.5), [top[0] - 0.12, top[1] + 0.06, top[2]], 0.012, 0x6e4420, 4)
          ];
        })
      ),
      part(
        'Face',
        ...pair((s) => dot(0.025, INK, [headAt[0] - 0.04, headAt[1] + 0.04, s * 0.12])),
        dot(0.04, INK, [headAt[0] - 0.25, headAt[1] - 0.04, 0])
      ),
      part(
        'Harness',
        ring(0.15, 0.03, RED, lerp(neckBase, headAt, 0.15), [PI / 2, 0, 0.6], undefined, [3, 12]),
        rod([-0.22, 0.86, 0.22], [0.0, 0.9, 0.24], 0.02, RED, 4),
        rod([-0.22, 0.86, -0.22], [0.0, 0.9, -0.24], 0.02, RED, 4)
      ),
      part(
        'Jingle bells',
        ...(
          [
            [-0.3, 0.84, 0.1],
            [-0.28, 0.82, -0.1],
            [-0.32, 0.8, 0]
          ] as const
        ).map(([x, y, z]) => dot(0.04, GOLD, [x, y, z]))
      )
    ];
  },

  hollySprite: () => {
    const TUNIC = 0x27ae60,
      HAIR = 0xd35400;
    const hands: [V3, V3] = [handOf('out', -1), handOf('out', 1)];
    return [
      stage(),
      part(
        'Curly shoes',
        ...pair((s) => dot(0.09, HOLLY, [s * 0.13, 0.12, 0.08], [1, 0.6, 1.6])),
        ...pair((s) => ring(0.04, 0.012, HOLLY, [s * 0.13, 0.17, 0.24], [0, PI / 2, 0], PI, [3, 6]))
      ),
      part(
        'Striped tights',
        ...[-1, 1].flatMap((s) =>
          [0, 1, 2, 3].map((k) =>
            cyl(0.065, 0.065, 0.12, k % 2 ? SNOW : RED, [s * 0.12, 0.2 + k * 0.12, 0], undefined, 8)
          )
        )
      ),
      part(
        'Leaf skirt',
        ...Array.from({ length: 8 }, (_, k) => {
          const a = (k / 8) * PI * 2,
            top: V3 = [Math.sin(a) * 0.2, 0.78, Math.cos(a) * 0.14],
            tip: V3 = [Math.sin(a) * 0.34, 0.56, Math.cos(a) * 0.26];
          return aim(cone(0.09, span(top, tip), HOLLY, [0, 0, 0], undefined, 4), tip, top);
        })
      ),
      part(
        'Tunic',
        torso(TUNIC, 0.72, 0.48, 0.3),
        ring(0.27, 0.025, INK, [0, 0.8, 0], [PI / 2, 0, 0], undefined, [3, 12]),
        ...[1.15, 1.0].map((y) => dot(0.025, GOLD, [0, y, 0.165]))
      ),
      part('Arms', ...arm(pose('out', -1), TUNIC), ...arm(pose('out', 1), TUNIC)),
      head(),
      part('Pointed ears', ...pair((s) => cone(0.05, 0.16, SKIN, [s * 0.26, 1.56, 0], [0, 0, -s * 1.1], 4))),
      face('grin'),
      part('Hair', hairCap(HAIR)),
      part(
        'Berry cap',
        cyl(0.24, 0.24, 0.06, SNOW, [0, 1.67, 0], undefined, 12),
        aim(cone(0.21, 0.42, TUNIC, [0, 0, 0], undefined, 10), [0, 1.7, 0], [0.12, 2.1, -0.06]),
        ...holly([0.12, 1.72, 0.2], 0.9)
      ),
      part(
        'Garland',
        ...swag(hands[0], hands[1], 0.18, HOLLY, 0.03, 6),
        ...[-0.25, 0, 0.25].flatMap((x) => holly([x, 0.94 + Math.abs(x) * 0.3, 0.3], 0.7))
      )
    ];
  },

  nightShepherd: () => {
    const ROBE = 0xe8d8b0,
      CLOAK = 0x8b6b4a,
      CROOK = 0x8b5a2b;
    const crook: V3 = [0.52, 1.0, 0.12];
    return [
      part('Hillside', cyl(0.75, 0.8, 0.08, 0x52be80, [0, 0.04, 0], undefined, 16)),
      part('Sandals', ...pair((s) => dot(0.09, 0x8b5a2b, [s * 0.11, 0.1, 0.12], [1, 0.4, 1.6]))),
      part('Robe', gown(ROBE, 1.29, 0.12, 0.24, 0.4)),
      part(
        'Sash',
        ring(0.27, 0.035, RED, [0, 0.86, 0], [PI / 2, 0, 0], undefined, [3, 14]),
        ring(0.275, 0.015, 0x2e86c1, [0, 0.9, 0], [PI / 2, 0, 0], undefined, [3, 14]),
        plank(0.06, 0.02, RED, [0.08, 0.84, 0.26], [0.1, 0.6, 0.31])
      ),
      part(
        'Cloak',
        box(0.62, 1.1, 0.04, CLOAK, [0, 0.7, -0.27], [0.08, 0, 0]),
        ...pair((s) => dot(0.13, CLOAK, [s * 0.28, 1.24, -0.04], [1, 0.8, 1.2]))
      ),
      part(
        'Crook',
        rod([crook[0], 0.09, crook[2]], [crook[0], 1.7, crook[2]], 0.022, CROOK),
        ring(0.09, 0.022, CROOK, [crook[0] - 0.09, 1.7, crook[2]], [0, 0, 0], PI, [3, 10])
      ),
      part('Arms', ...arm(pose('raise', -1), ROBE), ...arm([[0.3, 1.2, 0], [0.48, 0.98, 0.05], crook], ROBE)),
      head(),
      face('smile', true),
      part(
        'Head cloth',
        hairCap(SNOW),
        ...pair((s) => box(0.06, 0.34, 0.24, SNOW, [s * 0.22, 1.42, -0.06])),
        box(0.4, 0.36, 0.06, SNOW, [0, 1.42, -0.2])
      ),
      part('Headband', ring(0.235, 0.025, 0x2e86c1, [0, 1.66, -0.02], [PI / 2 + 0.25, 0, 0], undefined, [3, 14])),
      part('Star', starSlab(0.16, 0.05, 0.04, 0xfdfefe, [-0.7, 1.9, 0], 4), star(0.05, 0xfff3b0, [-0.7, 1.9, 0.06]))
    ];
  },

  puddingCook: () => {
    const DRESS = 0x1e8449,
      HAIR = 0xa04000;
    const platter: V3 = [0, 1.0, 0.38];
    return [
      part(
        'Kitchen floor',
        cyl(0.75, 0.8, 0.08, 0xd5b895, [0, 0.04, 0], undefined, 16),
        ...[-0.3, 0.3].map((x) => box(0.012, 0.01, 1.2, 0xa0522d, [x, 0.085, 0])),
        ...[-0.3, 0.3].map((z) => box(1.2, 0.01, 0.012, 0xa0522d, [0, 0.085, z]))
      ),
      part('Shoes', ...pair((s) => dot(0.08, INK, [s * 0.1, 0.12, 0.3], [1, 0.6, 1.4]))),
      part('Green dress', torso(DRESS, 0.9, 0.48, 0.3), gown(DRESS, 0.92, 0.12, 0.25, 0.48)),
      part(
        'Apron',
        plank(0.38, 0.02, SNOW, [0, 0.9, 0.27], [0, 0.22, 0.47]),
        ...[-0.15, -0.075, 0, 0.075, 0.15].map((x) => dot(0.045, SNOW, [x, 0.2, 0.48]))
      ),
      part(
        'Arms',
        ...[-1, 1].flatMap((s) =>
          arm(
            [
              [s * 0.3, 1.2, 0],
              [s * 0.42, 0.98, 0.16],
              [s * 0.22, 1.0, 0.34]
            ],
            DRESS
          )
        )
      ),
      head(),
      face('smile'),
      part('Curls', hairCap(HAIR), ...pair((s) => dot(0.07, HAIR, [s * 0.22, 1.46, 0.04]))),
      part(
        'Mob cap',
        dot(0.27, SNOW, [0, 1.72, -0.02], [1, 0.55, 1]),
        ring(0.23, 0.02, RED, [0, 1.68, 0], [PI / 2, 0, 0], undefined, [3, 12])
      ),
      part('Platter', cyl(0.24, 0.2, 0.03, 0xf4f6f7, platter, undefined, 14)),
      part(
        'Figgy pudding',
        ball(0.15, 0x6e2c00, [platter[0], platter[1] + 0.08, platter[2]], [1, 0.85, 1]),
        dot(0.12, SNOW, [platter[0], platter[1] + 0.17, platter[2]], [1, 0.35, 1]),
        ...[-0.06, 0.04].map((x) => dot(0.02, INK, [x, platter[1] + 0.06, platter[2] + 0.13]))
      ),
      part('Holly', ...holly([platter[0], platter[1] + 0.22, platter[2]]))
    ];
  },

  bellRinger: () => {
    const COAT = 0xc0392b,
      MUFF = 0xa569bd;
    const bell = (s: 1 | -1) => {
      const h = handOf('raise', s);
      return [
        rod([h[0], h[1] - 0.06, h[2]], [h[0], h[1] + 0.06, h[2]], 0.025, 0x8b4513, 6),
        cone(0.09, 0.16, GOLD, [h[0], h[1] + 0.13, h[2]], [PI, 0, 0], 10),
        cyl(0.09, 0.09, 0.015, 0xd4ac0d, [h[0], h[1] + 0.21, h[2]], undefined, 10)
      ];
    };
    return [
      part('Snowy step', snow()),
      part('Boots', ...shoes(INK, 0.16)),
      part('Red coat', cyl(0.25, 0.36, 1.0, COAT, [0, 0.79, 0], undefined, 12)),
      part(
        'Fur trim',
        ...Array.from({ length: 10 }, (_, k) => {
          const a = (k / 10) * PI * 2;
          return dot(0.06, SNOW, [Math.sin(a) * 0.36, 0.3, Math.cos(a) * 0.36]);
        }),
        ...[0.45, 0.62, 0.79, 0.96, 1.13].map((y) => dot(0.05, SNOW, [0, y, 0.25 + (1.29 - y) * 0.11 + 0.02]))
      ),
      part(
        'Scarf',
        ring(0.13, 0.05, 0x27ae60, [0, 1.3, 0], [PI / 2, 0, 0], undefined, [4, 10]),
        plank(0.09, 0.03, 0x27ae60, [0.08, 1.27, 0.18], [0.12, 1.0, 0.3]),
        ...[1.2, 1.1].map((y) => box(0.095, 0.03, 0.035, SNOW, [0.1 + (1.27 - y) * 0.15, y, 0.24 + (1.27 - y) * 0.4]))
      ),
      part('Arms', ...arm(pose('raise', -1), COAT), ...arm(pose('raise', 1), COAT)),
      head(),
      part('Hair', hairCap(0x6e3b1f)),
      face('grin'),
      part(
        'Earmuffs',
        ...pair((s) => dot(0.08, MUFF, [s * 0.23, 1.52, 0], [0.6, 1, 1])),
        ring(0.235, 0.02, MUFF, [0, 1.54, 0], [0, 0, 0], PI, [3, 10])
      ),
      part('Handbells', ...bell(-1), ...bell(1)),
      part(
        'Ringing',
        ...([-1, 1] as const).flatMap((s) => {
          const h = handOf('raise', s);
          return [0.12, 0.2].map((r) =>
            arc(r, 0.012, 0xf39c12, [h[0], h[1] + 0.14, h[2]], [0, 0, s > 0 ? -PI / 2 + 0.6 : PI / 2 - 0.6], 1.2)
          );
        })
      )
    ];
  },

  christmasTree: () => {
    const GREEN = 0x1e8449,
      GREEN_LIGHT = 0x27ae60;
    /** A point on the tree's front, on the bough that spans y0 (radius r0) up to its tip at y1. */
    const on = (y0: number, r0: number, y1: number, y: number, a: number): V3 => {
      const r = (r0 * (y1 - y)) / (y1 - y0) + 0.01;
      return [Math.sin(a) * r, y, Math.cos(a) * r];
    };
    const low = (y: number, a: number) => on(0.35, 0.6, 0.9, y, a),
      mid = (y: number, a: number) => on(0.72, 0.48, 1.22, y, a),
      high = (y: number, a: number) => on(1.1, 0.34, 1.56, y, a);
    return [
      part('Snow', snow()),
      part('Trunk legs', ...legs(0x6e4420, 0.14, 0.4, 0.07)),
      part('Boots', ...shoes(RED, 0.1)),
      part('Bottom boughs', cone(0.6, 0.55, GREEN, [0, 0.625, 0], undefined, 12)),
      part('Middle boughs', cone(0.48, 0.5, GREEN_LIGHT, [0, 0.97, 0], undefined, 12)),
      part('Top boughs', cone(0.34, 0.46, GREEN, [0, 1.33, 0], undefined, 12)),
      part(
        'Branch arms',
        ...[-1, 1].flatMap((s) => [
          rod([s * 0.3, 0.86, 0], [s * 0.62, 1.04, 0.05], 0.035, GREEN_LIGHT, 4),
          rod([s * 0.5, 0.97, 0.03], [s * 0.6, 0.9, 0.08], 0.022, GREEN_LIGHT, 4),
          rod([s * 0.62, 1.04, 0.05], [s * 0.72, 1.12, 0.06], 0.022, GREEN_LIGHT, 4)
        ])
      ),
      part(
        'Face',
        ...pair((s) => dot(0.03, INK, mid(1.03, s * 0.25))),
        arc(0.05, 0.013, INK, mid(0.96, 0), [0, 0, PI])
      ),
      part(
        'Garland',
        ...[
          [low(0.5, -1.2), low(0.62, 1.2)],
          [mid(0.82, -1.1), mid(0.9, 1.1)],
          [high(1.2, -1), high(1.28, 1)]
        ].flatMap(([a, b]) => swag(a, b, 0.04, GOLD, 0.015, 4))
      ),
      part(
        'Ornaments',
        ...(
          [
            [low, 0.45, -0.6, RED],
            [low, 0.5, 0.7, 0x2e86c1],
            [low, 0.66, 0, 0xa569bd],
            [mid, 0.8, 0.5, GOLD],
            [mid, 0.84, -0.6, RED],
            [high, 1.4, 0.3, 0x2e86c1]
          ] as const
        ).map(([at, y, a, c]) => dot(0.05, c, at(y, a)))
      ),
      part(
        'Lights',
        ...(
          [
            [low, 0.42, 0.2],
            [low, 0.56, -0.9],
            [mid, 0.76, 0],
            [mid, 1.08, 0.6],
            [high, 1.16, -0.4],
            [high, 1.22, 0.7]
          ] as const
        ).map(([at, y, a], k) => dot(0.025, [0xf9e79f, 0xf5b7b1, 0xaed6f1][k % 3], at(y, a)))
      ),
      part('Star', starSlab(0.17, 0.08, 0.06, GOLD, [0, 1.68, 0]))
    ];
  }
};
