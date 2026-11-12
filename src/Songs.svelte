<script>
  import { onDestroy } from 'svelte';
  import { songs } from './songs/index.js';
  import { chord as getChord } from './audio/chords.js';
  import { SongPlayer } from './audio/player.js';
  import ChordDiagram from './ChordDiagram.svelte';

  let song = $state(null);
  let tempo = $state(70);
  let loop = $state(null);        // section index, or null = whole song
  let byEar = $state(false);      // hide chord names
  let mix = $state({ drums: true, bass: true, guitar: true, click: false });
  let playing = $state(false);
  let pos = $state(null);         // latest step info from the player
  let player;

  function open(s) { song = s; tempo = s.practiceTempo; loop = null; pos = null; }

  function play() {
    player = new SongPlayer(song, {
      getTempo: () => tempo,
      getMix: () => mix,
      getLoop: () => loop,
      onStep: (info) => (pos = info),
      onEnd: () => { playing = false; pos = null; }
    });
    player.start();
    playing = true;
  }
  function stop() { player?.stop(); playing = false; pos = null; }
  function toggleLoop(i) { loop = loop === i ? null : i; if (playing) { stop(); play(); } }
  onDestroy(stop);

  const current = $derived(pos?.chord ?? (song ? getChord(song.sections[loop ?? 0].bars[0]) : null));
  const label = (name) => (byEar ? '?' : name);
</script>

