<script lang="ts">
  // Finger gym: build barre strength a little at a time.
  //  1. Ring check — lay one finger across some strings, pick them one by one; the mic (or a tap) ticks off each string that rings.
  //  2. Squeeze & rest — short timed squeezes with rests in between.
  import { onDestroy, untrack } from 'svelte';
  import { startNoteListener } from '../../audio/micListener';
  import * as snd from '../../audio/synth';
  import ChordDiagram from '../../ui/ChordDiagram.svelte';

  interface Props {
    fret?: number;
    /** Strings under the finger, counted from the high E. */
    strings?: number;
    squeezes?: number;
    /** Seconds per squeeze (and per rest). */
    hold?: number;
  }
  let { fret = 5, strings = 2, squeezes = 4, hold = 4 }: Props = $props();

  const OPEN = [40, 45, 50, 55, 59, 64]; // low E → high E
  const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  function setUp(fret: number, strings: number) {
    const first = 6 - strings; // index of the lowest string under the finger
    const targets = OPEN.map((o, i) => ({ i, string: 6 - i, midi: o + fret, name: NAMES[(o + fret) % 12] })).slice(
      first
    );
    const shape = {
      name: `Fret ${fret}`,
      frets: OPEN.map((_, i) => (i < first ? null : fret)),
      barre: strings > 1 ? { fret, from: first, to: 5 } : null
    };
    return { first, targets, shape };
  }
  // the gym is set up once from its props (a lesson step); it doesn't change while open
  const { first, targets, shape } = untrack(() => setUp(fret, strings));
  let rang = $state(targets.map(() => false));
  let listening = $state(false);
  let micError = $state('');
  let heard = $state('');
  let stopMic: (() => void) | null = null,
    ctx: AudioContext;
  const nextUp = $derived(rang.findIndex((r) => !r));
  const allRang = $derived(nextUp === -1);

  function onNote(midi: number) {
    heard = NAMES[((midi % 12) + 12) % 12];
    // Accept the note in any octave: the mic often hears the octave above on low strings.
    const k = targets.findIndex((t, j) => !rang[j] && (midi - t.midi) % 12 === 0);
    if (k >= 0) rang[k] = true;
  }
  async function listen() {
    micError = '';
    try {
      stopMic = await startNoteListener(onNote);
      listening = true;
    } catch {
      micError = 'No microphone — tap each string button when it rings clearly.';
    }
  }
  function stopListening() {
    stopMic?.();
    stopMic = null;
    listening = false;
  }
  function reset() {
    rang = targets.map(() => false);
    heard = '';
  }
  function hearIt(t: { midi: number }) {
    ctx = snd.audioContext();
    snd.lead(ctx, ctx.destination, ctx.currentTime + 0.02, t.midi, 0.8);
  }

  // Squeeze & rest timer
  let phase = $state('idle'); // idle | squeeze | rest | done
  let left = $state(0);
  let rep = $state(0);
  let timer: ReturnType<typeof setInterval> | undefined;
  function beep(high: boolean) {
    ctx = snd.audioContext();
    snd.click(ctx, ctx.destination, ctx.currentTime + 0.01, high);
  }
  function startSqueeze() {
    clearInterval(timer);
    rep = 1;
    phase = 'squeeze';
    left = hold;
    beep(true);
    timer = setInterval(() => {
      left--;
      if (left > 0) return;
      if (phase === 'squeeze') {
        phase = 'rest';
        left = hold;
        beep(false);
      } else if (rep >= squeezes) {
        phase = 'done';
        clearInterval(timer);
      } else {
        rep++;
        phase = 'squeeze';
        left = hold;
        beep(true);
      }
    }, 1000);
  }
  function stopSqueeze() {
    clearInterval(timer);
    phase = 'idle';
  }

  onDestroy(() => {
    stopListening();
    clearInterval(timer);
  });
</script>

