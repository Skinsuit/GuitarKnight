// The atlas: the whole quest as a small archipelago seen from above at a slant, one toy island per
// world. This file is the islands as data (where each sits, its ground, its scenery) and the pure
// numbers that place things on them: the path, the lesson stones, the gate and the scattered scenery.
// No drawing here, so it is tested; features/quest/Atlas.svelte draws it.
//
// Map units: the islands sit on a sea about 1500 × 1300 units. On an island, (u, v) runs from -0.5 to
// 0.5 across its width and depth, so the centre is (0, 0) and the front edge is v = 0.5.
import type { WorldId } from '../../content/curriculum/types';
import { seeded } from './art/scatter';
import { SYMBOL_SIZE, type SymbolName } from './atlasArt';

/** A light animation a piece of scenery can have. */
export type Anim = 'flicker' | 'smoke' | 'aurora' | 'wisp' | 'snow' | 'bob';

/** A flat patch painted on the ground: a field, a pond, a lava pool. */
export interface Flat {
  u: number;
  v: number;
  w: number;
  h: number;
  bg: string;
  /** Its corner rounding (default: an oval). */
  r?: string;
  glow?: boolean;
}

/** A piece of scenery standing on the island: [picture, u, v, size, animation?, height above ground?]. */
export type Mark = [SymbolName, number, number, number, Anim?, number?];

export interface Island {
  /** The island's centre and size on the sea, in map units. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Its outline (a CSS border-radius). */
  shape: string;
  /** The ground (a CSS background), its beach, and its two cliff layers. */
  top: string;
  beach: string;
  edge: string;
  edge2: string;
  /** The path's colour and the gate's banner colour. */
  path: string;
  banner: string;
  /** The path's wave: how far forward its middle line sits, how far it swings, and where the swing starts. */
  pb: number;
  pa: number;
  pp: number;
  /** Floats in the sky (the Cloud Citadel): no cliffs, a shadow on the sea below. */
  float?: boolean;
  flats: Flat[];
  marks: Mark[];
  /** Pictures scattered on open ground: [picture, how many]. */
  scatter: [SymbolName, number][];
  /** Floating things (fireflies, snow): [picture, how many, height, animation]. */
  extra?: [SymbolName, number, number, Anim][];
  /** The gate's boss as a picture instead of an emoji (the Christmas Angel). */
  bossPicture?: SymbolName;
}

const lava = 'radial-gradient(ellipse, #ffe27a 0, #ff8a2a 45%, #8a2f10 80%, rgba(138,47,16,0) 100%)';
const PI = Math.PI;

