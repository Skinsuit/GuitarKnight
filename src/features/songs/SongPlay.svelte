<script lang="ts">
  // The song player: the band backing, chord boxes and strum pattern, sheet music, levels, loops,
  // mix switches, and the practice modes (from memory, jump in, performance).
  //
  // The melody note check: in melody mode, the microphone listens while the player plays the tune
  // and each note is compared with the sheet music (learning/micChecks.ts). While it listens the band
  // plays only drums, so the mic hears the player, not the band.
  import { onDestroy, untrack } from 'svelte';
  import { startNoteListener } from '../../audio/micListener';
  import { scoreNotes, type NotesResult, type TimedNote } from '../../learning/micChecks';
  import { chord as getChord, isBarreChord } from '../../music/chords';
  import { SongPlayer } from '../../audio/songPlayer';
  import ChordDiagram from '../../ui/ChordDiagram.svelte';
  import BarreSwitch from '../../ui/BarreSwitch.svelte';
  import { barreStage, session } from '../../app/session.svelte.js';
  import { glyph } from '../../ui/strumGlyph';
  import Staff from '../../ui/Staff.svelte';
  import { parseMelody } from '../../music/melody';
  import { arrangement, levelCount, stars } from '../../music/songFormat';
  import * as snd from '../../audio/synth';
  import type { Chord } from '../../music/chords';
  import type { Mix, StepInfo } from '../../audio/songPlayer';
  import type { Song } from '../../music/types';

  type Mode = 'chords' | 'melody' | 'duet';
  /** The band-part switches under the song. */
  const MIX_BUTTONS: [keyof Mix, string][] = [
    ['melody', '🎼 Melody'],
    ['drums', '🥁 Drums'],
    ['bass', '🎸 Bass'],
    ['guitar', '🎶 Strums'],
    ['click', '⏱ Click']
  ];
  interface Props {
    song: Song;
    onback?: () => void;
    onedit?: () => void;
    onroom?: () => void;
    initialMode?: Mode;
    initialTempo?: number;
    initialLoop?: number | null;
    initialLevel?: number;
    memory?: boolean;
    jumpIn?: boolean;
    stage?: boolean;
    /** Told the tempo whenever it changes, so a lesson can record the speed it was played at. */
    ontempo?: (bpm: number) => void;
    /** Told the melody note check's score (0–100) when one finishes. */
    oncheck?: (score: number) => void;
    /** true: the band plays the player's part too (guitar, or the tune in melody mode); false: it leaves it to them. */
    help?: boolean;
    /** With initialLoop: loop just these bars of the section, [first, last + 1). */
    initialBars?: [number, number] | null;
    /** Lesson view: the music, the tempo and Play; levels, modes, band switches and sections under "More". */
    simple?: boolean;
  }
  let {
    song: base,
    onback,
    onedit,
    onroom,
    initialMode = 'chords',
    initialTempo,
    initialLoop = null,
    initialLevel = 0,
    memory = false, // play from memory: chord names and notes hidden (with a Peek button)
    jumpIn = false, // start from a random part of the song, like jumping back in after a slip
    stage = false, // performance: whole song, no loops, applause at the end
    ontempo,
    oncheck,
    help,
    initialBars = null,
    simple = false
  }: Props = $props();
  let more = $state(false);
  // The props give starting values (the parent rebuilds this screen for a new song or lesson step).
  const initial = untrack(() => ({
    base,
    initialMode,
    initialTempo,
    initialLoop,
    initialLevel,
    memory,
    jumpIn,
    help,
    initialBars
  }));
  let level = $state(Math.min(initial.initialLevel, levelCount(initial.base) - 1)); // 0 = basic, 1+ = harder arrangements
  const song = $derived(arrangement(base, level));
  let tempo = $state(initial.initialTempo ?? arrangement(initial.base, initial.initialLevel).practiceTempo);
  $effect(() => ontempo?.(tempo));
  let loop = $state<number | null>(initial.initialLoop); // section index, or null = whole song
  let bars = $state<[number, number] | null>(initial.initialLoop != null ? initial.initialBars : null); // bars of the loop
  let byEar = $state(initial.memory); // hide chord names
  let peek = $state(false); // memory mode: show everything while held
  let bow = $state(false); // stage mode: the song finished — take a bow!
  const hasMelody = $derived(song.sections.some((x) => x.melody));
  let mix = $state<Mix>({
    drums: true,
    bass: true,
    guitar: true,
    melody: initial.base.sections.some((x) => x.melody),
    click: false
  });
  let playing = $state(false);
  let pos = $state<StepInfo | null>(null); // latest step info from the player
  let player: SongPlayer | undefined;
  let mode = $state<Mode>('chords'); // chords | melody | duet
  const hasBarre = $derived(song.sections.some((x) => x.bars.flat().some(isBarreChord)));

  // Who plays what: in melody mode the player plays the tune; in duet mode both parts are human.
  function setMode(m: Mode) {
    mode = m;
    if (m === 'chords') Object.assign(mix, { guitar: true, melody: hasMelody });
    if (m === 'melody') Object.assign(mix, { guitar: true, melody: false });
    if (m === 'duet') Object.assign(mix, { guitar: false, melody: false });
  }
  if (initial.initialMode !== 'chords' && initial.base.sections.some((x) => x.melody)) setMode(initial.initialMode);
  // a lesson can say whether the band plays the player's part (help) or leaves it to them
  untrack(() => {
    if (initial.help == null) return;
    if (mode === 'melody') mix.melody = initial.help;
    else if (mode === 'chords') mix.guitar = initial.help;
  });
  function setLevel(n: number) {
    stop();
    level = n;
    if (loop != null && loop >= song.sections.length) loop = null;
    if (!hasMelody && mode !== 'chords') setMode('chords');
  }
  const sheetSection = $derived(
    pos?.section ??
      loop ??
      Math.max(
        0,
        song.sections.findIndex((x) => x.melody)
      )
  );
  const sheet = $derived.by(() => {
    const sec = song.sections[sheetSection];
    if (!sec?.melody) return null;
    return {
      name: sec.name,
      bars: parseMelody(sec.melody, song.timeSig, sec.name, sec.bars.length).bars,
      labels: sec.bars.map((b) => (byEar && !peek ? '' : b.map(shown).join(' ')))
    };
  });
  // Jump in: loop a random part of the song (a different one each time "New spot" is pressed).
  function newSpot() {
    const n = song.sections.length;
    if (n < 2) {
      loop = 0;
      return;
    }
    let k: number;
    do k = Math.floor(Math.random() * n);
    while (k === loop);
    loop = k;
    if (playing) {
      stop();
      void play();
    }
  }
  if (initial.jumpIn) newSpot();

  const sheetPos = $derived(
    pos && !pos.countIn && pos.section === sheetSection ? { bar: pos.bar!, step: pos.step } : null
  );

  // The melody note check: armed with the 🎤 button, it runs for one play-through.
  const canListen = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
  let checkNotes = $state(false);
  let listening = $state(false);
  let noteResult = $state<NotesResult | null>(null);
  let micError = $state('');
  let stopMic: (() => void) | null = null;
  let due: TimedNote[] = [];
  let heard: TimedNote[] = [];
  let savedMix: Mix | null = null;
  const seconds = () => performance.now() / 1000;

  /** Notes the tune plays during this eighth-note step, with when each is due. */
  function noteDue(info: StepInfo) {
    if (info.countIn || info.section == null || info.bar == null) return;
    const sec = song.sections[info.section];
    if (!sec.melody) return;
    const bar = parseMelody(sec.melody, song.timeSig, sec.name, sec.bars.length).bars[info.bar] ?? [];
    const from = info.step / 2;
    for (const n of bar)
      if (n.midi !== null && n.start >= from && n.start < from + 0.5)
        due.push({ t: seconds() + ((n.start - from) * 60) / tempo, midi: n.midi });
  }

  async function startListening() {
    due = [];
    heard = [];
    noteResult = null;
    try {
      stopMic = await startNoteListener((midi) => heard.push({ t: seconds(), midi }));
    } catch {
      micError = 'The microphone is not available here.';
      checkNotes = false;
      return false;
    }
    savedMix = { ...mix };
    Object.assign(mix, { drums: true, bass: false, guitar: false, melody: false, click: false });
    listening = true;
    return true;
  }
  function finishListening() {
    if (!listening) return;
    stopMic?.();
    stopMic = null;
    listening = false;
    if (savedMix) Object.assign(mix, savedMix);
    savedMix = null;
    const now = seconds();
    const r = scoreNotes(
      due.filter((n) => n.t < now - 0.9),
      heard
    );
    if (r.expected) {
      noteResult = r;
      oncheck?.(r.score);
    }
  }

  /** Remembers when this song was last played (the song list can sort by it). */
  function notePlayed() {
    const p = session.profile?.progress;
    if (!p) return;
    if (!p.played) p.played = {};
    p.played[base.id] = Date.now();
  }

  async function play() {
    if (checkNotes && mode === 'melody' && !(await startListening())) return;
    notePlayed();
    player = new SongPlayer(song, {
      getTempo: () => tempo,
      getMix: () => mix,
      getLoop: () => loop,
      getBars: () => bars,
      getBarre: barreStage,
      onStep: (info) => {
        pos = info;
        if (listening) noteDue(info);
      },
      onEnd: () => {
        playing = false;
        pos = null;
        finishListening();
        if (stage) {
          bow = true;
          const ctx = snd.audioContext();
          snd.applause(ctx, ctx.destination, ctx.currentTime + 0.05);
        }
      }
    });
    bow = false;
    player.start();
    playing = true;
  }
  function stop() {
    player?.stop();
    playing = false;
    pos = null;
    finishListening();
  }
  function toggleLoop(i: number) {
    loop = loop === i ? null : i;
    bars = null;
    if (playing) {
      stop();
      void play();
    }
  }
  onDestroy(stop);

  const waiting = $derived(getChord(song.sections[loop ?? 0].bars[0][0], barreStage()));
  const current = $derived<Chord>(pos?.chord ?? waiting);
  const shown = (name: string) => name.replace(/:(easy|mini|full)$/, '');
  const barLabel = (b: string[]) => b.map(label).join(' ');
  const label = (name: string) => (byEar && !peek ? '?' : shown(name));
