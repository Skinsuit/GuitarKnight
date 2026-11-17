<script>
  // Runs one lesson (or a unit test): a list of steps, each checked off with "I nailed it".
  import { library } from './songs/library.js';
  import Tuner from './Tuner.svelte';
  import Metronome from './Metronome.svelte';
  import ChangeDrill from './ChangeDrill.svelte';
  import Echo from './Echo.svelte';
  import SongPlay from './SongPlay.svelte';
  import BarreGym from './BarreGym.svelte';

  let { title, subtitle, steps, isTest = false, backLabel = 'Quest', onfinish, onskip, onexit } = $props();
  let i = $state(0);
  let done = $state(steps.map(() => false));
  let echoReached = $state(false);

  const step = $derived(steps[i]);
  const song = $derived(step.type === 'song' ? step.songObj ?? library.find((s) => s.title === step.song) : null);
  const allDone = $derived(done.every(Boolean));

  function nail() {
    done[i] = true;
    echoReached = false;
    const next = done.findIndex((d) => !d);
    if (next === -1) onfinish();
    else i = next;
  }
  function go(k) { i = k; echoReached = false; }
</script>

<div class="top">
  <button class="ghost" onclick={onexit}>← {backLabel}</button>
  <div class="ttl"><small>{subtitle}</small><h2>{title}</h2></div>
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
      <div class="tip"><h3>💡 {step.title}</h3><p>{step.text}</p></div>
    {:else if step.type === 'tune'}
      <Tuner />
    {:else if step.type === 'rhythm'}
      <Metronome preset={{ timeSig: step.timeSig ?? 4, pattern: step.pattern, bpm: step.bpm, chord: step.chord }} />
    {:else if step.type === 'change'}
      <ChangeDrill chords={step.chords} bpm={step.bpm} beats={step.beats} />
    {:else if step.type === 'echo'}
      <Echo presetLevel={step.level} goal={step.goal} onperfect={(n) => { if (n >= step.goal) echoReached = true; }} />
    {:else if step.type === 'song' && song}
      <SongPlay {song} initialMode={step.mode} initialTempo={step.bpm} initialLoop={step.loop ?? null} initialLevel={step.level ?? 0} />
    {:else if step.type === 'gym'}
      <BarreGym fret={step.fret} strings={step.strings} squeezes={step.squeezes} hold={step.hold} />
    {:else}
      <p>Song “{step.song}” not found.</p>
    {/if}
  {/key}
</div>

<div class="foot">
  {#if step.type === 'echo' && echoReached}<p class="yay">Goal reached! 🎉</p>{/if}
  <button class="nail" onclick={nail}>
    {step.type === 'tip' ? 'Got it 👍' : step.type === 'tune' ? 'All tuned ✓' : 'I nailed it! ✓'}
  </button>
</div>

<style>
  .top { display:flex; align-items:center; gap:8px 12px; flex-wrap:wrap; }
  .ttl { flex:1 1 200px; } .ttl small { opacity:.6; } h2 { margin:0; }
  .ghost { background:none; border:1px solid #444; color:inherit; padding:10px 14px; border-radius:12px; font-size:.95rem; }
  .stepper { display:flex; gap:6px; flex-wrap:wrap; margin:14px 0; }
  .stepper button { display:flex; align-items:center; gap:8px; background:#1f222b; border:2px solid transparent; color:inherit; border-radius:999px; padding:6px 12px 6px 6px; font-size:.9rem; }
  .stepper span { width:24px; height:24px; border-radius:50%; background:#2c303b; display:grid; place-items:center; font-weight:800; font-size:.8rem; }
  .stepper .cur { border-color:#f2c14e; }
  .stepper .ok span { background:#3bb273; }
  .goal { background:#f2c14e22; border-left:4px solid #f2c14e; padding:10px 14px; border-radius:8px; font-weight:700; }
  .tip { background:#1f222b; border-radius:16px; padding:20px; font-size:1.15rem; line-height:1.5; max-width:680px; margin:0 auto; }
  .tip h3 { margin-top:0; }
  .foot { display:flex; flex-direction:column; align-items:center; gap:6px; margin:22px 0 8px; }
  .yay { color:#3bb273; font-weight:800; margin:0; }
  .nail { font-size:1.4rem; font-weight:900; padding:16px 48px; border-radius:20px; border:none; background:#f2c14e; color:#14161c; }
</style>
