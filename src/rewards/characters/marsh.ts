// The Moonlit Marsh's companions, one for each song the world plays first, taken from the song's words or
// story.
import {
  EDGE,
  GOLD,
  INK,
  SKIN,
  WHITE,
  arm,
  arms,
  boots,
  faceOf,
  gown,
  handAt,
  head,
  limb,
  move,
  puff,
  shadow,
  shoes,
  sparkle,
  tunic,
  tunicStripes,
  type Figure
} from './kit';

const HAIR = '#6e3b1f';

/** Rays around (cx, cy), from r1 out to r2. */
function rays(cx: number, cy: number, r1: number, r2: number, n: number, color: string): string {
  const p = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  let d = '';
  for (let k = 0; k < n; k++) {
    const a = (k * 2 * Math.PI) / n - Math.PI / 2,
      w = Math.PI / n / 1.6;
    d += `M${p(r1, a - w)} L${p(r2, a)} L${p(r1, a + w)}z`;
  }
  return `<path d="${d}" fill="${color}" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>`;
}

export const MARSH: Record<string, Figure> = {
  elise: {
    name: 'Elise',
    emoji: '💌',
    about: 'Smiles at a letter written just for her',
    song: 'f-r-elise-ludwig-van-beethoven-1810',
    parts: [
      ['Stage', shadow],
      [
        'Slippers',
        '<ellipse cx="88" cy="186" rx="8" ry="4" fill="#f5b7b1"/><ellipse cx="112" cy="186" rx="8" ry="4" fill="#f5b7b1"/>'
      ],
      [
        'Gown',
        '<path d="M84 96 H116 L138 184 H62Z" fill="#d6eaf8"/><path d="M92 100 L82 182 M108 100 L118 182 M100 100 V182" stroke="#aed6f1" stroke-width="2" fill="none"/><path d="M80 76 H120 L116 96 H84Z" fill="#aed6f1"/>'
      ],
      [
        'Sash',
        '<rect x="82" y="93" width="36" height="7" rx="3" fill="#5dade2"/><path d="M84 97 l-10 -6 v12z M84 97 l8 -5 v10z" fill="#3498db"/><path d="M82 99 l-6 18 M84 99 l-1 20" stroke="#3498db" stroke-width="3" stroke-linecap="round"/>'
      ],
      [
        'Puff sleeves',
        '<ellipse cx="80" cy="82" rx="9" ry="8" fill="#aed6f1" stroke="#85c1e9" stroke-width="2"/><ellipse cx="120" cy="82" rx="9" ry="8" fill="#aed6f1" stroke="#85c1e9" stroke-width="2"/>'
      ],
      ['Arms', arms('chest', 'chest', SKIN)],
      [
        'Bun',
        `<circle cx="100" cy="32" r="11" fill="${HAIR}"/><ellipse cx="100" cy="52" rx="23" ry="22" fill="${HAIR}"/>`
      ],
      ['Head', head()],
      ['Face', faceOf({ mouth: 'small', lashes: true })],
      [
        'Curls',
        `<path d="M80 56 Q80 34 100 34 Q120 34 120 56 Q116 44 106 42 Q100 48 94 42 Q84 44 80 56z" fill="${HAIR}"/><g fill="${HAIR}"><circle cx="79" cy="62" r="4"/><circle cx="78" cy="69" r="3.6"/><circle cx="79" cy="75" r="3.2"/><circle cx="121" cy="62" r="4"/><circle cx="122" cy="69" r="3.6"/><circle cx="121" cy="75" r="3.2"/></g>`
      ],
      [
        'Ribbon',
        '<path d="M82 42 Q100 33 118 42" stroke="#5dade2" stroke-width="3.5" fill="none"/><path d="M116 40 l8 -6 v10z M116 40 l-6 -6 v10z" fill="#3498db"/>'
      ],
      [
        'Letter',
        `<g transform="rotate(-8 100 105)"><rect x="87" y="96" width="26" height="18" rx="1.5" fill="${WHITE}" stroke="#d5dbdb" stroke-width="1.5"/><path d="M87 96 L100 106 L113 96" stroke="#d5dbdb" stroke-width="1.5" fill="none"/><circle cx="100" cy="106" r="3.5" fill="#c0392b"/></g>`
      ]
    ]
  },

  lighthouseKeeper: {
    name: 'Lighthouse Keeper',
    emoji: '🏮',
    about: 'Keeps the light burning to guide you home',
    song: 'largo-going-home-anton-n-dvo-k-1893',
    parts: [
      [
        'Rocks',
        `${shadow}<path d="M10 186 Q12 170 28 170 Q40 166 46 178 Q50 186 44 188z M150 188 Q154 176 168 176 Q184 174 190 188z" fill="#7f8c8d"/>`
      ],
      [
        'Lighthouse',
        '<path d="M150 182 L156 58 H180 L186 182Z" fill="#fdfefe"/><rect x="152" y="52" width="32" height="6" fill="#2c3e50"/><rect x="158" y="36" width="20" height="16" fill="#fdebd0"/><path d="M164 36 V52 M172 36 V52" stroke="#2c3e50" stroke-width="1.5"/><path d="M154 36 L168 22 L182 36Z" fill="#c0392b"/><path d="M164 182 V166 Q168 160 172 166 V182z" fill="#2c3e50"/>'
      ],
      [
        'Stripes',
        [
          [72, 88],
          [108, 124],
          [144, 160]
        ]
          .map(([a, b]) => {
            const l = (y: number) => (156 - ((y - 58) * 6) / 124).toFixed(1),
              r = (y: number) => (180 + ((y - 58) * 6) / 124).toFixed(1);
            return `<path d="M${l(a)} ${a} H${r(a)} L${r(b)} ${b} H${l(b)}z" fill="#c0392b"/>`;
          })
          .join('')
      ],
      ['Beam', '<path d="M164 42 L112 2 L100 30Z M172 42 L198 30 L198 54Z" fill="#fff3b0" opacity=".5"/>'],
      ['Rubber boots', move(-14, boots('#1e5631', 164))],
      [
        'Oilskin coat',
        move(
          -14,
          `${tunic('#f4d03f', 164, 10)}<path d="M100 78 V164" stroke="#d4ac0d" stroke-width="2"/><g fill="#8b5a2b"><rect x="96" y="94" width="8" height="3" rx="1.5"/><rect x="96" y="112" width="8" height="3" rx="1.5"/><rect x="96" y="130" width="8" height="3" rx="1.5"/></g>`
        )
      ],
      ['Arms', move(-14, `${arm('l', 'out', '#f4d03f')}${arm('r', 'hip', '#f4d03f')}`)],
      ['Head', move(-14, head())],
      ['Face', move(-14, faceOf({ mouth: 'smile' }))],
      [
        'White beard',
        move(
          -14,
          `${puff(
            [
              [86, 70, 6],
              [93, 76, 8],
              [107, 76, 8],
              [114, 70, 6],
              [100, 80, 8]
            ],
            WHITE,
            '#cfd8dc'
          )}<path d="M95 72 q5 3 10 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`
        )
      ],
      [
        'Sou’wester',
        move(
          -14,
          '<path d="M74 42 Q76 16 100 14 Q124 16 126 42 Q136 48 142 54 Q100 42 58 54 Q64 48 74 42z" fill="#f4d03f" stroke="#d4ac0d" stroke-width="2" stroke-linejoin="round"/>'
        )
      ],
      [
        'Lantern',
        move(
          -14,
          `<path d="M26 88 Q31 80 36 88" stroke="${INK}" stroke-width="2" fill="none"/><rect x="24" y="92" width="14" height="4" fill="#2c3e50"/><rect x="25" y="96" width="12" height="16" fill="#f9e79f"/><path d="M28 96 V112 M34 96 V112" stroke="#2c3e50" stroke-width="1.5"/><rect x="23" y="112" width="16" height="4" fill="#2c3e50"/><circle cx="31" cy="104" r="13" fill="#fff3b0" opacity=".3"/>`
        )
      ]
    ]
  },

  barnDancer: {
    name: 'Barn Dancer',
    emoji: '👗',
    about: 'To turn, turn will be our delight',
    song: 'simple-gifts-joseph-brackett-1848',
    parts: [
      [
        'Barn floor',
        '<ellipse cx="100" cy="184" rx="78" ry="10" fill="#c49a6c"/><path d="M40 182 H160 M50 187 H150" stroke="#a0522d" stroke-width="1.5"/>'
      ],
      [
        'Boots',
        `<rect x="88" y="160" width="9" height="14" fill="${WHITE}"/><rect x="104" y="160" width="9" height="14" fill="${WHITE}"/><path d="M86 172 h12 v12 h-15 q0 -6 3 -12z M103 172 h12 q3 6 3 12 h-15z" fill="#6e4420"/>`
      ],
      [
        'Petticoat',
        `${puff(
          [
            [46, 156, 6],
            [58, 160, 6],
            [72, 162, 6],
            [86, 164, 6],
            [100, 164, 6],
            [114, 164, 6],
            [128, 162, 6],
            [142, 160, 6],
            [154, 156, 6]
          ],
          WHITE,
          '#d5dbdb'
        )}<path d="M28 150 q-6 -8 0 -16 M172 150 q6 -8 0 -16" stroke="${WHITE}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/>`
      ],
      ['Gingham skirt', '<path d="M84 102 H116 Q150 128 160 156 Q100 170 40 156 Q50 128 84 102Z" fill="#fdedec"/>'],
      [
        'Checks',
        '<path d="M70 118 Q100 124 130 118 M58 134 Q100 142 142 134 M48 148 Q100 158 152 148 M92 104 L72 160 M100 104 V164 M108 104 L128 160 M86 106 L54 154 M114 106 L146 154" stroke="#e74c3c" stroke-width="6" fill="none" opacity=".45"/>'
      ],
      ['Blouse', `${tunic(WHITE, 106, 2)}`],
      [
        'Bodice',
        '<path d="M84 80 H116 L114 108 H86Z" fill="#2e86c1"/><path d="M96 86 L104 90 M104 86 L96 90 M96 94 L104 98 M104 94 L96 98" stroke="#fdfefe" stroke-width="1.5"/>'
      ],
      ['Arms', `${arm('l', 'hip', WHITE)}${arm('r', 'raise', WHITE)}`],
      ['Head', head()],
      [
        'Braids',
        '<path d="M80 54 Q80 34 100 34 Q120 34 120 54 Q112 44 100 44 Q88 44 80 54z" fill="#d68910"/><g fill="#d68910"><ellipse cx="76" cy="64" rx="6" ry="5" transform="rotate(30 76 64)"/><ellipse cx="68" cy="70" rx="6" ry="5" transform="rotate(30 68 70)"/><ellipse cx="60" cy="76" rx="5.5" ry="4.5" transform="rotate(30 60 76)"/><ellipse cx="124" cy="64" rx="6" ry="5" transform="rotate(-30 124 64)"/><ellipse cx="132" cy="70" rx="6" ry="5" transform="rotate(-30 132 70)"/><ellipse cx="140" cy="76" rx="5.5" ry="4.5" transform="rotate(-30 140 76)"/></g>'
      ],
      ['Face', faceOf({ mouth: 'grin', closed: true })],
      [
        'Bows',
        '<g fill="#e74c3c"><path d="M54 80 l-8 -6 v12z M54 80 l8 -4 v8z"/><path d="M146 80 l8 -6 v12z M146 80 l-8 -4 v8z"/></g><circle cx="112" cy="38" r="4" fill="#f9e79f"/><g fill="#fdfefe"><circle cx="112" cy="33" r="2.5"/><circle cx="117" cy="38" r="2.5"/><circle cx="112" cy="43" r="2.5"/><circle cx="107" cy="38" r="2.5"/></g><circle cx="112" cy="38" r="2" fill="#f4d03f"/>'
      ]
    ]
  },

  sleepySun: {
    name: 'Sleepy Sun',
    emoji: '🌅',
    about: 'Rises, yawning, over a house in New Orleans',
    song: 'house-of-the-rising-sun-traditional-american-folk',
    parts: [
      [
        'Dawn sky',
        '<circle cx="100" cy="100" r="86" fill="#f5b041" opacity=".18"/><circle cx="100" cy="100" r="68" fill="#f8c471" opacity=".25"/>'
      ],
      ['Rays', rays(100, 100, 54, 80, 12, '#f8c471')],
      ['Sun', '<circle cx="100" cy="100" r="48" fill="#f9d56e" stroke="#f3a712" stroke-width="3"/>'],
      [
        'Sleepy eyes',
        `<path d="M80 94 q7 6 14 0 M106 94 q7 6 14 0" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M80 94 l-3 -2 M120 94 l3 -2" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`
      ],
      [
        'Rosy cheeks',
        '<circle cx="74" cy="108" r="7" fill="#f1948a" opacity=".7"/><circle cx="126" cy="108" r="7" fill="#f1948a" opacity=".7"/>'
      ],
      [
        'Yawn',
        '<ellipse cx="100" cy="116" rx="6" ry="8" fill="#8e3b46"/><ellipse cx="100" cy="120" rx="3.5" ry="3" fill="#e57373"/>'
      ],
      [
        'Nightcap',
        `<path d="M70 66 Q74 28 108 22 Q146 18 162 44 Q140 34 128 44 Q130 56 130 66 Z" fill="#5b7fd6"/><path d="M96 26 L104 64 M118 22 L122 62 M140 26 L136 40" stroke="#aec6f0" stroke-width="5"/><path d="M66 68 Q100 50 134 68 L132 76 Q100 60 68 76z" fill="${WHITE}"/><circle cx="164" cy="46" r="7" fill="${WHITE}"/>`
      ],
      ['Hills', '<path d="M6 160 Q50 132 100 146 Q150 132 194 158 Q196 188 100 190 Q4 188 6 160z" fill="#7dbb5a"/>'],
      [
        'House',
        '<rect x="32" y="144" width="38" height="30" fill="#f5e6ca"/><rect x="58" y="126" width="7" height="12" fill="#a04000"/>'
      ],
      ['Roof', '<path d="M27 146 L51 126 L75 146z" fill="#c0392b"/>'],
      [
        'Door and window',
        '<rect x="38" y="158" width="10" height="16" rx="5" fill="#5dade2"/><rect x="54" y="152" width="11" height="10" fill="#f9e79f"/><path d="M59.5 152 V162 M54 157 H65" stroke="#a04000" stroke-width="1.5"/>'
      ],
      [
        'Morning birds',
        `<path d="M150 22 q5 -5 10 0 q5 -5 10 0 M170 40 q4 -4 8 0 q4 -4 8 0 M28 40 q4 -4 8 0 q4 -4 8 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`
      ]
    ]
  },

  ladyGreensleeves: {
    name: 'Lady Greensleeves',
    emoji: '💚',
    about: 'Greensleeves was all my joy',
    song: 'greensleeves-traditional-english-16th-century',
    parts: [
      ['Stage', shadow],
      ['Gown', '<path d="M80 106 H120 Q146 140 150 184 H50 Q54 140 80 106Z" fill="#239b56"/>'],
      [
        'Underskirt',
        `<path d="M90 110 H110 L126 184 H74Z" fill="${GOLD}"/><path d="M100 120 l4 6 -4 6 -4 -6z M100 146 l5 7 -5 7 -5 -7z" fill="#d4ac0d"/>`
      ],
      [
        'Bodice',
        `<path d="M78 76 H122 L116 110 L100 118 L84 110Z" fill="#1d8348"/><path d="M84 110 L100 118 L116 110" stroke="${GOLD}" stroke-width="2.5" fill="none"/>`
      ],
      [
        'Green sleeves',
        '<path d="M80 78 Q58 84 54 104 Q50 132 58 152 Q66 142 74 140 Q74 112 82 92z M120 78 Q142 84 146 104 Q150 132 142 152 Q134 142 126 140 Q126 112 118 92z" fill="#2ecc71" stroke="#1e8449" stroke-width="2"/><path d="M60 110 Q62 128 62 146 M140 110 Q138 128 138 146" stroke="#82e0aa" stroke-width="3" fill="none"/>'
      ],
      ['Arms', arms('front', 'front', '#f7dc6f')],
      [
        'Neckline and pearls',
        `<path d="M86 76 H114 V86 H86z" fill="${SKIN}"/><g fill="${WHITE}">${[88, 92, 96, 100, 104, 108, 112].map((x) => `<circle cx="${x}" cy="${x === 100 ? 89 : x === 96 || x === 104 ? 88.5 : 87.5}" r="1.8"/>`).join('')}</g>`
      ],
      ['Head', head()],
      ['Hair', '<path d="M80 56 Q82 38 100 38 Q118 38 120 56 Q112 44 100 46 Q88 44 80 56Z" fill="#a04000"/>'],
      ['Face', faceOf({ mouth: 'small', lashes: true })],
      [
        'French hood',
        `<path d="M74 62 Q72 30 100 28 Q128 30 126 62 Q122 40 100 38 Q78 40 74 62Z" fill="#1c1c22"/><path d="M78 54 Q80 36 100 34 Q120 36 122 54" stroke="${GOLD}" stroke-width="3" fill="none"/><g fill="${WHITE}"><circle cx="84" cy="40" r="1.6"/><circle cx="92" cy="35.5" r="1.6"/><circle cx="100" cy="34" r="1.6"/><circle cx="108" cy="35.5" r="1.6"/><circle cx="116" cy="40" r="1.6"/></g>`
      ],
      [
        'Rose',
        '<path d="M100 112 L102 128" stroke="#1e8449" stroke-width="2.5"/><ellipse cx="106" cy="120" rx="4" ry="2" transform="rotate(-30 106 120)" fill="#27ae60"/><circle cx="100" cy="110" r="6.5" fill="#c0392b"/><path d="M97 109 q3 -4 6 0 q-2 4 -5 1" stroke="#7b241c" stroke-width="1.5" fill="none"/>'
      ]
    ]
  },

  herbPeddler: {
    name: 'Herb Peddler',
    emoji: '🌿',
    about: 'Parsley, sage, rosemary and thyme',
    song: 'scarborough-fair-traditional-english',
    parts: [
      [
        'Market path',
        '<ellipse cx="100" cy="184" rx="80" ry="10" fill="#a6acaf"/><g fill="#7f8c8d"><ellipse cx="46" cy="184" rx="7" ry="3"/><ellipse cx="66" cy="189" rx="6" ry="2.5"/><ellipse cx="140" cy="186" rx="7" ry="3"/><ellipse cx="160" cy="182" rx="5" ry="2.5"/></g>'
      ],
      ['Boots', boots('#4a2f1b', 172)],
      ['Long skirt', gown('#935116', 176, 34)],
      [
        'Apron',
        `<path d="M84 110 H116 L120 168 H80Z" fill="#f4ecd8"/><rect x="92" y="128" width="16" height="12" rx="2" fill="#e5d6b8"/>`
      ],
      ['Blouse', tunic('#f9ebea', 112, 2)],
      [
        'Shawl',
        '<path d="M74 78 H126 L100 112Z" fill="#7d9a5a"/><path d="M80 82 L100 108 L120 82" stroke="#5b7a3c" stroke-width="2" fill="none"/><path d="M96 112 l-2 6 M100 113 v7 M104 112 l2 6" stroke="#5b7a3c" stroke-width="2"/>'
      ],
      ['Arms', `${arm('l', 'out', '#f9ebea')}${arm('r', 'hip', '#f9ebea')}`],
      [
        'Basket',
        '<path d="M120 128 Q140 100 160 128" stroke="#a0522d" stroke-width="4" fill="none"/><path d="M118 128 H162 L156 152 H124Z" fill="#c49a6c"/><path d="M120 136 H160 M122 144 H158 M130 128 L132 152 M140 128 V152 M150 128 L148 152" stroke="#a0522d" stroke-width="1.5"/>'
      ],
      [
        'Herbs',
        '<g fill="#58a05a"><circle cx="126" cy="124" r="5"/><circle cx="130" cy="119" r="5"/><circle cx="134" cy="124" r="5"/></g><g fill="#a9b8a0"><ellipse cx="140" cy="118" rx="3" ry="7"/><ellipse cx="145" cy="120" rx="3" ry="7" transform="rotate(20 145 120)"/></g><path d="M152 128 L156 108 M153 122 l-4 -2 M154 117 l4 -2 M155 112 l-4 -2" stroke="#1e8449" stroke-width="2" stroke-linecap="round"/><path d="M28 88 L34 62 M30 80 l-5 -2 M31 75 l5 -2 M32 70 l-5 -2 M33 65 l5 -2" stroke="#1e8449" stroke-width="2" stroke-linecap="round"/><g fill="#a569bd"><circle cx="160" cy="118" r="2.4"/><circle cx="163" cy="122" r="2.4"/><circle cx="158" cy="123" r="2.4"/></g>'
      ],
      ['Head', head()],
      ['Face', faceOf({ mouth: 'grin' })],
      [
        'Headscarf',
        `<path d="M78 54 Q78 32 100 32 Q122 32 122 54 Q114 42 100 42 Q86 42 78 54Z" fill="#c0392b"/><path d="M120 50 l10 6 l-4 -10z" fill="#c0392b"/><g fill="${WHITE}"><circle cx="90" cy="38" r="1.5"/><circle cx="100" cy="35" r="1.5"/><circle cx="110" cy="38" r="1.5"/></g>`
      ]
    ]
  },

  shantySailor: {
    name: 'Shanty Sailor',
    emoji: '⚓',
    about: 'Way hey, and up she rises!',
    song: 'what-shall-we-do-with-the-drunken-sailor-traditional-sea-shanty',
    parts: [
      [
        'Deck',
        '<ellipse cx="100" cy="184" rx="84" ry="10" fill="#a0522d"/><path d="M30 182 H170 M40 187 H160" stroke="#6e3b1f" stroke-width="1.5"/>'
      ],
      ['Boots', shoes('#1c1c22')],
      ['Bell-bottoms', '<path d="M80 134 H96 L100 176 H74Z M104 134 H120 L126 176 H100Z" fill="#1b2a49"/>'],
      ['Striped jersey', `${tunic(WHITE, 140, 4)}${tunicStripes([84, 96, 108, 120, 132], 5, '#1b2a49', 140, 4)}`],
      [
        'Sailor collar',
        `<path d="M74 76 H90 L100 100 L110 76 H126 L126 86 L104 108 H96 L74 86Z" fill="#1b2a49"/><path d="M78 82 L98 104 M122 82 L102 104" stroke="${WHITE}" stroke-width="1.5"/>`
      ],
      [
        'Neckerchief',
        '<path d="M94 102 H106 L100 110z" fill="#c0392b"/><path d="M98 108 L92 124 L98 122z M102 108 L108 124 L102 122z" fill="#c0392b"/>'
      ],
      ['Arms', `${arm('l', 'hip', '#1b2a49')}${arm('r', 'wave', '#1b2a49')}`],
      ['Head', head()],
      [
        'Face',
        `${faceOf({ mouth: 'grin' })}<path d="M82 66 Q100 84 118 66" stroke="#b9770e" stroke-width="3" fill="none" stroke-dasharray="1.5 2.5" stroke-linecap="round"/>`
      ],
      [
        'Sailor cap',
        `<g transform="rotate(-8 100 40)"><path d="M80 42 Q80 26 100 26 Q120 26 120 42Z" fill="${WHITE}" stroke="${EDGE}" stroke-width="2"/><rect x="77" y="38" width="46" height="8" rx="4" fill="${WHITE}" stroke="${EDGE}" stroke-width="2"/></g>`
      ],
      [
        'Rope coil',
        '<g fill="none" stroke="#c49a6c" stroke-width="4"><ellipse cx="38" cy="176" rx="20" ry="7"/><ellipse cx="38" cy="172" rx="14" ry="5"/><ellipse cx="38" cy="168" rx="8" ry="3"/></g><path d="M58 176 Q66 180 74 178" stroke="#c49a6c" stroke-width="4" fill="none"/>'
      ],
      [
        'Anchor',
        '<g transform="rotate(12 166 150)" stroke="#5d6d7e" stroke-width="6" fill="none" stroke-linecap="round"><circle cx="166" cy="110" r="6"/><path d="M166 116 V180 M154 126 H178 M146 166 Q166 188 186 166"/></g>'
      ]
    ]
  },

  wayfarer: {
    name: 'Wayfaring Stranger',
    emoji: '🧭',
    about: 'Traveling through this world',
    song: 'wayfaring-stranger-traditional-american-spiritual',
    parts: [
      [
        'Road',
        '<ellipse cx="100" cy="184" rx="82" ry="10" fill="#b08d63"/><g fill="#8b6b4a"><circle cx="40" cy="184" r="2.5"/><circle cx="150" cy="186" r="2"/><circle cx="160" cy="181" r="2.5"/><circle cx="58" cy="189" r="2"/></g>'
      ],
      ['Worn boots', `${boots('#5a3a22', 170)}<rect x="108" y="176" width="8" height="6" fill="#8b6b4a"/>`],
      [
        'Trousers',
        '<rect x="80" y="134" width="16" height="38" fill="#6d6e71"/><rect x="104" y="134" width="16" height="38" fill="#6d6e71"/>'
      ],
      [
        'Long coat',
        `${tunic('#7b5e3b', 158, 10)}<path d="M100 82 V158" stroke="#5a4428" stroke-width="2"/><rect x="72" y="122" width="16" height="10" rx="2" fill="#6a5032"/><rect x="112" y="122" width="16" height="10" rx="2" fill="#6a5032"/><g fill="#3e2a14"><circle cx="104" cy="96" r="2"/><circle cx="104" cy="110" r="2"/></g>`
      ],
      [
        'Scarf',
        '<path d="M82 74 Q100 84 118 74 L118 82 Q100 92 82 82z" fill="#d4ac0d"/><path d="M110 82 L114 112 L106 112 L104 84z" fill="#d4ac0d"/>'
      ],
      [
        'Walking staff',
        '<path d="M169 40 L171 186" stroke="#8b5a2b" stroke-width="5" stroke-linecap="round"/><circle cx="169" cy="38" r="5" fill="#6e4420"/>'
      ],
      [
        'Bindle',
        `<path d="M70 78 L34 34" stroke="#8b5a2b" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="38" r="14" fill="#c0392b"/><path d="M30 24 l4 -6 l4 6z" fill="#c0392b"/><g fill="${WHITE}"><circle cx="26" cy="34" r="2"/><circle cx="36" cy="40" r="2"/><circle cx="28" cy="46" r="2"/><circle cx="38" cy="30" r="2"/></g>`
      ],
      ['Arms', `${limb('M76 84 L58 98 L66 76', '#7b5e3b')}${handAt(67, 74)}${arm('r', 'out', '#7b5e3b')}`],
      ['Head', head()],
      ['Face', faceOf({ mouth: 'smile' })],
      [
        'Hat',
        '<ellipse cx="100" cy="40" rx="34" ry="7" fill="#4d4d4d"/><path d="M82 40 Q82 18 100 18 Q118 18 118 40Z" fill="#5d5d5d"/><rect x="82" y="32" width="36" height="5" fill="#3a3a3a"/>'
      ],
      ['Evening star', `<circle cx="140" cy="14" r="9" fill="#fff3b0" opacity=".3"/>${sparkle(140, 14, 8, '#fdebd0')}`]
    ]
  }
};
