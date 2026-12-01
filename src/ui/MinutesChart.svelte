<script lang="ts">
  // A bar chart of minutes practised per day. Tap or hover a day to see its minutes; a table of the
  // same numbers is under "Show as a table".
  import type { DayMinutes } from '../learning/report';

  let { days }: { days: DayMinutes[] } = $props();
  let picked = $state<number | null>(null);
  let width = $state(560); // drawn at the real width, so the text stays full size on any screen

  const H = 190,
    left = 30,
    right = 8,
    top = 22,
    bottom = 26;
  const W = $derived(Math.max(240, width));
  const plotW = $derived(W - left - right),
    plotH = H - top - bottom;
  const max = $derived(Math.max(10, ...days.map((d) => d.minutes)));
  /** Gridline values: a round step giving 2–4 lines. */
  const ticks = $derived.by(() => {
    const step = [5, 10, 15, 20, 30, 60, 120].find((s) => max / s <= 4) ?? 240;
    const out = [];
    for (let v = step; v <= max; v += step) out.push(v);
    return out;
  });
  const top_ = $derived(Math.max(max, ticks.at(-1) ?? max));
  const slot = $derived(plotW / days.length);
  const barW = $derived(Math.max(6, slot - 6));
  /** Label every n-th day, counting back from today, so labels never run into each other. */
  const every = $derived(Math.max(1, Math.ceil(52 / slot)));
  const y = (v: number) => top + plotH - (v / top_) * plotH;
  /** A bar with a 4px rounded top, anchored square to the baseline. */
  function bar(x: number, v: number): string {
    const h = Math.max(0, (v / top_) * plotH);
    if (h < 0.5) return '';
    const r = Math.min(4, h, barW / 2),
      y0 = top + plotH,
      y1 = y0 - h;
    return `M${x} ${y0}V${y1 + r}Q${x} ${y1} ${x + r} ${y1}H${x + barW - r}Q${x + barW} ${y1} ${x + barW} ${y1 + r}V${y0}Z`;
  }
</script>

<figure bind:clientWidth={width}>
  <svg
    width={W}
    height={H}
    viewBox="0 0 {W} {H}"
    role="img"
    aria-label="Minutes practised each day for the last {days.length} days"
  >
    {#each ticks as t}
      <line class="grid" x1={left} x2={W - right} y1={y(t)} y2={y(t)} />
      <text class="axis" x={left - 6} y={y(t) + 4} text-anchor="end">{t}</text>
    {/each}
    <line class="base" x1={left} x2={W - right} y1={top + plotH} y2={top + plotH} />
    {#each days as d, k}
      {@const x = left + k * slot + (slot - barW) / 2}
      <path class="bar" class:dim={picked != null && picked !== k} d={bar(x, d.minutes)} />
      {#if (days.length - 1 - k) % every === 0}
        <text class="axis" x={x + barW / 2} y={H - 8} text-anchor="middle">{d.label}</text>
      {/if}
      {#if picked === k}
        <text class="value" x={x + barW / 2} y={Math.min(y(d.minutes), top + plotH) - 6} text-anchor="middle">
          {d.minutes} min
        </text>
      {/if}
      <!-- the hit area: the whole column, bigger than the bar -->
      <rect
        class="hit"
        x={left + k * slot}
        y={top}
        width={slot}
        height={plotH}
        role="button"
        tabindex="0"
        aria-label="{d.label}: {d.minutes} minutes"
        onpointerenter={() => (picked = k)}
        onpointerleave={() => (picked = null)}
        onclick={() => (picked = picked === k ? null : k)}
        onkeydown={(e) => e.key === 'Enter' && (picked = picked === k ? null : k)}
      />
    {/each}
  </svg>
  <details>
    <summary>Show as a table</summary>
    <table>
      <thead><tr><th>Day</th><th>Minutes</th></tr></thead>
      <tbody>
        {#each days as d}<tr><td>{d.label}</td><td>{d.minutes}</td></tr>{/each}
      </tbody>
    </table>
  </details>
</figure>

<style>
  figure {
    margin: 0;
  }
  svg {
    display: block;
  }
  .grid {
    stroke: #2c303b;
    stroke-width: 1;
  }
  .base {
    stroke: #4a4f5c;
    stroke-width: 1;
  }
  .axis {
    fill: #f3f1ea;
    opacity: 0.6;
    font-size: 11px;
  }
  .value {
    fill: #f3f1ea;
    font-size: 12px;
    font-weight: 700;
  }
  .bar {
    fill: #338ced;
  }
  .bar.dim {
    opacity: 0.45;
  }
  .hit {
    fill: transparent;
    cursor: pointer;
    outline: none;
  }
  details {
    margin-top: 4px;
    font-size: 0.85rem;
  }
  summary {
    opacity: 0.7;
    cursor: pointer;
  }
  table {
    border-collapse: collapse;
    margin-top: 6px;
  }
  td,
  th {
    padding: 2px 12px 2px 0;
    text-align: left;
  }
</style>
