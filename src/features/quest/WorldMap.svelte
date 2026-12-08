<script lang="ts" module>
  import type { Unit } from '../../content/curriculum/types';
  import type { Song } from '../../music/types';
  import type { WorldState } from '../../learning/questProgress';
  import type { CompanionState } from '../../rewards/companions';

  /** One world (or the Christmas Recital) as the map shows it. */
  export interface MapRegion {
    unit: Unit;
    /** "World 1 · Meadowvale", "Christmas Recital · …". */
    label: string;
    state: WorldState;
    lessons: { id: string; title: string; status?: string; icon: string }[];
    /** Side quests: songs this world first plays. */
    songs: Song[];
    /** Skills taught here that are due for review (the review stone glows). */
    due: number;
    /** A line to show under the world's banner (the countdown to the Christmas Recital). */
    note?: string;
  }

  /** A song's character at its spot on the map: as far as the practice room has built it. */
  export interface CompanionSpot {
    /** A key of CHARACTERS. */
    character: string;
    parts: number;
    state: CompanionState;
  }

  /** A companion following the hero (rewards/companions.ts). */
  export interface PartyMember {
    song: Song;
    character: string;
    /** Its song is due for review: it sits down and asks to play. */
    sitting: boolean;
  }
</script>

<script lang="ts">
  // The quest as an illustrated map: each world is a tall region with its own scenery (ui/map/art), a
  // winding path through its lesson stones down to the checkpoint gate and its friendly boss, side-quest
  // signposts for its songs, and a review stone that glows when its skills are due. Locked worlds sit
  // under fog. The player's avatar stands on the stone up next and walks there, stone by stone, after a
  // lesson. Tapping anything opens a sheet with what it is and what to do. Positions come from
  // ui/map/layout.ts; the art only paints the background.
  import { onMount, tick, untrack } from 'svelte';
  import { regionLayout, type RegionLayout } from '../../ui/map/layout';
  import { MAP_THEMES } from '../../ui/map/themes';
  import { WORLDS } from '../../content/curriculum';
  import Meadowvale from '../../ui/map/art/Meadowvale.svelte';
  import Woods from '../../ui/map/art/Woods.svelte';
  import Caverns from '../../ui/map/art/Caverns.svelte';
  import Marsh from '../../ui/map/art/Marsh.svelte';
  import Peaks from '../../ui/map/art/Peaks.svelte';
  import Citadel from '../../ui/map/art/Citadel.svelte';
  import Frostfjord from '../../ui/map/art/Frostfjord.svelte';
  import Castle from '../../ui/map/art/Castle.svelte';
  import Festival from '../../ui/map/art/Festival.svelte';
  import Hero from '../../ui/hero/Hero.svelte';
  import { FIGURE_BOX, figureURL } from '../../ui/figureImage';
  import type { HeroLook } from '../../rewards/knight';
  import { CHARACTERS, CHARACTER_PARTS } from '../../rewards/characters';

  interface Props {
    regions: MapRegion[];
    /** The lesson up next: where the avatar stands. */
    current: string | null;
    avatar: string;
    color: string;
    /** The player's hero, drawn as the avatar (instead of the emoji), with a tag under him. */
    knight?: HeroLook | null;
    tag?: string;
    /** Remembers where the avatar last stood, so it can walk from there. */
    walkKey: string;
    onlesson: (lessonId: string) => void;
    onskip: (lessonId: string) => void;
    ontest: (unitId: string) => void;
    onsong: (song: Song) => void;
    onreview: (unitId: string) => void;
    /** A unit to show first (the world just flown into from the atlas); default: where the avatar stands. */
    focus?: string | null;
    /** Back up to the atlas of all the worlds, from the world in view. */
    onatlas?: (unitId: string) => void;
    /** Song id → its character at the song's spot. Songs left out show the plain signpost. */
    spots?: Record<string, CompanionSpot>;
    /** The companions following the hero. */
    party?: PartyMember[];
    /** Where the companions who aren't in the party wait ("the castle hall"). */
    home?: string;
    /** Play a song with its companion (it stands back up). */
    oncompanion?: (song: Song) => void;
  }
  let {
    regions,
    current,
    avatar,
    color,
    knight = null,
    tag,
    walkKey,
    onlesson,
    onskip,
    ontest,
    onsong,
    onreview,
    focus = null,
    onatlas,
    spots = {},
    party = [],
    home = 'home',
    oncompanion
  }: Props = $props();
  // The characters waiting at the side quests: one picture each (ui/figureImage.ts), faint until the
  // song's practice room builds them; the parts built so far are drawn over it.
  const figure = (character: string) => CHARACTERS[character] ?? CHARACTERS.minstrel;
  const built = (spot: CompanionSpot) =>
    figure(spot.character)
      .parts.slice(0, spot.parts)
      .map(([, svg]) => svg)
      .join('');

  const ART = {
    meadowvale: Meadowvale,
    woods: Woods,
    caverns: Caverns,
    marsh: Marsh,
    peaks: Peaks,
    citadel: Citadel,
    frostfjord: Frostfjord,
    castle: Castle,
    bonus: Festival
  };
  const STATUS_MARK: Record<string, string> = { done: '✓', placed: '📍', skipped: '⏭' };

  let width = $state(0);
  const layouts = $derived<RegionLayout[]>(
    width
      ? regions.map((r) =>
          regionLayout(
            width,
            r.lessons.map((l) => l.title),
            r.songs.map((s) => s.title)
          )
        )
      : []
  );
  const tops = $derived(
    layouts.reduce<number[]>((acc, l, i) => [...acc, i ? acc[i - 1] + layouts[i - 1].height : 0], [])
  );
  const narrow = $derived(width < 600);

  /** Every stone on the map, in order, with its position on the whole map (for the avatar). */
  const stops = $derived(
    layouts.flatMap((layout, r) =>
      layout.stones.map((s, k) => ({ id: regions[r].lessons[k].id, x: s.x, y: tops[r] + s.y }))
    )
  );
  /** Where the avatar stands: the current stone, or the last gate when the quest is complete. */
  const target = $derived.by(() => {
    const i = stops.findIndex((s) => s.id === current);
    if (i >= 0) return i;
    return stops.length - 1;
  });

  // The walk: from the stone it stood on last time to the current one, a stone at a time.
  let shown = $state(-1);
  let walking: ReturnType<typeof setInterval> | undefined;
  const reduceMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function remembered(): number {
    try {
      return Number(sessionStorage.getItem(walkKey) ?? -1);
    } catch {
      return -1;
    }
  }
  function remember(i: number) {
    try {
      sessionStorage.setItem(walkKey, String(i));
    } catch {
      /* private browsing */
    }
  }
  $effect(() => {
    const goal = target;
    if (!stops.length || goal < 0) return;
    untrack(() => {
      clearInterval(walking);
      const from = shown >= 0 ? shown : remembered();
      if (from < 0 || from === goal || reduceMotion || Math.abs(goal - from) > 12) {
        shown = goal;
        remember(goal);
        return;
      }
      shown = from;
      walking = setInterval(() => {
        shown += Math.sign(goal - shown);
        if (shown === goal) {
          clearInterval(walking);
          remember(goal);
        }
      }, 380);
    });
  });
  const avatarAt = $derived(stops[Math.max(0, Math.min(shown, stops.length - 1))]);
  const pingAt = $derived(stops.find((s) => s.id === current));

  // The first time the map is drawn, scroll to the world flown into from the atlas, or to the avatar
  // when it stands in that world (or when no world was picked).
  let avatarEl = $state<HTMLElement | null>(null);
  let scrolled = false;
  $effect(() => {
    if (scrolled || !layouts.length) return;
    const wanted = focus ? regions.findIndex((r) => r.unit.id === focus) : -1;
    const here = regions.findIndex((r) => r.lessons.some((l) => l.id === current));
    if (wanted >= 0 && wanted !== here) {
      scrolled = true;
      void tick().then(() => sections[wanted]?.scrollIntoView({ block: 'start' }));
      return;
    }
    if (!avatarEl || !avatarAt) return;
    scrolled = true;
    void tick().then(() => avatarEl?.scrollIntoView({ block: 'center' }));
  });

  // Animations only run in worlds on screen, and the characters waiting at a world's side quests are
  // drawn once it first comes near the screen: each different character is a picture the browser has to
  // build (a little SVG document of its own), so the worlds far off screen don't hold up opening the map.
  let sections: HTMLElement[] = $state([]);
  let watcher = $state.raw<IntersectionObserver | null>(null);
  const canWatch = typeof IntersectionObserver !== 'undefined';
  let near: boolean[] = $state([]);
  const drawn = (r: number) => !canWatch || near[r];
  // The zoom-out button floats over the map while it is on screen.
  let mapEl = $state<HTMLElement | null>(null);
  let onScreen = $state(false);
  onMount(() => {
    let seen: IntersectionObserver | undefined;
    if (canWatch) {
      watcher = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            e.target.classList.toggle('paused', !e.isIntersecting);
            const r = sections.indexOf(e.target as HTMLElement);
            if (e.isIntersecting && r >= 0 && !near[r]) near[r] = true;
          }),
        { rootMargin: '200px' }
      );
      seen = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
      if (mapEl) seen.observe(mapEl);
    }
    return () => {
      watcher?.disconnect();
      seen?.disconnect();
      clearInterval(walking);
    };
  });
  /** The world in the middle of the screen (where the zoom-out flies up from). */
  function inView(): string {
    const mid = window.innerHeight / 2;
    let best = 0;
    sections.forEach((el, r) => {
      const box = el?.getBoundingClientRect();
      if (box && box.top <= mid) best = r;
    });
    return regions[best].unit.id;
  }
  $effect(() => {
    const io = watcher;
    if (io) sections.forEach((section) => section && io.observe(section));
  });

  type Pick =
    | { kind: 'lesson'; region: MapRegion; lesson: MapRegion['lessons'][number] }
    | { kind: 'gate'; region: MapRegion }
    | { kind: 'song'; region: MapRegion; song: Song }
    | { kind: 'companion'; member: PartyMember }
    | { kind: 'review'; region: MapRegion }
    | { kind: 'locked'; region: MapRegion };
  let picked = $state<Pick | null>(null);
  const pick = (p: Pick) =>
    (picked = p.kind === 'companion' || p.region.state.open ? p : { kind: 'locked', region: p.region });
  /** Does what the sheet's button says, then closes it (in that order: the sheet's item is needed first). */
  const go = (fn: () => void) => {
    fn();
    picked = null;
  };
  const labelSize = $derived(narrow ? 14 : 17);
