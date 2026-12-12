<script lang="ts">
  // The page for grown-ups (no PIN, by request): for each player, practice time over the last two
  // weeks, how their skills stand, what is getting faster, and what a grown-up could help with.
  // The numbers come from learning/report.ts; nothing here leaves the device.
  //
  // The tune-up card (learning/tuneUp.ts) reads the lesson log: where the course is too hard, too easy
  // or unclear for this player, and a pace worth trying. "Copy tune-up report" puts all of it, for every
  // player, on the clipboard as plain text, for a grown-up to send back so the course can be tuned.
  //
  // Backup (storage/backup.ts): every player's progress and their own songs saved as one file, and read
  // back in from one, so nothing is lost if this device's data goes away. A restore replaces what is
  // here, so it asks first, then reloads the app with the restored save.
  import { ALL_LESSONS, UNITS } from '../../content/curriculum';
  import { library } from '../../content/songs';
  import { tuneUp, tuneUpText } from '../../learning/tuneUp';
  import { skillOf } from '../../content/skillMap';
  import { playerReport } from '../../learning/report';
  import { DEFAULT_GOAL, GOALS } from '../../learning/dailyPlan';
  import { PACES, type Pace } from '../../learning/pace';
  import { graphicsMode, lastSpeed, setGraphicsMode, speedWords, type GraphicsMode } from '../../ui/three/stage';
  import { KIND_LABEL, type SkillKind } from '../../learning/skills';
  import { STATUS_LABEL, type SkillStatus } from '../../learning/skillState';
  import type { Profile } from '../../storage/saveData';
  import { loadMySongs } from '../../storage/mySongs';
  import {
    backupAge,
    backupFileName,
    lastBackup,
    makeBackup,
    noteBackup,
    readBackup,
    restoreBackup,
    type ReadBackup
  } from '../../storage/backup';
  import { VERSION } from '../../app/version';
  import { HERO_KINDS, PROFESSIONS } from '../../rewards/heroes';
  import { heroKindOf, heroProgress, lessonsDoneByAnyHero, rankIndex } from '../../rewards/knight';
  import MinutesChart from '../../ui/MinutesChart.svelte';
  import Sparkline from '../../ui/Sparkline.svelte';

  let { profiles, onclose }: { profiles: Profile[]; onclose: () => void } = $props();
  let chosen = $state(0);
  let graphics = $state<GraphicsMode>(graphicsMode());
  const speed = lastSpeed();
  const GRAPHICS: [GraphicsMode, string][] = [
    ['auto', 'Auto'],
    ['3d', '3D'],
    ['2d', 'Flat (2D)']
  ];
  const player = $derived(profiles[Math.min(chosen, profiles.length - 1)]);
  const report = $derived(playerReport(player.progress, skillOf));
  // Lessons count for the player whichever hero played them; each hero has his own rank.
  const lessonsDone = $derived.by(() => {
    const done = player.progress ? lessonsDoneByAnyHero(player.progress) : new Set<string>();
    return ALL_LESSONS.filter((l) => done.has(l.id)).length;
  });
  /** "Rock star (Lead guitarist), knight waiting (Squire)". */
  const heroLine = $derived.by(() => {
    if (!player.hero) return null;
    const active = heroKindOf(player);
    const rankOf = (k: (typeof PROFESSIONS)[number]) => HERO_KINDS[k].ranks[rankIndex(UNITS, heroProgress(player, k))];
    const waiting = PROFESSIONS.filter((k) => k !== active && player.progress?.heroes?.[k]);
    return [
      `hero: ${HERO_KINDS[active].name.toLowerCase()} (${rankOf(active)})`,
      ...waiting.map((k) => `${HERO_KINDS[k].name.toLowerCase()} waiting (${rankOf(k)})`)
    ].join(', ');
  });
  const startedAt = $derived.by(() => {
    const id = player.progress?.placement?.lesson;
    return id ? ALL_LESSONS.find((l) => l.id === id)?.title : null;
  });

  const STATUS_ICON: Record<SkillStatus, string> = {
    learned: '✅',
    due: '⏰',
    learning: '🌱',
    shaky: '⚠️',
    placed: '📍',
    new: '·'
  };
  const STATUS_ORDER: SkillStatus[] = ['shaky', 'due', 'learning', 'placed', 'learned'];
  const KINDS = Object.keys(KIND_LABEL) as SkillKind[];
  const byKind = $derived(
    KINDS.map((kind) => ({
      kind,
      lines: report.skills
        .filter((s) => s.kind === kind)
        .sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status))
    })).filter((g) => g.lines.length)
  );
  const learnedCount = $derived(report.counts.learned + report.counts.due);

  // The tune-up: what the lesson log says about how the course fits this player.
  /** A lesson log id in words: "Meadowvale: C ↔ G", "🏆 Woods checkpoint", "Jingle Bells · 🎯 Song quiz". */
  function logLabel(id: string, title: string): string {
    if (id.startsWith('checkpoint:')) {
      const unit = UNITS.find((u) => u.id === id.slice('checkpoint:'.length));
      return `🏆 ${unit?.title ?? id} checkpoint`;
    }
    if (id.startsWith('replay:')) {
      const lesson = ALL_LESSONS.find((l) => l.id === id.slice('replay:'.length));
      return `⚡ ${lesson ? `${lesson.unit.title}: ${lesson.title}` : title} (quick replay)`;
    }
    if (id.startsWith('room:')) {
      const songId = id.slice('room:'.length).split('/')[0];
      return `${library.find((s) => s.id === songId)?.title ?? songId} · ${title}`;
    }
    if (id.startsWith('companion:')) return `${title} (with a companion, a review)`;
    const lesson = ALL_LESSONS.find((l) => l.id === id);
    return lesson ? `${lesson.unit.title}: ${lesson.title}` : title;
  }
  const tune = $derived(tuneUp(player, Date.now(), logLabel));
  let copied = $state<'' | 'copied' | 'show'>('');
  let reportText = $state('');
  function deviceText(): string {
    const ua = navigator.userAgent;
    const ipad = /iPad|iPhone/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
    return [
      ipad ? 'iPad or iPhone' : /Android/.test(ua) ? 'Android' : 'computer',
      `screen ${window.innerWidth}×${window.innerHeight} @${window.devicePixelRatio}x`,
      `graphics ${graphics}`,
      speed ? `3D ${speed.fps} fps (${speedWords(speed.fps)})` : '3D speed not measured yet'
    ].join(' · ');
  }
  async function copyReport() {
    const players = profiles.map((profile) => ({
      profile,
      report: tuneUp(profile, Date.now(), logLabel),
      shaky: playerReport(profile.progress, skillOf)
        .skills.filter((s) => s.status === 'shaky')
        .map((s) => s.name)
    }));
    reportText = tuneUpText(players, deviceText(), Date.now(), logLabel);
    try {
      await navigator.clipboard.writeText(reportText);
      copied = 'copied';
    } catch {
      copied = 'show'; // no clipboard here: show the text to select by hand
    }
  }

  let backedUp = $state(lastBackup());
  let pending = $state<ReadBackup | null>(null);
  let backupNote = $state('');
  function saveBackup() {
    const now = new Date();
    const file = makeBackup($state.snapshot(profiles), loadMySongs(), VERSION, now);
    const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 1)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = backupFileName(now);
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    noteBackup(now);
    backedUp = now;
    backupNote = `Saved ${a.download}. Keep it somewhere safe, like your Files or email.`;
  }
  async function pickBackup(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      pending = readBackup(await file.text());
      backupNote = '';
    } catch (err) {
      pending = null;
      backupNote = (err as Error).message;
    }
  }
  function confirmRestore() {
    if (!pending) return;
    try {
      restoreBackup(pending);
    } catch {
      backupNote = 'This device wouldn’t store the backup (its storage may be full or blocked). Nothing was changed.';
      pending = null;
      return;
    }
    location.reload();
  }
  const when = (d: Date) =>
    isNaN(d.getTime())
      ? 'an unknown date'
      : d.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
