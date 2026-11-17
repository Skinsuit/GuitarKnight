// Warm-up review: a short lesson mixed from lessons the player has already finished,
// so old chord changes, strums and songs keep coming back. Least-recently-reviewed first.
const KEY = {
  change: (s) => (s.chords.length <= 3 ? `c:${s.chords.join('|')}` : null),
  rhythm: (s) => `r:${s.timeSig ?? 4}:${s.pattern}`,
  song: (s) => (s.mode === 'chords' && s.loop == null ? `s:${s.song}@${s.level ?? 0}` : null),
  gym: (s) => `g:${s.fret}x${s.strings}`
};

export function buildReview(progress, units) {
  const seen = progress.review?.seen ?? {};
  const pool = { change: new Map(), rhythm: new Map(), song: new Map(), gym: new Map() };
  let order = 0;
  units.forEach((u) => u.lessons.forEach((l) => {
    if (progress.lessons[l.id] !== 'done') return;
    l.steps.forEach((step) => {
      const key = KEY[step.type]?.(step);
      if (key) pool[step.type].set(key, { key, step, from: l.title, order: order++ }); // a later lesson's version wins
    });
  }));
  const oldest = (type) => [...pool[type].values()].sort((a, b) => (seen[a.key] ?? 0) - (seen[b.key] ?? 0) || a.order - b.order);
  const newest = (type) => [...pool[type].values()].sort((a, b) => b.order - a.order)[0];

  const picks = [];
  const add = (item) => { if (item && !picks.includes(item)) picks.push(item); };
  add(newest('gym'));                 // today's strength work: the latest gym the player reached
  const changes = oldest('change');
  add(changes[0]);
  add(newest('change'));              // keep the newest change fresh too
  add(changes[1]);
  add(oldest('rhythm')[0]);
  add(oldest('song')[0]);
  if (picks.length < 2) return null;

  return {
    keys: picks.map((p) => p.key),
    steps: picks.map(({ step, from }) => ({
      ...step,
      goal: step.type === 'echo' ? step.goal : `Flashback from “${from}”. ${step.type === 'change' ? 'One smooth minute.' : step.goal ?? ''}`.trim()
    }))
  };
}

// Records the review. Returns true the first time it is finished on a given day (that earns a part).
export function finishReview(progress, keys) {
  const r = (progress.review ??= { n: 0, seen: {}, day: '' });
  r.n++;
  keys.forEach((k) => (r.seen[k] = r.n));
  const today = new Date().toDateString();
  const first = r.day !== today;
  r.day = today;
  return first;
}
