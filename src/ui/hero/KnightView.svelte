<script lang="ts">
  // The player's knight, drawn as a paper doll: one layer per gear slot, each item drawn by its level
  // (rewards/knight.ts has the items). Shown whole with his mount on the Quest screen, standing or as a
  // portrait on the maps, and one item at a time (or its silhouette, for the next one to earn) on the
  // reward screen and the hero card. All drawn here in one 240 × 240 picture; `only` crops it to one item.
  import { DEFAULT_COLORS, type KnightColors, type Look, type Slot } from '../../rewards/knight';

  interface Props {
    /** What he wears (whole knight). */
    look?: Look;
    colors?: KnightColors;
    /** Draw one item alone, cropped to it. */
    only?: { slot: Slot; level: number };
    /** Draw it as a flat shape: an item still to earn. */
    silhouette?: boolean;
    /** full: with his mount; standing: without it; portrait: head and shoulders. */
    view?: 'full' | 'standing' | 'portrait';
    /** His rank (0–8): the badge he always wears, whatever his gear. */
    rank?: number;
    /** Width in px (with `fit`: the longer side). */
    size?: number;
    /** Fit inside a size × size square. */
    fit?: boolean;
    label?: string;
  }
  let {
    look,
    colors,
    rank = 0,
    only,
    silhouette = false,
    view = 'full',
    size = 200,
    fit = false,
    label
  }: Props = $props();

  const uid = $props.id();
  const C = $derived(colors ?? DEFAULT_COLORS);
  const L = $derived<Look>(look ?? { head: 0, body: 0, hands: 0, ride: 0, guitar: 0 });

  /** Is this piece drawn? `full`: the slot levels that show it on the whole knight; `item`: the item it belongs to. */
  function has(slot: Slot, full: number[], item: number): boolean {
    if (only) return only.slot === slot && only.level === item;
    if (slot === 'ride' && view !== 'full' && item >= 2 && item !== 4) return false; // no mount
    if (slot === 'hands' && view === 'portrait') return false;
    return full.includes(L[slot]);
  }
  /** The knight himself (skin, face, tunic): not part of any item. */
  const whole = $derived(!only);
  const body = $derived(only ? (only.slot === 'body' ? only.level : -1) : L.body);
  const gauntlets = $derived(has('hands', [5], 5));

  // Crops: the whole picture, without a mount, the portrait, and one box per item.
  const ITEM_BOX: Record<Slot, string[]> = {
    head: ['', '60 26 80 84', '60 26 80 84', '68 16 64 66', '64 22 72 80', '64 -4 76 102'],
    body: ['', '50 82 100 104', '64 84 72 80', '54 84 92 90', '44 78 112 160', '54 80 92 150'],
    hands: ['', '110 110 52 56', '46 118 44 66', '40 56 122 124', '8 8 72 100', '121 134 24 26'],
    ride: ['', '74 192 52 36', '136 104 104 124', '128 64 114 166', '66 192 68 36', '10 0 230 232'],
    guitar: ['', '-40 -148 80 190', '-40 -148 80 190', '-40 -148 80 190', '-40 -148 80 190', '-40 -148 80 190']
  };
  const mounted = $derived(view === 'full' && L.ride >= 2);
  const box = $derived(
    only
      ? ITEM_BOX[only.slot][only.level]
      : view === 'portrait'
        ? '56 18 88 88'
        : mounted
          ? L.ride === 5
            ? '0 0 240 240'
            : '8 24 236 216'
          : '10 4 180 236'
  );
  const vb = $derived(box.split(' ').map(Number));
  const width = $derived(fit && vb[3] > vb[2] ? Math.round((size * vb[2]) / vb[3]) : size);
  const height = $derived(Math.round((width * vb[3]) / vb[2]));

  /** The guitar: upright when alone, else slung across his back. */
  const guitarAt = $derived(only ? '' : 'translate(54 180) rotate(34)');

  // Colors that do not change.
  const STEEL = '#c9d1da';
  const STEEL_DARK = '#7d8794';
  const MAIL = '#a3acb7';
  const LEATHER = '#8b5a2b';
  const LEATHER_DARK = '#5e3a1a';
  const GOLD = '#f2c14e';
  const GOLD_DARK = '#b8860b';
  const WOOD = '#a8743f';
  const INK = '#2b1d14';
  const FUR = '#efe6d8';
  const DRAGON = '#2f8f6f';
  const DRAGON_DARK = '#1d5f4b';

  /** The items alone that use each pattern or gradient (the whole knight may use any of them). */
  const USES: Record<string, [Slot, number][]> = {
    mail: [
      ['body', 3],
      ['body', 4],
      ['head', 2]
    ],
    scale: [
      ['ride', 5],
      ['hands', 3]
    ],
    glow: [
      ['guitar', 4],
      ['guitar', 5],
      ['hands', 2]
    ],
    steel: [
      ['body', 5],
      ['hands', 5],
      ['head', 3],
      ['head', 4],
      ['head', 5]
    ]
  };
  function need(def: string): boolean {
    if (def === 'glow' && silhouette) return false;
    return !only || USES[def].some(([slot, level]) => only.slot === slot && only.level === level);
  }

  /** His rank badge, a pin on his chest: iron, copper, bronze, steel, silver, then gold from Knight on. */
  const BADGE = [
    null,
    { fill: '#6f747c', edge: '#3d4148' },
    { fill: '#c06b3e', edge: '#7a3e1d' },
    { fill: '#b08d57', edge: '#6e5530' },
    { fill: '#c9d1da', edge: '#6d7680' },
    { fill: '#e8edf2', edge: '#8d97a3' },
    { fill: GOLD, edge: GOLD_DARK },
    { fill: GOLD, edge: GOLD_DARK },
    { fill: GOLD, edge: GOLD_DARK }
  ];
