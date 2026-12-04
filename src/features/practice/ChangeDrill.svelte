<script lang="ts">
  // Chord-change drill: switch between chords on the beat, with a click.
  import { onDestroy, untrack } from 'svelte';
  import { chord, isBarreChord } from '../../music/chords';
  import BarreSwitch from '../../ui/BarreSwitch.svelte';
  import { barreStage } from '../../app/session.svelte.js';
  import * as snd from '../../audio/synth';
  import ChordDiagram from '../../ui/ChordDiagram.svelte';

  interface Props {
    chords?: string[];
    bpm?: number;
    /** Beats between changes. */
    beats?: number;
    /** Told the tempo and beats between changes whenever they change, so a lesson can record the speed. */
    ontempo?: (bpm: number, beats: number) => void;
    /** Hear the app strum each chord, to start with. */
    hear?: boolean;
    /** Lesson view: the chords, the beat, the tempo and Start; everything else under "More". */
    simple?: boolean;
  }
  let {
    chords = ['G', 'C'],
    bpm: startBpm = 60,
    beats: startBeats = 4,
    ontempo,
    hear: startHear = true,
    simple = false
  }: Props = $props();
  let more = $state(false);
  let bpm = $state(untrack(() => startBpm)); // the props are starting values; the player can change them
  let beatsPer = $state(untrack(() => startBeats));
  let hear = $state(untrack(() => startHear));
  let playing = $state(false);
  let idx = $state(0);
  let beat = $state(-1);
  let changes = $state(0);
  let seconds = $state(0);
  $effect(() => ontempo?.(bpm, beatsPer));

  let ctx: AudioContext, out: GainNode, timer: ReturnType<typeof setInterval> | undefined;
  let next = 0,
    count = 0,
    startedAt = 0;
  const shapes = $derived(chords.map((c) => chord(c, barreStage())));
  const hasBarre = $derived(chords.some(isBarreChord));

  function tick() {
    const beatDur = 60 / bpm;
    while (next < ctx.currentTime + 0.1) {
      const b = count % beatsPer;
      const which = Math.floor(count / beatsPer) % chords.length;
      snd.click(ctx, out, next, b === 0);
      if (hear && b === 0) snd.strum(ctx, out, next, shapes[which].midi, 'D');
      const d = Math.max(0, (next - ctx.currentTime) * 1000);
      const isChange = b === 0 && count > 0;
      setTimeout(() => {
        if (!playing) return;
        beat = b;
        idx = which;
        if (isChange) changes++;
        seconds = (performance.now() - startedAt) / 1000;
      }, d);
      next += beatDur;
      count++;
    }
  }
  function start() {
    ctx = snd.audioContext();
    out = ctx.createGain();
    out.connect(ctx.destination);
    next = ctx.currentTime + 0.15;
    count = 0;
    changes = 0;
    startedAt = performance.now() + 150;
    timer = setInterval(tick, 25);
    playing = true;
  }
  function stop() {
    clearInterval(timer);
    try {
      out?.disconnect();
    } catch {}
    playing = false;
    beat = -1;
  }
  onDestroy(stop);
</script>

<section>
  <div class="pair" class:many={shapes.length > 3}>
    {#each shapes as c, i}
      <div class="card" class:on={idx === i && playing}>
        <div class="name">{c.name}</div>
        <ChordDiagram chord={c} size={shapes.length > 3 ? 96 : 140} />
      </div>
    {/each}
  </div>
  <div class="beats">
    {#each Array(beatsPer) as _, b}<span class:on={beat === b}>{b + 1}</span>{/each}
  </div>
  <p class="stat">{changes} changes{seconds > 5 ? ` · ${Math.round((changes / seconds) * 60)} per minute` : ''}</p>

  <div class="row">
    <div class="tempo">
      <button onclick={() => (bpm = Math.max(30, bpm - 5))}>−</button>
      <div><b>{bpm}</b><small>BPM</small></div>
      <button onclick={() => (bpm = Math.min(180, bpm + 5))}>+</button>
    </div>
    {#if !simple || more}
      <div class="per">
        Switch every
        {#each [...new Set([startBeats, 4, 2, 1])].sort((a, b) => b - a) as n}<button
            class:sel={beatsPer === n}
            onclick={() => (beatsPer = n)}
          >
            {n}
          </button>{/each}
        beats
      </div>
      <label><input type="checkbox" bind:checked={hear} /> Hear the chord</label>
    {/if}
    {#if hasBarre}<BarreSwitch />{/if}
  </div>
  {#if simple}
    <p class="tip">{hear ? '🎶 The app strums each chord with you.' : '🎸 Your turn: just the click.'}</p>
  {:else}
    <p class="tip">
      Change on beat 1 — lift all fingers together and land them as one shape. Look ahead to the next chord!
    </p>
  {/if}
  <button class="go" class:stop={playing} onclick={playing ? stop : start}>{playing ? 'Stop' : 'Start'}</button>
  {#if simple}
    <button class="more" onclick={() => (more = !more)}>⚙️ {more ? 'Fewer controls' : 'More controls'}</button>
  {/if}
</section>

<style>
  .more {
    background: none;
    border: none;
    color: #5dade2;
    text-decoration: underline;
    font-size: 0.9rem;
  }
  section {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
  }
  .pair {
    display: flex;
    gap: 14px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .pair.many .card {
    padding: 8px 10px;
  }
  .pair.many .name {
    font-size: 1.6rem;
  }
  .card {
    background: #1f222b;
    border-radius: 18px;
    padding: 12px 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    border: 3px solid transparent;
    opacity: 0.6;
    transition: all 0.1s;
  }
  .card.on {
    border-color: #f2c14e;
    opacity: 1;
    transform: scale(1.05);
  }
  .name {
    font-size: 2.6rem;
    font-weight: 900;
    color: #f2c14e;
  }
  .beats {
    display: flex;
    gap: 8px;
  }
  .beats span {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #2c303b;
    display: grid;
    place-items: center;
    font-weight: 800;
  }
  .beats span.on {
    background: #e4572e;
  }
  .stat {
    margin: 0;
    font-weight: 700;
  }
  .row {
    display: flex;
    gap: 20px;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
  }
  .tempo {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .tempo div {
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 2rem;
    line-height: 1;
  }
  .tempo small {
    font-size: 0.75rem;
    opacity: 0.6;
  }
  .tempo button {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    font-size: 1.6rem;
    border: none;
    background: #2c303b;
    color: inherit;
  }
  .per {
    display: flex;
    gap: 6px;
    align-items: center;
  }
  .per button {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    border: 2px solid #2c303b;
    background: none;
    color: inherit;
    font-weight: 800;
  }
  .per button.sel {
    border-color: #f2c14e;
    color: #f2c14e;
  }
  .tip {
    opacity: 0.7;
    text-align: center;
    max-width: 520px;
    margin: 0;
  }
  .go {
    font-size: 1.4rem;
    font-weight: 800;
    padding: 14px 50px;
    border-radius: 18px;
    border: none;
    background: #3bb273;
    color: #fff;
  }
  .go.stop {
    background: #e4572e;
  }
</style>
