// Builds a practice lesson for one song: the chord changes that song really uses (drilled slowly,
// easiest first), its strum, each section on a loop, then the whole song. Works for any song —
// built-in or imported — at any of its levels. Used by "Song quest" lessons and the practice room.
import type { Step } from '../content/curriculum/types';
import { chord } from '../music/chords';
import { arrangement, stars } from '../music/songFormat';
import { STRUMS } from '../music/strums';
import type { Arrangement, Song } from '../music/types';

/** A chord change found in a song: how often it happens, the shortest time between the two, how hard it is. */
export interface ChordChange {
  chords: [string, string];
  count: number;
  /** Fewest beats spent on either chord around this change. */
  beats: number;
  /** How much the fretting hand moves (strings that change, more for barres). */
  cost: number;
  /** Worth drilling: hard and frequent changes score highest. */
  score: number;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const round5 = (n: number) => Math.round(n / 5) * 5;
const pairKey = (a: string, b: string) => [a, b].sort().join(' | ');

/** How much the fretting hand has to move between two chords. */
function changeCost(a: string, b: string, stage: number): number {
  const A = chord(a, stage),
    B = chord(b, stage);
  let cost = 0;
  for (let i = 0; i < 6; i++) {
    const x = A.frets[i] || 0,
      y = B.frets[i] || 0;
    if (x !== y) cost += 1;
  }
  if (A.barre || B.barre) cost += 2;
  return cost;
}

/** Every chord and chord change in the song, in playing order. */
export function analyseSong(arr: Arrangement, stage = 1): { chords: string[]; changes: ChordChange[] } {
  const events: { name: string; beats: number }[] = [];
  arr.sections.forEach((s) => {
    for (let r = 0; r < s.repeat; r++)
      s.bars.forEach((bar) => bar.forEach((name) => events.push({ name, beats: arr.timeSig / bar.length })));
  });
  const chords = [...new Set(events.map((e) => e.name))];
  const pairs = new Map<string, { chords: [string, string]; count: number; beats: number }>();
  for (let i = 1; i < events.length; i++) {
    const a = events[i - 1],
      b = events[i];
    if (a.name === b.name) continue;
    const key = pairKey(a.name, b.name);
    const p = pairs.get(key) ?? { chords: [a.name, b.name], count: 0, beats: Infinity };
    p.count++;
    p.beats = Math.min(p.beats, a.beats, b.beats);
    pairs.set(key, p);
  }
  const changes = [...pairs.values()].map((p) => {
    const cost = changeCost(p.chords[0], p.chords[1], stage);
    return { ...p, beats: Math.max(1, Math.round(p.beats)), cost, score: cost * (1 + Math.log2(p.count)) };
  });
  return { chords, changes };
}

/** The changes most worth drilling (frequent and awkward), listed easiest → hardest. */
export function keyChanges(arr: Arrangement, stage = 1, max = 4): ChordChange[] {
  return analyseSong(arr, stage)
    .changes.sort((a, b) => b.score - a.score)
    .slice(0, max)
    .sort((a, b) => a.cost - b.cost);
}

/** A few bars of a song to loop: a section, and bars [from, to) of it. */
export interface BarSpan {
  section: number;
  from: number;
  to: number;
  /** The chords in those bars, in order. */
  chords: string[];
}

/**
 * The hardest `width` bars of the song: the stretch where the fretting hand moves the most, counting
 * the change back to the start when the bars loop. Deliberate practice loops just these.
 */
export function hardestBars(arr: Arrangement, stage = 1, width = 2): BarSpan | null {
  let best: (BarSpan & { cost: number }) | null = null;
  arr.sections.forEach((section, si) => {
    const n = Math.min(width, section.bars.length);
    for (let from = 0; from + n <= section.bars.length; from++) {
      const chords = section.bars.slice(from, from + n).flat();
      let cost = 0;
      for (let k = 0; k < chords.length; k++) {
        const next = chords[(k + 1) % chords.length];
        if (chords[k] !== next) cost += changeCost(chords[k], next, stage);
      }
      if (!best || cost > best.cost) best = { section: si, from, to: from + n, chords, cost };
    }
  });
  if (!best) return null;
  const { cost: _cost, ...span } = best as BarSpan & { cost: number };
  return span;
}

/** The workout lesson for `song` at `level`; `stage` is the player's barre size. */
export function songWorkout(song: Song, level = 0, stage = 1): { title: string; steps: Step[] } {
  const arr = arrangement(song, level);
  const { chords, changes } = analyseSong(arr, stage);
  const drills = keyChanges(arr, stage);
  const slow = clamp(round5(arr.practiceTempo - 15), 50, 80);
  const ref = { songObj: song, song: song.title, level };
  const name = (c: string) => chord(c).name;
  const names = [...new Set(chords.map(name))];
  const steps: Step[] = [];

  const hardest = drills.at(-1);
  steps.push({
    type: 'tip',
    title: 'Song map',
    text:
      `${song.title}${level ? ` (${stars(level)} ${arr.levelName})` : ''} uses ${names.length} chord${names.length === 1 ? '' : 's'}: ${names.join(', ')}. ` +
      `The strum is ${arr.strumName}. ` +
      (changes.length
        ? `There ${changes.length === 1 ? 'is 1 chord change' : `are ${changes.length} different chord changes`} to learn${hardest && changes.length > 1 ? ` — the trickiest is ${hardest.chords.map(name).join(' ↔ ')}` : ''}. First the changes, then each part on a loop, then the whole song.`
        : 'Only one chord — so make the strum really groove!')
  });

  if (chords.length >= 3 && chords.length <= 8)
    steps.push({
      type: 'change',
      title: 'Chord tour',
      chords,
      bpm: 60,
      beats: arr.timeSig,
      goal: 'Play every chord in the song, one after another. Check each string rings.'
    });

  drills.forEach((d, i) =>
    steps.push({
      type: 'change',
      title: d.chords.map(name).join(' ↔ '),
      chords: d.chords,
      bpm: slow,
      beats: d.beats,
      goal:
        i === drills.length - 1 && drills.length > 1
          ? 'The trickiest change in this song — slow and smooth beats fast and messy.'
          : `This change comes up ${d.count} time${d.count === 1 ? '' : 's'} in the song.`
    })
  );

  if (STRUMS[arr.timeSig]?.[arr.strumName])
    steps.push({
      type: 'rhythm',
      title: `Strum: ${arr.strumName}`,
      pattern: arr.strumName,
      timeSig: arr.timeSig,
      bpm: arr.practiceTempo,
      chord: chords[0],
      goal: `The song's strum, on ${name(chords[0])}. 8 bars without stopping.`
    });

  const seen = new Set<string>();
  arr.sections.forEach((s, i) => {
    const sig = JSON.stringify(s.bars);
    if (seen.has(sig) || seen.size >= 3 || arr.sections.length === 1) return;
    seen.add(sig);
    steps.push({
      type: 'song',
      ...ref,
      title: `Loop: ${s.name}`,
      mode: 'chords',
      bpm: slow,
      loop: i,
      goal: `Loop the ${s.name.toLowerCase()} until the changes feel easy.`
    });
  });

  if (level === 0 && song.sections.some((s) => s.melody))
    steps.push({
      type: 'song',
      ...ref,
      title: 'The melody',
      mode: 'melody',
      bpm: arr.practiceTempo,
      goal: 'Play the tune, so you know how the song goes.'
    });

  steps.push({
    type: 'song',
    ...ref,
    title: 'Whole song, slow',
    mode: 'chords',
    bpm: arr.practiceTempo,
    goal: 'All the way through without stopping. Keep going even if you miss a chord!'
  });
  steps.push({
    type: 'song',
    ...ref,
    title: `🏆 Full speed (${song.tempo})`,
    mode: 'chords',
    bpm: song.tempo,
    goal: 'Performance time — at the real tempo.'
  });

  return { title: `${song.title}${level ? ` ${stars(level)}` : ''}`, steps };
}
