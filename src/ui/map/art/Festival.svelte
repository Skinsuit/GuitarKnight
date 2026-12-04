<script lang="ts">
  // The Christmas Recital: a snowy town at dusk — strings of twinkling lights across the sky, lit
  // Christmas trees and presents down the sides, snowdrifts, falling snow, and the Nativity scene at
  // the end of the path, under its star.
  import { anywhere, sides } from './scatter';
  let { height }: { height: number } = $props();
  const trees = $derived(sides(height, 300, 91, 190, 160));
  const gifts = $derived(sides(height, 220, 92, 230, 260));
  const drifts = $derived(sides(height, 260, 93, 200, 120));
  const snow = $derived(anywhere(height, Math.min(44, Math.ceil(height / 40)), 94));
  const strings = $derived(Array.from({ length: Math.ceil(height / 340) }, (_, i) => 110 + i * 340));
  const BULBS = ['#ff5252', '#ffd54f', '#69f0ae', '#4fc3f7', '#ff80ab'];
  const WRAP = [
    ['#e53935', '#ffd54f'],
    ['#2e7d32', '#ff5252'],
    ['#1e88e5', '#ffffff'],
    ['#8e24aa', '#ffd54f']
  ];
</script>

<svg class="art" viewBox="0 0 1000 {height}" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="fe-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1b2150" />
      <stop offset="1" stop-color="#4a3a6e" />
    </linearGradient>
    <radialGradient id="fe-glow">
      <stop offset="0" stop-color="#fff3c4" />
      <stop offset="0.4" stop-color="#ffd54f" stop-opacity="0.55" />
      <stop offset="1" stop-color="#ffd54f" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="1000" {height} fill="url(#fe-bg)" />
  {#each drifts as d (d.i)}
    {@const w = 120 + d.r * 110}
    <path d="M{d.x - w} {d.y + 40} Q{d.x} {d.y - 30 - d.r * 30} {d.x + w} {d.y + 40} Z" fill="#eef4ff" opacity="0.9" />
  {/each}
  {#each strings as y, k}
    <g class="lights">
      <path d="M0 {y} Q500 {y + 70} 1000 {y}" fill="none" stroke="#14183a" stroke-width="3" />
      {#each Array(17) as _, f}
        {@const x = 30 + f * 59}
        {@const sag = y + 140 * (x / 1000) * (1 - x / 1000) + 4}
        <circle
          class="bulb"
          cx={x}
          cy={sag}
          r="7"
          fill={BULBS[(f + k) % BULBS.length]}
          style="animation-delay: {-((f % 3) * 0.4 + k * 0.2).toFixed(1)}s"
        />
      {/each}
    </g>
  {/each}
  {#each trees as t (t.i)}
    <g transform="translate({t.x} {t.y}) scale({0.8 + t.r * 0.45})">
      <ellipse cy="50" rx="56" ry="10" fill="#0c1030" opacity="0.35" />
      <rect x="-8" y="30" width="16" height="20" fill="#6b4422" />
      <path d="M0 -76 L30 -32 H17 L42 4 H26 L54 40 H-54 L-26 4 H-42 L-17 -32 H-30 Z" fill="#2e7d4f" />
      <path d="M0 -76 L30 -32 H17 L42 4 H26 L54 40 H0 Z" fill="#256a42" />
      <path d="M-20 -26 Q0 -14 22 -30 M-32 10 Q0 26 36 6" stroke="#ffd54f" stroke-width="3" fill="none" />
      {#each [[-14, -20, 0], [12, -18, 1], [-28, 16, 2], [4, 20, 3], [30, 14, 4], [-8, 32, 1], [22, 32, 0]] as [bx, by, c], b (b)}
        <circle
          class="bulb"
          cx={bx}
          cy={by}
          r="4.5"
          fill={BULBS[(c + t.i) % BULBS.length]}
          style="animation-delay: {-((b % 2) * 0.6).toFixed(1)}s"
        />
      {/each}
      <path
        d="M0 -94 L5 -84 L16 -83 L8 -76 L10 -65 L0 -71 L-10 -65 L-8 -76 L-16 -83 L-5 -84 Z"
        fill="#ffd54f"
        stroke="#f9a825"
        stroke-width="1.5"
      />
    </g>
  {/each}
  {#each gifts as g (g.i)}
    {@const [box, ribbon] = WRAP[g.i % WRAP.length]}
    <g transform="translate({g.x} {g.y}) scale({0.9 + g.r * 0.5})">
      <rect x="-16" y="-8" width="32" height="24" rx="2" fill={box} />
      <rect x="-18" y="-14" width="36" height="8" rx="2" fill={box} stroke="#0003" />
      <rect x="-3" y="-14" width="6" height="30" fill={ribbon} />
      <path d="M0 -14 Q-10 -24 -13 -18 Q-12 -13 0 -14 Q10 -24 13 -18 Q12 -13 0 -14 Z" fill={ribbon} />
    </g>
  {/each}
  <!-- the Nativity scene, at the end of the path, under its star -->
  <g transform="translate(18 {height - 262}) scale(2.2)">
    <circle cx="60" cy="10" r="26" fill="url(#fe-glow)" class="star" />
    <path
      class="star"
      d="M60 0 L62.8 7 L70 7.4 L64.4 11.8 L66.4 19 L60 15 L53.6 19 L55.6 11.8 L50 7.4 L57.2 7 Z"
      fill="#ffe082"
      stroke="#f9a825"
      stroke-width=".8"
    />
    <path d="M60 19 V30" stroke="#ffe082" stroke-width="1.2" opacity=".7" />
    <ellipse cx="60" cy="96" rx="56" ry="8" fill="#eef4ff" />
    <rect x="16" y="44" width="88" height="50" fill="#7a4f2a" />
    <path d="M16 54 H104 M16 66 H104 M16 78 H104" stroke="#68421f" stroke-width="1.5" />
    <rect x="12" y="42" width="6" height="54" fill="#5e3b1c" /><rect
      x="102"
      y="42"
      width="6"
      height="54"
      fill="#5e3b1c"
    />
    <path d="M4 48 L60 26 L116 48 L110 50 L60 31 L10 50 Z" fill="#c99a52" />
    <path
      d="M4 48 L60 26 L116 48 L112 46 Q100 40 94 43 Q86 36 78 39 Q70 31 60 33 Q50 30 42 38 Q34 36 28 42 Q18 39 8 46 Z"
      fill="#fff"
    />
    <path d="M14 92 Q30 84 46 92 Z M74 92 Q92 85 106 92 Z" fill="#e8c26a" />
    <!-- Joseph -->
    <path d="M78 94 L82 62 Q87 56 92 62 L96 94 Z" fill="#8d6e63" />
    <path d="M80 66 Q87 58 94 66 L92 74 H82 Z" fill="#a1887f" />
    <path d="M81 58 Q87 48 93 58 L93 64 Q87 60 81 64 Z" fill="#d7ccc8" />
    <circle cx="87" cy="58.5" r="4.6" fill="#f1c9a5" />
    <circle cx="85.4" cy="57.6" r=".6" fill="#3e2723" /><circle cx="88.6" cy="57.6" r=".6" fill="#3e2723" />
    <path d="M84 61 Q87 66 90 61" fill="#795548" />
    <path d="M99 48 V94" stroke="#5d4037" stroke-width="2" />
    <path d="M99 48 Q104 46 102 52" stroke="#5d4037" stroke-width="2" fill="none" />
    <!-- Mary -->
    <path d="M24 94 L29 64 Q34 57 39 64 L44 94 Z" fill="#1e88e5" />
    <path d="M27 66 Q34 52 41 66 L42 76 Q34 70 26 76 Z" fill="#90caf9" />
    <path d="M28 62 Q34 50 40 62 L41 70 Q34 64 27 70 Z" fill="#bbdefb" />
    <circle cx="34" cy="61.5" r="4.6" fill="#f1c9a5" />
    <circle cx="32.4" cy="61" r=".6" fill="#5d4037" /><circle cx="35.6" cy="61" r=".6" fill="#5d4037" />
    <!-- the manger and the baby -->
    <path d="M48 92 L54 82 M72 92 L66 82 M54 92 L48 82 M66 92 L72 82" stroke="#5e3b1c" stroke-width="2" />
    <path d="M46 78 H74 L70 86 H50 Z" fill="#8d5a2b" />
    <path d="M47 78 Q60 73 73 78" stroke="#e8c26a" stroke-width="3" fill="none" />
    <ellipse cx="60" cy="76" rx="8" ry="3.6" fill="#fff" />
    <circle cx="54" cy="75.5" r="3" fill="#f1c9a5" />
    <circle cx="54" cy="75.5" r="5.5" fill="none" stroke="#ffe082" stroke-width="1" opacity=".9" />
    <!-- a sheep and a donkey -->
    <g transform="translate(2 82)">
      <ellipse cx="9" cy="8" rx="8" ry="5.5" fill="#fff" />
      <circle cx="3" cy="5" r="3.5" fill="#fff" />
      <ellipse cx="1.5" cy="6" rx="2" ry="2.6" fill="#333" />
      <path d="M5 12 V15 M12 12 V15" stroke="#333" stroke-width="1.4" />
    </g>
    <g transform="translate(104 74)">
      <path d="M0 6 Q4 2 10 4 L12 14 Q6 16 2 12 Z" fill="#9e9e9e" />
      <path d="M3 4 L1 -4 L5 2 M7 3 L8 -5 L10 3" fill="#8a8a8a" stroke="#8a8a8a" stroke-width="1.5" />
      <circle cx="5" cy="7" r=".9" fill="#222" />
      <ellipse cx="8" cy="12" rx="3" ry="2" fill="#bdbdbd" />
    </g>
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
  .bulb {
    animation: twinkle 1.2s ease-in-out infinite;
  }
  @keyframes twinkle {
    50% {
      opacity: 0.35;
    }
  }
  .star {
    animation: star 2.4s ease-in-out infinite;
  }
  @keyframes star {
    50% {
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
