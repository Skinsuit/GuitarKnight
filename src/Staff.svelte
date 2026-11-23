<script>
  // Standard guitar notation (treble clef, as written — the guitar sounds an octave lower) with tab underneath.
  // Melody notes in songs are written pitches, exactly as in a guitar method book.
  import { tabFor } from './audio/tab.js';
  let {
    bars,                 // [[{ midi, start, beats, letter, acc, oct }]]
    beatsPerBar = 4,
    barsPerRow = 4,
    labels = [],          // optional text above each bar (e.g. chord names)
    current = null,       // { bar, step } — highlights the playing bar and note
    marks = []            // optional per-note colors: [[ '#3bb273' | null ]]
  } = $props();

  const LEFT = 46, STAFF_TOP = 44, GAP = 8, TAB_TOP = 118, TAB_GAP = 9, ROW_H = 180, MIN_BAR = 165;
  // The sheet is drawn at the size of its box, with as many bars per row as fit comfortably
  // (never more than barsPerRow), so notes stay readable on a narrow screen.
  let boxWidth = $state(920);
  const W = $derived(Math.max(300, boxWidth - 20));
  const perRow = $derived(Math.max(1, Math.min(barsPerRow, Math.floor((W - LEFT - 8) / MIN_BAR))));
  const STAFF_BOTTOM = STAFF_TOP + 4 * GAP;
  const LETTERS = 'CDEFGAB';
  const barW = $derived((W - LEFT - 8) / perRow);

  const rows = $derived.by(() => {
    const out = [];
    for (let i = 0; i < bars.length; i += perRow) out.push(bars.slice(i, i + perRow).map((b, k) => ({ notes: b, index: i + k })));
    return out;
  });

  // While a song plays, keep the row being played on screen.
  let rowEls = $state([]);
  const currentRow = $derived(current ? Math.floor(current.bar / perRow) : -1);
  $effect(() => {
    const el = rowEls[currentRow];
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < 60 || r.bottom > window.innerHeight - 110) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });

  // staff step relative to the bottom line (E4)
  const pos = (n) => n.oct * 7 + LETTERS.indexOf(n.letter) - (4 * 7 + 2);
  const yOf = (p) => STAFF_BOTTOM - p * (GAP / 2);
  const xOf = (barIdxInRow, start) => LEFT + barIdxInRow * barW + 16 + (start / beatsPerBar) * (barW - 26);
  const isCurrent = (bi, n) => current && current.bar === bi && current.step >= n.start * 2 && current.step < (n.start + n.beats) * 2;
  const ledgers = (p) => {
    const l = [];
    for (let q = -2; q >= p; q -= 2) l.push(q);
    for (let q = 10; q <= p; q += 2) l.push(q);
    return l;
  };
</script>

