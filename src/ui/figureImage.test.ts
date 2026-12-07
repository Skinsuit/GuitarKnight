// Unit tests for the one-picture song characters: every character becomes a standalone SVG picture with
// all its parts, made once.
import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../rewards/characters';
import { figureURL } from './figureImage';

describe('a character as one picture', () => {
  it('holds every part of the figure in a standalone SVG, made once', () => {
    for (const [kind, figure] of Object.entries(CHARACTERS)) {
      const url = figureURL(kind);
      expect(url.startsWith('data:image/svg+xml,')).toBe(true);
      const svg = decodeURIComponent(url.slice('data:image/svg+xml,'.length));
      expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="-20 -20 240 240">/);
      for (const [, part] of figure.parts) expect(svg).toContain(part);
      expect(figureURL(kind)).toBe(url);
    }
  });

  it('draws the Minstrel for a character it does not know', () => {
    expect(figureURL('nobody')).toBe(figureURL('minstrel'));
  });
});
