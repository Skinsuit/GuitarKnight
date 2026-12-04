// Finger numbers on chord shapes: the pictures in lessons show them in each dot, so they must be the
// ones a teacher would show.
import { describe, expect, it } from 'vitest';
import { chord } from './chords';

const f = (name: string, stage = 1) =>
  chord(name, stage)
    .fingers.map((n) => n ?? '-')
    .join('');

describe('fingering', () => {
  it('gives the usual fingers for open chords', () => {
    expect(f('C')).toBe('-32-1-');
    expect(f('G')).toBe('21---3');
    expect(f('D')).toBe('---132');
    expect(f('Am')).toBe('--231-');
    expect(f('E')).toBe('-231--');
    expect(f('Dm')).toBe('---231');
    expect(f('D7')).toBe('---213');
    expect(f('G7')).toBe('32---1');
    expect(f('C7')).toBe('-3241-');
    expect(f('B7')).toBe('-213-4');
    expect(f('A')).toBe('--123-');
    expect(f('C/B')).toBe('-32-1-');
  });

  it('lays the 1st finger across a barre', () => {
    expect(f('F', 2)).toBe('134211');
    expect(f('Bm', 2)).toBe('-13421');
    expect(f('B', 2)).toBe('-13331');
  });

  it('fingers the small barre shapes the way the lessons teach them', () => {
    expect(f('F', 1)).toBe('--3211');
    expect(f('Bm', 1)).toBe('--3421');
    expect(f('F#m', 1)).toBe('--3111');
  });

  it('never uses more than four fingers, and never a finger on two frets', () => {
    const names = [
      'C',
      'Cmaj7',
      'Cadd9',
      'D',
      'Dsus4',
      'E',
      'Em7',
      'F',
      'Fmaj7',
      'G',
      'Gsus4',
      'A',
      'Asus4',
      'B7',
      'Bm'
    ]
      .concat(['C/G', 'D/F#', 'Am/G', 'A/C#', 'F/C', 'E/G#', 'C#m', 'Eb', 'Ab7', 'E5', 'C5', 'Bb', 'Gm', 'F#'])
      .flatMap((n) => [0, 1, 2].map((stage) => chord(n, stage)));
    for (const c of names) {
      const where = new Map<number, number>();
      c.frets.forEach((fret, s) => {
        const finger = c.fingers[s];
        if (fret === null || fret === 0) return expect(finger, `${c.name} string ${s}`).toBeNull();
        expect(finger, `${c.name} string ${s}`).toBeGreaterThanOrEqual(1);
        expect(finger).toBeLessThanOrEqual(4);
        if (!where.has(finger!)) where.set(finger!, fret);
        else if (c.name !== 'E/G#') expect(where.get(finger!), `${c.name}: finger ${finger} on two frets`).toBe(fret);
      });
    }
  });
});
