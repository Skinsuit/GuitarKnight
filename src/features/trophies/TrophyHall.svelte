<script lang="ts">
  // The trophy hall in 3D: a long dark hall of wooden shelves, one per world (plus free play and the
  // workshop), each under a soft spotlight. Cups and statues stand on plinths in gold, silver or bronze,
  // turning slowly so their reflections shimmer; gold ones glow, and sparkles drift up. Swipe (or use
  // the arrows) to walk along the shelves; tap a trophy to step up to it, and drag to spin it. Empty
  // world shelves show a faint cup still to win. What goes on the shelves: learning/trophyCase.ts.
  import { onMount, untrack } from 'svelte';
  import {
    AdditiveBlending,
    BufferAttribute,
    BufferGeometry,
    ConeGeometry,
    Fog,
    Color,
    Group,
    Mesh,
    MeshBasicMaterial,
    MeshStandardMaterial,
    PlaneGeometry,
    Points,
    PointsMaterial,
    Raycaster,
    Sprite,
    SpriteMaterial,
    Vector2,
    Vector3,
    type Object3D
  } from 'three';
  import { Stage, glowTexture } from '../../ui/three/stage';
  import { METAL_COLOR, statue, toy } from '../../ui/three/toys';
  import { LIGHT_SIDE, cup, ghostCup, plinth, shelf } from '../../ui/three/trophyModels';
  import { CHARACTERS } from '../../rewards/characters';
  import type { Shelf, Trophy } from '../../learning/trophyCase';
  import { toyName } from './names';

  /** The hero's home: background, floor and back wall colors (rewards/heroes.ts → home.hall). */
  type Theme = { bg: number; floor: number; wall: number };
  let {
    shelves,
    theme = { bg: 0x1a1226, floor: 0x2a1c34, wall: 0x3a2444 },
    onfallback
  }: { shelves: Shelf[]; theme?: Theme; onfallback: () => void } = $props();

  let canvas = $state<HTMLCanvasElement | null>(null);
  /** The shelf in view, and the trophy stepped up to (if any). */
  let at = $state(0);
  let picked = $state<{ shelf: number; item: number } | null>(null);

  const SPACING = 1.5;
  const GAP = 1.6;
  const widthOf = (s: Shelf) => Math.max(4.2, Math.max(1, s.trophies.length) * SPACING + 1.2);
  // where each shelf sits along the hall
  // where each shelf sits along the hall (the screen rebuilds the hall when the shelves change)
  const centers = untrack(() => {
    const xs: number[] = [];
    let x = 0;
    for (const s of shelves) {
      const w = widthOf(s);
      xs.push(x + w / 2);
      x += w + GAP;
    }
    return xs;
  });
  // start at the furthest shelf with something on it
  at = untrack(() =>
    Math.max(
      0,
      shelves.findLastIndex((s) => s.trophies.length > 0)
    )
  );

  const name = (t: Trophy) =>
    t.kind === 'toy'
      ? toyName(t)
      : t.kind === 'statue'
        ? `${CHARACTERS[t.character]?.emoji ?? ''} ${CHARACTERS[t.character]?.name ?? ''} statue · ${t.title}`
        : `🏆 ${t.title}`;
  const detail = (t: Trophy) =>
    t.kind === 'toy'
      ? t.finished
        ? 'A finished build!'
        : t.song
          ? `${t.parts} of 12 parts · more practice-room challenges make it a statue`
          : `Being built: ${t.parts} of 12 parts`
      : `${t.medal[0].toUpperCase()}${t.medal.slice(1)} · ${t.how}`;
  const go = (k: number) => {
    picked = null;
    at = Math.max(0, Math.min(shelves.length - 1, k));
  };

  onMount(() => {
    if (!canvas) return;
    let stage: Stage;
    try {
      stage = new Stage(canvas, {
        fov: 42,
        onTooSlow: () => {
          stage.dispose();
          onfallback();
        }
      });
    } catch {
      onfallback();
      return;
    }
    const scene = stage.scene;
    scene.background = new Color(theme.bg);
    scene.fog = new Fog(theme.bg, 9, 26);

    // the hall: floor and back wall
    const total = centers.at(-1)! + widthOf(shelves.at(-1)!) / 2 + 6;
    const floor = new Mesh(
      new PlaneGeometry(total + 20, 30),
      new MeshStandardMaterial({ color: theme.floor, roughness: 0.9 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(total / 2 - 5, -0.6, 0);
    const wall = new Mesh(
      new PlaneGeometry(total + 20, 12),
      new MeshStandardMaterial({ color: theme.wall, roughness: 1 })
    );
    wall.position.set(total / 2 - 5, 4, -1.2);
    scene.add(floor, wall);

    const spinners: { obj: Object3D; base: number; shelf: number; item: number }[] = [];
    const glows: Sprite[] = [];
    const sparkles: { points: Points; speeds: Float32Array }[] = [];
    const coneMat = new MeshBasicMaterial({
      color: 0xfff1c4,
      transparent: true,
      opacity: 0.07,
      blending: AdditiveBlending,
      depthWrite: false,
      side: LIGHT_SIDE
    });

    shelves.forEach((s, si) => {
      const cx = centers[si];
      const w = widthOf(s);
      const g = new Group();
      g.position.x = cx;
      const board = shelf(w);
      board.position.y = 0;
      g.add(board);
      // a soft spotlight cone from above
      const beam = new Mesh(new ConeGeometry(w / 2 + 0.3, 4.4, 24, 1, true), coneMat);
      beam.position.y = 2.1;
      g.add(beam);

      const items = s.trophies.length ? s.trophies : [null];
      items.forEach((t, j) => {
        const x = (j - (items.length - 1) / 2) * SPACING;
        const stand = plinth();
        stand.position.set(x, 0, 0);
        g.add(stand);
        let obj: Object3D;
        if (!t) obj = ghostCup();
        else if (t.kind === 'cup') obj = cup(t.medal);
        else if (t.kind === 'statue') {
          obj = statue(t.character, t.medal);
          obj.scale.setScalar(0.62);
        } else {
          const { group, parts } = toy(t.build);
          parts.forEach((p, k) => (p.visible = k < t.parts));
          group.scale.setScalar(0.6);
          obj = group;
        }
        if (t?.kind === 'cup') obj.scale.setScalar(0.85);
        obj.position.set(x, 0.3, 0);
        obj.userData = { shelf: si, item: j };
        g.add(obj);
        if (t) spinners.push({ obj, base: j * 0.9, shelf: si, item: j });
        if (t && t.kind !== 'toy' && t.medal === 'gold') {
          const glow = new Sprite(
            new SpriteMaterial({
              map: glowTexture(),
              color: METAL_COLOR.gold,
              transparent: true,
              opacity: 0.45,
              blending: AdditiveBlending,
              depthWrite: false
            })
          );
          glow.position.set(x, 1.0, -0.35);
          glow.scale.setScalar(1.9);
          g.add(glow);
          glows.push(glow);
        }
      });

      // sparkles drifting up through the light
      if (s.trophies.length) {
        const n = 40;
        const pos = new Float32Array(n * 3);
        const speeds = new Float32Array(n);
        for (let k = 0; k < n; k++) {
          pos[k * 3] = (Math.random() - 0.5) * w;
          pos[k * 3 + 1] = Math.random() * 3.2;
          pos[k * 3 + 2] = (Math.random() - 0.3) * 1.2;
          speeds[k] = 0.15 + Math.random() * 0.35;
        }
        const geo = new BufferGeometry();
        geo.setAttribute('position', new BufferAttribute(pos, 3));
        const points = new Points(
          geo,
          new PointsMaterial({
            map: glowTexture(),
            size: 0.12,
            color: 0xfff3b0,
            transparent: true,
            opacity: 0.85,
            blending: AdditiveBlending,
            depthWrite: false
          })
        );
        g.add(points);
        sparkles.push({ points, speeds });
      }
      scene.add(g);
    });

    // camera: glides to the shelf in view, or up to the picked trophy
    const camAt = new Vector3(centers[at], 1.7, 7);
    const lookAt = new Vector3(centers[at], 0.9, 0);
    stage.camera.position.copy(camAt);
    const fit = (w: number) => {
      const hfov = 2 * Math.atan(Math.tan((stage.camera.fov * Math.PI) / 180 / 2) * stage.camera.aspect);
      return Math.max(5, (w / 2 + 0.6) / Math.tan(hfov / 2));
    };

    // touch: a tap picks a trophy; a drag spins the picked one, or walks along the shelves
    const ray = new Raycaster();
    let start: { x: number; y: number } | null = null;
    let lastX = 0;
    let spin = 0;
    let moved = false;
    const down = (e: PointerEvent) => {
      start = { x: e.clientX, y: e.clientY };
      lastX = e.clientX;
      moved = false;
    };
    const move = (e: PointerEvent) => {
      if (!start) return;
      if (Math.abs(e.clientX - start.x) > 8) moved = true;
      if (picked) {
        spin = (e.clientX - lastX) * 0.3;
        const s = spinners.find((x) => x.shelf === picked!.shelf && x.item === picked!.item);
        if (s) s.obj.rotation.y += (e.clientX - lastX) * 0.014;
      }
      lastX = e.clientX;
    };
    const up = (e: PointerEvent) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      start = null;
      if (!moved) {
        const r = canvas!.getBoundingClientRect();
        ray.setFromCamera(
          new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1),
          stage.camera
        );
        const hit = ray.intersectObjects(
          spinners.map((s) => s.obj),
          true
        )[0];
        let o: Object3D | null = hit?.object ?? null;
        while (o && o.userData?.shelf === undefined) o = o.parent;
        if (o) {
          picked = { shelf: o.userData.shelf, item: o.userData.item };
          at = o.userData.shelf;
        } else picked = null;
      } else if (!picked && Math.abs(dx) > 60) go(at + (dx < 0 ? 1 : -1));
    };
    canvas.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);

    stage.start((dt, t) => {
      // where the camera should be
      const target = picked ? spinners.find((s) => s.shelf === picked!.shelf && s.item === picked!.item) : undefined;
      if (target) {
        const p = new Vector3();
        target.obj.getWorldPosition(p);
        camAt.set(p.x, 1.5, 3.4);
        lookAt.set(p.x, 1.0, 0);
      } else {
        camAt.set(centers[at], 1.8, fit(widthOf(shelves[at])));
        lookAt.set(centers[at], 0.9, 0);
      }
      const k = 1 - Math.pow(0.02, dt);
      stage.camera.position.lerp(camAt, k);
      const look = new Vector3();
      stage.camera.getWorldDirection(look);
      const want = lookAt.clone().sub(stage.camera.position).normalize();
      look.lerp(want, k);
      stage.camera.lookAt(stage.camera.position.clone().add(look));

      // trophies turn slowly so their reflections shimmer; the picked one follows the finger
      for (const s of spinners) {
        const isPicked = picked && s.shelf === picked.shelf && s.item === picked.item;
        s.obj.rotation.y += (isPicked ? 0.3 + spin : 0.35) * dt;
      }
      spin *= Math.pow(0.05, dt);
      for (const g of glows) g.material.opacity = 0.35 + 0.15 * Math.sin(t * 2 + g.position.x);
      for (const { points, speeds } of sparkles) {
        const pos = points.geometry.getAttribute('position') as BufferAttribute;
        for (let k = 0; k < speeds.length; k++) {
          let y = pos.getY(k) + speeds[k] * dt;
          if (y > 3.3) y = 0;
          pos.setY(k, y);
        }
        pos.needsUpdate = true;
        (points.material as PointsMaterial).opacity = 0.6 + 0.3 * Math.sin(t * 3);
      }
    });
    const onResize = () => stage.resize();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      stage.dispose();
    };
  });

  const current = $derived(shelves[at]);
  const pickedTrophy = $derived(picked ? (shelves[picked.shelf]?.trophies[picked.item] ?? null) : null);
