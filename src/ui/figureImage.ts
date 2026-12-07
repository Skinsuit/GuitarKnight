// A song character as one picture: its SVG parts in a data URL, made once per character and kept. Where
// many figures stand still (the map's side quests, the party, the hero's home), an <img> or SVG <image>
// of it is one element the browser decodes once, instead of a few dozen shapes each (or a <use>, which
// copies them all again behind the scenes). BuildView draws them part by part where parts come and go.
import { CHARACTERS } from '../rewards/characters';

/** The box the picture covers, around the figures' 200 × 200 frame (some reach a little past it). */
export const FIGURE_BOX = { x: -20, y: -20, size: 240 };

const cache = new Map<string, string>();

/** The character (a key of CHARACTERS; the Minstrel for an unknown one) as a data URL. */
export function figureURL(kind: string): string {
  let url = cache.get(kind);
  if (!url) {
    const f = CHARACTERS[kind] ?? CHARACTERS.minstrel;
    const { x, y, size } = FIGURE_BOX;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${size} ${size}">${f.parts.map(([, s]) => s).join('')}</svg>`;
    url = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    cache.set(kind, url);
  }
  return url;
}
