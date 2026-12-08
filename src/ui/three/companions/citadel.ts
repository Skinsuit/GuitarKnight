// The Cloud Citadel's companions as 3D toys: the same 12 parts, in the same order, as their 2D figures
// in rewards/characters/citadel.ts.
import { ball, box, cone, cyl, dot, gem, pair, ring } from '../shapes';
import { GOLD, INK, PI, SNOW, arm, head, music, part, rod, stage, type Maker } from '../toyKit';
import {
  MOUTH,
  arc,
  arms,
  brimHat,
  face,
  hairCap,
  handOf,
  headIn,
  legs,
  lerp,
  plank,
  pose,
  shoes,
  straps,
  torso,
  type V3
} from './body';

const DEEP_SKIN = 0x8a5434,
  DEEP_BLUSH = 0xd4776a,
  GINGER = 0xe67e22,
  GINGER_DARK = 0xba4a00,
  STONE = 0xaab7b8,
  WOOD = 0x8b5a2b;

export const CITADEL_TOYS: Record<string, Maker> = {
  choirSinger: () => {
    const ROBE = 0x7b241c,
      HAIR = 0x1c1c22;
    const book: V3 = [0, 1.02, 0.36];
    return [
      stage(),
      part('Shoes', ...pair((s) => dot(0.08, INK, [s * 0.1, 0.12, 0.3], [1, 0.6, 1.4]))),
      part('Choir robe', cyl(0.25, 0.42, 1.12, ROBE, [0, 0.72, 0], undefined, 14)),
      part(
        'Collar',
        cyl(0.12, 0.2, 0.06, SNOW, [0, 1.28, 0], undefined, 12),
        ...pair((s) => plank(0.08, 0.02, SNOW, [s * 0.14, 1.28, 0.2], [s * 0.02, 1.12, 0.27]))
      ),
      part('Gold stole', ...pair((s) => plank(0.07, 0.02, GOLD, [s * 0.09, 1.26, 0.24], [s * 0.12, 0.5, 0.37]))),
      part(
        'Hymnal',
        box(0.3, 0.2, 0.02, 0x922b21, [book[0], book[1] - 0.01, book[2] - 0.02], [-0.5, 0, 0]),
        ...pair((s) => box(0.14, 0.18, 0.015, SNOW, [s * 0.07, book[1], book[2]], [-0.5, s * 0.2, 0]))
      ),
      part(
        'Arms',
        ...[-1, 1].flatMap((s) =>
          arm(
            [
              [s * 0.3, 1.2, 0],
              [s * 0.38, 0.98, 0.16],
              [s * 0.16, 1.0, 0.34]
            ],
            ROBE,
            DEEP_SKIN,
            0.095
          )
        )
      ),
      headIn(DEEP_SKIN),
      part('Hair', hairCap(HAIR), ball(0.16, HAIR, [0, 1.78, -0.04])),
      part(
        'Face',
        ...pair((s) => dot(0.03, INK, [s * 0.08, 1.56, 0.2])),
        ...pair((s) => dot(0.035, DEEP_BLUSH, [s * 0.13, 1.48, 0.17], [1, 1, 0.5])),
        dot(0.045, MOUTH, [0, 1.44, 0.2], [1, 1.25, 0.5])
      ),
      part(
        'Earrings',
        ...pair((s) => ring(0.03, 0.01, GOLD, [s * 0.225, 1.44, 0.02], [0, PI / 2, 0], undefined, [3, 8]))
      ),
      part(
        'Song',
        ...music([
          [0.6, 1.62],
          [0.76, 1.82],
          [-0.66, 1.5]
        ])
      )
    ];
  },

  fiddler: () => {
    const SHIRT = 0xfbfcfc,
      VEST = 0x1e8449,
      FIDDLE = 0xb9770e;
    const fiddle: V3 = [0.22, 1.18, 0.24],
      scroll: V3 = [0.62, 1.32, 0.3],
      bowFrom: V3 = [-0.02, 1.02, 0.38],
      bowTo: V3 = [0.56, 1.5, 0.3];
    return [
      stage(),
      part('Boots', ...shoes(INK, 0.14)),
      part('Trousers', ...legs(0x7e5a3c, 0.2, 0.64)),
      part('Shirt', torso(SHIRT, 0.6)),
      part(
        'Vest',
        ...pair((s) => box(0.17, 0.5, 0.33, VEST, [s * 0.165, 0.96, 0])),
        box(0.18, 0.5, 0.02, VEST, [0, 0.96, -0.16])
      ),
      part(
        'String tie',
        dot(0.03, INK, [0, 1.25, 0.17]),
        ...pair((s) => rod([s * 0.005, 1.24, 0.17], [s * 0.03, 1.08, 0.175], 0.007, INK, 4))
      ),
      part(
        'Fiddle',
        dot(0.12, FIDDLE, fiddle, [1, 0.7, 0.35], [0, 0, 0.3]),
        dot(0.09, FIDDLE, lerp(fiddle, scroll, 0.22), [1, 0.7, 0.35], [0, 0, 0.3]),
        plank(0.035, 0.02, INK, lerp(fiddle, scroll, 0.15), scroll),
        dot(0.03, INK, scroll)
      ),
      part('Bow', rod(bowFrom, bowTo, 0.008, 0x6e4420, 4), rod(lerp(bowFrom, bowTo, 0.05), bowTo, 0.005, SNOW, 3)),
      part(
        'Arms',
        ...arm([[-0.3, 1.2, 0], [-0.4, 0.98, 0.2], bowFrom], SHIRT),
        ...arm(
          [
            [0.3, 1.2, 0],
            [0.5, 1.05, 0.15],
            [0.58, 1.28, 0.3]
          ],
          SHIRT
        )
      ),
      head(),
      face('smile', true),
      part(
        'Derby hat',
        cyl(0.27, 0.27, 0.03, INK, [0, 1.66, 0], undefined, 14),
        dot(0.19, INK, [0, 1.7, 0], [1, 0.85, 1]),
        cyl(0.19, 0.19, 0.04, 0xc0392b, [0, 1.69, 0], undefined, 12)
      )
    ];
  },

  drawbridgeGuard: () => {
    const TABARD = 0x2e4a8b,
      MAIL = 0x95a5a6;
    const grip: V3 = [0.5, 1.02, 0.12];
    return [
      part(
        'Drawbridge',
        box(1.5, 0.08, 0.9, 0xa0522d, [0, 0.04, 0]),
        ...[-0.45, -0.15, 0.15, 0.45].map((x) => box(0.015, 0.01, 0.9, 0x6e2c00, [x, 0.085, 0])),
        ...pair((s) => rod([s * 0.72, 0.08, -0.4], [s * 0.72, 1.3, -0.45], 0.015, 0x5d6d7e, 4))
      ),
      part('Boots', ...shoes(0x4a2f1b, 0.18)),
      part('Hose', ...legs(0xc0392b, 0.26, 0.64)),
      part('Mail shirt', torso(MAIL, 0.58, 0.54, 0.33)),
      part(
        'Tabard',
        box(0.34, 0.6, 0.02, TABARD, [0, 0.92, 0.175]),
        box(0.34, 0.6, 0.02, TABARD, [0, 0.92, -0.175]),
        box(0.1, 0.08, 0.01, GOLD, [0, 1.02, 0.19]),
        ...[-0.035, 0.035].map((x) => box(0.025, 0.04, 0.01, GOLD, [x, 1.08, 0.19]))
      ),
      part(
        'Belt and keys',
        ring(0.29, 0.025, 0x4a2f1b, [0, 0.78, 0], [PI / 2, 0, 0], undefined, [3, 12]),
        ring(0.04, 0.01, GOLD, [-0.2, 0.7, 0.24], [0, 0, 0], undefined, [3, 8]),
        ...[-0.22, -0.18].map((x) => box(0.015, 0.08, 0.01, GOLD, [x, 0.63, 0.25]))
      ),
      part('Halberd shaft', rod([grip[0], 0.09, grip[2]], [grip[0], 1.86, grip[2]], 0.022, WOOD)),
      part('Arms', ...arm(pose('hip', -1), MAIL), ...arm([[0.3, 1.2, 0], [0.48, 0.98, 0.04], grip], MAIL)),
      head(),
      face('smile', false, ...pair((s) => dot(0.05, 0x5b3a1e, [s * 0.05, 1.475, 0.21], [1.3, 0.5, 0.5]))),
      part(
        'Kettle helmet',
        cyl(0.31, 0.31, 0.03, 0x839192, [0, 1.65, 0], undefined, 14),
        dot(0.21, 0xbdc3c7, [0, 1.68, 0], [1, 0.8, 1])
      ),
      part(
        'Halberd blade',
        box(0.2, 0.22, 0.02, 0xbdc3c7, [grip[0] + 0.1, 1.72, grip[2]]),
        cone(0.03, 0.18, 0xbdc3c7, [grip[0], 1.95, grip[2]], undefined, 4),
        cone(0.025, 0.1, 0xbdc3c7, [grip[0] - 0.06, 1.72, grip[2]], [0, 0, PI / 2], 4)
      )
    ];
  },

  glassmaker: () => {
    const SHIRT = 0xaed6f1,
      APRON = 0x8b5a2b,
      LEAD = 0x2c3e50;
    const COLORS = [0xe74c3c, 0xf1c40f, 0x3498db, 0x2ecc71, 0x9b59b6, 0xe67e22, 0x1abc9c, 0xf39c12];
    const at: V3 = [0, 1.0, 0.36],
      R = 0.22;
    return [
      part('Workshop floor', cyl(0.75, 0.8, 0.08, 0x7b7d7d, [0, 0.04, 0], undefined, 16)),
      part('Boots', ...shoes(0x4a2f1b, 0.14)),
      part('Trousers', ...legs(0x5d4037, 0.2, 0.64)),
      part('Shirt', torso(SHIRT, 0.6)),
      part(
        'Leather apron',
        box(0.4, 0.72, 0.02, APRON, [0, 0.86, 0.17]),
        ...straps(APRON, 0.12, 0.04, 1.1).slice(0, 2)
      ),
      part(
        'Arms',
        ...[-1, 1].flatMap((s) =>
          arm(
            [
              [s * 0.3, 1.2, 0],
              [s * 0.42, 0.98, 0.16],
              [s * 0.24, 1.0, 0.34]
            ],
            SHIRT
          )
        )
      ),
      head(),
      part(
        'Curly hair',
        hairCap(GINGER),
        ...(
          [
            [-0.18, 1.72, 0.08],
            [0, 1.79, 0.08],
            [0.18, 1.72, 0.08],
            [-0.24, 1.56, 0.02],
            [0.24, 1.56, 0.02]
          ] as const
        ).map(([x, y, z]) => dot(0.07, GINGER_DARK, [x, y, z]))
      ),
      face('smile'),
      part(
        'Goggles',
        ring(0.235, 0.02, INK, [0, 1.66, 0], [PI / 2, 0, 0], undefined, [3, 14]),
        ...pair((s) => cyl(0.06, 0.06, 0.05, LEAD, [s * 0.08, 1.68, 0.2], [PI / 2 - 0.3, 0, 0], 8)),
        ...pair((s) => dot(0.045, 0xf9e79f, [s * 0.08, 1.69, 0.23], [1, 1, 0.4]))
      ),
      part(
        'Colored glass',
        ...COLORS.map((c, k) => {
          const a = ((k + 0.5) / 8) * PI * 2;
          return box(
            0.16,
            R,
            0.02,
            c,
            [at[0] + Math.sin(a) * R * 0.5, at[1] + Math.cos(a) * R * 0.5, at[2]],
            [0, 0, -a]
          );
        })
      ),
      part(
        'Lead lines',
        ring(R, 0.018, LEAD, at, [0, 0, 0], undefined, [3, 16]),
        ...[0, 1, 2, 3].map((k) => box(R * 2, 0.012, 0.03, LEAD, at, [0, 0, (k * PI) / 4])),
        cyl(0.06, 0.06, 0.03, 0xfdebd0, [at[0], at[1], at[2] + 0.01], [PI / 2, 0, 0], 10)
      )
    ];
  },

  moatSwan: () => {
    const WATER = 0x1f4e79,
      ORANGE = 0xf39c12;
    const neck: V3[] = [
      [-0.28, 0.5, 0],
      [-0.42, 0.74, 0],
      [-0.38, 0.98, 0],
      [-0.3, 1.14, 0]
    ];
    const headAt: V3 = [-0.32, 1.2, 0];
    return [
      part('Moat', cyl(0.78, 0.8, 0.08, WATER, [0, 0.04, 0], undefined, 16)),
      part('Moon', ball(0.14, 0xfdebd0, [-0.62, 1.78, -0.25])),
      part(
        'Moonlight',
        ...(
          [
            [-0.5, 0.35, 0.3],
            [-0.3, 0.45, 0.2],
            [-0.55, 0.55, 0.22]
          ] as const
        ).map(([x, z, w]) => box(w, 0.01, 0.025, 0xaed6f1, [x, 0.085, z]))
      ),
      part('Body', ball(0.32, SNOW, [0.05, 0.36, 0], [1.4, 0.75, 0.9])),
      part('Tail', cone(0.12, 0.3, SNOW, [0.5, 0.48, 0], [0, 0, -0.9], 6)),
      part('Wing', ...pair((s) => gem(0.2, 0xf4f6f7, [0.12, 0.46, s * 0.2], [1.5, 0.6, 0.35]))),
      part(
        'Wing feathers',
        ...[-1, 1].flatMap((s) =>
          [0, 1, 2].map((k) =>
            box(0.16, 0.012, 0.01, 0xd5dbdb, [0.1 + k * 0.08, 0.42 + k * 0.03, s * 0.27], [0, 0, 0.3])
          )
        )
      ),
      part(
        'Neck',
        ...neck.slice(1).map((p, k) => rod(neck[k], p, 0.055, SNOW)),
        ...neck.slice(1, -1).map((p) => dot(0.055, SNOW, p))
      ),
      part('Head', ball(0.1, SNOW, headAt, [1.2, 1, 1])),
      part('Beak', cone(0.04, 0.14, ORANGE, [headAt[0] - 0.15, headAt[1] - 0.02, 0], [0, 0, PI / 2 + 0.2], 6)),
      part(
        'Face',
        ...pair((s) => dot(0.018, INK, [headAt[0] - 0.02, headAt[1] + 0.03, s * 0.085])),
        dot(0.03, INK, [headAt[0] - 0.1, headAt[1], 0])
      ),
      part(
        'Water lily',
        cyl(0.13, 0.13, 0.01, 0x27ae60, [0.48, 0.09, 0.4], undefined, 10),
        ...[0, 1, 2, 3, 4].map((k) => {
          const a = (k / 5) * PI * 2;
          return cone(
            0.03,
            0.08,
            0xf5b7b1,
            [0.48 + Math.sin(a) * 0.04, 0.14, 0.4 + Math.cos(a) * 0.04],
            [Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5],
            4
          );
        }),
        dot(0.02, GOLD, [0.48, 0.15, 0.4])
      )
    ];
  },

  castleCat: () => {
    const top = 0.74; // the top of the wall
    const tail: V3[] = [
      [0.18, top + 0.06, 0.14],
      [0.3, top - 0.08, 0.24],
      [0.28, top - 0.28, 0.24],
      [0.38, top - 0.42, 0.24]
    ];
    return [
      part(
        'Castle wall',
        cyl(0.75, 0.8, 0.08, 0x34495e, [0, 0.04, 0], undefined, 16),
        box(1.3, top - 0.08, 0.4, STONE, [0, (top + 0.08) / 2, 0]),
        ...pair((s) => box(0.26, 0.2, 0.4, STONE, [s * 0.52, top + 0.1, 0]))
      ),
      part(
        'Stones',
        ...[0.25, 0.45, 0.65].map((y) => box(1.3, 0.012, 0.01, 0x7f8c8d, [0, y, 0.205])),
        ...(
          [
            [-0.4, 0.15],
            [0.1, 0.15],
            [-0.15, 0.35],
            [0.35, 0.35],
            [-0.45, 0.55],
            [0.05, 0.55]
          ] as const
        ).map(([x, y]) => box(0.012, 0.2, 0.01, 0x7f8c8d, [x, y, 0.205]))
      ),
      part(
        'Tail',
        ...tail.slice(1).map((p, k) => rod(tail[k], p, 0.045, GINGER)),
        ...tail.slice(1).map((p, k) => dot(0.045, k === tail.length - 2 ? GINGER_DARK : GINGER, p))
      ),
      part('Body', ball(0.26, GINGER, [0, top + 0.24, 0], [1, 1.1, 0.9])),
      part(
        'Stripes',
        ...[-1, 1].flatMap((s) =>
          [0, 1, 2].map((k) =>
            box(0.03, 0.18, 0.1, GINGER_DARK, [s * 0.255, top + 0.18 + k * 0.1, -0.04 + k * 0.02], [0, 0, s * 0.2])
          )
        )
      ),
      part('White bib', dot(0.14, SNOW, [0, top + 0.26, 0.17], [1, 1.3, 0.5])),
      part('Paws', ...pair((s) => dot(0.06, SNOW, [s * 0.08, top + 0.04, 0.2], [1, 0.7, 1.2]))),
      part('Head', ball(0.22, GINGER, [0, top + 0.62, 0.04])),
      part(
        'Ears',
        ...pair((s) => cone(0.08, 0.15, GINGER, [s * 0.13, top + 0.82, 0.02], [0, 0, -s * 0.3], 4)),
        ...pair((s) => cone(0.045, 0.08, 0xf5b7b1, [s * 0.13, top + 0.8, 0.07], [0, 0, -s * 0.3], 4))
      ),
      part(
        'Face',
        ...pair((s) => dot(0.035, 0x27ae60, [s * 0.08, top + 0.66, 0.23], [1, 1.2, 0.5])),
        ...pair((s) => dot(0.015, INK, [s * 0.08, top + 0.66, 0.25], [0.6, 1.4, 0.5])),
        dot(0.025, 0xf1948a, [0, top + 0.6, 0.26]),
        ...pair((s) => arc(0.025, 0.008, INK, [s * 0.025, top + 0.565, 0.255], [0, 0, PI]))
      ),
      part(
        'Whiskers',
        ...[-1, 1].flatMap((s) =>
          [-0.02, 0.01].map((dy) =>
            rod([s * 0.08, top + 0.58, 0.24], [s * 0.26, top + 0.6 + dy * 3, 0.2], 0.005, SNOW, 3)
          )
        )
      ),
      part(
        'Pennant',
        rod([0.55, top + 0.2, 0], [0.55, top + 0.82, 0], 0.015, 0x5d6d7e, 4),
        cone(0.08, 0.3, 0xc0392b, [0.7, top + 0.74, 0], [0, 0, -PI / 2], 3)
      )
    ];
  }
};
