<script lang="ts">
  // Runs one lesson (or a unit test): a list of steps, each checked off with "I nailed it".
  import { untrack } from 'svelte';
  import { library } from '../../content/songs';
  import Tuner from '../practice/Tuner.svelte';
  import Metronome from '../practice/Metronome.svelte';
  import ChangeDrill from '../practice/ChangeDrill.svelte';
  import Echo from '../practice/Echo.svelte';
  import SongPlay from '../songs/SongPlay.svelte';
  import BarreGym from '../practice/BarreGym.svelte';
  import SongQuiz from '../practice/SongQuiz.svelte';

  import type { Step } from '../../content/curriculum';

  interface Props {
    title: string;
    subtitle: string;
    steps: Step[];
    /** Unit tests show "Give up" instead of "Skip lesson". */
    isTest?: boolean;
    /** Label of the back button. */
    backLabel?: string;
    /** Called when every step is checked off. */
    onfinish: () => void;
    onskip?: () => void;
    onexit: () => void;
  }
  let { title, subtitle, steps, isTest = false, backLabel = 'Quest', onfinish, onskip, onexit }: Props = $props();
  let i = $state(0);
  let done = $state(untrack(() => steps.map(() => false)));
  let reached = $state(false); // an auto-checked goal (echo rounds, quiz score) was reached
  let rung = $state(0); // tempo ladder: which rung we're on

  const step = $derived(steps[i]);
  const song = $derived(
    'song' in step && step.song ? (step.songObj ?? library.find((s) => s.title === step.song) ?? null) : null
  );
  const lastRung = $derived(step.type === 'ladder' ? step.rungs.length - 1 : 0);

  function nail() {
    // a tempo ladder is done one rung at a time
    if (step.type === 'ladder' && rung < lastRung) {
      rung++;
      return;
    }
    done[i] = true;
    reached = false;
    rung = 0;
    const next = done.findIndex((d) => !d);
    if (next === -1) onfinish();
    else i = next;
  }
  function go(k: number) {
    i = k;
    reached = false;
    rung = 0;
  }
</script>

