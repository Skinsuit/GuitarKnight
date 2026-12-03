// The 3D toys: the four builds (robot, airplane, rocket, silly monster) and the four song characters
// (Herald, Angel, Minstrel, Snowman), each made of the same 12 parts, in the same order, as the 2D
// figures in rewards/ — so a player's progress shows the same pieces in 2D and 3D. Toys stand on
// y = 0, about 2 units tall, facing +z. Each part is a Group, so it can fly in and snap on.
//
// A statue is the same toy cast in gold, silver or bronze, merged into a single mesh so a shelf of
// statues stays quick to draw.
import { Group, Mesh, MeshStandardMaterial, type BufferGeometry, type Object3D } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ball, box, cone, cyl, gem, pair, ring, star } from './shapes';

const INK = 0x14161c,
  GOLD = 0xf2c14e,
  SKIN = 0xf5cba7,
  RED = 0xe4572e,
  BLUE = 0x2e86ab,
  GREEN = 0x3bb273,
  GREY = 0xaab7b8,
  DGREY = 0x5d6d7e,
  WHITE = 0xecf0f1,
  SNOW = 0xfdfefe,
  LBLUE = 0x5dade2,
  PURPLE = 0x7d3c98,
  CRIMSON = 0xc0392b,
  BROWN = 0x4a2f1b,
  ORANGE = 0xd35400;
const PI = Math.PI;

/** A part: its name (as in the 2D figure) and its pieces. */
function part(name: string, ...pieces: Object3D[]): Group {
  const g = new Group();
  g.name = name;
  pieces.forEach((p) => g.add(p));
  return g;
}

