<script lang="ts">
  // The hero's party, at his home (the Trophies tab): the companions following him on the map, and the
  // ones waiting here. Tap "Send home" or "Bring along" to swap them (rewards/companions.ts).
  import { figureURL } from '../../ui/figureImage';
  import { CHARACTERS } from '../../rewards/characters';
  import { defaultCharacter } from '../../learning/mastery';
  import { allSongs } from '../../content/skillMap';
  import {
    PARTY_SIZE,
    addToParty,
    atHome,
    companionState,
    partyOf,
    sendHome,
    wantsToPlay
  } from '../../rewards/companions';
  import type { Progress } from '../../storage/saveData';

  let { progress, hero, home }: { progress: Progress; hero: string; home: string } = $props();

  const songs = allSongs();
  const titleOf = (id: string) => songs.find((s) => s.id === id)?.title ?? progress.mastery?.[id]?.title ?? id;
  function characterOf(id: string): string {
    const song = songs.find((s) => s.id === id);
    const c = progress.mastery?.[id]?.character ?? (song ? defaultCharacter(song) : 'minstrel');
    return CHARACTERS[c] ? c : 'minstrel';
  }
  const party = $derived(partyOf(progress));
  const waiting = $derived(atHome(progress));
  const full = $derived(party.length >= PARTY_SIZE);
  /** Songs this player has mastered whose companions haven't joined this hero yet. */
  const ready = $derived(Object.keys(progress.mastery ?? {}).filter((id) => companionState(progress, id) === 'ready'));
</script>

<div class="party" role="group" aria-label="Your party">
  <h3>🤝 {hero}'s party</h3>
  {#if !party.length && !waiting.length}
    <p class="hint">
      Master a song in its <b>🏅 Practice room</b> and its character joins your party, to walk with you on the map.
    </p>
  {/if}
  {#if party.length || waiting.length}
    <div class="row">
      {#each party as id (id)}
        <div class="buddy">
          <img src={figureURL(characterOf(id))} alt="" width="76" height="76" />
          <b>{CHARACTERS[characterOf(id)].name}</b>
          <small>{titleOf(id)}{wantsToPlay(progress, id) ? ' · ♪ wants to play' : ''}</small>
          <button class="ghost" onclick={() => sendHome(progress, id)}>Send home</button>
        </div>
      {/each}
      {#each Array(PARTY_SIZE - party.length) as _, k (k)}
        <div class="buddy empty"><span>Empty spot</span></div>
      {/each}
    </div>
  {/if}
  {#if waiting.length}
    <h4>Waiting at the {home}</h4>
    <div class="row">
      {#each waiting as id (id)}
        <div class="buddy home">
          <img src={figureURL(characterOf(id))} alt="" width="62" height="62" />
          <b>{CHARACTERS[characterOf(id)].name}</b>
          <small>{titleOf(id)}</small>
          <button class="ghost" disabled={full} onclick={() => addToParty(progress, id)}>
            {full ? 'Party full' : 'Bring along'}
          </button>
        </div>
      {/each}
    </div>
    {#if full}<p class="hint">Three walk with you at a time: send one home to bring another along.</p>{/if}
  {/if}
  {#if ready.length}
    <p class="hint">
      👋 {ready.length === 1 ? 'One more is' : `${ready.length} more are`} ready to join {hero}:
      {ready.map(titleOf).join(', ')}. Play the song once, clean, in its practice room to recruit.
    </p>
  {/if}
</div>

<style>
  .party {
    margin: 10px 0 16px;
    padding: 12px 14px;
    border-radius: 18px;
    background: #1f222b;
  }
  h3,
  h4 {
    margin: 0 0 8px;
  }
  h4 {
    margin-top: 12px;
    opacity: 0.8;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  .buddy {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    width: 120px;
    padding: 8px 6px;
    border-radius: 14px;
    background: #ffffff10;
    text-align: center;
  }
  .buddy small {
    opacity: 0.7;
    font-size: 0.75rem;
  }
  .buddy.empty {
    justify-content: center;
    min-height: 120px;
    border: 2px dashed #ffffff30;
    background: none;
    opacity: 0.6;
  }
  .buddy.home {
    width: 108px;
  }
  .ghost {
    margin-top: 4px;
    padding: 6px 10px;
    border: 1px solid #555;
    border-radius: 10px;
    background: none;
    color: inherit;
    font-size: 0.85rem;
    cursor: pointer;
  }
  .ghost:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .hint {
    margin: 8px 0 0;
    opacity: 0.8;
  }
</style>
