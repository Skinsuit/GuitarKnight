<script lang="ts">
  // Standard guitar notation (treble clef, as written — the guitar sounds an octave lower) with tab underneath.
  // Melody notes in songs are written pitches, exactly as in a guitar method book.
  import { tabFor } from '../music/tab';
  import type { MelodyBar, MelodyNote } from '../music/types';

  /** What a tap on a clickable sheet reports (see `pick`). */
  export interface StaffPick {
    bar: number;
    beat: number;
    pos: number;
    note: number;
    area: 'chords' | 'staff' | 'tab';
  }
  interface Props {
    bars: MelodyBar[];
    beatsPerBar?: number;
    barsPerRow?: number;
    labels?: string[];
    current?: { bar: number; step: number } | null;
    marks?: (string | null)[][];
    hideNotes?: boolean;
    noTab?: boolean;
    onpick?: ((pick: StaffPick) => void) | null;
  }
  let {
    bars, // the melody, one array of notes per bar
    beatsPerBar = 4,
    barsPerRow = 4,
    labels = [], // optional text above each bar (e.g. chord names)
    current = null, // { bar, step } — highlights the playing bar and note
    marks = [], // optional per-note colors: [[ '#3bb273' | null ]]
    hideNotes = false, // "from memory": notes fade out, only bar lines and chord names stay
    noTab = false, // leave out the tab under the staff
    onpick = null // makes the sheet clickable: onpick({ bar, beat, pos, note, area })
  }: Props = $props();

  const LEFT = 46,
    STAFF_TOP = 44,
    GAP = 8,
    TAB_TOP = 118,
    TAB_GAP = 9,
    MIN_BAR = 165;
  // The sheet is drawn at the size of its box, with as many bars per row as fit comfortably
  // (never more than barsPerRow), so notes stay readable on a narrow screen.
  let boxWidth = $state(920);
  const ROW_H = $derived(noTab ? 112 : 180);
  const W = $derived(Math.max(300, boxWidth - 20));
  const perRow = $derived(Math.max(1, Math.min(barsPerRow, Math.floor((W - LEFT - 8) / MIN_BAR))));
  const STAFF_BOTTOM = STAFF_TOP + 4 * GAP;
  const LETTERS = 'CDEFGAB';
  const barW = $derived((W - LEFT - 8) / perRow);

  const rows = $derived.by(() => {
    const out: { notes: MelodyBar; index: number }[][] = [];
    for (let i = 0; i < bars.length; i += perRow)
      out.push(bars.slice(i, i + perRow).map((b, k) => ({ notes: b, index: i + k })));
    return out;
  });

  // While a song plays, keep the row being played on screen.
  let rowEls = $state<SVGSVGElement[]>([]);
  const currentRow = $derived(current ? Math.floor(current.bar / perRow) : -1);
  $effect(() => {
    const el = rowEls[currentRow];
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < 60 || r.bottom > window.innerHeight - 110) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });

  // A tap on the sheet: which bar, how far into it (in beats), which staff line/space (pos, 0 = bottom
  // line E4, 1 = the space above, ...), which note is under the finger (or -1), and whether the tap
  // was on the chord names, the staff or the tab.
  function pick(e: PointerEvent, row: { notes: MelodyBar; index: number }[]) {
    if (!onpick) return;
    const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W,
      y = ((e.clientY - r.top) / r.height) * ROW_H;
    const k = Math.floor((x - LEFT) / barW);
    if (k < 0 || k >= row.length) return;
    const bar = row[k];
    const beat = Math.max(0, Math.min(beatsPerBar - 1e-6, ((x - (LEFT + k * barW) - 16) / (barW - 26)) * beatsPerBar));
    let note = -1,
      best = 11;
    bar.notes.forEach((n, j) => {
      const d = Math.abs(xOf(k, n.start) - x);
      if (d < best) {
        best = d;
        note = j;
      }
    });
    const area = y < STAFF_TOP - 14 && note < 0 ? 'chords' : y > TAB_TOP - 6 ? 'tab' : 'staff';
    onpick({ bar: bar.index, beat, pos: Math.round((STAFF_BOTTOM - y) / (GAP / 2)), note, area });
  }

  // staff step relative to the bottom line (E4)
  const pos = (n: MelodyNote) => n.oct! * 7 + LETTERS.indexOf(n.letter!) - (4 * 7 + 2);
  const yOf = (p: number) => STAFF_BOTTOM - p * (GAP / 2);
  const xOf = (barIdxInRow: number, start: number) =>
    LEFT + barIdxInRow * barW + 16 + (start / beatsPerBar) * (barW - 26);
  const isCurrent = (bi: number, n: MelodyNote) =>
    !!current && current.bar === bi && current.step >= n.start * 2 && current.step < (n.start + n.beats) * 2;
  const ledgers = (p: number) => {
    const l: number[] = [];
    for (let q = -2; q >= p; q -= 2) l.push(q);
    for (let q = 10; q <= p; q += 2) l.push(q);
    return l;
  };