{#if !song}
  <h2>Songs</h2>
  <div class="list">
    {#each songs as s}
      <button class="song" onclick={() => open(s)}>
        <b>{s.title}</b><span>{s.artist} · {s.key}</span>
      </button>
    {/each}
  </div>
{:else}
  <div class="top">
    <button class="ghost" onclick={() => { stop(); song = null; }}>← Songs</button>
    <h2>{song.title} <small>{song.artist}</small></h2>
  </div>

  <div class="stage">
    <div class="now">
      {#if pos?.countIn}
        <div class="count">{pos.beat + 1}</div>
        <p>Get ready…</p>
      {:else}
        <div class="big">{label(current.name)}</div>
        {#if !byEar}<ChordDiagram chord={current} size={130} />{/if}
      {/if}
    </div>
    <div class="side">
      <p class="lbl">Next</p>
      <div class="next">{pos?.nextChord ? label(pos.nextChord.name) : '—'}</div>
      <p class="lbl">Strum</p>
      <div class="strum">
        {#each song.strum as d, i}
          <span class:on={playing && !pos?.countIn && pos?.step === i} class:rest={!d}>{d === 'D' ? '↓' : d === 'U' ? '↑' : '·'}</span>
        {/each}
      </div>
      <div class="beats">
        {#each [0, 1, 2, 3] as b}<span class:on={playing && pos?.beat === b}>{b + 1}</span>{/each}
      </div>
    </div>
  </div>

  <div class="sections">
    {#each song.sections as s, i}
      <div class="sec" class:active={pos?.section === i} class:looped={loop === i}>
        <div class="sechead">
          <b>{s.name}</b>{#if s.repeat > 1}<small> ×{s.repeat}</small>{/if}
          <button class="loopbtn" onclick={() => toggleLoop(i)}>{loop === i ? '🔁 Looping' : 'Loop'}</button>
        </div>
        <div class="bars">
          {#each s.bars as c, b}
            <span class:hit={pos?.section === i && pos?.bar === b}>{label(c)}</span>
          {/each}
        </div>
      </div>
    {/each}
  </div>

  <div class="controls">
    <div class="tempo">
      <button onclick={() => (tempo = Math.max(40, tempo - 5))}>−</button>
      <div><b>{tempo}</b><small>BPM (song: {song.tempo})</small></div>
      <button onclick={() => (tempo = Math.min(160, tempo + 5))}>+</button>
    </div>

    <div class="toggles">
      {#each [['drums', '🥁 Drums'], ['bass', '🎸 Bass'], ['guitar', '🎶 Strums'], ['click', '⏱ Click']] as [k, t]}
        <button class:sel={mix[k]} onclick={() => (mix[k] = !mix[k])}>{t}</button>
      {/each}
      <button class:sel={byEar} onclick={() => (byEar = !byEar)}>👂 By ear</button>
    </div>

    <button class="go" class:stop={playing} onclick={playing ? stop : play}>{playing ? 'Stop' : '▶ Play'}</button>
  </div>
{/if}

<style>
  h2 { text-align:center; margin: 8px 0 20px; }
  h2 small { opacity:.6; font-weight:400; font-size:1rem; }
  .list { display:grid; gap:14px; }
  .song { background:#1f222b; border:none; color:inherit; padding:20px; border-radius:18px; text-align:left; display:flex; flex-direction:column; gap:4px; font-size:1.2rem; }
  .song span { opacity:.6; font-size:.95rem; }
  .top { display:flex; align-items:center; gap:16px; }
  .top h2 { flex:1; text-align:left; margin:0; }
  .ghost { background:none; border:1px solid #444; color:inherit; padding:10px 16px; border-radius:12px; font-size:1rem; }
  .stage { display:flex; gap:24px; justify-content:center; align-items:center; margin:20px 0; flex-wrap:wrap; }
  .now { display:flex; align-items:center; gap:16px; min-width:300px; justify-content:center; }
  .big { font-size:6rem; font-weight:900; color:#f2c14e; min-width:2.5ch; text-align:center; }
  .count { font-size:6rem; font-weight:900; color:#e4572e; }
  .side { display:flex; flex-direction:column; gap:6px; align-items:center; }
  .lbl { margin:6px 0 0; opacity:.6; font-size:.85rem; text-transform:uppercase; letter-spacing:.1em; }
  .next { font-size:2.4rem; font-weight:800; opacity:.8; }
  .strum, .beats { display:flex; gap:5px; }
  .strum span { width:32px; height:42px; border-radius:8px; background:#1f222b; display:grid; place-items:center; font-size:1.4rem; }
  .strum span.rest { opacity:.4; }
  .strum span.on { background:#f2c14e; color:#14161c; opacity:1; }
  .beats span { width:32px; height:32px; border-radius:50%; background:#2c303b; display:grid; place-items:center; font-weight:700; }
  .beats span.on { background:#e4572e; }
  .sections { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:12px; }
  .sec { background:#1f222b; border-radius:14px; padding:12px; border:2px solid transparent; }
  .sec.active { border-color:#f2c14e; }
  .sec.looped { background:#2e86ab33; }
  .sechead { display:flex; align-items:center; gap:6px; }
  .sechead small { opacity:.6; }
  .loopbtn { margin-left:auto; background:#2c303b; border:none; color:inherit; padding:6px 10px; border-radius:8px; }
  .bars { display:flex; gap:6px; margin-top:8px; }
  .bars span { flex:1; text-align:center; padding:8px 0; border-radius:8px; background:#14161c; font-weight:700; }
  .bars span.hit { background:#f2c14e; color:#14161c; }
  .controls { display:flex; flex-direction:column; align-items:center; gap:16px; margin-top:22px; }
  .tempo { display:flex; align-items:center; gap:20px; }
  .tempo div { display:flex; flex-direction:column; align-items:center; font-size:2.4rem; line-height:1; }
  .tempo small { font-size:.8rem; opacity:.6; }
  .tempo button { width:56px; height:56px; border-radius:50%; font-size:1.8rem; border:none; background:#2c303b; color:inherit; }
  .toggles { display:flex; gap:8px; flex-wrap:wrap; justify-content:center; }
  .toggles button { padding:10px 14px; border-radius:12px; border:2px solid #2c303b; background:none; color:inherit; font-size:1rem; opacity:.6; }
  .toggles button.sel { border-color:#3bb273; opacity:1; }
  .go { font-size:1.5rem; font-weight:800; padding:16px 56px; border-radius:20px; border:none; background:#3bb273; color:#fff; }
  .go.stop { background:#e4572e; }
</style>
