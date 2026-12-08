<script lang="ts">
  // The song quiz screen: quick questions made from one song (learning/songQuiz.ts), some to answer by
  // ear with "Hear it". Moving on to a question that has a sound plays it straight away.
  import { onDestroy } from 'svelte';
  import { songQuiz } from '../../learning/songQuiz';
  import { chord } from '../../music/chords';
  import { barreStage } from '../../app/session.svelte.js';
  import { playClip, stopClip } from '../../audio/clips';
  import ChordDiagram from '../../ui/ChordDiagram.svelte';
  import Staff from '../../ui/Staff.svelte';
  import { glyph } from '../../ui/strumGlyph';

  import type { Song, StrumSlot } from '../../music/types';

  interface Props {
    song: Song;
    level?: number;
    /** How many questions. */
    count?: number;
    /** Right answers needed to pass. */
    goal?: number;
    onpass?: (score: number) => void;
  }
  let { song, level = 0, count = 6, goal = 5, onpass }: Props = $props();

  const fresh = () => songQuiz(song, level, count);
  let questions = $state(fresh());
  let at = $state(0);
  let chosen = $state<number | null>(null);
  let score = $state(0);
  const q = $derived(questions[at]);
  const finished = $derived(at >= questions.length);
  const need = $derived(Math.min(goal, questions.length));

  /** A strum pattern as the play screen's arrows, a beat at a time: "↓· ↓↑ ↓· ↓↑". */
  const arrows = (p: StrumSlot[]) =>
    p
      .map((s, i) => (i % 2 ? '' : ' ') + glyph(s))
      .join('')
      .trim();

  function hear() {
    if (q?.sound) playClip(q.sound);
  }
  function answer(k: number) {
    if (chosen !== null) return;
    chosen = k;
    if (k === q.answer) score++;
  }
  function next() {
    stopClip();
    chosen = null;
    at++;
    if (at >= questions.length) {
      if (score >= need) onpass?.(score);
    } else hear();
  }
  function again() {
    questions = fresh();
    at = 0;
    chosen = null;
    score = 0;
    hear();
  }
  onDestroy(stopClip);
</script>

<section class="quiz">
  <h2>🧠 Quiz: {song.title}</h2>
  {#if !questions.length}
    <p>This song doesn't have enough parts for a quiz yet.</p>
  {:else if finished}
    <p class="big">{score} / {questions.length}</p>
    <p class="msg">
      {score >= need ? '🎉 Goal reached — you know this song!' : `Get ${need} right to pass. You can do it!`}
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
      <div class="diagram"><ChordDiagram chord={chord(q.show.chord, barreStage())} size={140} /></div>
    {:else if q.show?.type === 'tune'}
      <div class="staff"><Staff bars={[q.show.bar]} beatsPerBar={q.show.beats} barsPerRow={1} /></div>
    {/if}
    {#if q.sound}<button class="hear" onclick={hear}>🔊 Hear it</button>{/if}
    <div class="options">
      {#each q.options as o, k}
        <button
          class:right={chosen !== null && k === q.answer}
          class:wrong={chosen === k && k !== q.answer}
          onclick={() => answer(k)}
        >
          {o}
          {#if q.patterns}<span class="arrows">{arrows(q.patterns[k])}</span>{/if}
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
    width: min(300px, 100%);
  }
  .hear {
    background: #2c303b;
    border: none;
    color: inherit;
    font-size: 1.1rem;
    font-weight: 700;
    padding: 10px 18px;
    border-radius: 12px;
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
  .arrows {
    display: block;
    margin-top: 4px;
    font-size: 1.2rem;
    letter-spacing: 0.06em;
    opacity: 0.8;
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
