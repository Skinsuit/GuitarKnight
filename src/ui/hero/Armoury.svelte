<script lang="ts">
  // The armoury: all 25 of the knight's items, slot by slot. Earned ones in colour; the rest as
  // silhouettes with the lesson that earns each (tap to play it, once its world is open).
  import { KNIGHT_GEAR, SLOTS, hasItem, knightName, type KnightColours } from '../../rewards/knight';
  import type { Progress } from '../../storage/saveData';
  import KnightView from './KnightView.svelte';

  interface Props {
    name: string;
    colours?: KnightColours;
    progress: Progress;
    lessonInfo: (id: string) => { title: string; where: string; open: boolean };
    onlesson: (id: string) => void;
    onclose: () => void;
  }
  let { name, colours, progress, lessonInfo, onlesson, onclose }: Props = $props();
</script>

<div class="armoury">
  <div class="top">
    <h2>🛡️ {knightName(name)}'s gear</h2>
    <button class="back" onclick={onclose}>← Back to the quest</button>
  </div>
  {#each SLOTS as slot (slot.id)}
    <section>
      <h3>{slot.name} <small>· {slot.skill} · starts with: {slot.start.toLowerCase()}</small></h3>
      <div class="items">
        {#each KNIGHT_GEAR.filter((i) => i.slot === slot.id) as item (item.lesson)}
          {@const mine = hasItem(item, progress)}
          {@const l = lessonInfo(item.lesson)}
          <button
            class="item"
            class:mine
            disabled={mine || !l.open}
            onclick={() => onlesson(item.lesson)}
            aria-label="{item.name}: {mine ? 'earned' : `play ${l.title} on your own to earn it`}"
          >
            <span class="pic">
              <KnightView only={item} {colours} silhouette={!mine} fit size={64} label={item.name} />
            </span>
            <b>{item.name}</b>
            <small>{mine ? '✓ earned' : l.open ? `“${l.title}”` : `“${l.title}” · ${l.where}`}</small>
          </button>
        {/each}
      </div>
    </section>
  {/each}
</div>

<style>
  .armoury {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }
  h2 {
    margin: 0;
  }
  .back {
    background: #2c303b;
    border: none;
    color: inherit;
    padding: 8px 14px;
    border-radius: 12px;
    font-weight: 700;
  }
  section {
    background: #1f222b;
    border-radius: 16px;
    padding: 10px 12px;
  }
  h3 {
    margin: 0 0 8px;
  }
  h3 small {
    font-weight: 400;
    opacity: 0.6;
    font-size: 0.85rem;
  }
  .items {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 8px;
  }
  @media (max-width: 600px) {
    .items {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  .item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    text-align: center;
    background: #14161c;
    border: 2px solid #2c303b;
    color: inherit;
    border-radius: 12px;
    padding: 6px;
    font-size: 0.85rem;
  }
  .item.mine {
    border-color: #f2c14e88;
  }
  .item:disabled {
    cursor: default;
  }
  .item:not(.mine):disabled {
    opacity: 0.65;
  }
  .pic {
    height: 68px;
    display: grid;
    place-items: center;
  }
  small {
    opacity: 0.7;
    font-size: 0.75rem;
  }
</style>