</script>

<div class="page">
  <div class="top">
    <button class="ghost" onclick={onclose}>← Players</button>
    <h2>👪 For grown-ups</h2>
  </div>
  <p class="intro">
    What each player has practiced, which skills are solid or shaky, and how you can help. Everything stays on this
    device.
  </p>

  {#if profiles.length > 1}
    <div class="who">
      {#each profiles as p, k (p.id)}
        <button class:sel={k === chosen} style="--c:{p.color}" onclick={() => (chosen = k)}>
          {p.avatar ?? '🎸'}
          {p.name}
        </button>
      {/each}
    </div>
  {/if}

  <div class="goal">
    <span>Daily practice for {player.name}:</span>
    {#each GOALS as g}
      <button class:sel={(player.dailyGoal ?? DEFAULT_GOAL) === g} onclick={() => (player.dailyGoal = g)}>
        {g} min
      </button>
    {/each}
    <small>The Quest screen builds a plan that fits.</small>
  </div>
  <div class="choice pace">
    <span>Pace for {player.name}:</span>
    {#each Object.entries(PACES) as [key, p] (key)}
      <button
        class:sel={(player.pace ?? 'standard') === key}
        onclick={() => (player.pace = key === 'standard' ? undefined : (key as Pace))}
      >
        {p.emoji}
        {p.label}
      </button>
    {/each}
    <small>{PACES[player.pace ?? 'standard'].about} Checkpoints follow the pace too.</small>
  </div>
  <label class="worlds">
    <input
      type="checkbox"
      checked={!!player.allWorlds}
      onchange={(e) => (player.allWorlds = e.currentTarget.checked)}
    />
    Open every world for {player.name} <small>(normally a world opens when the one before it is finished)</small>
  </label>
  <label class="worlds">
    <input
      type="checkbox"
      checked={player.askFeel !== false}
      onchange={(e) => (player.askFeel = e.currentTarget.checked ? undefined : false)}
    />
    Ask {player.name} “How was that?” after each lesson <small>(one tap; it feeds the tune-up report below)</small>
  </label>

  <div class="kpis">
    <div class="kpi"><b>{report.minutesThisWeek}</b><span>minutes this week</span></div>
    <div class="kpi"><b>{report.streak}</b><span>{report.streak === 1 ? 'day' : 'days'} in a row</span></div>
    <div class="kpi"><b>{learnedCount}</b><span>skills learned</span></div>
    <div class="kpi"><b>{report.counts.due + report.counts.shaky}</b><span>due or shaky</span></div>
  </div>

  <section class="card">
    <h3>Minutes practiced, last 14 days</h3>
    <MinutesChart days={report.days} />
  </section>

  <div class="cols">
    <section class="card">
      <h3>🤝 How you can help</h3>
      {#if report.helpWith.length}
        {#each report.helpWith as h (h.id)}
          <div class="help">
            <b>{STATUS_ICON[h.status]} {h.name}</b>
            <small>{h.why}</small>
            <p>{h.tip}</p>
          </div>
        {/each}
      {:else}
        <p class="quiet">Nothing tricky right now. Ask for a mini concert of their favorite song!</p>
      {/if}
    </section>
    <section class="card">
      <h3>🚀 Getting faster</h3>
      {#if report.faster.length}
        {#each report.faster as f (f.id)}
          <div class="fast">
            <span class="fname">{f.name}</span>
            <Sparkline
              values={f.values.map((v) => v.v)}
              label="{f.name}: from {Math.round(f.first)} to {Math.round(f.best)} {f.unit}"
            />
            <span class="fnum">{Math.round(f.first)} → <b>{Math.round(f.best)}</b> <small>{f.unit}</small></span>
          </div>
        {/each}
      {:else}
        <p class="quiet">Tempos show up here after a skill has been practiced a couple of times.</p>
      {/if}
    </section>
  </div>

  <section class="card">
    <h3>🎸 Skills</h3>
    {#if byKind.length}
      <p class="legend">
        {#each STATUS_ORDER as st}<span>{STATUS_ICON[st]} {STATUS_LABEL[st]}</span>{/each}
      </p>
      {#each byKind as g (g.kind)}
        <h4>{KIND_LABEL[g.kind]} <small>{g.lines.length}</small></h4>
        <div class="chips">
          {#each g.lines as s (s.id)}
            <span class="chip {s.status}" title={STATUS_LABEL[s.status]}>
              {STATUS_ICON[s.status]}
              {s.name}{#if s.best}<small>{` · ${s.best}`}</small>{/if}
            </span>
          {/each}
        </div>
      {/each}
    {:else}
      <p class="quiet">No skills practiced yet. They appear here as {player.name} rates lessons.</p>
    {/if}
  </section>

  {#if report.recent.length}
    <section class="card">
      <h3>📅 This week</h3>
      {#each report.recent as d (d.day)}
        <p class="day"><b>{d.label}</b> {d.names.join(' · ')}</p>
      {/each}
    </section>
  {/if}

  <section class="card tune">
    <h3>🔧 Tune-up: how the course fits {player.name}</h3>
    {#if !tune.runs}
      <p class="quiet">
        Nothing logged yet. After a few days of practice, this shows where the course is too hard, too easy or unclear
        for {player.name}, from their ratings and their answers to “How was that?”.
      </p>
    {:else}
      <p class="feelings">
        {[
          `Last two weeks: ${tune.runs} lessons, reviews and challenges`,
          `felt 😴 too easy ${tune.feel.easy}`,
          `🙂 just right ${tune.feel.right}`,
          `😵 too hard ${tune.feel.hard}`,
          tune.feel.lost && `🤔 not sure what to do ${tune.feel.lost}`
        ]
          .filter(Boolean)
          .join(' · ')}
      </p>
      {#if tune.suggest}
        {@const s = tune.suggest}
        <p class="suggest">
          💡 Try the {PACES[s.pace].emoji} <b>{PACES[s.pace].label}</b> pace: {s.why}
          <button onclick={() => (player.pace = s.pace === 'standard' ? undefined : s.pace)}>
            Switch to {PACES[s.pace].label}
          </button>
        </p>
      {/if}
      <div class="spots">
        {#each [{ title: '😵 Hard spots', list: tune.hard }, { title: '😴 Too easy', list: tune.easy }, { title: '🤔 Unclear, skipped or left', list: tune.unclear }] as group (group.title)}
          {#if group.list.length}
            <div>
              <b>{group.title}</b>
              <ul>
                {#each group.list.slice(0, 5) as spot (spot.id)}<li>{spot.label} <small>{spot.why}</small></li>{/each}
              </ul>
            </div>
          {/if}
        {/each}
      </div>
    {/if}
    <div class="copy">
      <button onclick={copyReport}>📋 Copy tune-up report</button>
      <small>
        {copied === 'copied'
          ? 'Copied! Paste it into your chat with Claude to tune the course.'
          : 'Every player’s report and lesson log as text, to send back so the course can be tuned.'}
      </small>
    </div>
    {#if copied === 'show'}
      <textarea readonly rows="8" onfocus={(e) => e.currentTarget.select()}>{reportText}</textarea>
    {/if}
  </section>

  <section class="card backup">
    <h3>💾 Backup</h3>
    <p>
      Save every player's progress and their own songs as a file, and keep it somewhere safe. If this device's data is
      ever lost, restore it here. Last backup: <b>{backupAge(backedUp)}</b>.
    </p>
    <div class="copy">
      <button onclick={saveBackup}>💾 Save a backup</button>
      <label class="restore">
        📂 Restore from a backup
        <input type="file" accept=".json,application/json" onchange={pickBackup} />
      </label>
    </div>
    {#if pending}
      <div class="confirm" role="alert">
        <p>
          This backup is from <b>{when(pending.savedAt)}</b>{pending.app ? ` (${pending.app})` : ''}, with
          {pending.profiles.map((p) => p.name).join(' and ')}{pending.songs.length
            ? ` and ${pending.songs.length} ${pending.songs.length === 1 ? 'song' : 'songs'} of their own`
            : ''}. Restoring it replaces everything on this device now.
        </p>
        <div class="copy">
          <button class="danger" onclick={confirmRestore}>Replace with this backup</button>
          <button onclick={() => (pending = null)}>Cancel</button>
        </div>
      </div>
    {/if}
    {#if backupNote}<p class="note" role="status">{backupNote}</p>{/if}
  </section>

  <div class="choice device">
    <span>Graphics on this device:</span>
    {#each GRAPHICS as [mode, name]}
      <button class:sel={graphics === mode} onclick={() => setGraphicsMode((graphics = mode))}>{name}</button>
    {/each}
    <small>
      Auto uses 3D trophies and toys and a tilted map of the worlds, and switches to flat pictures if this device is too
      slow for them. Pick Flat if the worlds map stutters.
      {#if speed}
        Last measured here: <b>{speed.fps} frames a second</b> ({speedWords(speed.fps)}).
      {:else}
        Open the 🏆 Trophies tab once to measure this device's 3D speed.
      {/if}
    </small>
  </div>

  <p class="facts">
    {[
      `${lessonsDone} of ${ALL_LESSONS.length} quest lessons done`,
      heroLine,
      startedAt && `placement check: started at “${startedAt}”`,
      report.chords.length && `chords practiced: ${report.chords.join(', ')}`
    ]
      .filter(Boolean)
      .join(' · ')}
  </p>
  <p class="version">GuitarKnight · {VERSION}</p>
</div>

<style>
  .version {
    text-align: center;
    font-size: 0.8rem;
    letter-spacing: 0.08em;
    opacity: 0.5;
    margin: 0;
  }
  .page {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .top h2 {
    margin: 0;
  }
  .intro {
    margin: 0;
    opacity: 0.8;
  }
  .ghost {
    background: none;
    border: 1px solid #444;
    color: inherit;
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 0.95rem;
  }
  .who {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .who button {
    padding: 8px 14px;
    border-radius: 999px;
    border: 2px solid var(--c);
    background: none;
    color: inherit;
    font-weight: 700;
    font-size: 1rem;
  }
  .who button.sel {
    background: var(--c);
  }
  .worlds small {
    opacity: 0.7;
  }
  .goal,
  .choice {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 8px;
  }
  .goal button,
  .choice button {
    padding: 6px 14px;
    border-radius: 999px;
    border: 2px solid #2c303b;
    background: none;
    color: inherit;
    font-size: 0.95rem;
  }
  .goal button.sel,
  .choice button.sel {
    border-color: #f2c14e;
    color: #f2c14e;
  }
  .goal small,
  .choice small {
    opacity: 0.7;
    flex-basis: 100%;
  }
  .kpis {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 10px;
  }
  .kpi {
    background: #1f222b;
    border-radius: 16px;
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
  }
  .kpi b {
    font-size: 2rem;
  }
  .kpi span {
    opacity: 0.7;
    font-size: 0.9rem;
  }
  .card {
    background: #1f222b;
    border-radius: 18px;
    padding: 14px 16px;
  }
  .card h3 {
    margin: 0 0 10px;
  }
  .cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
  }
  @media (max-width: 700px) {
    .cols {
      grid-template-columns: 1fr;
    }
  }
  .help {
    border-left: 3px solid #4a4f5c;
    padding: 2px 0 2px 10px;
    margin-bottom: 10px;
  }
  .help small {
    display: block;
    opacity: 0.7;
  }
  .help p {
    margin: 4px 0 0;
  }
  .fast {
    display: grid;
    grid-template-columns: 1fr auto auto;
    align-items: center;
    gap: 8px;
    padding: 4px 0;
    border-bottom: 1px solid #2c303b;
  }
  .fname {
    font-size: 0.95rem;
  }
  .fnum {
    white-space: nowrap;
  }
  .fnum small {
    opacity: 0.7;
  }
  .quiet {
    opacity: 0.7;
    margin: 0;
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
    font-size: 0.85rem;
    opacity: 0.8;
    margin: 0 0 6px;
  }
  h4 {
    margin: 12px 0 6px;
  }
  h4 small {
    opacity: 0.6;
    font-weight: 400;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .chip {
    background: #2c303b;
    border-radius: 999px;
    padding: 4px 10px;
    font-size: 0.85rem;
  }
  .chip small {
    opacity: 0.7;
  }
  .chip.shaky {
    outline: 1px solid #c9a227;
  }
  .day {
    margin: 4px 0;
    font-size: 0.95rem;
  }
  .day b {
    display: inline-block;
    min-width: 56px;
  }
  .quiet {
    opacity: 0.75;
    margin: 0;
  }
  .feelings {
    margin: 0 0 8px;
  }
  .suggest {
    background: #2a2617;
    border: 2px solid #f2c14e;
    border-radius: 12px;
    padding: 8px 12px;
    margin: 0 0 8px;
  }
  .suggest button,
  .copy button {
    margin-left: 6px;
    padding: 6px 14px;
    border-radius: 999px;
    border: 2px solid #f2c14e;
    background: none;
    color: #f2c14e;
    font-weight: 700;
  }
  .copy button {
    margin: 0 8px 0 0;
  }
  .spots {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 4px 14px;
  }
  .spots ul {
    margin: 4px 0 8px;
    padding-left: 18px;
  }
  .spots small {
    display: block;
    opacity: 0.7;
  }
  .copy {
    margin-top: 6px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }
  .copy small {
    opacity: 0.75;
  }
  .tune textarea {
    width: 100%;
    margin-top: 8px;
    box-sizing: border-box;
    background: #14161c;
    color: inherit;
    border-radius: 10px;
    font-size: 0.8rem;
  }
  .backup p {
    margin: 4px 0 8px;
  }
  .restore {
    position: relative;
    font: 700 13.3333px Arial;
    padding: 6px 14px;
    border-radius: 999px;
    border: 2px solid #f2c14e;
    color: #f2c14e;
    font-weight: 700;
    cursor: pointer;
  }
  .restore input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
  }
  .restore:focus-within {
    outline: 2px solid #fff;
  }
  .confirm {
    margin-top: 10px;
    padding: 8px 12px;
    border: 2px solid #e4572e;
    border-radius: 12px;
    background: #2a1a17;
  }
  .copy button.danger {
    border-color: #e4572e;
    color: #fff;
    background: #e4572e;
  }
  .backup .note {
    opacity: 0.85;
    margin-bottom: 0;
  }
  .facts {
    opacity: 0.7;
    font-size: 0.9rem;
    margin: 0;
  }
</style>