export const ISLANDS: Record<WorldId, Island> = {
  meadowvale: {
    x: 300,
    y: 1170,
    w: 460,
    h: 320,
    shape: '47% 53% 50% 50% / 56% 50% 50% 44%',
    top: 'radial-gradient(circle, rgba(255,246,176,.9) 1.4px, transparent 2.3px) 0 0/23px 23px, radial-gradient(ellipse at 32% 28%, rgba(200,250,160,.9), transparent 55%), linear-gradient(165deg, #a6e47e, #5db04a)',
    beach: '#f1e3ad',
    edge: '#b9965a',
    edge2: '#8a6c3c',
    path: '#f7e8b8',
    banner: '#e0574f',
    pb: 0.14,
    pa: 0.13,
    pp: 0,
    flats: [
      {
        u: -0.25,
        v: -0.27,
        w: 0.24,
        h: 0.15,
        r: '38%',
        bg: 'repeating-linear-gradient(100deg, #ecd56c 0 7px, #c7b84c 7px 12px)'
      }
    ],
    marks: [
      ['house', -0.03, -0.31, 1.1],
      ['house', 0.27, -0.25, 0.95],
      ['tree', -0.43, 0.0, 1]
    ],
    scatter: [
      ['tree', 7],
      ['rock', 2]
    ]
  },
  woods: {
    x: 820,
    y: 1220,
    w: 460,
    h: 320,
    shape: '52% 48% 45% 55% / 50% 58% 42% 50%',
    top: 'radial-gradient(circle, rgba(20,60,30,.5) 2px, transparent 3px) 0 0/19px 19px, radial-gradient(ellipse at 40% 30%, rgba(120,200,120,.5), transparent 60%), linear-gradient(165deg, #4f9b5b, #2a6a3b)',
    beach: '#86b471',
    edge: '#5e4527',
    edge2: '#3f2e1a',
    path: '#d2ad74',
    banner: '#8a6bd1',
    pb: 0.14,
    pa: 0.12,
    pp: PI,
    flats: [
      {
        u: 0.02,
        v: -0.25,
        w: 0.22,
        h: 0.14,
        bg: 'radial-gradient(ellipse, #8a6a42 0, #6f5434 60%, rgba(111,84,52,0) 100%)'
      }
    ],
    marks: [['fire', 0.02, -0.25, 1.1, 'flicker']],
    scatter: [
      ['pine', 11],
      ['mushroom', 3]
    ],
    extra: [['wisp', 5, 26, 'wisp']]
  },
  caverns: {
    x: 1285,
    y: 1110,
    w: 350,
    h: 260,
    shape: '44% 56% 52% 48% / 48% 46% 54% 52%',
    top: 'radial-gradient(circle, rgba(150,220,255,.35) 1.3px, transparent 2.2px) 0 0/17px 17px, radial-gradient(ellipse at 50% 25%, rgba(110,140,200,.55), transparent 60%), linear-gradient(165deg, #64739a, #353f5e)',
    beach: '#7d88a8',
    edge: '#2d3655',
    edge2: '#1d2339',
    path: '#4fc3f7',
    banner: '#4fc3f7',
    pb: 0.15,
    pa: 0.12,
    pp: 0.5,
    flats: [],
    marks: [['cave', 0, -0.27, 1.2]],
    scatter: [
      ['crystal', 7],
      ['rock', 3]
    ]
  },
  marsh: {
    x: 1520,
    y: 820,
    w: 370,
    h: 280,
    shape: '55% 45% 48% 52% / 52% 50% 50% 48%',
    top: 'radial-gradient(circle, rgba(160,220,190,.25) 1.5px, transparent 2.5px) 0 0/21px 21px, linear-gradient(165deg, #55786a, #2e4a3e)',
    beach: '#67836a',
    edge: '#2c3a30',
    edge2: '#1c2620',
    path: '#b6d8b0',
    banner: '#6fd3b0',
    pb: 0.16,
    pa: 0.12,
    pp: PI,
    flats: [
      {
        u: 0.2,
        v: -0.26,
        w: 0.32,
        h: 0.21,
        bg: 'radial-gradient(ellipse 16% 14% at 42% 44%, #fffbe0 0, #fff5c0 55%, rgba(255,245,192,0) 100%), radial-gradient(ellipse, #1e3a5c 0, #19314e 62%, #2f4d42 100%)'
      }
    ],
    marks: [['deadtree', -0.24, -0.3, 1.05]],
    scatter: [
      ['reed', 8],
      ['deadtree', 2]
    ],
    extra: [['wisp2', 6, 22, 'wisp']]
  },
  peaks: {
    x: 1120,
    y: 740,
    w: 380,
    h: 290,
    shape: '42% 58% 50% 50% / 60% 52% 48% 40%',
    top: 'radial-gradient(circle, rgba(255,140,50,.35) 1.3px, transparent 2.3px) 0 0/25px 25px, linear-gradient(165deg, #6e4a3b, #3a2419)',
    beach: '#4c3327',
    edge: '#2a1a12',
    edge2: '#180f0a',
    path: '#ff8a2a',
    banner: '#ff6a1a',
    pb: 0.19,
    pa: 0.1,
    pp: 0,
    flats: [
      { u: -0.32, v: -0.22, w: 0.13, h: 0.08, glow: true, bg: lava },
      { u: 0.34, v: -0.3, w: 0.11, h: 0.07, glow: true, bg: lava }
    ],
    marks: [
      ['volcano', 0, -0.18, 1.0],
      ['smoke', 0, -0.18, 1.0, 'smoke', 94]
    ],
    scatter: [['lavarock', 6]]
  },
  citadel: {
    x: 680,
    y: 680,
    w: 340,
    h: 250,
    shape: '50% 50% 46% 54% / 58% 58% 42% 42%',
    top: 'radial-gradient(ellipse at 30% 30%, #fff 0, rgba(255,255,255,0) 50%), radial-gradient(circle, rgba(180,170,255,.25) 1.5px, transparent 2.5px) 0 0/20px 20px, linear-gradient(165deg, #f7f7ff, #d3d7f3)',
    beach: '#f4f5ff',
    edge: '#e1e4fa',
    edge2: '#c8cdee',
    path: '#f2c94c',
    banner: '#7b8cff',
    pb: 0.15,
    pa: 0.11,
    pp: PI,
    float: true,
    flats: [],
    marks: [
      ['tower', -0.24, -0.25, 1.05],
      ['tower', 0.04, -0.33, 1.3],
      ['tower', 0.29, -0.24, 1],
      ['cloud', -0.5, -0.12, 0.75],
      ['cloud', 0.5, -0.04, 0.65]
    ],
    scatter: []
  },
  bonus: {
    x: 240,
    y: 760,
    w: 300,
    h: 210,
    shape: '50% 50% 50% 50% / 55% 55% 45% 45%',
    top: 'radial-gradient(circle, rgba(229,57,53,.55) 1.3px, transparent 2.2px) 0 0/26px 26px, radial-gradient(circle, rgba(46,125,50,.45) 1.3px, transparent 2.2px) 13px 13px/26px 26px, radial-gradient(ellipse at 50% 30%, rgba(255,230,160,.55), transparent 55%), linear-gradient(165deg, #fbfdff, #d6e6f0)',
    beach: '#eef6fb',
    edge: '#b3262c',
    edge2: '#7f1b20',
    path: '#ffd6d6',
    banner: '#2e7d32',
    pb: 0.2,
    pa: 0.12,
    pp: 0,
    flats: [
      {
        u: 0,
        v: -0.18,
        w: 0.5,
        h: 0.26,
        bg: 'radial-gradient(ellipse, rgba(255,214,120,.55) 0, rgba(255,214,120,0) 70%)'
      }
    ],
    marks: [
      ['nativity', 0.05, -0.22, 1.05],
      ['xmastree', -0.34, -0.2, 1.0],
      ['gift', -0.22, -0.1, 0.7],
      ['gift2', -0.43, -0.06, 0.65],
      ['candycane', 0.3, -0.24, 0.8],
      ['snowman2', 0.4, -0.08, 0.8],
      ['candycane', -0.08, -0.36, 0.7]
    ],
    scatter: [['snowpine', 3]],
    extra: [['flake', 14, 50, 'snow']],
    bossPicture: 'angel'
  },
  frostfjord: {
    x: 480,
    y: 290,
    w: 530,
    h: 320,
    shape: '48% 52% 56% 44% / 50% 46% 54% 50%',
    top: 'radial-gradient(circle, rgba(255,255,255,.9) 1.2px, transparent 2px) 0 0/16px 16px, radial-gradient(ellipse at 30% 25%, #fff, rgba(255,255,255,0) 55%), linear-gradient(165deg, #f2f8fc, #c9dfec)',
    beach: '#e6f3fa',
    edge: '#8fb4cc',
    edge2: '#6a90aa',
    path: '#8fc1e3',
    banner: '#4aa3df',
    pb: 0.1,
    pa: 0.15,
    pp: 0.6,
    flats: [
      { u: 0.27, v: -0.3, w: 0.24, h: 0.14, bg: 'radial-gradient(ellipse, #c9ecff 0, #94cdf0 60%, #d8eef8 100%)' }
    ],
    marks: [
      ['igloo', -0.3, -0.32, 1.0],
      ['iceberg', -0.62, 0.12, 1],
      ['iceberg', 0.62, -0.12, 0.8],
      ['aurora', 0, -0.42, 1.3, 'aurora', 110]
    ],
    scatter: [['snowpine', 7]]
  },
  castle: {
    x: 1100,
    y: 280,
    w: 420,
    h: 300,
    shape: '46% 54% 50% 50% / 52% 56% 44% 48%',
    top: 'radial-gradient(circle, rgba(255,255,220,.4) 1.4px, transparent 2.3px) 0 0/22px 22px, linear-gradient(165deg, #a8b68f, #6b795c)',
    beach: '#cfc8ae',
    edge: '#5d574c',
    edge2: '#3f3a33',
    path: '#efe5c8',
    banner: '#3f51b5',
    pb: 0.21,
    pa: 0.1,
    pp: PI,
    flats: [
      {
        u: 0.03,
        v: -0.2,
        w: 0.66,
        h: 0.36,
        bg: 'radial-gradient(closest-side, rgba(0,0,0,0) 74%, #4f8dbb 76%, #3b78a6 88%, rgba(59,120,166,0) 100%)'
      }
    ],
    marks: [['castle', 0.03, -0.2, 1.15]],
    scatter: [
      ['pine', 5],
      ['rock', 2]
    ]
  }
};

