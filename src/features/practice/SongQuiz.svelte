<script lang="ts">
  // A quick quiz made from one song: what chord comes next, name the chord shape, name the note,
  // where it is on the guitar, how long it lasts, which part comes next. New questions every time.
  import { arrangement } from '../../music/songFormat';
  import { parseMelody } from '../../music/melody';
  import { chord } from '../../music/chords';
  import { tabFor } from '../../music/tab';
  import { barreStage } from '../../app/session.svelte.js';
  import * as snd from '../../audio/synth';
  import ChordDiagram from '../../ui/ChordDiagram.svelte';
  import Staff from '../../ui/Staff.svelte';

  import type { Chord } from '../../music/chords';
  import type { MelodyNote, Song } from '../../music/types';

  interface Props {
    song: Song;
    level?: number;
    /** How many questions. */
    count?: number;
    /** Right answers needed to pass. */
    goal?: number;
    onpass?: (score: number) => void;
  }
  /** What a question shows above its answers: a row of chord bars, a chord box, or one note on a staff. */
  type Show =
    | { type: 'bars'; bars: string[] }
    | { type: 'diagram'; chord: Chord }
    | { type: 'note'; note: MelodyNote; beats: number; keep?: boolean };
  interface Question {
    prompt: string;
    show?: Show;
    options: string[];
    /** Index of the right option. */
    answer: number;
    /** A note to play with "Hear it". */
    midi?: number | null;
  }
  let { song, level = 0, count = 6, goal = 5, onpass }: Props = $props();
  const arr = $derived(arrangement(song, level));

  const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
  const shuffle = <T,>(a: T[]): T[] =>
    a
      .map((x) => [Math.random(), x] as const)
      .sort((p, q) => p[0] - q[0])
      .map((p) => p[1]);
  const shown = (name: string) => chord(name).name;
  const STRINGS: Record<number, string> = { 1: 'high E', 2: 'B', 3: 'G', 4: 'D', 5: 'A', 6: 'low E' };
  const where = (midi: number) => {
    const t = tabFor(midi - 12);
    return `${STRINGS[t.string]} string, ${t.fret === 0 ? 'open' : `fret ${t.fret}`}`;
  };
  const noteName = (n: MelodyNote) => n.letter + (n.acc === '#' ? '♯' : n.acc === 'b' ? '♭' : '');
  const BEATS: Record<number, string> = {
    0.5: '½ beat',
    1: '1 beat',
    1.5: '1½ beats',
    2: '2 beats',
    3: '3 beats',
    4: '4 beats'
  };

  // Builds a multiple-choice question; null if there aren't enough different answers.
  function choice(answer: string, others: string[], extra: Omit<Question, 'options' | 'answer'>): Question | null {
    const wrong = shuffle([...new Set(others.filter((o) => o !== answer))]).slice(0, 3);
    if (!wrong.length) return null;
    const options = shuffle([answer, ...wrong]);
    return { ...extra, options, answer: options.indexOf(answer) };
  }

  function makeQuestions(): Question[] {
    const a = arr,
      beats = a.timeSig;
    const chordNames = [...new Set(a.sections.flatMap((s) => s.bars.flat()))].map(shown);
    const uniqChords = [...new Set(chordNames)];
    const notes: MelodyNote[] = [];
    a.sections.forEach((s) => {
      if (!s.melody) return;
      parseMelody(s.melody, beats, s.name, s.bars.length).bars.forEach((bar) =>
        bar.forEach((n) => n.midi !== null && notes.push(n))
      );
    });
    const kinds: Record<string, () => Question | null> = {
      next() {
        const seq: { sec: string; i: number; label: string; first: string }[] = [];
        a.sections.forEach((s) =>
          s.bars.forEach((b, i) => seq.push({ sec: s.name, i, label: b.map(shown).join(' '), first: shown(b[0]) }))
        );
        const k = 2 + Math.floor(Math.random() * Math.max(1, seq.length - 2));
        if (!seq[k]) return null;
        const ctx = [seq[k - 2].label, seq[k - 1].label];
        const followers = new Set(
          seq.filter((_, j) => j >= 2 && seq[j - 2].label === ctx[0] && seq[j - 1].label === ctx[1]).map((x) => x.first)
        );
        if (followers.size > 1) return null; // the same two bars lead to different chords: no fair answer
        return choice(seq[k].first, uniqChords, {
          prompt: `In the ${seq[k].sec.toLowerCase()}, after these two bars, which chord comes next?`,
          show: { type: 'bars', bars: [...ctx, '?'] }
        });
      },
      shape() {
        if (uniqChords.length < 2) return null;
        const name = pick(uniqChords);
        return choice(name, uniqChords, {
          prompt: 'Which chord is this?',
          show: { type: 'diagram', chord: chord(name, barreStage()) }
        });
      },
      note() {
        if (!notes.length) return null;
        const n = pick(notes);
        const names = [...new Set(notes.map(noteName))];
        const near = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
        return choice(noteName(n), [...names, ...near], {
          prompt: 'This note is in the song. What is it called?',
          show: { type: 'note', note: n, beats },
          midi: n.midi
        });
      },
      fret() {
        if (!notes.length) return null;
        const n = pick(notes);
        return choice(
          where(n.midi!),
          notes.map((x) => where(x.midi!)),
          { prompt: 'Where do you play this note on the guitar?', show: { type: 'note', note: n, beats }, midi: n.midi }
        );
      },
      length() {
        const ok = notes.filter((n) => BEATS[n.beats]);
        if (!ok.length) return null;
        const n = pick(ok);
        return choice(BEATS[n.beats], Object.values(BEATS), {
          prompt: 'How many beats does this note last?',
          show: { type: 'note', note: n, beats, keep: true }
        });
      },
      part() {
        const names = a.sections.map((s) => s.name);
        if (new Set(names).size < 2) return null;
        const k = Math.floor(Math.random() * (names.length - 1));
        const after = new Set(names.slice(1).filter((_, j) => names[j] === names[k]));
        if (after.size > 1 || names[k + 1] === names[k]) return null;
        return choice(names[k + 1], names, { prompt: `Which part comes right after the ${names[k].toLowerCase()}?` });
      }
    };
    const order = shuffle(Object.keys(kinds));
    const out: Question[] = [];
    for (let tries = 0; out.length < count && tries < 80; tries++) {
      const q = kinds[order[tries % order.length]]();
      if (q && !out.some((o) => o.prompt === q.prompt && o.options[o.answer] === q.options[q.answer])) out.push(q);
    }
    return out;
  }

  let questions = $state(makeQuestions());
  let at = $state(0);
  let chosen = $state<number | null>(null);
  let score = $state(0);
  const q = $derived(questions[at]);
  const finished = $derived(at >= questions.length);

  // A single note drawn on a one-bar staff (the rest of the bar is a rest, or the note fills it).
  function noteBar(show: Extract<Show, { type: 'note' }>): MelodyNote[][] {
    const n = show.note,
      len = show.keep ? n.beats : show.beats;
    const bar: MelodyNote[] = [{ ...n, start: 0, beats: len }];
    if (len < show.beats) bar.push({ midi: null, start: len, beats: show.beats - len });
    return [bar];
  }

  let ctx: AudioContext;
  function hear(midi: number) {
    ctx = snd.audioContext();
    snd.lead(ctx, ctx.destination, ctx.currentTime + 0.02, midi, 0.8);
  }

  function answer(k: number) {
    if (chosen !== null) return;
    chosen = k;
    if (k === q.answer) score++;
  }
  function next() {
    chosen = null;
    at++;
    if (at >= questions.length && score >= Math.min(goal, questions.length)) onpass?.(score);
  }
  function again() {
    questions = makeQuestions();
    at = 0;
    chosen = null;
    score = 0;
  }