<div class="sheet" bind:clientWidth={boxWidth}>
  {#each rows as row, ri}
    <svg bind:this={rowEls[ri]} viewBox="0 0 {W} {ROW_H}" preserveAspectRatio="xMinYMin meet">
      <!-- staff lines -->
      {#each [0, 1, 2, 3, 4] as l}
        <line x1="8" x2={LEFT + row.length * barW} y1={STAFF_TOP + l * GAP} y2={STAFF_TOP + l * GAP} class="ln" />
      {/each}
      <text x="10" y={STAFF_BOTTOM + 6} class="clef">𝄞</text>
      <text x="22" y={STAFF_BOTTOM + 22} class="eight">8</text>
      <!-- tab lines -->
      {#each [0, 1, 2, 3, 4, 5] as l}
        <line x1="8" x2={LEFT + row.length * barW} y1={TAB_TOP + l * TAB_GAP} y2={TAB_TOP + l * TAB_GAP} class="ln" />
      {/each}
      <text x="14" y={TAB_TOP + 14} class="tabl">T</text>
      <text x="14" y={TAB_TOP + 28} class="tabl">A</text>
      <text x="14" y={TAB_TOP + 42} class="tabl">B</text>

      {#each row as bar, k}
        {@const bx = LEFT + k * barW}
        {#if current && current.bar === bar.index}
          <rect x={bx} y={STAFF_TOP - 30} width={barW} height={TAB_TOP + 5 * TAB_GAP - STAFF_TOP + 34} class="hl" />
        {/if}
        <line x1={bx + barW} x2={bx + barW} y1={STAFF_TOP} y2={STAFF_BOTTOM} class="bar" />
        <line x1={bx + barW} x2={bx + barW} y1={TAB_TOP} y2={TAB_TOP + 5 * TAB_GAP} class="bar" />
        {#if labels[bar.index]}<text x={bx + 6} y={STAFF_TOP - 22} class="lbl">{labels[bar.index]}</text>{/if}

        {#each bar.notes as n, j}
          {@const x = xOf(k, n.start)}
          {@const on = isCurrent(bar.index, n)}
          {@const color = on ? '#e4572e' : marks[bar.index]?.[j] ?? 'currentColor'}
          {#if n.midi === null}
            <!-- rests -->
            {#if n.beats >= 4}<rect x={x} y={STAFF_TOP + GAP} width="10" height="4" fill={color} />
            {:else if n.beats >= 2}<rect x={x} y={STAFF_TOP + 2 * GAP - 4} width="10" height="4" fill={color} />
            {:else if n.beats >= 1}<path d="M{x + 2} {STAFF_TOP + 6} l5 7 l-5 6 l5 7 l-3 0 l-3 4" fill="none" stroke={color} stroke-width="2" />
            {:else}<path d="M{x + 7} {STAFF_TOP + 14} l-4 14 M{x + 7} {STAFF_TOP + 14} q-3 4 -7 1" fill="none" stroke={color} stroke-width="1.6" /><circle cx={x + 1} cy={STAFF_TOP + 14} r="1.8" fill={color} />{/if}
            {#if n.beats === 1.5 || n.beats === 3}<circle cx={x + 14} cy={STAFF_TOP + 2 * GAP - 4} r="1.6" fill={color} />{/if}
          {:else}
            {@const p = pos(n)}
            {@const y = yOf(p)}
            {@const up = p < 4}
            {#each ledgers(p) as q}<line x1={x - 9} x2={x + 9} y1={yOf(q)} y2={yOf(q)} class="ln" />{/each}
            {#if n.acc}<text x={x - 17} y={y + 4} class="acc" fill={color}>{n.acc === '#' ? '♯' : '♭'}</text>{/if}
            <ellipse cx={x} cy={y} rx="5.4" ry="3.9" transform="rotate(-20 {x} {y})"
              fill={n.beats >= 2 ? 'none' : color} stroke={color} stroke-width="1.6" />
            {#if n.beats < 4}
              <line x1={up ? x + 5 : x - 5} x2={up ? x + 5 : x - 5} y1={y} y2={up ? y - 28 : y + 28} stroke={color} stroke-width="1.4" />
            {/if}
            {#if n.beats === 0.5 || n.beats === 0.75 || n.beats === 0.25}
              <path d={up ? `M${x + 5} ${y - 28} q 8 8 6 16` : `M${x - 5} ${y + 28} q 8 -8 6 -16`} fill="none" stroke={color} stroke-width="1.6" />
            {/if}
            {#if n.beats === 0.25}
              <path d={up ? `M${x + 5} ${y - 21} q 8 8 6 16` : `M${x - 5} ${y + 21} q 8 -8 6 -16`} fill="none" stroke={color} stroke-width="1.6" />
            {/if}
            {#if n.beats === 1.5 || n.beats === 3 || n.beats === 0.75}<circle cx={x + 10} cy={p % 2 === 0 ? y - 3 : y} r="1.7" fill={color} />{/if}
            {@const t = tabFor(n.midi - 12)}
            <rect x={x - 6} y={TAB_TOP + (t.string - 1) * TAB_GAP - 7} width="12" height="14" class="tabbg" />
            <text x={x} y={TAB_TOP + (t.string - 1) * TAB_GAP + 5} class="fret" fill={color}>{t.fret}</text>
          {/if}
        {/each}
      {/each}
    </svg>
  {/each}
</div>

<style>
  .sheet { background:#f6f3ea; color:#1d1d1d; border-radius:14px; padding:6px 10px; }
  svg { width:100%; display:block; }
  .ln { stroke:#1d1d1d; stroke-width:1; opacity:.55; }
  .bar { stroke:#1d1d1d; stroke-width:1.4; }
  .clef { font-size:44px; fill:#1d1d1d; font-family: "Noto Music", "Bravura", "Apple Symbols", "Segoe UI Symbol", serif; }
  .eight { font-size:9px; fill:#1d1d1d; }
  .tabl { font-size:13px; font-weight:800; fill:#1d1d1d; text-anchor:middle; }
  .lbl { font-size:13px; font-weight:800; fill:#2e86ab; }
  .acc { font-size:15px; }
  .fret { font-size:13px; font-weight:700; text-anchor:middle; font-family: system-ui, sans-serif; }
  .tabbg { fill:#f6f3ea; }
  .hl { fill:#f2c14e; opacity:.25; }
</style>
