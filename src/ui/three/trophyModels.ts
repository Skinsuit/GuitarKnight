// The trophy hall's furniture and cups: a cup turned on a lathe (gold, silver or bronze) with two
// handles, merged into one mesh; a plinth for statues and cups; a wooden shelf; and a faint "still to
// win" cup for empty places. Builds without a screen, so the unit tests can check it.
import {
  BoxGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  TorusGeometry,
  Vector2
} from 'three';
import { mergedGeometry, metal, type Metal } from './toys';

/** The cup's profile, turned round the y axis: base, stem, then the bowl (outside and inside). */
const PROFILE: [number, number][] = [
  [0, 0],
  [0.32, 0],
  [0.32, 0.06],
  [0.2, 0.1],
  [0.07, 0.16],
  [0.06, 0.5],
  [0.12, 0.56],
  [0.36, 0.7],
  [0.42, 0.9],
  [0.44, 1.1],
  [0.4, 1.12],
  [0.36, 0.92],
  [0.3, 0.76],
  [0, 0.72]
];

function cupShape(): Group {
  const g = new Group();
  g.add(
    new Mesh(
      new LatheGeometry(
        PROFILE.map(([x, y]) => new Vector2(x, y)),
        14
      )
    )
  );
  for (const side of [-1, 1]) {
    const handle = new Mesh(new TorusGeometry(0.17, 0.035, 6, 12, Math.PI));
    handle.position.set(side * 0.42, 0.9, 0);
    handle.rotation.set(0, 0, -side * (Math.PI / 2));
    g.add(handle);
  }
  return g;
}

/** A cup in gold, silver or bronze, as one mesh standing on y = 0, about 1.1 tall. */
export function cup(medal: Metal): Mesh {
  const mesh = new Mesh(mergedGeometry(cupShape()), metal(medal));
  mesh.name = `${medal} cup`;
  return mesh;
}

const ghostMaterial = new MeshStandardMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.12,
  depthWrite: false
});
/** A faint cup marking a trophy still to win. */
export function ghostCup(): Mesh {
  const mesh = new Mesh(mergedGeometry(cupShape()), ghostMaterial);
  mesh.name = 'cup to win';
  return mesh;
}

const wood = new MeshStandardMaterial({ color: 0x6b3f22, roughness: 0.7, flatShading: true });
const darkWood = new MeshStandardMaterial({ color: 0x3e2414, roughness: 0.8, flatShading: true });
const trim = new MeshStandardMaterial({ color: 0xf2c14e, metalness: 0.9, roughness: 0.3 });

/** A plinth for a trophy: dark wood with a gold rim, its top at y = 0.3. */
export function plinth(): Group {
  const g = new Group();
  const base = new Mesh(new BoxGeometry(0.9, 0.28, 0.9), darkWood);
  base.position.y = 0.14;
  const rim = new Mesh(new BoxGeometry(0.94, 0.04, 0.94), trim);
  rim.position.y = 0.29;
  g.add(base, rim);
  return g;
}

/** A shelf `width` wide: a board at y = 0 with a back panel behind it. */
export function shelf(width: number): Group {
  const g = new Group();
  const board = new Mesh(new BoxGeometry(width, 0.14, 1.6), wood);
  board.position.y = -0.07;
  const back = new Mesh(new BoxGeometry(width, 3.4, 0.12), darkWood);
  back.position.set(0, 1.55, -0.86);
  const edge = new Mesh(new BoxGeometry(width, 0.05, 0.05), trim);
  edge.position.set(0, 0.005, 0.8);
  g.add(board, back, edge);
  return g;
}

/** The side used for see-through light cones. */
export const LIGHT_SIDE = DoubleSide;
