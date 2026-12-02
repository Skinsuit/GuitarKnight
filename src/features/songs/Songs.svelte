<script lang="ts">
  // The Songs tab: the song list (built-in and the player's own), and the screens reached from it:
  // play, practice room, edit, import. The list sorts (A–Z, by world, by difficulty, recently played)
  // and filters (theme, ready for you, uses a skill being learned now); see learning/songLibrary.ts.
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
  import { WORLDS } from '../../content/curriculum';
  import { infoFor, skillOf, worldAt } from '../../content/skillMap';
  import { THEMES, learningNow, readiness, sortSongs, type SongSort } from '../../learning/songLibrary';

  let mine = $state(loadMySongs());
  type View =
    | { name: 'list' }
    | { name: 'play'; song: Song; level?: number }
    | { name: 'room'; song: Song }
    | { name: 'edit'; text: string; id: string | null; copyOf?: string }
    | { name: 'import' };
  let view = $state<View>({ name: 'list' });
  let query = $state('');
  let theme = $state<string | null>(null);
  let sort = $state<SongSort>('az');
  let readyOnly = $state(false);
  let uses = $state<string | null>(null); // a skill being learned now

  const SORTS: [SongSort, string][] = [
    ['az', 'A–Z'],
    ['world', '🗺️ World'],
    ['stars', '★ Easiest first'],
    ['recent', '🕘 Recent']
  ];
  const progress = $derived(session.profile?.progress);
  const learning = $derived(learningNow(progress).slice(0, 6));
  const all = $derived([...mine.map((s) => ({ ...s, mine: true })), ...library]);
  const shown = $derived(
    sortSongs(
      all.filter((s) => {
        const info = infoFor(s);
        return (
          (!theme || info.themes.includes(theme)) &&
          (!readyOnly || readiness(info, progress).level === 'ready') &&
          (!uses || info.skills.includes(uses)) &&
          (!query || `${s.title} ${s.artist}`.toLowerCase().includes(query.toLowerCase()))
        );
      }),
      sort,
      infoFor,
      progress?.played
    )
  );
  /** The world heading a song sits under when sorted by world. */
  const groupOf = (s: Song) => {
    const w = infoFor(s).world;
    return w == null ? '🎒 Free play' : `${WORLDS[worldAt(w)].emoji} ${WORLDS[worldAt(w)].name}`;
  };
  const stars5 = (n: number) => '★'.repeat(n) + '☆'.repeat(5 - n);
  const readyBadge = (s: Song) => {
    const r = readiness(infoFor(s), progress);
    return r.level === 'ready'
      ? '✅ Ready for you'
      : r.level === 'almost'
        ? `🔸 Almost: ${skillOf(r.missing[0]).name}`
        : '';
  };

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
  <div class="tags sorts" aria-label="Sort">
    <span class="lbl">Sort</span>
    {#each SORTS as [k, label]}<button class:sel={sort === k} onclick={() => (sort = k)}>{label}</button>{/each}
  </div>
  <div class="tags" aria-label="Filter">
    <button
      class:sel={!theme && !readyOnly && !uses}
      onclick={() => ((theme = null), (readyOnly = false), (uses = null))}
    >
      All
    </button>
    <button class="ready" class:sel={readyOnly} onclick={() => (readyOnly = !readyOnly)}>✅ Ready for you</button>
    {#each THEMES as t}<button class:sel={theme === t.id} onclick={() => (theme = theme === t.id ? null : t.id)}>
        {t.emoji}
        {t.label}
      </button>{/each}
  </div>
  {#if learning.length}
    <div class="tags" aria-label="Uses a skill you are learning">
      <span class="lbl">Uses what you're learning</span>
      {#each learning as id}<button class:sel={uses === id} onclick={() => (uses = uses === id ? null : id)}>
          {skillOf(id).name}
        </button>{/each}
    </div>
  {/if}
  <div class="list">
    {#each shown as s, i (s.id + (s.mine ? '-m' : ''))}
      {#if sort === 'world' && groupOf(s) !== (i > 0 ? groupOf(shown[i - 1]) : '')}
        <h3 class="group">{groupOf(s)}</h3>
      {/if}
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
        <span class="info">
          <span class="stars" title="Difficulty">{stars5(infoFor(s).stars)}</span>
          {#if readyBadge(s)}<span class="badge">{readyBadge(s)}</span>{/if}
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
  .sorts {
    align-items: center;
  }
  .lbl {
    opacity: 0.6;
    font-size: 0.85rem;
    margin-right: 2px;
    align-self: center;
  }
  .tags .ready.sel {
    border-color: #3bb273;
    color: #3bb273;
  }
  .group {
    grid-column: 1 / -1;
    margin: 10px 0 0;
  }
  .song .info {
    opacity: 1;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 10px;
    align-items: center;
  }
  .song .stars {
    color: #f2c14e;
    opacity: 1;
    letter-spacing: 1px;
  }
  .song .badge {
    font-size: 0.8rem;
    opacity: 0.85;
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
    display: inline-block;
    white-space: nowrap;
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
