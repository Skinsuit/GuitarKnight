<script lang="ts">
  // World 2 scenery: a deep green forest with dappled light, tall pines down the sides, twinkling
  // fireflies, and a campfire glade.
  import { anywhere, sides } from './scatter';
  let { height }: { height: number } = $props();
  const dapples = $derived(anywhere(height, Math.ceil(height / 70), 21));
  const pines = $derived(sides(height, 150, 22, 200));
  const flies = $derived(anywhere(height, Math.min(24, Math.ceil(height / 90)), 23));
  const fire = $derived({ x: 120, y: Math.max(400, height * 0.62) });
</script>

<svg class="art" viewBox="0 0 1000 {height}" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="ww-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#25583a" />
      <stop offset="1" stop-color="#143522" />
    </linearGradient>
    <radialGradient id="ww-fly">
      <stop offset="0" stop-color="#fffbc4" />
      <stop offset="0.4" stop-color="#f6ee7a" stop-opacity="0.8" />
      <stop offset="1" stop-color="#f6ee7a" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="ww-fireglow">
      <stop offset="0" stop-color="#ffb347" stop-opacity="0.55" />
      <stop offset="1" stop-color="#ffb347" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="1000" {height} fill="url(#ww-bg)" />
  {#each dapples as d (d.i)}
    <ellipse cx={d.x} cy={d.y} rx={30 + d.r * 70} ry={18 + d.r * 40} fill="#f4f1b0" opacity={0.05 + d.r * 0.08} />
  {/each}
  {#each pines as p (p.i)}
    <g transform="translate({p.x} {p.y}) scale({0.7 + p.r * 0.7})">
      <rect x="-7" y="40" width="14" height="34" fill="#4a3320" />
      <path d="M0 -70 L44 4 L-44 4 Z" fill={p.r > 0.5 ? '#2f7a45' : '#28683b'} />
      <path d="M0 -40 L54 44 L-54 44 Z" fill={p.r > 0.5 ? '#2a6e3e' : '#235c34'} />
      <path d="M0 -94 L30 -30 L-30 -30 Z" fill="#358a4e" />
    </g>
  {/each}
  <!-- the campfire glade -->
  <g transform="translate({fire.x} {fire.y})">
    <circle r="120" fill="url(#ww-fireglow)" class="fireglow" />
    <ellipse cy="28" rx="70" ry="16" fill="#0f2a19" />
    <rect x="-42" y="16" width="84" height="12" rx="6" fill="#6b4626" transform="rotate(12)" />
    <rect x="-42" y="16" width="84" height="12" rx="6" fill="#7a5130" transform="rotate(-12)" />
    <path class="flame" d="M0 -46 C22 -18 26 6 0 22 C-26 6 -22 -18 0 -46 Z" fill="#ff8c2a" />
    <path class="flame f2" d="M0 -22 C12 -6 14 8 0 18 C-14 8 -12 -6 0 -22 Z" fill="#ffd451" />
  </g>
  {#each flies as f (f.i)}
    <circle
      class="fly"
      cx={f.x}
      cy={f.y}
      r={9 + f.r * 6}
      fill="url(#ww-fly)"
      style="animation-delay: {-(f.r * 4).toFixed(2)}s"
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
  .fly {
    animation: twinkle 3.2s ease-in-out infinite;
  }
  @keyframes twinkle {
    0%,
    100% {
      opacity: 0.15;
    }
    50% {
      opacity: 1;
    }
  }
  .flame {
    animation: flicker 0.9s ease-in-out infinite alternate;
    transform-box: fill-box;
    transform-origin: 50% 100%;
  }
  .f2 {
    animation-duration: 0.6s;
  }
  @keyframes flicker {
    to {
      transform: scale(1.08, 0.9) skewX(4deg);
    }
  }
  .fireglow {
    animation: twinkle 2.4s ease-in-out infinite;
  }
</style>
