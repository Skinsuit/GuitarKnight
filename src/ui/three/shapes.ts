// Small building blocks for the low-poly 3D toys: boxes, balls, cylinders, cones and rings with flat,
// chunky shading, each placed with a position, rotation and scale. Materials are shared by color, so
// a whole toy uses only a handful. Works without a screen (the unit tests build every toy in Node).
import {
  BoxGeometry,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  IcosahedronGeometry,
  Mesh,
  MeshStandardMaterial,
  OctahedronGeometry,
  SphereGeometry,
  TorusGeometry,
  type Material
} from 'three';

type V3 = [number, number, number];

const materials = new Map<string, MeshStandardMaterial>();
/** A flat-shaded toy material in one color (shared). */
export function paint(color: number, rough = 0.6): MeshStandardMaterial {
  const key = `${color}:${rough}`;
  let m = materials.get(key);
  if (!m) {
    m = new MeshStandardMaterial({ color, roughness: rough, metalness: 0.05, flatShading: true });
    materials.set(key, m);
  }
  return m;
}

function place(geometry: BufferGeometry, material: Material, pos: V3, rot: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...pos);
  mesh.rotation.set(...rot);
  mesh.scale.set(...scale);
  return mesh;
}

/** A box w × h × d. */
export const box = (w: number, h: number, d: number, color: number, pos: V3, rot?: V3) =>
  place(new BoxGeometry(w, h, d), paint(color), pos, rot);

/** A ball (low-poly sphere), optionally squashed. */
export const ball = (r: number, color: number, pos: V3, scale?: V3, rot?: V3) =>
  place(new SphereGeometry(r, 10, 7), paint(color), pos, rot, scale);

/** A small ball with few faces, for eyes, cheeks, buttons and notes: under a third of a ball's triangles. */
export const dot = (r: number, color: number, pos: V3, scale?: V3, rot?: V3) =>
  place(new SphereGeometry(r, 6, 4), paint(color), pos, rot, scale);

/** A chunkier ball for big round shapes (an icosahedron). */
export const gem = (r: number, color: number, pos: V3, scale?: V3) =>
  place(new IcosahedronGeometry(r, 1), paint(color, 0.5), pos, [0, 0, 0], scale);

/** A cylinder (or a tapered one), standing up unless rotated. */
export const cyl = (rTop: number, rBottom: number, h: number, color: number, pos: V3, rot?: V3, sides = 10) =>
  place(new CylinderGeometry(rTop, rBottom, h, sides), paint(color), pos, rot);

/** A cone pointing up unless rotated. */
export const cone = (r: number, h: number, color: number, pos: V3, rot?: V3, sides = 10) =>
  place(new ConeGeometry(r, h, sides), paint(color), pos, rot);

/** A ring (torus), lying flat unless rotated; a small one (a smile, a closed eye) can use fewer segments. */
export const ring = (
  r: number,
  tube: number,
  color: number,
  pos: V3,
  rot: V3 = [Math.PI / 2, 0, 0],
  arc = Math.PI * 2,
  segments: [radial: number, tubular: number] = [6, 16]
) => place(new TorusGeometry(r, tube, segments[0], segments[1], arc), paint(color), pos, rot);

/** A little star (a flattened octahedron). */
export const star = (r: number, color: number, pos: V3) =>
  place(new OctahedronGeometry(r), paint(color, 0.4), pos, [0, 0, Math.PI / 4], [1, 1, 0.35]);

/**
 * A puffy n-pointed star standing up and facing the front, `depth` thick at its points: each face rises to
 * a point in the middle, `puff` further out, like a faceted tree-top star. Points R out, dips r out.
 */
export function starSlab(R: number, r: number, depth: number, color: number, pos: V3, n = 5, puff = depth * 0.6) {
  const rim = Array.from({ length: n * 2 }, (_, i) => {
    const a = Math.PI / 2 + (i * Math.PI) / n,
      d = i % 2 ? r : R;
    return [Math.cos(a) * d, Math.sin(a) * d];
  });
  const z = depth / 2,
    tip = z + puff;
  const v: number[] = [];
  rim.forEach(([x, y], i) => {
    const [x2, y2] = rim[(i + 1) % rim.length];
    v.push(0, 0, tip, x, y, z, x2, y2, z); // front
    v.push(0, 0, -tip, x2, y2, -z, x, y, -z); // back
    v.push(x, y, z, x, y, -z, x2, y2, -z, x, y, z, x2, y2, -z, x2, y2, z); // side
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(v, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(new Array((v.length / 3) * 2).fill(0), 2)); // as the others have, so statues merge
  geometry.computeVertexNormals();
  return place(geometry, paint(color, 0.45), pos);
}

/** Two of the same mesh, mirrored left and right (x → −x). */
export function pair(make: (side: 1 | -1) => Mesh): Mesh[] {
  return [make(-1), make(1)];
}
