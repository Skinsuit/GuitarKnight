<script lang="ts">
  // Runs one lesson (or a unit test, the warm-up, or a practice-room challenge): a list of steps,
  // shown one at a time.
  //
  // After a step that practices a skill, the player rates how it went: clean, a few slips, or had to
  // stop. The rating is recorded against the step's skills (learning/skillState.ts), which updates
  // mastery, the next review date and the adaptive tempo. A run that had to stop can be tried again a
  // little slower. A step starts at the player's comfortable tempo if this skill was a struggle last
  // time. Time spent in the lesson is added to the player's practice minutes.
  //
  // Every run is written to the lesson log (learning/lessonLog.ts): time, ratings, retries and how it
  // ended. Quest lessons, checkpoints and practice-room challenges end with a one-tap "How was that?"
  // (too easy, just right, too hard, and "I wasn't sure what to do") for the grown-ups' tune-up report.
  import { onDestroy, untrack } from 'svelte';
  import { session } from '../../app/session.svelte.js';
  import { library } from '../../content/songs';
  import { allSongs, skillOf } from '../../content/skillMap';
  import { measureUnit, stepSkills, targetText } from '../../learning/skills';
  import { RATINGS, cpmToBpm, lessonStart, logMinutes, recordRun } from '../../learning/skillState';
  import { pacedSkill } from '../../learning/pace';
  import { FEELS, logLesson, type Feel } from '../../learning/lessonLog';
  import { emptyProgress, type Rating } from '../../storage/saveData';
  import Tuner from '../practice/Tuner.svelte';
  import Metronome from '../practice/Metronome.svelte';
  import ChangeDrill from '../practice/ChangeDrill.svelte';
  import Echo from '../practice/Echo.svelte';
  import SongPlay from '../songs/SongPlay.svelte';
  import BarreGym from '../practice/BarreGym.svelte';
  import SongQuiz from '../practice/SongQuiz.svelte';
  import ChordDiagram from '../../ui/ChordDiagram.svelte';
  import { barreShape, chord } from '../../music/chords';
  import { barreStage } from '../../app/session.svelte.js';

  import type { Step } from '../../content/curriculum';
  import type { LessonPart } from '../../content/curriculum/types';

  /** The parts of the lesson pattern, in order. */
  const PARTS: Record<LessonPart, { emoji: string; label: string; hint: string }> = {
    watch: { emoji: '👀', label: 'Watch', hint: 'Just watch and listen: no need to play yet.' },
    help: { emoji: '🤝', label: 'With help', hint: 'Play along: the app plays with you.' },
    alone: { emoji: '🎸', label: 'On your own', hint: 'Your turn: the app leaves it to you.' },
    song: { emoji: '🎵', label: 'In a song', hint: 'Use it in a real song!' },
    mix: { emoji: '🔀', label: 'Mix it up', hint: 'Mix the new skill with ones you know.' },
    ear: { emoji: '👂', label: 'By ear', hint: 'Listen, then play it back.' }
  };

  interface Props {
    title: string;
    subtitle: string;
    steps: Step[];
    /** Unit tests show "Give up" instead of "Skip lesson". */
    isTest?: boolean;
    /** Label of the back button. */
    backLabel?: string;
    /**
     * Called when every step is checked off. For a test (a checkpoint), `passed` says whether every
     * rated step was clean at the test's own tempo, and `missed` lists the steps that weren't.
     */
    onfinish: (result: { passed: boolean; missed: string[] }) => void;
    onskip?: () => void;
    onexit: () => void;
    /** The lesson log's id for this run ("mv3", "checkpoint:woods", "review", ...); not logged without one. */
    logAs?: string;
    /** Ask "How was that?" at the end. */
    ask?: boolean;
  }
  let {
    title,
    subtitle,
    steps,
    isTest = false,
    backLabel = 'Quest',
    onfinish,
    onskip,
    onexit,
    logAs,
    ask = false
  }: Props = $props();
  const songs = allSongs();
  /** Pictures of the chord shapes a step shows how to make: a tip's chords or barre, a strum's chord. */
  function pictures(st: Step) {
    if (st.type === 'tip')
      return st.barre
        ? [barreShape(st.barre.fret, st.barre.strings)]
        : (st.chords ?? []).map((c) => chord(c, barreStage()));
    if (st.type === 'rhythm' && st.chord) return [chord(st.chord, barreStage())];
    return [];
  }
  let i = $state(0);
  let done = $state(untrack(() => steps.map(() => false)));
  let reached = $state(false); // an auto-checked goal (echo rounds, quiz score) was reached
  let rung = $state(0); // tempo ladder: which rung we're on
  let attempt = $state(0); // bumped to restart the current step's activity
  let slower = $state<number | null>(null); // a retry's tempo (or changes a minute)
  let played = $state<number | null>(null); // the tempo (or changes a minute) as last set in the activity
  let micScore = $state<number | null>(null); // the microphone check's score, if one ran
  let retry = $state<{ rating: Rating; tempo: number | null } | null>(null); // the "try again?" offer
  // Checkpoints: whether each step was passed (clean, at the test's tempo). Steps with nothing to rate pass.
  let passed = $state(untrack(() => steps.map(() => true)));
  // For the lesson log: every rating given, the retries, and the finished result waiting for "How was that?"
  const opened = Date.now();
  const ratings: Rating[] = [];
  let retries = 0;
  let logged = false;
  let asking = $state<{ passed: boolean; missed: string[] } | null>(null);
  let lost = $state(false);

  const step = $derived(steps[i]);
  /** The pattern parts this lesson has, in order (none for older-style lessons). */
  const parts = $derived([...new Set(steps.map((s) => s.part).filter((p): p is LessonPart => !!p))]);
  const song = $derived(
    'song' in step && step.song ? (step.songObj ?? library.find((s) => s.title === step.song) ?? null) : null
  );
  const lastRung = $derived(step.type === 'ladder' ? step.rungs.length - 1 : 0);

  // The skills this step practices; the first is the one its rating measures.
  const skills = $derived(stepSkills(step, songs));
  // targets at the player's pace (the steps' tempos are paced by whoever starts the lesson)
  const pace = $derived(session.profile?.pace);
  const main = $derived(skills.length ? pacedSkill(skillOf(skills[0]), pace) : null);
  const record = $derived(main ? session.profile?.progress?.skills?.[main.id] : undefined);

  /** The step's own measure: its tempo, or changes a minute for a chord-change drill. Ladders set their own. */
  function ownMeasure(s: Step): number | null {
    if (s.type === 'change') return s.bpm / s.beats;
    if (s.type === 'rhythm' || s.type === 'song') return s.bpm;
    return null;
  }
  // Worked out once per attempt (not live), so recording a rating doesn't restart the activity.
  const start = $derived.by(() => {
    void attempt;
    const own = ownMeasure(step);
    if (own == null) return null;
    // a checkpoint is played at its own tempo; a lesson may start slower after a struggle
    const measure = slower ?? (isTest ? own : untrack(() => lessonStart(record, own)));
    const bpm = step.type === 'change' ? (measure === own ? step.bpm : cpmToBpm(measure, step.beats)) : measure;
    return { own, measure, bpm };
  });

  // The rating the activity's own check points to: a reached goal, or the microphone's score.
  const suggested = $derived<Rating | null>(
    reached ? 3 : micScore == null ? null : micScore >= 85 ? 3 : micScore >= 60 ? 2 : 1
  );

  function resetStep() {
    reached = false;
    played = null;
    micScore = null;
    retry = null;
  }

  function markDone() {
    done[i] = true;
    rung = 0;
    slower = null;
    resetStep();
    const next = done.findIndex((d) => !d);
    if (next === -1) {
      const result = { passed: passed.every(Boolean), missed: steps.filter((_, k) => !passed[k]).map((s) => s.title) };
      if (ask && session.profile?.askFeel !== false) asking = result;
      else finish(result);
    } else i = next;
  }

  function finish(result: { passed: boolean; missed: string[] }, feel?: Feel) {
    writeLog(isTest ? (result.passed ? 'passed' : 'notyet') : 'done', feel);
    onfinish(result);
  }
  function skip() {
    writeLog('skipped');
    onskip?.();
  }

  /** Minutes on screen so far. */
  function minutesSoFar(): number {
    return (activeMs + (since != null ? performance.now() - since : 0)) / 60_000;
  }
  function writeLog(end: 'done' | 'skipped' | 'left' | 'passed' | 'notyet', feel?: Feel) {
    if (logged || !logAs || !session.profile) return;
    logged = true;
    if (!session.profile.progress) session.profile.progress = emptyProgress();
    const p = session.profile.pace;
    logLesson(session.profile.progress, {
      id: logAs,
      title,
      t: opened,
      min: Math.round(Math.min(30, minutesSoFar()) * 10) / 10,
      end,
      r: [...ratings],
      ...(retries ? { again: retries } : {}),
      ...(feel ? { feel } : {}),
      ...(feel && lost ? { lost: true } : {}),
      ...(p && p !== 'standard' ? { pace: p } : {})
    });
  }

  /** The player's rating (or null for steps with nothing to rate). */
  function rate(r: Rating | null) {
    if (r != null && main) ratings.push(r);
    const value = played ?? start?.measure ?? undefined;
    // a checkpoint step passes only when clean and at least as fast as the test asks
    if (r != null && main) passed[i] = r === 3 && (start == null || (value ?? 0) >= start.own - 0.01);
    if (r != null && main && session.profile) {
      if (!session.profile.progress) session.profile.progress = emptyProgress();
      const now = Date.now();
      for (const id of skills) {
        const skill = pacedSkill(skillOf(id), pace);
        const measured = skill.target.measure === main.target.measure ? value : undefined;
        recordRun(session.profile.progress, skill, r, measured, now, micScore ?? undefined);
      }
    }
    const ladder = step.type === 'ladder';
    if (r === 1 || (ladder && r === 2)) {
      const tempo = !ladder && !isTest && main?.target.measure !== 'clean' ? (record?.tempo ?? null) : null;
      retry = { rating: r, tempo };
      return;
    }
    if (ladder && rung < lastRung) {
      rung++;
      resetStep();
      return;
    }
    markDone();
  }
  function tryAgain() {
    retries++;
    if (retry?.tempo != null) slower = retry.tempo;
    resetStep();
    attempt++;
  }
  function go(k: number) {
    i = k;
    rung = 0;
    slower = null;
    resetStep();
  }
  const show = (measure: number) =>
    step.type === 'change' ? `${cpmToBpm(measure, step.beats)} BPM` : `${Math.round(measure)} BPM`;

  // Practice time: counted while the lesson is open and the screen is showing, at most 30 minutes a visit.
  let activeMs = 0;
  let since: number | null = performance.now();
  function onVisibility() {
    if (document.hidden && since != null) {
      activeMs += performance.now() - since;
      since = null;
    } else if (!document.hidden && since == null) since = performance.now();
  }
  onDestroy(() => {
    writeLog('left'); // only if it didn't finish or skip
    if (since != null) activeMs += performance.now() - since;
    if (session.profile) logMinutes(session.profile, Math.min(30, activeMs / 60_000));
  });