<div class="top">
  <button class="ghost" onclick={onexit}>← {backLabel}</button>
  <div class="ttl">
    <small>{subtitle}</small>
    <h2>{title}</h2>
  </div>
  {#if onskip}<button class="ghost" onclick={onskip}>{isTest ? 'Give up' : 'Skip lesson ⏭'}</button>{/if}
</div>

<div class="stepper">
  {#each steps as s, k}
    <button class:cur={k === i} class:ok={done[k]} onclick={() => go(k)}>
      <span>{done[k] ? '✓' : k + 1}</span>{s.title}
    </button>
  {/each}
</div>

<div class="body">
  {#if step.goal}<p class="goal">🎯 {step.goal}</p>{/if}
  {#key i}
    {#if step.type === 'tip'}
      <div class="tip">
        <h3>💡 {step.title}</h3>
        <p>{step.text}</p>
      </div>
    {:else if step.type === 'tune'}
      <Tuner />
    {:else if step.type === 'rhythm'}
      <Metronome preset={{ timeSig: step.timeSig ?? 4, pattern: step.pattern, bpm: step.bpm, chord: step.chord }} />
    {:else if step.type === 'change'}
      <ChangeDrill chords={step.chords} bpm={step.bpm} beats={step.beats} />
    {:else if step.type === 'echo'}
      <Echo
        presetLevel={step.level}
        goal={step.goal}
        {song}
        songLevel={step.songLevel ?? 0}
        onperfect={(n) => {
          if (n >= step.goal) reached = true;
        }}
      />
    {:else if step.type === 'quiz' && song}
      <SongQuiz {song} level={step.level ?? 0} goal={step.pass ?? 5} onpass={() => (reached = true)} />
    {:else if (step.type === 'song' || step.type === 'ladder') && song}
      {#if step.type === 'ladder'}
        <div class="ladder">
          <span>🪜 Tempo ladder</span>
          {#each step.rungs as bpm, r}<b class:done={r < rung} class:on={r === rung}>{bpm}</b>{/each}
          <small>Play it cleanly at {step.rungs[rung]} BPM, then climb to the next rung.</small>
        </div>
      {/if}
      {#key rung}
        {@const s = step.type === 'song' ? step : null}
        <SongPlay
          {song}
          initialMode={step.mode ?? 'chords'}
          initialTempo={step.type === 'ladder' ? step.rungs[rung] : step.bpm}
          initialLoop={step.loop ?? null}
          initialLevel={step.level ?? 0}
          memory={!!s?.memory}
          jumpIn={!!s?.jump}
          stage={!!s?.stage}
        />
      {/key}
    {:else if step.type === 'gym'}
      <BarreGym fret={step.fret} strings={step.strings} squeezes={step.squeezes} hold={step.hold} />
    {:else}
      <p>Song “{'song' in step ? step.song : ''}” not found.</p>
    {/if}
  {/key}
</div>

<div class="foot">
  {#if reached}<p class="yay">Goal reached! 🎉</p>{/if}
  <button class="nail" onclick={nail}>
    {step.type === 'tip'
      ? 'Got it 👍'
      : step.type === 'tune'
        ? 'All tuned ✓'
        : step.type === 'ladder' && rung < lastRung
          ? `Nailed ${step.rungs[rung]}! Up a rung ↑`
          : 'I nailed it! ✓'}
  </button>
</div>

<style>
  .top {
    display: flex;
    align-items: center;
    gap: 8px 12px;
    flex-wrap: wrap;
  }
  .ttl {
    flex: 1 1 200px;
  }
  .ttl small {
    opacity: 0.6;
  }
  h2 {
    margin: 0;
  }
  .ghost {
    background: none;
    border: 1px solid #444;
    color: inherit;
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 0.95rem;
  }
  .stepper {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin: 14px 0;
  }
  .stepper button {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #1f222b;
    border: 2px solid transparent;
    color: inherit;
    border-radius: 999px;
    padding: 6px 12px 6px 6px;
    font-size: 0.9rem;
  }
  .stepper span {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: #2c303b;
    display: grid;
    place-items: center;
    font-weight: 800;
    font-size: 0.8rem;
  }
  .stepper .cur {
    border-color: #f2c14e;
  }
  .stepper .ok span {
    background: #3bb273;
  }
  .goal {
    background: #f2c14e22;
    border-left: 4px solid #f2c14e;
    padding: 10px 14px;
    border-radius: 8px;
    font-weight: 700;
  }
  .tip {
    background: #1f222b;
    border-radius: 16px;
    padding: 20px;
    font-size: 1.15rem;
    line-height: 1.5;
    max-width: 680px;
    margin: 0 auto;
  }
  .tip h3 {
    margin-top: 0;
  }
  .foot {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    margin: 22px 0 8px;
  }
  .yay {
    color: #3bb273;
    font-weight: 800;
    margin: 0;
  }
  .ladder {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 8px;
    background: #1f222b;
    border-radius: 12px;
    padding: 10px 14px;
    margin-bottom: 6px;
  }
  .ladder span {
    font-weight: 800;
    margin-right: 4px;
  }
  .ladder b {
    padding: 4px 10px;
    border-radius: 999px;
    border: 2px solid #2c303b;
    opacity: 0.6;
  }
  .ladder b.done {
    background: #3bb273;
    border-color: #3bb273;
    opacity: 1;
  }
  .ladder b.on {
    border-color: #f2c14e;
    color: #f2c14e;
    opacity: 1;
  }
  .ladder small {
    flex-basis: 100%;
    opacity: 0.7;
  }
  .nail {
    font-size: 1.4rem;
    font-weight: 900;
    padding: 16px 48px;
    border-radius: 20px;
    border: none;
    background: #f2c14e;
    color: #14161c;
  }
</style>
