<script lang="ts">
  // The Songs tab: the song list (built-in and the player's own), and the screens reached from it:
  // play, practice room, edit, import.
  import { library } from '../../content/songs';
  import { loadMySongs, saveMySongs } from '../../storage/mySongs';
  import { songToText, levelCount, stars } from '../../music/songFormat';
  import { session } from '../../app/session.svelte.js';
  import type { Song } from '../../music/types';
  import { emptyProgress } from '../../storage/saveData';
  import SongRoom from './SongRoom.svelte';
  import SongPlay from './SongPlay.svelte';
  import SongEditor from './SongEditor.svelte';
  import SongImport from './SongImport.svelte';

  let mine = $state(loadMySongs());
  type View =
    | { name: 'list' }
    | { name: 'play'; song: Song; level?: number }
    | { name: 'room'; song: Song }
    | { name: 'edit'; text: string; id: string | null; copyOf?: string }
    | { name: 'import' };
  let view = $state<View>({ name: 'list' });
  let query = $state('');
  let tag = $state<string | null>(null);

  const all = $derived([...mine.map((s) => ({ ...s, mine: true })), ...library]);
  const tags = [...new Set(library.flatMap((s) => s.tags))].sort();
  const shown = $derived(
    all.filter(
      (s) =>
        (!tag || s.tags.includes(tag)) &&
        (!query || `${s.title} ${s.artist}`.toLowerCase().includes(query.toLowerCase()))
    )
  );

  function save(song: Song, replaceId?: string | null) {
    const i = mine.findIndex((s) => s.id === (replaceId ?? song.id));
    if (i >= 0) mine[i] = song;
    else mine.unshift(song);
    saveMySongs($state.snapshot(mine));
    view = { name: 'play', song: { ...song, mine: true } };
  }
  function remove(id: string) {
    mine = mine.filter((s) => s.id !== id);
    saveMySongs($state.snapshot(mine));
    view = { name: 'list' };
  }
  // The song's practice room: challenges that build the song's character.
  function room(song: Song) {
    if (!session.profile) return;
    session.profile.progress ??= emptyProgress();
    view = { name: 'room', song };
  }
  function edit(song: Song) {
    view = song.mine
      ? { name: 'edit', text: songToText(song), id: song.id }
      : { name: 'edit', text: songToText(song), id: null, copyOf: song.title };
  }
</script>

{#if view.name === 'play'}
  {@const song = view.song}
  {#key song}
    <SongPlay
      {song}
      initialLevel={view.level ?? 0}
      onback={() => (view = { name: 'list' })}
      onedit={() => edit(song)}
      onroom={() => room(song)}
    />
  {/key}
{:else if view.name === 'room' && session.profile}
  {@const song = view.song}
  {#key song}
    <SongRoom {song} profile={session.profile} onback={() => (view = { name: 'play', song })} />
  {/key}
{:else if view.name === 'edit'}
  <SongEditor
    text={view.text}
    id={view.id}
    copyOf={view.copyOf}
    onsave={save}
    ondelete={remove}
    oncancel={() => (view = { name: 'list' })}
  />
{:else if view.name === 'import'}
  <SongImport
    onimport={(text) => (view = { name: 'edit', text, id: null })}
    oncancel={() => (view = { name: 'list' })}
  />
{:else}
  <div class="head">
    <h2>Songs <small>{all.length}</small></h2>
    <button class="add" onclick={() => (view = { name: 'import' })}>⬇ Import</button>
    <button
      class="add"
      onclick={() =>
        (view = {
          name: 'edit',
          text: 'title: My new song\nkey: G\ntempo: 90\ntime: 4/4\nstrum: Folk\n\nVerse: G C G D\nChorus: C G D G',
          id: null
        })}
    >
      ＋ New
    </button>
  </div>
  <input class="search" placeholder="Search songs…" bind:value={query} />
  <div class="tags">
    <button class:sel={!tag} onclick={() => (tag = null)}>All</button>
    {#each tags as t}<button class:sel={tag === t} onclick={() => (tag = tag === t ? null : t)}>{t}</button>{/each}
  </div>
  <div class="list">
    {#each shown as s (s.id + (s.mine ? '-m' : ''))}
      <button class="song" onclick={() => (view = { name: 'play', song: s })}>
        <b>
          {s.title}{#if levelCount(s) > 1}<em class="lv">
              {stars(levelCount(s) - 1)}
            </em>{/if}{#if s.sections.some((x) => x.melody)}<em class="mel">♪ melody</em>{/if}{#if s.mine}<em>
              mine
            </em>{/if}
        </b>
        <span>{s.artist}</span>
        <span class="meta">
          {s.key} · {s.timeSig}/4 · {s.tempo} BPM · {[...new Set(s.sections.flatMap((x) => x.bars.flat()))].join(' ')}
        </span>
      </button>
    {:else}
      <p class="empty">No songs match.</p>
    {/each}
  </div>
{/if}

<style>
  .head {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  h2 {
    flex: 1;
    margin: 8px 0;
  }
  h2 small {
    opacity: 0.5;
    font-weight: 400;
  }
  .add {
    background: #2c303b;
    border: none;
    color: inherit;
    padding: 12px 16px;
    border-radius: 12px;
    font-size: 1rem;
  }
  .search {
    width: 100%;
    box-sizing: border-box;
    padding: 14px;
    border-radius: 12px;
    border: none;
    background: #1f222b;
    color: inherit;
    font-size: 1.1rem;
    margin: 10px 0;
  }
  .tags {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 14px;
  }
  .tags button {
    padding: 8px 14px;
    border-radius: 999px;
    border: 2px solid #2c303b;
    background: none;
    color: inherit;
  }
  .tags button.sel {
    border-color: #f2c14e;
    color: #f2c14e;
  }
  .list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 12px;
  }
  .song {
    background: #1f222b;
    border: none;
    color: inherit;
    padding: 16px;
    border-radius: 16px;
    text-align: left;
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 1.1rem;
  }
  .song span {
    opacity: 0.65;
    font-size: 0.9rem;
  }
  .song .meta {
    opacity: 0.45;
    font-size: 0.8rem;
  }
  em {
    font-style: normal;
    font-size: 0.7rem;
    background: #2e86ab;
    padding: 2px 8px;
    border-radius: 999px;
    margin-left: 8px;
    vertical-align: middle;
  }
  em.mel {
    background: #3bb273;
  }
  em.lv {
    background: none;
    border: 1px solid #f2c14e;
    color: #f2c14e;
    letter-spacing: 1px;
  }
  .empty {
    opacity: 0.6;
  }
</style>