</script>

<section class="quiz">
  <h2>🧠 Quiz: {song.title}</h2>
  {#if !questions.length}
    <p>This song doesn't have enough parts for a quiz yet.</p>
  {:else if finished}
    <p class="big">{score} / {questions.length}</p>
    <p class="msg">
      {score >= Math.min(goal, questions.length)
        ? '🎉 Goal reached — you know this song!'
        : `Get ${Math.min(goal, questions.length)} right to pass. You can do it!`}
    </p>
    <button class="go" onclick={again}>🔁 New questions</button>
  {:else}
    <p class="count">Question {at + 1} of {questions.length} · Score {score}</p>
    <p class="prompt">{q.prompt}</p>
    {#if q.show?.type === 'bars'}
      <div class="bars">
        {#each q.show.bars as b}<span class:ask={b === '?'}>{b}</span>{/each}
      </div>
    {:else if q.show?.type === 'diagram'}
      <div class="diagram"><ChordDiagram chord={q.show.chord} size={140} /></div>
    {:else if q.show?.type === 'note'}
      <div class="staff">
        <Staff bars={noteBar(q.show)} beatsPerBar={q.show.beats} barsPerRow={1} noTab marks={[['#e4572e']]} />
      </div>
      {#if q.midi}<button class="hear" onclick={() => hear(q.midi!)}>🔊 Hear it</button>{/if}
    {/if}
    <div class="options">
      {#each q.options as o, k}
        <button
          class:right={chosen !== null && k === q.answer}
          class:wrong={chosen === k && k !== q.answer}
          onclick={() => answer(k)}
        >
          {o}
        </button>
      {/each}
    </div>
    {#if chosen !== null}
      <p class="msg">{chosen === q.answer ? '✅ Right!' : `Not quite — it's ${q.options[q.answer]}.`}</p>
      <button class="go" onclick={next}>{at + 1 < questions.length ? 'Next question →' : 'See my score'}</button>
    {/if}
  {/if}
</section>

<style>
  .quiz {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    text-align: center;
  }
  h2 {
    margin: 0;
  }
  .count {
    opacity: 0.6;
    margin: 0;
  }
  .prompt {
    font-size: 1.3rem;
    font-weight: 800;
    margin: 4px 0;
    max-width: 600px;
  }
  .bars {
    display: flex;
    gap: 8px;
  }
  .bars span {
    background: #1f222b;
    padding: 12px 18px;
    border-radius: 10px;
    font-size: 1.4rem;
    font-weight: 800;
    min-width: 56px;
  }
  .bars span.ask {
    background: #f2c14e;
    color: #14161c;
  }
  .diagram {
    background: #1f222b;
    border-radius: 16px;
    padding: 8px 20px;
  }
  .staff {
    width: min(260px, 100%);
  }
  .hear {
    background: #2c303b;
    border: none;
    color: inherit;
    padding: 8px 14px;
    border-radius: 10px;
  }
  .options {
    display: grid;
    grid-template-columns: repeat(2, minmax(140px, 240px));
    gap: 10px;
  }
  .options button {
    padding: 14px;
    border-radius: 14px;
    border: 2px solid #2c303b;
    background: #1f222b;
    color: inherit;
    font-size: 1.1rem;
    font-weight: 700;
  }
  .options button.right {
    border-color: #3bb273;
    background: #3bb27333;
  }
  .options button.wrong {
    border-color: #e4572e;
    background: #e4572e33;
  }
  .msg {
    font-weight: 800;
    margin: 0;
  }
  .big {
    font-size: 3rem;
    font-weight: 900;
    color: #f2c14e;
    margin: 0;
  }
  .go {
    font-size: 1.1rem;
    font-weight: 800;
    padding: 12px 28px;
    border-radius: 14px;
    border: none;
    background: #3bb273;
    color: #fff;
  }
</style>
