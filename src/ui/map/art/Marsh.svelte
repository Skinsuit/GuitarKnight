<script lang="ts">
  // World 4 scenery: a misty marsh at night — a big moon with its reflection on still water, reeds
  // and cattails down the sides, drifting mist, and will-o'-wisps bobbing in the dark.
  import { anywhere, sides } from './scatter';
  let { height }: { height: number } = $props();
  const pools = $derived(sides(height, 340, 41, 210, 260));
  const reeds = $derived(sides(height, 120, 42, 170));
  const wisps = $derived(anywhere(height, Math.min(14, Math.ceil(height / 160)), 43));
  const stars = $derived(anywhere(Math.min(height, 500), 40, 44));
  const mists = $derived(anywhere(height, Math.ceil(height / 260), 45));
</script>

<svg class="art" viewBox="0 0 1000 {height}" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="mm-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#151d3b" />
      <stop offset="0.5" stop-color="#1f2c45" />
      <stop offset="1" stop-color="#223747" />
    </linearGradient>
    <radialGradient id="mm-moon">
      <stop offset="0" stop-color="#fbf8de" />
      <stop offset="0.55" stop-color="#f1ecc0" />
      <stop offset="0.7" stop-color="#f1ecc0" stop-opacity="0.3" />
      <stop offset="1" stop-color="#f1ecc0" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="mm-wisp">
      <stop offset="0" stop-color="#e8fff6" />
      <stop offset="0.35" stop-color="#7cf5d0" stop-opacity="0.8" />
      <stop offset="1" stop-color="#7cf5d0" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="1000" {height} fill="url(#mm-bg)" />
  {#each stars as s (s.i)}
    <circle cx={s.x} cy={s.y} r={0.8 + s.r * 1.6} fill="#fffbe6" opacity={0.3 + s.r * 0.5} />
  {/each}
  <circle cx="850" cy="120" r="130" fill="url(#mm-moon)" />
  <!-- still water, with the moon's reflection -->
  {#each pools as p (p.i)}
    <g transform="translate({p.x} {p.y})">
      <ellipse rx={110 + p.r * 60} ry="34" fill="#1a2a3d" />
      <ellipse rx={90 + p.r * 50} ry="24" fill="#24384f" />
      <path d="M-50 -4 H-10 M10 6 H60 M-30 12 H6" stroke="#6f86a3" stroke-width="2" opacity="0.6" />
    </g>
  {/each}
  <g opacity="0.7">
    <rect x="828" y="250" width="44" height="6" rx="3" fill="#f1ecc0" />
    <rect x="836" y="266" width="28" height="5" rx="2.5" fill="#f1ecc0" opacity="0.7" />
    <rect x="842" y="280" width="16" height="4" rx="2" fill="#f1ecc0" opacity="0.5" />
  </g>
  {#each reeds as r (r.i)}
    <g transform="translate({r.x} {r.y})" stroke="#4d6b4f" stroke-width="4" stroke-linecap="round">
      <path d="M0 30 Q-6 -10 -2 -44" /><path d="M10 30 Q14 -4 22 -30" /><path d="M-10 30 Q-20 0 -26 -18" />
      {#if r.r > 0.4}<rect x="-6" y="-58" width="9" height="22" rx="4" fill="#7a5233" stroke="none" />{/if}
    </g>
  {/each}
  {#each mists as m (m.i)}
    <ellipse
      class="mist"
      cx={m.x}
      cy={m.y}
      rx={220 + m.r * 160}
      ry={26 + m.r * 18}
      fill="#d8e6f2"
      opacity="0.08"
      style="animation-delay: {-(m.r * 20).toFixed(1)}s"
    />
  {/each}
  {#each wisps as w (w.i)}
    <circle
      class="wisp"
      cx={w.x}
      cy={w.y}
      r={10 + w.r * 6}
      fill="url(#mm-wisp)"
      style="animation-delay: {-(w.r * 5).toFixed(2)}s"
    />
  {/each}
</svg>

<style>
  .art {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .mist {
    animation: drift 24s ease-in-out infinite alternate;
  }
  @keyframes drift {
    to {
      transform: translateX(80px);
    }
  }
  .wisp {
    animation: bob 4.5s ease-in-out infinite;
  }
  @keyframes bob {
    0%,
    100% {
      transform: translate(0, 0);
      opacity: 0.6;
    }
    50% {
      transform: translate(10px, -18px);
      opacity: 1;
    }
  }
</style>
