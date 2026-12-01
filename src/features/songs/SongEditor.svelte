<script lang="ts">
  // The song editor: a notation view (staff) and a text view of the same song text, with live checking.
  import { untrack } from 'svelte';
  import { textToSong, type SongError } from '../../music/songFormat';
  import type { Song } from '../../music/types';
  import { STRUMS } from '../../music/strums';
  import MelodyEditor from './MelodyEditor.svelte';

  interface Props {
    /** The song text to start from. */
    text: string;
    /** The id of the player's own song being edited, or null for a new song / a copy. */
    id: string | null;
    /** Title of the built-in song being copied, if any. */
    copyOf?: string;
    onsave: (song: Song, replaceId: string | null) => void;
    ondelete: (id: string) => void;
    oncancel: () => void;
  }
  let { text: initial, id, copyOf, onsave, ondelete, oncancel }: Props = $props();
  let text = $state(untrack(() => initial));
  let confirmDelete = $state(false);
  let mode = $state<'notation' | 'text'>('notation');
  let history = $state<string[]>([]); // notation editor's undo steps

  const result = $derived.by(() => {
    try {
      return { song: textToSong(text), errors: [] as string[] };
    } catch (e) {
      return { song: null, errors: (e as SongError).list ?? [(e as Error).message] };
    }
  });

  function save() {
    if (!result.song) return;
    const song: Song = { ...result.song };
    if (id) song.id = id;
    else song.id = `${song.id}-${Date.now().toString(36)}`;
    onsave(song, id);
  }
</script>

<div class="head">
  <button class="ghost" onclick={oncancel}>← Cancel</button>
  <h2>{id ? 'Edit song' : copyOf ? `Edit a copy of “${copyOf}”` : 'New song'}</h2>
</div>

<div class="tabs">
  <button class:sel={mode === 'notation'} onclick={() => (mode = 'notation')}>🎼 Notation</button>
  <button class:sel={mode === 'text'} onclick={() => (mode = 'text')}>✏️ Text</button>
</div>

