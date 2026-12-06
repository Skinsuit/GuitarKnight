<script lang="ts">
  // The hero card on the Quest screen: the hero with his ride, his name and rank, how much of his gear he
  // has, the next rank, and the next items to earn (as silhouettes) with the lesson that earns each,
  // which opens from here.
  import type { Unit } from '../../content/curriculum/types';
  import { HERO_KINDS, heroTitle, type Profession } from '../../rewards/heroes';
  import {
    KNIGHT_GEAR,
    KNIGHT_RANKS,
    earnedItems,
    nextItems,
    rankIndex,
    cleared,
    wornLook,
    type GearItem,
    type KnightColors
  } from '../../rewards/knight';
  import type { Progress } from '../../storage/saveData';
  import Hero from './Hero.svelte';

  interface Props {
    kind: Profession;
    name: string;
    colors: KnightColors;
    callSign?: string;
    progress: Progress;
    units: Unit[];
    /** The lesson's title, where it is, and whether its world is open yet. */
    lessonInfo: (id: string) => { title: string; where: string; open: boolean };
    /** The lessons in course order (the next items are shown soonest first). */
    order: string[];
    onlesson: (id: string) => void;
    onarmory: () => void;
    onedit: () => void;
  }
  let { kind, name, colors, callSign, progress, units, lessonInfo, order, onlesson, onarmory, onedit }: Props =
    $props();

  const H = $derived(HERO_KINDS[kind]);
  const look = $derived(wornLook(progress));
  const rank = $derived(rankIndex(units, progress));
  const title = $derived(heroTitle(kind, name, rank, callSign));
  const got = $derived(earnedItems(progress, kind).length);
  const coming = $derived(
    nextItems(progress, kind)
      .sort((a, b) => order.indexOf(a.lesson) - order.indexOf(b.lesson))
      .slice(0, 3)
  );
  /** The next rank, and the first world still to clear for it. */
  const nextRank = $derived.by(() => {
    if (!KNIGHT_RANKS[rank + 1]) return null;
    const worlds = new Set(KNIGHT_RANKS.map((k) => k.unit));
    const u = units.find((x) => worlds.has(x.id) && !cleared(x, progress));
    return u ? { title: H.ranks[rank + 1], world: u.title } : null;
  });
  const lessonOf = (i: GearItem) => lessonInfo(i.lesson);
</script>

<div class="herocard">
  <div class="knight" style="--home:{H.home.color}">
    <Hero {kind} {look} {colors} {rank} {callSign} size={220} label="{title}, {H.ranks[rank]}" />
  </div>
  <div class="about">
    <h2>{title} <button class="link" onclick={onedit}>change</button></h2>
    <p class="rank">🎖️ {H.ranks[rank]}</p>
    <p class="count">{H.emoji} {got} of {KNIGHT_GEAR.length} gear</p>
    <div class="bar"><div style="width:{(got / KNIGHT_GEAR.length) * 100}%"></div></div>
    {#if nextRank}
      <p class="next">Next rank: <b>{nextRank.title}</b> — pass the {nextRank.world} checkpoint</p>
    {:else}
      <p class="next">{H.top}</p>
    {/if}
    {#if coming.length}
      <p class="lbl">Gear to earn next</p>
      <ul class="coming">
        {#each coming as item (item.lesson)}
          {@const l = lessonOf(item)}
          <li>
            <button class="item" disabled={!l.open} onclick={() => onlesson(item.lesson)}>
              <span class="pic"><Hero {kind} only={item} {callSign} silhouette fit size={38} label={item.name} /></span>
              <span class="txt">
                <b>{item.name}</b>
                <small>{l.open ? `Play “${l.title}” on your own` : `“${l.title}”, ${l.where} (not open yet)`}</small>
              </span>
            </button>
          </li>
        {/each}
      </ul>
    {/if}
    <button class="all" onclick={onarmory}>{H.emoji} All his gear · dress up</button>
  </div>
</div>

<style>
  .herocard {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 16px;
    align-items: center;
  }
  @media (max-width: 700px) {
    .herocard {
      grid-template-columns: 1fr;
      justify-items: center;
    }
  }
  .knight {
    background: radial-gradient(ellipse at 50% 70%, #2c303b, #14161c 70%); /* older browsers: no color-mix */
    background: radial-gradient(ellipse at 50% 70%, color-mix(in srgb, var(--home) 28%, #2c303b), #14161c 70%);
    border-radius: 18px;
    padding: 6px;
  }
  .about {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    width: 100%;
  }
  h2 {
    margin: 0;
    font-size: 1.4rem;
  }
  p {
    margin: 0;
  }
  .rank {
    font-size: 1.15rem;
    font-weight: 800;
    color: #f2c14e;
  }
  .count {
    font-weight: 700;
  }
  .bar {
    height: 8px;
    background: #2c303b;
    border-radius: 999px;
    overflow: hidden;
    margin: 2px 0 4px;
  }
  .bar div {
    height: 100%;
    background: #f2c14e;
  }
  .next {
    font-size: 0.95rem;
    opacity: 0.9;
  }
  .lbl {
    margin-top: 6px;
    opacity: 0.6;
    text-transform: uppercase;
    font-size: 0.75rem;
    letter-spacing: 0.1em;
  }
  .coming {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .item {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 10px;
    text-align: left;
    background: #14161c;
    border: 2px solid #2c303b;
    color: inherit;
    border-radius: 12px;
    padding: 4px 10px 4px 4px;
    font-size: 0.95rem;
  }
  .item:disabled {
    opacity: 0.6;
  }
  .pic {
    flex: none;
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
    background: #1f222b;
    border-radius: 10px;
  }
  .txt {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .txt small {
    opacity: 0.75;
  }
  .all {
    align-self: flex-start;
    margin-top: 6px;
    background: #2c303b;
    border: none;
    color: inherit;
    padding: 8px 14px;
    border-radius: 12px;
    font-weight: 700;
  }
  .link {
    background: none;
    border: none;
    color: #5dade2;
    text-decoration: underline;
    font-size: 0.9rem;
    font-weight: 400;
  }
</style>