</script>

<svg
  class="knight"
  class:sil={silhouette}
  viewBox={box}
  {width}
  {height}
  role="img"
  aria-label={label ?? 'Your knight'}
>
  <!-- Only what this picture uses: the armory draws 31 of them at once. -->
  <defs>
    {#if need('mail')}
      <pattern id="{uid}-mail" width="5" height="4" patternUnits="userSpaceOnUse">
        <path d="M0 2.4 a2.5 2 0 0 1 5 0" fill="none" stroke="#6d7680" stroke-width="0.9" />
      </pattern>
    {/if}
    {#if need('scale')}
      <pattern id="{uid}-scale" width="8" height="6" patternUnits="userSpaceOnUse">
        <path d="M0 0 Q4 7 8 0" fill="none" stroke={DRAGON_DARK} stroke-width="1.2" />
      </pattern>
    {/if}
    {#if need('glow')}
      <radialGradient id="{uid}-glow">
        <stop offset="0" stop-color="#fff6c8" stop-opacity="0.9" />
        <stop offset="1" stop-color="#fff6c8" stop-opacity="0" />
      </radialGradient>
    {/if}
    {#if need('steel')}
      <linearGradient id="{uid}-steel" x1="0" x2="1">
        <stop offset="0" stop-color="#9aa4b0" />
        <stop offset="0.45" stop-color="#eef2f6" />
        <stop offset="1" stop-color="#8d97a3" />
      </linearGradient>
    {/if}
    {#if silhouette}
      <filter id="{uid}-sil">
        <feFlood flood-color="#8a93a6" />
        <feComposite in2="SourceAlpha" operator="in" />
      </filter>
    {/if}
  </defs>

  <g filter={silhouette ? `url(#${uid}-sil)` : undefined}>
    {#if whole}<ellipse cx={mounted ? 150 : 100} cy="229" rx={mounted ? 88 : 42} ry="7" fill="#0000002e" />{/if}

    <!-- Ride: the mount stands behind him, on the right. -->
    {#if has('ride', [5], 5)}
      <!-- A flying dragon: wings spread behind everything -->
      <path
        d="M150 118 Q110 40 30 22 Q60 52 52 70 Q78 64 88 88 Q104 80 120 112 Z"
        fill={DRAGON_DARK}
        stroke="#123d30"
        stroke-width="2"
      />
      <path
        d="M176 112 Q196 34 236 8 Q226 42 238 60 Q214 60 214 82 Q200 78 196 116 Z"
        fill={DRAGON_DARK}
        stroke="#123d30"
        stroke-width="2"
      />
      <path d="M150 118 L70 40 M150 118 L60 72 M176 112 L222 30 M176 112 L222 66" stroke="#123d30" stroke-width="2" />
      <path
        d="M200 196 Q236 196 236 216 Q236 230 214 226"
        fill="none"
        stroke={DRAGON}
        stroke-width="12"
        stroke-linecap="round"
      />
      <path d="M220 224 l14 -6 l-4 10 Z" fill={DRAGON_DARK} />
      <ellipse cx="180" cy="176" rx="44" ry="34" fill={DRAGON} />
      <ellipse cx="180" cy="176" rx="44" ry="34" fill="url(#{uid}-scale)" />
      <ellipse cx="190" cy="184" rx="22" ry="24" fill="#f2d16b" />
      <path d="M182 168 h18 M180 178 h22 M182 188 h18 M184 198 h14" stroke="#c9a640" stroke-width="2" />
      <rect x="150" y="196" width="18" height="30" rx="8" fill={DRAGON} />
      <rect x="198" y="198" width="16" height="28" rx="7" fill={DRAGON} />
      <path d="M148 226 h22 M196 226 h20" stroke="#f4ecd8" stroke-width="3" stroke-dasharray="3 3" />
      <path d="M192 150 Q196 112 214 96" fill="none" stroke={DRAGON} stroke-width="22" stroke-linecap="round" />
      <path d="M196 136 l8 -6 M200 122 l8 -6 M206 110 l8 -4" stroke={DRAGON_DARK} stroke-width="3" />
      <path
        d="M200 86 Q212 70 232 80 Q240 86 236 96 Q226 106 206 104 Q196 98 200 86 Z"
        fill={DRAGON}
        stroke="#123d30"
        stroke-width="1.5"
      />
      <path d="M206 82 l-6 -16 l12 12 M214 78 l0 -16 l6 16" fill="#f2d16b" stroke="#123d30" stroke-width="1" />
      <circle cx="216" cy="88" r="3.4" fill="#fff" /><circle cx="217" cy="88" r="1.8" fill={INK} />
      <circle cx="232" cy="90" r="1.4" fill="#123d30" />
      <path d="M224 100 q6 2 12 -2" fill="none" stroke="#123d30" stroke-width="1.5" />
    {/if}
    {#if has('ride', [3, 4], 3)}
      <!-- A warhorse in his colors -->
      <path d="M140 150 Q122 168 128 198" fill="none" stroke="#e9e5dc" stroke-width="10" stroke-linecap="round" />
      <rect x="146" y="170" width="11" height="52" rx="4" fill="#d9d4cc" />
      <rect x="160" y="172" width="11" height="50" rx="4" fill="#cfc9bf" />
      <rect x="196" y="172" width="11" height="50" rx="4" fill="#cfc9bf" />
      <rect x="210" y="170" width="11" height="52" rx="4" fill="#d9d4cc" />
      <path d="M144 220 h15 M158 220 h15 M194 220 h15 M208 220 h15" stroke="#4a3b2c" stroke-width="5" />
      <ellipse cx="182" cy="160" rx="42" ry="26" fill="#e9e5dc" />
      <path d="M204 150 Q212 120 222 104" fill="none" stroke="#e9e5dc" stroke-width="22" stroke-linecap="round" />
      <path d="M200 140 Q206 116 214 100" fill="none" stroke="#8a8174" stroke-width="5" stroke-linecap="round" />
      <path
        d="M214 98 Q220 90 230 96 L242 118 Q242 126 234 126 Q226 124 218 114 Z"
        fill="#e9e5dc"
        stroke="#b8b1a5"
        stroke-width="1.5"
      />
      <path d="M216 96 l2 -10 l6 9" fill="#e9e5dc" stroke="#b8b1a5" stroke-width="1.5" />
      <circle cx="226" cy="104" r="2.2" fill={INK} />
      <path d="M220 100 L238 122 M228 108 L218 118" stroke={LEATHER_DARK} stroke-width="2" fill="none" />
      <!-- the caparison: his livery, with his crest -->
      <path
        d="M140 148 Q182 128 222 146 L224 196 Q214 188 206 198 Q196 188 186 198 Q176 188 166 198 Q156 188 146 198 Q138 190 138 196 Z"
        fill={C.livery}
        stroke={GOLD}
        stroke-width="2.5"
      />
      <path d="M170 170 L182 158 L194 170" fill="none" stroke={GOLD} stroke-width="4" stroke-linejoin="round" />
      <path d="M168 140 Q182 132 196 140 L194 148 Q182 142 170 148 Z" fill={LEATHER_DARK} />
    {/if}
    {#if has('ride', [2], 2)}
      <!-- A pony -->
      <path d="M150 162 Q136 176 142 202" fill="none" stroke="#5a3a22" stroke-width="9" stroke-linecap="round" />
      <rect x="156" y="178" width="9" height="42" rx="3" fill="#8e5f36" />
      <rect x="168" y="180" width="9" height="40" rx="3" fill="#835631" />
      <rect x="194" y="180" width="9" height="40" rx="3" fill="#835631" />
      <rect x="206" y="178" width="9" height="42" rx="3" fill="#8e5f36" />
      <path d="M155 220 h11 M167 220 h11 M193 220 h11 M205 220 h11" stroke={INK} stroke-width="4" />
      <ellipse cx="184" cy="172" rx="34" ry="20" fill="#9c6b3f" />
      <ellipse cx="184" cy="178" rx="16" ry="8" fill="#b88357" />
      <path d="M206 166 Q212 146 218 134" fill="none" stroke="#9c6b3f" stroke-width="18" stroke-linecap="round" />
      <path
        d="M212 130 Q220 120 228 128 L236 144 Q236 152 228 150 Q220 146 214 140 Z"
        fill="#9c6b3f"
        stroke="#7a5230"
        stroke-width="1.2"
      />
      <path d="M214 128 l1 -9 l6 8" fill="#9c6b3f" stroke="#7a5230" stroke-width="1.2" />
      <path d="M204 158 Q206 136 214 124" fill="none" stroke="#4a2e18" stroke-width="6" stroke-linecap="round" />
      <circle cx="222" cy="134" r="2" fill={INK} />
      <path d="M170 156 Q184 150 198 156 L196 164 Q184 158 172 164 Z" fill={LEATHER} />
    {/if}

    <!-- Body, behind him: the cloak or the long cape -->
    {#if has('body', [1, 2, 3], 1)}
      <path d="M74 90 Q100 84 126 90 L140 176 Q100 186 60 176 Z" fill={C.cape} />
      <path d="M74 90 Q100 84 126 90 L130 120 Q100 112 70 120 Z" fill="#00000022" />
    {/if}
    {#if has('body', [4, 5], 4)}
      <path d="M70 88 Q100 82 130 88 L152 222 Q100 234 48 222 Z" fill={C.cape} />
      <path d="M48 222 Q100 234 152 222 L150 212 Q100 224 50 212 Z" fill={FUR} />
      <path d="M70 88 L50 214 L56 214 L76 92 Z M130 88 L150 214 L144 214 L124 92 Z" fill={FUR} />
    {/if}

    <!-- Guitar, slung across his back -->
    <g transform={guitarAt}>
      {#if has('guitar', [0], 0) && whole}
        <path d="M0 22 L0 -124" stroke="#7a5230" stroke-width="5" stroke-linecap="round" />
        <path d="M0 -70 l-5 -6" stroke="#7a5230" stroke-width="3" />
        <path d="M-15 -10 L14 -12 L16 18 L-14 20 Z" fill="#c9a36b" stroke="#7a5230" stroke-width="2" />
        <path d="M-14 4 L15 2" stroke="#7a5230" stroke-width="1.2" />
        <circle cx="0" cy="-2" r="4" fill={INK} />
        <path d="M-2 16 L-2 -120 M2 16 L2 -120" stroke="#f4ecd8" stroke-width="0.8" />
      {/if}
      {#if has('guitar', [1], 1)}
        <rect x="-3.5" y="-122" width="7" height="110" rx="2" fill="#a47148" />
        <rect x="-6" y="-138" width="12" height="18" rx="2" fill="#7a5230" />
        <rect x="-20" y="-16" width="40" height="34" rx="3" fill="#8b4a2b" stroke="#5e2f17" stroke-width="2" />
        <rect x="-15" y="-11" width="30" height="13" rx="1" fill="#f3e2b3" />
        <path d="M-15 -6 h30" stroke="#c0392b" stroke-width="3" />
        <circle cx="0" cy="9" r="4" fill={INK} />
        <path d="M-2 16 L-2 -134 M2 16 L2 -134" stroke="#f4ecd8" stroke-width="0.8" />
      {/if}
      {#if has('guitar', [2, 3], 2) || has('guitar', [3], 3)}
        {@const painted = only ? only.level === 3 : L.guitar === 3}
        <rect x="-3.5" y="-124" width="7" height="104" rx="2" fill="#6b4226" />
        <path d="M-6 -140 h12 l-1 18 h-10 Z" fill="#4a2e18" />
        <path
          d="M0 -36 C14 -36 18 -28 16 -18 C14 -10 26 -4 26 12 C26 28 14 34 0 34 C-14 34 -26 28 -26 12 C-26 -4 -14 -10 -16 -18 C-18 -28 -14 -36 0 -36 Z"
          fill={painted ? C.livery : '#d9a35b'}
          stroke={painted ? GOLD : '#8b5a2b'}
          stroke-width="2.5"
        />
        {#if painted}
          <path d="M-12 22 L0 10 L12 22" fill="none" stroke={GOLD} stroke-width="4.5" stroke-linejoin="round" />
        {/if}
        <circle cx="0" cy="-6" r="7" fill={INK} stroke={painted ? GOLD : '#8b5a2b'} stroke-width="1.5" />
        <rect x="-8" y="10" width="16" height="3.5" rx="1" fill="#3a2414" />
        <path d="M-2 12 L-2 -136 M2 12 L2 -136" stroke="#f4ecd8" stroke-width="0.8" />
      {/if}
      {#if has('guitar', [4], 4) || has('guitar', [5], 5)}
        {@const magic = only ? only.level === 5 : L.guitar === 5}
        {#if !silhouette}<circle cx="0" cy="-10" r="52" fill="url(#{uid}-glow)" />{/if}
        <rect x="-3.5" y="-120" width="7" height="90" rx="2" fill={magic ? '#e6ebf0' : '#8b5a2b'} />
        <path
          d="M-6 -120 L-14 -142 L-4 -146 L6 -122 Z"
          fill={magic ? GOLD : '#6b4226'}
          stroke={magic ? '#fff' : 'none'}
          stroke-width="1"
        />
        <path
          d="M0 -42 Q28 -32 28 2 Q28 32 0 34 Q-28 32 -28 2 Q-28 -32 0 -42 Z"
          fill={magic ? GOLD : '#e8c27a'}
          stroke={magic ? '#e6ebf0' : '#a8743f'}
          stroke-width="3"
        />
        <path d="M0 -34 Q20 -26 20 2 Q20 26 0 27" fill="none" stroke="#ffffff" stroke-opacity="0.5" stroke-width="3" />
        {#if magic}
          <path
            d="M0 -12 L3 -4 L11 -4 L5 1 L7 9 L0 4 L-7 9 L-5 1 L-11 -4 L-3 -4 Z"
            fill="#e6ebf0"
            stroke="#fff"
            stroke-width="1"
          />
        {:else}
          <circle cx="0" cy="-2" r="8" fill={INK} stroke={GOLD} stroke-width="2" />
          <circle cx="0" cy="-2" r="4" fill="none" stroke={GOLD} stroke-width="1" />
        {/if}
        <rect x="-9" y="18" width="18" height="4" rx="1" fill={magic ? '#e6ebf0' : '#5e3a1a'} />
        <path d="M-2 20 L-2 -136 M2 20 L2 -136" stroke="#fffbe8" stroke-width="0.9" />
        <g fill={magic ? '#ffffff' : '#fff6c8'} class="spark" opacity={silhouette ? 0 : 1}>
          <path d="M30 -60 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 Z" />
          <path d="M-32 -28 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 Z" />
          {#if magic}
            <path d="M-26 -90 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 Z" fill={GOLD} />
            <path d="M28 20 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 Z" fill="#b9a6ff" />
          {/if}
        </g>
      {/if}
    </g>

    <!-- Legs and feet -->
    {#if whole}
      {@const leg = body >= 5 ? STEEL : body >= 3 ? MAIL : '#5a3d2b'}
      <rect x="84" y="150" width="14" height="68" rx="5" fill={leg} />
      <rect x="102" y="150" width="14" height="68" rx="5" fill={leg} />
      {#if body === 3 || body === 4}
        <rect x="84" y="150" width="14" height="68" rx="5" fill="url(#{uid}-mail)" />
        <rect x="102" y="150" width="14" height="68" rx="5" fill="url(#{uid}-mail)" />
      {/if}
    {/if}
    {#if (whole && body === 5) || has('body', [], 5)}
      <rect x="83" y="168" width="16" height="44" rx="6" fill="url(#{uid}-steel)" stroke={STEEL_DARK} />
      <rect x="101" y="168" width="16" height="44" rx="6" fill="url(#{uid}-steel)" stroke={STEEL_DARK} />
      <circle cx="91" cy="184" r="5" fill={STEEL} stroke={STEEL_DARK} />
      <circle cx="109" cy="184" r="5" fill={STEEL} stroke={STEEL_DARK} />
    {/if}
    {#if whole && L.ride === 0}
      <ellipse cx="90" cy="221" rx="10" ry="6" fill={C.skin} />
      <ellipse cx="110" cy="221" rx="10" ry="6" fill={C.skin} />
    {/if}
    {#if has('ride', [1, 2, 3, 4, 5], 1) || has('ride', [], 4)}
      <path d="M82 196 h17 v20 q6 2 6 7 v3 h-25 Z" fill={LEATHER} stroke={LEATHER_DARK} stroke-width="1.5" />
      <path d="M101 196 h17 v30 h-25 v-3 q0 -5 8 -7 Z" fill={LEATHER} stroke={LEATHER_DARK} stroke-width="1.5" />
      <path d="M82 200 h17 M101 200 h17" stroke={LEATHER_DARK} stroke-width="3" />
    {/if}
    {#if has('ride', [4, 5], 4)}
      <path d="M82 214 h-6 M118 214 h6" stroke={GOLD} stroke-width="3" />
      <circle cx="73" cy="214" r="4.5" fill="none" stroke={GOLD} stroke-width="2.5" stroke-dasharray="2 1.5" />
      <circle cx="127" cy="214" r="4.5" fill="none" stroke={GOLD} stroke-width="2.5" stroke-dasharray="2 1.5" />
    {/if}

    <!-- Body: the tunic, then what goes over it -->
    {#if whole && body <= 2}
      <path d="M78 90 Q100 84 122 90 L128 162 Q100 168 72 162 Z" fill={C.livery} />
      <path d="M72 162 Q100 168 128 162 L127 156 Q100 162 73 156 Z" fill="#00000026" />
      {#if body === 0}
        <rect x="104" y="142" width="12" height="11" fill="#c9b48a" transform="rotate(-6 110 147)" />
        <path d="M105 143 l10 -1 M106 151 l10 -1" stroke="#7a6a4a" stroke-width="1" stroke-dasharray="2 2" />
        <path d="M84 110 l8 2 l-1 9 l-8 -1 Z" fill="#c9b48a" />
      {/if}
    {/if}
    {#if has('body', [2], 2)}
      <path
        d="M78 92 Q100 88 122 92 L126 152 Q100 158 74 152 Z"
        fill={LEATHER}
        stroke={LEATHER_DARK}
        stroke-width="2"
      />
      <path d="M100 94 V150" stroke={LEATHER_DARK} stroke-width="2.5" />
      <path
        d="M96 104 l8 6 M104 104 l-8 6 M96 118 l8 6 M104 118 l-8 6 M96 132 l8 6 M104 132 l-8 6"
        stroke={FUR}
        stroke-width="1.3"
      />
    {/if}
    {#if has('body', [3], 3)}
      <path d="M76 90 Q100 85 124 90 L130 166 Q100 172 70 166 Z" fill={MAIL} />
      <path d="M76 90 Q100 85 124 90 L130 166 Q100 172 70 166 Z" fill="url(#{uid}-mail)" />
      <path d="M86 94 L114 94 L118 160 L100 164 L82 160 Z" fill={C.livery} stroke="#00000033" stroke-width="1.5" />
    {/if}
    {#if has('body', [4], 4)}
      <path d="M72 156 L128 156 L130 168 Q100 174 70 168 Z" fill={MAIL} />
      <path d="M72 156 L128 156 L130 168 Q100 174 70 168 Z" fill="url(#{uid}-mail)" />
      <path d="M76 90 Q100 85 124 90 L128 158 Q100 164 72 158 Z" fill={C.livery} stroke="#00000044" stroke-width="2" />
      <g fill={GOLD}>
        {#each [102, 116, 130, 144] as y (y)}
          {#each [82, 91, 109, 118] as x (x)}<circle cx={x} cy={y} r="1.8" />{/each}
        {/each}
      </g>
      <path d="M100 92 V160" stroke="#00000033" stroke-width="2" />
    {/if}
    {#if has('body', [5], 5)}
      <path d="M74 150 Q100 158 126 150 L130 170 Q100 178 70 170 Z" fill="url(#{uid}-steel)" stroke={STEEL_DARK} />
      <path d="M72 160 Q100 168 128 160" fill="none" stroke={STEEL_DARK} />
      <path
        d="M76 90 Q100 84 124 90 L126 150 Q100 160 74 150 Z"
        fill="url(#{uid}-steel)"
        stroke={STEEL_DARK}
        stroke-width="2"
      />
      <path d="M100 92 V154" stroke="#ffffff" stroke-opacity="0.7" stroke-width="2" />
      <path d="M84 92 Q100 100 116 92" fill="none" stroke={GOLD} stroke-width="3" />
      <path d="M78 104 L122 148" stroke={C.livery} stroke-width="8" />
    {/if}
    {#if whole}
      <!-- rope belt, then a leather belt with a buckle from the jerkin on -->
      {#if body <= 1}
        <path d="M74 136 Q100 140 126 136" fill="none" stroke="#c8a165" stroke-width="5" />
        <path d="M92 138 l-3 12 M95 138 l1 12" stroke="#c8a165" stroke-width="2.5" />
      {:else if body <= 4}
        <path d="M73 136 Q100 141 127 136" fill="none" stroke="#3d2614" stroke-width="6" />
        <rect x="95" y="134" width="10" height="9" rx="1.5" fill="none" stroke={GOLD} stroke-width="2.2" />
      {/if}
    {/if}

    <!-- His sword at his side, once he carries a banner -->
    {#if has('hands', [4, 5], -1)}
      <path d="M80 138 L66 194" stroke="#3d2614" stroke-width="7" stroke-linecap="round" />
      <path d="M66 194 l-2 6" stroke={GOLD} stroke-width="6" stroke-linecap="round" />
      <path d="M74 132 l12 4" stroke={GOLD} stroke-width="4" stroke-linecap="round" />
      <path d="M81 134 l2 -9" stroke="#3d2614" stroke-width="3.5" />
    {/if}

    <!-- His rank badge: a pin on his chest, with ribbons in his colors from Knight on -->
    {#if whole && BADGE[rank]}
      {@const b = BADGE[rank]!}
      <g transform="translate(111 106)">
        {#if rank >= 6}
          <path
            d="M-4 2 L-6 12 L-3 10 L-1 13 L0 3 Z M4 2 L6 12 L3 10 L1 13 L0 3 Z"
            fill={C.livery}
            stroke="#00000044"
            stroke-width="0.6"
          />
        {/if}
        <circle r="5.5" fill={b.fill} stroke={b.edge} stroke-width="1.2" />
        {#if rank === 1 || rank === 7}
          <path d="M-2.6 2.8 V0 A2.6 2.6 0 0 1 2.6 0 V2.8" fill="none" stroke={b.edge} stroke-width="1.4" />
        {:else if rank === 2}
          <circle r="2" fill={b.edge} />
        {:else if rank === 3}
          <path d="M0 -3.4 V2.4 M-2 1.2 H2" stroke={b.edge} stroke-width="1.3" stroke-linecap="round" />
        {:else if rank === 4}
          <path d="M-2.6 -2.6 H2.6 V0 Q2.6 2.4 0 3.4 Q-2.6 2.4 -2.6 0 Z" fill={b.edge} />
        {:else if rank === 5}
          <path d="M0 -3.4 L1 -1 L3.4 -1 L1.5 0.6 L2.2 3 L0 1.6 L-2.2 3 L-1.5 0.6 L-3.4 -1 L-1 -1 Z" fill={b.edge} />
        {:else if rank === 6}
          <path d="M0 -3.4 V3.4 M-3.4 0 H3.4" stroke="#c0392b" stroke-width="1.8" />
        {:else}
          <path d="M-3 2 V-2 L-1.5 0 L0 -3 L1.5 0 L3 -2 V2 Z" fill={b.edge} />
        {/if}
      </g>
    {/if}

    <!-- Arms -->
    {#if whole || body === 3 || body === 5}
      {@const sleeve = body >= 5 ? STEEL : body >= 3 ? MAIL : C.livery}
      <path d="M80 96 L68 142 M120 96 L132 142" stroke={sleeve} stroke-width="14" stroke-linecap="round" />
      {#if body === 3 || body === 4}
        <path d="M80 96 L68 142 M120 96 L132 142" stroke="url(#{uid}-mail)" stroke-width="14" stroke-linecap="round" />
      {/if}
      {#if body >= 5}
        <path
          d="M80 96 L68 142 M120 96 L132 142"
          stroke={STEEL_DARK}
          stroke-width="14"
          stroke-linecap="round"
          opacity="0.25"
        />
        <circle cx="74" cy="120" r="6" fill={STEEL} stroke={STEEL_DARK} />
        <circle cx="126" cy="120" r="6" fill={STEEL} stroke={STEEL_DARK} />
        <ellipse cx="76" cy="96" rx="13" ry="10" fill="url(#{uid}-steel)" stroke={STEEL_DARK} stroke-width="1.5" />
        <ellipse cx="124" cy="96" rx="13" ry="10" fill="url(#{uid}-steel)" stroke={STEEL_DARK} stroke-width="1.5" />
        <path d="M66 100 Q76 92 86 100 M114 100 Q124 92 134 100" fill="none" stroke={GOLD} stroke-width="2" />
      {/if}
    {/if}

    <!-- Hands: what he holds, then his hands over the grip -->
    {#if has('hands', [2], 2)}
      {#if !silhouette}<circle cx="66" cy="166" r="20" fill="url(#{uid}-glow)" />{/if}
      <path d="M66 148 v6" stroke="#3a3a3a" stroke-width="2" />
      <path d="M58 158 L66 152 L74 158 Z" fill="#3a3a3a" />
      <rect x="58" y="158" width="16" height="20" rx="2" fill="#ffd75e" stroke="#3a3a3a" stroke-width="2.5" />
      <path d="M66 158 V178 M58 168 H74" stroke="#3a3a3a" stroke-width="1.5" />
      <rect x="56" y="177" width="20" height="4" rx="1" fill="#3a3a3a" />
      <path d="M62 170 q4 -8 8 0 q-4 4 -8 0" fill="#ff9f1c" />
    {/if}
    {#if has('hands', [3], 3)}
      <g transform="rotate(-14 67 148)">
        <path d="M64 142 V76 L67 64 L70 76 V142 Z" fill="#e6ecf2" stroke={STEEL_DARK} stroke-width="1.2" />
        <path d="M67 74 V140" stroke={STEEL_DARK} stroke-width="1" />
        <rect x="55" y="140" width="24" height="5" rx="2" fill={GOLD} stroke={GOLD_DARK} />
        <rect x="65" y="145" width="4" height="12" fill="#5e3a1a" />
        <circle cx="67" cy="159" r="3.5" fill={GOLD} />
      </g>
    {/if}
    {#if has('hands', [4, 5], 4)}
      <path d="M50 14 L74 216" stroke="#6b4226" stroke-width="4.5" stroke-linecap="round" />
      <circle cx="50" cy="13" r="3.5" fill={GOLD} />
      <path d="M51 20 L14 24 L24 36 L14 50 L53 46 Z" fill={C.livery} stroke="#00000033" stroke-width="1.5" />
      <path d="M24 42 L34 30 L44 42" fill="none" stroke={GOLD} stroke-width="3.5" stroke-linejoin="round" />
    {/if}
    {#if whole && !gauntlets}
      <circle cx="67" cy="148" r="7.5" fill={C.skin} />
      <circle cx="133" cy="148" r="7.5" fill={C.skin} />
    {/if}
    {#if gauntlets}
      {#each only ? [133] : [67, 133] as x (x)}
        <path
          d="M{x - 8} {139} h16 l1 8 q0 10 -9 10 q-9 0 -9 -10 Z"
          fill="url(#{uid}-steel)"
          stroke={STEEL_DARK}
          stroke-width="1.4"
        />
        <path d="M{x - 6} {150} h12 M{x - 6} {154} h12" stroke={STEEL_DARK} stroke-width="1" />
        <rect x={x - 9} y="137" width="18" height="5" rx="2" fill={GOLD} />
      {/each}
    {/if}
    {#if has('hands', [1, 2], 1)}
      <circle cx="136" cy="136" r="22" fill={WOOD} stroke="#4f4f4f" stroke-width="3.5" />
      <path d="M124 118 V154 M136 114 V158 M148 118 V154" stroke="#7a5230" stroke-width="1.5" />
      <circle cx="136" cy="136" r="5.5" fill="#8d8d8d" stroke="#4f4f4f" stroke-width="1.5" />
    {/if}
    {#if has('hands', [3, 4, 5], 3)}
      <path d="M116 110 H158 V134 Q158 160 137 174 Q116 160 116 134 Z" fill={DRAGON} stroke={GOLD} stroke-width="3" />
      <path d="M116 110 H158 V134 Q158 160 137 174 Q116 160 116 134 Z" fill="url(#{uid}-scale)" />
      <path d="M137 120 L146 134 L137 160 L128 134 Z" fill="#f2d16b" stroke={GOLD_DARK} stroke-width="1" />
    {/if}

    {#if has('body', [4], 4)}
      <path d="M70 92 Q100 108 130 92 Q128 82 100 82 Q72 82 70 92 Z" fill={FUR} />
      <path
        d="M76 92 l3 4 l3 -4 l3 5 l3 -5 M112 92 l3 5 l3 -5 l3 4 l3 -4"
        fill="none"
        stroke="#d8ccb8"
        stroke-width="1.5"
      />
    {/if}

    <!-- Head: neck, face and hair, then the hood or helm -->
    {#if whole}
      <rect x="93" y="80" width="14" height="14" fill={C.skin} />
      <circle cx="100" cy="62" r="25" fill={C.skin} />
      {#if L.head < 4}
        <circle cx="91" cy="63" r="3" fill={INK} />
        <circle cx="109" cy="63" r="3" fill={INK} />
        <circle cx="92" cy="62" r="1" fill="#fff" />
        <circle cx="110" cy="62" r="1" fill="#fff" />
        <circle cx="85" cy="71" r="4" fill="#ff8a80" opacity="0.35" />
        <circle cx="115" cy="71" r="4" fill="#ff8a80" opacity="0.35" />
        <path d="M93 73 Q100 79 107 73" fill="none" stroke={INK} stroke-width="2" stroke-linecap="round" />
      {/if}
    {/if}
    {#if has('head', [0], -1)}
      <path d="M74 66 Q70 36 100 35 Q130 36 126 66 L121 55 Q113 44 100 47 Q88 44 79 55 Z" fill={C.hair} />
      <path d="M86 40 q4 -8 10 -4 q2 -6 8 -2" fill="none" stroke={C.hair} stroke-width="4" stroke-linecap="round" />
    {/if}
    {#if has('head', [1], 1)}
      <path
        d="M66 100 Q62 40 100 30 Q138 40 134 100 Q100 108 66 100 Z M81 64 a19 21 0 1 0 38 0 a19 21 0 1 0 -38 0 Z"
        fill="#7a5230"
        fill-rule="evenodd"
        stroke="#4a2e18"
        stroke-width="2"
      />
      <path d="M81 64 a19 21 0 1 1 38 0" fill="none" stroke="#5e3a1a" stroke-width="3" />
    {/if}
    {#if has('head', [2, 3], 2)}
      <path
        d="M66 100 Q62 40 100 30 Q138 40 134 100 Q100 108 66 100 Z M81 64 a19 21 0 1 0 38 0 a19 21 0 1 0 -38 0 Z"
        fill={MAIL}
        fill-rule="evenodd"
        stroke={STEEL_DARK}
        stroke-width="1.5"
      />
      <path
        d="M66 100 Q62 40 100 30 Q138 40 134 100 Q100 108 66 100 Z M81 64 a19 21 0 1 0 38 0 a19 21 0 1 0 -38 0 Z"
        fill="url(#{uid}-mail)"
        fill-rule="evenodd"
      />
    {/if}
    {#if has('head', [3], 3)}
      <path d="M74 58 Q76 28 100 20 Q124 28 126 58 Z" fill="url(#{uid}-steel)" stroke={STEEL_DARK} stroke-width="1.5" />
      <rect x="72" y="52" width="56" height="8" rx="2" fill={STEEL} stroke={STEEL_DARK} />
      <rect x="97" y="56" width="6" height="20" rx="2" fill={STEEL} stroke={STEEL_DARK} />
      <path d="M100 22 V52" stroke="#ffffff" stroke-opacity="0.6" stroke-width="2" />
    {/if}
    {#if has('head', [4], 4)}
      <path
        d="M72 36 Q72 28 80 28 H120 Q128 28 128 36 L130 94 Q100 100 70 94 Z"
        fill="url(#{uid}-steel)"
        stroke={STEEL_DARK}
        stroke-width="2"
      />
      <rect x="96" y="30" width="8" height="64" fill={STEEL} stroke={STEEL_DARK} />
      <rect x="77" y="56" width="18" height="5" rx="1" fill="#1c1c1c" />
      <rect x="105" y="56" width="18" height="5" rx="1" fill="#1c1c1c" />
      <g fill="#1c1c1c">
        <circle cx="112" cy="76" r="1.6" /><circle cx="118" cy="76" r="1.6" /><circle cx="112" cy="82" r="1.6" />
        <circle cx="118" cy="82" r="1.6" />
      </g>
      <path d="M72 46 H128" stroke={GOLD} stroke-width="2.5" />
    {/if}
    {#if has('head', [5], 5)}
      <path d="M100 32 Q94 4 116 0 Q108 12 114 16 Q122 4 136 10 Q120 18 118 32 Z" fill={C.cape} stroke="#00000033" />
      <rect x="98" y="26" width="10" height="8" rx="2" fill={GOLD} />
      <path
        d="M72 70 Q70 30 100 28 Q130 30 128 70 Q126 94 100 96 Q74 94 72 70 Z"
        fill="url(#{uid}-steel)"
        stroke={STEEL_DARK}
        stroke-width="2"
      />
      <path d="M76 58 Q100 48 124 58 L122 76 Q100 68 78 76 Z" fill="#9aa4b0" stroke={STEEL_DARK} stroke-width="1.5" />
      <path d="M82 62 Q100 56 118 62 M82 67 Q100 61 118 67" fill="none" stroke="#1c1c1c" stroke-width="2.4" />
      <path d="M72 70 Q70 30 100 28 Q130 30 128 70" fill="none" stroke={GOLD} stroke-width="2.5" />
      <path d="M100 30 V56" stroke="#ffffff" stroke-opacity="0.7" stroke-width="2" />
    {/if}
    {#if whole && L.body >= 1 && L.body <= 3}
      <circle cx="82" cy="94" r="3.5" fill={GOLD} /><circle cx="118" cy="94" r="3.5" fill={GOLD} />
    {/if}
    <!-- The Champion's circlet, crowned by the Knight King: over his hair, hood or helm -->
    {#if whole && rank >= 8}
      <path d="M76 52 Q100 38 124 52" fill="none" stroke={GOLD_DARK} stroke-width="4.2" stroke-linecap="round" />
      <path d="M76 52 Q100 38 124 52" fill="none" stroke={GOLD} stroke-width="2.6" stroke-linecap="round" />
      <path d="M95 44 L100 36 L105 44 Z" fill={GOLD} stroke={GOLD_DARK} stroke-width="0.8" />
      <circle cx="100" cy="44" r="2.2" fill="#c0392b" stroke={GOLD_DARK} stroke-width="0.6" />
    {/if}
  </g>
</svg>

<style>
  .knight {
    display: block;
  }
  .spark {
    animation: twinkle 1.6s ease-in-out infinite alternate;
  }
  .sil .spark {
    animation: none;
  }
  @keyframes twinkle {
    from {
      opacity: 0.35;
    }
    to {
      opacity: 1;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .spark {
      animation: none;
    }
  }
</style>
