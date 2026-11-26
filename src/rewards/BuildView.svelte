<script>
  // Draws a reward build (robot, airplane…) or a song character, with `parts` of its pieces in place.
  import { BUILDS } from './builds.js';
  import { CHARACTERS } from './characters.js';
  let { kind, parts, size = 180, newest = false, ghost = true, fresh = 1 } = $props();
  const b = $derived(BUILDS[kind] ?? CHARACTERS[kind]);
  const shownParts = $derived(parts ?? b.parts.length);
</script>

<svg viewBox="-60 0 260 200" width={size * 1.3} height={size} class="build" role="img" aria-label="{b.name}, {shownParts} of {b.parts.length} parts">
  {#if ghost}
    <g opacity="0.08">{#each b.parts as [, svg]}{@html svg}{/each}</g>
  {/if}
  {#each b.parts.slice(0, shownParts) as [, svg], i}
    <g class:newest={newest && i >= shownParts - fresh}>{@html svg}</g>
  {/each}
</svg>

<style>
  .build { overflow:visible; max-width:100%; }
  .newest { animation: pop .9s ease-out; transform-origin:100px 100px; }
  @keyframes pop { 0% { opacity:0; transform:scale(1.6); } 60% { opacity:1; transform:scale(.95); } 100% { transform:scale(1); } }
</style>
