<script>
  import { onDestroy } from 'svelte';
  let { onminute } = $props();

  let bpm = $state(80);
  let beatsPerBar = 4;
  let playing = $state(false);
  let beat = $state(-1);
  const patterns = {
    'All downs': ['D','D','D','D'],
    'Down-up': ['D','U','D','U','D','U','D','U'],
    'D-DU-UDU': ['D','','D','U','','U','D','U']
  };
  let pattern = $state('All downs');
  let slots = $derived(patterns[pattern]);
  let slot = $state(-1);

  let hearStrums = $state(true);
  // Open E minor, low to high strings
  const EM = [82.41, 123.47, 164.81, 196.0, 246.94, 329.63];

  function strum(time, dir) {
    const notes = dir === 'D' ? EM : [...EM].reverse().slice(0, 4); // upstrokes hit mostly top strings
    const vol = dir === 'D' ? 0.12 : 0.08;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 2200;
    lp.connect(ctx.destination);
    notes.forEach((f, i) => {
      const t = time + i * 0.012;             // stagger = the feel of a strum
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
      o.connect(g).connect(lp);
      o.start(t); o.stop(t + 1);
    });
  }

  let ctx, timer, nextTime = 0, step = 0, elapsed = 0, lastMinute = 0;

  function click(time, accent) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = accent ? 1500 : 1000;
    g.gain.setValueAtTime(0.6, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
    o.connect(g).connect(ctx.destination);
    o.start(time); o.stop(time + 0.06);
  }

  function scheduler() {
    const subdiv = slots.length / beatsPerBar;          // 1 or 2 slots per beat
    const stepDur = 60 / bpm / subdiv;
    while (nextTime < ctx.currentTime + 0.1) {
      const s = step % slots.length;
      const isBeat = s % subdiv === 0;
      if (isBeat) click(nextTime, s === 0);
      if (hearStrums && slots[s]) strum(nextTime, slots[s]);
      const delay = Math.max(0, (nextTime - ctx.currentTime) * 1000);
      setTimeout(() => { slot = s; if (isBeat) beat = s / subdiv; }, delay);
      nextTime += stepDur; step++; elapsed += stepDur;
    }
    if (elapsed - lastMinute >= 60) { lastMinute += 60; onminute?.(); }
  }

  function start() {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    step = 0; nextTime = ctx.currentTime + 0.1;
    timer = setInterval(scheduler, 25);
    playing = true;
  }
  function stop() { clearInterval(timer); playing = false; beat = -1; slot = -1; }
  onDestroy(stop);
</script>

<section>
  <div class="dots">
    {#each Array(beatsPerBar) as _, i}
      <div class="dot" class:on={beat === i} class:accent={i === 0}>{i + 1}</div>
    {/each}
  </div>

  <div class="strums">
    {#each slots as s, i}
      <div class="arrow" class:on={slot === i} class:rest={!s}>{s === 'D' ? '↓' : s === 'U' ? '↑' : '·'}</div>
    {/each}
  </div>

  <div class="tempo">
    <button onclick={() => (bpm = Math.max(40, bpm - 5))}>−</button>
    <div><b>{bpm}</b><small>BPM</small></div>
    <button onclick={() => (bpm = Math.min(200, bpm + 5))}>+</button>
  </div>
  <input type="range" min="40" max="200" bind:value={bpm} />

  <div class="patterns">
    {#each Object.keys(patterns) as name}
      <button class:sel={pattern === name} onclick={() => (pattern = name)}>{name}</button>
    {/each}
  </div>

  <label class="toggle">
    <input type="checkbox" bind:checked={hearStrums} />
    <span class="track"><span class="knob"></span></span>
    <span>Hear the strums {hearStrums ? '(on)' : '(off — your turn!)'}</span>
  </label>

  <button class="go" class:stop={playing} onclick={playing ? stop : start}>{playing ? 'Stop' : 'Start'}</button>
</section>

<style>
  section { display:flex; flex-direction:column; align-items:center; gap:22px; }
  .dots { display:flex; gap:18px; }
  .dot { width:64px; height:64px; border-radius:50%; background:#2c303b; display:grid; place-items:center; font-size:1.4rem; font-weight:700; transition: transform .05s; }
  .dot.on { background:#f2c14e; color:#14161c; transform:scale(1.2); }
  .dot.accent.on { background:#e4572e; color:#fff; }
  .strums { display:flex; gap:8px; }
  .arrow { width:48px; height:64px; border-radius:12px; background:#1f222b; display:grid; place-items:center; font-size:2rem; }
  .arrow.rest { opacity:.4; }
  .arrow.on { background:#f2c14e; color:#14161c; }
  .tempo { display:flex; align-items:center; gap:24px; }
  .tempo div { display:flex; flex-direction:column; align-items:center; font-size:3rem; line-height:1; }
  .tempo small { font-size:.9rem; opacity:.7; }
  .tempo button { width:64px; height:64px; border-radius:50%; font-size:2rem; border:none; background:#2c303b; color:inherit; }
  input[type=range] { width:min(500px, 90%); }
  .patterns { display:flex; gap:10px; flex-wrap:wrap; justify-content:center; }
  .patterns button { padding:12px 18px; border-radius:12px; border:2px solid #2c303b; background:none; color:inherit; font-size:1rem; }
  .patterns button.sel { border-color:#f2c14e; color:#f2c14e; }
  .toggle { display:flex; align-items:center; gap:12px; font-size:1.1rem; cursor:pointer; }
  .toggle input { display:none; }
  .track { width:60px; height:34px; border-radius:999px; background:#2c303b; position:relative; transition:background .2s; }
  .knob { position:absolute; top:4px; left:4px; width:26px; height:26px; border-radius:50%; background:#f3f1ea; transition:left .2s; }
  .toggle input:checked + .track { background:#3bb273; }
  .toggle input:checked + .track .knob { left:30px; }
  .go { font-size:1.6rem; font-weight:800; padding:18px 64px; border-radius:20px; border:none; background:#3bb273; color:#fff; }
  .go.stop { background:#e4572e; }
</style>
