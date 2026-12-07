<script lang="ts">
  // The Quest tab: the player's hero (ui/hero, rewards/knight.ts and heroes.ts), today's plan, the countdown to the
  // Christmas Recital, the quest itself — drawn as the atlas of worlds (Atlas.svelte), one world's
  // illustrated map (WorldMap.svelte), or a plain list — and the screens it opens: lessons, checkpoints,
  // the warm-up, a world's review, side quests (a song's practice room), placement, the hero's armory,
  // and the reward screen after each, with the gear and rank they brought. Which worlds are open, and
  // what is up next: learning/questProgress.ts.
  import { tick, untrack } from 'svelte';
  import {
    UNITS,
    ALL_LESSONS,
    WORLDS,
    type Lesson as LessonData,
    type Step,
    type Unit
  } from '../../content/curriculum';
  import { buildReview, finishReview, practiceSteps, songReview } from '../../learning/review';
  import { pacedSteps } from '../../learning/pace';
  import { DEFAULT_GOAL, dailyPlan, markDone, stillLearning, type PlanKind } from '../../learning/dailyPlan';
  import { readiness } from '../../learning/songLibrary';
  import { allSongs, infoFor, skillOf } from '../../content/skillMap';
  import { library } from '../../content/songs';
  import { arrangement } from '../../music/songFormat';
  import { seedFromLessons } from '../../learning/skillState';
  import { placeFromSkills } from '../../learning/placement';
  import { LEGACY_LESSON_SKILLS } from '../../content/legacy';
  import { SKILL_MAP } from '../../content/skillMap';
  import BarreSwitch from '../../ui/BarreSwitch.svelte';
  import {
    earnGear,
    earnedItems,
    gains,
    heroKindOf,
    itemFor,
    rankIndex,
    seedGear,
    soloPassed,
    soloSteps,
    wornLook,
    type GearItem,
    type HeroLook,
    type Rank
  } from '../../rewards/knight';
  import { CALL_SIGN_MAX, CALL_SIGN_RANK, HERO_KINDS, cleanCallSign, heroTitle } from '../../rewards/heroes';
  import { recitalCountdown } from '../../learning/countdown';
  import { emptyProgress, type Profile } from '../../storage/saveData';
  import Hero from '../../ui/hero/Hero.svelte';
  import { figureURL } from '../../ui/figureImage';
  import HeroCard from '../../ui/hero/HeroCard.svelte';
  import HeroSetup from '../../ui/hero/HeroSetup.svelte';
  import Armory from '../../ui/hero/Armory.svelte';
  import Lesson from '../lesson/Lesson.svelte';
  import Placement from '../placement/Placement.svelte';
  import SongRoom from '../songs/SongRoom.svelte';
  import WorldMap, { type CompanionSpot, type MapRegion, type PartyMember } from './WorldMap.svelte';
  import { companionState, partyOf, wantsToPlay } from '../../rewards/companions';
  import { CHARACTERS, CHARACTER_PARTS } from '../../rewards/characters';
  import { defaultCharacter, partsFor, songChallenges } from '../../learning/mastery';
  import Atlas from './Atlas.svelte';
  import { atlasTilts } from '../../ui/three/stage';
  import { upNext, worldStates } from '../../learning/questProgress';
  import { skillStatus } from '../../learning/skillState';
  import type { Song } from '../../music/types';

  type View =
    | { name: 'map' }
    | { name: 'armory' }
    | { name: 'placement' }
    | { name: 'lesson'; lesson: LessonData & { unit: Unit }; replay?: boolean }
    | { name: 'test'; unit: Unit }
    | { name: 'notyet'; unit: Unit; missed: string[] }
    | { name: 'review'; steps: Step[]; title?: string }
    | { name: 'room'; song: Song }
    | { name: 'companion'; song: Song; who: string; steps: Step[] }
    | { name: 'extra'; kind: 'practice' | 'song'; title: string; steps: Step[] }
    | {
        name: 'reward';
        title: string;
        /** Gear it brought, and the new rank if it went up. */
        items: GearItem[];
        rank: Rank | null;
        /** The lesson's item, when the "on your own" part was not clean enough to earn it this time. */
        almost?: GearItem;
        test?: boolean;
        note?: string;
      };

  let { profile }: { profile: Profile } = $props();
  untrack(() => {
    if (!profile.progress) profile.progress = emptyProgress(); // first visit: start a progress record
    seedFromLessons(profile.progress, SKILL_MAP, Date.now(), LEGACY_LESSON_SKILLS); // lessons finished before skills were tracked
    placeFromSkills(profile.progress, UNITS, SKILL_MAP); // the rewritten course: carry progress over through skills
    seedGear(profile.progress); // lessons finished before the knight arrived bring their gear
  });
  const P = $derived(profile.progress!);

  // The hero: which one he is, what he wears (his best in each slot, or what he chose), his rank, his
  // name as he is called, and setting him up.
  let editHero = $state(false);
  const kind = $derived(heroKindOf(profile));
  const H = $derived(HERO_KINDS[kind]);
  const look = $derived(wornLook(P));
  const rank = $derived(rankIndex(UNITS, P));
  const heroName = $derived(heroTitle(kind, profile.hero?.name ?? profile.name, rank, profile.hero?.callSign));
  const knight = $derived<HeroLook | null>(
    profile.hero ? { kind, look, colors: profile.hero, rank, callSign: profile.hero.callSign } : null
  );
  /** Before and after a lesson or checkpoint: what it brought. */
  const snapshot = () => ({ items: earnedItems(P, kind), rank: rankIndex(UNITS, P) });
  /** The naval aviator has his wings but no call sign yet: the reward screen asks for one. */
  const needsCallSign = $derived(kind === 'naval' && rank >= CALL_SIGN_RANK && !profile.hero?.callSign);
  let callSignDraft = $state('');
  function saveCallSign() {
    const cs = cleanCallSign(callSignDraft);
    if (cs && profile.hero) profile.hero.callSign = cs;
  }
  const countdown = recitalCountdown();

  let view = $state<View>({ name: 'map' });
  let openUnit = $state<string | null>(null);

  const status = (id: string) => P.lessons[id];
  /** "World 3", or "Christmas Recital" for the recital. */
  const where = (u: Unit) =>
    u.world === 'bonus'
      ? WORLDS.bonus.name
      : `World ${UNITS.filter((x) => x.world !== 'bonus').findIndex((x) => x.id === u.id) + 1}`;
  const unitDone = (u: Unit) => u.lessons.filter((l) => status(l.id) === 'done').length;
  // Which worlds are open (in order; the Christmas Recital always; Frostfjord in winter; or all, if a grown-up
  // says so), and the lesson up next in an open world.
  const states = $derived(worldStates(UNITS, P, { allOpen: !!profile.allWorlds }));
  const isOpen = (u: Unit) => states.get(u.id)?.open ?? true;
  const next = $derived(upNext(ALL_LESSONS, P, (l) => isOpen(l.unit)));

  // The quest is shown three ways: the atlas of all the worlds (where a visit starts), one world's
  // illustrated map (after flying in, and on the way back from a lesson), or a plain list. The list is
  // remembered on this device; the atlas or map only for this visit.
  type Mode = 'atlas' | 'map' | 'list';
  let mode = $state<Mode>(readMode());
  /** The world to show on the illustrated map after flying in from the atlas. */
  let focusWorld = $state<string | null>(null);
  const lite = typeof document !== 'undefined' && !atlasTilts();
  function readMode(): Mode {
    try {
      if (localStorage.getItem('guitarknight.questView') === 'list') return 'list';
      return sessionStorage.getItem('guitarknight.questMode') === 'map' ? 'map' : 'atlas';
    } catch {
      return 'atlas';
    }
  }
  function setMode(m: Mode) {
    mode = m;
    try {
      localStorage.setItem('guitarknight.questView', m === 'list' ? 'list' : 'map');
      sessionStorage.setItem('guitarknight.questMode', m);
    } catch {
      /* private browsing */
    }
  }
  const worldIndex = (u: Unit) => UNITS.filter((x) => x.world !== 'bonus').findIndex((x) => x.id === u.id);
  /** The songs a unit plays, in order; for a world, only those it plays first (its side quests). */
  function sideQuests(u: Unit): Song[] {
    const titles = new Set<string>();
    for (const lesson of u.lessons)
      for (const step of lesson.steps) if ('song' in step && step.song) titles.add(step.song);
    const songs = [...titles].map((t) => library.find((s) => s.title === t)).filter((s): s is Song => !!s);
    return u.world === 'bonus' ? songs : songs.filter((s) => infoFor(s).world === worldIndex(u));
  }
  /** Skills first taught in a unit that are due or shaky now. */
  function dueIn(u: Unit): string[] {
    const ids = new Set(u.lessons.map((l) => l.id));
    const now = Date.now();
    return [...SKILL_MAP.skills.values()]
      .filter((skill) => ids.has(skill.firstLesson))
      .filter((skill) => {
        const rec = P.skills?.[skill.id];
        return !!rec && (rec.due <= now || skillStatus(rec, now) === 'shaky');
      })
      .map((skill) => skill.id);
  }
  /** A stone's picture: what kind of thing the lesson teaches. */
  function iconFor(lesson: LessonData): string {
    const watch = lesson.steps.find((step) => step.part === 'watch');
    if (!watch) return '🎺';
    if (watch.type === 'change') return '✋';
    if (watch.type === 'rhythm') return '🥁';
    if (watch.type === 'song') return watch.mode === 'melody' ? '🎼' : '🎵';
    return '💪';
  }
  const regions = $derived<MapRegion[]>(
    UNITS.map((u) => ({
      unit: u,
      label: u.world === 'bonus' ? `${WORLDS.bonus.name} · ${u.title}` : `${where(u)} · ${u.title}`,
      state: states.get(u.id)!,
      lessons: u.lessons.map((l) => ({ id: l.id, title: l.title, status: P.lessons[l.id], icon: iconFor(l) })),
      songs: sideQuests(u),
      due: dueIn(u).length,
      ...(u.world === 'bonus' && countdown ? { note: `🎄 ${countdown}` } : {})
    }))
  );
  // Companions (rewards/companions.ts): each side quest's character at its spot on the map, as far as the
  // practice room has built it, and the ones following the hero (sitting down when their song is due).
  const characterOf = (song: Song) => P.mastery?.[song.id]?.character ?? defaultCharacter(song);
  function partsBuilt(song: Song): number {
    const m = P.mastery?.[song.id];
    if (!m) return 0;
    if (m.mastered) return CHARACTER_PARTS;
    const done = Object.keys(m.done).length;
    return done ? partsFor(done, m.total ?? songChallenges(song).length) : 0;
  }
  const spots = $derived.by(() => {
    const out: Record<string, CompanionSpot> = {};
    for (const r of regions)
      for (const song of r.songs)
        out[song.id] = { character: characterOf(song), parts: partsBuilt(song), state: companionState(P, song.id) };
    return out;
  });
  const party = $derived.by(() => {
    const songs = allSongs();
    return partyOf(P).flatMap((id): PartyMember[] => {
      const song = songs.find((s) => s.id === id);
      return song ? [{ song, character: characterOf(song), sitting: wantsToPlay(P, id) }] : [];
    });
  });
  /** Plays a song with its companion: the parts of it that are due, on your own. */
  function playWith(song: Song) {
    const who = (CHARACTERS[characterOf(song)] ?? CHARACTERS.minstrel).name;
    view = { name: 'companion', song, who, steps: songReview(P, SKILL_MAP, song, who, Date.now(), profile.pace) };
  }
  function finishCompanion(song: Song, who: string) {
    markDone(P, 'song');
    view = {
      name: 'reward',
      title: `${song.title} with your ${who}`,
      items: [],
      rank: null,
      note: `Your ${who} is back on its feet and in step!`
    };
  }

  const lessonById = (id: string) => ALL_LESSONS.find((l) => l.id === id);
  /** For the hero card and the armory: a lesson's title, where it is, and whether its world is open. */
  const lessonInfo = (id: string) => {
    const l = lessonById(id)!;
    return { title: l.title, where: `${where(l.unit)} · ${l.unit.title}`, open: isOpen(l.unit) };
  };
  /**
   * Replays are reviews: a lesson whose skills the player has already learned (with another hero, or
   * before) runs as a quick replay, only its "on your own" part, and still earns its item.
   */
  function replayable(l: LessonData): boolean {
    const teaches = SKILL_MAP.lessons.get(l.id)?.teaches ?? [];
    return (
      teaches.length > 0 &&
      teaches.every((id) => ['learned', 'due'].includes(skillStatus(P.skills?.[id]))) &&
      soloSteps(l.steps).length < l.steps.length
    );
  }
  function openLesson(id: string) {
    const l = lessonById(id);
    if (l) view = { name: 'lesson', lesson: l, replay: replayable(l) };
  }
  /** The world just left by the map's zoom-out: the atlas flies out from it. */
  let atlasFrom = $state<string | null>(null);
  function openWorldReview(unitId: string) {
    const unit = UNITS.find((u) => u.id === unitId)!;
    const due = new Set(dueIn(unit));
    const r = buildReview(P, SKILL_MAP, Date.now(), (id) => due.has(id), profile.pace);
    if (r) view = { name: 'review', steps: r.steps, title: `✨ ${unit.title}: review stone` };
    else {
      const [only] = [...due];
      if (only)
        view = {
          name: 'extra',
          kind: 'practice',
          title: `✨ ${unit.title}: review stone`,
          steps: practiceSteps(P, SKILL_MAP, [only], Date.now(), profile.pace)
        };
    }
  }
  // A brand-new player is asked whether they have played before.
  const isNew = $derived(!P.placement && !Object.keys(P.lessons).length && !P.heroes);
  function startFresh() {
    P.placement = { when: Date.now(), experienced: false, lesson: ALL_LESSONS[0].id };
  }
  const review = $derived(buildReview(P, SKILL_MAP, Date.now(), undefined, profile.pace));

  // Today's plan (learning/dailyPlan.ts): warm-up, keep going on new skills, next lesson, a song.
  const lessonOrder = ALL_LESSONS.map((l) => l.id);
  const keepGoing = $derived(stillLearning(P, SKILL_MAP, lessonOrder));
  /** A song the player is ready for and hasn't played in a few days, from the furthest world first. */
  const readySong = $derived.by(() => {
    const fewDaysAgo = Date.now() - 3 * 86_400_000;
    return (
      library
        .filter((s) => readiness(infoFor(s), P).level === 'ready' && (P.played?.[s.id] ?? 0) < fewDaysAgo)
        .sort((a, b) => (infoFor(b).world ?? -1) - (infoFor(a).world ?? -1))[0] ?? null
    );
  });
  const plan = $derived(
    dailyPlan(P, profile.dailyGoal ?? DEFAULT_GOAL, {
      warmup: review ? { items: review.steps.length, due: review.due } : null,
      practice: keepGoing.length ? { ids: keepGoing, names: keepGoing.map((id) => skillOf(id).name) } : null,
      next: next ? { title: next.title, where: `${where(next.unit)} · ${next.unit.title}` } : null,
      song: readySong ? { title: readySong.title } : null
    })
  );
  function openItem(kind: PlanKind) {
    if (kind === 'warmup' && review) view = { name: 'review', steps: review.steps };
    else if (kind === 'practice' && keepGoing.length)
      view = {
        name: 'extra',
        kind,
        title: '💪 Keep going',
        steps: practiceSteps(P, SKILL_MAP, keepGoing, Date.now(), profile.pace)
      };
    else if (kind === 'lesson' && next) view = { name: 'lesson', lesson: next, replay: replayable(next) };
    else if (kind === 'song' && readySong)
      view = {
        name: 'extra',
        kind,
        title: `🎵 ${readySong.title}`,
        steps: pacedSteps(
          [
            {
              type: 'song',
              title: `Play: ${readySong.title}`,
              song: readySong.title,
              mode: 'chords',
              bpm: arrangement(readySong, 0).practiceTempo,
              goal: 'You know every chord and strum in this one. All the way through!'
            }
          ],
          profile.pace
        )
      };
  }
  function finishExtra(kind: 'practice' | 'song', title: string) {
    markDone(P, kind);
    view = {
      name: 'reward',
      title: `${title}: done!`,
      items: [],
      rank: null,
      note: 'Nice work — that is how skills stick.'
    };
  }
  const totalDone = $derived(ALL_LESSONS.filter((l) => status(l.id) === 'done').length);
  const totalPlaced = $derived(ALL_LESSONS.filter((l) => status(l.id) === 'placed').length);
  /** Done, or passed over because the player already knows it: both count toward the quest. */
  const totalCovered = $derived(totalDone + totalPlaced);
  const lessonDoneToday = $derived(plan.items.some((i) => i.kind === 'lesson' && i.done));

  $effect.pre(() => {
    if (openUnit === null) openUnit = (next?.unit ?? UNITS[0]).id;
  });

  /**
   * A lesson finished: it counts as done, and its item (if it has one) is earned when the "on your own"
   * part was clean at its tempo. The reward screen shows what it brought.
   */
  function finishLesson(lesson: LessonData, result: { missed: string[] }) {
    markDone(P, 'lesson', Date.now(), lesson.title);
    const first = P.lessons[lesson.id] !== 'done';
    const before = snapshot();
    P.lessons[lesson.id] = 'done';
    if (soloPassed(lesson.steps, result.missed)) earnGear(P, lesson.id, Date.now(), kind);
    const got = gains(before, snapshot(), kind);
    const item = itemFor(lesson.id, kind);
    const almost = item && !got.items.length && !P.gear?.[lesson.id] ? item : undefined;
    view = {
      name: 'reward',
      title: lesson.title,
      ...got,
      ...(almost ? { almost } : {}),
      note: first ? 'Lesson done! One more stone on the path.' : ''
    };
  }
  function skipLesson(lesson: LessonData) {
    if (P.lessons[lesson.id] !== 'done') P.lessons[lesson.id] = 'skipped';
    view = { name: 'map' };
  }
  function finishWarmUp() {
    markDone(P, 'warmup');
    finishReview(P);
    view = { name: 'reward', title: 'Warm-up done!', items: [], rank: null, note: 'Warm fingers remember more.' };
  }
  function finishTest(unit: Unit, result: { passed: boolean; missed: string[] }) {
    if (!result.passed) {
      view = { name: 'notyet', unit, missed: result.missed };
      return;
    }
    // a checkpoint covers its whole unit: every lesson done, and all its gear
    const before = snapshot();
    unit.lessons.forEach((l) => {
      P.lessons[l.id] = 'done';
      earnGear(P, l.id, Date.now(), kind);
    });
    P.tests[unit.id] = true;
    view = {
      name: 'reward',
      title: `${unit.title} checkpoint passed!`,
      test: true,
      ...gains(before, snapshot(), kind)
    };
  }
