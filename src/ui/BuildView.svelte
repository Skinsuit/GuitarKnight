<script lang="ts">
  // Draws a reward build (robot, airplane…) or a song character, with `parts` of its pieces in place.
  import { BUILDS } from '../rewards/builds';
  import { CHARACTERS } from '../rewards/characters';
  interface Props {
    /** A key of BUILDS or CHARACTERS. */
    kind: string;
    /** How many parts to draw (all of them when left out). */
    parts?: number;
    size?: number;
    /** Animate the newest `fresh` parts popping in. */
    newest?: boolean;
    fresh?: number;
    /** Show the parts still to come as a faint outline. */
    ghost?: boolean;
  }
  let { kind, parts, size = 180, newest = false, ghost = true, fresh = 1 }: Props = $props();
  const b = $derived(BUILDS[kind] ?? CHARACTERS[kind]);
  const shownParts = $derived(parts ?? b.parts.length);
  /** Parts drawn without the pop-in: one string, so the browser reads it in once rather than part by part. */
  const settled = $derived(newest ? Math.max(0, shownParts - fresh) : shownParts);
  const markup = (from: number, to: number) =>
    b.parts
      .slice(from, to)
      .map(([, svg]) => svg)
      .join('');
</script>

<svg
  viewBox="-60 0 260 200"
  width={size * 1.3}
  height={size}
  class="build"
  role="img"
  aria-label="{b.name}, {shownParts} of {b.parts.length} parts"
>
  {#if ghost}
    <g opacity="0.08">{@html markup(0, b.parts.length)}</g>
  {/if}
  <g>{@html markup(0, settled)}</g>
  {#each b.parts.slice(settled, shownParts) as [, svg]}
    <g class="newest">{@html svg}</g>
  {/each}
</svg>

<style>
  .build {
    overflow: visible;
    max-width: 100%;
  }
  .newest {
    animation: pop 0.9s ease-out;
    transform-origin: 100px 100px;
  }
  @keyframes pop {
    0% {
      opacity: 0;
      transform: scale(1.6);
    }
    60% {
      opacity: 1;
      transform: scale(0.95);
    }
    100% {
      transform: scale(1);
    }
  }
</style>