</script>

<div class="map" bind:clientWidth={width} bind:this={mapEl}>
  {#each regions as region, r (region.unit.id)}
    {@const layout = layouts[r]}
    {@const theme = MAP_THEMES[region.unit.world]}
    {@const Art = ART[region.unit.world]}
    {#if layout}
      <section
        class="region"
        class:locked={!region.state.open}
        data-world={region.unit.world}
        style="height:{layout.height}px; contain-intrinsic-size: auto {layout.height}px"
        bind:this={sections[r]}
      >
        <Art height={(1000 * layout.height) / width} />
        <div class="banner">
          <span class="emoji">{region.unit.emoji}</span>
          <span class="name"><b>{region.label}</b><small>{WORLDS[region.unit.world].about}</small></span>
          <span class="prog">
            {region.state.covered}/{region.state.total}{#if region.state.passed}&nbsp;🛡️{/if}
          </span>
          {#if onatlas}
            <button
              class="toatlas"
              aria-label="All worlds"
              title="All worlds"
              onclick={() => onatlas?.(region.unit.id)}
            >
              🏝️
            </button>
          {/if}
        </div>
        {#if region.state.reason === 'winter' || region.note}
          <div class="pills">
            {#if region.state.reason === 'winter'}<p class="season">
                ❄️ Open for the winter: carols for everyone!
              </p>{/if}
            {#if region.note}<p class="season note">{region.note}</p>{/if}
          </div>
        {/if}

        <svg class="overlay" viewBox="0 0 {width} {layout.height}" {width} height={layout.height}>
          <path
            d={layout.path}
            fill="none"
            stroke={theme.edge}
            stroke-width={narrow ? 30 : 40}
            stroke-linecap="round"
          />
          <path
            d={layout.path}
            fill="none"
            stroke={theme.path}
            stroke-width={narrow ? 22 : 30}
            stroke-linecap="round"
          />
          <path
            d={layout.path}
            fill="none"
            stroke="#ffffff"
            stroke-opacity="0.35"
            stroke-width="3"
            stroke-dasharray="2 18"
            stroke-linecap="round"
          />

          <!-- side quests: songs off the path (the branch first, then the signpost you tap) -->
          {#each layout.signs as sign (sign.y + sign.side)}
            <path
              d="M{sign.from.x} {sign.from.y} Q{(sign.from.x + sign.x) / 2} {sign.from.y + 30} {sign.x} {sign.y}"
              fill="none"
              stroke={theme.path}
              stroke-width="6"
              stroke-dasharray="4 10"
              stroke-linecap="round"
            />
          {/each}
          {#each layout.signs as sign, j}
            {@const song = region.songs[j]}
            {@const spot = spots[song.id]}
            <g
              class="tap"
              role="button"
              tabindex="0"
              aria-label="Side quest: {song.title}"
              onclick={() => pick({ kind: 'song', region, song })}
              onkeydown={(e) => e.key === 'Enter' && pick({ kind: 'song', region, song })}
            >
              <rect x={sign.x - 3} y={sign.y} width="6" height="34" fill="#5a3a22" />
              <rect
                x={sign.x - 26}
                y={sign.y - 26}
                width="52"
                height="40"
                rx="8"
                fill="#8a5a32"
                stroke="#3a2412"
                stroke-width="3"
              />
              <text x={sign.x} y={sign.y + 2} text-anchor="middle" font-size="22">
                {spot && (spot.state === 'party' || spot.state === 'home') ? '🤝' : '🎵'}
              </text>
              {#if spot && spot.state !== 'party' && spot.state !== 'home' && drawn(r)}
                <!-- its character waits beside the sign, on the path's side: an outline until the practice
                     room builds it, whole (and waving) once the song is mastered. The sign and the
                     character are one place to tap. -->
                {@const cx = sign.side === 'left' ? sign.x + 56 : sign.x - 56}
                <rect x={Math.min(sign.x - 26, cx - 30)} y={sign.y - 30} width="112" height="64" fill="transparent" />
                <g
                  class="waiting"
                  class:ready={spot.state === 'ready'}
                  data-character={spot.character}
                  transform="translate({cx - 30} {sign.y - 26}) scale(0.3)"
                >
                  <image
                    href={figureURL(spot.character)}
                    x={FIGURE_BOX.x}
                    y={FIGURE_BOX.y}
                    width={FIGURE_BOX.size}
                    height={FIGURE_BOX.size}
                    opacity={spot.state === 'ready' ? 1 : 0.3}
                  />
                  {#if spot.state === 'waiting' && spot.parts}{@html built(spot)}{/if}
                </g>
                {#if spot.state === 'ready'}
                  <text x={cx + 24} y={sign.y - 16} font-size="18" text-anchor="middle">👋</text>
                {/if}
              {/if}
              {#each sign.lines as line, li}
                <text
                  class="label small"
                  x={sign.x}
                  y={sign.y + 54 + li * 15}
                  text-anchor="middle"
                  font-size={narrow ? 12 : 14}
                >
                  {line}
                </text>
              {/each}
            </g>
          {/each}

          <!-- the review stone -->
          <g
            class="tap"
            class:glow={region.due > 0}
            role="button"
            tabindex="0"
            aria-label="Review stone"
            onclick={() => pick({ kind: 'review', region })}
            onkeydown={(e) => e.key === 'Enter' && pick({ kind: 'review', region })}
          >
            {#if region.due > 0}<circle
                class="aura"
                cx={layout.review.x}
                cy={layout.review.y}
                r="40"
                fill="#7cf5d0"
                opacity="0.35"
              />{/if}
            <path
              d="M{layout.review.x - 22} {layout.review.y + 24} L{layout.review.x - 18} {layout.review.y - 18} Q{layout
                .review.x} {layout.review.y - 36} {layout.review.x + 18} {layout.review.y - 18} L{layout.review.x +
                22} {layout.review.y + 24} Z"
              fill={region.due > 0 ? '#5fd3b0' : '#8a8f99'}
              stroke="#2a3a3a"
              stroke-width="3"
            />
            <text x={layout.review.x} y={layout.review.y + 10} text-anchor="middle" font-size="20">
              {region.due > 0 ? '✨' : '🔁'}
            </text>
            {#if region.due > 0}
              <circle cx={layout.review.x + 22} cy={layout.review.y - 24} r="12" fill="#e4572e" />
              <text
                x={layout.review.x + 22}
                y={layout.review.y - 19}
                text-anchor="middle"
                font-size="13"
                font-weight="800"
                fill="#fff"
              >
                {region.due}
              </text>
            {/if}
          </g>

          <!-- lesson stones -->
          {#each layout.stones as stone, k}
            {@const lesson = region.lessons[k]}
            {@const isNext = lesson.id === current}
            <g
              class="tap stone"
              role="button"
              tabindex="0"
              aria-label="{lesson.title}{lesson.status ? ` (${lesson.status})` : ''}"
              data-lesson={lesson.id}
              onclick={() => pick({ kind: 'lesson', region, lesson })}
              onkeydown={(e) => e.key === 'Enter' && pick({ kind: 'lesson', region, lesson })}
            >
              <ellipse cx={stone.x} cy={stone.y + 8} rx="34" ry="28" fill="#000" opacity="0.25" />
              <circle
                cx={stone.x}
                cy={stone.y}
                r={narrow ? 27 : 31}
                fill={lesson.status === 'done'
                  ? '#3bb273'
                  : lesson.status === 'placed'
                    ? '#5a8fb8'
                    : lesson.status === 'skipped'
                      ? '#8a8f99'
                      : isNext
                        ? '#f2c14e'
                        : theme.stone}
                stroke="#2a2a2a"
                stroke-width="3"
              />
              <text
                x={stone.x}
                y={stone.y + 8}
                text-anchor="middle"
                font-size={narrow ? 20 : 24}
                fill="#fff"
                font-weight="900"
              >
                {STATUS_MARK[lesson.status ?? ''] ?? lesson.icon}
              </text>
              {#each stone.lines as line, li}
                <text
                  class="label"
                  x={stone.x}
                  y={stone.y + (narrow ? 48 : 54) + li * (labelSize + 3)}
                  text-anchor="middle"
                  font-size={labelSize}
                >
                  {line}
                </text>
              {/each}
            </g>
          {/each}

          <!-- the checkpoint gate and its boss -->
          <g
            class="tap"
            role="button"
            tabindex="0"
            aria-label="Checkpoint: {region.unit.title}"
            onclick={() => pick({ kind: 'gate', region })}
            onkeydown={(e) => e.key === 'Enter' && pick({ kind: 'gate', region })}
          >
            <path
              d="M{layout.gate.x - 70} {layout.gate.y + 40} V{layout.gate.y - 30} Q{layout.gate.x} {layout.gate.y -
                100} {layout.gate.x + 70} {layout.gate.y - 30} V{layout.gate.y + 40} H{layout.gate.x + 42} V{layout.gate
                .y - 14} Q{layout.gate.x} {layout.gate.y - 64} {layout.gate.x - 42} {layout.gate.y - 14} V{layout.gate
                .y + 40} Z"
              fill={theme.gate}
              stroke="#2a2a2a"
              stroke-width="4"
            />
            <text x={layout.gate.x} y={layout.gate.y + 20} text-anchor="middle" font-size="46">{theme.boss}</text>
            <text class="label" x={layout.gate.x} y={layout.gate.y + 72} text-anchor="middle" font-size={labelSize + 1}>
              {region.state.passed ? '🛡️ Checkpoint passed!' : '🛡️ Checkpoint'}
            </text>
          </g>
        </svg>

        {#if !region.state.open}
          <button class="fog" onclick={() => pick({ kind: 'locked', region })}>
            <span>🔒 {region.label}</span>
            <small>Pass the {region.state.after?.title} checkpoint to open it.</small>
          </button>
        {/if}
      </section>
    {/if}
  {/each}

  {#if pingAt}
    <!-- the ring pulsing round the stone up next: its own layer over the map (an animation inside the map's
         drawing would repaint all of it, every frame) -->
    <div class="ping" style="transform: translate({pingAt.x - 40}px, {pingAt.y - 40}px)"><span></span></div>
  {/if}
  {#if avatarAt}
    <div
      class="avatar"
      bind:this={avatarEl}
      style="--c:{color}; transform: translate({avatarAt.x - 30}px, {avatarAt.y - 92}px)"
      aria-label="You are here"
    >
      {#if knight}
        <Hero
          kind={knight.kind}
          look={knight.look}
          colors={knight.colors}
          rank={knight.rank}
          callSign={knight.callSign}
          view="portrait"
          size={52}
          label={tag}
        />
      {:else}
        <span>{avatar}</span>
      {/if}
      {#if tag && knight}<small class="tag">{tag}</small>{/if}
    </div>
    {#if party.length}
      <!-- the party walks with the hero (the same move), but doesn't hop -->
      <div class="party" style="transform: translate({avatarAt.x - 30}px, {avatarAt.y - 92}px)">
        {#each party as member, k (member.song.id)}
          <button
            class="buddy b{k}"
            class:sitting={member.sitting}
            aria-label="{figure(member.character).name} ({member.song.title}){member.sitting ? ', wants to play' : ''}"
            onclick={() => pick({ kind: 'companion', member })}
          >
            <img src={figureURL(member.character)} alt="" width="68" height="56" />
            {#if member.sitting}<span class="bubble">♪</span>{/if}
          </button>
        {/each}
      </div>
    {/if}
  {/if}
</div>

{#if onatlas}
  <button
    class="zoomout"
    class:show={onScreen && !picked}
    onclick={() => onatlas?.(inView())}
    tabindex={onScreen ? 0 : -1}
  >
    🏝️ All worlds
  </button>
{/if}

{#if picked}
  {@const p = picked}
  <div class="scrim" role="presentation" onclick={() => (picked = null)}></div>
  <div class="sheet" role="dialog" aria-label="Details">
    {#if p.kind === 'lesson'}
      <small>{p.region.label}</small>
      <h3>{p.lesson.icon} {p.lesson.title}</h3>
      <p>
        {p.lesson.status === 'done'
          ? 'Done! Play it again any time.'
          : p.lesson.status === 'placed'
            ? '📍 You know this one already.'
            : p.lesson.status === 'skipped'
              ? 'Skipped for now.'
              : p.lesson.id === current
                ? 'Up next on your quest.'
                : 'A stepping stone on your quest.'}
      </p>
      <div class="row">
        <button class="go" onclick={() => go(() => onlesson(p.lesson.id))}>
          ▶ {p.lesson.status === 'done' ? 'Again' : 'Start'}
        </button>
        {#if !p.lesson.status}<button class="ghost" onclick={() => go(() => onskip(p.lesson.id))}>Skip</button>{/if}
      </div>
    {:else if p.kind === 'gate'}
      <small>{p.region.label}</small>
      <h3>{MAP_THEMES[p.region.unit.world].boss} {MAP_THEMES[p.region.unit.world].bossName}'s checkpoint</h3>
      <p>
        {p.region.state.passed
          ? 'You passed it! Retake it any time.'
          : `Show what you learned in ${p.region.unit.title}: every part clean, at its tempo.`}
      </p>
      <div class="row">
        <button class="go" onclick={() => go(() => ontest(p.region.unit.id))}>
          🛡️ {p.region.state.passed ? 'Retake' : 'Take'} the checkpoint
        </button>
      </div>
    {:else if p.kind === 'song'}
      {@const spot = spots[p.song.id]}
      {@const c = spot ? figure(spot.character) : null}
      <small>Side quest · {p.region.label}</small>
      <h3>🎵 {p.song.title}</h3>
      <p>
        {#if !spot || !c}
          Open its practice room: every challenge builds the song's character for your trophy room.
        {:else if spot.state === 'waiting'}
          {c.emoji} A {c.name} is waiting here{spot.parts ? ` (${spot.parts} of ${CHARACTER_PARTS} parts built)` : ''}.
          Every challenge in the practice room builds a part. Master the song and your {c.name} joins your party!
        {:else if spot.state === 'ready'}
          👋 You mastered this song! Your {c.name} is ready to join you: play the song once, clean, in its practice room.
        {:else if spot.state === 'party'}
          🤝 Your {c.name} from this song walks with you on your quest.
        {:else}
          🤝 Your {c.name} from this song waits at your {home}. Swap it into your party there.
        {/if}
      </p>
      <div class="row">
        <button class="go" onclick={() => go(() => onsong(p.song))}>
          {spot?.state === 'ready' ? '🤝 Recruit' : '🏅 Practice room'}
        </button>
      </div>
    {:else if p.kind === 'companion'}
      {@const m = p.member}
      {@const c = figure(m.character)}
      <small>Your party</small>
      <h3>{c.emoji} Your {c.name} <small>· {m.song.title}</small></h3>
      <p>
        {m.sitting
          ? `Your ${c.name} sat down: “${m.song.title}” is due for a review. Play it together to get back in step!`
          : `Your ${c.name} walks with you. Swap companions at your ${home}.`}
      </p>
      <div class="row">
        {#if oncompanion}
          <button class="go" onclick={() => go(() => oncompanion?.(m.song))}>▶ Play it together</button>
        {/if}
        <button class="ghost" onclick={() => go(() => onsong(m.song))}>🏅 Practice room</button>
      </div>
    {:else if p.kind === 'review'}
      <small>{p.region.label}</small>
      <h3>✨ Review stone</h3>
      <p>
        {p.region.due
          ? `${p.region.due} ${p.region.due === 1 ? 'skill' : 'skills'} from this world ${p.region.due === 1 ? 'is' : 'are'} ready for a review.`
          : 'Nothing from this world is due. Come back when it glows!'}
      </p>
      {#if p.region.due}<div class="row">
          <button class="go" onclick={() => go(() => onreview(p.region.unit.id))}>🔁 Review</button>
        </div>{/if}
    {:else}
      <h3>🔒 {p.region.label} is still closed</h3>
      <p>Pass the {p.region.state.after?.title} checkpoint (or finish all its lessons) to open it.</p>
    {/if}
    <button class="close" onclick={() => (picked = null)} aria-label="Close">✕</button>
  </div>
{/if}

<style>
  .map {
    position: relative;
    margin: 12px -8px 0;
    border-radius: 20px;
    overflow: hidden;
  }
  .toatlas {
    flex: none;
    width: 40px;
    height: 40px;
    border: 0;
    border-radius: 50%;
    background: #ffffff22;
    font-size: 1.3rem;
    cursor: pointer;
  }
  .toatlas:hover {
    background: #ffffff40;
  }
  .region {
    position: relative;
    content-visibility: auto;
    overflow: hidden;
  }
  .region:global(.paused) :global(*) {
    animation-play-state: paused !important;
  }
  .overlay {
    position: absolute;
    inset: 0;
  }
  .banner {
    position: absolute;
    top: 14px;
    left: 14px;
    right: 14px;
    z-index: 2;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 14px;
    border-radius: 16px;
    background: #14161cd0;
    color: #fff;
  }
  .banner .emoji {
    font-size: 1.8rem;
  }
  .banner .name {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
  .banner small {
    opacity: 0.8;
  }
  .banner .prog {
    font-weight: 800;
    white-space: nowrap;
  }
  .pills {
    position: absolute;
    top: 84px;
    left: 14px;
    right: 14px;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }
  .season {
    margin: 0;
    padding: 6px 12px;
    border-radius: 999px;
    background: #1d4e70e0;
    color: #fff;
    font-weight: 700;
    font-size: 0.9rem;
  }
  .label {
    fill: #fff;
    font-weight: 800;
    stroke: #000000c0;
    stroke-width: 5px;
    paint-order: stroke;
    stroke-linejoin: round;
  }
  .label.small {
    font-weight: 700;
    stroke-width: 4px;
  }
  .tap {
    cursor: pointer;
    outline: none;
  }
  .tap:focus-visible circle,
  .tap:focus-visible path {
    stroke: #fff;
  }
  .ping {
    position: absolute;
    left: 0;
    top: 0;
    z-index: 3;
    width: 80px;
    height: 80px;
    pointer-events: none;
  }
  .ping span {
    display: block;
    height: 100%;
    box-sizing: border-box;
    border: 5px solid #f2c14e;
    border-radius: 50%;
    animation: ping 1.6s ease-out infinite;
  }
  @keyframes ping {
    from {
      transform: scale(0.9);
      opacity: 1;
    }
    to {
      transform: scale(1.5);
      opacity: 0;
    }
  }
  .aura {
    animation: aura 2s ease-in-out infinite;
  }
  @keyframes aura {
    50% {
      opacity: 0.8;
    }
  }
  .fog {
    position: absolute;
    inset: 0;
    z-index: 3;
    border: none;
    color: #fff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    padding-top: 160px;
    gap: 6px;
    font-size: 1.4rem;
    font-weight: 800;
    background:
      radial-gradient(ellipse 60% 18% at 25% 22%, #ffffff2a, transparent),
      radial-gradient(ellipse 70% 20% at 78% 48%, #ffffff22, transparent),
      radial-gradient(ellipse 60% 16% at 35% 78%, #ffffff1e, transparent), linear-gradient(#1c2230ea, #1c2230f2);
  }
  .fog small {
    font-weight: 600;
    font-size: 1rem;
    opacity: 0.85;
  }
  .avatar {
    position: absolute;
    left: 0;
    top: 0;
    z-index: 4;
    width: 60px;
    height: 60px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 34px;
    background: var(--c);
    border: 4px solid #fff;
    box-shadow: 0 6px 14px #0008;
    transition: transform 0.36s ease-in-out;
    pointer-events: none;
    animation: hop 0.36s ease-in-out infinite alternate;
  }
  .avatar span {
    display: block;
  }
  .avatar > :global(svg) {
    border-radius: 50%;
  }
  .party {
    position: absolute;
    left: 0;
    top: 0;
    z-index: 4;
    width: 60px;
    height: 60px;
    pointer-events: none;
    transition: transform 0.36s ease-in-out;
  }
  /* the party: two beside the hero's stone, one behind him on the path */
  .buddy {
    position: absolute;
    width: 68px;
    height: 56px;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
    pointer-events: auto;
  }
  .buddy.b0 {
    left: -74px;
    top: 14px;
  }
  .buddy.b1 {
    left: 66px;
    top: 14px;
  }
  .buddy.b2 {
    left: -4px;
    top: -60px;
  }
  .buddy img {
    display: block;
    object-fit: contain;
  }
  .buddy.sitting img {
    transform: translateY(7px) scaleY(0.8);
    transform-origin: bottom;
  }
  .bubble {
    position: absolute;
    top: -10px;
    right: 0;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: #fff;
    color: #8338ec;
    font-size: 16px;
    font-weight: 900;
    line-height: 24px;
    box-shadow: 0 2px 4px #0006;
    animation: bob 1.2s ease-in-out infinite alternate;
  }
  @keyframes bob {
    to {
      translate: 0 -4px;
    }
  }
  .tag {
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translate(-50%, 6px);
    white-space: nowrap;
    padding: 2px 8px;
    border-radius: 999px;
    background: #14161ce0;
    color: #fff;
    font-size: 0.75rem;
    font-weight: 700;
  }
  .season.note {
    background: #8e1b1be6;
  }
  /* the zoom-out: a big button that stays at the bottom of the screen while the map is in view */
  .zoomout {
    position: fixed;
    right: 16px;
    bottom: 16px;
    z-index: 15;
    padding: 14px 20px;
    border: 3px solid #fff;
    border-radius: 999px;
    background: #1d4e70;
    color: #fff;
    font-size: 1.15rem;
    font-weight: 800;
    box-shadow: 0 6px 16px #0009;
    opacity: 0;
    transform: translateY(20px);
    pointer-events: none;
    transition:
      opacity 0.2s,
      transform 0.2s;
  }
  .zoomout.show {
    opacity: 1;
    transform: none;
    pointer-events: auto;
  }
  /* the hop moves the avatar with `translate` (drawn by the GPU), not its margin: animating the margin
     laid out the whole map again every frame, which kept a slow tablet busy even while nothing happened */
  @keyframes hop {
    to {
      translate: 0 -4px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .avatar,
    .party {
      transition: none;
      animation: none;
    }
    .bubble,
    .ping span {
      animation: none;
    }
    .region :global(*) {
      animation: none !important;
    }
  }
  .scrim {
    position: fixed;
    inset: 0;
    z-index: 20;
    background: #0006;
  }
  .sheet {
    position: fixed;
    left: 50%;
    bottom: 0;
    transform: translateX(-50%);
    z-index: 21;
    width: min(560px, 100%);
    box-sizing: border-box;
    background: #1f222b;
    border-radius: 22px 22px 0 0;
    padding: 18px 20px 26px;
    box-shadow: 0 -8px 24px #0008;
  }
  .sheet h3 {
    margin: 4px 0 6px;
    font-size: 1.3rem;
  }
  .sheet small {
    opacity: 0.7;
  }
  .sheet p {
    margin: 0 0 12px;
  }
  .sheet .row {
    display: flex;
    gap: 10px;
  }
  .sheet .go {
    font-size: 1.15rem;
    font-weight: 800;
    padding: 12px 24px;
    border-radius: 14px;
    border: none;
    background: #3bb273;
    color: #fff;
  }
  .sheet .ghost {
    background: none;
    border: 1px solid #444;
    color: inherit;
    padding: 12px 18px;
    border-radius: 14px;
    font-size: 1rem;
  }
  .sheet .close {
    position: absolute;
    top: 10px;
    right: 12px;
    background: none;
    border: none;
    color: inherit;
    font-size: 1.3rem;
  }
</style>
