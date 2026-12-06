<script lang="ts">
  // The quest as an atlas: every world at once, a small toy island each, seen from above at a slant.
  // Each island keeps its world's own look (ui/map/atlas.ts has the islands; ui/map/atlasArt.ts the
  // pictures): its ground, its scenery, its path of lesson stones and its boss at the gate. Labels show
  // each world's progress, and the player's avatar stands on the stone up next.
  //
  // Tap a world and the camera flies over it while it grows and its neighbors shrink back; then the
  // quest switches to that world on the illustrated map (WorldMap.svelte), where its lessons open.
  //
  // Light enough for an iPad: no 3D engine. The sea and the islands are flat pictures tilted by the
  // browser (CSS perspective), and the scenery is flat cut-outs placed by a few lines of math, worked
  // out only while the camera moves. To stay smooth on phones: every moving part is a CSS animation the
  // graphics chip runs on its own (the pictures themselves hold still), scenery out of view is hidden
  // and stops moving, everything stops while the atlas is scrolled away, the open sea is one plain color
  // (which costs the graphics chip almost nothing) with waves only round the worlds, locked scenery is
  // dimmed once when drawn rather than on every frame,
  // and during a fly-in the pictures are not redrawn, only moved and scaled. On a device the trophy hall found slow (or set to Flat on the
  // grown-ups' page) the atlas lies flat with no animation; reduced motion skips the flight.
  //
  // On a narrow screen (a phone, a folding phone opened up, a tablet held upright) the worlds would be
  // too small to tap if they all had to fit across, so the atlas fills the height instead, starts at the
  // world you're in, and swipes sideways.
  import { onMount, untrack } from 'svelte';
  import type { WorldId } from '../../content/curriculum/types';
  import { ATLAS_DEFS, SYMBOL_SIZE, type SymbolName } from '../../ui/map/atlasArt';
  import { ISLANDS, atlasBounds, islandLayout, seaRoute, type Anim, type Island } from '../../ui/map/atlas';
  import { MAP_THEMES } from '../../ui/map/themes';
  import { judgeAtlasFlight } from '../../ui/three/stage';
  import { WORLDS } from '../../content/curriculum';
  import type { MapRegion } from './WorldMap.svelte';
  import Hero from '../../ui/hero/Hero.svelte';
  import type { HeroLook } from '../../rewards/knight';

  interface Props {
    regions: MapRegion[];
    /** The lesson up next: where the avatar stands. */
    current: string | null;
    avatar: string;
    color: string;
    /** The player's hero, drawn as the avatar instead of the emoji. */
    knight?: HeroLook | null;
    /** A world just left on its map: the atlas starts over it and flies out to show every world. */
    from?: string | null;
    /** Flat, with no animation (slow devices). */
    lite?: boolean;
    /** Called when the camera has flown over a world: show that world's map. */
    onenter: (unitId: string) => void;
  }
  let { regions, current, avatar, color, knight = null, from = null, lite = false, onenter }: Props = $props();

  const P = 900; // the perspective distance, as in the CSS
  const TILT = (48 * Math.PI) / 180;
  const GROW = 1.28,
    SHRINK = 0.9;
  const reduceMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** One island per world (the first unit of each world). */
  const islands = $derived.by(() => {
    const seen = new Set<WorldId>();
    return regions
      .filter((r) => !seen.has(r.unit.world) && !!seen.add(r.unit.world))
      .map((region) => {
        const world = region.unit.world;
        return { region, world, I: ISLANDS[world], layout: islandLayout(world, region.lessons.length) };
      });
  });
  const hereIndex = $derived(islands.findIndex((x) => x.region.lessons.some((l) => l.id === current)));
  const quest = $derived(islands.filter((x) => x.world !== 'bonus'));
  const route = $derived(seaRoute(quest.map((x) => x.world)));
  /** The gold part of the route: as far as the world up next (or all the way, when it's complete). */
  const reached = $derived.by(() => {
    const at = quest.findIndex((x) => x.region.lessons.some((l) => l.id === current));
    return seaRoute(quest.slice(0, (at < 0 ? (current ? 0 : quest.length - 1) : at) + 1).map((x) => x.world));
  });
  const branch = $derived.by(() => {
    const a = ISLANDS.citadel,
      b = ISLANDS.bonus;
    return islands.some((x) => x.world === 'bonus')
      ? `M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${a.y - 60} ${b.x} ${b.y}`
      : '';
  });

  // ---------- the pictures standing on the map ----------
  interface Spr {
    /** Island index, or -1 for things on the open sea (x, y). */
    isl: number;
    u: number;
    v: number;
    x: number;
    y: number;
    lift: number;
    size: number;
    z: number;
    name?: SymbolName;
    emoji?: string;
    anim?: Anim;
    delay: number;
    color?: string;
    cls?: string;
    /** Its picture's size, to center it. */
    w: number;
    h: number;
  }
  const sprites = $derived.by<Spr[]>(() => {
    const out: Spr[] = [];
    const pic = (s: Omit<Spr, 'w' | 'h' | 'x' | 'y'> & { x?: number; y?: number }) => {
      const [w, h] = s.name ? SYMBOL_SIZE[s.name] : [36, 36];
      out.push({ x: 0, y: 0, ...s, w, h });
    };
    islands.forEach(({ I, layout, world }, isl) => {
      for (const s of layout.sprites)
        pic({ isl, u: s.u, v: s.v, lift: s.lift, size: s.size, z: s.z, name: s.name, anim: s.anim, delay: s.delay });
      const g = layout.gate,
        z = Math.round(I.y + g.v * I.h);
      pic({ isl, u: g.u, v: g.v, lift: 0, size: 0.9, z, name: 'gate', color: I.banner, delay: 0 });
      const boss = { isl, u: g.u - 0.05, v: g.v + 0.07, lift: 0, size: 1, z: z + 40, delay: 0, cls: 'boss' };
      if (I.bossPicture) pic({ ...boss, name: I.bossPicture, size: 0.75 });
      else pic({ ...boss, emoji: MAP_THEMES[world].boss });
    });
    // the sky and the sea between the worlds
    for (const [x, y, lift, size] of [
      [960, 950, 200, 1.9],
      [300, 560, 230, 1.5],
      [1450, 540, 210, 1.7],
      [820, 110, 240, 1.4],
      [1660, 1160, 190, 1.3]
    ])
      pic({ isl: -1, u: 0, v: 0, x, y, lift, size, z: 9000, name: 'cloud', cls: 'sky', delay: 0 });
    pic({ isl: -1, u: 0, v: 0, x: 1110, y: 1400, lift: 0, size: 1.1, z: 3290, name: 'boat', anim: 'bob', delay: 0 });
    // you are here
    const here = islands[hereIndex];
    if (here) {
      const k = here.region.lessons.findIndex((l) => l.id === current);
      const s = here.layout.stones[k];
      if (s)
        pic({
          isl: hereIndex,
          u: s.u,
          v: s.v - 0.02,
          lift: 6,
          size: 1.05,
          z: Math.round(here.I.y + s.v * here.I.h) + 60,
          emoji: avatar,
          anim: 'bob',
          cls: 'me',
          delay: 0
        });
    }
    return out;
  });

  // ---------- the camera ----------
  const cam = { cx: 900, cy: 700, s: 0.5, t: TILT };
  const grow: number[] = []; // each island's scale now (1 = normal)
  let W = $state(0),
    H = $state(0);
  let ct = 1,
    st = 0;
  const tilt = () => (lite ? 0 : TILT);
  const prep = () => {
    ct = Math.cos(cam.t);
    st = Math.sin(cam.t);
  };
  function proj(x: number, y: number, h = 0) {
    const X0 = (x - cam.cx) * cam.s,
      Y0 = (y - cam.cy) * cam.s,
      Z = h * cam.s;
    const Yp = Y0 * ct - Z * st,
      zp = Y0 * st + Z * ct,
      f = P / (P - zp);
    return { x: W / 2 + X0 * f, y: H / 2 + Yp * f, f };
  }
  /** The camera that shows the box (x0, y0)–(x1, y1), with room for things `lift` tall, inside the margins. */
  function fit(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    lift: number,
    m: { top: number; bottom: number; side: number | null }
  ) {
    const c = { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, s: 1 };
    const t = tilt(),
      cosT = Math.cos(t),
      sinT = Math.sin(t);
    const at = (x: number, y: number, h: number) => {
      const X0 = (x - c.cx) * c.s,
        Y0 = (y - c.cy) * c.s,
        Z = h * c.s;
      const Yp = Y0 * cosT - Z * sinT,
        zp = Y0 * sinT + Z * cosT,
        f = P / (P - zp);
      return { x: W / 2 + X0 * f, y: H / 2 + Yp * f, zp };
    };
    const corners: [number, number, number][] = [
      [x0, y0, lift],
      [x1, y0, lift],
      [x0, y0, 0],
      [x1, y0, 0],
      [x0, y1, 0],
      [x1, y1, 0]
    ];
    const top = m.top,
      bot = H - m.bottom;
    const fits = () =>
      corners.every(([x, y, h]) => {
        const q = at(x, y, h);
        const across = m.side === null || (q.x >= m.side && q.x <= W - m.side);
        return P - q.zp > 60 && across && q.y >= top && q.y <= bot;
      });
    const solve = () => {
      let lo = 0.02,
        hi = 12;
      for (let k = 0; k < 28; k++) {
        c.s = (lo + hi) / 2;
        if (fits()) lo = c.s;
        else hi = c.s;
      }
      c.s = lo;
    };
    for (let it = 0; it < 3; it++) {
      solve();
      let a = Infinity,
        b = -Infinity;
      for (const [x, y, h] of corners) {
        const q = at(x, y, h);
        a = Math.min(a, q.y);
        b = Math.max(b, q.y);
      }
      c.cy += ((a + b) / 2 - (top + bot) / 2) / (c.s * Math.max(0.4, cosT));
    }
    solve();
    return c;
  }
  /** Too narrow to show every world across: fill the height and swipe sideways. */
  const narrow = $derived(W > 0 && (W < 800 || W / H < 1.4)); // phones, a Fold opened up, tablets held upright
  const bounds = $derived(atlasBounds(islands.map((x) => x.world)));
  /** The waves: round the worlds only, fading out into the plain open sea (a big picture costs memory). */
  const WAVE_MARGIN = 320;
  const waves = $derived({
    x: bounds.x0 - WAVE_MARGIN,
    y: bounds.y0 - WAVE_MARGIN,
    w: bounds.x1 - bounds.x0 + 2 * WAVE_MARGIN,
    h: bounds.y1 - bounds.y0 + 2 * WAVE_MARGIN
  });
  const fitAll = () => {
    const b = bounds;
    const side = narrow ? null : 10;
    const c = fit(b.x0 - 30, b.y0 - 20, b.x1 + 30, b.y1 + 30, 110, { top: 16, bottom: 46, side });
    if (narrow) c.cx = clampX(islands[Math.max(0, hereIndex)]?.I.x ?? c.cx, c.s);
    return c;
  };
  /** Keeps a sideways swipe from leaving the worlds behind. */
  function clampX(cx: number, s: number) {
    const half = W / 2 / s - 130; // room past the islands for their labels
    const lo = bounds.x0 + half,
      hi = bounds.x1 - half;
    return lo > hi ? (bounds.x0 + bounds.x1) / 2 : Math.min(hi, Math.max(lo, cx));
  }
  const fitIsland = (I: Island) => {
    const hw = (I.w * GROW) / 2 + 14,
      hh = (I.h * GROW) / 2 + 14;
    return fit(I.x - hw, I.y - hh, I.x + hw, I.y + hh, 110 * GROW, { top: 20, bottom: 50, side: 14 });
  };

  // ---------- drawing a frame ----------
  let cameraEl = $state<HTMLElement | null>(null);
  // plain arrays (not reactive state): render() reads them on every frame of a flight
  const islandEls: HTMLElement[] = [];
  const spriteEls: HTMLElement[] = [];
  const labelEls: HTMLElement[] = [];
  const hidden: boolean[] = [];
  let inFlight = false;
  function render() {
    if (!cameraEl || !W || !H) return;
    prep();
    cameraEl.style.transform = `rotateX(${cam.t.toFixed(5)}rad) scale(${cam.s.toFixed(5)}) translate(${(-cam.cx).toFixed(2)}px,${(-cam.cy).toFixed(2)}px)`;
    islands.forEach((_, i) => {
      const el = islandEls[i];
      if (el) el.style.transform = `scale(${(grow[i] ?? 1).toFixed(4)})`;
    });
    sprites.forEach((S, n) => {
      const el = spriteEls[n];
      if (!el) return;
      let x = S.x,
        y = S.y,
        h = S.lift,
        k = 1;
      if (S.isl >= 0) {
        const I = islands[S.isl].I;
        k = grow[S.isl] ?? 1;
        x = I.x + S.u * I.w * k;
        y = I.y + S.v * I.h * k;
        h *= k;
      }
      const p = proj(x, y, h),
        sc = S.size * k * cam.s * p.f;
      // out of view: hidden, its animation stopped (off-screen animations still cost every frame), and
      // left where it is (each moved picture costs a little on every frame)
      const half = (S.w * sc) / 2 + 8;
      const off = p.x + half < 0 || p.x - half > W || p.y + 8 < 0 || p.y - S.h * sc - 8 > H;
      if (!off) el.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) scale(${sc.toFixed(4)})`;
      if (off !== hidden[n]) el.classList.toggle('off', (hidden[n] = off));
    });
    if (inFlight) return; // the labels fade out during a flight: leave them be
    islands.forEach(({ I }, i) => {
      const el = labelEls[i];
      if (!el) return;
      const p = proj(I.x, I.y + I.h * 0.5 * (grow[i] ?? 1) + 22);
      el.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) translateX(-50%)`;
    });
  }

  // ---------- flying ----------
  let flying = $state(-1);
  let raf = 0;
  const ease = (e: number) => (e < 0.5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2);
  function overview() {
    Object.assign(cam, fitAll(), { t: tilt() });
    islands.forEach((_, i) => (grow[i] = 1));
    render();
  }
  function fly(i: number) {
    if (flying >= 0 || swiped) return;
    const target = islands[i];
    if (!target) return;
    const done = () => onenter(target.region.unit.id);
    if (lite || reduceMotion || !W) return done();
    flying = i;
    inFlight = true;
    const from = { cx: cam.cx, cy: cam.cy, s: cam.s };
    const to = fitIsland(target.I);
    const dur = 900 + Math.min(400, Math.hypot(to.cx - from.cx, to.cy - from.cy) * 0.3);
    const t0 = performance.now();
    const frames: number[] = [];
    let last = t0;
    const step = (now: number) => {
      frames.push((now - last) / 1000);
      last = now;
      const e = ease(Math.min(1, (now - t0) / dur));
      cam.cx = from.cx + (to.cx - from.cx) * e;
      cam.cy = from.cy + (to.cy - from.cy) * e;
      cam.s = from.s + (to.s - from.s) * e;
      islands.forEach((_, j) => (grow[j] = 1 + ((j === i ? GROW : SHRINK) - 1) * e));
      render();
      if (e < 1) raf = requestAnimationFrame(step);
      else {
        judgeAtlasFlight(frames); // too slow here? then the atlas lies flat next time
        raf = window.setTimeout(done, 220) as unknown as number;
      }
    };
    raf = requestAnimationFrame(step);
  }

  /** The other way: from over a world (just left on its map) out to the overview, centered on it. */
  let outward = $state(false);
  function flyOut(i: number) {
    const target = islands[i];
    const to = fitAll();
    if (narrow) to.cx = clampX(target.I.x, to.s);
    const start = fitIsland(target.I);
    Object.assign(cam, start, { t: tilt() });
    flying = i;
    outward = true;
    inFlight = true;
    const dur = 1000;
    const t0 = performance.now();
    const step = (now: number) => {
      const e = ease(Math.min(1, (now - t0) / dur));
      cam.cx = start.cx + (to.cx - start.cx) * e;
      cam.cy = start.cy + (to.cy - start.cy) * e;
      cam.s = start.s + (to.s - start.s) * e;
      islands.forEach((_, j) => {
        const g = j === i ? GROW : SHRINK;
        grow[j] = g + (1 - g) * e;
      });
      if (e >= 1) {
        flying = -1;
        outward = false;
        inFlight = false;
      }
      render();
      if (e < 1) raf = requestAnimationFrame(step);
    };
    render();
    raf = requestAnimationFrame(step);
  }
  let leaving = untrack(() => from);

  // ---------- swiping sideways (narrow screens) ----------
  let swipe: { id: number; x: number; cx: number } | null = null;
  let swiped = false;
  let swipeFrame = 0;
  function down(e: PointerEvent) {
    swiped = false;
    if (!narrow || flying >= 0 || !e.isPrimary) return;
    swipe = { id: e.pointerId, x: e.clientX, cx: cam.cx };
  }
  function move(e: PointerEvent) {
    if (!swipe || e.pointerId !== swipe.id) return;
    const dx = e.clientX - swipe.x;
    if (!swiped && Math.abs(dx) < 8) return;
    if (!swiped) (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    swiped = true;
    cam.cx = clampX(swipe.cx - dx / cam.s, cam.s);
    // touch screens report moves faster than they draw: draw once a frame
    if (!swipeFrame)
      swipeFrame = requestAnimationFrame(() => {
        swipeFrame = 0;
        render();
      });
  }
  const up = () => (swipe = null);

  // fit the overview whenever the size changes (not mid-flight); the first time, after the zoom-out
  // from a world's map, fly out from that world instead
  $effect(() => {
    void W;
    void H;
    void islands;
    void sprites;
    if (untrack(() => flying) >= 0 || !W || !H) return; // (not again when a flight ends)
    const i = leaving ? islands.findIndex((x) => x.region.unit.world === worldOf(leaving!)) : -1;
    leaving = null;
    if (i >= 0 && !lite && !reduceMotion) flyOut(i);
    else overview();
  });
  const worldOf = (unitId: string) => regions.find((r) => r.unit.id === unitId)?.unit.world;
  // stop every animation while the atlas is scrolled out of sight
  let atlasEl = $state<HTMLElement | null>(null);
  let asleep = $state(false);
  onMount(() => {
    const watch =
      typeof IntersectionObserver !== 'undefined' && atlasEl
        ? new IntersectionObserver(([e]) => (asleep = !e.isIntersecting))
        : null;
    if (watch && atlasEl) watch.observe(atlasEl);
    return () => {
      watch?.disconnect();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(swipeFrame);
      clearTimeout(raf);
    };
  });

  const stoneClass = (region: MapRegion, k: number) => {
    const lesson = region.lessons[k];
    if (lesson.id === current) return 'cur';
    if (lesson.status === 'done' || lesson.status === 'placed') return 'done';
    if (lesson.status === 'skipped') return 'skip';
    return region.state.open ? 'todo' : 'locked';
  };
  const progress = (r: MapRegion) =>
    !r.state.open ? '🔒' : `${r.state.covered}/${r.state.total}${r.state.passed ? ' 🛡️' : ''}`;
  const pct = (n: number) => `${((n + 0.5) * 100).toFixed(2)}%`;
</script>

<!-- The swipe only moves the view; every world can also be reached by its label (a button). -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="atlas"
  class:lite
  class:narrow
  class:flying={flying >= 0}
  class:asleep
  bind:this={atlasEl}
  bind:clientWidth={W}
  bind:clientHeight={H}
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={up}
>
  <!-- the scenery's pictures, used by every <use> below -->
  <div class="defs" aria-hidden="true">
    {@html `<svg width="0" height="0"><defs>${ATLAS_DEFS}</defs></svg>`}
  </div>
  <div class="view">
    <div class="camera" bind:this={cameraEl}>
      <div class="sea"></div>
      <div class="waves" style="left:{waves.x}px; top:{waves.y}px; width:{waves.w}px; height:{waves.h}px"></div>
      <svg class="route" width="1800" height="1500" viewBox="0 0 1800 1500" aria-hidden="true">
        <path d={route} fill="none" stroke="rgba(120,190,255,.16)" stroke-width="26" stroke-linecap="round" />
        <path
          d={route}
          fill="none"
          stroke="rgba(255,255,255,.4)"
          stroke-width="6"
          stroke-dasharray="0.1 18"
          stroke-linecap="round"
        />
        <path
          d={reached}
          fill="none"
          stroke="#ffcf4a"
          stroke-width="7"
          stroke-dasharray="0.1 18"
          stroke-linecap="round"
        />
        {#if branch}<path
            d={branch}
            fill="none"
            stroke="rgba(255,207,74,.55)"
            stroke-width="5"
            stroke-dasharray="0.1 14"
            stroke-linecap="round"
          />{/if}
      </svg>
      {#each islands as { I, layout, region, world }, i (world)}
        {#if I.float}
          <div
            class="floatshadow"
            style="left:{I.x - I.w * 0.48}px; top:{I.y + 70 - I.h * 0.3}px; width:{I.w * 0.96}px; height:{I.h * 0.6}px"
          ></div>
        {/if}
        <div
          class="island"
          class:float={I.float}
          class:locked={!region.state.open}
          class:focus={flying === i}
          data-world={world}
          role="button"
          tabindex="-1"
          aria-label="Fly to {region.label}"
          style="left:{I.x - I.w / 2}px; top:{I.y -
            I.h /
              2}px; width:{I.w}px; height:{I.h}px; border-radius:{I.shape}; background:{I.top}; --beach:{I.beach}; --edge:{I.edge}; --edge2:{I.edge2}"
          bind:this={islandEls[i]}
          onclick={() => fly(i)}
          onkeydown={(e) => e.key === 'Enter' && fly(i)}
        >
          {#each I.flats as f}
            <div
              class="flat"
              class:glow={f.glow}
              style="left:{(f.u + 0.5 - f.w / 2) * 100}%; top:{(f.v + 0.5 - f.h / 2) * 100}%; width:{f.w *
                100}%; height:{f.h * 100}%; background:{f.bg}; border-radius:{f.r ?? '50%'}"
            ></div>
          {/each}
          {#each layout.shades as s}
            <div
              class="shade"
              style="left:{(s.u + 0.5) * I.w - s.w / 2}px; top:{(s.v + 0.5) * I.h -
                s.h / 2}px; width:{s.w}px; height:{s.h}px"
            ></div>
          {/each}
          <svg class="trail" width={I.w} height={I.h} aria-hidden="true">
            <path class="under" d={layout.trail} stroke={I.path} />
            <path class="dots" d={layout.trail} stroke={I.path} />
          </svg>
          {#each layout.stones as s, k}
            <span class="stone {stoneClass(region, k)}" style="left:{pct(s.u)}; top:{pct(s.v)}">
              <span>{k + 1}</span>
            </span>
          {/each}
        </div>
      {/each}
    </div>
  </div>

  <div class="sprites" aria-hidden="true">
    {#each sprites as S, n}
      <div
        class="spr {S.anim ?? ''} {S.cls ?? ''}"
        class:dim={S.isl >= 0 && !islands[S.isl]?.region.state.open}
        style="z-index:{S.z}; --c:{color}"
        bind:this={spriteEls[n]}
      >
        {#if S.emoji && S.cls === 'me' && knight}
          <span class="emo">
            <span class="kn">
              <Hero
                kind={knight.kind}
                look={knight.look}
                colors={knight.colors}
                rank={knight.rank}
                callSign={knight.callSign}
                view="portrait"
                size={34}
              />
            </span>
          </span>
        {:else if S.emoji}
          <span class="emo"><span>{S.emoji}</span></span>
        {:else if S.name}
          <div
            class="pic"
            style="left:{-S.w / 2}px; top:{-S.h}px; width:{S.w}px; height:{S.h}px; transform-origin:{S.w /
              2}px {S.h}px;{S.color ? ` color:${S.color};` : ''}{S.delay ? ` animation-delay:${S.delay}s` : ''}"
          >
            <svg width={S.w} height={S.h}><use href="#at-{S.name}" /></svg>
          </div>
        {/if}
      </div>
    {/each}
  </div>

  <div class="labels">
    {#each islands as { region, world }, i (world)}
      <button
        class="wlabel"
        class:here={i === hereIndex}
        class:locked={!region.state.open}
        aria-label="{region.label}: {region.state.covered} of {region.state.total} lessons. Fly in."
        bind:this={labelEls[i]}
        onclick={() => fly(i)}
      >
        <span class="em">{WORLDS[world].emoji}</span>
        <span class="nm">{world === 'bonus' ? WORLDS.bonus.name : region.unit.title}</span>
        {#if world === 'bonus'}<span class="pg bonus">★ Bonus</span>{/if}
        <span class="pg">{progress(region)}</span>
      </button>
    {/each}
  </div>
  <p class="hint">
    {outward
      ? 'All the worlds'
      : flying >= 0
        ? 'Flying in…'
        : narrow
          ? 'Swipe for more worlds · tap one to fly in'
          : 'Tap a world to fly in'}
  </p>
</div>

<style>
  .atlas {
    position: relative;
    height: clamp(380px, 64vh, 640px);
    margin: 12px -8px 0;
    border-radius: 20px;
    /* clip, not hidden: focusing a label near the edge must not scroll the whole atlas sideways */
    overflow: hidden;
    overflow: clip;
    isolation: isolate;
    background: linear-gradient(180deg, #26395f 0%, #1b3a63 20%, #123660 45%, #0e2e52 75%, #0a2442 100%);
    user-select: none;
    -webkit-user-select: none;
    -webkit-tap-highlight-color: transparent;
  }
  .atlas.narrow {
    touch-action: pan-y;
    cursor: grab;
  }
  .defs {
    position: absolute;
    width: 0;
    height: 0;
    overflow: hidden;
  }
  .view {
    position: absolute;
    inset: 0;
    perspective: 900px;
    perspective-origin: 50% 50%;
    overflow: hidden;
    overflow: clip;
  }
  .camera {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 0;
    height: 0;
    transform-origin: 0 0;
  }
  /* during a fly-in, move and scale the pictures as they are: no redrawing on every frame */
  .flying .camera,
  .flying .island,
  .flying .spr {
    will-change: transform;
  }
  .sea {
    position: absolute;
    left: -2000px;
    top: -2000px;
    width: 5800px;
    height: 5400px;
    background: #0f3459;
  }
  .waves {
    position: absolute;
    background:
      radial-gradient(circle at 50% 100%, transparent 9px, rgba(170, 215, 255, 0.08) 10px, transparent 11.5px) 0 0 /
        36px 18px,
      radial-gradient(ellipse 42% 42% at 50% 52%, #1b5687 0%, #164b7a 50%, rgba(16, 58, 98, 0) 100%);
    -webkit-mask-image: radial-gradient(closest-side, #000 65%, transparent);
    mask-image: radial-gradient(closest-side, #000 65%, transparent);
  }
  .route {
    position: absolute;
    left: 0;
    top: 0;
    overflow: visible;
  }
  .island {
    position: absolute;
    transform-origin: 50% 50%;
    cursor: pointer;
    box-shadow:
      0 0 0 5px var(--beach),
      0 8px 0 5px var(--edge),
      0 15px 0 5px var(--edge2),
      0 0 0 24px rgba(200, 235, 255, 0.06),
      0 30px 36px 12px rgba(0, 8, 24, 0.35);
  }
  .island.float {
    box-shadow:
      0 0 0 4px #f4f5ff,
      0 9px 0 2px #e1e4fa,
      0 16px 0 -2px #c8cdee,
      0 0 0 20px rgba(255, 255, 255, 0.05);
  }
  .island.locked::after {
    content: '';
    position: absolute;
    inset: -6px;
    border-radius: inherit;
    pointer-events: none;
    background: rgba(10, 20, 44, 0.42);
  }
  .floatshadow {
    position: absolute;
    border-radius: 50%;
    background: radial-gradient(closest-side, rgba(0, 8, 28, 0.5), rgba(0, 8, 28, 0));
  }
  .flat,
  .shade {
    position: absolute;
  }
  .shade {
    border-radius: 50%;
    background: radial-gradient(closest-side, rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0));
  }
  .flat.glow {
    animation: glow 2.4s ease-in-out infinite alternate;
  }
  .trail {
    position: absolute;
    left: 0;
    top: 0;
    overflow: visible;
    pointer-events: none;
  }
  .trail path {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .trail .under {
    stroke-width: 16;
    opacity: 0.32;
  }
  .trail .dots {
    stroke-width: 7;
    stroke-dasharray: 0.1 13;
    opacity: 0.95;
  }
  .stone {
    position: absolute;
    width: 26px;
    height: 26px;
    margin: -13px 0 0 -13px;
    border-radius: 50%;
    font:
      800 13px/26px system-ui,
      sans-serif;
    text-align: center;
    color: #2b3150;
    background: #eef1f8;
    box-shadow:
      0 4px 0 rgba(0, 0, 0, 0.32),
      inset 0 -3px 0 rgba(0, 0, 0, 0.12);
  }
  .stone span {
    opacity: 0;
    transition: opacity 0.3s;
  }
  .island.focus .stone span {
    opacity: 1;
  }
  .stone.done {
    background: linear-gradient(#ffe37e, #f2b62b);
    color: #5c3c00;
  }
  .stone.skip {
    background: #b9bfcc;
  }
  .stone.locked {
    background: #9298ab;
  }
  .stone.cur {
    background: #fff;
    color: #1c2a4a;
    box-shadow:
      0 4px 0 #9aa6c4,
      0 0 0 4px rgba(255, 255, 255, 0.35),
      0 0 22px 8px rgba(255, 236, 150, 0.55);
  }
  .stone.cur::after {
    content: '';
    position: absolute;
    inset: -5px;
    border-radius: 50%;
    border: 3px solid #fff3b8;
    transform-origin: 18px 18px;
    animation: ring 1.8s ease-out infinite;
  }

  .sprites {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 2;
    overflow: hidden;
  }
  .spr {
    position: absolute;
    left: 0;
    top: 0;
    transform-origin: 0 0;
  }
  .spr .pic {
    position: absolute;
  }
  .spr svg {
    position: absolute;
    display: block;
    overflow: visible;
  }
  .spr .emo {
    position: absolute;
    left: 0;
    top: 0;
    font-size: 34px;
    line-height: 1;
    transform: translate(-50%, -100%);
  }
  /* animated parts turn about a point given in pixels (never a percentage of their own size), so the
     graphics chip can run the animation by itself */
  .spr .emo > span {
    display: inline-block;
    transform-origin: 17px 34px;
  }
  .spr .emo > .kn {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    overflow: hidden;
    vertical-align: top;
  }
  /* dimmed on the picture inside, not on the moving layer: drawn once, not an extra pass every frame */
  .spr.dim svg,
  .spr.dim .emo {
    filter: brightness(0.6) saturate(0.7);
  }
  .spr.off {
    visibility: hidden;
  }
  .spr.off *,
  .asleep *,
  .asleep *::after {
    animation-play-state: paused !important;
  }
  .spr.me .emo {
    font-size: 30px;
    padding: 4px;
    border-radius: 50%;
    background: var(--c, #f2c14e);
    box-shadow:
      0 0 0 3px #fff,
      0 4px 10px rgba(0, 0, 0, 0.4);
  }
  .flying .spr.sky {
    opacity: 0.2;
    transition: opacity 0.5s;
  }
  .spr.flicker .pic {
    animation: flicker 0.5s ease-in-out infinite alternate;
  }
  .spr.wisp .pic {
    animation: wisp 3.2s ease-in-out infinite alternate;
  }
  .spr.bob .pic,
  .spr.bob .emo > span {
    animation: bob 2.6s ease-in-out infinite;
  }
  .spr.smoke .pic {
    animation: smoke 4.5s linear infinite;
  }
  .spr.snow .pic {
    animation: snow 6s linear infinite;
    opacity: 0.9;
  }
  .spr.aurora .pic {
    animation: aurora 5s ease-in-out infinite alternate;
  }

  .labels {
    position: absolute;
    inset: 0;
    z-index: 3;
    pointer-events: none;
  }
  .wlabel {
    position: absolute;
    left: 0;
    top: 0;
    pointer-events: auto;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 11px;
    border: 0;
    border-radius: 999px;
    background: rgba(9, 16, 34, 0.84);
    color: #fff;
    font-weight: 800;
    font-size: 14px;
    white-space: nowrap;
    cursor: pointer;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
  }
  .wlabel .pg {
    font-size: 12px;
    padding: 3px 7px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.14);
  }
  .wlabel .pg.bonus {
    background: #2e7d32;
  }
  .wlabel.here {
    background: #f2c14e;
    color: #2a1d00;
  }
  .wlabel.here .pg {
    background: rgba(0, 0, 0, 0.14);
  }
  .wlabel.locked {
    opacity: 0.85;
  }
  .flying .wlabel {
    opacity: 0;
    transition: opacity 0.3s;
  }
  .hint {
    position: absolute;
    left: 12px;
    bottom: 10px;
    z-index: 4;
    margin: 0;
    padding: 7px 12px;
    border-radius: 12px;
    background: rgba(9, 16, 34, 0.84);
    color: #fff;
    font-weight: 700;
    font-size: 14px;
    pointer-events: none;
  }

  .lite *,
  .lite *::after {
    animation: none !important;
    transition: none !important;
  }
  @media (prefers-reduced-motion: reduce) {
    .atlas *,
    .atlas *::after {
      animation: none !important;
    }
  }
  @keyframes ring {
    from {
      transform: scale(0.85);
      opacity: 1;
    }
    to {
      transform: scale(1.9);
      opacity: 0;
    }
  }
  @keyframes glow {
    from {
      opacity: 0.65;
    }
    to {
      opacity: 1;
    }
  }
  @keyframes flicker {
    to {
      transform: scale(1.06, 1.14);
    }
  }
  @keyframes wisp {
    0% {
      transform: translate(0, 4px);
      opacity: 0.35;
    }
    100% {
      transform: translate(5px, -10px);
      opacity: 1;
    }
  }
  @keyframes bob {
    50% {
      transform: translateY(-3px) rotate(-3deg);
    }
  }
  @keyframes smoke {
    0% {
      transform: translateY(8px) scale(0.8);
      opacity: 0;
    }
    25% {
      opacity: 0.9;
    }
    100% {
      transform: translateY(-26px) scale(1.25);
      opacity: 0;
    }
  }
  @keyframes aurora {
    from {
      opacity: 0.45;
      transform: translateX(-6px);
    }
    to {
      opacity: 0.95;
      transform: translateX(6px);
    }
  }
  @keyframes snow {
    0% {
      transform: translate(0, -30px);
      opacity: 0;
    }
    15% {
      opacity: 1;
    }
    85% {
      opacity: 1;
    }
    100% {
      transform: translate(8px, 45px);
      opacity: 0;
    }
  }
</style>
