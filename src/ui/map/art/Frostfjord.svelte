<script lang="ts">
  // World 7 scenery: a crisp papercut snowscape — layered snowy hills that look cut from paper (each
  // with a shadow), the northern lights rippling across the sky, snowy pines, falling snow, and the
  // Snowman.
  import { anywhere, sides } from './scatter';
  let { height }: { height: number } = $props();
  const hills = $derived(sides(height, 280, 71, 220));
  const pines = $derived(sides(height, 170, 72, 190, 140));
  const snow = $derived(anywhere(height, Math.min(40, Math.ceil(height / 45)), 73));
  const snowman = $derived({ x: 890, y: Math.max(420, height * 0.7) });
  const PAPER = ['#eaf6fd', '#d3eaf7', '#bcdcf0'];
</script>

<svg class="art" viewBox="0 0 1000 {height}" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="ff-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0d2540" />
      <stop offset="1" stop-color="#1c4a6c" />
    </linearGradient>
    <linearGradient id="ff-aurora" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#3ef0a0" stop-opacity="0" />
      <stop offset="0.3" stop-color="#3ef0a0" stop-opacity="0.55" />
      <stop offset="0.7" stop-color="#8a7dff" stop-opacity="0.45" />
      <stop offset="1" stop-color="#8a7dff" stop-opacity="0" />
    </linearGradient>
  </defs>
  <rect width="1000" {height} fill="url(#ff-bg)" />
  <g class="aurora">
    <path
      d="M-50 120 C150 40 320 180 520 90 S860 20 1050 110 L1050 160 C860 80 700 210 520 150 S150 110 -50 180 Z"
      fill="url(#ff-aurora)"
    />
    <path
      d="M-50 230 C200 170 380 280 600 200 S900 160 1050 220 L1050 250 C880 200 640 300 460 250 S120 240 -50 270 Z"
      fill="url(#ff-aurora)"
      opacity="0.6"
    />
  </g>
  {#each hills as h (h.i)}
    {@const w = 160 + h.r * 120}
    <g transform="translate({h.x} {h.y})">
      <!-- a paper shadow, then the paper -->
      <path d="M{-w} 60 Q0 {-50 - h.r * 40} {w} 60 Z" fill="#071a2b" opacity="0.35" transform="translate(6 6)" />
      <path d="M{-w} 60 Q0 {-50 - h.r * 40} {w} 60 Z" fill={PAPER[h.i % PAPER.length]} />
    </g>
  {/each}
  {#each pines as p (p.i)}
    <g transform="translate({p.x} {p.y}) scale({0.6 + p.r * 0.5})">
      <path d="M0 -70 L40 20 L-40 20 Z" fill="#071a2b" opacity="0.35" transform="translate(5 5)" />
      <path d="M0 -70 L40 20 L-40 20 Z" fill="#2f6f8f" />
      <path d="M0 -70 L18 -30 L8 -34 L0 -28 L-8 -34 L-18 -30 Z" fill="#ffffff" />
      <rect x="-6" y="20" width="12" height="16" fill="#3d2f2a" />
    </g>
  {/each}
  <!-- the Snowman -->
  <g transform="translate({snowman.x} {snowman.y})">
    <circle cx="5" cy="55" r="44" fill="#071a2b" opacity="0.3" />
    <circle cy="50" r="44" fill="#ffffff" />
    <circle cy="-10" r="32" fill="#ffffff" />
    <circle cx="-10" cy="-16" r="4" fill="#1b1b1b" /><circle cx="10" cy="-16" r="4" fill="#1b1b1b" />
    <path d="M0 -8 L22 -4 L0 -2 Z" fill="#ff8a2a" />
    <path d="M-30 14 H30 V24 H-30 Z" fill="#e4572e" /><path d="M14 22 H26 V48 H14 Z" fill="#e4572e" />
    <rect x="-24" y="-56" width="48" height="12" fill="#1b1b1b" /><rect
      x="-16"
      y="-84"
      width="32"
      height="30"
      fill="#1b1b1b"
    />
    <circle cy="40" r="4" fill="#1b1b1b" /><circle cy="58" r="4" fill="#1b1b1b" />
  </g>
  {#each snow as s (s.i)}
    <circle
      class="flake"
      cx={s.x}
      cy={s.y}
      r={2 + s.r * 3}
      fill="#ffffff"
      opacity={0.5 + s.r * 0.4}
      style="animation-delay: {-(s.r * 8).toFixed(2)}s; animation-duration: {(7 + s.r * 6).toFixed(1)}s"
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
  .aurora {
    animation: aurora 12s ease-in-out infinite alternate;
  }
  @keyframes aurora {
    to {
      transform: translateX(-40px) skewX(-6deg);
      opacity: 0.7;
    }
  }
  .flake {
    animation: fall 9s linear infinite;
  }
  @keyframes fall {
    from {
      transform: translate(0, -40px);
    }
    to {
      transform: translate(24px, 160px);
    }
  }
</style>