{#if mode === 'notation'}
  {#if result.song}
    <MelodyEditor {text} song={result.song} onchange={(t: string) => (text = t)} bind:history />
  {:else}
    <p class="bad">The song text has a problem — switch to ✏️ Text to fix it first:</p>
    <ul>
      {#each result.errors as e}<li>{e}</li>{/each}
    </ul>
  {/if}
{:else}
  <div class="cols">
    <textarea bind:value={text} spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
    <div class="side">
      {#if result.song}
        <p class="ok">
          ✓ Looks good — {result.song.sections.length} sections, {result.song.timeSig}/4, {result.song.strumName}{result
            .song.levels.length
            ? `, ${result.song.levels.length + 1} levels`
            : ''}
        </p>
        {#each result.song.sections as s}
          <div class="sec">
            <b>{s.name}{s.repeat > 1 ? ` ×${s.repeat}` : ''}{s.melody ? ' ♪' : ''}</b>
            <div class="bars">
              {#each s.bars as b}<span>{b.join(' ')}</span>{/each}
            </div>
          </div>
        {/each}
      {:else}
        <p class="bad">Needs fixing:</p>
        <ul>
          {#each result.errors as e}<li>{e}</li>{/each}
        </ul>
      {/if}
      <details>
        <summary>How to write a song</summary>
        <ul class="help">
          <li><code>Verse x2: G C G D</code> — each chord is one bar; <code>x2</code> repeats the section.</li>
          <li><code>[G D]</code> — two chords in one bar.</li>
          <li><code>|</code> is optional, just for readability.</li>
          <li>
            <code>time:</code> 4/4 or 3/4. <code>tempo:</code> the real speed, <code>practice:</code> the starting speed.
          </li>
          <li>
            <code>strum:</code>
            {Object.keys(STRUMS[4]).join(', ')} (4/4) or {Object.keys(STRUMS[3]).join(', ')} (3/4).
          </li>
          <li>
            Any chord works (Bb, F#m, C#m7…) — the app draws barre shapes when needed. Colour chords too: <code>
              Dsus4
            </code>, <code>Cadd9</code>, <code>Fmaj7</code>, <code>Am7</code>, and slash chords like <code>D/F#</code>.
          </li>
          <li>
            <code>level: Colour chords</code> starts a harder ★★ version of the song. Write its sections again
            underneath (same names and bar counts keep the melody); it can have its own <code>strum:</code> and
            <code>notes:</code>.
          </li>
          <li>
            <code>~ C4 E4 G4:2 | …</code> under a section adds its melody: one bar per <code>|</code>, <code>:2</code> =
            2 beats, <code>:0.5</code> = half a beat, <code>:0.25</code> = a quarter beat (sixteenth), <code>r</code> =
            rest. Notes are written like guitar sheet music: <code>C4</code> is the C below the staff (A string, fret
            3), <code>G4</code> is the open G string. Public-domain songs only.
          </li>
          <li><code>#</code> after a space starts a comment.</li>
        </ul>
      </details>
    </div>
  </div>
{/if}

<div class="actions">
  {#if id}
    {#if confirmDelete}
      <button class="danger" onclick={() => ondelete(id)}>Really delete?</button>
    {:else}
      <button class="ghost" onclick={() => (confirmDelete = true)}>🗑 Delete</button>
    {/if}
  {/if}
  <button class="go" disabled={!result.song} onclick={save}>💾 Save &amp; play</button>
</div>

<style>
  .head {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .tabs {
    display: flex;
    gap: 8px;
    margin: 6px 0 12px;
  }
  .tabs button {
    padding: 10px 18px;
    border-radius: 12px;
    border: 2px solid #2c303b;
    background: none;
    color: inherit;
    font-size: 1rem;
  }
  .tabs button.sel {
    border-color: #f2c14e;
    background: #f2c14e22;
  }
  h2 {
    margin: 8px 0;
    font-size: 1.3rem;
  }
  .ghost {
    background: none;
    border: 1px solid #444;
    color: inherit;
    padding: 10px 16px;
    border-radius: 12px;
    font-size: 1rem;
  }
  .cols {
    display: grid;
    grid-template-columns: 1.2fr 1fr;
    gap: 16px;
    margin-top: 12px;
  }
  @media (max-width: 700px) {
    .cols {
      grid-template-columns: 1fr;
    }
  }
  textarea {
    min-height: 380px;
    background: #1f222b;
    color: inherit;
    border: 2px solid #2c303b;
    border-radius: 14px;
    padding: 14px;
    font:
      15px/1.5 ui-monospace,
      Menlo,
      Consolas,
      monospace;
    resize: vertical;
  }
  .ok {
    color: #3bb273;
    margin-top: 0;
  }
  .bad {
    color: #e4572e;
    margin-top: 0;
  }
  ul {
    padding-left: 20px;
  }
  .sec {
    background: #1f222b;
    border-radius: 10px;
    padding: 8px 10px;
    margin-bottom: 8px;
  }
  .bars {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 6px;
  }
  .bars span {
    background: #14161c;
    padding: 4px 8px;
    border-radius: 6px;
    font-weight: 700;
  }
  details {
    margin-top: 12px;
    opacity: 0.85;
  }
  summary {
    cursor: pointer;
  }
  .help li {
    margin: 4px 0;
  }
  code {
    background: #2c303b;
    padding: 1px 5px;
    border-radius: 4px;
  }
  .actions {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    margin-top: 16px;
  }
  .go {
    font-size: 1.2rem;
    font-weight: 800;
    padding: 14px 32px;
    border-radius: 16px;
    border: none;
    background: #3bb273;
    color: #fff;
  }
  .go:disabled {
    opacity: 0.4;
  }
  .danger {
    background: #e4572e;
    border: none;
    color: #fff;
    padding: 10px 16px;
    border-radius: 12px;
    font-size: 1rem;
  }
</style>