<section>
  <div class="cols">
    <div class="shape">
      <ChordDiagram chord={shape} size={120} />
      <p><b>Fret {fret}</b> · {strings === 1 ? 'string 1' : `strings ${strings}–1`}</p>
    </div>
    <ul class="how">
      <li>
        Lay your <b>1st finger flat</b> across {strings === 6 ? 'all six strings' : `the top ${strings} strings`}, right
        behind the fret wire.
      </li>
      <li>Roll it a little onto its <b>bony edge</b>. Thumb behind the neck, opposite the finger.</li>
      <li>Pull back gently with your <b>arm</b> — don't just pinch with your thumb.</li>
      <li>Sore or shaky? <b>Stop and shake it out.</b> A little every day beats a lot at once.</li>
    </ul>
  </div>

  <div class="box">
    <h3>1 · Ring check</h3>
    <p class="sub">Pick one string at a time, lowest first. Each one should ring clearly — no buzz, no thud.</p>
    <div class="strings">
      {#each targets as t, j}
        <button
          class:ok={rang[j]}
          class:next={j === nextUp}
          onclick={() => (rang[j] = !rang[j])}
          title="Tap when this string rings clearly"
        >
          <small>string {t.string}</small><b>{t.name}</b><span>{rang[j] ? '✓' : j === nextUp ? '👂' : '·'}</span>
        </button>
      {/each}
    </div>
    <div class="row">
      {#if listening}
        <button class="mini on" onclick={stopListening}>🎤 Listening… {heard ? `(heard ${heard})` : ''}</button>
      {:else}
        <button class="mini" onclick={listen}>🎤 Check with the mic</button>
      {/if}
      {#if nextUp >= 0}<button class="mini" onclick={() => hearIt(targets[nextUp])}>
          🔊 Hear string {targets[nextUp].string}
        </button>{/if}
      <button class="mini" onclick={reset}>↺ Again</button>
    </div>
    {#if micError}<p class="err">{micError}</p>{/if}
    {#if allRang}<p class="yay">Every string rang! 🎉</p>{:else}<p class="sub">
        No mic? Tap a string's button when it rings.
      </p>{/if}
  </div>

  <div class="box">
    <h3>2 · Squeeze &amp; rest</h3>
    <p class="sub">
      {squeezes} squeezes of {hold} seconds, with a {hold}-second rest after each. Press just hard enough to ring.
    </p>
    {#if phase === 'idle'}
      <button class="go" onclick={startSqueeze}>Start</button>
    {:else if phase === 'done'}
      <p class="yay">Done — shake out your hand! 💪</p>
      <button class="mini" onclick={startSqueeze}>↺ Again</button>
    {:else}
      <div class="timer" class:rest={phase === 'rest'}>
        <b>{phase === 'squeeze' ? 'Squeeze & strum!' : 'Let go — shake it out'}</b>
        <span>{left}</span>
        <small>{rep} of {squeezes}</small>
      </div>
      <button class="mini" onclick={stopSqueeze}>Stop</button>
    {/if}
  </div>
</section>

<style>
  section {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
  }
  .cols {
    display: flex;
    gap: 20px;
    align-items: center;
    flex-wrap: wrap;
    justify-content: center;
  }
  .shape {
    text-align: center;
  }
  .shape p {
    margin: 0;
  }
  .how {
    max-width: 420px;
    margin: 0;
    padding-left: 20px;
    line-height: 1.5;
  }
  .box {
    background: #1f222b;
    border-radius: 16px;
    padding: 14px 18px;
    width: min(620px, 100%);
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }
  h3 {
    margin: 0;
    align-self: flex-start;
  }
  .sub {
    margin: 0;
    opacity: 0.7;
    font-size: 0.9rem;
    text-align: center;
  }
  .strings {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .strings button {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 64px;
    padding: 8px;
    border-radius: 12px;
    border: 2px solid #2c303b;
    background: #14161c;
    color: inherit;
  }
  .strings button b {
    font-size: 1.5rem;
  }
  .strings button small {
    opacity: 0.6;
  }
  .strings button.next {
    border-color: #f2c14e;
  }
  .strings button.ok {
    border-color: #3bb273;
    background: #3bb27333;
  }
  .row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .mini {
    padding: 9px 14px;
    border-radius: 10px;
    border: 2px solid #2c303b;
    background: none;
    color: inherit;
    font-size: 0.95rem;
  }
  .mini.on {
    border-color: #e4572e;
  }
  .err {
    color: #e4572e;
    margin: 0;
  }
  .yay {
    color: #3bb273;
    font-weight: 800;
    margin: 0;
  }
  .go {
    font-size: 1.2rem;
    font-weight: 800;
    padding: 12px 40px;
    border-radius: 16px;
    border: none;
    background: #3bb273;
    color: #fff;
  }
  .timer {
    display: flex;
    flex-direction: column;
    align-items: center;
    background: #e4572e;
    color: #fff;
    border-radius: 16px;
    padding: 10px 30px;
    min-width: 220px;
  }
  .timer.rest {
    background: #2e86ab;
  }
  .timer span {
    font-size: 3rem;
    font-weight: 900;
    line-height: 1;
  }
</style>