/** Scenery that casts no shadow on the ground (it floats, or is flat against the sky). */
const NO_SHADE = new Set<SymbolName>(['flake', 'cloud', 'iceberg', 'aurora', 'smoke', 'wisp', 'wisp2', 'boat']);

/** A point on an island. */
export interface UV {
  u: number;
  v: number;
}

/** The path across an island: t = 0 at its start (left) to 1 at the gate (right). */
export function pathAt(I: Island, t: number): UV {
  return { u: -0.38 + 0.78 * t, v: I.pb + I.pa * Math.sin(2 * PI * t + I.pp) };
}

/** Where lesson `j` of `n` sits along the path (the gate is at t = 1). */
export const stoneT = (n: number, j: number): number => (n <= 1 ? 0.4 : 0.03 + (0.85 * j) / (n - 1));

/** A picture standing on an island. */
export interface Sprite {
  name: SymbolName;
  u: number;
  v: number;
  size: number;
  anim?: Anim;
  /** Height above the ground, in map units. */
  lift: number;
  /** Drawing order: things further forward are drawn on top. */
  z: number;
  /** Seconds to offset its animation by, so neighbours don't move in step. */
  delay: number;
}

/** A soft shadow under a picture. */
export interface Shade {
  u: number;
  v: number;
  /** Width and height in map units. */
  w: number;
  h: number;
}

