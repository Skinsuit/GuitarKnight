// Scoring the microphone checks. These are pure functions (no microphone, no screen), so they can be
// tested; the listening itself is in audio/onsets.ts and audio/micListener.ts.
//
//   * Steady beat: the player keeps strumming while the click goes quiet. Each strum is matched to
//     the nearest stroke of the strum pattern. The mic adds a delay we can't know in advance, so the
//     delay that lines up the most strums is found and taken away first: the score is about keeping
//     a steady beat.
//   * Melody notes: each note of the tune, as it comes round, is matched to a note the mic heard with
//     the same name (octave ignored) close to when it was due.

/** A suggested rating from a check's score: 85+ clean, 60+ a few slips, otherwise had to stop. */
export const ratingFor = (score: number): 1 | 2 | 3 => (score >= 85 ? 3 : score >= 60 ? 2 : 1);

export interface TimingResult {
  /** 0–100. */
  score: number;
  /** Strokes on the beat that were played in time, out of how many. */
  hits: number;
  expected: number;
  /** Strums where the pattern has none. */
  extras: number;
  /** The delay taken away before scoring (seconds). */
  latency: number;
}

/**
 * Scores strums (`onsets`, in seconds) against the pattern's strokes: `required` are the strokes on
 * the beat, `optional` the in-between ones (up-strums are often too soft for the mic to hear). A strum
 * counts as in time within `window` seconds of a stroke.
 */
export function scoreTiming(required: number[], optional: number[], onsets: number[], window = 0.09): TimingResult {
  const all = [...required, ...optional];
  const gap = (t: number) => Math.min(...all.map((x) => Math.abs(x - t)));
  // The mic's delay: of the shifts from 0.1 s early to 0.3 s late, the one that lines up the most
  // strums with strokes, and of those, the one that lines them up most closely.
  let latency = 0,
    most = -1,
    closest = Infinity;
  for (let k = -20; k <= 60; k++) {
    const shift = k * 0.005;
    const gaps = onsets.map((t) => gap(t - shift)).filter((g) => g <= window);
    const total = gaps.reduce((a, b) => a + b, 0);
    if (gaps.length > most || (gaps.length === most && total < closest - 1e-9))
      [latency, most, closest] = [shift, gaps.length, total];
  }
  // Only strums within the checked bars count (half a stroke's gap either side): strums before the
  // check starts or after it ends are not extras.
  const sorted = [...all].sort((a, b) => a - b);
  const gaps = sorted.slice(1).map((x, k) => x - sorted[k]);
  const half = (gaps.length ? gaps.sort((a, b) => a - b)[Math.floor(gaps.length / 2)] : 0.5) / 2;
  const heard = onsets.map((t) => t - latency).filter((t) => t >= sorted[0] - half && t <= sorted.at(-1)! + half);

  const used = new Set<number>();
  const take = (time: number) => {
    let best = -1;
    heard.forEach((t, k) => {
      if (
        !used.has(k) &&
        Math.abs(t - time) <= window &&
        (best < 0 || Math.abs(t - time) < Math.abs(heard[best] - time))
      )
        best = k;
    });
    if (best >= 0) used.add(best);
    return best >= 0;
  };
  const hits = required.filter(take).length;
  optional.forEach(take);
  const extras = heard.length - used.size;
  const score = required.length ? Math.round((100 * hits) / (required.length + extras * 0.5)) : 0;
  return { score: Math.max(0, Math.min(100, score)), hits, expected: required.length, extras, latency };
}

export interface TimedNote {
  /** When (seconds). */
  t: number;
  /** MIDI note number (written or sounding: only the note name is compared). */
  midi: number;
}

export interface NotesResult {
  score: number;
  right: number;
  expected: number;
}

const sameName = (a: number, b: number) => (((a - b) % 12) + 12) % 12 === 0;

/**
 * Scores heard notes against the tune. A note counts as right when a note with the same name was heard
 * between `early` seconds before and `late` seconds after it was due (the mic needs a moment to be sure
 * of a pitch). Each heard note can only count once.
 */
export function scoreNotes(expected: TimedNote[], heard: TimedNote[], early = 0.35, late = 0.9): NotesResult {
  const used = new Set<number>();
  let right = 0;
  for (const note of [...expected].sort((a, b) => a.t - b.t)) {
    const k = heard.findIndex(
      (h, j) => !used.has(j) && sameName(h.midi, note.midi) && h.t >= note.t - early && h.t <= note.t + late
    );
    if (k >= 0) {
      used.add(k);
      right++;
    }
  }
  return { score: expected.length ? Math.round((100 * right) / expected.length) : 0, right, expected: expected.length };
}
