<script lang="ts">
  // Import a song: get a chart from an AI chat with a ready-made prompt, or paste/upload ChordPro, JSON or GuitarKnight text.
  import { importSong, aiPrompt } from '../../music/songImport';
  import { songToText } from '../../music/songFormat';
  import type { SongError } from '../../music/songFormat';

  let { onimport, oncancel }: { onimport: (songText: string) => void; oncancel: () => void } = $props();

  let title = $state('');
  let artist = $state('');
  let copied = $state(false);
  let pasted = $state('');
  let errors = $state<string[]>([]);

  const prompt = $derived(title.trim() ? aiPrompt(title.trim(), artist.trim()) : '');

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      copied = true;
      setTimeout(() => (copied = false), 2000);
    } catch {
      copied = false;
      errors = ['Couldn’t copy automatically — select the prompt text and copy it by hand.'];
    }
  }

  function tryImport(text: string) {
    errors = [];
    try {
      onimport(songToText(importSong(text)));
    } catch (e) {
      errors = (e as SongError).list ?? [(e as Error).message];
    }
  }

  async function fromFile(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (f) {
      pasted = await f.text();
      tryImport(pasted);
    }
  }
</script>

<div class="head">
  <button class="ghost" onclick={oncancel}>← Songs</button>
  <h2>Import a song</h2>
</div>

<section class="card">
  <h3>① Ask an AI to write the chart</h3>
  <div class="row">
    <input placeholder="Song title" bind:value={title} />
    <input placeholder="Artist (optional)" bind:value={artist} />
  </div>
  {#if prompt}
    <textarea class="prompt" readonly value={prompt}></textarea>
    <button class="go" onclick={copy}>{copied ? '✓ Copied!' : '📋 Copy prompt'}</button>
    <p class="tip">
      Paste it into Claude (or another AI), then paste the answer below. AI charts can be a little off — listen and fix
      it in the editor. That’s good ear practice!
    </p>
  {/if}
</section>

<section class="card">
  <h3>② Paste a chart or open a file</h3>
  <textarea
    class="paste"
    placeholder="Paste the AI’s answer, a GuitarKnight song, JSON, or a ChordPro sheet here…"
    bind:value={pasted}></textarea>
  <div class="row">
    <button class="go" disabled={!pasted.trim()} onclick={() => tryImport(pasted)}>Check &amp; edit →</button>
    <label class="file">
      📂 Open file (.txt, .cho, .chopro, .json)
      <input type="file" accept=".txt,.cho,.chopro,.crd,.pro,.json,text/plain" onchange={fromFile} />
    </label>
  </div>
  <p class="tip">
    ChordPro sheets: chords are kept, lyrics are dropped, and each chord becomes one bar — tidy up the bars in the
    editor.
  </p>
  {#if errors.length}
    <ul class="bad">
      {#each errors as e}<li>{e}</li>{/each}
    </ul>
  {/if}
</section>

<style>
  .head {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  h2 {
    margin: 8px 0;
  }
  h3 {
    margin: 0 0 12px;
  }
  .ghost {
    background: none;
    border: 1px solid #444;
    color: inherit;
    padding: 10px 16px;
    border-radius: 12px;
    font-size: 1rem;
  }
  .card {
    background: #1f222b;
    border-radius: 16px;
    padding: 16px;
    margin-top: 14px;
  }
  .row {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    align-items: center;
  }
  input:not([type='file']) {
    flex: 1;
    min-width: 160px;
    padding: 12px;
    border-radius: 10px;
    border: none;
    background: #14161c;
    color: inherit;
    font-size: 1rem;
  }
  textarea {
    width: 100%;
    box-sizing: border-box;
    margin: 12px 0;
    background: #14161c;
    color: inherit;
    border: none;
    border-radius: 10px;
    padding: 12px;
    font:
      13px/1.45 ui-monospace,
      Menlo,
      Consolas,
      monospace;
  }
  .prompt {
    height: 160px;
    opacity: 0.85;
  }
  .paste {
    height: 200px;
  }
  .go {
    font-size: 1.05rem;
    font-weight: 800;
    padding: 12px 22px;
    border-radius: 12px;
    border: none;
    background: #3bb273;
    color: #fff;
  }
  .go:disabled {
    opacity: 0.4;
  }
  .file {
    padding: 12px 16px;
    border-radius: 12px;
    border: 2px dashed #444;
    cursor: pointer;
  }
  .file input {
    display: none;
  }
  .tip {
    opacity: 0.6;
    font-size: 0.9rem;
  }
  .bad {
    color: #e4572e;
  }
</style>
