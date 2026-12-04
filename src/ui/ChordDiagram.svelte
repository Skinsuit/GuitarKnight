<script lang="ts">
  // A chord box: six strings, four frets, dots for fingers (with the finger number in each dot), one bar
  // for a barre, ✕ / ○ for muted and open strings. Small boxes leave the numbers out.
  import { BARRE_LABEL, fingering, type Chord } from '../music/chords';
  let {
    chord,
    size = 140,
    numbers = size >= 90
  }: {
    chord: Pick<Chord, 'name' | 'frets' | 'barre'> & Partial<Chord>;
    size?: number;
    /** Show the finger numbers (default: when the box is big enough to read them). */
    numbers?: boolean;
  } = $props();
  const W = 100,
    H = 124,
    x0 = 18,
    y0 = 22,
    gap = 14,
    fretH = 22,
    ROWS = 4;
  const pressed = $derived(chord.frets.filter((f): f is number => !!f));
  const base = $derived(Math.max(...pressed, 0) > ROWS ? Math.min(...pressed) : 1);
  const fy = (fret: number) => y0 + (fret - base + 0.5) * fretH;
  const fingers = $derived(chord.fingers ?? fingering(chord.frets, chord.barre));
  /** Strings under the barre (the bar carries their number, so their own dots are left out). */
  const underBarre = (s: number, fret: number) =>
    !!chord.barre && fret === chord.barre.fret && s >= chord.barre.from && s <= chord.barre.to;
</script>

<svg viewBox="0 0 {W} {H}" width={size} height={size * 1.24} aria-label="{chord.name} diagram">
  {#if base === 1}
    <rect x={x0} y={y0 - 3} width={gap * 5} height="4" fill="currentColor" />
  {:else}
    <text x={x0 - 6} y={y0 + fretH * 0.65} text-anchor="end" font-size="9" fill="currentColor">{base}fr</text>
  {/if}
  {#each Array(ROWS + 1) as _, f}
    <line x1={x0} x2={x0 + gap * 5} y1={y0 + f * fretH} y2={y0 + f * fretH} stroke="currentColor" stroke-opacity=".5" />
  {/each}
  {#each chord.frets as _, s}
    <line
      x1={x0 + s * gap}
      x2={x0 + s * gap}
      y1={y0}
      y2={y0 + ROWS * fretH}
      stroke="currentColor"
      stroke-opacity=".7"
    />
  {/each}
  {#if chord.barre}
    <!-- one finger across several strings -->
    {@const b = chord.barre}
    <rect
      x={x0 + b.from * gap - 6}
      y={fy(b.fret) - 6}
      width={(b.to - b.from) * gap + 12}
      height="12"
      rx="6"
      fill="#f2c14e"
    />
    {#if numbers}
      <text
        class="num"
        x={x0 + ((b.from + b.to) / 2) * gap}
        y={fy(b.fret) + 3.4}
        text-anchor="middle"
        font-size="9"
        font-weight="800"
        fill="#1b1d24"
      >
        {fingers[b.from] ?? 1}
      </text>
    {/if}
  {/if}
  {#each chord.frets as fret, s}
    {#if fret === null}
      <text x={x0 + s * gap} y={y0 - 8} text-anchor="middle" font-size="10" fill="#e4572e">✕</text>
    {:else if fret === 0}
      <circle cx={x0 + s * gap} cy={y0 - 11} r="4" fill="none" stroke="currentColor" />
    {:else if !underBarre(s, fret)}
      <circle cx={x0 + s * gap} cy={fy(fret)} r="6" fill="#f2c14e" />
      {#if numbers && fingers[s]}
        <text
          class="num"
          x={x0 + s * gap}
          y={fy(fret) + 3.4}
          text-anchor="middle"
          font-size="9"
          font-weight="800"
          fill="#1b1d24"
        >
          {fingers[s]}
        </text>
      {/if}
    {/if}
  {/each}
  {#if chord.voicing}
    <text x={x0 + gap * 2.5} y={H - 3} text-anchor="middle" font-size="8.5" fill="currentColor" opacity=".7">
      {BARRE_LABEL[chord.voicing]}
    </text>
  {/if}
</svg>
