<script lang="ts">
  // World 5 scenery: a bold comic-book volcano land — thick black outlines, halftone dots, glowing lava
  // rivers, jagged peaks down the sides, and a friendly dragon sitting on a rock.
  import { sides } from './scatter';
  let { height }: { height: number } = $props();
  const peaks = $derived(sides(height, 300, 51, 200));
  const sparks = $derived(sides(height, 210, 52, 230, 120));
  const dragon = $derived({ x: 880, y: Math.max(380, height * 0.45) });
</script>

<svg class="art" viewBox="0 0 1000 {height}" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="ep-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a1f1a" />
      <stop offset="1" stop-color="#2a1210" />
    </linearGradient>
    <pattern id="ep-dots" width="18" height="18" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="2.6" fill="#000" opacity="0.18" />
      <circle cx="13" cy="13" r="2.6" fill="#000" opacity="0.18" />
    </pattern>
    <linearGradient id="ep-lava" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ff5a1f" />
      <stop offset="0.5" stop-color="#ffb02e" />
      <stop offset="1" stop-color="#ff5a1f" />
    </linearGradient>
  </defs>
  <rect width="1000" {height} fill="url(#ep-bg)" />
  <rect width="1000" {height} fill="url(#ep-dots)" />
  <!-- the big volcano at the top -->
  <g stroke="#140707" stroke-width="7" stroke-linejoin="round">
    <path d="M-20 260 L180 60 L240 90 L300 40 L520 260 Z" fill="#7d3a26" />
    <path d="M230 70 L300 40 L330 70 Z" fill="#ff8a2a" />
    <path
      class="lava"
      d="M282 48 C270 110 300 150 262 210 C250 230 280 250 270 262"
      fill="none"
      stroke="url(#ep-lava)"
      stroke-width="16"
    />
  </g>
  {#each peaks as p (p.i)}
    <g
      transform="translate({p.x} {p.y}) scale({0.6 + p.r * 0.6})"
      stroke="#140707"
      stroke-width="7"
      stroke-linejoin="round"
    >
      <path d="M-90 60 L-30 -60 L0 -20 L30 -80 L100 60 Z" fill={p.r > 0.5 ? '#8b4128' : '#6f3020'} />
      <path d="M-30 -60 L-12 -36 L-42 -36 Z M30 -80 L46 -50 L16 -50 Z" fill="#ffcf8a" stroke-width="5" />
      {#if p.r > 0.6}
        <path class="lava" d="M10 -30 C0 0 20 20 6 60" fill="none" stroke="url(#ep-lava)" stroke-width="10" />
      {/if}
    </g>
  {/each}
  {#each sparks as s (s.i)}
    <path
      class="spark"
      transform="translate({s.x} {s.y}) scale({0.5 + s.r * 0.6})"
      d="M0 -22 L6 -6 L22 0 L6 6 L0 22 L-6 6 L-22 0 L-6 -6 Z"
      fill="#ffd451"
      stroke="#140707"
      stroke-width="3"
      style="animation-delay: {-(s.r * 3).toFixed(2)}s"
    />
  {/each}
  <!-- a friendly dragon on a rock -->
  <g transform="translate({dragon.x} {dragon.y})" stroke="#140707" stroke-width="6" stroke-linejoin="round">
    <path d="M-80 70 L-60 30 L60 30 L90 70 Z" fill="#5a2c1c" />
    <path class="wing" d="M-10 -10 L-70 -70 L-40 -20 L-80 -30 L-20 10 Z" fill="#4caf50" />
    <path d="M-40 30 C-50 -10 -20 -40 10 -30 C40 -20 40 10 30 30 Z" fill="#66bb6a" />
    <path d="M20 -28 C30 -70 70 -70 70 -40 C70 -20 40 -14 26 -18 Z" fill="#66bb6a" />
    <circle cx="52" cy="-46" r="7" fill="#fff" stroke-width="3" />
    <circle cx="54" cy="-46" r="3" fill="#140707" stroke="none" />
    <path d="M44 -28 Q56 -22 66 -30" fill="none" stroke-width="4" />
    <path d="M30 -66 L36 -84 L44 -64 M48 -66 L58 -82 L60 -62" fill="#ffd451" stroke-width="4" />
    <path d="M-40 28 C-70 30 -80 10 -96 18" fill="none" stroke-width="8" />
  </g>
</svg>

<style>
  .art {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .lava {
    animation: lava 2.2s ease-in-out infinite alternate;
  }
  @keyframes lava {
    to {
      opacity: 0.55;
    }
  }
  .spark {
    animation: spark 2.6s ease-in-out infinite;
    transform-box: fill-box;
    transform-origin: center;
  }
  @keyframes spark {
    0%,
    100% {
      opacity: 0.2;
    }
    50% {
      opacity: 1;
    }
  }
  .wing {
    animation: flap 1.8s ease-in-out infinite alternate;
    transform-box: fill-box;
    transform-origin: 100% 100%;
  }
  @keyframes flap {
    to {
      transform: rotate(-12deg);
    }
  }
</style>
