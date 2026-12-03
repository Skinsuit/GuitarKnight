<script lang="ts">
  // World 1 scenery: a sunny storybook village in soft watercolour greens — rolling hills, thatched
  // cottages, hedgerows and flowers down the sides, a sun and clouds at the top.
  import { anywhere, sides } from './scatter';
  let { height }: { height: number } = $props();
  const washes = $derived(anywhere(height, Math.ceil(height / 120), 11));
  const things = $derived(sides(height, 260, 12));
  const flowers = $derived(anywhere(height, Math.ceil(height / 18), 13));
  const FLOWER = ['#ff8fab', '#ffd166', '#ffffff', '#c77dff'];
</script>

<svg class="art" viewBox="0 0 1000 {height}" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="mv-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#cfe9b4" />
      <stop offset="1" stop-color="#93c873" />
    </linearGradient>
    <radialGradient id="mv-sun">
      <stop offset="0" stop-color="#fff3b0" />
      <stop offset="0.6" stop-color="#ffd86b" />
      <stop offset="1" stop-color="#ffd86b" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="1000" {height} fill="url(#mv-sky)" />
  <!-- watercolour washes: big soft blobs of colour -->
  {#each washes as w (w.i)}
    <ellipse
      cx={w.x}
      cy={w.y}
      rx={120 + w.r * 160}
      ry={60 + w.r * 70}
      fill={w.r > 0.6 ? '#f7e7a1' : w.r > 0.3 ? '#7fbf5f' : '#b5dc8f'}
      opacity="0.28"
    />
  {/each}
  <circle class="sun" cx="110" cy="90" r="120" fill="url(#mv-sun)" />
  <circle cx="110" cy="90" r="48" fill="#ffe27a" />
  <g fill="#ffffff" opacity="0.85">
    <ellipse cx="760" cy="70" rx="70" ry="26" /><ellipse cx="810" cy="58" rx="46" ry="30" />
    <ellipse cx="420" cy="40" rx="54" ry="18" /><ellipse cx="452" cy="30" rx="32" ry="20" />
  </g>
  {#each flowers as f (f.i)}
    <circle cx={f.x} cy={f.y} r={3 + f.r * 3} fill={FLOWER[f.i % FLOWER.length]} opacity="0.8" />
  {/each}
  {#each things as t (t.i)}
    {#if t.i % 3 === 0}
      <!-- a thatched cottage -->
      <g transform="translate({t.x} {t.y}) scale({0.8 + t.r * 0.4})">
        <rect x="-38" y="-10" width="76" height="52" rx="4" fill="#f6e7c8" stroke="#b08a5a" stroke-width="3" />
        <path d="M-52 -6 L0 -52 L52 -6 Z" fill="#d4a24c" stroke="#9c7130" stroke-width="3" />
        <path d="M-34 -20 L0 -46 M-20 -10 L6 -40 M-4 -8 L18 -32 M14 -8 L30 -22" stroke="#b5832f" stroke-width="3" />
        <rect x="-10" y="14" width="20" height="28" rx="8" fill="#8c5a32" />
        <rect x="16" y="4" width="14" height="14" fill="#a7d8ff" stroke="#b08a5a" stroke-width="2" />
      </g>
    {:else}
      <!-- a hedgerow -->
      <g transform="translate({t.x} {t.y})" fill={t.r > 0.5 ? '#4f8f3a' : '#5ea547'}>
        <rect x="-70" y="-8" width="140" height="34" rx="16" />
        <circle cx="-50" cy="-8" r="20" /><circle cx="-14" cy="-16" r="24" /><circle cx="26" cy="-10" r="22" />
        <circle cx="56" cy="-4" r="16" />
      </g>
    {/if}
  {/each}
</svg>

<style>
  .art {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .sun {
    animation: glow 6s ease-in-out infinite;
    transform-origin: 110px 90px;
  }
  @keyframes glow {
    50% {
      transform: scale(1.08);
      opacity: 0.85;
    }
  }
</style>
