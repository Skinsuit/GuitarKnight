<script lang="ts">
  // Any of the five heroes, whole or one item at a time: the knight is drawn by KnightView, the other four
  // from heroArt.ts (one string of SVG markup, made again only when what he wears changes). Same props
  // and the same three views as KnightView, plus which hero, his rank (for the rank badge he always
  // wears) and the naval aviator's call sign.
  import type { Profession } from '../../rewards/heroes';
  import { DEFAULT_COLORS, type KnightColors, type Look, type Slot } from '../../rewards/knight';
  import { heroSVG } from './heroArt';
  import { ITEM_BOXES, WHOLE_BOXES } from './heroBoxes';
  import { HERO_KINDS } from '../../rewards/heroes';
  import KnightView from './KnightView.svelte';

  interface Props {
    kind?: Profession;
    look?: Look;
    colors?: KnightColors;
    /** Rank index (0–8): his rank badge. */
    rank?: number;
    callSign?: string;
    only?: { slot: Slot; level: number };
    silhouette?: boolean;
    view?: 'full' | 'standing' | 'portrait';
    size?: number;
    fit?: boolean;
    label?: string;
  }
  let {
    kind = 'knight',
    look,
    colors,
    rank = 0,
    callSign = '',
    only,
    silhouette = false,
    view = 'full',
    size = 200,
    fit = false,
    label
  }: Props = $props();

  const uid = $props.id();
  const L = $derived<Look>(look ?? { head: 0, body: 0, hands: 0, ride: 0, guitar: 0 });
  const box = $derived.by(() => {
    if (kind === 'knight') return '';
    if (only) return ITEM_BOXES[kind][only.slot][only.level];
    if (view === 'portrait') return '56 18 88 88';
    return view === 'full' && L.ride >= HERO_KINDS[kind].rideFrom ? WHOLE_BOXES[kind].full : WHOLE_BOXES[kind].standing;
  });
  const markup = $derived(
    kind === 'knight'
      ? ''
      : heroSVG({
          kind,
          look: L,
          colors: colors ?? DEFAULT_COLORS,
          rank,
          callSign,
          uid,
          only,
          silhouette,
          view
        })
  );
  const vb = $derived(box.split(' ').map(Number));
  const width = $derived(fit && vb[3] > vb[2] ? Math.round((size * vb[2]) / vb[3]) : size);
  const height = $derived(Math.round((width * vb[3]) / vb[2]));
</script>

{#if kind === 'knight'}
  <KnightView {look} {colors} {rank} {only} {silhouette} {view} {size} {fit} {label} />
{:else}
  <svg class="hero" class:sil={silhouette} viewBox={box} {width} {height} role="img" aria-label={label ?? 'Your hero'}>
    {@html markup}
  </svg>
{/if}

<style>
  .hero {
    display: block;
  }
  .hero :global(.spark) {
    animation: twinkle 1.6s ease-in-out infinite alternate;
  }
  @keyframes twinkle {
    from {
      opacity: 0.35;
    }
    to {
      opacity: 1;
    }
  }
  .sil :global(.spark) {
    animation: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .hero :global(.spark) {
      animation: none;
    }
  }
</style>
