<script lang="ts">
  // World 6 scenery: a city in the clouds — gold and white towers with waving banners, heralds'
  // trumpets, puffy clouds, and rays of light from above.
  import { anywhere, sides } from './scatter';
  let { height }: { height: number } = $props();
  const towers = $derived(sides(height, 320, 61, 190));
  const clouds = $derived(anywhere(height, Math.ceil(height / 110), 62));
  const trumpets = $derived(sides(height, 520, 63, 210, 300));
</script>

<svg class="art" viewBox="0 0 1000 {height}" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="cc-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7cb6e8" />
      <stop offset="1" stop-color="#5a90c8" />
    </linearGradient>
    <linearGradient id="cc-ray" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff6c8" stop-opacity="0.5" />
      <stop offset="1" stop-color="#fff6c8" stop-opacity="0" />
    </linearGradient>
  </defs>
  <rect width="1000" {height} fill="url(#cc-bg)" />
  <g fill="url(#cc-ray)">
    <path d="M440 0 L520 0 L760 {Math.min(height, 900)} L560 {Math.min(height, 900)} Z" />
    <path d="M560 0 L600 0 L940 {Math.min(height, 700)} L840 {Math.min(height, 700)} Z" opacity="0.6" />
  </g>
  {#each clouds as c (c.i)}
    <g transform="translate({c.x} {c.y}) scale({0.6 + c.r * 0.9})" opacity={0.55 + c.r * 0.3}>
      <ellipse cx="0" cy="14" rx="90" ry="26" fill="#c9def2" />
      <circle cx="-40" cy="0" r="30" fill="#ffffff" /><circle cx="0" cy="-14" r="40" fill="#ffffff" />
      <circle cx="44" cy="0" r="28" fill="#ffffff" />
    </g>
  {/each}
  {#each towers as t (t.i)}
    <g transform="translate({t.x} {t.y}) scale({0.7 + t.r * 0.5})">
      <ellipse cx="0" cy="96" rx="80" ry="22" fill="#ffffff" />
      <rect x="-28" y="-30" width="56" height="124" fill="#f8f4ea" stroke="#d8c690" stroke-width="3" />
      <path d="M-36 -30 L0 -100 L36 -30 Z" fill="#f2c14e" stroke="#c99a2e" stroke-width="3" />
      <line x1="0" y1="-100" x2="0" y2="-130" stroke="#8a6a20" stroke-width="3" />
      <path class="flag" d="M0 -130 L34 -122 L0 -112 Z" fill={t.r > 0.5 ? '#e4572e' : '#2e86ab'} />
      <rect x="-9" y="0" width="18" height="26" rx="9" fill="#9fc6e8" />
      <rect x="-9" y="44" width="18" height="26" rx="9" fill="#9fc6e8" />
      <ellipse cx="0" cy="100" rx="60" ry="14" fill="#ffffff" />
    </g>
  {/each}
  {#each trumpets as h (h.i)}
    <g transform="translate({h.x} {h.y}) rotate({h.side === 'left' ? -20 : 200})">
      <path d="M0 -5 L60 -5 L84 -18 L84 18 L60 5 L0 5 Z" fill="#f2c14e" stroke="#b5862a" stroke-width="3" />
      <path class="flag" d="M20 6 L54 6 L50 36 L37 28 L24 36 Z" fill="#e4572e" stroke="#9a3a1e" stroke-width="2" />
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
  .flag {
    animation: wave 1.6s ease-in-out infinite alternate;
    transform-box: fill-box;
    transform-origin: 0 50%;
  }
  @keyframes wave {
    to {
      transform: skewY(8deg) scaleX(0.92);
    }
  }
</style>
