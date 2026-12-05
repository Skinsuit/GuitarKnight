<script lang="ts">
  // Meeting the knight: the player names him and picks his colours (livery, cape, hair, skin). Shown on
  // the Quest screen the first time, and again from the hero card's "change". Saved on the profile.
  import { untrack } from 'svelte';
  import { CAPES, DEFAULT_COLOURS, HAIR, LIVERY, SKINS, knightName, type Look } from '../../rewards/knight';
  import type { Profile } from '../../storage/saveData';
  import KnightView from './KnightView.svelte';

  let { profile, look, onclose }: { profile: Profile; look: Look; onclose?: () => void } = $props();

  // a draft, saved only on "done", so "cancel" leaves him as he was
  const draft = $state(untrack(() => ({ ...DEFAULT_COLOURS, name: profile.name, ...profile.hero })));
  const first = untrack(() => !profile.hero);

  const ROWS = [
    { key: 'livery', label: 'His colours', swatches: LIVERY },
    { key: 'cape', label: 'Cape', swatches: CAPES },
    { key: 'hair', label: 'Hair', swatches: HAIR },
    { key: 'skin', label: 'Skin', swatches: SKINS }
  ] as const;

  function save() {
    profile.hero = { ...draft, name: draft.name.trim() || profile.name };
    onclose?.();
  }
</script>

<div class="setup">
  <h2>{first ? '⚔️ Meet your knight!' : '⚔️ Your knight'}</h2>
  {#if first}
    <p class="intro">
      He starts as a peasant with a stick-and-string guitar. Every skill you learn earns him new gear, and every world
      you clear makes him a higher rank — all the way to Champion.
    </p>
  {/if}
  <div class="body">
    <div class="preview">
      <KnightView {look} colours={draft} view="standing" size={170} label={knightName(draft.name)} />
      <b>{knightName(draft.name)}</b>
    </div>
    <div class="pick">
      <label class="name">
        <span>His name</span>
        <span class="field">Sir <input bind:value={draft.name} maxlength="16" aria-label="Knight's name" /></span>
      </label>
      {#each ROWS as row (row.key)}
        <div class="row">
          <span>{row.label}</span>
          <div class="swatches">
            {#each row.swatches as c (c)}
              <button
                class="sw"
                class:sel={draft[row.key] === c}
                style="background:{c}"
                aria-label="{row.label} {c}"
                aria-pressed={draft[row.key] === c}
                onclick={() => (draft[row.key] = c)}
              ></button>
            {/each}
          </div>
        </div>
      {/each}
    </div>
  </div>
  <div class="actions">
    <button class="go" onclick={save}>{first ? '🗺️ Start the quest' : 'Done'}</button>
    {#if !first && onclose}<button class="link" onclick={onclose}>Cancel</button>{/if}
  </div>
</div>

<style>
  .setup {
    background: #1f222b;
    border: 2px solid #f2c14e;
    border-radius: 20px;
    padding: 16px 20px;
    margin-bottom: 16px;
  }
  h2 {
    margin: 0 0 6px;
    text-align: center;
  }
  .intro {
    margin: 0 auto 10px;
    max-width: 36em;
    text-align: center;
    opacity: 0.85;
  }
  .body {
    display: flex;
    gap: 20px;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
  }
  .preview {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    background: #14161c;
    border-radius: 16px;
    padding: 10px 16px;
  }
  .preview b {
    font-size: 1.2rem;
  }
  .pick {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
  }
  .name,
  .row {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .name > span:first-child,
  .row > span {
    opacity: 0.6;
    text-transform: uppercase;
    font-size: 0.75rem;
    letter-spacing: 0.1em;
  }
  .field {
    font-size: 1.2rem;
    font-weight: 800;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  input {
    font: inherit;
    width: 10em;
    padding: 6px 10px;
    border-radius: 10px;
    border: 2px solid #2c303b;
    background: #14161c;
    color: inherit;
  }
  .swatches {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .sw {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: 3px solid #14161c;
    box-shadow: 0 0 0 2px #2c303b;
    cursor: pointer;
  }
  .sw.sel {
    box-shadow: 0 0 0 3px #f2c14e;
  }
  .actions {
    display: flex;
    gap: 12px;
    justify-content: center;
    align-items: center;
    margin-top: 14px;
  }
  .go {
    font-size: 1.2rem;
    font-weight: 800;
    padding: 12px 24px;
    border-radius: 16px;
    border: none;
    background: #3bb273;
    color: #fff;
  }
  .link {
    background: none;
    border: none;
    color: #5dade2;
    text-decoration: underline;
  }
</style>
