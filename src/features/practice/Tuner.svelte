<script lang="ts">
  // The tuner: listens through the mic, finds the nearest string and shows how far off it is (in cents).
  import { onDestroy } from 'svelte';
  import { PitchDetector } from 'pitchy';
  import { audioContext } from '../../audio/synth';

  // Standard tuning, low to high
  const STRINGS = [
    { name: 'E', octave: 2, freq: 82.41 },
    { name: 'A', octave: 2, freq: 110.0 },
    { name: 'D', octave: 3, freq: 146.83 },
    { name: 'G', octave: 3, freq: 196.0 },
    { name: 'B', octave: 3, freq: 246.94 },
    { name: 'E', octave: 4, freq: 329.63 }
  ];

  let status = $state('idle'); // idle | listening | demo | error
  let errorMsg = $state('');
  let target = $state<number | null>(null); // index into STRINGS
  let cents = $state(0);
  let hz = $state(0);
  let hasSignal = $state(false);
  let lockedString = $state<number | null>(null); // string index, or null for auto

  let ctx: AudioContext,
    analyser: AnalyserNode,
    stream: MediaStream | null = null,
    raf = 0;
  let demoOsc: OscillatorNode | null = null,
    demoGain: GainNode;
  const recent: number[] = [];

  const inTune = $derived(hasSignal && Math.abs(cents) <= 5);
  const color = $derived(!hasSignal ? '#555' : inTune ? '#3bb273' : Math.abs(cents) <= 15 ? '#f2c14e' : '#e4572e');
  const hint = $derived(
    !hasSignal ? 'Pluck a string' : inTune ? 'In tune! 🎉' : cents < 0 ? 'Too low — tighten ↑' : 'Too high — loosen ↓'
  );

  function nearestString(f: number) {
    let best = 0,
      bestDist = Infinity;
    STRINGS.forEach((s, i) => {
      const d = Math.abs(1200 * Math.log2(f / s.freq));
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    return best;
  }

  function setup() {
    ctx = audioContext();
    analyser = ctx.createAnalyser();
    analyser.fftSize = 4096; // long window so low E (82 Hz) is detectable
  }

  function loop() {
    const buf = new Float32Array(analyser.fftSize);
    const detector = PitchDetector.forFloat32Array(analyser.fftSize);
    detector.minVolumeDecibels = -50; // low gate: nylon strings are quiet
    const tick = () => {
      analyser.getFloatTimeDomainData(buf);
      const [pitch, clarity] = detector.findPitch(buf, ctx.sampleRate);
      if (clarity > 0.9 && pitch > 60 && pitch < 1000) {
        recent.push(pitch);
        if (recent.length > 5) recent.shift();
        const f = [...recent].sort((a, b) => a - b)[Math.floor(recent.length / 2)]; // median smooths jitter
        const idx = lockedString ?? nearestString(f);
        target = idx;
        hz = f;
        cents = Math.max(-50, Math.min(50, 1200 * Math.log2(f / STRINGS[idx].freq)));
        hasSignal = true;
      } else if (recent.length) {
        recent.shift();
        if (!recent.length) hasSignal = false;
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
  }

  async function startMic() {
    try {
      setup();
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      });
      ctx.createMediaStreamSource(stream).connect(analyser);
      status = 'listening';
      loop();
    } catch {
      status = 'error';
      errorMsg = 'Microphone not available here. Try the demo tone below.';
    }
  }

  // Demo: a slightly out-of-tune A string, slowly drifting into tune
  function startDemo() {
    stop();
    setup();
    const osc = ctx.createOscillator();
    demoOsc = osc;
    demoGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(105, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + 6);
    demoGain.gain.value = 0.15;
    osc.connect(demoGain);
    demoGain.connect(analyser);
    demoGain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 9);
    osc.onended = () => {
      if (status === 'demo') stop();
    };
    status = 'demo';
    loop();
  }

  function playReference(i: number) {
    setup();
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = STRINGS[i].freq;
    g.gain.setValueAtTime(0.25, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 2);
  }

  function stop() {
    cancelAnimationFrame(raf);
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    try {
      demoOsc?.stop();
    } catch {}
    demoOsc = null;
    recent.length = 0;
    hasSignal = false;
    status = 'idle';
  }
  onDestroy(stop);
</script>

<section>
  <div class="note" style="color:{color}">
    {target !== null && hasSignal ? STRINGS[target].name : '—'}<sub>
      {target !== null && hasSignal ? STRINGS[target].octave : ''}
    </sub>
  </div>

  <div class="meter">
    <div class="zone"></div>
    <div class="needle" style="left:{50 + cents}%; background:{color}"></div>
    <span class="lbl l">♭</span><span class="lbl r">♯</span>
  </div>
  <p class="hint" style="color:{color}">{hint}</p>
  <p class="hz">{hasSignal ? `${hz.toFixed(1)} Hz · ${cents > 0 ? '+' : ''}${cents.toFixed(0)} cents` : ' '}</p>

  <div class="strings">
    {#each STRINGS as s, i}
      <button
        class:active={hasSignal && target === i}
        class:locked={lockedString === i}
        onclick={() => {
          lockedString = lockedString === i ? null : i;
          playReference(i);
        }}
      >
        {s.name}<small>{6 - i}</small>
      </button>
    {/each}
  </div>
  <p class="tip">Tap a string to hear it and lock the tuner to it. Tap again for auto-detect.</p>

  {#if status === 'idle' || status === 'error'}
    {#if errorMsg}<p class="err">{errorMsg}</p>{/if}
    <div class="row">
      <button class="go" onclick={startMic}>🎤 Start tuning</button>
      <button class="ghost" onclick={startDemo}>Demo tone</button>
    </div>
  {:else}
    <button class="go stop" onclick={stop}>Stop</button>
  {/if}
</section>

<style>
  section {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
  }
  .note {
    font-size: 6rem;
    font-weight: 900;
    line-height: 1;
    transition: color 0.15s;
  }
  .note sub {
    font-size: 2rem;
  }
  .meter {
    position: relative;
    width: min(560px, 90%);
    height: 56px;
    background: #1f222b;
    border-radius: 16px;
    overflow: hidden;
  }
  .zone {
    position: absolute;
    left: 45%;
    width: 10%;
    top: 0;
    bottom: 0;
    background: #3bb27333;
    border-left: 2px solid #3bb273;
    border-right: 2px solid #3bb273;
  }
  .needle {
    position: absolute;
    top: 6px;
    bottom: 6px;
    width: 8px;
    margin-left: -4px;
    border-radius: 4px;
    transition: left 0.08s linear;
  }
  .lbl {
    position: absolute;
    top: 12px;
    font-size: 1.4rem;
    opacity: 0.5;
  }
  .l {
    left: 12px;
  }
  .r {
    right: 12px;
  }
  .hint {
    font-size: 1.5rem;
    font-weight: 700;
    margin: 0;
  }
  .hz {
    opacity: 0.6;
    margin: 0;
    min-height: 1.2em;
  }
  .strings {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .strings button {
    width: 64px;
    height: 72px;
    border-radius: 14px;
    border: 2px solid #2c303b;
    background: #1f222b;
    color: inherit;
    font-size: 1.6rem;
    font-weight: 800;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  .strings small {
    font-size: 0.7rem;
    opacity: 0.6;
    font-weight: 400;
  }
  .strings button.active {
    border-color: #f2c14e;
  }
  .strings button.locked {
    background: #2e86ab;
  }
  .tip {
    opacity: 0.6;
    font-size: 0.9rem;
    margin: 0;
    text-align: center;
  }
  .err {
    color: #f2c14e;
    margin: 0;
  }
  .row {
    display: flex;
    gap: 12px;
  }
  .go {
    font-size: 1.4rem;
    font-weight: 800;
    padding: 16px 40px;
    border-radius: 20px;
    border: none;
    background: #3bb273;
    color: #fff;
  }
  .go.stop {
    background: #e4572e;
  }
  .ghost {
    font-size: 1.1rem;
    padding: 16px 24px;
    border-radius: 20px;
    border: 2px solid #2c303b;
    background: none;
    color: inherit;
  }
</style>
