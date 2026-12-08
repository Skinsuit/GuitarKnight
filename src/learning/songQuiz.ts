// The song quiz: quick questions made from one song, about the things the lessons teach rather than
// reading sheet music. Name a chord from its chord box, say which chord or part comes next, hear a
// chord or a strum and pick it, count the beats in a bar, hear whether a chord sounds happy or sad,
// and say where the tune goes next (shown in tab, as the play screen shows it). It only asks about
// what the song itself uses: no happy-or-sad question in a song without a minor chord, no tune
// question in a song without a tune. New questions every time.
import type { Clip } from '../audio/clips';
import { parseChordName } from '../music/chords';
import { parseMelody } from '../music/melody';
import { arrangement } from '../music/songFormat';
import { STRUMS, STRUM_INFO, strumNameOf } from '../music/strums';
import { tabFor } from '../music/tab';
import type { Arrangement, MelodyNote, Song, StrumSlot } from '../music/types';

export type QuizKind = 'shape' | 'next' | 'part' | 'hear' | 'mood' | 'strum' | 'beats' | 'tune';

/** What a question shows above its answers: a row of chord bars, a chord box, or a few notes of the tune. */
export type QuizShow =
  | { type: 'bars'; bars: string[] }
  | { type: 'diagram'; chord: string }
  | { type: 'tune'; bar: MelodyNote[]; beats: number };

export interface QuizQuestion {
  kind: QuizKind;
  prompt: string;
  show?: QuizShow;
  /** What its "Hear it" button plays. */
  sound?: Clip;
  options: string[];
  /** For a strum question: each option's pattern, in the same order, to draw as arrows under its name. */
  patterns?: StrumSlot[][];
  /** Index of the right option. */
  answer: number;
}

export const HAPPY = '😊 Happy (major)';
export const SAD = '😢 Sad (minor)';

const STRINGS: Record<number, string> = { 1: 'high E', 2: 'B', 3: 'G', 4: 'D', 5: 'A', 6: 'low E' };

/** Where a note of the tune is played, in words: "B string, fret 1", "G string, open". */
export function placeOf(midi: number): string {
  const t = tabFor(midi - 12); // tunes are written an octave above where the guitar sounds
  return `${STRINGS[t.string]} string, ${t.fret === 0 ? 'open' : `fret ${t.fret}`}`;
}

/** A part of the song in a sentence: "the verse", "part B", "the last A", "verse 2". */
export function partRef(name: string): string {
  if (/^[A-Z]\d?$/.test(name)) return `part ${name}`;
  const lower = name.replace(/^[A-Z](?=[a-z ])/, (c) => c.toLowerCase());
  return /\d$/.test(name) ? lower : `the ${lower}`;
}

/** Everything the questions are made from, worked out once per song and level. */
function material(a: Arrangement) {
  const shown = (name: string) => parseChordName(name)?.display ?? name;
  const chords = [...new Set(a.sections.flatMap((s) => s.bars.flat()).map(shown))];
  const bars: { sec: string; label: string; first: string }[] = [];
  a.sections.forEach((s) =>
    s.bars.forEach((b) => bars.push({ sec: s.name, label: b.map(shown).join(' '), first: shown(b[0]) }))
  );
  const notes: MelodyNote[] = []; // the tune's notes in play order, rests left out
  a.sections.forEach((s) => {
    if (!s.melody) return;
    parseMelody(s.melody, a.timeSig, s.name, s.bars.length).bars.forEach((bar) =>
      bar.forEach((n) => n.midi !== null && notes.push(n))
    );
  });
  const quality = (name: string) => parseChordName(name)?.quality;
  return {
    chords,
    bars,
    notes,
    major: chords.filter((c) => quality(c) === 'maj'),
    minor: chords.filter((c) => quality(c) === 'min'),
    strum: strumNameOf(a.strum, a.timeSig, a.strumName)
  };
}

/** The questions a song can be asked (each still needs the right material when it is made). */
export function quizKinds(song: Song, level = 0): QuizKind[] {
  const a = arrangement(song, level),
    m = material(a);
  const kinds: QuizKind[] = ['next', 'beats'];
  if (m.chords.length > 1) kinds.push('shape', 'hear');
  if (new Set(a.sections.map((s) => s.name)).size > 1) kinds.push('part');
  if (m.major.length && m.minor.length) kinds.push('mood');
  if (m.strum) kinds.push('strum');
  if (m.notes.length > 3) kinds.push('tune');
  return kinds;
}

