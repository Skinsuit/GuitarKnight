<script>
  import { library } from './songs/library.js';
  import { loadMySongs, saveMySongs } from './songs/store.js';
  import { songToText, levelCount, stars } from './songs/format.js';
  import { songWorkout } from './songs/workout.js';
  import { session, barreStage } from './prefs.svelte.js';
  import { emptyProgress, awardPart } from './rewards/builds.js';
  import Lesson from './Lesson.svelte';
  import SongPlay from './SongPlay.svelte';
  import SongEditor from './SongEditor.svelte';
  import SongImport from './SongImport.svelte';

  let mine = $state(loadMySongs());
  let view = $state({ name: 'list' }); // list | play | learn | learned | edit | import
  let query = $state('');
  let tag = $state(null);

  const all = $derived([...mine.map((s) => ({ ...s, mine: true })), ...library]);
  const tags = [...new Set(library.flatMap((s) => s.tags))].sort();
  const shown = $derived(all.filter((s) =>
    (!tag || s.tags.includes(tag)) &&
    (!query || `${s.title} ${s.artist}`.toLowerCase().includes(query.toLowerCase()))));

  function save(song, replaceId) {
    const i = mine.findIndex((s) => s.id === (replaceId ?? song.id));
    if (i >= 0) mine[i] = song; else mine.unshift(song);
    saveMySongs($state.snapshot(mine));
    view = { name: 'play', song: { ...song, mine: true } };
  }
  function remove(id) {
    mine = mine.filter((s) => s.id !== id);
    saveMySongs($state.snapshot(mine));
    view = { name: 'list' };
  }
  // "Learn it": a practice lesson built from this song's own chords and changes.
  function learn(song, level) {
    view = { name: 'learn', song, level, ...songWorkout(song, level, barreStage()) };
  }
  // The first time a song level is learned it earns a part for the player's build, like a quest lesson.
  function learned() {
    const { song, level } = view;
    const p = session.profile;
    let part = false;
    if (p) {
      p.progress ??= emptyProgress();
      p.progress.songs ??= {};
      const key = `${song.id}@${level}`;
      part = !p.progress.songs[key];
      p.progress.songs[key] = Date.now();
      if (part) awardPart(p.progress);
    }
    view = { name: 'learned', song, level, part };
  }
  function edit(song) {
    view = song.mine
      ? { name: 'edit', text: songToText(song), id: song.id }
      : { name: 'edit', text: songToText(song), id: null, copyOf: song.title };
  }
</script>

{#if view.name === 'play'}
  {#key view.song}
    <SongPlay song={view.song} initialLevel={view.level ?? 0} onback={() => (view = { name: 'list' })} onedit={() => edit(view.song)} onlearn={(level) => learn(view.song, level)} />
  {/key}
{:else if view.name === 'learn'}
  <Lesson title="🎯 {view.title}" subtitle="Song workout" steps={view.steps} backLabel="Song"
    onfinish={learned} onexit={() => (view = { name: 'play', song: view.song, level: view.level })} />
{:else if view.name === 'learned'}
  <div class="learned">
    <h2>🎉 You learned {view.song.title}{view.level ? ` ${stars(view.level)}` : ''}!</h2>
    {#if view.part}<p class="big">+1 part for your build!</p>{:else}<p>Great practice!</p>{/if}
    {#if view.level + 1 < levelCount(view.song)}
      <button class="add next" onclick={() => learn(view.song, view.level + 1)}>Next level: {stars(view.level + 1)} {view.song.levels[view.level].name} →</button>
    {/if}
    <button class="add" onclick={() => (view = { name: 'play', song: view.song, level: view.level })}>Back to the song</button>
  </div>
{:else if view.name === 'edit'}
  <SongEditor text={view.text} id={view.id} copyOf={view.copyOf}
    onsave={save} ondelete={remove} oncancel={() => (view = { name: 'list' })} />
{:else if view.name === 'import'}
  <SongImport onimport={(text) => (view = { name: 'edit', text, id: null })} oncancel={() => (view = { name: 'list' })} />
{:else}
  <div class="head">
    <h2>Songs <small>{all.length}</small></h2>
    <button class="add" onclick={() => (view = { name: 'import' })}>⬇ Import</button>
    <button class="add" onclick={() => (view = { name: 'edit', text: 'title: My new song\nkey: G\ntempo: 90\ntime: 4/4\nstrum: Folk\n\nVerse: G C G D\nChorus: C G D G', id: null })}>＋ New</button>
  </div>
  <input class="search" placeholder="Search songs…" bind:value={query} />
  <div class="tags">
    <button class:sel={!tag} onclick={() => (tag = null)}>All</button>
    {#each tags as t}<button class:sel={tag === t} onclick={() => (tag = tag === t ? null : t)}>{t}</button>{/each}
  </div>
  <div class="list">
    {#each shown as s (s.id + (s.mine ? '-m' : ''))}
      <button class="song" onclick={() => (view = { name: 'play', song: s })}>
        <b>{s.title}{#if levelCount(s) > 1}<em class="lv">{stars(levelCount(s) - 1)}</em>{/if}{#if s.sections.some((x) => x.melody)}<em class="mel">♪ melody</em>{/if}{#if s.mine}<em>mine</em>{/if}</b>
        <span>{s.artist}</span>
        <span class="meta">{s.key} · {s.timeSig}/4 · {s.tempo} BPM · {[...new Set(s.sections.flatMap((x) => x.bars.flat()))].join(' ')}</span>
      </button>
    {:else}
      <p class="empty">No songs match.</p>
    {/each}
  </div>
{/if}

<style>
  .head { display:flex; align-items:center; gap:10px; }
  h2 { flex:1; margin:8px 0; }
  h2 small { opacity:.5; font-weight:400; }
  .add { background:#2c303b; border:none; color:inherit; padding:12px 16px; border-radius:12px; font-size:1rem; }
  .search { width:100%; box-sizing:border-box; padding:14px; border-radius:12px; border:none; background:#1f222b; color:inherit; font-size:1.1rem; margin:10px 0; }
  .tags { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:14px; }
  .tags button { padding:8px 14px; border-radius:999px; border:2px solid #2c303b; background:none; color:inherit; }
  .tags button.sel { border-color:#f2c14e; color:#f2c14e; }
  .list { display:grid; grid-template-columns:repeat(auto-fill,minmax(260px,1fr)); gap:12px; }
  .song { background:#1f222b; border:none; color:inherit; padding:16px; border-radius:16px; text-align:left; display:flex; flex-direction:column; gap:4px; font-size:1.1rem; }
  .song span { opacity:.65; font-size:.9rem; }
  .song .meta { opacity:.45; font-size:.8rem; }
  em { font-style:normal; font-size:.7rem; background:#2e86ab; padding:2px 8px; border-radius:999px; margin-left:8px; vertical-align:middle; }
  em.mel { background:#3bb273; }
  em.lv { background:none; border:1px solid #f2c14e; color:#f2c14e; letter-spacing:1px; }
  .learned { display:flex; flex-direction:column; align-items:center; gap:12px; text-align:center; padding:20px; }
  .big { font-size:1.6rem; font-weight:900; margin:0; color:#f2c14e; }
  .add.next { background:#3bb273; color:#fff; font-weight:800; }
  .empty { opacity:.6; }
</style>
