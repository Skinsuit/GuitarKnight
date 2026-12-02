<script lang="ts">
  // The recital festival: a festival town at dusk — strings of bunting swinging across, striped tents
  // down the sides, glowing lanterns, and a stage with curtains at the end.
  import { sides } from './scatter';
  let { height }: { height: number } = $props();
  const tents = $derived(sides(height, 300, 91, 190, 160));
  const lanterns = $derived(sides(height, 180, 92, 230, 120));
  const strings = $derived(Array.from({ length: Math.ceil(height / 340) }, (_, i) => 120 + i * 340));
  const FLAGS = ['#e4572e', '#f2c14e', '#3bb273', '#2e86ab', '#d35480'];
</script>

<svg class="art" viewBox="0 0 1000 {height}" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="fe-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3b2a5a" />
      <stop offset="1" stop-color="#6a3d5e" />
    </linearGradient>
    <radialGradient id="fe-lamp">
      <stop offset="0" stop-color="#ffe7a3" />
      <stop offset="0.4" stop-color="#ffc857" stop-opacity="0.7" />
      <stop offset="1" stop-color="#ffc857" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="1000" {height} fill="url(#fe-bg)" />
  {#each strings as y, k}
    <g class="bunting" style="animation-delay: {-k * 0.7}s">
      <path d="M0 {y} Q500 {y + 70} 1000 {y}" fill="none" stroke="#2a1d3d" stroke-width="3" />
      {#each Array(13) as _, f}
        {@const x = 40 + f * 76}
        {@const sag = y + 140 * (x / 1000) * (1 - x / 1000) + 1}
        <path d="M{x - 16} {sag} L{x + 16} {sag} L{x} {sag + 34} Z" fill={FLAGS[(f + k) % FLAGS.length]} />
      {/each}
    </g>
  {/each}
  {#each tents as t (t.i)}
    <g transform="translate({t.x} {t.y}) scale({0.75 + t.r * 0.4})">
      <path d="M-70 50 L0 -60 L70 50 Z" fill="#fff4e0" />
      <path d="M-46 50 L0 -60 L-22 50 Z M0 50 L0 -60 L24 50 Z" fill={t.r > 0.5 ? '#e4572e' : '#2e86ab'} />
      <path d="M-14 50 L0 14 L14 50 Z" fill="#3b2a5a" />
      <line x1="0" y1="-60" x2="0" y2="-84" stroke="#3b2a5a" stroke-width="3" />
      <path d="M0 -84 L22 -78 L0 -70 Z" fill="#f2c14e" />
    </g>
  {/each}
  {#each lanterns as l (l.i)}
    <g transform="translate({l.x} {l.y})">
      <circle class="lamp" r="34" fill="url(#fe-lamp)" style="animation-delay: {-(l.r * 3).toFixed(2)}s" />
      <rect x="-9" y="-12" width="18" height="24" rx="6" fill="#ffb347" stroke="#7a4a1a" stroke-width="2" />
    </g>
  {/each}
  <!-- the stage, at the end of the path -->
  <g transform="translate(150 {height - 170})">
    <rect x="-110" y="20" width="220" height="40" fill="#5a3a2a" />
    <rect x="-110" y="-90" width="220" height="112" fill="#2a1d3d" />
    <path d="M-110 -90 H-40 C-60 -20 -60 0 -80 22 H-110 Z M110 -90 H40 C60 -20 60 0 80 22 H110 Z" fill="#b5212f" />
    <path d="M-120 -100 H120 V-84 H-120 Z" fill="#d4a24c" />
  </g>
</svg>

<style>
  .art {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .bunting {
    animation: swing 3s ease-in-out infinite alternate;
    transform-origin: 500px 0;
  }
  @keyframes swing {
    to {
      transform: translateY(6px);
    }
  }
  .lamp {
    animation: lamp 2.8s ease-in-out infinite;
  }
  @keyframes lamp {
    50% {
      opacity: 0.55;
    }
  }
</style>