</script>

<div class="sheet" bind:clientWidth={boxWidth}>
  {#each rows as row, ri}
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <svg
      bind:this={rowEls[ri]}
      class:pickable={!!onpick}
      onpointerdown={(e) => pick(e, row)}
      viewBox="0 0 {W} {ROW_H}"
      preserveAspectRatio="xMinYMin meet"
    >
      <!-- staff lines -->
      {#each [0, 1, 2, 3, 4] as l}
        <line x1="8" x2={LEFT + row.length * barW} y1={STAFF_TOP + l * GAP} y2={STAFF_TOP + l * GAP} class="ln" />
      {/each}
      <text x="10" y={STAFF_BOTTOM + 6} class="clef">𝄞</text>
      <text x="22" y={STAFF_BOTTOM + 22} class="eight">8</text>
      <!-- tab lines -->
      {#each noTab ? [] : [0, 1, 2, 3, 4, 5] as l}
        <line x1="8" x2={LEFT + row.length * barW} y1={TAB_TOP + l * TAB_GAP} y2={TAB_TOP + l * TAB_GAP} class="ln" />
      {/each}
      {#if !noTab}
        <text x="14" y={TAB_TOP + 14} class="tabl">T</text>
        <text x="14" y={TAB_TOP + 28} class="tabl">A</text>
        <text x="14" y={TAB_TOP + 42} class="tabl">B</text>
      {/if}

      {#each row as bar, k}
        {@const bx = LEFT + k * barW}
        {#if current && current.bar === bar.index}
          <rect x={bx} y={STAFF_TOP - 30} width={barW} height={TAB_TOP + 5 * TAB_GAP - STAFF_TOP + 34} class="hl" />
        {/if}
        <line x1={bx + barW} x2={bx + barW} y1={STAFF_TOP} y2={STAFF_BOTTOM} class="bar" />
        {#if !noTab}<line x1={bx + barW} x2={bx + barW} y1={TAB_TOP} y2={TAB_TOP + 5 * TAB_GAP} class="bar" />{/if}
        {#if labels[bar.index]}<text x={bx + 6} y={STAFF_TOP - 22} class="lbl">{labels[bar.index]}</text>{/if}

        <g opacity={hideNotes ? 0.04 : 1}>
          {#each bar.notes as n, j}
            {@const x = xOf(k, n.start)}
            {@const on = isCurrent(bar.index, n)}
            {@const color = on ? '#e4572e' : (marks[bar.index]?.[j] ?? 'currentColor')}
            {#if n.midi === null}
              <!-- rests -->
              {#if n.beats >= 4}<rect {x} y={STAFF_TOP + GAP} width="10" height="4" fill={color} />
              {:else if n.beats >= 2}<rect {x} y={STAFF_TOP + 2 * GAP - 4} width="10" height="4" fill={color} />
              {:else if n.beats >= 1}<path
                  d="M{x + 2} {STAFF_TOP + 6} l5 7 l-5 6 l5 7 l-3 0 l-3 4"
                  fill="none"
                  stroke={color}
                  stroke-width="2"
                />
              {:else}<path
                  d="M{x + 7} {STAFF_TOP + 14} l-4 14 M{x + 7} {STAFF_TOP + 14} q-3 4 -7 1"
                  fill="none"
                  stroke={color}
                  stroke-width="1.6"
                /><circle cx={x + 1} cy={STAFF_TOP + 14} r="1.8" fill={color} />{/if}
              {#if n.beats === 1.5 || n.beats === 3}<circle
                  cx={x + 14}
                  cy={STAFF_TOP + 2 * GAP - 4}
                  r="1.6"
                  fill={color}
                />{/if}
            {:else}
              {@const p = pos(n)}
              {@const y = yOf(p)}
              {@const up = p < 4}
              {#each ledgers(p) as q}<line x1={x - 9} x2={x + 9} y1={yOf(q)} y2={yOf(q)} class="ln" />{/each}
              {#if n.acc}<text x={x - 17} y={y + 4} class="acc" fill={color}>{n.acc === '#' ? '♯' : '♭'}</text>{/if}
              <ellipse
                cx={x}
                cy={y}
                rx="5.4"
                ry="3.9"
                transform="rotate(-20 {x} {y})"
                fill={n.beats >= 2 ? 'none' : color}
                stroke={color}
                stroke-width="1.6"
              />
              {#if n.beats < 4}
                <line
                  x1={up ? x + 5 : x - 5}
                  x2={up ? x + 5 : x - 5}
                  y1={y}
                  y2={up ? y - 28 : y + 28}
                  stroke={color}
                  stroke-width="1.4"
                />
              {/if}
              {#if n.beats === 0.5 || n.beats === 0.75 || n.beats === 0.25}
                <path
                  d={up ? `M${x + 5} ${y - 28} q 8 8 6 16` : `M${x - 5} ${y + 28} q 8 -8 6 -16`}
                  fill="none"
                  stroke={color}
                  stroke-width="1.6"
                />
              {/if}
              {#if n.beats === 0.25}
                <path
                  d={up ? `M${x + 5} ${y - 21} q 8 8 6 16` : `M${x - 5} ${y + 21} q 8 -8 6 -16`}
                  fill="none"
                  stroke={color}
                  stroke-width="1.6"
                />
              {/if}
              {#if n.beats === 1.5 || n.beats === 3 || n.beats === 0.75}<circle
                  cx={x + 10}
                  cy={p % 2 === 0 ? y - 3 : y}
                  r="1.7"
                  fill={color}
                />{/if}
              {#if !noTab}
                {@const t = tabFor(n.midi - 12)}
                <rect x={x - 6} y={TAB_TOP + (t.string - 1) * TAB_GAP - 7} width="12" height="14" class="tabbg" />
                <text {x} y={TAB_TOP + (t.string - 1) * TAB_GAP + 5} class="fret" fill={color}>{t.fret}</text>
              {/if}
            {/if}
          {/each}
        </g>
      {/each}
    </svg>
  {/each}
</div>

<style>
  .sheet {
    background: #f6f3ea;
    color: #1d1d1d;
    border-radius: 14px;
    padding: 6px 10px;
  }
  svg {
    width: 100%;
    display: block;
  }
  svg.pickable {
    cursor: crosshair;
    touch-action: manipulation;
  }
  .ln {
    stroke: #1d1d1d;
    stroke-width: 1;
    opacity: 0.55;
  }
  .bar {
    stroke: #1d1d1d;
    stroke-width: 1.4;
  }
  .clef {
    font-size: 44px;
    fill: #1d1d1d;
    font-family: 'Noto Music', 'Bravura', 'Apple Symbols', 'Segoe UI Symbol', serif;
  }
  .eight {
    font-size: 9px;
    fill: #1d1d1d;
  }
  .tabl {
    font-size: 13px;
    font-weight: 800;
    fill: #1d1d1d;
    text-anchor: middle;
  }
  .lbl {
    font-size: 13px;
    font-weight: 800;
    fill: #2e86ab;
  }
  .acc {
    font-size: 15px;
  }
  .fret {
    font-size: 13px;
    font-weight: 700;
    text-anchor: middle;
    font-family: system-ui, sans-serif;
  }
  .tabbg {
    fill: #f6f3ea;
  }
  .hl {
    fill: #f2c14e;
    opacity: 0.25;
  }
</style>