/** `count` questions about a song (fewer if it is too short to ask that many different ones). */
export function songQuiz(song: Song, level = 0, count = 6, random: () => number = Math.random): QuizQuestion[] {
  const a = arrangement(song, level),
    m = material(a);
  const pick = <T>(list: T[]): T => list[Math.floor(random() * list.length)];
  const shuffle = <T>(list: T[]): T[] =>
    list
      .map((x) => [random(), x] as const)
      .sort((p, q) => p[0] - q[0])
      .map((p) => p[1]);

  /** A multiple-choice question with up to three wrong answers; null if there is no wrong answer to offer. */
  function choice(
    kind: QuizKind,
    answer: string,
    others: string[],
    extra: Omit<QuizQuestion, 'kind' | 'options' | 'answer'>
  ) {
    const wrong = shuffle([...new Set(others.filter((o) => o !== answer))]).slice(0, 3);
    if (!wrong.length) return null;
    const options = shuffle([answer, ...wrong]);
    return { kind, ...extra, options, answer: options.indexOf(answer) };
  }
  const strumSound = (chords: string[]): Clip => ({
    type: 'strum',
    chords,
    pattern: a.strum,
    swing: a.swing,
    bpm: a.practiceTempo
  });

  const make: Record<QuizKind, () => QuizQuestion | null> = {
    shape() {
      const name = pick(m.chords);
      return choice('shape', name, m.chords, {
        prompt: 'Which chord is this?',
        show: { type: 'diagram', chord: name }
      });
    },
    next() {
      const seq = m.bars;
      if (seq.length < 3) return null;
      const k = 2 + Math.floor(random() * (seq.length - 2));
      const ctx = [seq[k - 2].label, seq[k - 1].label];
      const followers = new Set(
        seq.filter((_, j) => j >= 2 && seq[j - 2].label === ctx[0] && seq[j - 1].label === ctx[1]).map((x) => x.first)
      );
      if (followers.size > 1) return null; // the same two bars lead to different chords: no fair answer
      // name the part only when all three bars are in it (two bars can end the part before)
      const where = seq[k - 2].sec === seq[k].sec ? `In ${partRef(seq[k].sec)}, after` : 'After';
      return choice('next', seq[k].first, m.chords, {
        prompt: `${where} these two bars, which chord comes next?`,
        show: { type: 'bars', bars: [...ctx, '?'] }
      });
    },
    part() {
      const names = a.sections.map((s) => s.name);
      const k = Math.floor(random() * (names.length - 1));
      if (names.length < 2 || names[k + 1] === names[k]) return null;
      const after = new Set(names.slice(1).filter((_, j) => names[j] === names[k]));
      if (after.size > 1) return null; // this part is followed by different parts: no fair answer
      return choice('part', names[k + 1], names, { prompt: `Which part comes right after ${partRef(names[k])}?` });
    },
    hear() {
      const name = pick(m.chords);
      return choice('hear', name, m.chords, {
        prompt: 'Listen. Which of the song’s chords is this?',
        sound: { type: 'chord', chord: name }
      });
    },
    mood() {
      const name = pick(random() < 0.5 ? m.major : m.minor);
      if (!name) return null;
      return {
        kind: 'mood',
        prompt: 'Listen to this chord from the song. Does it sound happy or sad?',
        sound: { type: 'chord', chord: name },
        options: [HAPPY, SAD],
        answer: m.minor.includes(name) ? 1 : 0
      };
    },
    strum() {
      if (!m.strum) return null;
      const all = STRUMS[a.timeSig];
      const mine = all[m.strum].join();
      const level = STRUM_INFO[m.strum]?.level ?? 2;
      // other patterns that look different, the ones near this song's difficulty first
      const others = Object.keys(all)
        .filter((n) => all[n].join() !== mine)
        .filter((n, i, list) => list.findIndex((o) => all[o].join() === all[n].join()) === i)
        .sort((p, q) => Math.abs((STRUM_INFO[p]?.level ?? 2) - level) - Math.abs((STRUM_INFO[q]?.level ?? 2) - level));
      const first = m.bars[0].first;
      const q = choice('strum', m.strum, others.slice(0, 4), {
        prompt: 'Listen. Which strum does this song use?',
        sound: strumSound([first, first])
      });
      if (q) q.patterns = q.options.map((n) => all[n]);
      return q;
    },
    beats() {
      return {
        kind: 'beats',
        prompt: 'Listen to the start of the song and count. How many beats are in each bar?',
        sound: strumSound(m.bars.slice(0, 2).map((b) => b.first)),
        options: ['3 beats', '4 beats'],
        answer: a.timeSig === 3 ? 0 : 1
      };
    },
    tune() {
      const ns = m.notes;
      if (ns.length < 4) return null;
      const k = 3 + Math.floor(random() * (ns.length - 3));
      const key = (j: number) => [ns[j - 3].midi, ns[j - 2].midi, ns[j - 1].midi].join();
      const followers = new Set(ns.flatMap((n, j) => (j >= 3 && key(j) === key(k) ? [n.midi] : [])));
      if (followers.size > 1) return null; // the same three notes go on in different ways: no fair answer
      const before = ns.slice(k - 3, k);
      const bar: MelodyNote[] = before.map((n, j) => ({ ...n, start: j, beats: 1 }));
      if (a.timeSig > 3) bar.push({ midi: null, start: 3, beats: a.timeSig - 3 });
      return choice(
        'tune',
        placeOf(ns[k].midi!),
        ns.map((n) => placeOf(n.midi!)),
        {
          prompt: 'Here is a bit of the tune. Where do you play the next note?',
          show: { type: 'tune', bar, beats: a.timeSig },
          sound: { type: 'notes', midi: before.map((n) => n.midi!), bpm: a.practiceTempo }
        }
      );
    }
  };

  const kinds = shuffle(quizKinds(song, level));
  const out: QuizQuestion[] = [];
  const same = (p: QuizQuestion, q: QuizQuestion) =>
    p.kind === q.kind && p.prompt === q.prompt && p.options[p.answer] === q.options[q.answer];
  for (let tries = 0; out.length < count && tries < 80; tries++) {
    const q = make[kinds[tries % kinds.length]]();
    if (q && !out.some((o) => same(o, q))) out.push(q);
  }
  return out;
}