</script>

<div class="top">
  {#if onback}<button
      class="ghost"
      onclick={() => {
        stop();
        onback();
      }}
    >
      ← Songs
    </button>{/if}
  <h2>{song.title} <small>{song.artist}</small></h2>
  {#if onroom}<button
      class="ghost learn"
      onclick={() => {
        stop();
        onroom();
      }}
    >
      🏅 Practice room
    </button>{/if}
  {#if onedit}<button
      class="ghost"
      onclick={() => {
        stop();
        onedit();
      }}
    >
      ✏️ Edit
    </button>{/if}
</div>
{#if levelCount(base) > 1 && (!simple || more)}
  <div class="levels">
    {#each Array(levelCount(base)).keys() as n}
      <button class:sel={level === n} onclick={() => setLevel(n)}>
        <b>{stars(n)}</b>
        {arrangement(base, n).levelName}
      </button>
    {/each}
  </div>
{/if}
{#if song.notes}<p class="notes">{song.notes}</p>{/if}
{#if stage}
  <div class="banner stagebar">
    🎤 <b>Performance.</b> Play it all the way through. If you slip, keep going — the audience won't notice if you don't stop!
  </div>
{/if}
{#if memory}
  <div class="banner">
    🙈 <b>From memory.</b> The chord names{hasMelody ? ' and notes' : ''} are hidden.
    <button
      class="peek"
      onpointerdown={() => (peek = true)}
      onpointerup={() => (peek = false)}
      onpointerleave={() => (peek = false)}
    >
      👀 Hold to peek
    </button>
  </div>
{/if}
{#if jumpIn}
  <div class="banner">
    🎲 <b>Jump in!</b> Start from the <b>{song.sections[loop ?? 0].name}</b>, as if you'd slipped and are coming back
    in.
    <button class="peek" onclick={newSpot}>🎲 New spot</button>
  </div>
{/if}
{#if bow}
  <div class="bow">👏 Take a bow! 🙇</div>
{/if}
{#if bars && loop != null}
  <div class="banner">
    🔁 <b>Looping the trickiest bars:</b>
    {song.sections[loop].name}, bars {bars[0] + 1}–{bars[1]}. Slow and clean, round and round.
    <button class="peek" onclick={() => (bars = null)}>Whole {song.sections[loop].name.toLowerCase()}</button>
  </div>
{/if}

{#if hasMelody && (!simple || more)}
  <div class="modes">
    <button class:sel={mode === 'chords'} onclick={() => setMode('chords')}>🎸 Chords</button>
    <button class:sel={mode === 'melody'} onclick={() => setMode('melody')}>🎼 Play the melody</button>
    <button class:sel={mode === 'duet'} onclick={() => setMode('duet')}>👥 Duet</button>
  </div>
{/if}

{#snippet chordPanel()}
  <div class="stage">
    <div class="now">
      {#if pos?.countIn}
        <div class="count">{pos.beat + 1}</div>
        <p>Get ready…</p>
      {:else}
        <div class="big">{label(current.name)}</div>
        {#if !byEar || peek}<ChordDiagram chord={current} size={130} />{/if}
      {/if}
    </div>
    <div class="side">
      <p class="lbl">Next</p>
      <div class="next">{pos?.nextChord ? label(pos.nextChord.name) : '—'}</div>
      <p class="lbl">{song.strumName} · {song.timeSig}/4{song.swing ? ' · swing' : ''}</p>
      <div class="strum">
        {#each song.strum as d, i}
          <span class:on={playing && !pos?.countIn && pos?.step === i} class:rest={!d}>{glyph(d)}</span>
        {/each}
      </div>
      <div class="beats">
        {#each Array(song.timeSig).keys() as b}<span class:on={playing && pos?.beat === b}>{b + 1}</span>{/each}
      </div>
    </div>
  </div>
{/snippet}

{#snippet sheetPanel(perRow: number)}
  {#if pos?.countIn}
    <div class="countrow"><span class="count small">{pos.beat + 1}</span> Get ready…</div>
  {/if}
  {#if sheet}
    <p class="lbl sheetlbl">{sheet.name} — melody</p>
    <Staff
      bars={sheet.bars}
      beatsPerBar={song.timeSig}
      barsPerRow={perRow}
      labels={sheet.labels}
      current={sheetPos}
      hideNotes={memory && !peek}
    />
  {:else}
    <p class="nomel">No melody written for this section — strum along!</p>
  {/if}
{/snippet}

{#if mode === 'chords'}
  {@render chordPanel()}
{:else if mode === 'melody'}
  <div class="melwrap">{@render sheetPanel(4)}</div>
  <p class="hint">You play the tune. Tap 🎼 Melody below to hear it first.</p>
  {#if canListen}
    <div class="notecheck">
      {#if listening}
        <p class="live">🎤 <b>Listening to your notes…</b> the band plays just drums.</p>
      {:else}
        {#if noteResult}
          <p>🎤 <b>{noteResult.right} of {noteResult.expected} notes right</b> ({noteResult.score}%)</p>
        {/if}
        <button class="mic" class:sel={checkNotes} disabled={playing} onclick={() => (checkNotes = !checkNotes)}>
          🎤 {checkNotes ? 'Note check on — press Play' : 'Check my notes'}
        </button>
      {/if}
      {#if micError}<p class="err">{micError}</p>{/if}
    </div>
  {/if}
{:else}
  <div class="duet">
    <div class="part">
      <h3>🎸 Player 1 — chords</h3>
      {@render chordPanel()}
    </div>
    <div class="part">
      <h3>🎼 Player 2 — melody</h3>
      {@render sheetPanel(2)}
    </div>
  </div>
  <p class="hint">Swap parts each time through! The band plays drums and bass; you two play the rest.</p>
{/if}

<div class="mix">
  {#if !simple || more}
    <div class="toggles">
      {#each MIX_BUTTONS as [k, t]}
        {#if k !== 'melody' || hasMelody}
          <button class:sel={mix[k]} onclick={() => (mix[k] = !mix[k])}>{t}</button>
        {/if}
      {/each}
      <button class:sel={byEar} onclick={() => (byEar = !byEar)}>👂 By ear</button>
    </div>
  {:else}
    <p class="hint">
      {mode === 'melody'
        ? mix.melody
          ? '🎼 The band plays the tune with you.'
          : '🎸 Your turn: the band leaves the tune to you.'
        : mix.guitar
          ? '🎶 The band strums along with you.'
          : '🎸 Your turn: the band leaves the strumming to you.'}
    </p>
  {/if}
  {#if hasBarre}<BarreSwitch />{/if}
</div>

{#if !simple || more}
  <div class="sections">
    {#each song.sections as s, i}
      <div class="sec" class:active={pos?.section === i} class:looped={loop === i}>
        <div class="sechead">
          <b>{s.name}</b>{#if s.repeat > 1}<small> ×{s.repeat}</small>{/if}
          {#if !stage}<button class="loopbtn" onclick={() => toggleLoop(i)}>
              {loop === i ? '🔁 Looping' : 'Loop'}
            </button>{/if}
        </div>
        <div class="bars">
          {#each s.bars as c, b}
            <span
              class:hit={pos?.section === i && pos?.bar === b}
              class:inloop={loop === i && bars != null && b >= bars[0] && b < bars[1]}
            >
              {barLabel(c)}
            </span>
          {/each}
        </div>
      </div>
    {/each}
  </div>
{/if}

<div class="controls">
  <div class="tempo">
    <button onclick={() => (tempo = Math.max(40, tempo - 5))}>−</button>
    <div><b>{tempo}</b><small>BPM (song: {song.tempo})</small></div>
    <button onclick={() => (tempo = Math.min(160, tempo + 5))}>+</button>
  </div>

  <button class="go" class:stop={playing} onclick={() => (playing ? stop() : void play())}>
    {playing ? 'Stop' : '▶ Play'}
  </button>
</div>
{#if simple}
  <p class="morewrap">
    <button class="more" onclick={() => (more = !more)}>⚙️ {more ? 'Fewer controls' : 'More controls'}</button>
  </p>
{/if}

<style>
  .morewrap {
    text-align: center;
  }
  .more {
    background: none;
    border: none;
    color: #5dade2;
    text-decoration: underline;
    font-size: 0.9rem;
  }
  .bars .inloop {
    outline: 2px solid #f2c14e;
  }
  .notecheck {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    margin: 6px 0 10px;
    text-align: center;
  }
  .notecheck p {
    margin: 0;
  }
  .notecheck .live {
    color: #f2c14e;
  }
  .notecheck .err {
    color: #e4572e;
  }
  .mic {
    padding: 8px 16px;
    border-radius: 14px;
    border: 2px solid #2e86ab;
    background: none;
    color: inherit;
    font-size: 0.95rem;
    font-weight: 700;
  }
  .mic.sel {
    background: #2e86ab55;
  }
  h2 {
    margin: 8px 0;
  }
  .banner {
    background: #2e86ab26;
    border: 1px solid #2e86ab;
    border-radius: 12px;
    padding: 10px 14px;
    margin: 10px 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
  }
  .banner.stagebar {
    background: #e4572e1f;
    border-color: #e4572e;
  }
  .peek {
    margin-left: auto;
    background: #2c303b;
    border: none;
    color: inherit;
    padding: 8px 14px;
    border-radius: 10px;
    font-weight: 700;
    user-select: none;
    -webkit-user-select: none;
  }
  .bow {
    text-align: center;
    font-size: 2.4rem;
    font-weight: 900;
    color: #f2c14e;
    margin: 8px 0;
    animation: bowpop 0.8s ease-out;
  }
  @keyframes bowpop {
    0% {
      transform: scale(0.4);
      opacity: 0;
    }
    70% {
      transform: scale(1.1);
      opacity: 1;
    }
    100% {
      transform: scale(1);
    }
  }
  .levels {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin: 12px 0 4px;
  }
  .levels button {
    padding: 8px 14px;
    border-radius: 999px;
    border: 2px solid #2c303b;
    background: none;
    color: inherit;
    font-size: 0.95rem;
  }
  .levels button b {
    color: #f2c14e;
    letter-spacing: 1px;
  }
  .levels button.sel {
    border-color: #f2c14e;
    background: #f2c14e22;
  }
  .learn {
    border-color: #3bb273;
    color: #3bb273;
    font-weight: 700;
  }
  .modes {
    display: flex;
    gap: 8px;
    justify-content: center;
    margin: 12px 0 4px;
    flex-wrap: wrap;
  }
  .modes button {
    padding: 10px 16px;
    border-radius: 12px;
    border: 2px solid #2c303b;
    background: none;
    color: inherit;
    font-size: 1rem;
  }
  .modes button.sel {
    border-color: #f2c14e;
    background: #f2c14e22;
  }
  .melwrap {
    margin: 16px 0;
  }
  .sheetlbl {
    text-align: left;
  }
  .nomel {
    opacity: 0.7;
    text-align: center;
    padding: 20px;
  }
  .hint {
    text-align: center;
    opacity: 0.6;
    font-size: 0.9rem;
  }
  .countrow {
    display: flex;
    align-items: center;
    gap: 12px;
    justify-content: center;
    font-size: 1.2rem;
  }
  .count.small {
    font-size: 3rem;
  }
  .duet {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin: 16px 0;
  }
  @media (max-width: 800px) {
    .duet {
      grid-template-columns: 1fr;
    }
  }
  .part {
    background: #1f222b;
    border-radius: 16px;
    padding: 12px;
  }
  .part h3 {
    margin: 4px 0 8px;
    font-size: 1rem;
    opacity: 0.8;
  }
  .part :global(.stage) {
    margin: 8px 0;
  }
  .notes {
    opacity: 0.75;
    font-size: 0.95rem;
    background: #1f222b;
    padding: 10px 14px;
    border-radius: 12px;
  }
  h2 small {
    opacity: 0.6;
    font-weight: 400;
    font-size: 1rem;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 10px 16px;
    flex-wrap: wrap;
  }
  .top h2 {
    flex: 1 1 220px;
    min-width: 0;
    text-align: left;
    margin: 0;
  }
  .top .ghost {
    white-space: nowrap;
  }
  .ghost {
    background: none;
    border: 1px solid #444;
    color: inherit;
    padding: 10px 16px;
    border-radius: 12px;
    font-size: 1rem;
  }
  .stage {
    display: flex;
    gap: 24px;
    justify-content: center;
    align-items: center;
    margin: 20px 0;
    flex-wrap: wrap;
  }
  .now {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: min(300px, 100%);
    justify-content: center;
  }
  .big {
    font-size: 6rem;
    font-weight: 900;
    color: #f2c14e;
    min-width: 2.5ch;
    text-align: center;
  }
  .count {
    font-size: 6rem;
    font-weight: 900;
    color: #e4572e;
  }
  .side {
    display: flex;
    flex-direction: column;
    gap: 6px;
    align-items: center;
  }
  .lbl {
    margin: 6px 0 0;
    opacity: 0.6;
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 0.1em;
  }
  .next {
    font-size: 2.4rem;
    font-weight: 800;
    opacity: 0.8;
  }
  .strum,
  .beats {
    display: flex;
    gap: 5px;
  }
  .strum span {
    width: 32px;
    height: 42px;
    border-radius: 8px;
    background: #1f222b;
    display: grid;
    place-items: center;
    font-size: 1.4rem;
  }
  .strum span.rest {
    opacity: 0.4;
  }
  .strum span.on {
    background: #f2c14e;
    color: #14161c;
    opacity: 1;
  }
  .beats span {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: #2c303b;
    display: grid;
    place-items: center;
    font-weight: 700;
  }
  .beats span.on {
    background: #e4572e;
  }
  .sections {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 12px;
  }
  .sec {
    background: #1f222b;
    border-radius: 14px;
    padding: 12px;
    border: 2px solid transparent;
  }
  .sec.active {
    border-color: #f2c14e;
  }
  .sec.looped {
    background: #2e86ab33;
  }
  .sechead {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .sechead small {
    opacity: 0.6;
  }
  .loopbtn {
    margin-left: auto;
    background: #2c303b;
    border: none;
    color: inherit;
    padding: 6px 10px;
    border-radius: 8px;
  }
  .bars {
    display: flex;
    gap: 6px;
    margin-top: 8px;
    flex-wrap: wrap;
  }
  .bars span {
    flex: 1 0 22%;
    text-align: center;
    padding: 8px 0;
    border-radius: 8px;
    background: #14161c;
    font-weight: 700;
  }
  .bars span.hit {
    background: #f2c14e;
    color: #14161c;
  }
  /* Tempo, mix and Play stay pinned to the bottom of the screen, so they are always in reach. */
  .controls {
    position: sticky;
    bottom: 0;
    z-index: 5;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 10px 18px;
    margin-top: 18px;
    padding: 10px 0 12px;
    background: #14161c;
    border-top: 1px solid #2c303b;
  }
  .tempo {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .tempo div {
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 2rem;
    line-height: 1;
    min-width: 5.2rem;
  }
  .tempo small {
    font-size: 0.7rem;
    opacity: 0.6;
    white-space: nowrap;
  }
  .tempo button {
    width: 46px;
    height: 46px;
    border-radius: 50%;
    font-size: 1.6rem;
    border: none;
    background: #2c303b;
    color: inherit;
  }
  .mix {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    margin: 6px 0 16px;
  }
  .toggles {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .toggles button {
    padding: 8px 12px;
    border-radius: 12px;
    border: 2px solid #2c303b;
    background: none;
    color: inherit;
    font-size: 1rem;
    opacity: 0.6;
  }
  .toggles button.sel {
    border-color: #3bb273;
    opacity: 1;
  }
  .go {
    font-size: 1.4rem;
    font-weight: 800;
    padding: 12px 44px;
    border-radius: 18px;
    border: none;
    background: #3bb273;
    color: #fff;
    white-space: nowrap;
  }
  .go.stop {
    background: #e4572e;
  }
</style>
