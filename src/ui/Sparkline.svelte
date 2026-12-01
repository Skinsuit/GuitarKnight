<script lang="ts">
  // A small line of how a measure changed over practice runs (oldest on the left), ending in a dot.
  let { values, label }: { values: number[]; label: string } = $props();
  const W = 96,
    H = 28,
    pad = 4;
  const lo = $derived(Math.min(...values)),
    hi = $derived(Math.max(...values));
  const point = (v: number, k: number): [number, number] => [
    pad + (k / Math.max(1, values.length - 1)) * (W - 2 * pad),
    H - pad - ((v - lo) / Math.max(1, hi - lo)) * (H - 2 * pad)
  ];
  const line = $derived(values.map((v, k) => point(v, k).join(' ')).join(' L'));
  const end = $derived(point(values.at(-1)!, values.length - 1));
</script>

<svg viewBox="0 0 {W} {H}" width={W} height={H} role="img" aria-label={label}>
  <title>{label}</title>
  <path d="M{line}" fill="none" stroke="#338ced" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
  <circle cx={end[0]} cy={end[1]} r="4" fill="#338ced" stroke="#1f222b" stroke-width="2" />
</svg>
