// Helpers for drawing map scenery: a repeatable random number generator (so a world looks the same
// every time) and a way to spread decorations down the two sides of a tall scene, leaving the middle
// clear for the path. Scenery is drawn 1000 units wide; its height varies with the world.

/** A repeatable random generator (mulberry32): the same seed always gives the same numbers. */
export function seeded(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Spot {
  x: number;
  y: number;
  /** 0–1, for varying size, colour or timing. */
  r: number;
  side: 'left' | 'right';
  /** Its position in the list (for animation delays). */
  i: number;
}

/**
 * Spots down both sides of a scene `height` tall, about one every `every` units on each side, kept
 * within `edge` units of the left and right edges (the middle stays clear for the path).
 */
export function sides(height: number, every: number, seed: number, edge = 190, from = 60): Spot[] {
  const rand = seeded(seed);
  const spots: Spot[] = [];
  for (let y = from; y < height - 40; y += every) {
    for (const side of ['left', 'right'] as const) {
      const r = rand();
      const x = side === 'left' ? 20 + rand() * (edge - 20) : 1000 - 20 - rand() * (edge - 20);
      spots.push({ x, y: y + (rand() - 0.5) * every * 0.6, r, side, i: spots.length });
    }
  }
  return spots;
}

/** Spots anywhere in the scene (for faint background texture: dapples, stars, snow). */
export function anywhere(height: number, count: number, seed: number): Spot[] {
  const rand = seeded(seed);
  return Array.from({ length: count }, (_, i) => {
    const x = rand() * 1000;
    return { x, y: rand() * height, r: rand(), side: x < 500 ? 'left' : 'right', i };
  });
}
