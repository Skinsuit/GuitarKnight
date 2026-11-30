<script>
  // Notation editor: write or fix a song's melody on the staff, one part at a time.
  // Every change is written straight back into the song text (only the lines for that part),
  // so the text editor and the notation editor always agree.
  import { onDestroy } from 'svelte';
  import Staff from './Staff.svelte';
  import { parseMelody, melodyToText, rewriteSection, arrangement, levelCount, stars } from './songs/format.js';
  import { chord as getChord, isChord } from './audio/chords.js';
  import { tabFor } from './audio/tab.js';
  import * as snd from './audio/sounds.js';

  // history: earlier versions of the text for undo (kept by the parent so it survives tab switches)
  let { text, song, onchange, history = $bindable([]) } = $props();

  let level = $state(0);
  let secIdx = $state(0);
  let sel = $state(null);          // selected note: { bar, start }
  let selBar = $state(0);          // bar whose chords are shown for editing
  let dur = $state(1);             // length for new notes, in beats
  let dotted = $state(false);
  let restMode = $state(false);
  let chordText = $state('');
  let chordError = $state('');
  let withChords = $state(true);

  const EPS = 1e-6;
  const DURS = [4, 3, 2, 1.5, 1, 0.75, 0.5, 0.25];
  const LENGTHS = [[0.25, '♬', 'sixteenth'], [0.5, '♪', 'eighth'], [1, '♩', 'quarter'], [2, '𝅗𝅥', 'half'], [4, '𝅝', 'whole']];
  const LET = 'CDEFGAB', PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const KEY_SIG = { G: 'F#', D: 'F# C#', A: 'F# C# G#', E: 'F# C# G# D#', B: 'F# C# G# D# A#', F: 'Bb', Bb: 'Bb Eb', Eb: 'Bb Eb Ab',
    Em: 'F#', Bm: 'F# C#', 'F#m': 'F# C# G#', 'C#m': 'F# C# G# D#', Dm: 'Bb', Gm: 'Bb Eb', Cm: 'Bb Eb Ab' };
  const STRINGS = { 1: 'high E string', 2: 'B string', 3: 'G string', 4: 'D string', 5: 'A string', 6: 'low E string' };

  const lv = $derived(Math.min(level, levelCount(song) - 1));
  const arr = $derived(arrangement(song, lv));
  const si = $derived(Math.min(secIdx, arr.sections.length - 1));
  const sec = $derived(arr.sections[si]);
  const beats = $derived(song.timeSig);
  const bars = $derived(sec.melody ? parseMelody(sec.melody, beats, sec.name, sec.bars.length).bars : null);
  const selNote = $derived(sel && bars?.[sel.bar]?.find((n) => Math.abs(n.start - sel.start) < EPS && n.midi !== null));
  const len = $derived(Math.min(beats, dotted ? dur * 1.5 : dur));
  const keyAcc = $derived(Object.fromEntries((KEY_SIG[song.key] ?? '').split(' ').filter(Boolean).map((t) => [t[0], t.slice(1)])));
  const levelLabel = (b) => (b === 0 ? '★ Basic' : `${stars(b)} ${song.levels[b - 1].name}`);
  // which levels play this tune (it's written once and shared by the levels above it)
  const sharedWith = $derived.by(() => {
    if (!sec.melodySrc) return [];
    const out = [];
    for (let l = 0; l < levelCount(song); l++)
      if (arrangement(song, l).sections.some((s) => s.melodySrc?.block === sec.melodySrc.block && s.melodySrc.index === sec.melodySrc.index)) out.push(l);
    return out;
  });

  // ---- notes and pitches
  function makeNote(letter, oct, acc) {
    return { letter, oct, acc, midi: 12 * (oct + 1) + PC[letter] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0) };
  }
  // staff position (0 = bottom line E4) → note, using the song's key for sharps/flats; E3–C6
  function fromPos(p) {
    const idx = Math.max(-7, Math.min(12, p)) + 30;
    const letter = LET[idx % 7];
    return makeNote(letter, Math.floor(idx / 7), keyAcc[letter] ?? '');
  }
  const posOf = (n) => n.oct * 7 + LET.indexOf(n.letter) - 30;
  const label = (n) => `${n.letter}${n.acc === '#' ? '♯' : n.acc === 'b' ? '♭' : ''}${n.oct}`;
  const lengthName = (b) => ({ 0.25: 'sixteenth', 0.5: 'eighth', 0.75: 'dotted eighth', 1: 'quarter', 1.5: 'dotted quarter', 2: 'half', 3: 'dotted half', 4: 'whole' })[b] ?? `${b} beats`;
  const where = (midi) => { const t = tabFor(midi - 12); return `${STRINGS[t.string]}, ${t.fret === 0 ? 'open' : `fret ${t.fret}`}`; };

  // ---- one bar as a timeline: notes keep their place, rests are rebuilt to fill the gaps
  function rests(a, b) {
    const out = [];
    let t = a;
    while (t < b - EPS) {
      // off the beat: rest up to the next beat; on the beat: the longest rest that fits
      const room = Math.abs(t - Math.round(t)) < EPS ? b - t : Math.min(b, Math.ceil(t)) - t;
      const d = DURS.find((d) => d <= room + EPS) ?? 0.25;
      out.push({ midi: null, start: t, beats: d });
      t += d;
    }
    return out;
  }
  function tidy(list) {
    const out = [];
    let t = 0;
    list.filter((e) => e.midi !== null).sort((a, b) => a.start - b.start).forEach((e) => {
      if (e.start > t + EPS) out.push(...rests(t, e.start));
      out.push(e);
      t = e.start + e.beats;
    });
    if (t < beats - EPS) out.push(...rests(t, beats));
    return out;
  }
  // Puts a note (or a rest, when note is null) at start for length, trimming whatever was there.
  function place(bar, start, length, note) {
    length = DURS.find((d) => d <= Math.min(length, beats - start) + EPS);
    const end = start + length;
    const out = [];
    bar.forEach((e) => {
      const ee = e.start + e.beats;
      if (ee <= start + EPS || e.start >= end - EPS) out.push(e);
      else if (e.midi !== null && e.start < start - EPS) out.push({ ...e, beats: DURS.find((d) => d <= start - e.start + EPS) });
    });
    if (note) out.push({ letter: note.letter, acc: note.acc, oct: note.oct, midi: note.midi, start, beats: length });
    return tidy(out);
  }

  // ---- writing changes back into the song text
  function push(t) {
    if (t === text) return;
    history = [...history.slice(-49), text];
    onchange(t);
  }
  function commitBars(newBars) {
    const src = sec.melodySrc ?? { block: sec.block, index: sec.index };
    push(rewriteSection(text, src.block, src.index, { melody: melodyToText(newBars) }));
  }
  function undo() {
    const t = history.at(-1);
    if (t == null) return;
    history = history.slice(0, -1);
    sel = null;
    onchange(t);
  }

  // ---- tapping the staff
  function pick({ bar, beat, pos, note, area }) {
    selectBar(bar);
    if (!bars || area === 'chords') return;
    const b = bars[bar];
    if (note >= 0 && b[note].midi !== null) { sel = { bar, start: b[note].start }; hear(b[note].midi); return; }
    if (area === 'tab') return;
    const grid = Number.isInteger(len) ? 1 : len === 0.75 ? 0.25 : Math.min(len, 0.5);
    const start = Math.max(0, Math.min(Math.floor(beat / grid + EPS) * grid, beats - len));
    const n = restMode ? null : fromPos(pos);
    commitBars(bars.map((x, i) => (i === bar ? place(x, start, len, n) : x)));
    sel = n ? { bar, start } : null;
    if (n) hear(n.midi);
  }

  function editSel(fn) {
    if (!selNote) return;
    commitBars(bars.map((x, i) => (i !== sel.bar ? x : x.map((e) => (Math.abs(e.start - sel.start) < EPS ? fn(e) : e)))));
  }
  function stepPitch(d) { editSel((e) => { const n = fromPos(posOf(e) + d); hear(n.midi); return { ...e, ...n }; }); }
  function octave(d) { editSel((e) => { const p = posOf(e) + 7 * d; if (p < -7 || p > 12) return e; const n = makeNote(e.letter, e.oct + d, e.acc); hear(n.midi); return { ...e, ...n }; }); }
  function setAcc(a) { editSel((e) => { const n = makeNote(e.letter, e.oct, a); hear(n.midi); return { ...e, ...n }; }); }
  function setLength(d, dot) {
    dur = d; dotted = dot && d < beats;
    if (!selNote) return;
    const l = Math.min(beats, dotted ? d * 1.5 : d);
    commitBars(bars.map((x, i) => (i !== sel.bar ? x : place(x, selNote.start, l, selNote))));
  }
  function toRest() {
    if (!selNote) return;
    commitBars(bars.map((x, i) => (i !== sel.bar ? x : place(x, selNote.start, selNote.beats, null))));
    sel = null;
  }
  function moveSel(d) {
    if (!bars) return;
    const flat = bars.flatMap((b, bi) => b.filter((e) => e.midi !== null).map((e) => ({ bar: bi, start: e.start, midi: e.midi })));
    const k = flat.findIndex((x) => sel && x.bar === sel.bar && Math.abs(x.start - sel.start) < EPS);
    const nx = flat[k < 0 ? 0 : k + d];
    if (nx) { sel = { bar: nx.bar, start: nx.start }; selectBar(nx.bar); hear(nx.midi); }
  }

  // ---- chords and bars
  function selectBar(b) { selBar = b; chordError = ''; }
  function saveChords() {
    const names = chordText.trim().split(/\s+/).filter(Boolean);
    const bad = names.filter((n) => !isChord(n));
    if (!names.length || bad.length) { chordError = names.length ? `Don't know "${bad.join(', ')}"` : 'Type at least one chord'; return; }
    chordError = '';
    if (names.join(' ') === sec.bars[selBar].join(' ')) return;
    push(rewriteSection(text, sec.block, sec.index, { bars: sec.bars.map((b, i) => (i === selBar ? names : b)) }));
  }
  function addBar() {
    const chords = [...sec.bars, [sec.bars.at(-1).at(-1)]];
    const melody = bars ? melodyToText([...bars, [{ midi: null, start: 0, beats }]]) : undefined;
    push(rewriteSection(text, sec.block, sec.index, { bars: chords, melody }));
  }
  function removeBar() {
    if (sec.bars.length < 2) return;
    const melody = bars ? melodyToText(bars.slice(0, -1)) : undefined;
    push(rewriteSection(text, sec.block, sec.index, { bars: sec.bars.slice(0, -1), melody }));
    sel = null;
    selectBar(Math.min(selBar, sec.bars.length - 2));
  }
  function addMelody() {
    push(rewriteSection(text, sec.block, sec.index, { melody: sec.bars.map(() => `r:${beats}`).join(' | ') }));
  }

  // ---- sound
  let ctx, out, timers = [];
  let playing = $state(false);
  let cur = $state(null);
  function audio() {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    return ctx;
  }
  function hear(midi) { const c = audio(); snd.lead(c, c.destination, c.currentTime + 0.01, midi, 0.45); }
  function play() {
    stop();
    const c = audio();
    out = c.createGain(); out.connect(c.destination);
    const spb = 60 / arr.practiceTempo, now = c.currentTime + 0.15, t0 = now + beats * spb;
    for (let b = 0; b < beats; b++) snd.click(c, out, now + b * spb, b === 0);
    bars.forEach((bar, bi) => {
      const names = sec.bars[bi];
      if (withChords) names.forEach((nm, ci) => snd.strum(c, out, t0 + (bi * beats + (ci * beats) / names.length) * spb, getChord(nm).midi, 'D'));
      bar.forEach((n) => { if (n.midi !== null) snd.lead(c, out, t0 + (bi * beats + n.start) * spb, n.midi, n.beats * spb); });
      for (let s = 0; s < beats * 2; s++) timers.push(setTimeout(() => (cur = { bar: bi, step: s }), (t0 - c.currentTime + (bi * beats + s / 2) * spb) * 1000));
    });
    timers.push(setTimeout(stop, (t0 - c.currentTime + bars.length * beats * spb) * 1000 + 300));
    playing = true;
  }
  function stop() {
    timers.forEach(clearTimeout); timers = [];
    try { out?.disconnect(); } catch {}
    playing = false; cur = null;
  }
  onDestroy(stop);

  function onkey(e) {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const k = e.key;
    if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'z') { undo(); e.preventDefault(); return; }
    if (k === 'Escape') { sel = null; return; }
    if (!selNote && !['ArrowLeft', 'ArrowRight'].includes(k)) return;
    if (k === 'ArrowUp') stepPitch(e.shiftKey ? 7 : 1);
    else if (k === 'ArrowDown') stepPitch(e.shiftKey ? -7 : -1);
    else if (k === 'ArrowRight') moveSel(1);
    else if (k === 'ArrowLeft') moveSel(-1);
    else if (k === 'Delete' || k === 'Backspace') toRest();
    else return;
    e.preventDefault();
  }

  const marks = $derived(bars?.map((b, bi) => b.map((e) => (sel && bi === sel.bar && Math.abs(e.start - sel.start) < EPS ? '#e4572e' : null))) ?? []);
  const labels = $derived(sec.bars.map((b, i) => (i === selBar ? `▸ ${b.join(' ')}` : b.join(' '))));
  $effect(() => { if (selBar >= sec.bars.length) selBar = 0; });
  // show the selected bar's chords (again after every change to the song)
  $effect(() => { chordText = sec.bars[selBar]?.join(' ') ?? ''; });
