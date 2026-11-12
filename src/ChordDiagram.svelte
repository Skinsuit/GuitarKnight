<script>
  let { chord, size = 140 } = $props();
  const W = 100, H = 120, x0 = 18, y0 = 22, gap = 14, fretH = 22, ROWS = 4;
  const pressed = $derived(chord.frets.filter((f) => f));
  const base = $derived(Math.max(...pressed, 0) > ROWS ? Math.min(...pressed) : 1);
</script>

<svg viewBox="0 0 {W} {H}" width={size} height={size * 1.2} aria-label="{chord.name} diagram">
  {#if base === 1}
    <rect x={x0} y={y0 - 3} width={gap * 5} height="4" fill="currentColor" />
  {:else}
    <text x={x0 - 6} y={y0 + fretH * 0.65} text-anchor="end" font-size="9" fill="currentColor">{base}fr</text>
  {/if}
  {#each Array(ROWS + 1) as _, f}
    <line x1={x0} x2={x0 + gap * 5} y1={y0 + f * fretH} y2={y0 + f * fretH} stroke="currentColor" stroke-opacity=".5" />
  {/each}
  {#each chord.frets as fret, s}
    <line x1={x0 + s * gap} x2={x0 + s * gap} y1={y0} y2={y0 + ROWS * fretH} stroke="currentColor" stroke-opacity=".7" />
    {#if fret === null}
      <text x={x0 + s * gap} y={y0 - 8} text-anchor="middle" font-size="10" fill="#e4572e">✕</text>
    {:else if fret === 0}
      <circle cx={x0 + s * gap} cy={y0 - 11} r="4" fill="none" stroke="currentColor" />
    {:else}
      <circle cx={x0 + s * gap} cy={y0 + (fret - base + 0.5) * fretH} r="6" fill="#f2c14e" />
    {/if}
  {/each}
</svg>
