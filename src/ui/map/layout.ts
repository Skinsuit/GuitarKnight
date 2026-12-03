// Where everything goes in one world of the map, at any screen width. Pure numbers (no drawing), so it
// is tested. A world is a tall region: a banner at the top, a winding path down through its lesson
// stones to the checkpoint gate, side-quest signposts off to the sides, and a review stone near the top.
// The path enters at the top centre and leaves at the bottom centre, so the worlds join up.

export interface Point {
  x: number;
  y: number;
}

export interface Stone extends Point {
  /** The title, broken into at most two lines to sit under the stone. */
  lines: string[];
}

export interface Sign extends Point {
  side: 'left' | 'right';
  /** The point on the path the branch leaves from. */
  from: Point;
  lines: string[];
}

export interface RegionLayout {
  width: number;
  height: number;
  /** Lesson stones, in order. */
  stones: Stone[];
  /** The checkpoint gate. */
  gate: Point;
  /** The review stone. */
  review: Point;
  /** Side-quest signposts. */
  signs: Sign[];
  /** The path as SVG path data, from the top entry through the stones and the gate to the bottom exit. */
  path: string;
  /** Points along the path (entry, stones, gate, exit), for the avatar to walk between. */
  points: Point[];
}

/** Room for the world's banner at the top. */
export const HEADER = 120;
/** At most this many side quests per world. */
export const MAX_SIGNS = 6;
/** The path swings: centre, left, centre, right, … */
const SWING = [0, -1, 0, 1];

/** Breaks a title into at most `maxLines` lines of about `chars` characters (the last one shortened with …). */
export function wrap(text: string, chars: number, maxLines = 2): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    if (line && (line + ' ' + word).length > chars) {
      lines.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  const last = kept[maxLines - 1];
  kept[maxLines - 1] = last.length > chars - 1 ? `${last.slice(0, chars - 1)}…` : `${last}…`;
  return kept;
}

/** A smooth curve through points (Catmull-Rom, drawn as cubic Béziers). */
export function smoothPath(points: Point[]): string {
  if (!points.length) return '';
  const f = (n: number) => Math.round(n * 10) / 10;
  let d = `M${f(points[0].x)} ${f(points[0].y)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)],
      p1 = points[i],
      p2 = points[i + 1],
      p3 = points[Math.min(points.length - 1, i + 2)];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${f(c1.x)} ${f(c1.y)} ${f(c2.x)} ${f(c2.y)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return d;
}

/** Lays out one world: `lessons` and `songs` are titles, in order. */
export function regionLayout(width: number, lessons: string[], songs: string[]): RegionLayout {
  const narrow = width < 600;
  const mid = width / 2;
  const amp = narrow ? width * 0.2 : Math.min(width * 0.24, 240);
  const spacing = narrow ? 140 : 150;
  const chars = narrow ? 16 : 22;

  const stones: Stone[] = lessons.map((title, i) => ({
    x: mid + amp * SWING[i % SWING.length],
    y: HEADER + 70 + i * spacing,
    lines: wrap(title, chars)
  }));
  const lastY = stones.at(-1)?.y ?? HEADER;
  const gate = { x: mid, y: lastY + spacing + 30 };
  const height = gate.y + 150;
  const review = { x: narrow ? width - 40 : width - 110, y: HEADER - 30 };

  // Side quests: spread along the path, each on the side away from its stone, never too close together.
  const margin = narrow ? 44 : 100;
  const shown = songs.slice(0, MAX_SIGNS);
  const signs: Sign[] = [];
  const lastOnSide = { left: -Infinity, right: -Infinity };
  shown.forEach((title, j) => {
    const k = Math.min(stones.length - 1, Math.floor(((j + 0.5) * stones.length) / shown.length));
    const stone = stones[k];
    if (!stone) return;
    const swing = SWING[k % SWING.length];
    const side: 'left' | 'right' = swing > 0 ? 'left' : swing < 0 ? 'right' : j % 2 ? 'left' : 'right';
    const y = Math.max(stone.y + 10, lastOnSide[side] + 110);
    lastOnSide[side] = y;
    signs.push({
      x: side === 'left' ? margin : width - margin,
      y,
      side,
      from: { x: stone.x, y: stone.y },
      lines: wrap(title, narrow ? 11 : 18)
    });
  });

  const points: Point[] = [{ x: mid, y: 0 }, ...stones.map(({ x, y }) => ({ x, y })), gate, { x: mid, y: height }];
  return { width, height, stones, gate, review, signs, path: smoothPath(points), points };
}