</script>

<svelte:window onkeydown={onkey} />

<div class="ed">
  {#if levelCount(song) > 1}
    <div class="chips">
      {#each Array(levelCount(song)).keys() as l}
        <button class:sel={lv === l} onclick={() => { stop(); level = l; sel = null; selectBar(0); }}>{levelLabel(l)}</button>
      {/each}
    </div>
  {/if}
  <div class="chips">
    {#each arr.sections as s, i}
      <button class:sel={si === i} onclick={() => { stop(); secIdx = i; sel = null; selBar = 0; }}>{s.name}{s.melody ? ' ♪' : ''}</button>
    {/each}
  </div>

  {#if !bars}
    <div class="empty">
      <p>The <b>{sec.name}</b> has chords but no tune yet.</p>
      <button class="go" onclick={addMelody}>🎼 Write a tune for the {sec.name}</button>
    </div>
  {:else}
    {#if sharedWith.length > 1}
      <p class="note">This tune is shared by {sharedWith.map(levelLabel).join(', ')} — a change here changes all of them.</p>
    {/if}

    <div class="tools">
      <div class="group" aria-label="Note length">
        {#each LENGTHS as [d, g, name]}
          <button class:sel={dur === d} title="{name} note" onclick={() => setLength(d, dotted)}><span class="g">{g}</span><small>{name}</small></button>
        {/each}
        <button class:sel={dotted} disabled={dur >= beats} title="Dotted: half as long again" onclick={() => setLength(dur, !dotted)}><span class="g">•</span><small>dotted</small></button>
        <button class:sel={restMode} title="Tap the staff to add rests instead of notes" onclick={() => (restMode = !restMode)}><span class="g">𝄽</span><small>rest</small></button>
      </div>
      <div class="group" aria-label="Selected note">
        <button disabled={!selNote} title="Up a step (↑)" onclick={() => stepPitch(1)}>▲</button>
        <button disabled={!selNote} title="Down a step (↓)" onclick={() => stepPitch(-1)}>▼</button>
        <button disabled={!selNote} title="Up an octave" onclick={() => octave(1)}>8va</button>
        <button disabled={!selNote} title="Sharp" onclick={() => setAcc('#')}>♯</button>
        <button disabled={!selNote} title="Flat" onclick={() => setAcc('b')}>♭</button>
        <button disabled={!selNote} title="Natural" onclick={() => setAcc('')}>♮</button>
        <button disabled={!selNote} title="Turn into a rest (Delete)" onclick={toRest}>🗑</button>
        <button title="Previous note (←)" onclick={() => moveSel(-1)}>◀</button>
        <button title="Next note (→)" onclick={() => moveSel(1)}>▶</button>
        <button disabled={!selNote} title="Deselect (Esc)" onclick={() => (sel = null)}>✕</button>
      </div>
    </div>


    <!-- the hint sits under the staff so the staff never moves while you're tapping notes -->
    <Staff bars={bars} beatsPerBar={beats} barsPerRow={4} {labels} {marks} current={cur} onpick={pick} />
    <p class="status">
      {#if selNote}
        Selected: <b>{label(selNote)}</b>, {lengthName(selNote.beats)} note — {where(selNote.midi)}
      {:else}
        Tap the staff to add a <b>{restMode ? 'rest' : lengthName(len) + ' note'}</b> on that line or space. Tap a note to select it — then the length buttons change that note.
      {/if}
    </p>
  {/if}

  <div class="barrow">
    <label>Bar {selBar + 1} chords
      <input bind:value={chordText} onchange={saveChords} onkeydown={(e) => e.key === 'Enter' && saveChords()} placeholder="G or C G" />
    </label>
    {#if chordError}<span class="err">{chordError}</span>{/if}
    <span class="sp"></span>
    <button onclick={addBar}>＋ Bar</button>
    <button disabled={sec.bars.length < 2} onclick={removeBar}>− Bar</button>
  </div>

  <div class="foot">
    {#if bars}
      <button class="go" class:stop={playing} onclick={playing ? stop : play}>{playing ? '■ Stop' : `▶ Play the ${sec.name}`}</button>
      <label class="chk"><input type="checkbox" bind:checked={withChords} /> with chords</label>
    {/if}
    <span class="sp"></span>
    <button disabled={!history.length} onclick={undo}>↶ Undo</button>
  </div>
  <p class="help">Notes are written like guitar sheet music. New notes follow the key of the song ({song.key || 'C'}); use ♯ ♭ ♮ to change one. Keyboard: ↑ ↓ move the note, Shift+↑ ↓ an octave, ← → pick the next note, Delete makes a rest, Esc deselects, Ctrl+Z undoes.</p>
</div>

<style>
  .ed { display:flex; flex-direction:column; gap:10px; }
  .chips { display:flex; flex-wrap:wrap; gap:6px; }
  .chips button { padding:7px 12px; border-radius:999px; border:2px solid #2c303b; background:none; color:inherit; }
  .chips button.sel { border-color:#f2c14e; background:#f2c14e22; }
  .empty { background:#1f222b; border-radius:14px; padding:16px; text-align:center; }
  .note { margin:0; background:#2e86ab22; border-left:4px solid #2e86ab; padding:8px 12px; border-radius:8px; font-size:.9rem; }
  .tools { display:flex; flex-wrap:wrap; gap:10px; }
  .group { display:flex; flex-wrap:wrap; gap:4px; background:#1f222b; padding:6px; border-radius:12px; }
  .group button { min-width:44px; padding:6px 8px; border-radius:9px; border:2px solid transparent; background:#2c303b; color:inherit; display:flex; flex-direction:column; align-items:center; line-height:1.1; font-size:1rem; }
  .group button.sel { border-color:#f2c14e; color:#f2c14e; }
  .group button:disabled { opacity:.35; }
  .g { font-size:1.3rem; font-family:"Noto Music","Segoe UI Symbol","Apple Symbols",serif; }
  .group small { font-size:.65rem; opacity:.75; }
  .status { margin:0; min-height:2.8em; }
  .barrow, .foot { display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
  .barrow label { display:flex; align-items:center; gap:8px; font-weight:700; }
  .barrow input { width:120px; font-size:1.05rem; padding:8px 10px; border-radius:10px; border:2px solid #2c303b; background:#1f222b; color:inherit; }
  .barrow button, .foot > button:not(.go) { padding:8px 14px; border-radius:10px; border:none; background:#2c303b; color:inherit; }
  .barrow button:disabled, .foot button:disabled { opacity:.4; }
  .err { color:#e4572e; }
  .sp { flex:1; }
  .go { font-size:1.05rem; font-weight:800; padding:10px 20px; border-radius:12px; border:none; background:#3bb273; color:#fff; }
  .go.stop { background:#e4572e; }
  .chk { display:flex; gap:6px; align-items:center; }
  .help { opacity:.6; font-size:.85rem; margin:0; }
</style>