/** A little guitar, standing up, its body at the origin. */
function guitar(x: number, y: number, z: number, tilt: number, size = 1, color = ORANGE): Group {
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

/** A person's head, face and neck, shared by the Herald and the Minstrel. */
const head = () => part('Head', cyl(0.06, 0.06, 0.12, SKIN, [0, 1.3, 0]), ball(0.22, SKIN, [0, 1.52, 0]));
const face = (name = 'Face') =>
  part(
    name,
    ...pair((s) => ball(0.03, INK, [s * 0.08, 1.56, 0.2])),
    ...pair((s) => ball(0.035, 0xf1948a, [s * 0.13, 1.48, 0.17], [1, 1, 0.5])),
    ring(0.06, 0.013, INK, [0, 1.47, 0.2], [0, 0, PI], PI)
  );
const stage = () => part('Stage', cyl(0.75, 0.8, 0.08, 0x34495e, [0, 0.04, 0], undefined, 16));

type Maker = () => Group[];

const MAKERS: Record<string, Maker> = {
  robot: () => [
    part('Left foot', box(0.34, 0.14, 0.44, DGREY, [-0.25, 0.07, 0.04])),
    part('Right foot', box(0.34, 0.14, 0.44, DGREY, [0.25, 0.07, 0.04])),
    part('Legs', ...pair((s) => cyl(0.08, 0.08, 0.42, GREY, [s * 0.25, 0.35, 0]))),
    part('Body', box(0.9, 0.66, 0.55, BLUE, [0, 0.88, 0])),
    part(
      'Control panel',
      box(0.6, 0.3, 0.06, 0x1b4f72, [0, 0.9, 0.29]),
      ...[GOLD, RED, GREEN].map((c, i) => ball(0.05, c, [(i - 1) * 0.16, 0.9, 0.33]))
    ),
    part('Left arm', cyl(0.09, 0.09, 0.56, GREY, [-0.57, 0.82, 0], [0, 0, 0.25])),
    part('Right arm', cyl(0.09, 0.09, 0.56, GREY, [0.57, 0.82, 0], [0, 0, -0.25])),
    part(
      'Claws',
      ...pair((s) => cone(0.06, 0.16, DGREY, [s * 0.66, 0.5, 0.06], [PI, 0, 0])),
      ...pair((s) => cone(0.06, 0.16, DGREY, [s * 0.66, 0.5, -0.06], [PI, 0, 0]))
    ),
    part('Head', cyl(0.08, 0.08, 0.14, DGREY, [0, 1.27, 0]), box(0.72, 0.46, 0.5, GREEN, [0, 1.56, 0])),
    part(
      'Face',
      ...pair((s) => ball(0.09, WHITE, [s * 0.15, 1.6, 0.26], [1, 1, 0.4])),
      ...pair((s) => ball(0.04, INK, [s * 0.15, 1.6, 0.31])),
      box(0.3, 0.04, 0.02, INK, [0, 1.44, 0.26])
    ),
    part('Antenna', cyl(0.02, 0.02, 0.24, DGREY, [0, 1.9, 0]), ball(0.06, RED, [0, 2.04, 0])),
    part('Guitar!', guitar(0.05, 0.58, 0.42, -0.6, 0.85))
  ],

  airplane: () => [
    part(
      'Clouds',
      gem(0.25, 0xf4f6f7, [-1.0, 0.25, -0.4], [1.4, 0.6, 0.8]),
      gem(0.2, 0xf4f6f7, [1.0, 1.75, -0.4], [1.4, 0.6, 0.8])
    ),
    part('Body', cyl(0.22, 0.22, 1.5, WHITE, [0, 0.95, 0], [0, 0, PI / 2]), ball(0.22, WHITE, [-0.75, 0.95, 0])),
    part('Nose', cone(0.22, 0.32, RED, [0.91, 0.95, 0], [0, 0, -PI / 2])),
    part('Tail fin', box(0.3, 0.44, 0.05, BLUE, [-0.66, 1.24, 0], [0, 0, 0.3])),
    part('Tail wing', box(0.26, 0.04, 0.64, BLUE, [-0.7, 1.0, 0])),
    part('Main wing', box(0.42, 0.05, 1.8, BLUE, [0.05, 0.88, 0])),
    part('Cockpit', ball(0.17, LBLUE, [0.48, 1.1, 0], [1.3, 0.8, 1])),
    part('Windows', ...[-0.4, -0.2, 0, 0.2].map((x) => ball(0.05, LBLUE, [x, 1.02, 0.2]))),
    part('Stripe', ...[-0.3, 0.3].map((x) => ring(0.225, 0.03, RED, [x, 0.95, 0], [0, PI / 2, 0]))),
    part('Propeller', box(0.04, 0.72, 0.08, DGREY, [1.08, 0.95, 0]), ball(0.05, GOLD, [1.1, 0.95, 0])),
    part(
      'Wheels',
      ...pair((s) => box(0.03, 0.22, 0.03, DGREY, [0.1, 0.65, s * 0.22])),
      ...pair((s) => cyl(0.09, 0.09, 0.06, INK, [0.1, 0.52, s * 0.22], [PI / 2, 0, 0]))
    ),
    part('Banner', box(0.34, 0.01, 0.01, 0xaaaaaa, [-1.0, 0.95, 0]), box(0.55, 0.2, 0.02, GOLD, [-1.45, 0.95, 0]))
  ],

  rocket: () => [
    part(
      'Stars',
      ...(
        [
          [-0.8, 1.9],
          [0.75, 1.6],
          [-0.7, 0.6],
          [0.8, 0.4]
        ] as const
      ).map(([x, y]) => star(0.07, GOLD, [x, y, -0.2]))
    ),
    part('Body', cyl(0.3, 0.3, 1.1, WHITE, [0, 0.95, 0])),
    part('Nose cone', cone(0.3, 0.55, RED, [0, 1.78, 0])),
    part('Left fin', box(0.06, 0.42, 0.32, RED, [-0.36, 0.55, 0], [0, 0, 0.35])),
    part('Right fin', box(0.06, 0.42, 0.32, RED, [0.36, 0.55, 0], [0, 0, -0.35])),
    part(
      'Window',
      ring(0.13, 0.035, DGREY, [0, 1.15, 0.29], [0, 0, 0]),
      cyl(0.12, 0.12, 0.02, LBLUE, [0, 1.15, 0.28], [PI / 2, 0, 0])
    ),
    part('Astronaut', ball(0.07, 0xfdebd0, [0, 1.15, 0.3], [1, 1, 0.5])),
    part('Stripes', ...[0.68, 1.36].map((y) => ring(0.305, 0.025, RED, [0, y, 0]))),
    part('Engine', cone(0.24, 0.26, DGREY, [0, 0.3, 0], [PI, 0, 0])),
    part(
      'Flames',
      cone(0.16, 0.34, 0xff8a2a, [0, 0.12, 0], [PI, 0, 0]),
      cone(0.09, 0.22, GOLD, [0, 0.08, 0.02], [PI, 0, 0])
    ),
    part('Middle fin', box(0.06, 0.42, 0.32, RED, [0, 0.55, 0.32], [0.35, PI / 2, 0])),
    part('Flag', cyl(0.012, 0.012, 0.32, DGREY, [0, 2.17, 0]), box(0.22, 0.13, 0.01, GREEN, [0.11, 2.26, 0]))
  ],

  monster: () => [
    part('Body', gem(0.55, 0x8e44ad, [0, 0.78, 0], [1, 0.9, 0.9])),
    part('Feet', ...pair((s) => ball(0.18, 0x6c3483, [s * 0.28, 0.12, 0.15], [1.2, 0.6, 1.4]))),
    part('Belly', ball(0.32, 0xd7bde2, [0, 0.68, 0.36], [1, 1.1, 0.4])),
    part('Eye one', ball(0.13, WHITE, [-0.24, 1.08, 0.4]), ball(0.05, INK, [-0.24, 1.08, 0.52])),
    part('Eye two', ball(0.13, WHITE, [0.24, 1.08, 0.4]), ball(0.05, INK, [0.24, 1.08, 0.52])),
    part('Eye three!', ball(0.1, WHITE, [0, 1.3, 0.33]), ball(0.04, INK, [0, 1.3, 0.42])),
    part('Mouth', box(0.36, 0.1, 0.05, INK, [0, 0.88, 0.5])),
    part('Teeth', ...pair((s) => cone(0.04, 0.08, WHITE, [s * 0.09, 0.86, 0.53], [PI, 0, 0]))),
    part('Horns', ...pair((s) => cone(0.08, 0.32, GOLD, [s * 0.3, 1.42, 0], [0, 0, -s * 0.4]))),
    part('Arms', ...pair((s) => cyl(0.07, 0.07, 0.5, 0x8e44ad, [s * 0.62, 0.8, 0], [0, 0, s * 0.9]))),
    part(
      'Spots',
      ...(
        [
          [-0.4, 0.55, 0.25],
          [0.42, 0.62, 0.2],
          [-0.3, 0.98, 0.35],
          [0.36, 0.4, 0.3],
          [0.1, 1.25, -0.2]
        ] as const
      ).map(([x, y, z]) => ball(0.07, 0x5b2c6f, [x, y, z], [1, 1, 0.5]))
    ),
    part('Party hat', cone(0.16, 0.38, RED, [0.05, 1.62, 0], [0, 0, -0.15]), ball(0.05, GOLD, [0.1, 1.82, 0]))
  ],

  herald: () => [
    stage(),
    part('Cape', cone(0.5, 1.0, PURPLE, [0, 0.75, -0.12])),
    part('Boots', ...pair((s) => box(0.18, 0.14, 0.28, BROWN, [s * 0.12, 0.15, 0.04]))),
    part('Tights', cyl(0.07, 0.07, 0.42, GOLD, [-0.12, 0.43, 0]), cyl(0.07, 0.07, 0.42, BLUE, [0.12, 0.43, 0])),
    part('Tabard', box(0.5, 0.66, 0.3, CRIMSON, [0, 0.95, 0]), box(0.52, 0.08, 0.32, GOLD, [0, 1.24, 0])),
    part('Star badge', star(0.09, GOLD, [0, 1.0, 0.17])),
    part(
      'Arms',
      cyl(0.07, 0.07, 0.5, CRIMSON, [-0.32, 0.95, 0], [0, 0, 0.15]),
      ball(0.07, SKIN, [-0.36, 0.68, 0]),
      cyl(0.07, 0.07, 0.46, CRIMSON, [0.33, 1.14, 0.12], [-0.6, 0, -0.9]),
      ball(0.07, SKIN, [0.48, 1.3, 0.28])
    ),
    head(),
    face(),
    part(
      'Feathered cap',
      ball(0.23, BLUE, [0, 1.62, 0], [1, 0.55, 1]),
      cone(0.05, 0.42, GOLD, [0.2, 1.86, -0.05], [0, 0, -0.6])
    ),
    part(
      'Trumpet',
      cyl(0.025, 0.025, 0.6, GOLD, [0.62, 1.42, 0.34], [0, 0, -1.2]),
      cone(0.11, 0.18, GOLD, [0.92, 1.53, 0.34], [0, 0, -1.2])
    ),
    part('Banner', box(0.2, 0.24, 0.01, CRIMSON, [0.68, 1.26, 0.36]), star(0.045, GOLD, [0.68, 1.26, 0.38]))
  ],

  angel: () => [
    part(
      'Cloud',
      gem(0.35, 0xf4f6f7, [0, 0.15, 0], [2.2, 0.5, 1.2]),
      ...pair((s) => gem(0.25, 0xf4f6f7, [s * 0.48, 0.22, 0.05], [1.2, 0.7, 1]))
    ),
    part('Left wing', ball(0.42, WHITE, [-0.44, 1.18, -0.2], [0.45, 1, 0.15], [0, 0, 0.5])),
    part('Right wing', ball(0.42, WHITE, [0.44, 1.18, -0.2], [0.45, 1, 0.15], [0, 0, -0.5])),
    part('Robe', cone(0.42, 1.05, SNOW, [0, 0.86, 0])),
    part('Golden trim', ring(0.41, 0.035, GOLD, [0, 0.36, 0])),
    part('Sleeves', ...pair((s) => cyl(0.08, 0.11, 0.42, SNOW, [s * 0.22, 1.02, 0.14], [-0.9, 0, -s * 0.4]))),
    part('Songbook', box(0.32, 0.24, 0.05, CRIMSON, [0, 0.98, 0.32], [-0.3, 0, 0])),
    part('Head', ball(0.22, SKIN, [0, 1.56, 0])),
    part(
      'Curls',
      ...[-1.1, -0.6, -0.1, 0.4, 0.9].map((a) => ball(0.08, GOLD, [Math.sin(a) * 0.2, 1.64 + Math.cos(a) * 0.1, -0.06]))
    ),
    part(
      'Singing face',
      ...pair((s) => ball(0.03, INK, [s * 0.08, 1.6, 0.2])),
      ball(0.045, 0x922b21, [0, 1.49, 0.2], [1, 1.3, 0.5])
    ),
    part('Halo', ring(0.17, 0.025, GOLD, [0, 1.9, 0])),
    part(
      'Glory',
      ...[0, 1, 2, 3, 4, 5].map((k) => {
        const a = (k / 6) * PI * 2;
        return star(0.07, GOLD, [Math.cos(a) * 0.85, 1.2 + Math.sin(a) * 0.75, -0.3]);
      })
    )
  ],

  minstrel: () => [
    stage(),
    part('Cape', cone(0.5, 1.0, 0x1e8449, [0, 0.75, -0.12])),
    part('Boots', ...pair((s) => box(0.18, 0.14, 0.28, BROWN, [s * 0.12, 0.15, 0.04]))),
    part('Legs', ...pair((s) => cyl(0.07, 0.07, 0.42, 0x5d4037, [s * 0.12, 0.43, 0]))),
    part('Tunic', box(0.5, 0.66, 0.3, ORANGE, [0, 0.95, 0])),
    part('Belt', box(0.54, 0.07, 0.34, BROWN, [0, 0.78, 0]), box(0.08, 0.08, 0.02, GOLD, [0, 0.78, 0.17])),
    part(
      'Arms',
      ...pair((s) => cyl(0.07, 0.07, 0.46, ORANGE, [s * 0.3, 1.02, 0.12], [-0.7, 0, -s * 0.5])),
      ...pair((s) => ball(0.07, SKIN, [s * 0.36, 0.9, 0.3]))
    ),
    head(),
    face(),
    part(
      'Hat',
      cyl(0.3, 0.3, 0.03, PURPLE, [0, 1.68, 0]),
      cone(0.18, 0.3, PURPLE, [0, 1.83, 0]),
      cone(0.04, 0.36, RED, [-0.2, 1.88, -0.05], [0, 0, 0.7])
    ),
    part('Lute', guitar(0.05, 0.86, 0.36, -1.0, 0.8, 0xa04000)),
    part(
      'Music',
      ...(
        [
          [0.55, 1.75],
          [-0.6, 1.5],
          [0.7, 1.35]
        ] as const
      ).flatMap(([x, y]) => [
        ball(0.05, GOLD, [x, y, 0], [1.2, 0.9, 0.6]),
        box(0.012, 0.16, 0.012, GOLD, [x + 0.05, y + 0.08, 0])
      ])
    )
  ],

  snowman: () => [
    part('Snow', cyl(0.8, 0.85, 0.08, SNOW, [0, 0.04, 0], undefined, 16)),
    part('Bottom', gem(0.48, WHITE, [0, 0.5, 0])),
    part('Middle', gem(0.36, WHITE, [0, 1.1, 0])),
    part('Head', gem(0.27, WHITE, [0, 1.6, 0])),
    part('Coal eyes', ...pair((s) => ball(0.035, INK, [s * 0.09, 1.66, 0.25]))),
    part('Carrot nose', cone(0.04, 0.22, 0xff8a2a, [0, 1.6, 0.36], [PI / 2, 0, 0])),
    part('Smile', ...[-2, -1, 0, 1, 2].map((k) => ball(0.022, INK, [k * 0.05, 1.5 + Math.abs(k) * 0.015, 0.25]))),
    part('Buttons', ...[1.24, 1.1, 0.96].map((y) => ball(0.04, INK, [0, y, 0.35]))),
    part('Scarf', ring(0.26, 0.06, RED, [0, 1.38, 0]), box(0.12, 0.34, 0.04, RED, [0.15, 1.22, 0.28], [0, 0, 0.2])),
    part(
      'Top hat',
      cyl(0.3, 0.3, 0.03, INK, [0, 1.85, 0]),
      cyl(0.18, 0.18, 0.32, INK, [0, 2.02, 0]),
      cyl(0.185, 0.185, 0.05, RED, [0, 1.9, 0])
    ),
    part('Stick arms', ...pair((s) => cyl(0.025, 0.02, 0.62, 0x6e4b2a, [s * 0.56, 1.26, 0], [0, 0, s * 1.0]))),
    part('Guitar', guitar(0.0, 0.8, 0.42, -0.5, 0.8))
  ]
};

/** Every kind of toy. */
export const TOY_KINDS = Object.keys(MAKERS);

export type Metal = 'gold' | 'silver' | 'bronze';
export const METAL_COLOR: Record<Metal, number> = { gold: 0xffc93c, silver: 0xd9dee5, bronze: 0xcd7f32 };

const metals = new Map<Metal, MeshStandardMaterial>();
/** Polished metal, for statues and cups (it needs the scene's reflections to shine). */
export function metal(medal: Metal): MeshStandardMaterial {
  let m = metals.get(medal);
  if (!m) {
    m = new MeshStandardMaterial({ color: METAL_COLOR[medal], metalness: 1, roughness: 0.22, flatShading: true });
    metals.set(medal, m);
  }
  return m;
}

/** A toy with all 12 parts, each a Group, in order. Show the first n by making only those visible. */
export function toy(kind: string): { group: Group; parts: Group[] } {
  const make = MAKERS[kind] ?? MAKERS.robot;
  const parts = make();
  const group = new Group();
  group.name = kind;
  parts.forEach((p) => group.add(p));
  return { group, parts };
}

/** All the meshes' geometry in `root`, transformed into its space and merged into one (for statues). */
export function mergedGeometry(root: Object3D): BufferGeometry {
  root.updateMatrixWorld(true);
  const inverse = root.matrixWorld.clone().invert();
  const pieces: BufferGeometry[] = [];
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    const source = o.geometry as BufferGeometry;
    const g = source.index ? source.toNonIndexed() : source.clone();
    g.applyMatrix4(inverse.clone().multiply(o.matrixWorld));
    pieces.push(g);
  });
  return mergeGeometries(pieces)!;
}

/** A statue: the whole toy as one mesh, cast in metal. */
export function statue(kind: string, medal: Metal): Mesh {
  const { group } = toy(kind);
  const mesh = new Mesh(mergedGeometry(group), metal(medal));
  mesh.name = `${kind} statue`;
  return mesh;
}

/** Triangles in a model (for keeping toys light enough for an iPad). */
export function triangles(root: Object3D): number {
  let n = 0;
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    const g = o.geometry as BufferGeometry;
    n += (g.index ? g.index.count : g.getAttribute('position').count) / 3;
  });
  return n;
}
