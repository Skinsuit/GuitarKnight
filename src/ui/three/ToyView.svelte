<script lang="ts">
  // A build or song character as a chunky 3D toy: `parts` of its 12 pieces in place, the newest `fresh`
  // flying in from above and snapping on, turning slowly; drag sideways to spin it. On devices without
  // 3D (or set to 2D, or too slow) it shows the 2D figure instead.
  import { onMount } from 'svelte';
  import BuildView from '../BuildView.svelte';
  import { Stage, use3D } from './stage';
  import { toy } from './toys';
  import type { Group } from 'three';

  interface Props {
    /** A key of BUILDS or CHARACTERS. */
    kind: string;
    /** How many parts are in place (all 12 when left out). */
    parts?: number;
    /** How many of those are new, and fly in. */
    fresh?: number;
    /** Height on screen in pixels. */
    size?: number;
    label?: string;
  }
  let { kind, parts = 12, fresh = 0, size = 220, label }: Props = $props();
  let canvas = $state<HTMLCanvasElement | null>(null);
  let flat = $state(!use3D());

  const FLY = 0.7; // seconds for a part to fly in
  const GAP = 0.3; // seconds between parts
  const easeOutBack = (x: number) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);

  onMount(() => {
    if (flat || !canvas) return;
    let stage: Stage;
    try {
      stage = new Stage(canvas, {
        fov: 30,
        onTooSlow: () => {
          stage.dispose();
          flat = true;
        }
      });
    } catch {
      flat = true;
      return;
    }
    const { group, parts: pieces } = toy(kind);
    const firstNew = Math.max(0, parts - fresh);
    const rest = pieces.map((p) => p.position.y);
    pieces.forEach((p, i) => (p.visible = i < firstNew));
    stage.scene.add(group);
    stage.camera.position.set(0, 1.35, 5.6);
    stage.camera.lookAt(0, 1.0, 0);

    // spinning: a slow turn, plus whatever the finger adds (it slows back down)
    let spin = 0;
    let lastX: number | null = null;
    const down = (e: PointerEvent) => {
      lastX = e.clientX;
    };
    const move = (e: PointerEvent) => {
      if (lastX == null) return;
      spin = (e.clientX - lastX) * 0.25;
      group.rotation.y += (e.clientX - lastX) * 0.012;
      lastX = e.clientX;
    };
    const up = () => (lastX = null);
    canvas.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);

    stage.start((dt, t) => {
      group.rotation.y += (0.45 + spin) * dt;
      spin *= Math.pow(0.04, dt);
      for (let i = firstNew; i < parts && i < pieces.length; i++) {
        const age = t - 0.3 - (i - firstNew) * GAP;
        const piece: Group = pieces[i];
        piece.visible = age >= 0;
        const k = Math.min(1, Math.max(0, age / FLY));
        piece.position.y = rest[i] + (1 - easeOutBack(k)) * 2.4;
        piece.scale.setScalar(0.6 + 0.4 * Math.min(1, k * 1.4));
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
</script>

{#if flat}
  <BuildView {kind} {parts} newest={fresh > 0} {fresh} {size} />
{:else}
  <div class="toywrap" role="img" aria-label={label ?? `${kind}, ${parts} of 12 parts`}>
    <canvas
      bind:this={canvas}
      class="toy3d"
      style="width:{Math.round(size * 1.3)}px; height:{size}px"
      aria-hidden="true"
    ></canvas>
  </div>
{/if}

<style>
  .toy3d {
    display: block;
    margin: 0 auto;
    touch-action: pan-y;
    cursor: grab;
  }
</style>
