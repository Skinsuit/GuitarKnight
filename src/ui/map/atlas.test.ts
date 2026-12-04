import { describe, expect, it } from 'vitest';
import { UNITS, WORLD_ORDER } from '../../content/curriculum';
import { ISLANDS, atlasBounds, islandLayout, pathAt, seaRoute, stoneT } from './atlas';
import { ATLAS_DEFS, SYMBOL_SIZE } from './atlasArt';

const lessonsIn = (world: string) => UNITS.find((u) => u.world === world)!.lessons.length;
const inside = (u: number, v: number) => (u / 0.5) ** 2 + (v / 0.5) ** 2 <= 1;

describe('the atlas', () => {
  it('has an island for every world of the quest', () => {
    for (const w of WORLD_ORDER) expect(ISLANDS[w], w).toBeDefined();
  });

  it('keeps the islands apart', () => {
    const ids = WORLD_ORDER;
    for (const a of ids)
      for (const b of ids) {
        if (a >= b) continue;
        const A = ISLANDS[a],
          B = ISLANDS[b];
        const apart = Math.abs(A.x - B.x) >= (A.w + B.w) / 2 - 20 || Math.abs(A.y - B.y) >= (A.h + B.h) / 2 - 20;
        expect(apart, `${a} and ${b} overlap`).toBe(true);
      }
  });

  it('puts every lesson stone and the gate on its island, in order along the path', () => {
    for (const w of WORLD_ORDER) {
      const layout = islandLayout(w, lessonsIn(w));
      expect(layout.stones).toHaveLength(lessonsIn(w));
      for (const s of [...layout.stones, layout.gate]) expect(inside(s.u, s.v), w).toBe(true);
      const us = layout.stones.map((s) => s.u);
      expect([...us].sort((a, b) => a - b)).toEqual(us);
      expect(layout.gate.u).toBeGreaterThan(us.at(-1)!);
    }
  });

  it('keeps scenery on the island and off the stones', () => {
    for (const w of WORLD_ORDER) {
      const I = ISLANDS[w];
      const layout = islandLayout(w, lessonsIn(w));
      const placed = I.scatter.reduce((n, [, count]) => n + count, 0);
      const scattered = layout.sprites.filter((s) => I.scatter.some(([name]) => name === s.name) && !s.anim);
      expect(scattered.length, w).toBeGreaterThanOrEqual(Math.min(placed, 3));
      for (const s of scattered) {
        expect(inside(s.u, s.v), `${w} ${s.name}`).toBe(true);
        for (const stone of layout.stones) {
          const gap = Math.hypot((s.u - stone.u) * I.w, (s.v - stone.v) * I.h);
          expect(gap, `${w} ${s.name} on a stone`).toBeGreaterThan(18);
        }
      }
    }
  });

  it('comes out the same every time', () => {
    expect(islandLayout('woods', 9)).toEqual(islandLayout('woods', 9));
  });

  it('only uses pictures it has', () => {
    for (const w of WORLD_ORDER)
      for (const s of islandLayout(w, lessonsIn(w)).sprites) expect(SYMBOL_SIZE[s.name], s.name).toBeDefined();
  });

  it('keeps its pictures still (moving parts are animated with CSS, which phones run smoothly)', () => {
    expect(ATLAS_DEFS).not.toMatch(/<animate/);
  });

  it('runs the path left to right, the gate at the end', () => {
    const I = ISLANDS.meadowvale;
    expect(pathAt(I, 0).u).toBeLessThan(pathAt(I, 1).u);
    expect(stoneT(7, 0)).toBeLessThan(stoneT(7, 6));
    expect(stoneT(7, 6)).toBeLessThan(1);
  });

  it('draws a sea route through the worlds and a box round them all', () => {
    expect(seaRoute(['meadowvale', 'woods', 'caverns'])).toMatch(/^M300 1170 C/);
    const box = atlasBounds();
    expect(box.x1 - box.x0).toBeGreaterThan(1000);
    expect(box.y1 - box.y0).toBeGreaterThan(900);
  });
});
