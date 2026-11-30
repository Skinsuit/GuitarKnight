<script>
  import { load, save } from './store.js';
  import ProfilePicker from './ProfilePicker.svelte';
  import Metronome from './Metronome.svelte';
  import Tuner from './Tuner.svelte';
  import Songs from './Songs.svelte';
  import Echo from './Echo.svelte';
  import Quest from './Quest.svelte';
  import Trophies from './Trophies.svelte';
  import { session } from './prefs.svelte.js';

  let profiles = $state(load() ?? [
    { id: 1, name: 'Player 1', color: '#e4572e', minutes: 0 },
    { id: 2, name: 'Player 2', color: '#2e86ab', minutes: 0 }
  ]);
  let current = $state(null);
  let tab = $state('quest');

  $effect(() => save($state.snapshot(profiles)));

  function addMinute() { current.minutes += 1; }

  // Fit the whole app to the screen. It is laid out for a screen about 480–960 px wide:
  // bigger screens (tablets in landscape, monitors, TVs) scale everything up, small phones scale it down.
  let zoom = $state(1);
  function fit() {
    const w = window.innerWidth, h = window.innerHeight;
    zoom = w < 480 ? Math.max(0.6, w / 480) : Math.max(1, Math.min(w / 960, h / 720, 2.5));
  }
  fit();
</script>

<svelte:window onresize={fit} />

<main style="zoom:{zoom}; --zoom:{zoom}">
  {#if current}
    <header>
      <button class="back" onclick={() => (current = null)}>← Switch player</button>
      <span class="who" style="background:{current.color}">{current.avatar ?? '🎸'} {current.name}</span>
    </header>
    <nav>
      <button class:sel={tab === 'quest'} onclick={() => (tab = 'quest')}>🗺️ Quest</button>
      <button class:sel={tab === 'tuner'} onclick={() => (tab = 'tuner')}>🎚️ Tuner</button>
      <button class:sel={tab === 'rhythm'} onclick={() => (tab = 'rhythm')}>🥁 Rhythm</button>
      <button class:sel={tab === 'songs'} onclick={() => (tab = 'songs')}>🎵 Songs</button>
      <button class:sel={tab === 'echo'} onclick={() => (tab = 'echo')}>👂 Echo</button>
      <button class:sel={tab === 'trophies'} onclick={() => (tab = 'trophies')}>🏆 Trophies</button>
    </nav>
    {#if tab === 'quest'}{#key current.id}<Quest profile={current} />{/key}{:else if tab === 'tuner'}<Tuner />{:else if tab === 'rhythm'}<Metronome onminute={addMinute} />{:else if tab === 'songs'}<Songs />{:else if tab === 'trophies'}{#key current.id}<Trophies profile={current} />{/key}{:else}<Echo />{/if}
    <p class="stat">Practice time: <b>{current.minutes}</b> min</p>
  {:else}
    <ProfilePicker bind:profiles onpick={(p) => { current = p; session.profile = p; }} />
  {/if}
</main>

<style>
  :global(body) { margin:0; font-family: system-ui, sans-serif; background:#14161c; color:#f3f1ea; }
  main { max-width: 1040px; margin: 0 auto; padding: 24px; min-height: calc(100vh / var(--zoom, 1)); box-sizing: border-box; }
  @media (max-width: 620px) {
    main { padding: 12px; }
    header { margin-bottom: 12px; }
    nav { gap: 6px; margin-bottom: 14px; }
    nav button { padding: 8px 10px; font-size: .95rem; border-radius: 12px; }
  }
  header { display:flex; justify-content:space-between; align-items:center; margin-bottom: 24px; }
  .back { background:none; border:1px solid #444; color:inherit; padding:12px 18px; border-radius:12px; font-size:1rem; }
  .who { padding:10px 18px; border-radius:999px; font-weight:700; }
  nav { display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-bottom:24px; }
  nav button { padding:12px 22px; border-radius:14px; border:2px solid #2c303b; background:none; color:inherit; font-size:1.1rem; }
  nav button.sel { border-color:#f2c14e; background:#f2c14e22; }
  .stat { text-align:center; opacity:.8; font-size:1.1rem; }
</style>
