<script lang="ts">
  // Echo, the ear game: the app plays a short phrase, the player plays it back (heard through the mic, or tapped).
  // Levels go from three open strings up to real song phrases; with a `song`, phrases come from that song only.
  import { onDestroy, untrack } from 'svelte';
  import { parseMelody } from '../../music/melody';
  import type { MelodyBar, Song } from '../../music/types';
  import { arrangement } from '../../music/songFormat';
  import { library } from '../../content/songs';
  import { startNoteListener } from '../../audio/micListener';
  import * as snd from '../../audio/synth';
  import Staff from '../../ui/Staff.svelte';

  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const pcName = (m: number) => NAMES[((m % 12) + 12) % 12];

  // Note pools are written pitches (guitar sheet-music octave)
  /** Echo's levels: a pool of notes to make random phrases from, or (last level) bits of real songs. */
  const LEVELS: { name: string; desc: string; pool?: string[]; count?: number; step?: boolean; songs?: boolean }[] = [
    { name: 'Open strings', desc: 'Top three open strings: G, B, E', pool: ['G4', 'B4', 'E5'], count: 3 },
    { name: 'High E string', desc: 'E, F, G on the 1st string', pool: ['E5', 'F5', 'G5'], count: 4 },
    {
      name: 'Two strings',
      desc: 'B C D on the 2nd string, E F G on the 1st',
      pool: ['B4', 'C5', 'D5', 'E5', 'F5', 'G5'],
      count: 4,
      step: true
    },
    {
      name: 'C major scale',
      desc: 'First position, C up to C',
      pool: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
      count: 5,
      step: true
    },
    { name: 'Song phrases', desc: 'Two bars from songs you know', songs: true }
  ];

  // song: only use phrases from this song (at songLevel) — for practicing one song's tune by ear.
  interface Props {
    presetLevel?: number;
    /** Perfect rounds to aim for (shown as a goal). */
    goal?: number;
    /** Called with the number of perfect rounds after each perfect round. */
    onperfect?: (perfectRounds: number) => void;
    song?: Song | null;
    songLevel?: number;
  }
  /** A phrase to echo: its bars (for the reveal), the pitches to match, and how fast to play it. */
  interface Phrase {
    bars: MelodyBar[];
    beatsPerBar: number;
    notes: number[];
    title?: string;
    tempo: number;
  }
  let { presetLevel = 0, goal = 0, onperfect, song = null, songLevel = 0 }: Props = $props();
  let level = $state(untrack(() => (song ? 4 : presetLevel)));
  let answerMode = $state('mic'); // mic | tap
  let phase = $state('ready'); // ready | listening-app | your-turn | result
  let phrase = $state<Phrase | null>(null);
  let answers = $state<number[]>([]);
  let micError = $state('');
  let score = $state({ rounds: 0, perfect: 0, streak: 0, best: 0 });
  let stopMic: (() => void) | null = null,
    ctx: AudioContext,
    timers: ReturnType<typeof setTimeout>[] = [];

  function randomPhrase(lv: (typeof LEVELS)[number]): Phrase {
    if (lv.songs || song) {
      const pool = song ? [arrangement(song, songLevel)] : library.filter((s) => s.sections.some((x) => x.melody));
      const most = song ? 10 : 9;
      for (let tries = 0; tries < 60; tries++) {
        const s = pool[Math.floor(Math.random() * pool.length)];
        const secs = s.sections.filter((x) => x.melody);
        if (!secs.length) break;
        const sec = secs[Math.floor(Math.random() * secs.length)];
        const bars = parseMelody(sec.melody!, s.timeSig, sec.name, sec.bars.length).bars;
        const i = Math.floor(Math.random() * Math.max(1, bars.length - 1));
        const pick = bars.slice(i, i + (tries > 40 ? 1 : 2)); // fall back to one bar for busy tunes
        const notes = pick.flat().filter((n) => n.midi !== null);
        if (notes.length >= 3 && notes.length <= most)
          return {
            bars: pick,
            beatsPerBar: s.timeSig,
            notes: notes.map((n) => n.midi!),
            title: s.title,
            tempo: Math.min(s.practiceTempo, 90)
          };
      }
    }
    const idx: number[] = [];
    const pool = lv.pool!,
      count = lv.count!;
    let cur = Math.floor(Math.random() * pool.length);
    for (let k = 0; k < count; k++) {
      if (k > 0) {
        if (lv.step)
          cur = Math.min(pool.length - 1, Math.max(0, cur + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)]));
        else cur = Math.floor(Math.random() * pool.length);
      }
      idx.push(cur);
    }
    const names = idx.map((i) => pool[i]);
    const barsTxt: string[] = [];
    for (let i = 0; i < names.length; i += 4) {
      const chunk = names.slice(i, i + 4);
      while (chunk.length < 4) chunk.push('r');
      barsTxt.push(chunk.join(' '));
    }
    const bars = parseMelody(barsTxt.join(' | '), 4, 'echo', barsTxt.length).bars;
    return {
      bars,
      beatsPerBar: 4,
      notes: bars
        .flat()
        .filter((n) => n.midi !== null)
        .map((n) => n.midi!),
      tempo: 80
    };
  }

  function playPhrase(p: Phrase, then: () => void) {
    ctx = snd.audioContext();
    const beat = 60 / p.tempo;
    let t = ctx.currentTime + 0.15;
    for (let b = 0; b < p.beatsPerBar; b++) snd.click(ctx, ctx.destination, t + b * beat, b === 0);
    t += p.beatsPerBar * beat;
    p.bars.forEach((bar, bi) =>
      bar.forEach((n) => {
        if (n.midi !== null)
          snd.lead(ctx, ctx.destination, t + (bi * p.beatsPerBar + n.start) * beat, n.midi, n.beats * beat);
      })
    );
    const total = p.beatsPerBar * (p.bars.length + 1) * beat * 1000 + 300;
    timers.push(setTimeout(then, total));
  }

  async function newRound() {
    cleanup();
    phrase = randomPhrase(LEVELS[level]);
    answers = [];
    phase = 'listening-app';
    if (phrase) playPhrase(phrase, startAnswer);
  }

  function replay() {
    cleanup();
    answers = [];
    phase = 'listening-app';
    if (phrase) playPhrase(phrase, startAnswer);
  }

  async function startAnswer() {
    phase = 'your-turn';
    if (answerMode !== 'mic') return;
    try {
      stopMic = await startNoteListener((midi) => addAnswer(midi));
      micError = '';
    } catch {
      micError = 'Microphone not available here — tap the notes instead.';
      answerMode = 'tap';
    }
  }

  function addAnswer(midi: number) {
    if (phase !== 'your-turn') return;
    answers = [...answers, midi];
    if (phrase && answers.length >= phrase.notes.length) finish();
  }

  function tap(pc: number) {
    ctx = snd.audioContext();
    const midi = 60 + pc;
    snd.lead(ctx, ctx.destination, ctx.currentTime, midi, 0.35);
    addAnswer(midi);
  }

  const correct = (i: number) => answers[i] !== undefined && pcName(answers[i]) === pcName(phrase!.notes[i]);

  function finish() {
    cleanup();
    phase = 'result';
    const perfect = phrase!.notes.every((_, i) => correct(i));
    score.rounds++;
    if (perfect) {
      score.perfect++;
      score.streak++;
      score.best = Math.max(score.best, score.streak);
      onperfect?.(score.perfect);
    } else score.streak = 0;
  }

  // per-note colors for the reveal sheet
  const marks = $derived.by(() => {
    if (!phrase || phase !== 'result') return [];
    let k = 0;
    return phrase.bars.map((bar) => bar.map((n) => (n.midi === null ? null : correct(k++) ? '#2a9d5c' : '#d1432a')));
  });

  function cleanup() {
    stopMic?.();
    stopMic = null;
    timers.forEach(clearTimeout);
    timers = [];
  }
  onDestroy(cleanup);
