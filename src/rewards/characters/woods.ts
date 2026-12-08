// The Whispering Woods' companions, one for each song the world plays first, taken from the song's words
// or story.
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
  handAt,
  head,
  limb,
  move,
  puff,
  shadow,
  shoes,
  song,
  tunic,
  tunicStripes,
  type Figure
} from './kit';

const PONY = '#a0652f',
  PONY_DARK = '#7a4a22',
  MANE = '#4a2c14';

export const WOODS: Record<string, Figure> = {
  yankeeDoodle: {
    name: 'Yankee Doodle',
    emoji: '🪶',
    about: 'Stuck a feather in his cap',
    song: 'yankee-doodle-traditional-american-18th-century',
    parts: [
      ['Stage', shadow],
      [
        'Pony legs',
        `<g fill="${PONY_DARK}"><rect x="64" y="146" width="11" height="34" rx="5"/><rect x="80" y="146" width="11" height="34" rx="5"/><rect x="120" y="146" width="11" height="34" rx="5"/><rect x="136" y="146" width="11" height="34" rx="5"/></g><g fill="#2e2622"><rect x="63" y="176" width="13" height="8" rx="3"/><rect x="79" y="176" width="13" height="8" rx="3"/><rect x="119" y="176" width="13" height="8" rx="3"/><rect x="135" y="176" width="13" height="8" rx="3"/></g>`
      ],
      [
        'Pony',
        `<path d="M60 132 Q52 108 48 88 L68 80 Q74 104 86 116 z" fill="${PONY}"/><ellipse cx="104" cy="132" rx="46" ry="22" fill="${PONY}"/>`
      ],
      [
        'Mane and tail',
        `<path d="M60 74 Q76 92 90 116 Q80 114 76 106 Q70 102 69 94 Q62 88 60 74z" fill="${MANE}"/><path d="M146 122 Q172 126 168 168 Q160 158 154 152 Q148 140 146 122z" fill="${MANE}"/>`
      ],
      [
        'Pony’s head',
        `<ellipse cx="42" cy="94" rx="14" ry="21" transform="rotate(40 42 94)" fill="${PONY}"/><ellipse cx="31" cy="107" rx="10" ry="8" transform="rotate(40 31 107)" fill="#c8925a"/><path d="M48 80 L56 62 L60 82z" fill="${PONY}"/><circle cx="45" cy="89" r="2.6" fill="${INK}"/><circle cx="25" cy="107" r="1.6" fill="${INK}"/><path d="M27 114 q4 3 8 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="40" cy="100" r="3" fill="#f1948a" opacity=".7"/>`
      ],
      [
        'Saddle',
        `<path d="M76 112 Q100 104 126 112 L128 138 Q100 144 74 138 z" fill="#c0392b"/><path d="M75 136 Q100 142 127 136" stroke="${GOLD}" stroke-width="3" fill="none"/><path d="M84 110 Q100 104 118 110 L118 118 Q100 114 84 118 z" fill="#5a3618"/>`
      ],
      [
        'Riding boots',
        `<rect x="92" y="104" width="17" height="22" fill="#e3cf9e"/><rect x="92" y="122" width="17" height="22" rx="3" fill="#2c1e14"/><path d="M92 136 h17 v8 h-25 q0 -8 8 -8z" fill="#2c1e14"/><rect x="92" y="122" width="17" height="5" fill="#8b5a2b"/>`
      ],
      [
        'Blue coat',
        `${limb('M84 80 L70 98 L58 98', '#2e4a8b')}${handAt(55, 98)}<path d="M55 98 L30 109" stroke="#5a3618" stroke-width="2.5"/>${limb('M116 80 L134 74 L142 54', '#2e4a8b')}${handAt(143, 50)}<path d="M82 70 L118 70 L124 114 L76 114 z" fill="#2e4a8b"/><path d="M94 72 h12 l2 40 h-16z" fill="#f4ecd8"/><g fill="${GOLD}"><circle cx="100" cy="84" r="2"/><circle cx="100" cy="94" r="2"/><circle cx="100" cy="104" r="2"/></g>`
      ],
      ['Head', head(50, SKIN, 100, 18)],
      ['Face', faceOf({ y: 51, mouth: 'grin' })],
      [
        'Tricorn hat',
        `<path d="M70 38 Q84 18 100 16 Q116 18 130 38 Q116 31 100 40 Q84 31 70 38z" fill="#2c2c34"/><path d="M70 38 Q84 31 100 40 Q116 31 130 38" stroke="${GOLD}" stroke-width="2.5" fill="none"/>`
      ],
      [
        'Feather',
        `<path d="M86 30 Q70 6 46 4 Q58 16 82 34z" fill="${WHITE}" stroke="${EDGE}" stroke-width="1.5"/><path d="M84 31 Q68 11 50 6" stroke="${EDGE}" stroke-width="1.5" fill="none"/>`
      ]
    ]
  },

  buttermilkFly: {
    name: 'Buttermilk Fly',
    emoji: '🪰',
    about: 'Fly’s in the buttermilk, shoo, fly, shoo!',
    song: 'skip-to-my-lou-traditional-american',
    parts: [
      ['Stage', shadow],
      [
        'Buttermilk jug',
        `<path d="M72 186 Q62 160 78 142 H122 Q138 160 128 186 Z" fill="#e8dcc4" stroke="#c8b89a" stroke-width="2"/><rect x="86" y="128" width="28" height="16" rx="3" fill="#e8dcc4" stroke="#c8b89a" stroke-width="2"/><path d="M67 162 Q100 168 133 162" stroke="#5d8aa8" stroke-width="5" fill="none"/><path d="M124 148 Q146 150 136 174" stroke="#c8b89a" stroke-width="6" fill="none"/>`
      ],
      [
        'Buttermilk',
        `<ellipse cx="100" cy="128" rx="15" ry="4" fill="#fffdf5"/><path d="M86 128 h28 v4 q-1 6 -3 0 q-2 8 -5 0 q-3 5 -6 0 q-2 9 -5 0 q-2 5 -4 0 q-2 6 -5 0z" fill="#fffdf5"/><circle cx="78" cy="122" r="2.5" fill="#fffdf5"/><circle cx="124" cy="119" r="2" fill="#fffdf5"/>`
      ],
      [
        'Wings',
        `<g fill="#d6eaf8" opacity=".85" stroke="#a9cce3" stroke-width="2"><ellipse cx="70" cy="76" rx="30" ry="15" transform="rotate(-30 70 76)"/><ellipse cx="130" cy="76" rx="30" ry="15" transform="rotate(30 130 76)"/><ellipse cx="76" cy="100" rx="20" ry="10" transform="rotate(-10 76 100)"/><ellipse cx="124" cy="100" rx="20" ry="10" transform="rotate(10 124 100)"/></g>`
      ],
      [
        'Wing veins',
        '<path d="M96 88 L50 64 M96 92 L56 82 M96 100 L60 100 M104 88 L150 64 M104 92 L144 82 M104 100 L140 100" stroke="#a9cce3" stroke-width="1.5" fill="none"/>'
      ],
      [
        'Legs',
        `<path d="M92 112 L80 120 L82 128 M96 118 L92 128 M108 112 L120 120 L118 128 M104 118 L108 128 M90 98 L76 96 L68 84 M110 98 L124 96 L132 84" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
      ],
      [
        'Tummy',
        '<ellipse cx="100" cy="112" rx="17" ry="15" fill="#3d566e"/><path d="M86 108 q14 6 28 0 M86 118 q14 6 28 0" stroke="#7f9bb5" stroke-width="3" fill="none"/>'
      ],
      ['Chest', '<ellipse cx="100" cy="94" rx="14" ry="10" fill="#2c3e50"/>'],
      ['Head', '<circle cx="100" cy="72" r="18" fill="#3d566e"/>'],
      [
        'Big eyes',
        `<g fill="${WHITE}"><circle cx="91" cy="69" r="8"/><circle cx="109" cy="69" r="8"/></g><g fill="${INK}"><circle cx="92" cy="70" r="4.5"/><circle cx="110" cy="70" r="4.5"/></g><g fill="${WHITE}"><circle cx="94" cy="68" r="1.5"/><circle cx="112" cy="68" r="1.5"/></g>`
      ],
      [
        'Smile',
        `<circle cx="84" cy="80" r="3.5" fill="#f1948a" opacity=".8"/><circle cx="116" cy="80" r="3.5" fill="#f1948a" opacity=".8"/><path d="M95 80 q5 4 10 0" stroke="${WHITE}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
      ],
      [
        'Antennae',
        `<path d="M94 56 Q88 42 80 36 M106 56 Q112 42 120 36" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="80" cy="36" r="3.5" fill="#f39c12"/><circle cx="120" cy="36" r="3.5" fill="#f39c12"/>`
      ]
    ]
  },

  banjoPicker: {
    name: 'Banjo Picker',
    emoji: '🪕',
    about: 'With a banjo on my knee',
    song: 'oh-susanna-stephen-foster-1848',
    parts: [
      ['Stage', shadow],
      ['Boots', boots('#5a3a22', 172)],
      [
        'Trousers',
        '<rect x="80" y="136" width="16" height="38" fill="#4a6fa5"/><rect x="104" y="136" width="16" height="38" fill="#4a6fa5"/>'
      ],
      [
        'Plaid shirt',
        `${tunic('#c0392b', 140, 4)}<path d="M84 76 V140 M100 76 V140 M116 76 V140 M76 96 H124 M75 116 H125" stroke="#7b241c" stroke-width="3"/><path d="M92 76 V140 M108 76 V140 M76 106 H124 M75 128 H125" stroke="#f5b7b1" stroke-width="1.2"/>`
      ],
      [
        'Suspenders',
        `<path d="M86 76 L88 140 M114 76 L112 140" stroke="#3e2723" stroke-width="5"/><circle cx="88" cy="132" r="2" fill="${GOLD}"/><circle cx="112" cy="132" r="2" fill="${GOLD}"/>`
      ],
      [
        'Banjo neck',
        `${limb('M112 116 L46 70', '#6e4420', '#4a2c14', 7)}<rect x="32" y="60" width="16" height="11" rx="2" fill="#4a2c14" transform="rotate(35 40 66)"/><g fill="${WHITE}"><circle cx="33" cy="58" r="2"/><circle cx="40" cy="55" r="2"/><circle cx="31" cy="68" r="2"/></g>`
      ],
      [
        'Banjo',
        `<circle cx="114" cy="118" r="21" fill="#aab4bc"/><circle cx="114" cy="118" r="17" fill="#f8f4ea"/><rect x="108" y="119" width="12" height="3" rx="1" fill="#6e4420"/><path d="M114 121 L116 134" stroke="#7f8c8d" stroke-width="3"/><path d="M118 126 L46 70 M114 128 L42 72 M110 124 L44 66" stroke="#b3b6b7" stroke-width=".8"/>`
      ],
      [
        'Arms',
        `${limb('M78 84 L62 104 L62 88', '#c0392b')}${handAt(62, 82)}${limb('M122 84 L138 104 L124 116', '#c0392b')}${handAt(121, 117)}`
      ],
      ['Head', head()],
      ['Face', faceOf({ mouth: 'grin' })],
      [
        'Straw boater',
        '<ellipse cx="100" cy="38" rx="30" ry="6" fill="#e9c46a"/><rect x="82" y="22" width="36" height="16" rx="2" fill="#f4d58d"/><rect x="82" y="30" width="36" height="6" fill="#c0392b"/><ellipse cx="100" cy="22" rx="18" ry="3" fill="#e9c46a"/>'
      ],
      ['Song', song(150, 62)]
    ]
  },

  boatman: {
    name: 'Boatman',
    emoji: '🚣',
    about: 'Row the boat ashore, hallelujah!',
    song: 'michael-row-the-boat-ashore-traditional-spiritual-1867',
    parts: [
      [
        'River',
        '<path d="M6 172 Q30 166 54 172 T102 172 T150 172 T196 172 Q198 190 100 192 Q2 190 6 172z" fill="#5dade2"/>'
      ],
      [
        'Oars',
        '<path d="M80 112 L14 172 M120 112 L186 172" stroke="#b9770e" stroke-width="5" stroke-linecap="round"/>'
      ],
      ['Sweater', tunic('#2e4a8b', 150, 4)],
      ['Stripes', tunicStripes([88, 104, 120], 7, WHITE, 150, 4)],
      [
        'Rowboat',
        '<path d="M22 134 H178 Q172 168 140 174 H60 Q28 168 22 134z" fill="#c0392b"/><rect x="18" y="130" width="164" height="8" rx="4" fill="#7b241c"/>'
      ],
      ['Boat stripe', `<path d="M30 150 Q100 156 170 150" stroke="${WHITE}" stroke-width="5" fill="none"/>`],
      [
        'Arms',
        `${limb('M78 84 L62 104 L80 112', '#2e4a8b')}${handAt(82, 112)}${limb('M122 84 L138 104 L120 112', '#2e4a8b')}${handAt(118, 112)}`
      ],
      ['Head', head()],
      ['Face', faceOf({ mouth: 'grin' })],
      [
        'Knit cap',
        `<path d="M79 48 Q80 22 100 20 Q120 22 121 48 z" fill="#e67e22"/><path d="M88 24 V44 M100 20 V44 M112 24 V44" stroke="#ca6f1e" stroke-width="2"/><rect x="77" y="40" width="46" height="9" rx="4" fill="#ba4a00"/><circle cx="100" cy="17" r="6" fill="${WHITE}"/>`
      ],
      [
        'Oar blades',
        '<ellipse cx="18" cy="168" rx="13" ry="5" transform="rotate(-42 18 168)" fill="#d68910"/><ellipse cx="182" cy="168" rx="13" ry="5" transform="rotate(42 182 168)" fill="#d68910"/>'
      ],
      [
        'Ripples',
        `<path d="M4 184 q8 -4 16 0 M168 186 q8 -4 16 0 M76 186 q10 -4 20 0 M108 182 q10 -4 20 0" stroke="${WHITE}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".85"/>`
      ]
    ]
  },

  flagBearer: {
    name: 'Flag Bearer',
    emoji: '🚩',
    about: 'Let freedom ring!',
    song: 'my-country-tis-of-thee-traditional-melody-god-save-the-king-1744',
    parts: [
      ['Stage', shadow],
      [
        'Buckled shoes',
        `${shoes('#1c1c22')}<rect x="80" y="176" width="8" height="5" fill="${GOLD}"/><rect x="112" y="176" width="8" height="5" fill="${GOLD}"/>`
      ],
      [
        'Stockings',
        '<rect x="80" y="148" width="16" height="28" fill="#fdfefe"/><rect x="104" y="148" width="16" height="28" fill="#fdfefe"/>'
      ],
      [
        'Breeches',
        '<rect x="80" y="134" width="16" height="18" fill="#e3cf9e"/><rect x="104" y="134" width="16" height="18" fill="#e3cf9e"/>'
      ],
      [
        'Blue jacket',
        `${tunic('#1f3a93', 140, 4)}<rect x="74" y="132" width="52" height="8" fill="#c0392b"/><g fill="${GOLD}"><circle cx="92" cy="86" r="2"/><circle cx="108" cy="86" r="2"/><circle cx="92" cy="126" r="2"/><circle cx="108" cy="126" r="2"/></g>`
      ],
      [
        'Cross belts',
        `<path d="M78 78 L122 136 M122 78 L78 136" stroke="${WHITE}" stroke-width="6"/><circle cx="100" cy="107" r="5" fill="${GOLD}"/>`
      ],
      [
        'Flagpole',
        `<path d="M140 14 V186" stroke="#8b5a2b" stroke-width="4"/><circle cx="140" cy="10" r="4" fill="${GOLD}"/>`
      ],
      [
        'Arms',
        `${limb('M76 84 L84 112 L132 120', '#1f3a93')}${handAt(136, 120)}${limb('M124 84 L146 102 L141 86', '#1f3a93')}${handAt(140, 80)}`
      ],
      ['Head', head()],
      ['Face', faceOf({ mouth: 'grin' })],
      [
        'Shako',
        `<path d="M84 42 L86 14 H114 L116 42z" fill="#1c2833"/><rect x="85" y="14" width="30" height="4" fill="${GOLD}"/><circle cx="100" cy="29" r="5" fill="${GOLD}"/><path d="M82 40 H118 Q114 48 100 48 Q86 48 82 40z" fill="#0b0f14"/><ellipse cx="100" cy="9" rx="5" ry="8" fill="#c0392b"/>`
      ],
      [
        'Flag',
        [0, 1, 2, 3, 4, 5, 6]
          .map(
            (i) =>
              `<path d="M142 ${18 + i * 5} q13.5 -5 27 0 t27 0" stroke="${i % 2 ? WHITE : '#c0392b'}" stroke-width="5.2" fill="none"/>`
          )
          .join('') +
          `<path d="M142 15.4 Q154 11 166 13.8 V33.8 Q154 31 142 35.4 Z" fill="#1f3a93"/><g fill="${WHITE}">${[0, 1, 2]
            .flatMap((r) => [0, 1, 2].map((c) => `<circle cx="${146 + c * 7}" cy="${18.5 + r * 6}" r="1.3"/>`))
            .join('')}</g>`
      ]
    ]
  },

  cowboy: {
    name: 'Cowboy',
    emoji: '🤠',
    about: 'Come and sit by my side',
    song: 'red-river-valley-traditional-american',
    parts: [
      [
        'Valley',
        '<ellipse cx="100" cy="184" rx="80" ry="10" fill="#8bb85a"/><path d="M28 186 Q60 180 90 186 T150 186 T176 183" stroke="#b03a2e" stroke-width="3" fill="none"/>'
      ],
      [
        'Boots and spurs',
        `${boots('#8b4513', 162)}<path d="M80 168 h12 M108 168 h12" stroke="#d4a259" stroke-width="2"/><g fill="#bdc3c7"><circle cx="72" cy="180" r="4"/><circle cx="128" cy="180" r="4"/></g>`
      ],
      [
        'Jeans',
        '<rect x="80" y="134" width="16" height="30" fill="#3b5b8c"/><rect x="104" y="134" width="16" height="30" fill="#3b5b8c"/>'
      ],
      ['Shirt', tunic('#85c1e9', 138, 4)],
      [
        'Vest',
        '<path d="M76 76 L94 76 L92 136 L72 136z" fill="#8b5a2b"/><path d="M106 76 L124 76 L128 136 L108 136z" fill="#8b5a2b"/>'
      ],
      [
        'Belt buckle',
        `<rect x="72" y="128" width="56" height="7" fill="#5a3618"/><ellipse cx="100" cy="131" rx="8" ry="6" fill="${GOLD}" stroke="#b9770e" stroke-width="1.5"/>`
      ],
      [
        'Bandana',
        `<path d="M86 74 L114 74 L100 92z" fill="#c0392b"/><g fill="${WHITE}"><circle cx="96" cy="79" r="1.4"/><circle cx="104" cy="79" r="1.4"/><circle cx="100" cy="85" r="1.4"/></g>`
      ],
      ['Arms', `${arm('l', 'hip', '#85c1e9')}${arm('r', 'out', '#85c1e9')}`],
      ['Head', head()],
      ['Face', faceOf({ mouth: 'grin' })],
      [
        'Cowboy hat',
        '<path d="M78 44 Q76 18 90 16 Q100 22 110 16 Q124 18 122 44z" fill="#c8a165"/><path d="M78 39 h44" stroke="#6e4b2a" stroke-width="4"/><path d="M56 34 Q64 46 100 46 Q136 46 144 34 Q142 52 100 52 Q58 52 56 34z" fill="#b07d48"/>'
      ],
      [
        'Lasso',
        '<ellipse cx="172" cy="60" rx="20" ry="26" stroke="#d4a259" stroke-width="4" fill="none"/><path d="M168 92 Q186 120 170 150 Q160 166 176 178" stroke="#d4a259" stroke-width="4" fill="none" stroke-linecap="round"/>'
      ]
    ]
  },

  prospector: {
    name: 'Prospector',
    emoji: '⛏️',
    about: 'In a cavern, in a canyon, excavating for a mine',
    song: 'oh-my-darling-clementine-traditional-1884',
    parts: [
      [
        'Canyon',
        '<ellipse cx="100" cy="184" rx="86" ry="10" fill="#d68a4c"/><path d="M14 184 Q20 166 36 170 Q44 176 46 186z" fill="#a04000"/>'
      ],
      [
        'Mule',
        `<g fill="#6f5f50"><rect x="124" y="136" width="9" height="44" rx="4"/><rect x="136" y="136" width="9" height="44" rx="4"/><rect x="160" y="136" width="9" height="44" rx="4"/><rect x="172" y="136" width="9" height="44" rx="4"/></g><ellipse cx="150" cy="124" rx="34" ry="20" fill="#8d7b6a"/><path d="M168 118 Q174 100 172 84 L188 84 Q188 104 182 120z" fill="#8d7b6a"/><rect x="134" y="94" width="30" height="18" rx="4" fill="#a0522d"/><path d="M149 94 V112" stroke="#5a3618" stroke-width="3"/><g fill="#8d7b6a"><ellipse cx="172" cy="62" rx="4.5" ry="13" transform="rotate(-15 172 62)"/><ellipse cx="186" cy="62" rx="4.5" ry="13" transform="rotate(15 186 62)"/></g><ellipse cx="180" cy="82" rx="11" ry="17" transform="rotate(-15 180 82)" fill="#8d7b6a"/><ellipse cx="184" cy="96" rx="8" ry="7" fill="#b8a898"/><circle cx="177" cy="78" r="2.4" fill="${INK}"/><circle cx="188" cy="97" r="1.4" fill="${INK}"/><path d="M180 102 q4 2 7 -1" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`
      ],
      ['Boots', move(-16, boots('#3e2723', 170))],
      [
        'Patched trousers',
        move(
          -16,
          '<rect x="80" y="134" width="16" height="38" fill="#7d6650"/><rect x="104" y="134" width="16" height="38" fill="#7d6650"/><rect x="106" y="150" width="11" height="10" fill="#b0a08a"/><path d="M106 150 h11 v10 h-11z" stroke="#5d4c3b" stroke-width="1" stroke-dasharray="2 2" fill="none"/>'
        )
      ],
      [
        'Red shirt',
        move(
          -16,
          `${tunic('#c0392b', 138, 4)}<path d="M100 76 V120" stroke="#922b21" stroke-width="2"/><g fill="${WHITE}"><circle cx="100" cy="86" r="1.6"/><circle cx="100" cy="98" r="1.6"/><circle cx="100" cy="110" r="1.6"/></g>`
        )
      ],
      ['Suspenders', move(-16, '<path d="M86 76 L88 138 M114 76 L112 138" stroke="#3e2723" stroke-width="5"/>')],
      ['Arms', move(-16, arms('front', 'front', '#c0392b'))],
      ['Head', move(-16, head())],
      ['Face', move(-16, faceOf())],
      [
        'Bushy beard',
        move(
          -16,
          `${puff(
            [
              [86, 70, 7],
              [93, 77, 9],
              [107, 77, 9],
              [114, 70, 7],
              [100, 82, 9]
            ],
            '#e5e7e9',
            '#b3b6b7'
          )}<path d="M88 66 Q94 62 100 65 Q106 62 112 66 Q106 69 100 68 Q94 69 88 66z" fill="#d5d8dc"/><path d="M96 74 q4 3 8 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`
        )
      ],
      [
        'Floppy hat',
        move(
          -16,
          '<path d="M80 42 Q78 20 98 18 Q112 16 120 30 Q124 36 120 42z" fill="#8d6e63"/><path d="M96 20 Q102 28 100 36" stroke="#6d4c41" stroke-width="2" fill="none"/><path d="M64 44 Q100 34 136 46 Q138 50 132 50 Q100 42 68 50 Q62 48 64 44z" fill="#6d4c41"/>'
        )
      ],
      [
        'Gold pan',
        move(
          -16,
          `<ellipse cx="100" cy="120" rx="25" ry="8" fill="#7f8c8d"/><ellipse cx="100" cy="119" rx="19" ry="5" fill="#95a5a6"/><g fill="${GOLD}"><circle cx="94" cy="119" r="2.5"/><circle cx="102" cy="118" r="2"/><circle cx="108" cy="120" r="2.4"/></g><path d="M104 108 l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2z" fill="#fff3b0"/>`
        )
      ]
    ]
  },

  bagpiper: {
    name: 'Bagpiper',
    emoji: '🎵',
    about: 'For auld lang syne!',
    song: 'auld-lang-syne-robert-burns-1788-traditional-melody',
    parts: [
      ['Stage', shadow],
      [
        'Brogues and hose',
        `<rect x="82" y="150" width="14" height="10" fill="${SKIN}"/><rect x="104" y="150" width="14" height="10" fill="${SKIN}"/><rect x="81" y="158" width="16" height="20" fill="#ecf0f1"/><rect x="103" y="158" width="16" height="20" fill="#ecf0f1"/><path d="M84 160 l-4 6 M116 160 l4 6" stroke="#c0392b" stroke-width="3"/>${shoes('#1c1c22')}`
      ],
      [
        'Kilt',
        '<path d="M74 116 H126 L132 152 H68z" fill="#1e6b52"/><path d="M82 116 L80 152 M94 116 V152 M106 116 V152 M118 116 L120 152 M72 128 H128 M70 142 H130" stroke="#0b3d2e" stroke-width="4"/><path d="M88 116 V152 M112 116 V152 M71 135 H129" stroke="#c0392b" stroke-width="1.5"/>'
      ],
      [
        'Sporran',
        `<path d="M92 120 H108 V134 Q100 142 92 134Z" fill="#ecf0f1" stroke="#b3b6b7" stroke-width="1.5"/><rect x="91" y="118" width="18" height="4" fill="#bdc3c7"/><path d="M96 130 v8 M100 131 v9 M104 130 v8" stroke="${INK}" stroke-width="2"/>`
      ],
      [
        'Jacket',
        '<path d="M76 76 L124 76 L126 118 L74 118 z" fill="#1c2833"/><g fill="#bdc3c7"><circle cx="94" cy="92" r="2"/><circle cx="94" cy="104" r="2"/><circle cx="106" cy="92" r="2"/><circle cx="106" cy="104" r="2"/></g>'
      ],
      [
        'Bag',
        '<ellipse cx="134" cy="100" rx="18" ry="13" transform="rotate(-25 134 100)" fill="#a93226"/><path d="M122 92 L142 112 M130 88 L148 104 M120 104 L140 92" stroke="#641e16" stroke-width="2.5"/>'
      ],
      [
        'Drones',
        `<path d="M130 92 L138 22 M138 94 L154 30 M144 98 L170 40" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><g fill="#f4ecd8"><circle cx="138" cy="22" r="3.5"/><circle cx="154" cy="30" r="3.5"/><circle cx="170" cy="40" r="3.5"/><circle cx="134" cy="56" r="3"/><circle cx="146" cy="62" r="3"/><circle cx="157" cy="69" r="3"/></g><path d="M136 40 Q146 50 152 38 Q160 52 166 48" stroke="#c0392b" stroke-width="2" fill="none"/>`
      ],
      [
        'Chanter',
        `<path d="M114 104 L108 150" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="108" cy="151" r="4" fill="#f4ecd8"/><path d="M124 90 L102 68" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`
      ],
      [
        'Arms',
        `${limb('M76 84 L72 112 L106 136', '#1c2833')}${handAt(109, 137)}${limb('M124 84 L142 100 L114 112', '#1c2833')}${handAt(112, 113)}`
      ],
      ['Head', head()],
      ['Face', faceOf({ mouth: 'o', closed: true })],
      [
        'Tam o’ shanter',
        `<ellipse cx="100" cy="38" rx="27" ry="9" transform="rotate(-8 100 38)" fill="#1e6b52"/><path d="M78 44 Q100 50 122 42" stroke="#c0392b" stroke-width="4" stroke-dasharray="4 3" fill="none"/><circle cx="102" cy="27" r="5.5" fill="#c0392b"/>`
      ]
    ]
  }
};