export interface IslandLayout {
  stones: UV[];
  gate: UV;
  /** The path as SVG path data, in the island's own pixels (0 … w, 0 … h). */
  trail: string;
  sprites: Sprite[];
  shades: Shade[];
}

/** Ground that is taken (by the path, a pond, a building), so scattered scenery keeps off it. */
interface Taken {
  x: number;
  y: number;
  r: number;
}

/** Everything on one island with `lessons` lessons. The same island always comes out the same. */
export function islandLayout(world: WorldId, lessons: number): IslandLayout {
  const I = ISLANDS[world];
  const rand = seeded(Object.keys(ISLANDS).indexOf(world) * 7919 + 13);
  const zOf = (v: number) => Math.round(I.y + v * I.h);
  const sprites: Sprite[] = [];
  const shades: Shade[] = [];
  const place = (name: SymbolName, u: number, v: number, size: number, anim?: Anim, lift = 0) => {
    if (!lift && !NO_SHADE.has(name)) {
      const w = SYMBOL_SIZE[name][0] * size * 0.95;
      shades.push({ u, v, w, h: w * 0.36 });
    }
    const z = name === 'aurora' ? zOf(v) - 600 : zOf(v) + (lift ? 1 : 0);
    sprites.push({ name, u, v, size, anim, lift, z, delay: anim ? -Math.round(rand() * 40) / 10 : 0 });
  };

  const points = Array.from({ length: 49 }, (_, n) => pathAt(I, n / 48));
  const trail = 'M' + points.map((p) => `${r1((p.u + 0.5) * I.w)} ${r1((p.v + 0.5) * I.h)}`).join(' L');
  const stones = Array.from({ length: lessons }, (_, j) => pathAt(I, stoneT(lessons, j)));
  const gate = pathAt(I, 1);

  const taken: Taken[] = [];
  const along: [number, number][] = [];
  for (let s = 0; s <= 40; s++) {
    const p = pathAt(I, s / 40);
    taken.push({ x: p.u * I.w, y: p.v * I.h, r: 26 });
    along.push([p.u * I.w, p.v * I.h]);
  }
  for (const f of I.flats) taken.push({ x: f.u * I.w, y: f.v * I.h, r: Math.max(f.w * I.w, f.h * I.h) * 0.5 });
  taken.push({ x: gate.u * I.w, y: gate.v * I.h, r: 34 });

  for (const [name, u, v, size, anim, lift] of I.marks) {
    place(name, u, v, size, anim, lift);
    taken.push({ x: u * I.w, y: v * I.h, r: SYMBOL_SIZE[name][0] * size * 0.45 });
  }
  for (const [name, count] of I.scatter) {
    let left = count;
    for (let tries = 0; left > 0 && tries < 400; tries++) {
      const u = rand() * 0.92 - 0.46,
        v = rand() * 0.86 - 0.43;
      if ((u / 0.46) ** 2 + (v / 0.43) ** 2 > 1) continue;
      const size = 0.85 + rand() * 0.3;
      const [sw, sh] = SYMBOL_SIZE[name];
      const r = sw * size * 0.38,
        x = u * I.w,
        y = v * I.h;
      if (taken.some((t) => Math.hypot(t.x - x, t.y - y) < (t.r + r) * 0.9)) continue;
      // nothing tall just in front of the path, where it would hide the stones
      if (
        along.some(([px, py]) => Math.abs(x - px) < (sw * size) / 2 + 14 && y > py - 4 && y - py < sh * size * 1.4 + 10)
      )
        continue;
      taken.push({ x, y, r });
      place(name, u, v, size);
      left--;
    }
  }
  for (const [name, count, lift, anim] of I.extra ?? [])
    for (let c = 0; c < count; c++) {
      const u = rand() * 0.8 - 0.4,
        v = rand() * 0.7 - 0.35;
      sprites.push({
        name,
        u,
        v,
        size: 0.8 + rand() * 0.6,
        lift: lift * (0.7 + rand() * 0.6),
        anim,
        z: zOf(v) + 1,
        delay: -Math.round(rand() * 30) / 10
      });
    }
  shades.push({ u: gate.u, v: gate.v, w: SYMBOL_SIZE.gate[0] * 0.9 * 0.95, h: SYMBOL_SIZE.gate[0] * 0.9 * 0.34 });
  return { stones, gate, trail, sprites, shades };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** The box round every island, in map units. */
export function atlasBounds(worlds: WorldId[] = Object.keys(ISLANDS) as WorldId[]) {
  const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const id of worlds) {
    const I = ISLANDS[id];
    box.x0 = Math.min(box.x0, I.x - I.w / 2);
    box.x1 = Math.max(box.x1, I.x + I.w / 2);
    box.y0 = Math.min(box.y0, I.y - I.h / 2);
    box.y1 = Math.max(box.y1, I.y + I.h / 2);
  }
  return box;
}

/** The sea route through the worlds in quest order, as SVG path data in map units (a smooth curve). */
export function seaRoute(worlds: WorldId[]): string {
  const pts = worlds.map((w) => [ISLANDS[w].x, ISLANDS[w].y]);
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let q = 0; q < pts.length - 1; q++) {
    const p0 = pts[Math.max(0, q - 1)],
      p1 = pts[q],
      p2 = pts[q + 1],
      p3 = pts[Math.min(pts.length - 1, q + 2)];
    d += ` C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}
