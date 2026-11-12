<script>
  import { BUILDS, PARTS_PER_BUILD } from './builds.js';
  let { kind, parts = PARTS_PER_BUILD, size = 180, newest = false, ghost = true } = $props();
  const b = $derived(BUILDS[kind]);
</script>

<svg viewBox="-60 0 260 200" width={size * 1.3} height={size} class="build" role="img" aria-label="{b.name}, {parts} of {PARTS_PER_BUILD} parts">
  {#if ghost}
    <g opacity="0.08">{#each b.parts as [, svg]}{@html svg}{/each}</g>
  {/if}
  {#each b.parts.slice(0, parts) as [, svg], i}
    <g class:newest={newest && i === parts - 1}>{@html svg}</g>
  {/each}
</svg>

<style>
  .build { overflow:visible; max-width:100%; }
  .newest { animation: pop .9s ease-out; transform-origin:100px 100px; }
  @keyframes pop { 0% { opacity:0; transform:scale(1.6); } 60% { opacity:1; transform:scale(.95); } 100% { transform:scale(1); } }
</style>
