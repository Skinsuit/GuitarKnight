<script lang="ts">
  // The placement check: four quick screens (chords, strums, notes, one timed chord change), then the
  // result. The deciding is in learning/placement.ts; this screen only asks and shows.
  import { UNITS, ALL_LESSONS } from '../../content/curriculum';
  import { SKILL_MAP } from '../../content/skillMap';
  import { chord } from '../../music/chords';
  import { STRUMS } from '../../music/strums';
  import {
    PLACEMENT_CHORDS,
    PLACEMENT_STRUMS,
    applyPlacement,
    checkChange,
    type Placement,
    type PlacementAnswers
  } from '../../learning/placement';
  import { RATINGS } from '../../learning/skillState';
  import type { Progress, Rating } from '../../storage/saveData';
  import ChordDiagram from '../../ui/ChordDiagram.svelte';
  import { glyph } from '../../ui/strumGlyph';
  import ChangeDrill from '../practice/ChangeDrill.svelte';

  let { progress, name, onclose }: { progress: Progress; name: string; onclose: () => void } = $props();

  type Screen = 'chords' | 'strums' | 'notes' | 'check' | 'result';
  let screen = $state<Screen>('chords');
  let answers = $state<PlacementAnswers>({ chords: [], strums: [], notes: 'none', check: null });
  let cpm = $state(30);
  let result = $state<Placement | null>(null);

  const CHORD_LABEL: Record<string, string> = {
    'F:mini': 'F (small)',
    'F:full': 'F (full barre)',
    power: 'Power chords',
    colour: 'Colour chords'
  };
  const CHORD_SHAPE: Record<string, string> = { power: 'E5', colour: 'Cadd9' };
  const NOTES: { value: PlacementAnswers['notes']; label: string; sub: string }[] = [
    { value: 'none', label: 'Not yet', sub: 'Chords only so far' },
    { value: 'top', label: 'The top three strings', sub: 'G, B and high E' },
    { value: 'all', label: 'All six strings', sub: 'Low E up to high E, first position' }
  ];
  const pattern = (s: string) => (STRUMS[4][s] ?? STRUMS[3][s] ?? []).map(glyph).join(' ');

  const change = $derived(checkChange(answers, SKILL_MAP));
  const changeChords = $derived(change ? change.slice('change:'.length).split('|') : []);

  function toggle(list: string[], item: string) {
    const k = list.indexOf(item);
    if (k >= 0) list.splice(k, 1);
    else list.push(item);
  }
  function afterNotes() {
    screen = change ? 'check' : 'result';
    if (!change) finish();
  }
  function rateCheck(r: Rating | null) {
    answers.check = r;
    finish();
  }
  function finish() {
    result = applyPlacement(
      progress,
      $state.snapshot(answers),
      UNITS,
      SKILL_MAP,
      change ? { skill: change, cpm } : null
    );
    screen = 'result';
  }
  const startLesson = $derived(result?.start ? ALL_LESSONS.find((l) => l.id === result!.start) : null);
</script>

