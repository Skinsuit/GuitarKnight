<script lang="ts">
  // The rhythm trainer: a click plus a strum pattern, at any tempo, in 3/4 or 4/4.
  import { onDestroy, untrack } from 'svelte';
  import { STRUMS, STRUM_INFO } from '../../music/strums';
  import { chord } from '../../music/chords';
  import * as snd from '../../audio/synth';
  import { glyph } from '../../ui/strumGlyph';
  import { barreStage } from '../../app/session.svelte.js';
  interface Props {
    /** Called after each full minute of playing (counts practice time). */
    onminute?: () => void;
    /** Starting settings, e.g. from a lesson step. */
    preset?: { timeSig?: 3 | 4; pattern?: string; bpm?: number; chord?: string };
  }
  let { onminute, preset = {} }: Props = $props();

  // `preset` gives starting values; after that the player is in charge
  const startingValues = untrack(() => preset);
  let timeSig = $state<3 | 4>(startingValues.timeSig ?? 4);
  let pattern = $state(startingValues.pattern ?? 'All downs');
  let bpm = $state(startingValues.bpm ?? 80);
  let playing = $state(false);
  let hearStrums = $state(true);
  let chordName = $state(startingValues.chord ?? 'Em');
  const CHORDS = [
    ...new Set(
      ['Em', 'Am', 'C', 'G', 'D', 'E', 'A', 'Dm', 'F', 'E5', 'A5', startingValues.chord].filter((c): c is string => !!c)
    )
  ];
  let beat = $state(-1);
  let slot = $state(-1);

  const slots = $derived(STRUMS[timeSig][pattern]);
  const info = $derived(STRUM_INFO[pattern] ?? { level: 1, tip: '' });
  const names = $derived(
    Object.keys(STRUMS[timeSig]).sort((a, b) => (STRUM_INFO[a]?.level ?? 9) - (STRUM_INFO[b]?.level ?? 9))
  );

  function setTime(ts: 3 | 4) {
    timeSig = ts;
    pattern = Object.keys(STRUMS[ts])[0];
    if (playing) {
      stop();
      start();
    }
  }

  let ctx: AudioContext, out: GainNode, timer: ReturnType<typeof setInterval> | undefined;
  let nextTime = 0,
    step = 0,
    elapsed = 0,
    lastMinute = 0;

  function scheduler() {
    const beatDur = 60 / bpm;
    while (nextTime < ctx.currentTime + 0.1) {
      const n = slots.length;
      const s = step % n;
      const swing = STRUM_INFO[pattern]?.swing;
      const dur = swing ? (s % 2 === 0 ? (beatDur * 2) / 3 : beatDur / 3) : beatDur / 2;
      const isBeat = s % 2 === 0;
      if (isBeat) snd.click(ctx, out, nextTime, s === 0);
      if (hearStrums && slots[s]) {
        const c = chord(chordName, barreStage());
        snd.strum(ctx, out, nextTime, c.midi, slots[s], c.strings);
      }
      const delay = Math.max(0, (nextTime - ctx.currentTime) * 1000);
      setTimeout(() => {
        if (playing) {
          slot = s;
          if (isBeat) beat = s / 2;
        }
      }, delay);
      nextTime += dur;
      step++;
      elapsed += dur;
    }
    if (elapsed - lastMinute >= 60) {
      lastMinute += 60;
      onminute?.();
    }
  }

  function start() {
    ctx = snd.audioContext();
    out = ctx.createGain();
    out.gain.value = 0.9;
    out.connect(ctx.destination);
    step = 0;
    nextTime = ctx.currentTime + 0.1;
    timer = setInterval(scheduler, 25);
    playing = true;
  }
  function stop() {
    clearInterval(timer);
    try {
      out?.disconnect();
    } catch {}
    playing = false;
    beat = -1;
    slot = -1;
  }
  onDestroy(stop);
</script>