</script>

<svelte:document onvisibilitychange={onVisibility} />

<div class="top">
  <button class="ghost" onclick={onexit}>← {backLabel}</button>
  <div class="ttl">
    <small>{subtitle}</small>
    <h2>{title}</h2>
  </div>
  {#if onskip}<button class="ghost" onclick={skip}>{isTest ? 'Give up' : 'Skip lesson ⏭'}</button>{/if}
</div>

{#if parts.length > 1}
  <div class="pattern" aria-label="Lesson pattern">
    {#each parts as p, k}
      {#if k}<span class="arrow">→</span>{/if}
      <span class="part" class:on={step.part === p}>{PARTS[p].emoji} {PARTS[p].label}</span>
    {/each}
  </div>
{/if}

<div class="stepper">
  {#each steps as s, k}
    <button class:cur={k === i} class:ok={done[k]} onclick={() => go(k)}>
      <span>{done[k] ? '✓' : s.part ? PARTS[s.part].emoji : k + 1}</span>{s.title}
    </button>
  {/each}
</div>

<div class="body">
  {#if isTest}
    <p class="checkpoint">
      🛡️ Checkpoint: rate each part honestly. To pass, every part must be clean at the tempo shown.
    </p>
  {/if}
  {#if step.part}<p class="parthint">{PARTS[step.part].emoji} {PARTS[step.part].hint}</p>{/if}
  {#if step.goal}<p class="goal">🎯 {step.goal}</p>{/if}
  {#if main}
    <p class="skill">
      📈 <b>{main.name}</b> · aim: {targetText(main.target)}{#if record?.best && main.target.measure !== 'clean'}
        · your best: {Math.round(record.best)} {measureUnit(main.target)}{/if}{#if record?.learned}
        · ✅ learned{/if}
    </p>
  {/if}
  {#if start && start.measure < start.own}
    <p class="slow">🐢 Starting at your comfortable speed, {show(start.measure)}. Speed comes from clean runs!</p>
  {/if}
  {#key `${i}-${attempt}`}
    {#if step.type === 'tip'}
      {@const pics = pictures(step)}
      <div class="tip" class:pics={pics.length > 0}>
        <div>
          <h3>💡 {step.title}</h3>
          <p>{step.text}</p>
        </div>
        {#if pics.length}
          <div class="shapes">
            {#each pics as c}
              <figure>
                <ChordDiagram chord={c} size={pics.length > 2 ? 110 : 150} />
                <figcaption>{c.name}</figcaption>
              </figure>
            {/each}
          </div>
        {/if}
      </div>
    {:else if step.type === 'tune'}
      <Tuner />
    {:else if step.type === 'rhythm'}
      {#each pictures(step) as c}
        <figure class="strumchord">
          <ChordDiagram chord={c} size={110} />
          <figcaption>Strum {c.name}</figcaption>
        </figure>
      {/each}
      <Metronome
        simple
        preset={{
          timeSig: step.timeSig ?? 4,
          pattern: step.pattern,
          bpm: start?.bpm ?? step.bpm,
          chord: step.chord,
          hear: step.part === 'watch' || (step.hear ?? true)
        }}
        ontempo={(bpm) => (played = bpm)}
        oncheck={(score) => (micScore = score)}
      />
    {:else if step.type === 'change'}
      <ChangeDrill
        simple
        hear={step.part === 'watch' || (step.hear ?? true)}
        chords={step.chords}
        bpm={start?.bpm ?? step.bpm}
        beats={step.beats}
        ontempo={(bpm, beats) => (played = bpm / beats)}
      />
    {:else if step.type === 'echo'}
      <Echo
        presetLevel={step.level}
        goal={step.goal}
        {song}
        songLevel={step.songLevel ?? 0}
        onperfect={(n) => {
          if (n >= step.goal) reached = true;
        }}
      />
    {:else if step.type === 'quiz' && song}
      <SongQuiz {song} level={step.level ?? 0} goal={step.pass ?? 5} onpass={() => (reached = true)} />
    {:else if (step.type === 'song' || step.type === 'ladder') && song}
      {#if step.type === 'ladder'}
        <div class="ladder">
          <span>🪜 Tempo ladder</span>
          {#each step.rungs as bpm, r}<b class:done={r < rung} class:on={r === rung}>{bpm}</b>{/each}
          <small>Play it cleanly at {step.rungs[rung]} BPM, then climb to the next rung.</small>
        </div>
      {/if}
      {#key rung}
        {@const s = step.type === 'song' ? step : null}
        <SongPlay
          {song}
          simple
          help={step.part === 'watch' ? true : s?.help}
          initialBars={s?.bars ?? null}
          initialMode={step.mode ?? 'chords'}
          initialTempo={step.type === 'ladder' ? step.rungs[rung] : (start?.bpm ?? step.bpm)}
          initialLoop={step.loop ?? null}
          initialLevel={step.level ?? 0}
          memory={!!s?.memory}
          jumpIn={!!s?.jump}
          stage={!!s?.stage}
          ontempo={(bpm) => (played = bpm)}
          oncheck={(score) => (micScore = score)}
        />
      {/key}
    {:else if step.type === 'gym'}
      <BarreGym fret={step.fret} strings={step.strings} squeezes={step.squeezes} hold={step.hold} />
    {:else}
      <p>Song “{'song' in step ? step.song : ''}” not found.</p>
    {/if}
  {/key}
</div>

<div class="foot">
  {#if reached && !asking}<p class="yay">Goal reached! 🎉</p>{/if}
  {#if asking}
    {@const result = asking}
    <div class="feel">
      <p class="ask">All done! How was that?</p>
      <div class="rate">
        {#each FEELS as f (f.feel)}
          <button class="f-{f.feel}" onclick={() => finish(result, f.feel)}><span>{f.emoji}</span>{f.label}</button>
        {/each}
      </div>
      <button class="lost" class:on={lost} aria-pressed={lost} onclick={() => (lost = !lost)}>
        🤔 I wasn't sure what to do
      </button>
    </div>
  {:else if retry}
    <div class="retry">
      <p>
        {retry.rating === 1 ? 'That happens to everyone — it is how practice works!' : 'Nearly there!'}
        {retry.tempo != null ? `Try again a little slower, at ${show(retry.tempo)}?` : 'Have another go?'}
      </p>
      <div class="rate">
        <button class="nail again" onclick={tryAgain}>🔁 Try again</button>
        <button class="later" onclick={markDone}>Move on →</button>
      </div>
    </div>
  {:else if main}
    <p class="ask">
      How did it go?{#if micScore != null}<small>🎤 The mic heard {micScore}%</small>{/if}
    </p>
    <div class="rate">
      {#each RATINGS as x}
        <button class="r{x.r}" class:nail={x.r === 3} class:hint={suggested === x.r} onclick={() => rate(x.r)}>
          <span>{x.emoji}</span>{x.label}
        </button>
      {/each}
    </div>
    {#if step.type === 'ladder'}<small class="note">A clean run climbs to the next rung.</small>{/if}
  {:else}
    <button class="nail" onclick={() => rate(null)}>
      {step.part === 'watch'
        ? 'Watched it ✓'
        : step.type === 'tip'
          ? 'Got it 👍'
          : step.type === 'tune'
            ? 'All tuned ✓'
            : 'Done ✓'}
    </button>
  {/if}
</div>

<style>
  .top {
    display: flex;
    align-items: center;
    gap: 8px 12px;
    flex-wrap: wrap;
  }
  .ttl {
    flex: 1 1 200px;
  }
  .ttl small {
    opacity: 0.6;
  }
  h2 {
    margin: 0;
  }
  .ghost {
    background: none;
    border: 1px solid #444;
    color: inherit;
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 0.95rem;
  }
  .stepper {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin: 14px 0;
  }
  .stepper button {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #1f222b;
    border: 2px solid transparent;
    color: inherit;
    border-radius: 999px;
    padding: 6px 12px 6px 6px;
    font-size: 0.9rem;
  }
  .pattern {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    margin-top: 10px;
    font-size: 0.95rem;
  }
  .pattern .part {
    padding: 4px 10px;
    border-radius: 999px;
    background: #1f222b;
    opacity: 0.6;
  }
  .pattern .part.on {
    background: #f2c14e;
    color: #14161c;
    opacity: 1;
    font-weight: 800;
  }
  .pattern .arrow {
    opacity: 0.4;
  }
  .checkpoint {
    background: #8e44ad33;
    border-left: 4px solid #8e44ad;
    padding: 8px 12px;
    border-radius: 8px;
    margin: 6px 0;
  }
  .parthint {
    margin: 4px 0;
    font-weight: 700;
    font-size: 1.05rem;
  }
  .stepper span {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: #2c303b;
    display: grid;
    place-items: center;
    font-weight: 800;
    font-size: 0.8rem;
  }
  .stepper .cur {
    border-color: #f2c14e;
  }
  .stepper .ok span {
    background: #3bb273;
  }
  .goal {
    background: #f2c14e22;
    border-left: 4px solid #f2c14e;
    padding: 10px 14px;
    border-radius: 8px;
    font-weight: 700;
  }
  .tip {
    background: #1f222b;
    border-radius: 16px;
    padding: 20px;
    font-size: 1.15rem;
    line-height: 1.5;
    max-width: 680px;
    margin: 0 auto;
  }
  .tip h3 {
    margin-top: 0;
  }
  .tip.pics {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 24px;
    max-width: 860px;
  }
  .tip.pics > div:first-child {
    flex: 1 1 260px;
  }
  .shapes {
    display: flex;
    gap: 14px;
    flex-wrap: wrap;
    justify-content: center;
    flex: 0 1 auto;
    margin: 0 auto; /* centered when it wraps under the words */
  }
  figure {
    margin: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  figcaption {
    font-weight: 800;
    font-size: 1.05rem;
  }
  .strumchord {
    float: right;
    margin: 0 0 6px 12px;
    background: #1f222b;
    border-radius: 14px;
    padding: 8px 10px 6px;
  }
  /* too narrow to sit beside the strum: above it, in the middle */
  @media (max-width: 640px) {
    .strumchord {
      float: none;
      width: fit-content;
      margin: 0 auto 10px;
    }
  }
  .foot {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    margin: 22px 0 8px;
  }
  .yay {
    color: #3bb273;
    font-weight: 800;
    margin: 0;
  }
  .ladder {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 8px;
    background: #1f222b;
    border-radius: 12px;
    padding: 10px 14px;
    margin-bottom: 6px;
  }
  .ladder span {
    font-weight: 800;
    margin-right: 4px;
  }
  .ladder b {
    padding: 4px 10px;
    border-radius: 999px;
    border: 2px solid #2c303b;
    opacity: 0.6;
  }
  .ladder b.done {
    background: #3bb273;
    border-color: #3bb273;
    opacity: 1;
  }
  .ladder b.on {
    border-color: #f2c14e;
    color: #f2c14e;
    opacity: 1;
  }
  .ladder small {
    flex-basis: 100%;
    opacity: 0.7;
  }
  .skill,
  .slow {
    margin: 6px 0;
    font-size: 0.9rem;
    opacity: 0.85;
  }
  .slow {
    color: #9fd3f0;
    opacity: 1;
  }
  .ask {
    margin: 0;
    font-weight: 800;
    font-size: 1.1rem;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .ask small {
    font-weight: 400;
    opacity: 0.8;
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
    gap: 2px;
    min-width: 128px;
    font-size: 1.05rem;
    font-weight: 800;
    padding: 12px 18px;
    border-radius: 18px;
    border: 3px solid transparent;
    background: #2c303b;
    color: inherit;
  }
  .rate button span {
    font-size: 1.8rem;
  }
  .rate .r3 {
    background: #3bb273;
    color: #fff;
  }
  .rate .r2 {
    background: #c9a227;
    color: #14161c;
  }
  .rate .r1 {
    background: #b5523b;
    color: #fff;
  }
  .rate .hint {
    border-color: #fff;
    box-shadow: 0 0 0 3px #ffffff55;
  }
  .rate .again {
    background: #f2c14e;
    color: #14161c;
    flex-direction: row;
  }
  .rate .later {
    background: none;
    border: 2px solid #444;
    flex-direction: row;
  }
  .rate .f-easy {
    background: #3a6ea5;
    color: #fff;
  }
  .rate .f-right {
    background: #3bb273;
    color: #fff;
  }
  .rate .f-hard {
    background: #b5523b;
    color: #fff;
  }
  .feel {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }
  .lost {
    padding: 6px 14px;
    border-radius: 999px;
    border: 2px solid #444;
    background: none;
    color: inherit;
    font-weight: 700;
  }
  .lost.on {
    border-color: #f2c14e;
    color: #f2c14e;
  }
  .retry {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    text-align: center;
  }
  .retry p {
    margin: 0;
    font-weight: 700;
    max-width: 520px;
  }
  .note {
    opacity: 0.7;
  }
  .nail {
    font-size: 1.4rem;
    font-weight: 900;
    padding: 16px 48px;
    border-radius: 20px;
    border: none;
    background: #f2c14e;
    color: #14161c;
  }
</style>