</script>

<section>
  <h2>👂 Echo{song ? `: ${song.title}` : ''}</h2>
  <p class="sub">
    {song ? 'Short bits of the tune — listen, then play them back.' : 'Listen to the tune, then play it back.'}
  </p>

  {#if !song}
    <div class="levels">
      {#each LEVELS as lv, i}
        <button
          class:sel={level === i}
          onclick={() => {
            level = i;
            phase = 'ready';
            cleanup();
          }}
        >
          <b>{i + 1}. {lv.name}</b><small>{lv.desc}</small>
        </button>
      {/each}
    </div>
  {/if}

  <div class="modes">
    <button class:sel={answerMode === 'mic'} onclick={() => (answerMode = 'mic')}>🎤 Play it on guitar</button>
    <button class:sel={answerMode === 'tap'} onclick={() => (answerMode = 'tap')}>👆 Tap the notes</button>
  </div>
  {#if micError}<p class="warn">{micError}</p>{/if}

  <div class="stage">
    {#if phase === 'ready'}
      <button class="go" onclick={newRound}>▶ Start</button>
    {:else if phase === 'listening-app'}
      <p class="big">🎧 Listen…</p>
    {:else if phrase}
      {#if phrase.title && phase === 'result'}<p class="from">From “{phrase.title}”</p>{/if}
      <div class="bubbles">
        {#each phrase.notes as n, i}
          <div
            class="bub"
            class:ok={phase === 'result' && correct(i)}
            class:bad={phase === 'result' && !correct(i)}
            class:filled={answers[i] !== undefined}
          >
            {#if phase === 'result'}{pcName(n)}{:else if answers[i] !== undefined}{pcName(answers[i])}{:else}?{/if}
          </div>
        {/each}
      </div>
      {#if phase === 'your-turn'}
        <p class="big">{answerMode === 'mic' ? '🎸 Your turn — play it!' : '👆 Your turn — tap the notes'}</p>
        {#if answerMode === 'tap'}
          <div class="keys">
            {#each [0, 2, 4, 5, 7, 9, 11] as pc}<button onclick={() => tap(pc)}>{NAMES[pc]}</button>{/each}
          </div>
          <div class="keys sharps">
            {#each [1, 3, 6, 8, 10] as pc}<button onclick={() => tap(pc)}>{NAMES[pc]}</button>{/each}
          </div>
        {/if}
        <div class="row">
          <button class="ghost" onclick={replay}>🔁 Hear it again</button>
          <button class="ghost" onclick={finish}>I'm done</button>
        </div>
      {:else if phase === 'result'}
        <p class="big">
          {phrase.notes.every((_, i) => correct(i))
            ? '🎉 Perfect!'
            : `${phrase.notes.filter((_, i) => correct(i)).length} of ${phrase.notes.length} right`}
        </p>
        <div class="sheet"><Staff bars={phrase.bars} beatsPerBar={phrase.beatsPerBar} barsPerRow={2} {marks} /></div>
        {#if answers.some((a, i) => a !== undefined && !correct(i))}
          <p class="you">You played: {answers.map(pcName).join(' ')}</p>
        {/if}
        <div class="row">
          <button class="ghost" onclick={replay}>🔁 Try this one again</button>
          <button class="go" onclick={newRound}>Next ▶</button>
        </div>
      {/if}
    {/if}
  </div>

  {#if goal}<p class="goal">
      Goal: {Math.min(score.perfect, goal)} / {goal} perfect rounds {score.perfect >= goal ? '✅' : ''}
    </p>{/if}
  <p class="score">Perfect: {score.perfect}/{score.rounds} · Streak: {score.streak} · Best streak: {score.best}</p>
</section>

<style>
  section {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
  h2 {
    margin: 0;
  }
  .sub {
    margin: 0;
    opacity: 0.7;
  }
  .levels {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 8px;
    width: 100%;
  }
  .levels button {
    background: #1f222b;
    border: 2px solid transparent;
    color: inherit;
    border-radius: 12px;
    padding: 10px;
    text-align: left;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .levels button.sel {
    border-color: #f2c14e;
  }
  .levels small {
    opacity: 0.6;
    font-size: 0.78rem;
  }
  .modes {
    display: flex;
    gap: 8px;
  }
  .modes button {
    padding: 10px 14px;
    border-radius: 12px;
    border: 2px solid #2c303b;
    background: none;
    color: inherit;
    font-size: 1rem;
  }
  .modes button.sel {
    border-color: #3bb273;
  }
  .warn {
    color: #f2c14e;
    margin: 0;
  }
  .stage {
    min-height: 260px;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    padding: 16px 0;
  }
  .big {
    font-size: 1.6rem;
    font-weight: 800;
    margin: 0;
  }
  .from {
    opacity: 0.7;
    margin: 0;
  }
  .bubbles {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .bub {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: #2c303b;
    display: grid;
    place-items: center;
    font-weight: 800;
    font-size: 1.3rem;
  }
  .bub.filled {
    background: #2e86ab;
  }
  .bub.ok {
    background: #3bb273;
  }
  .bub.bad {
    background: #e4572e;
  }
  .keys {
    display: flex;
    gap: 8px;
  }
  .keys button {
    width: 58px;
    height: 64px;
    border-radius: 12px;
    border: none;
    background: #f3f1ea;
    color: #14161c;
    font-size: 1.3rem;
    font-weight: 800;
  }
  .keys.sharps button {
    background: #2c303b;
    color: #f3f1ea;
    height: 52px;
    font-size: 1.1rem;
  }
  .row {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .ghost {
    background: none;
    border: 1px solid #444;
    color: inherit;
    padding: 12px 16px;
    border-radius: 12px;
    font-size: 1rem;
  }
  .go {
    font-size: 1.4rem;
    font-weight: 800;
    padding: 14px 44px;
    border-radius: 18px;
    border: none;
    background: #3bb273;
    color: #fff;
  }
  .sheet {
    width: min(620px, 100%);
  }
  .you {
    opacity: 0.7;
    margin: 0;
  }
  .score {
    opacity: 0.6;
  }
  .goal {
    font-weight: 800;
    color: #f2c14e;
    margin: 0;
  }
</style>
