// Unit tests for the microphone checks: finding strums in a stream of loudness readings, scoring
// a steady beat, and scoring melody notes.
import { describe, expect, it } from 'vitest';
import { OnsetDetector } from '../audio/onsets';
import { ratingFor, scoreNotes, scoreTiming } from './micChecks';

/** Loudness readings every 6 ms: quiet, with a strum (sharp rise, slow fade) at each given time. */
function strums(times: number[], length = 3, peak = 0.2): { t: number; level: number }[] {
  const out = [];
  for (let t = 0; t < length; t += 0.006) {
    let level = 0.003;
    for (const s of times) if (t >= s) level = Math.max(level, peak * Math.exp(-(t - s) / 0.25));
    out.push({ t, level });
  }
  return out;
}

describe('finding strums', () => {
  it('finds each strum once, close to when it started', () => {
    const detector = new OnsetDetector();
    const truth = [0.5, 1.0, 1.25, 1.5, 2.2];
    const found = strums(truth) // the first strum comes after a moment of quiet, as in real life
      .filter((r) => detector.push(r.t, r.level))
      .map((r) => r.t);
    expect(found).toHaveLength(truth.length);
    found.forEach((t, k) => expect(Math.abs(t - truth[k])).toBeLessThan(0.013));
  });

  it('ignores quiet sounds and slow swells', () => {
    const detector = new OnsetDetector();
    const quiet = strums([0.5, 1], 2, 0.008).filter((r) => detector.push(r.t, r.level));
    expect(quiet).toHaveLength(0);
    const fresh = new OnsetDetector();
    const swell = [];
    for (let t = 0; t < 2; t += 0.006) swell.push(fresh.push(t, 0.01 + t * 0.05));
    expect(swell.filter(Boolean)).toHaveLength(0);
  });
});

describe('steady-beat score', () => {
  const beats = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5];
  const ands = beats.map((b) => b + 0.25);

  it('playing every beat in time scores 100, whatever the mic delay', () => {
    const late = beats.map((b) => b + 0.12);
    const r = scoreTiming(beats, ands, late);
    expect(r).toMatchObject({ score: 100, hits: 8, expected: 8, extras: 0 });
    expect(r.latency).toBeCloseTo(0.12);
  });

  it('missed beats and wandering timing lower the score', () => {
    const wobbly = [0, 0.5, 1.15, 1.5, 2.2, 3, 3.5]; // two late, one missing
    const r = scoreTiming(beats, ands, wobbly);
    expect(r.hits).toBe(5);
    expect(r.score).toBeLessThan(85);
    expect(ratingFor(r.score)).toBeLessThan(3);
  });

  it('up-strums are welcome but not required; strums on rests count against', () => {
    expect(scoreTiming(beats, ands, [...beats, ...ands]).score).toBe(100);
    const halfTime = [0, 1, 2, 3];
    const r = scoreTiming(halfTime, [], beats); // strummed every beat instead of every other
    expect(r).toMatchObject({ hits: 4, extras: 4 });
    expect(r.score).toBe(67);
  });

  it('silence scores 0', () => {
    expect(scoreTiming(beats, ands, []).score).toBe(0);
  });
});

describe('melody note score', () => {
  const tune = [
    { t: 0, midi: 71 },
    { t: 0.5, midi: 69 },
    { t: 1, midi: 67 },
    { t: 2, midi: 71 },
    { t: 2.5, midi: 71 }
  ];

  it('counts notes heard with the right name near when they were due, an octave lower is fine', () => {
    const heard = [
      { t: 0.12, midi: 59 },
      { t: 0.6, midi: 57 },
      { t: 1.1, midi: 55 },
      { t: 2.1, midi: 59 },
      { t: 2.6, midi: 59 }
    ];
    expect(scoreNotes(tune, heard)).toEqual({ score: 100, right: 5, expected: 5 });
  });

  it('wrong notes, missing notes and notes far too late do not count', () => {
    const heard = [
      { t: 0.1, midi: 71 },
      { t: 0.6, midi: 70 }, // A# instead of A
      { t: 2.1, midi: 71 },
      { t: 4, midi: 71 } // way too late for the last B
    ];
    expect(scoreNotes(tune, heard)).toEqual({ score: 40, right: 2, expected: 5 });
  });

  it('one heard note matches only one note of the tune', () => {
    expect(scoreNotes(tune, [{ t: 2.3, midi: 71 }]).right).toBe(1);
  });
});

describe('steady-beat score, edges of the check', () => {
  it('strums just before and after the checked bars are not extras', () => {
    const beats = [1, 1.5, 2, 2.5];
    const r = scoreTiming(beats, [], [0.55, 1.05, 1.55, 2.05, 2.55, 3.05]);
    expect(r).toMatchObject({ score: 100, hits: 4, extras: 0 });
  });
});
