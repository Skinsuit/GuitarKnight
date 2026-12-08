// The companions of the songs no world plays (free play), taken from the song's words or story.
import {
  GOLD,
  INK,
  WHITE,
  arm,
  boots,
  faceOf,
  hand,
  handAt,
  head,
  limb,
  puff,
  shadow,
  song,
  sparkle,
  tunic,
  type Figure
} from './kit';

const TAN = '#c98a4b',
  TAN_DARK = '#a86e36',
  NAVY = '#2c3e66',
  CAT = '#5d6d7e',
  CAT_DARK = '#4a5866';

const rails =
  '<rect x="6" y="182" width="188" height="4" fill="#5d6d7e"/><g fill="#8b5a2b"><rect x="16" y="185" width="16" height="5"/><rect x="48" y="185" width="16" height="5"/><rect x="80" y="185" width="16" height="5"/><rect x="112" y="185" width="16" height="5"/><rect x="144" y="185" width="16" height="5"/><rect x="172" y="185" width="16" height="5"/></g>';

export const FREE: Record<string, Figure> = {
  mason: {
    name: 'Bridge Mason',
    emoji: '🧱',
    about: 'Build it up with bricks and mortar',
    song: 'london-bridge-is-falling-down-traditional-english',
    parts: [
      ['Stage', shadow],
      ['Boots', boots('#4a2f1b', 172)],
      [
        'Trousers',
        '<rect x="80" y="134" width="16" height="40" fill="#6d5a47"/><rect x="104" y="134" width="16" height="40" fill="#6d5a47"/>'
      ],
      ['Shirt', tunic('#d6dbdf', 138, 4)],
      [
        'Leather apron',
        '<path d="M80 96 H120 L122 160 H78Z" fill="#8b5a2b"/><path d="M80 98 L76 78 M120 98 L124 78" stroke="#6e4420" stroke-width="3"/><rect x="88" y="120" width="24" height="14" rx="2" fill="#6e4420"/><path d="M94 112 V122 M106 110 V122" stroke="#bdc3c7" stroke-width="3"/>'
      ],
      [
        'Brick pile',
        `<g fill="#c0392b" stroke="#f4ecd8" stroke-width="1.5">${[
          [16, 174],
          [36, 174],
          [56, 174],
          [26, 164],
          [46, 164],
          [36, 154]
        ]
          .map(([x, y]) => `<rect x="${x}" y="${y}" width="20" height="10"/>`)
          .join('')}</g>`
      ],
      ['Arms', `${arm('l', 'down', '#d6dbdf')}${arm('r', 'up', '#d6dbdf')}`],
      ['Head', head()],
      ['Face', faceOf({ mouth: 'grin' })],
      [
        'Flat cap',
        '<path d="M78 46 Q78 30 100 30 Q124 30 124 44 Q132 46 134 50 Q118 52 104 50 Q90 52 78 46Z" fill="#7f8c8d"/><path d="M84 40 Q100 34 118 40" stroke="#95a5a6" stroke-width="1.5" fill="none"/><circle cx="100" cy="31" r="2" fill="#5d6d7e"/>'
      ],
      [
        'Trowel',
        ((x: number, y: number) =>
          `<rect x="${x - 2.5}" y="${y - 16}" width="5" height="12" rx="2" fill="#8b4513"/><path d="M${x} ${y - 16} V${y - 20}" stroke="#7f8c8d" stroke-width="2"/><path d="M${x - 10} ${y - 20} H${x + 10} L${x} ${y - 46}Z" fill="#bdc3c7" stroke="#839192" stroke-width="1.5" stroke-linejoin="round"/>`)(
          ...hand('r', 'up')
        )
      ],
      [
        'Mortar',
        ((x: number, y: number) =>
          `<ellipse cx="${x + 1}" cy="${y - 27}" rx="6" ry="4" fill="#95a5a6"/><circle cx="${x - 2}" cy="${y - 30}" r="3" fill="#aab7b8"/>`)(
          ...hand('r', 'up')
        )
      ]
    ]
  },

  pronghorn: {
    name: 'Pronghorn',
    emoji: '🌾',
    about: 'Where the deer and the antelope play',
    song: 'home-on-the-range-brewster-higley-daniel-kelley-1872',
    parts: [
      [
        'Prairie',
        '<ellipse cx="100" cy="184" rx="86" ry="10" fill="#c9b458"/><path d="M30 182 l3 -8 2 8 M44 186 l3 -7 2 7 M160 184 l3 -8 2 8 M150 188 l2 -6 2 6" stroke="#9a8a3c" stroke-width="2" fill="none" stroke-linecap="round"/>'
      ],
      [
        'Back legs',
        `<g fill="${TAN_DARK}"><rect x="134" y="132" width="8" height="48" rx="4"/><rect x="148" y="130" width="8" height="48" rx="4"/></g><g fill="#2e2622"><rect x="133" y="176" width="10" height="6" rx="3"/><rect x="147" y="174" width="10" height="6" rx="3"/></g>`
      ],
      [
        'Front legs',
        `<g fill="${TAN}"><rect x="74" y="132" width="8" height="50" rx="4"/><rect x="88" y="132" width="8" height="50" rx="4"/></g><g fill="#2e2622"><rect x="73" y="178" width="10" height="6" rx="3"/><rect x="87" y="178" width="10" height="6" rx="3"/></g>`
      ],
      ['Body', `<ellipse cx="112" cy="120" rx="44" ry="20" fill="${TAN}"/>`],
      ['White belly', `<path d="M76 124 Q112 150 150 124 Q150 138 112 141 Q74 138 76 124Z" fill="${WHITE}"/>`],
      ['Rump patch', `<circle cx="150" cy="116" r="11" fill="${WHITE}"/>`],
      ['Neck', `<path d="M72 120 Q64 98 62 84 L80 80 Q82 98 94 110Z" fill="${TAN}"/>`],
      [
        'Throat bands',
        `<path d="M66 96 L80 94 M68 106 L84 104" stroke="${WHITE}" stroke-width="5" stroke-linecap="round"/>`
      ],
      [
        'Head',
        `<ellipse cx="58" cy="74" rx="12" ry="19" transform="rotate(40 58 74)" fill="${TAN}"/><ellipse cx="48" cy="86" rx="7" ry="6" transform="rotate(40 48 86)" fill="#4a3220"/>`
      ],
      [
        'Horns',
        `<path d="M60 58 Q56 42 62 28 Q66 24 66 30 M60 44 L52 40 M66 60 Q64 44 70 32 M66 46 L60 42" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`
      ],
      [
        'Ears',
        `<ellipse cx="72" cy="62" rx="10" ry="4" transform="rotate(-35 72 62)" fill="${TAN}"/><ellipse cx="72" cy="62" rx="5" ry="2" transform="rotate(-35 72 62)" fill="#f5b7b1"/>`
      ],
      [
        'Face',
        `<ellipse cx="58" cy="76" rx="6" ry="4" transform="rotate(40 58 76)" fill="${WHITE}"/><circle cx="60" cy="71" r="3" fill="${INK}"/><circle cx="61" cy="70" r="1" fill="${WHITE}"/><path d="M62 67 l3 -3 M59 67 l1 -4" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/><path d="M42 93 q4 3 8 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="54" cy="84" r="3" fill="#f1948a" opacity=".7"/>`
      ]
    ]
  },

  locomotive: {
    name: 'Midnight Special',
    emoji: '🚂',
    about: 'Shines its ever-loving light on me',
    song: 'midnight-special-traditional-american',
    parts: [
      ['Rails', rails],
      [
        'Wheels',
        `<g fill="#c0392b" stroke="#1c1c22" stroke-width="3"><circle cx="88" cy="162" r="18"/><circle cx="128" cy="162" r="18"/><circle cx="46" cy="171" r="10"/><circle cx="164" cy="171" r="10"/></g><g fill="#1c1c22"><circle cx="88" cy="162" r="4"/><circle cx="128" cy="162" r="4"/><circle cx="46" cy="171" r="3"/><circle cx="164" cy="171" r="3"/></g>`
      ],
      [
        'Drive rods',
        '<path d="M80 168 L136 168" stroke="#bdc3c7" stroke-width="5" stroke-linecap="round"/><g fill="#bdc3c7"><circle cx="80" cy="168" r="3.5"/><circle cx="136" cy="168" r="3.5"/></g>'
      ],
      [
        'Boiler',
        `<rect x="40" y="100" width="100" height="44" rx="10" fill="${NAVY}"/><rect x="36" y="100" width="16" height="44" rx="6" fill="#1c2540"/><path d="M68 100 V144 M96 100 V144 M122 100 V144" stroke="${GOLD}" stroke-width="2.5"/><rect x="40" y="140" width="120" height="8" fill="#1c1c22"/>`
      ],
      [
        'Cab',
        `<rect x="136" y="70" width="44" height="78" fill="#22304f"/><rect x="130" y="64" width="56" height="8" rx="2" fill="#1c1c22"/><rect x="146" y="80" width="24" height="22" rx="3" fill="#f9e79f"/><path d="M158 80 V102" stroke="#22304f" stroke-width="2"/>`
      ],
      [
        'Smokestack',
        '<path d="M50 100 L52 76 H64 L66 100Z" fill="#1c1c22"/><rect x="46" y="68" width="24" height="9" rx="2" fill="#1c1c22"/>'
      ],
      [
        'Cowcatcher',
        '<path d="M40 144 L18 176 H48 V144Z" fill="#c0392b"/><path d="M26 176 L40 148 M34 176 L44 148 M42 176 L46 150" stroke="#7b241c" stroke-width="2"/>'
      ],
      [
        'Bell',
        `<path d="M92 100 Q92 88 100 86 Q108 88 108 100Z" fill="${GOLD}"/><rect x="99" y="82" width="2" height="5" fill="${GOLD}"/>`
      ],
      [
        'Headlight',
        '<rect x="30" y="98" width="16" height="18" rx="4" fill="#1c1c22"/><circle cx="36" cy="107" r="6" fill="#fff3b0"/>'
      ],
      [
        'Light beam',
        '<path d="M32 101 L2 84 L2 130 L32 113Z" fill="#fcf3cf" opacity=".8"/><path d="M32 104 L2 98 L2 116 L32 110Z" fill="#fffdf2"/>'
      ],
      [
        'Smoke',
        puff(
          [
            [60, 54, 10],
            [74, 40, 12],
            [96, 28, 13],
            [122, 20, 11]
          ],
          '#d5d8dc',
          '#aab7b8'
        )
      ],
      [
        'Moon and stars',
        `<path d="M170 12 a14 14 0 1 0 12 24 a11 11 0 1 1 -12 -24z" fill="#fdebd0"/>${sparkle(150, 46, 4, WHITE)}${sparkle(192, 56, 3, WHITE)}`
      ]
    ]
  },

  engineer: {
    name: 'Train Engineer',
    emoji: '🛤️',
    about: 'Listen to the jingle, the rumble and the roar',
    song: 'wabash-cannonball-j-a-roff-1882',
    parts: [
      ['Rails', rails],
      ['Boots', boots('#1c1c22', 170)],
      [
        'Striped overalls',
        `<rect x="80" y="130" width="16" height="42" fill="#34495e"/><rect x="104" y="130" width="16" height="42" fill="#34495e"/><path d="M84 130 V172 M88 130 V172 M92 130 V172 M108 130 V172 M112 130 V172 M116 130 V172" stroke="${WHITE}" stroke-width="1.2" opacity=".8"/>`
      ],
      ['Shirt', tunic('#85c1e9', 136, 4)],
      [
        'Bib',
        `<rect x="76" y="116" width="48" height="20" fill="#34495e"/><rect x="84" y="92" width="32" height="28" fill="#34495e"/><path d="M88 92 V136 M92 92 V136 M96 92 V136 M100 92 V136 M104 92 V136 M108 92 V136 M112 92 V136" stroke="${WHITE}" stroke-width="1.2" opacity=".8"/><path d="M84 94 L80 76 M116 94 L120 76" stroke="#34495e" stroke-width="6"/><g fill="${GOLD}"><circle cx="87" cy="95" r="2.5"/><circle cx="113" cy="95" r="2.5"/></g><rect x="104" y="98" width="3" height="12" fill="#f4d03f"/>`
      ],
      [
        'Red bandana',
        `<path d="M84 74 L116 74 L100 90z" fill="#c0392b"/><g fill="${WHITE}"><circle cx="94" cy="78" r="1.4"/><circle cx="106" cy="78" r="1.4"/><circle cx="100" cy="84" r="1.4"/></g>`
      ],
      ['Arms', `${arm('l', 'down', '#85c1e9')}${arm('r', 'out', '#85c1e9')}`],
      ['Head', head()],
      ['Face', faceOf({ mouth: 'grin' })],
      [
        'Striped cap',
        `<path d="M78 46 Q76 26 100 26 Q124 26 122 46Z" fill="#34495e"/><path d="M86 30 V46 M93 27 V46 M100 26 V46 M107 27 V46 M114 30 V46" stroke="${WHITE}" stroke-width="1.5" opacity=".85"/><path d="M78 44 Q100 50 122 44 Q120 52 100 54 Q80 52 78 44Z" fill="#2c3e50"/>`
      ],
      [
        'Oil can',
        ((x: number, y: number) =>
          `<path d="M${x - 10} ${y + 2} H${x + 10} L${x + 7} ${y + 20} H${x - 7}Z" fill="#7f8c8d"/><path d="M${x - 8} ${y + 4} L${x - 26} ${y - 14}" stroke="#7f8c8d" stroke-width="3" stroke-linecap="round"/><rect x="${x - 10}" y="${y + 8}" width="20" height="4" fill="#c0392b"/>`)(
          ...hand('l', 'down')
        )
      ],
      [
        'Signal lantern',
        ((x: number, y: number) =>
          `<path d="M${x - 6} ${y + 2} Q${x} ${y - 8} ${x + 6} ${y + 2}" stroke="${INK}" stroke-width="2" fill="none"/><rect x="${x - 8}" y="${y + 4}" width="16" height="4" fill="#2c3e50"/><rect x="${x - 7}" y="${y + 8}" width="14" height="16" fill="#e74c3c"/><rect x="${x - 3}" y="${y + 12}" width="6" height="8" rx="2" fill="#f9e79f"/><rect x="${x - 8}" y="${y + 24}" width="16" height="4" fill="#2c3e50"/>`)(
          ...hand('r', 'out')
        )
      ]
    ]
  },

  coolCat: {
    name: 'Cool Cat',
    emoji: '🎷',
    about: 'Plays the blues late into the night',
    song: 'st-james-infirmary-blues-traditional-american',
    parts: [
      ['Spotlight', `${shadow}<ellipse cx="100" cy="184" rx="66" ry="9" fill="#f9e79f" opacity=".3"/>`],
      ['Tail', limb('M126 160 Q160 150 156 120 Q154 100 170 96', CAT, CAT_DARK, 10)],
      [
        'Feet',
        `<ellipse cx="84" cy="181" rx="13" ry="6" fill="${CAT}"/><ellipse cx="116" cy="181" rx="13" ry="6" fill="${CAT}"/><path d="M80 180 v3 M86 180 v3 M112 180 v3 M118 180 v3" stroke="${CAT_DARK}" stroke-width="1.5"/>`
      ],
      [
        'Body',
        `<path d="M74 178 Q66 110 100 96 Q134 110 126 178Z" fill="${CAT}"/><ellipse cx="100" cy="150" rx="16" ry="22" fill="#aab7b8"/>`
      ],
      [
        'Vest',
        `<path d="M78 104 L96 104 L94 150 L72 146Z M122 104 L104 104 L106 150 L128 146Z" fill="#2c3e50"/><path d="M80 106 L76 146 M86 106 L83 148 M92 106 L90 150 M120 106 L124 146 M114 106 L117 148 M108 106 L110 150" stroke="${WHITE}" stroke-width=".8" opacity=".6"/>`
      ],
      ['Head', `<circle cx="100" cy="68" r="25" fill="${CAT}"/>`],
      [
        'Ears',
        `<path d="M78 58 L76 32 L96 46Z M122 58 L124 32 L104 46Z" fill="${CAT}"/><path d="M81 52 L80 38 L91 46Z M119 52 L120 38 L109 46Z" fill="#f5b7b1"/>`
      ],
      [
        'Face',
        `<ellipse cx="100" cy="80" rx="13" ry="9" fill="#d5dbdb"/><path d="M96 75 h8 l-4 4z" fill="#e8a39b"/><path d="M96 83 q4 3 4 -1 q0 4 4 1" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M88 80 L70 76 M88 83 L70 86 M112 80 L130 76 M112 83 L130 86" stroke="#d5dbdb" stroke-width="1.4" stroke-linecap="round"/>`
      ],
      [
        'Shades',
        `<rect x="80" y="58" width="18" height="11" rx="5" fill="${INK}"/><rect x="102" y="58" width="18" height="11" rx="5" fill="${INK}"/><path d="M98 62 h4" stroke="${INK}" stroke-width="2.5"/><path d="M84 61 l5 0 M106 61 l5 0" stroke="${WHITE}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`
      ],
      [
        'Porkpie hat',
        `<g transform="rotate(-10 100 44)"><ellipse cx="100" cy="44" rx="24" ry="5" fill="#1c1c22"/><path d="M84 44 L86 30 H114 L116 44Z" fill="#2c2c34"/><rect x="85" y="38" width="30" height="4" fill="#c0392b"/></g>`
      ],
      [
        'Saxophone',
        `<path d="M98 88 Q108 88 110 100 L112 144 Q114 156 126 152 Q132 148 132 130" stroke="${GOLD}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M124 132 L134 112 L146 120 L138 136Z" fill="${GOLD}"/><ellipse cx="140" cy="116" rx="7" ry="3.5" transform="rotate(32 140 116)" fill="#b9770e"/><g fill="#b9770e"><circle cx="111" cy="112" r="2"/><circle cx="111" cy="122" r="2"/><circle cx="112" cy="132" r="2"/></g><rect x="94" y="84" width="7" height="6" rx="2" fill="${INK}"/>${song(146, 84)}`
      ],
      [
        'Paws',
        `${limb('M76 108 L84 128 L106 132', CAT, CAT_DARK, 12)}${handAt(108, 132, CAT)}${limb('M124 108 L124 118 L112 114', CAT, CAT_DARK, 12)}${handAt(110, 114, CAT)}`
      ]
    ]
  }
};
