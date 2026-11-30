<script lang="ts">
  // Picks how big barre chords are drawn (and played by the band) for this player.
  import { barreStage, setBarreStage } from '../app/session.svelte.js';
  const OPTIONS = [
    ['Easy', 'No barre: easy stand-in shapes'],
    ['Small', 'Top four strings only'],
    ['Full', 'The whole barre']
  ];
</script>

<div class="barre" title="How big should barre chords like F and Bm be?">
  <span>Barre chords</span>
  {#each OPTIONS as [label, tip], n}
    <button class:sel={barreStage() === n} title={tip} onclick={() => setBarreStage(n)}>{label}</button>
  {/each}
</div>

<style>
  .barre {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: #1f222b;
    border-radius: 12px;
    padding: 4px 4px 4px 12px;
    font-size: 0.9rem;
  }
  span {
    opacity: 0.7;
    margin-right: 4px;
  }
  button {
    padding: 7px 12px;
    border-radius: 9px;
    border: 2px solid transparent;
    background: none;
    color: inherit;
    font-size: 0.9rem;
    opacity: 0.65;
  }
  button.sel {
    border-color: #f2c14e;
    background: #f2c14e22;
    opacity: 1;
  }
</style>
