// Unit tests for the 3D models, built without a screen: every toy has the same 12 parts as its 2D
// figure, toys and trophies stay light enough for an iPad, and statues and cups are single meshes.
import { describe, expect, it } from 'vitest';
import { Mesh } from 'three';
import { BUILDS } from '../../rewards/builds';
import { CHARACTERS } from '../../rewards/characters';
import { TOY_KINDS, statue, toy, triangles } from './toys';
import { cup, ghostCup, plinth, shelf } from './trophyModels';

const FIGURES = { ...BUILDS, ...CHARACTERS };

describe('toys', () => {
  it('there is a 3D toy for every build and character', () => {
    expect(TOY_KINDS.sort()).toEqual(Object.keys(FIGURES).sort());
  });

  it.each(Object.keys(FIGURES))('%s has the same 12 parts as its 2D figure, in order', (kind) => {
    const { parts } = toy(kind);
    expect(parts.map((p) => p.name)).toEqual(FIGURES[kind].parts.map(([name]) => name));
    for (const p of parts) expect(p.children.length, p.name).toBeGreaterThan(0);
  });

  it.each(Object.keys(FIGURES))('%s stays light: under 2,500 triangles, standing on the floor', (kind) => {
    const { group } = toy(kind);
    expect(triangles(group)).toBeLessThan(2500);
  });
});

describe('trophies', () => {
  it.each(Object.keys(FIGURES))('%s becomes a statue: the whole toy as one metal mesh', (kind) => {
    const s = statue(kind, 'gold');
    expect(s).toBeInstanceOf(Mesh);
    expect(s.children).toHaveLength(0);
    expect(triangles(s)).toBe(triangles(toy(kind).group));
  });

  it('a cup is one mesh, about a unit tall, in its metal', () => {
    const c = cup('silver');
    c.geometry.computeBoundingBox();
    const box = c.geometry.boundingBox!;
    expect(box.min.y).toBeCloseTo(0, 1);
    expect(box.max.y).toBeGreaterThan(1);
    expect(box.max.y).toBeLessThan(1.3);
    expect(triangles(c)).toBeLessThan(800);
    expect(ghostCup().name).toBe('cup to win');
  });

  it('plinths and shelves are simple', () => {
    expect(triangles(plinth())).toBeLessThan(50);
    expect(triangles(shelf(10))).toBeLessThan(60);
  });
});
