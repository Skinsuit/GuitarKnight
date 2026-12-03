// Unit tests for the map layout: everything inside the region, stones in order and well spaced,
// signposts clear of the stones and their titles, at tablet and phone widths.
import { describe, expect, it } from 'vitest';
import { UNITS } from '../../content/curriculum';
import { MAX_SIGNS, regionLayout, smoothPath, wrap } from './layout';

const titles = (n: number) => Array.from({ length: n }, (_, i) => `Lesson number ${i + 1} with a long title`);
const songs = [
  'Mary Had a Little Lamb',
  'Ode to Joy',
  'Hot Cross Buns',
  'Good King Wenceslas',
  'Happy Birthday to You'
];

describe('wrap', () => {
  it('breaks titles into at most two lines and shortens the rest', () => {
    expect(wrap('C to G', 16)).toEqual(['C to G']);
    expect(wrap('Notes on the G and B strings', 16)).toEqual(['Notes on the G', 'and B strings']);
    expect(wrap('Canon in D, with the bass line and much more besides', 16)).toEqual([
      'Canon in D, with',
      'the bass line…'
    ]);
  });
});

describe('smooth path', () => {
  it('starts at the first point and passes through every point', () => {
    const d = smoothPath([
      { x: 0, y: 0 },
      { x: 10, y: 20 },
      { x: 0, y: 40 }
    ]);
    expect(d.startsWith('M0 0')).toBe(true);
    expect(d).toContain(' 10 20 ');
    expect(d.endsWith(' 0 40')).toBe(true);
  });
});

describe.each([1000, 760, 390])('a world laid out %ipx wide', (width) => {
  const layout = regionLayout(width, titles(10), songs);

  it('keeps everything inside the region', () => {
    for (const p of [...layout.stones, layout.gate, layout.review, ...layout.signs]) {
      expect(p.x).toBeGreaterThanOrEqual(30);
      expect(p.x).toBeLessThanOrEqual(width - 30);
      expect(p.y).toBeGreaterThan(0);
      expect(p.y).toBeLessThan(layout.height);
    }
  });

  it('runs the stones downwards, well spaced, ending at the gate', () => {
    const ys = layout.stones.map((s) => s.y);
    ys.slice(1).forEach((y, i) => expect(y - ys[i]).toBeGreaterThanOrEqual(130));
    expect(layout.gate.y).toBeGreaterThan(ys.at(-1)!);
    expect(layout.points).toHaveLength(12 + 1); // entry, 10 stones, gate, exit
  });

  it('keeps signposts clear of the stones and the titles under them', () => {
    for (const sign of layout.signs)
      for (const stone of layout.stones) {
        const dx = Math.abs(sign.x - stone.x);
        const dy = sign.y - stone.y;
        const underTitle = dy > 0 && dy < 110 && dx < (width < 600 ? 110 : 160); // the title block below a stone
        expect(Math.hypot(dx, dy) > 70 && !underTitle, `${sign.lines} vs ${stone.lines}`).toBe(true);
      }
  });

  it('spaces signposts on the same side apart', () => {
    for (const side of ['left', 'right'] as const) {
      const ys = layout.signs.filter((s) => s.side === side).map((s) => s.y);
      ys.slice(1).forEach((y, i) => expect(y - ys[i]).toBeGreaterThanOrEqual(100));
    }
  });
});

it('shows at most a few side quests per world', () => {
  expect(regionLayout(1000, titles(8), [...songs, ...songs]).signs).toHaveLength(MAX_SIGNS);
});

it('every world of the quest lays out', () => {
  for (const unit of UNITS) {
    const layout = regionLayout(
      1000,
      unit.lessons.map((l) => l.title),
      []
    );
    expect(layout.stones).toHaveLength(unit.lessons.length);
  }
});
