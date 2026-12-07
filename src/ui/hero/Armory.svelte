<script lang="ts">
  // The armory: all 25 of the hero's items, slot by slot, after what he starts with. Earned ones in color:
  // tap one to wear it (dressing up: any item he has earned, or his starting gear; new gear goes on by
  // itself, and "Wear my best" puts everything back). The rest as silhouettes with the lesson that earns
  // each (tap to play it, once its world is open). His rank badge stays on whatever he wears.
  import { HERO_KINDS, type Profession } from '../../rewards/heroes';
  import {
    SLOTS,
    dressedDown,
    gearOf,
    hasItem,
    wearBest,
    wearItem,
    wornLook,
    type KnightColors
  } from '../../rewards/knight';
  import type { Progress } from '../../storage/saveData';
  import Hero from './Hero.svelte';

  interface Props {
    kind: Profession;
    /** His name as he is called ("Sir Leo"). */
    title: string;
    colors?: KnightColors;
    rank: number;
    callSign?: string;
    progress: Progress;
    lessonInfo: (id: string) => { title: string; where: string; open: boolean };
    onlesson: (id: string) => void;
    onclose: () => void;
  }
  let { kind, title, colors, rank, callSign, progress, lessonInfo, onlesson, onclose }: Props = $props();

  const H = $derived(HERO_KINDS[kind]);
  const gear = $derived(gearOf(kind));
  const worn = $derived(wornLook(progress));
  const down = $derived(dressedDown(progress));
</script>

<div class="armory">
  <div class="top">
    <h2>{H.emoji} {title}'s gear</h2>
    <button class="back" onclick={onclose}>← Back to the quest</button>
  </div>
  <div class="mirror">
    <Hero
      {kind}
      look={worn}
      {colors}
      {rank}
      {callSign}
      view="standing"
      size={130}
      label="{title}, as he is dressed now"
    />
    <div class="howto">
      <p>Tap any gear he has earned to wear it. New gear goes on as soon as he earns it.</p>
      <button class="best" disabled={!down} onclick={() => wearBest(progress)}>⭐ Wear my best</button>
    </div>
  </div>
  {#each SLOTS as slot (slot.id)}
    <section>
      <h3>{slot.name} <small>· {slot.skill}</small></h3>
      <div class="items">
        <button
          class="item mine"
          class:on={worn[slot.id] === 0}
          onclick={() => wearItem(progress, slot.id, 0)}
          aria-pressed={worn[slot.id] === 0}
          aria-label="{H.gear[slot.id][0]}: {worn[slot.id] === 0 ? 'wearing it' : 'tap to wear it'}"
        >
          <span class="pic">
            <Hero
              {kind}
              only={{ slot: slot.id, level: 0 }}
              {colors}
              {rank}
              {callSign}
              fit
              size={64}
              label={H.gear[slot.id][0]}
            />
          </span>
          <b>{H.gear[slot.id][0]}</b>
          <small>{worn[slot.id] === 0 ? '✓ wearing' : 'from the start'}</small>
        </button>
        {#each gear.filter((i) => i.slot === slot.id) as item (item.lesson)}
          {@const mine = hasItem(item, progress)}
          {@const on = mine && worn[slot.id] === item.level}
          {@const l = lessonInfo(item.lesson)}
          <button
            class="item"
            class:mine
            class:on
            disabled={!mine && !l.open}
            onclick={() => (mine ? wearItem(progress, slot.id, item.level) : onlesson(item.lesson))}
            aria-pressed={mine ? on : undefined}
            aria-label="{item.name}: {on
              ? 'wearing it'
              : mine
                ? 'earned, tap to wear it'
                : `play ${l.title} on your own to earn it`}"
          >
            <span class="pic">
              <Hero {kind} only={item} {colors} {rank} {callSign} silhouette={!mine} fit size={64} label={item.name} />
            </span>
            <b>{item.name}</b>
            <small>{on ? '✓ wearing' : mine ? 'earned' : l.open ? `“${l.title}”` : `“${l.title}” · ${l.where}`}</small>
          </button>
        {/each}
      </div>
    </section>
  {/each}
</div>

<style>
  .armory {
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
    /* slow devices: sections below the screen are laid out and painted only when scrolled to */
    content-visibility: auto;
    contain-intrinsic-size: auto 200px;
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
  .mirror {
    display: flex;
    gap: 14px;
    align-items: center;
    background: #1f222b;
    border-radius: 16px;
    padding: 8px 12px;
  }
  .howto {
    display: flex;
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
  .howto p {
    margin: 0;
    opacity: 0.8;
  }
  .best {
    background: #f2c14e;
    color: #14161c;
    border: none;
    border-radius: 12px;
    padding: 8px 14px;
    font-weight: 800;
  }
  .best:disabled {
    opacity: 0.4;
  }
  .items {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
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
    border-color: #f2c14e55;
    cursor: pointer;
  }
  .item.on {
    border-color: #f2c14e;
    background: #2a2618;
  }
  .item:disabled {
    cursor: default;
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
