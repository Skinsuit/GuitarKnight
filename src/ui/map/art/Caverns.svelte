<script lang="ts">
  // World 3 scenery: a crystal cave in deep blues and purples — glowing crystal clusters down the
  // sides, stalactites, and rings of sound rippling out like echoes.
  import { anywhere, sides } from './scatter';
  let { height }: { height: number } = $props();
  const crystals = $derived(sides(height, 230, 31, 180));
  const specks = $derived(anywhere(height, Math.ceil(height / 25), 32));
  const echoes = $derived(sides(height, 520, 33, 160, 220));
  const COLORS = ['#7f5af0', '#4cc9f0', '#b388ff', '#64dfdf'];
</script>

<svg class="art" viewBox="0 0 1000 {height}" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="ec-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#211852" />
      <stop offset="1" stop-color="#0d0b29" />
    </linearGradient>
    <radialGradient id="ec-glow">
      <stop offset="0" stop-color="#8f7cff" stop-opacity="0.5" />
      <stop offset="1" stop-color="#8f7cff" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="1000" {height} fill="url(#ec-bg)" />
  <!-- cave walls -->
  <path d="M0 0 H130 C90 {height * 0.3} 170 {height * 0.6} 110 {height} H0 Z" fill="#140f36" />
  <path d="M1000 0 H870 C910 {height * 0.35} 830 {height * 0.7} 890 {height} H1000 Z" fill="#140f36" />
  {#each specks as s (s.i)}
    <circle cx={s.x} cy={s.y} r={1 + s.r * 1.6} fill="#c9b8ff" opacity={0.15 + s.r * 0.35} />
  {/each}
  <g fill="#1c1548">
    <path d="M200 0 L230 70 L260 0 Z" /><path d="M640 0 L668 90 L700 0 Z" /><path d="M760 0 L780 50 L800 0 Z" />
  </g>
  {#each echoes as e (e.i)}
    <g transform="translate({e.x} {e.y})" fill="none" stroke="#4cc9f0" stroke-width="3">
      <circle class="ring" r="30" style="animation-delay: 0s" />
      <circle class="ring" r="30" style="animation-delay: -1.2s" />
      <circle class="ring" r="30" style="animation-delay: -2.4s" />
    </g>
  {/each}
  {#each crystals as c (c.i)}
    {@const color = COLORS[c.i % COLORS.length]}
    <g transform="translate({c.x} {c.y}) scale({0.7 + c.r * 0.6})">
      <circle class="pulse" r="80" fill="url(#ec-glow)" style="animation-delay: {-(c.r * 3).toFixed(2)}s" />
      <path d="M-30 30 L-38 -20 L-26 -46 L-14 -20 L-20 30 Z" fill={color} opacity="0.85" />
      <path d="M-6 30 L-12 -40 L4 -78 L18 -40 L10 30 Z" fill={color} />
      <path d="M4 -78 L18 -40 L10 30 L4 30 Z" fill="#ffffff" opacity="0.25" />
      <path d="M16 30 L22 -10 L34 -30 L42 -8 L34 30 Z" fill={color} opacity="0.75" />
      <ellipse cy="32" rx="52" ry="10" fill="#0a0820" />
    </g>
  {/each}
</svg>

<style>
  .art {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .ring {
    animation: ripple 3.6s ease-out infinite;
    transform-box: fill-box;
    transform-origin: center;
  }
  @keyframes ripple {
    0% {
      transform: scale(0.4);
      opacity: 0.9;
    }
    100% {
      transform: scale(3.4);
      opacity: 0;
    }
  }
  .pulse {
    animation: pulse 3s ease-in-out infinite;
  }
  @keyframes pulse {
    50% {
      opacity: 0.45;
    }
  }
</style>
