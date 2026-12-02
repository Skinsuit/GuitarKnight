<script lang="ts">
  // World 8 scenery: a heraldic tapestry — rich red cloth with woven borders of gold and blue down the
  // sides, stone towers with waving pennants, coats of arms, and the throne room at the end.
  import { sides } from './scatter';
  let { height }: { height: number } = $props();
  const towers = $derived(sides(height, 360, 81, 190, 140));
  const shields = $derived(sides(height, 300, 82, 220, 300));
  const rows = $derived(Array.from({ length: Math.ceil(height / 60) }, (_, i) => i));
</script>

<svg class="art" viewBox="0 0 1000 {height}" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="kc-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6e1f2b" />
      <stop offset="1" stop-color="#4a141e" />
    </linearGradient>
    <pattern id="kc-weave" width="12" height="12" patternUnits="userSpaceOnUse">
      <path d="M0 6 H12 M6 0 V12" stroke="#000" stroke-width="1" opacity="0.12" />
    </pattern>
  </defs>
  <rect width="1000" {height} fill="url(#kc-bg)" />
  <rect width="1000" {height} fill="url(#kc-weave)" />
  <!-- woven borders -->
  {#each [0, 1] as side}
    <g transform={side ? 'translate(1000 0) scale(-1 1)' : ''}>
      <rect x="0" y="0" width="64" {height} fill="#1f3a6b" />
      <rect x="64" y="0" width="8" {height} fill="#d4a24c" />
      {#each rows as r}
        <path d="M32 {r * 60 + 8} L52 {r * 60 + 30} L32 {r * 60 + 52} L12 {r * 60 + 30} Z" fill="#d4a24c" />
        <circle cx="32" cy={r * 60 + 30} r="6" fill="#6e1f2b" />
      {/each}
    </g>
  {/each}
  {#each towers as t (t.i)}
    <!-- kept between the woven border and the path -->
    <g transform="translate({t.x < 500 ? 120 + t.r * 60 : 880 - t.r * 60} {t.y}) scale({0.75 + t.r * 0.35})">
      <rect x="-40" y="-40" width="80" height="140" fill="#9c9484" stroke="#5a5348" stroke-width="3" />
      <path
        d="M-40 -40 V-62 H-26 V-50 H-10 V-62 H10 V-50 H26 V-62 H40 V-40 Z"
        fill="#9c9484"
        stroke="#5a5348"
        stroke-width="3"
      />
      <path
        d="M-40 0 H40 M-40 40 H40 M-40 80 H40 M0 -40 V0 M-20 0 V40 M20 0 V40 M0 40 V80"
        stroke="#6e675b"
        stroke-width="2"
      />
      <path d="M-12 100 V70 A12 12 0 0 1 12 70 V100 Z" fill="#3a2a22" />
      <line x1="0" y1="-62" x2="0" y2="-104" stroke="#3a2a22" stroke-width="4" />
      <path class="pennant" d="M0 -104 L46 -94 L0 -82 Z" fill={t.r > 0.5 ? '#d4a24c' : '#2e86ab'} />
    </g>
  {/each}
  {#each shields as s (s.i)}
    <g transform="translate({s.x < 500 ? Math.max(s.x, 120) : Math.min(s.x, 880)} {s.y}) scale({0.6 + s.r * 0.3})">
      <path
        d="M-34 -40 H34 V0 C34 30 0 46 0 46 C0 46 -34 30 -34 0 Z"
        fill="#d4a24c"
        stroke="#3a2a22"
        stroke-width="4"
      />
      <path d="M0 -40 V46 M-34 -6 H34" stroke="#3a2a22" stroke-width="3" />
      <path d="M-34 -40 H0 V-6 H-34 Z M0 -6 H34 V0 C34 30 0 46 0 46 Z" fill="#1f3a6b" />
    </g>
  {/each}
  <!-- the throne room at the end of the path -->
  <g transform="translate(860 {height - 160})">
    <rect x="-44" y="-30" width="88" height="100" rx="6" fill="#d4a24c" stroke="#3a2a22" stroke-width="4" />
    <path d="M-44 -30 L-44 -90 L0 -120 L44 -90 L44 -30 Z" fill="#b5212f" stroke="#3a2a22" stroke-width="4" />
    <circle cy="-80" r="14" fill="#d4a24c" stroke="#3a2a22" stroke-width="3" />
    <rect x="-56" y="20" width="112" height="16" rx="6" fill="#b5212f" stroke="#3a2a22" stroke-width="3" />
  </g>
</svg>

<style>
  .art {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .pennant {
    animation: wave 1.4s ease-in-out infinite alternate;
    transform-box: fill-box;
    transform-origin: 0 50%;
  }
  @keyframes wave {
    to {
      transform: skewY(10deg) scaleX(0.9);
    }
  }
</style>
