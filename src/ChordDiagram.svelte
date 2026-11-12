<script>
  let { chord, size = 140, hidden = false } = $props();
  const W = 100, H = 120, x0 = 15, y0 = 22, gap = 14, fretH = 22;
  const maxFret = $derived(Math.max(4, ...chord.frets.filter((f) => f !== null)));
</script>

<svg viewBox="0 0 {W} {H}" width={size} height={size * 1.2} aria-label="{hidden ? 'Chord' : chord.name} diagram">
  <rect x={x0} y={y0 - 3} width={gap * 5} height="4" fill="currentColor" />
  {#each Array(maxFret + 1) as _, f}
    <line x1={x0} x2={x0 + gap * 5} y1={y0 + f * fretH} y2={y0 + f * fretH} stroke="currentColor" stroke-opacity=".5" />
  {/each}
  {#each chord.frets as fret, s}
    <line x1={x0 + s * gap} x2={x0 + s * gap} y1={y0} y2={y0 + maxFret * fretH} stroke="currentColor" stroke-opacity=".7" />
    {#if fret === null}
      <text x={x0 + s * gap} y={y0 - 8} text-anchor="middle" font-size="10" fill="#e4572e">✕</text>
    {:else if fret === 0}
      <circle cx={x0 + s * gap} cy={y0 - 11} r="4" fill="none" stroke="currentColor" />
    {:else}
      <circle cx={x0 + s * gap} cy={y0 + (fret - 0.5) * fretH} r="6" fill="#f2c14e" />
    {/if}
  {/each}
</svg>