</script>

<svelte:window
  onkeydown={(e) => {
    if (e.key === 'ArrowRight') go(at + 1);
    if (e.key === 'ArrowLeft') go(at - 1);
    if (e.key === 'Escape') picked = null;
  }}
/>

<div class="hall" style="background:#{theme.bg.toString(16).padStart(6, '0')}">
  <canvas bind:this={canvas} aria-label="Trophy hall: {current.title} shelf"></canvas>
  <div class="caption">
    <button class="arrow" disabled={at === 0} onclick={() => go(at - 1)} aria-label="Previous shelf">◀</button>
    <span class="name">{current.emoji} {current.title}</span>
    <span class="count">{current.trophies.length || 'Still to win'}</span>
    <button class="arrow" disabled={at === shelves.length - 1} onclick={() => go(at + 1)} aria-label="Next shelf">
      ▶
    </button>
  </div>
  <div class="dots" class:away={!!pickedTrophy}>
    {#each shelves as s, i}<button
        class:on={i === at}
        class:full={s.trophies.length > 0}
        onclick={() => go(i)}
        aria-label={s.title}
      ></button>{/each}
  </div>
  {#if current.trophies.length}
    <div class="chips" aria-label="Trophies on this shelf">
      {#each current.trophies as t, j}
        <button
          class:on={picked?.shelf === at && picked?.item === j}
          onclick={() => (picked = picked?.shelf === at && picked?.item === j ? null : { shelf: at, item: j })}
        >
          {name(t)}
        </button>
      {/each}
    </div>
  {/if}
  {#if pickedTrophy}
    <div class="picked">
      <b>{name(pickedTrophy)}</b>
      <small>{detail(pickedTrophy)}</small>
      <button onclick={() => (picked = null)} aria-label="Step back">✕</button>
    </div>
  {:else if !current.trophies.length}
    <p class="hint">Pass this world's checkpoint for a gold cup, and master its songs for statues!</p>
  {:else}
    <p class="hint">Tap a trophy to look closer, then drag to spin it.</p>
  {/if}
</div>

<style>
  .hall {
    position: relative;
    border-radius: 20px;
    overflow: hidden;
    background: #1a1226;
  }
  canvas {
    display: block;
    width: 100%;
    height: min(62vh, 560px);
    touch-action: pan-y;
  }
  .caption {
    position: absolute;
    top: 12px;
    left: 12px;
    right: 12px;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border-radius: 16px;
    background: #14161cc8;
    color: #fff;
  }
  .caption .name {
    flex: 1;
    font-weight: 800;
    font-size: 1.15rem;
  }
  .caption .count {
    opacity: 0.8;
  }
  .arrow {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    border: none;
    background: #f2c14e;
    color: #14161c;
    font-size: 1.1rem;
    font-weight: 900;
  }
  .arrow:disabled {
    opacity: 0.3;
  }
  .chips {
    position: absolute;
    top: 74px;
    left: 12px;
    right: 12px;
    display: flex;
    gap: 6px;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .chips button {
    flex: none;
    padding: 6px 12px;
    border-radius: 999px;
    border: 2px solid #ffffff40;
    background: #14161cb0;
    color: #fff;
    font-size: 0.85rem;
    font-weight: 700;
    white-space: nowrap;
  }
  .chips button.on {
    border-color: #f2c14e;
    color: #f2c14e;
  }
  .dots {
    position: absolute;
    bottom: 64px;
    left: 0;
    right: 0;
    display: flex;
    justify-content: center;
    gap: 8px;
  }
  .dots.away {
    visibility: hidden;
  }
  .dots button {
    width: 12px;
    height: 12px;
    padding: 0;
    border-radius: 50%;
    border: 2px solid #ffffff88;
    background: none;
  }
  .dots button.full {
    border-color: #f2c14e;
  }
  .dots button.on {
    background: #f2c14e;
  }
  .hint,
  .picked {
    position: absolute;
    left: 12px;
    right: 12px;
    bottom: 12px;
    margin: 0;
    padding: 10px 14px;
    border-radius: 14px;
    background: #14161cd0;
    color: #fff;
    text-align: center;
  }
  .picked {
    display: flex;
    align-items: center;
    gap: 10px;
    text-align: left;
  }
  .picked b {
    flex: 1;
  }
  .picked small {
    opacity: 0.8;
  }
  .picked button {
    background: none;
    border: none;
    color: inherit;
    font-size: 1.2rem;
  }
</style>