</script>

{#if view.name === 'placement'}
  <Placement progress={P} name={profile.name} onclose={() => (view = { name: 'map' })} />
{:else if view.name === 'lesson'}
  {@const l = view.lesson}
  {@const replay = !!view.replay}
  {#if replay}
    <p class="replay">
      ⚡ <b>Quick replay.</b> You already know these skills, so it is just the <i>On your own</i> part.
      <button class="link" onclick={() => (view = { name: 'lesson', lesson: l })}>Play the whole lesson</button>
    </p>
  {/if}
  {#key replay}
    <Lesson
      title={l.title}
      subtitle="{replay ? '⚡ Quick replay · ' : ''}{where(l.unit)} · {l.unit.title}"
      steps={pacedSteps(replay ? soloSteps(l.steps) : l.steps, profile.pace)}
      logAs={replay ? `replay:${l.id}` : l.id}
      ask
      onfinish={(result) => finishLesson(l, result)}
      onskip={() => skipLesson(l)}
      onexit={() => (view = { name: 'map' })}
    />
  {/key}
{:else if view.name === 'companion'}
  {@const v = view}
  <Lesson
    title="🎵 {v.song.title}"
    subtitle="With your {v.who}"
    steps={v.steps}
    logAs="companion:{v.song.id}"
    onfinish={() => finishCompanion(v.song, v.who)}
    onexit={() => (view = { name: 'map' })}
  />
{:else if view.name === 'test'}
  {@const u = view.unit}
  {#if party.length}
    <div class="cheer" aria-label="Your party cheers you on">
      {#each party as m (m.song.id)}
        <img class="fan" src={figureURL(m.character)} alt="" width="52" height="52" />
      {/each}
      <b>Your party cheers you on!</b>
    </div>
  {/if}
  <Lesson
    title="🏆 {u.title} — test"
    subtitle="Pass it to complete the whole unit"
    steps={pacedSteps(u.test, profile.pace)}
    isTest
    logAs="checkpoint:{u.id}"
    ask
    onfinish={(result) => finishTest(u, result)}
    onexit={() => (view = { name: 'map' })}
  />
{:else if view.name === 'extra'}
  {@const v = view}
  <Lesson
    title={v.title}
    subtitle={v.kind === 'practice'
      ? 'New skills, on your own, until they reach their target'
      : 'A song you are ready for'}
    steps={v.steps}
    logAs={v.kind}
    onfinish={() => finishExtra(v.kind, v.title)}
    onexit={() => (view = { name: 'map' })}
  />
{:else if view.name === 'room'}
  {#key view.song.id}
    <SongRoom song={view.song} {profile} onback={() => (view = { name: 'map' })} />
  {/key}
{:else if view.name === 'review'}
  <Lesson
    title={view.title ?? '🔁 Warm-up review'}
    subtitle="Skills that are due for practice, mixed up"
    steps={view.steps}
    logAs="review"
    onfinish={finishWarmUp}
    onexit={() => (view = { name: 'map' })}
  />
{:else if view.name === 'notyet'}
  {@const u = view.unit}
  <div class="reward">
    <h2>🛡️ Not yet — nearly there!</h2>
    <p>
      To pass the {u.title} checkpoint, every part has to be clean at its tempo. Practice
      {view.missed.length === 1 ? 'this one' : 'these'}, then try again:
    </p>
    <ul class="missed">
      {#each view.missed as m}<li>{m}</li>{/each}
    </ul>
    <p>Your warm-ups will bring them back too. Every try makes your fingers stronger.</p>
    <button class="go" onclick={() => (view = { name: 'test', unit: u })}>🔁 Try the checkpoint again</button>
    <button class="link" onclick={() => (view = { name: 'map' })}>Back to the quest</button>
  </div>
{:else if view.name === 'reward'}
  {@const v = view}
  <div class="reward">
    <h2>{v.test ? '🏆' : '🎉'} {v.title}</h2>
    {#if v.rank}
      <p class="big promoted">🎖️ Promoted: {v.rank.title}!</p>
      <p>
        {v.rank.note
          ? `${heroName}, ${v.rank.note}.`
          : `${heroName} is ${/^[AEIOU]/.test(v.rank.title) ? 'an' : 'a'} ${v.rank.title.toLowerCase()} now.`}
      </p>
    {/if}
    {#if v.items.length}
      <p class="big">{v.items.length === 1 ? 'New gear!' : `${v.items.length} new pieces of gear!`}</p>
      <div class="gear">
        {#each v.items as item (item.lesson)}
          <div class="got">
            <Hero
              {kind}
              only={item}
              colors={profile.hero}
              {rank}
              callSign={profile.hero?.callSign}
              fit
              size={92}
              label={item.name}
            />
            <b>{item.name}</b>
          </div>
        {/each}
      </div>
    {:else if v.almost}
      <div class="almost">
        <Hero {kind} only={v.almost} silhouette fit size={64} label={v.almost.name} />
        <p>
          So close! Play the <b>On your own</b> part clean at its tempo to earn the <b>{v.almost.name}</b>. Try this
          lesson again soon.
        </p>
      </div>
    {:else if !v.rank}
      <p>{v.note || 'Already done before — great practice!'}</p>
    {/if}
    {#if needsCallSign && v.rank}
      <form class="callsign" onsubmit={(e) => (e.preventDefault(), saveCallSign())}>
        <p>🪽 Every naval aviator with wings gets a <b>call sign</b>. What is his?</p>
        <input
          value={callSignDraft}
          oninput={(e) => (callSignDraft = e.currentTarget.value = cleanCallSign(e.currentTarget.value))}
          maxlength={CALL_SIGN_MAX}
          placeholder="STRUM"
          aria-label="Call sign"
        />
        <button class="go small" disabled={!callSignDraft}>Paint it on</button>
      </form>
    {/if}
    {#if v.items.length || v.rank}
      <Hero
        {kind}
        {look}
        colors={profile.hero}
        {rank}
        callSign={profile.hero?.callSign}
        size={200}
        label="{heroName}, {H.ranks[rank]}"
      />
    {/if}
    <button class="go" onclick={() => (view = { name: 'map' })}>Back to the quest →</button>
  </div>
{:else if view.name === 'armory'}
  <Armory
    {kind}
    title={heroName}
    colors={profile.hero}
    {rank}
    callSign={profile.hero?.callSign}
    progress={P}
    {lessonInfo}
    onlesson={openLesson}
    onclose={() => (view = { name: 'map' })}
  />
{:else if !profile.hero || editHero}
  <HeroSetup {profile} onclose={() => (editHero = false)} />
{:else}
  {#if isNew}
    <div class="welcome">
      <h2>👋 Welcome, {profile.name}!</h2>
      <p>Have you played guitar before?</p>
      <div class="choices">
        <button class="go" onclick={startFresh}>🌱 I'm new<small>Start at the beginning</small></button>
        <button class="go alt" onclick={() => (view = { name: 'placement' })}>
          🎸 I can play a bit<small>A quick check finds your level</small>
        </button>
      </div>
    </div>
  {/if}
  <div class="hero">
    <HeroCard
      {kind}
      name={profile.hero.name}
      colors={profile.hero}
      callSign={profile.hero.callSign}
      progress={P}
      units={UNITS}
      {lessonInfo}
      order={lessonOrder}
      onlesson={openLesson}
      onarmory={() => (view = { name: 'armory' })}
      onedit={() => (editHero = true)}
    />
  </div>
  <div class="hero">
    <div class="nextbox">
      {#if countdown}<p class="countdown">🎄 {countdown}</p>{/if}
      <h2>🗺️ {profile.name}'s quest</h2>
      <p class="count">
        {totalCovered} of {ALL_LESSONS.length} lessons done{#if totalPlaced}<small>
            {` · ${totalPlaced} 📍 already known`}
          </small>{/if}
      </p>
      <div class="bar"><div style="width:{(totalCovered / ALL_LESSONS.length) * 100}%"></div></div>
      {#if !next}<p class="big">Quest complete! 🏰 You're a GuitarKnight.</p>{/if}
      <div class="plan">
        <p class="lbl">📅 Today's plan · {plan.minutesToday} of {plan.goal} min</p>
        <div class="bar today"><div style="width:{Math.min(100, (plan.minutesToday / plan.goal) * 100)}%"></div></div>
        {#each plan.items as item, k (item.kind)}
          <button class="item {item.kind}" class:done={item.done} onclick={() => openItem(item.kind)}>
            <span class="tick">{item.done ? '✓' : k + 1}</span>
            <span class="txt"><b>{item.title}</b><small>{item.detail} · about {item.minutes} min</small></span>
          </button>
        {/each}
        {#if plan.finished}<p class="yay">🎉 Today's practice is done! Anything more is a bonus.</p>{/if}
        {#each party.filter((m) => m.sitting) as m (m.song.id)}
          <!-- a companion asking to play its song (it sits on the map until it's played) -->
          <button class="link more ask" onclick={() => playWith(m.song)}>
            ♪ Your {(CHARACTERS[m.character] ?? CHARACTERS.minstrel).name} sat down: play “{m.song.title}” together
          </button>
        {/each}
        {#if lessonDoneToday && next}
          <button class="link more" onclick={() => (view = { name: 'lesson', lesson: next, replay: replayable(next) })}>
            ➕ Bonus: {next.title}
          </button>
        {/if}
        {#if plan.streak > 1}<p class="streak">🔥 {plan.streak} days in a row!</p>{/if}
      </div>
      <div class="sw"><BarreSwitch /></div>
      {#if !isNew}
        <button class="link" onclick={() => (view = { name: 'placement' })}>📍 Placement check</button>
      {/if}
    </div>
  </div>

  <div class="views" role="tablist" aria-label="Quest view">
    <button
      class:sel={mode === 'atlas'}
      onclick={() => {
        atlasFrom = null;
        setMode('atlas');
      }}
    >
      🏝️ Worlds
    </button>
    <button
      class:sel={mode === 'map'}
      onclick={() => {
        focusWorld = null;
        setMode('map');
      }}
    >
      🗺️ Map
    </button>
    <button class:sel={mode === 'list'} onclick={() => setMode('list')}>📜 List</button>
  </div>
  {#if mode === 'atlas'}
    <Atlas
      {regions}
      current={next?.id ?? null}
      avatar={profile.avatar ?? '🎸'}
      color={profile.color}
      {knight}
      from={atlasFrom}
      {lite}
      onenter={(unitId) => {
        focusWorld = unitId;
        setMode('map');
      }}
    />
  {:else if mode === 'map'}
    <WorldMap
      {regions}
      focus={focusWorld}
      onatlas={(unitId) => {
        atlasFrom = unitId;
        setMode('atlas');
        void tick().then(() => document.querySelector('.atlas')?.scrollIntoView({ block: 'nearest' }));
      }}
      current={next?.id ?? null}
      avatar={profile.avatar ?? '🎸'}
      color={profile.color}
      {knight}
      tag="{heroName} · {H.ranks[rank]}"
      walkKey="guitarknight.walk.{profile.id}"
      onlesson={openLesson}
      onskip={(id) => {
        const l = lessonById(id);
        if (l) skipLesson(l);
      }}
      ontest={(id) => (view = { name: 'test', unit: UNITS.find((u) => u.id === id)! })}
      onsong={(song) => (view = { name: 'room', song })}
      onreview={openWorldReview}
      {spots}
      {party}
      home={H.home.name.toLowerCase()}
      oncompanion={playWith}
    />
  {:else}
    <div class="units">
      {#each UNITS as u}
        {@const open = isOpen(u)}
        <div class="unit" class:open={openUnit === u.id} class:locked={!open}>
          <button class="uhead" onclick={() => (openUnit = openUnit === u.id ? '' : u.id)}>
            <span class="em">{open ? u.emoji : '🔒'}</span>
            <span class="ut">
              <b>{where(u)}: {u.title}</b><small>
                {open ? u.about : `Pass the ${states.get(u.id)?.after?.title} checkpoint to open it.`}
              </small>
            </span>
            <span class="count">{P.tests[u.id] ? '🏆' : ''} {unitDone(u)}/{u.lessons.length}</span>
          </button>
          {#if openUnit === u.id && open}
            <div class="lessons">
              {#each u.lessons as l, li}
                {@const st = status(l.id)}
                <div class="lesson" class:done={st === 'done'} class:skipped={st === 'skipped' || st === 'placed'}>
                  <span class="mark" title={st === 'placed' ? 'Passed over by the placement check' : undefined}>
                    {st === 'done' ? '✓' : st === 'skipped' ? '⏭' : st === 'placed' ? '📍' : li + 1}
                  </span>
                  <span class="lt">
                    {l.title}<small>
                      {l.quest ? "🎯 built from this song's own chord changes · " : ''}{l.steps.length} steps
                    </small>
                  </span>
                  <button
                    class="play"
                    onclick={() => (view = { name: 'lesson', lesson: { ...l, unit: u }, replay: replayable(l) })}
                  >
                    {st === 'done' ? 'Again' : 'Start'}
                  </button>
                  {#if !st}<button class="skip" onclick={() => skipLesson(l)} title="Skip this lesson">
                      Skip
                    </button>{/if}
                </div>
              {/each}
              <button class="test" onclick={() => (view = { name: 'test', unit: u })}>
                🏆 {P.tests[u.id] ? 'Retake the test' : 'Take the test'}
                <small>— pass it to complete the whole unit</small>
              </button>
            </div>
          {/if}
        </div>
      {/each}
    </div>
  {/if}
{/if}

<style>
  /* the party at the checkpoint gate, cheering */
  .cheer {
    display: flex;
    align-items: flex-end;
    gap: 4px;
    margin: 0 0 6px;
    padding: 6px 12px;
    border-radius: 14px;
    background: #ffffff12;
  }
  .cheer b {
    margin-left: 8px;
    align-self: center;
  }
  .fan {
    animation: cheer 0.7s ease-in-out infinite alternate;
  }
  .fan:nth-child(2) {
    animation-delay: 0.23s;
  }
  .fan:nth-child(3) {
    animation-delay: 0.46s;
  }
  @keyframes cheer {
    to {
      transform: translateY(-8px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .fan {
      animation: none;
    }
  }
  .views {
    display: flex;
    gap: 8px;
    justify-content: center;
    margin: 16px 0 0;
  }
  .views button {
    padding: 8px 18px;
    border-radius: 999px;
    border: 2px solid #2c303b;
    background: none;
    color: inherit;
    font-size: 1rem;
    font-weight: 700;
  }
  .views button.sel {
    border-color: #f2c14e;
    color: #f2c14e;
  }
  .unit.locked {
    opacity: 0.6;
  }
  .plan {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 6px;
  }
  .plan .bar.today div {
    background: #f2c14e;
  }
  .plan .item {
    display: flex;
    align-items: center;
    gap: 10px;
    text-align: left;
    background: #2c303b;
    border: 2px solid transparent;
    color: inherit;
    border-radius: 14px;
    padding: 8px 12px;
    font-size: 1rem;
  }
  .plan .item.lesson {
    background: #3bb273;
    color: #fff;
  }
  .plan .item.done {
    background: #1f222b;
    border-color: #3bb27366;
    color: inherit;
    opacity: 0.75;
  }
  .plan .tick {
    width: 26px;
    height: 26px;
    flex: none;
    border-radius: 50%;
    background: #14161c55;
    display: grid;
    place-items: center;
    font-weight: 800;
  }
  .plan .item.done .tick {
    background: #3bb273;
    color: #fff;
  }
  .plan .txt {
    display: flex;
    flex-direction: column;
  }
  .plan .txt small {
    opacity: 0.8;
    font-size: 0.85rem;
  }
  .plan .yay {
    color: #3bb273;
    font-weight: 800;
  }
  .plan .more {
    align-self: flex-start;
  }
  .count small {
    opacity: 0.7;
  }
  .plan .streak {
    font-weight: 700;
  }
  .missed {
    text-align: left;
    display: inline-block;
    margin: 4px auto 8px;
  }
  .welcome {
    background: linear-gradient(135deg, #2e86ab44, #3bb27344);
    border: 2px solid #3bb273;
    border-radius: 20px;
    padding: 16px 20px;
    margin-bottom: 16px;
    text-align: center;
  }
  .welcome h2 {
    margin: 0 0 4px;
  }
  .welcome p {
    margin: 0 0 12px;
    font-size: 1.1rem;
  }
  .choices {
    display: flex;
    gap: 12px;
    justify-content: center;
    flex-wrap: wrap;
  }
  .go.alt {
    background: #2e86ab;
  }
  .hero {
    background: #1f222b;
    border-radius: 20px;
    padding: 16px;
  }
  .hero + .hero {
    margin-top: 12px;
  }
  .ask {
    color: #c39bff;
  }
  .countdown {
    font-weight: 800;
    color: #f2c14e;
  }
  .promoted {
    color: #5dade2;
  }
  .gear {
    display: flex;
    gap: 14px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .got {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    background: #1f222b;
    border: 2px solid #f2c14e88;
    border-radius: 16px;
    padding: 10px 14px;
  }
  .almost {
    display: flex;
    align-items: center;
    gap: 12px;
    max-width: 32em;
    text-align: left;
    background: #1f222b;
    border-radius: 16px;
    padding: 10px 14px;
  }
  .almost p {
    margin: 0;
  }
  .link {
    background: none;
    border: none;
    color: #5dade2;
    text-decoration: underline;
  }
  .nextbox h2 {
    margin: 0 0 4px;
  }
  .nextbox p {
    margin: 4px 0;
  }
  .bar {
    height: 10px;
    background: #2c303b;
    border-radius: 999px;
    overflow: hidden;
    margin: 6px 0 12px;
  }
  .bar div {
    height: 100%;
    background: #3bb273;
  }
  .lbl {
    opacity: 0.6;
    text-transform: uppercase;
    font-size: 0.75rem;
    letter-spacing: 0.1em;
  }
  .go {
    font-size: 1.3rem;
    font-weight: 800;
    padding: 14px 26px;
    border-radius: 16px;
    border: none;
    background: #3bb273;
    color: #fff;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }
  .go small {
    font-weight: 400;
    opacity: 0.8;
    font-size: 0.85rem;
  }
  .warm {
    margin-top: 10px;
    background: #2e86ab33;
    border: 2px solid #2e86ab;
    color: inherit;
    padding: 10px 16px;
    border-radius: 14px;
    font-weight: 800;
    font-size: 1rem;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }
  .warm small {
    font-weight: 400;
    opacity: 0.75;
  }
  .sw {
    margin-top: 10px;
  }
  .units {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 16px;
  }
  .unit {
    background: #1f222b;
    border-radius: 16px;
    overflow: hidden;
  }
  .uhead {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 12px;
    background: none;
    border: none;
    color: inherit;
    padding: 14px;
    text-align: left;
  }
  .em {
    font-size: 1.8rem;
  }
  .ut {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
  .ut small {
    opacity: 0.6;
  }
  .count {
    font-weight: 800;
    opacity: 0.8;
  }
  .lessons {
    padding: 0 14px 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .lesson {
    display: flex;
    align-items: center;
    gap: 10px;
    background: #14161c;
    border-radius: 12px;
    padding: 10px;
  }
  .mark {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: #2c303b;
    display: grid;
    place-items: center;
    font-weight: 800;
  }
  .lesson.done .mark {
    background: #3bb273;
  }
  .lesson.skipped .mark {
    background: #5d6d7e;
  }
  .lt {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
  .lt small {
    opacity: 0.5;
    font-size: 0.8rem;
  }
  .play {
    background: #2e86ab;
    border: none;
    color: #fff;
    padding: 10px 16px;
    border-radius: 10px;
    font-weight: 700;
  }
  .skip {
    background: none;
    border: 1px solid #444;
    color: inherit;
    padding: 9px 12px;
    border-radius: 10px;
  }
  .test {
    background: #f2c14e22;
    border: 2px dashed #f2c14e;
    color: inherit;
    padding: 12px;
    border-radius: 12px;
    font-weight: 800;
    text-align: left;
  }
  .test small {
    font-weight: 400;
    opacity: 0.7;
  }
  .replay {
    background: #2a2618;
    border: 1px solid #f2c14e66;
    border-radius: 12px;
    padding: 8px 12px;
    margin: 0 0 10px;
  }
  .callsign {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    justify-content: center;
    background: #1f222b;
    border-radius: 14px;
    padding: 10px 14px;
  }
  .callsign p {
    margin: 0;
    flex-basis: 100%;
  }
  .callsign input {
    font: inherit;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    width: 8em;
    padding: 6px 10px;
    border-radius: 10px;
    border: 2px solid #2c303b;
    background: #14161c;
    color: inherit;
  }
  .go.small {
    font-size: 1rem;
    padding: 8px 16px;
  }
  .go:disabled {
    opacity: 0.5;
  }
  .reward {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    text-align: center;
    padding: 10px;
  }
  .big {
    font-size: 1.6rem;
    font-weight: 900;
    margin: 0;
    color: #f2c14e;
  }
</style>