<div class="place">
  <div class="top">
    <button class="ghost" onclick={onclose}>← Quest</button>
    <h2>📍 Find {name}'s level</h2>
  </div>

  {#if screen === 'chords'}
    <h3>Which chords can you play, with every string ringing?</h3>
    <p class="sub">Tap all the ones you know. It's fine to tap none!</p>
    <div class="chords">
      {#each PLACEMENT_CHORDS as c}
        {@const shape = chord(CHORD_SHAPE[c] ?? c, 1)}
        <button class="tile" class:sel={answers.chords.includes(c)} onclick={() => toggle(answers.chords, c)}>
          <b>{CHORD_LABEL[c] ?? c}</b>
          <ChordDiagram chord={shape} size={64} />
          {#if CHORD_SHAPE[c]}<small>{c === 'power' ? 'E5, A5, G5…' : 'Cadd9, Dsus4, Em7…'}</small>{/if}
        </button>
      {/each}
    </div>
    <button class="next" onclick={() => (screen = 'strums')}>Next →</button>
  {:else if screen === 'strums'}
    <h3>Which strums can you keep going for 8 bars?</h3>
    <p class="sub">↓ down · ↑ up · · miss the strings · B bass note · numbers = pick that string</p>
    <div class="strums">
      {#each PLACEMENT_STRUMS as s}
        <button class="chip" class:sel={answers.strums.includes(s)} onclick={() => toggle(answers.strums, s)}>
          <b>{s}</b><span>{pattern(s)}</span>
        </button>
      {/each}
    </div>
    <button class="next" onclick={() => (screen = 'notes')}>Next →</button>
  {:else if screen === 'notes'}
    <h3>Can you read notes on the staff and play them?</h3>
    <div class="notes">
      {#each NOTES as n}
        <button
          class="chip big"
          onclick={() => {
            answers.notes = n.value;
            afterNotes();
          }}
        >
          <b>{n.label}</b><span>{n.sub}</span>
        </button>
      {/each}
    </div>
  {:else if screen === 'check'}
    <h3>Quick check: {changeChords.join(' ↔ ')}</h3>
    <p class="sub">
      Press Start and change chord every 2 beats, in time with the click: that's 30 changes a minute. Then tell us how
      it went.
    </p>
    <ChangeDrill chords={changeChords} bpm={60} beats={2} ontempo={(bpm, beats) => (cpm = bpm / beats)} />
    <div class="rate">
      {#each RATINGS as x}
        <button class="r{x.r}" onclick={() => rateCheck(x.r)}><span>{x.emoji}</span>{x.label}</button>
      {/each}
    </div>
    <button class="link" onclick={() => rateCheck(null)}>Skip the check</button>
  {:else if result}
    <div class="result">
      {#if startLesson}
        <p class="big">📍 You start at <b>{startLesson.title}</b></p>
        <p>Unit {UNITS.findIndex((u) => u.id === startLesson.unit.id) + 1}: {startLesson.unit.title}</p>
      {:else}
        <p class="big">📍 You know everything in the main quest! Try the bonus songbooks and harder song levels.</p>
      {/if}
      {#if result.placed.length}
        <p>
          {result.placed.length}
          {result.placed.length === 1 ? 'lesson is' : 'lessons are'} marked 📍 — you can still open them any time. Your warm-ups
          will check those skills over the next few days.
        </p>
      {:else}
        <p>Starting from the beginning is the best plan. Every lesson builds on the one before.</p>
      {/if}
      <button class="next" onclick={onclose}>Start my quest →</button>
    </div>
  {/if}
</div>

<style>
  .place {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    text-align: center;
  }
  .top {
    align-self: stretch;
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .top h2 {
    margin: 0;
  }
  h3 {
    margin: 8px 0 0;
  }
  .sub {
    margin: 0;
    opacity: 0.75;
  }
  .ghost {
    background: none;
    border: 1px solid #444;
    color: inherit;
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 0.95rem;
  }
  .chords {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
    gap: 8px;
    width: 100%;
  }
  .tile,
  .chip {
    background: #1f222b;
    border: 3px solid transparent;
    color: inherit;
    border-radius: 14px;
    padding: 6px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }
  .tile small {
    font-size: 0.7rem;
    opacity: 0.7;
  }
  .sel {
    border-color: #3bb273;
    background: #3bb27333;
  }
  .strums,
  .notes {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: center;
  }
  .chip {
    padding: 10px 16px;
    font-size: 1rem;
  }
  .chip span {
    font-size: 0.95rem;
    opacity: 0.8;
    letter-spacing: 0.08em;
  }
  .chip.big {
    min-width: 220px;
    padding: 16px;
    font-size: 1.1rem;
  }
  .next {
    font-size: 1.2rem;
    font-weight: 800;
    padding: 12px 34px;
    border-radius: 16px;
    border: none;
    background: #3bb273;
    color: #fff;
  }
  .rate {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .rate button {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 120px;
    font-size: 1rem;
    font-weight: 800;
    padding: 10px 16px;
    border-radius: 16px;
    border: none;
    color: #fff;
  }
  .rate span {
    font-size: 1.6rem;
  }
  .r3 {
    background: #3bb273;
  }
  .r2 {
    background: #c9a227;
    color: #14161c !important;
  }
  .r1 {
    background: #b5523b;
  }
  .link {
    background: none;
    border: none;
    color: #5dade2;
    text-decoration: underline;
  }
  .result {
    max-width: 560px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
  }
  .result p {
    margin: 0;
  }
  .big {
    font-size: 1.3rem;
  }
</style>