<section>
  <div class="ts">
    <button class:sel={timeSig === 4} onclick={() => setTime(4)}>4/4</button>
    <button class:sel={timeSig === 3} onclick={() => setTime(3)}>3/4</button>
  </div>

  <div class="dots">
    {#each Array(timeSig) as _, i}
      <div class="dot" class:on={beat === i} class:accent={i === 0}>{i + 1}</div>
    {/each}
  </div>

  <div class="strums">
    {#each slots as s, i}
      <div class="slotwrap">
        <div class="arrow" class:on={slot === i} class:rest={!s} class:muted={s === 'M' || s === 'X'}>{glyph(s)}</div>
        <small>{i % 2 === 0 ? i / 2 + 1 : '&'}</small>
      </div>
    {/each}
  </div>
  <p class="tip"><b>{pattern}</b>{info.swing ? ' · swing' : ''} — {info.tip}</p>

  <div class="tempo">
    <button onclick={() => (bpm = Math.max(40, bpm - 5))}>−</button>
    <div><b>{bpm}</b><small>BPM</small></div>
    <button onclick={() => (bpm = Math.min(200, bpm + 5))}>+</button>
  </div>
  <input type="range" min="40" max="200" bind:value={bpm} />

  <div class="patterns">
    {#each names as name}
      <button class:sel={pattern === name} onclick={() => (pattern = name)}>
        {name}<span class="lvl">{'●'.repeat(STRUM_INFO[name]?.level ?? 1)}</span>
      </button>
    {/each}
  </div>

  <div class="row">
    <label class="toggle">
      <input type="checkbox" bind:checked={hearStrums} />
      <span class="track"><span class="knob"></span></span>
      <span>Hear the strums {hearStrums ? '(on)' : '(off — your turn!)'}</span>
    </label>
    <select bind:value={chordName} aria-label="Chord to strum">
      {#each CHORDS as c}<option value={c}>{chord(c).name}</option>{/each}
    </select>
  </div>

  <p class="legend">
    ↓ down · ↑ up · ⇣ palm-muted · ✕ chuck (palm slap) · · miss the strings · B bass note · 1–6 pick that string
  </p>

  <button class="go" class:stop={playing} onclick={playing ? stop : start}>{playing ? 'Stop' : 'Start'}</button>
</section>

<style>
  section {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 18px;
  }
  .ts {
    display: flex;
    gap: 8px;
  }
  .ts button {
    padding: 8px 18px;
    border-radius: 10px;
    border: 2px solid #2c303b;
    background: none;
    color: inherit;
    font-size: 1rem;
    font-weight: 700;
  }
  .ts button.sel {
    border-color: #f2c14e;
    color: #f2c14e;
  }
  .dots {
    display: flex;
    gap: min(18px, 3%);
  }
  .dot {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: #2c303b;
    display: grid;
    place-items: center;
    font-size: 1.4rem;
    font-weight: 700;
    transition: transform 0.05s;
  }
  .dot.on {
    background: #f2c14e;
    color: #14161c;
    transform: scale(1.2);
  }
  .dot.accent.on {
    background: #e4572e;
    color: #fff;
  }
  .strums {
    display: flex;
    gap: 8px;
  }
  .slotwrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  .slotwrap small {
    opacity: 0.5;
    font-size: 0.8rem;
  }
  .arrow {
    width: 48px;
    height: 64px;
    border-radius: 12px;
    background: #1f222b;
    display: grid;
    place-items: center;
    font-size: 2rem;
  }
  .arrow.rest {
    opacity: 0.4;
  }
  .arrow.muted {
    color: #a7b0c0;
  }
  .arrow.on {
    background: #f2c14e;
    color: #14161c;
    opacity: 1;
  }
  .tip {
    margin: 0;
    max-width: 560px;
    text-align: center;
    opacity: 0.85;
  }
  .tempo {
    display: flex;
    align-items: center;
    gap: 24px;
  }
  .tempo div {
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 3rem;
    line-height: 1;
  }
  .tempo small {
    font-size: 0.9rem;
    opacity: 0.7;
  }
  .tempo button {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    font-size: 2rem;
    border: none;
    background: #2c303b;
    color: inherit;
  }
  input[type='range'] {
    width: min(500px, 90%);
  }
  .patterns {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: center;
    max-width: 760px;
  }
  .patterns button {
    padding: 10px 14px;
    border-radius: 12px;
    border: 2px solid #2c303b;
    background: none;
    color: inherit;
    font-size: 0.95rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }
  .patterns button.sel {
    border-color: #f2c14e;
    color: #f2c14e;
  }
  .lvl {
    font-size: 0.55rem;
    letter-spacing: 2px;
    opacity: 0.6;
  }
  .row {
    display: flex;
    gap: 16px;
    align-items: center;
    flex-wrap: wrap;
    justify-content: center;
  }
  select {
    font-size: 1.1rem;
    padding: 8px 12px;
    border-radius: 10px;
    background: #1f222b;
    color: inherit;
    border: 2px solid #2c303b;
  }
  .legend {
    opacity: 0.55;
    font-size: 0.85rem;
    margin: 0;
    text-align: center;
  }
  .toggle {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 1.1rem;
    cursor: pointer;
  }
  .toggle input {
    display: none;
  }
  .track {
    width: 60px;
    height: 34px;
    border-radius: 999px;
    background: #2c303b;
    position: relative;
    transition: background 0.2s;
  }
  .knob {
    position: absolute;
    top: 4px;
    left: 4px;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: #f3f1ea;
    transition: left 0.2s;
  }
  .toggle input:checked + .track {
    background: #3bb273;
  }
  .toggle input:checked + .track .knob {
    left: 30px;
  }
  .go {
    font-size: 1.6rem;
    font-weight: 800;
    padding: 18px 64px;
    border-radius: 20px;
    border: none;
    background: #3bb273;
    color: #fff;
  }
  .go.stop {
    background: #e4572e;
  }
</style>
