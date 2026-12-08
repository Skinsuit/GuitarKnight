// Frostfjord's companions, one for each song the world plays first, taken from the song's words or story.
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
  hand,
  handAt,
  head,
  limb,
  puff,
  shadow,
  shoes,
  sparkle,
  starPath,
  tunic,
  type Figure
} from './kit';

const DEER = '#9c6b43',
  DEER_DARK = '#7b5236',
  HOLLY = '#1e8449',
  BERRY = '#c0392b';

/** A holly leaf centered at (x, y), turned by `rot` degrees. */
const leaf = (x: number, y: number, rot = 0, s = 1) =>
  `<path d="M-9 0 Q-7 -4 -4 -2 Q-2 -6 0 -3 Q2 -6 4 -2 Q7 -4 9 0 Q7 4 4 2 Q2 6 0 3 Q-2 6 -4 2 Q-7 4 -9 0z" fill="${HOLLY}" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"/>`;
const berries = (x: number, y: number) =>
  `<g fill="${BERRY}"><circle cx="${x - 2.5}" cy="${y}" r="2.6"/><circle cx="${x + 2.5}" cy="${y}" r="2.6"/><circle cx="${x}" cy="${y - 3.5}" r="2.6"/></g>`;

/** A handbell held up with its mouth to the sky, the handle in a hand at (x, y). */
const handbell = (x: number, y: number) =>
  `<rect x="${x - 2.5}" y="${y - 6}" width="5" height="14" rx="2" fill="#8b4513"/><path d="M${x - 4} ${y - 6} Q${x - 6} ${y - 14} ${x - 12} ${y - 24} H${x + 12} Q${x + 6} ${y - 14} ${x + 4} ${y - 6}Z" fill="${GOLD}" stroke="#b9770e" stroke-width="1.5"/><ellipse cx="${x}" cy="${y - 24}" rx="12" ry="3" fill="#d4ac0d"/>`;

export const FROSTFJORD: Record<string, Figure> = {
  reindeer: {
    name: 'Sleigh Reindeer',
    emoji: '🦌',
    about: 'Jingle all the way!',
    song: 'jingle-bells-james-lord-pierpont-1857',
    parts: [
      [
        'Snow',
        `<ellipse cx="100" cy="184" rx="86" ry="10" fill="#ecf0f1"/>${sparkle(30, 178, 4, WHITE)}${sparkle(172, 186, 4, WHITE)}`
      ],
      [
        'Back legs',
        `<g fill="${DEER_DARK}"><rect x="134" y="134" width="10" height="44" rx="5"/><rect x="148" y="132" width="10" height="44" rx="5"/></g><g fill="#2e2622"><rect x="133" y="174" width="12" height="7" rx="3"/><rect x="147" y="172" width="12" height="7" rx="3"/></g>`
      ],
      [
        'Front legs',
        `<g fill="${DEER}"><rect x="76" y="134" width="10" height="46" rx="5"/><rect x="90" y="134" width="10" height="46" rx="5"/></g><g fill="#2e2622"><rect x="75" y="176" width="12" height="7" rx="3"/><rect x="89" y="176" width="12" height="7" rx="3"/></g>`
      ],
      [
        'Body',
        `<ellipse cx="114" cy="122" rx="46" ry="22" fill="${DEER}"/><ellipse cx="114" cy="134" rx="32" ry="8" fill="#c8a27c"/>`
      ],
      ['Tail', puff([[160, 112, 7]])],
      [
        'Sleigh blanket',
        `<path d="M96 104 Q118 96 140 104 L142 128 Q118 134 94 128Z" fill="${BERRY}"/><path d="M94 126 Q118 132 142 126" stroke="${GOLD}" stroke-width="3" fill="none"/><g fill="${GOLD}"><circle cx="98" cy="132" r="2.5"/><circle cx="118" cy="134" r="2.5"/><circle cx="138" cy="132" r="2.5"/></g>`
      ],
      [
        'Head',
        `<path d="M72 124 Q62 100 58 84 L78 78 Q82 98 94 112Z" fill="${DEER}"/><ellipse cx="56" cy="76" rx="15" ry="20" transform="rotate(40 56 76)" fill="${DEER}"/><ellipse cx="45" cy="88" rx="10" ry="8" transform="rotate(40 45 88)" fill="#d7b899"/>`
      ],
      [
        'Ears',
        `<ellipse cx="74" cy="62" rx="11" ry="5" transform="rotate(-30 74 62)" fill="${DEER}"/><ellipse cx="74" cy="62" rx="6" ry="2.5" transform="rotate(-30 74 62)" fill="#f5b7b1"/>`
      ],
      [
        'Antlers',
        '<path d="M58 60 Q54 40 62 22 M60 42 Q48 36 44 26 M60 32 Q68 24 78 24 M66 60 Q76 44 90 36 M80 42 Q86 30 84 20 M86 38 Q98 36 102 28" stroke="#8b6b4a" stroke-width="5" fill="none" stroke-linecap="round"/>'
      ],
      [
        'Face',
        `<circle cx="60" cy="74" r="2.6" fill="${INK}"/><circle cx="61" cy="73" r=".9" fill="${WHITE}"/><circle cx="37" cy="92" r="4" fill="#2e2622"/><path d="M40 98 q4 3 8 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="54" cy="86" r="3" fill="#f1948a" opacity=".7"/>`
      ],
      [
        'Harness',
        `<path d="M64 98 Q80 118 98 108" stroke="${BERRY}" stroke-width="7" fill="none" stroke-linecap="round"/>`
      ],
      [
        'Jingle bells',
        [
          [68, 106],
          [79, 113],
          [91, 113]
        ]
          .map(
            ([x, y]) =>
              `<circle cx="${x}" cy="${y}" r="5" fill="${GOLD}" stroke="#b9770e" stroke-width="1.2"/><path d="M${x - 3} ${y + 1} h6" stroke="#7d6608" stroke-width="1.5"/>`
          )
          .join('')
      ]
    ]
  },

  hollySprite: {
    name: 'Holly Sprite',
    emoji: '🧚',
    about: 'Fa la la la la, la la la la!',
    song: 'deck-the-halls-traditional-welsh-16th-century',
    parts: [
      ['Stage', `${shadow}${leaf(160, 184, -20)}${leaf(172, 182, 30)}${berries(166, 182)}`],
      [
        'Curly shoes',
        `<path d="M76 178 H96 V186 H70 Q62 186 64 176 Q68 180 76 178Z M104 178 H124 Q132 180 136 176 Q138 186 130 186 H104Z" fill="${HOLLY}"/><circle cx="64" cy="175" r="2.5" fill="${GOLD}"/><circle cx="136" cy="175" r="2.5" fill="${GOLD}"/>`
      ],
      [
        'Striped tights',
        `<rect x="84" y="140" width="12" height="38" fill="${WHITE}"/><rect x="104" y="140" width="12" height="38" fill="${WHITE}"/><path d="M84 148 h12 M84 158 h12 M84 168 h12 M104 148 h12 M104 158 h12 M104 168 h12" stroke="${BERRY}" stroke-width="5"/>`
      ],
      [
        'Leaf skirt',
        `<path d="M72 118 H128 L134 132 L128 136 L132 146 L120 144 L116 152 L108 146 L100 154 L92 146 L84 152 L80 144 L68 146 L72 136 L66 132Z" fill="${HOLLY}"/>`
      ],
      [
        'Tunic',
        `${tunic('#27ae60', 122, 2)}<g fill="${GOLD}"><circle cx="100" cy="90" r="2"/><circle cx="100" cy="102" r="2"/><circle cx="100" cy="114" r="2"/></g>`
      ],
      ['Arms', arms('out', 'out', '#27ae60')],
      ['Head', head()],
      [
        'Pointed ears',
        `<path d="M82 54 L66 44 L82 64Z M118 54 L134 44 L118 64Z" fill="${SKIN}"/><path d="M80 56 L72 50 L80 61Z M120 56 L128 50 L120 61Z" fill="#f1948a" opacity=".6"/>`
      ],
      ['Face', faceOf({ mouth: 'grin' })],
      [
        'Hair',
        '<path d="M80 54 Q80 34 100 34 Q120 34 120 54 Q114 46 108 48 Q104 42 100 46 Q94 42 90 48 Q84 46 80 54Z" fill="#d35400"/>'
      ],
      ['Berry cap', `${leaf(86, 38, -30, 1.3)}${leaf(100, 32, 0, 1.4)}${leaf(114, 38, 30, 1.3)}${berries(100, 30)}`],
      [
        'Garland',
        `<path d="M31 91 Q100 152 169 91" stroke="${HOLLY}" stroke-width="7" fill="none" stroke-linecap="round"/>${leaf(50, 108, 40)}${leaf(76, 120, 20)}${leaf(124, 120, -20)}${leaf(150, 108, -40)}${berries(63, 116)}${berries(100, 124)}${berries(137, 116)}`
      ]
    ]
  },

  nightShepherd: {
    name: 'Night Shepherd',
    emoji: '🌟',
    about: 'All is calm, all is bright',
    song: 'silent-night-franz-xaver-gruber-1818',
    parts: [
      [
        'Hillside',
        '<path d="M10 186 Q20 172 60 172 Q100 168 140 172 Q180 172 190 186 Q100 196 10 186Z" fill="#3c6e47"/>'
      ],
      [
        'Sandals',
        `<ellipse cx="86" cy="182" rx="11" ry="5" fill="${SKIN}"/><ellipse cx="114" cy="182" rx="11" ry="5" fill="${SKIN}"/><path d="M78 180 h16 M106 180 h16 M86 178 v6 M114 178 v6" stroke="#8b5a2b" stroke-width="2.5"/>`
      ],
      ['Robe', gown('#d5c4a1', 180, 34)],
      [
        'Sash',
        '<rect x="78" y="110" width="44" height="7" fill="#a93226"/><path d="M78 112 h44" stroke="#2e86c1" stroke-width="1.5"/><path d="M108 116 l2 14 M112 116 l4 12" stroke="#a93226" stroke-width="3"/>'
      ],
      ['Cloak', '<path d="M76 76 L58 176 H72 L84 82Z M124 76 L142 176 H128 L116 82Z" fill="#7b5e3b"/>'],
      [
        'Crook',
        '<path d="M158 186 V40 Q158 22 144 22 Q132 22 134 34" stroke="#8b5a2b" stroke-width="5" fill="none" stroke-linecap="round"/>'
      ],
      ['Arms', `${arm('l', 'wave', '#d5c4a1')}${limb('M124 84 L146 104 L156 96', '#d5c4a1')}${handAt(158, 94)}`],
      ['Head', head()],
      ['Face', faceOf({ mouth: 'small', closed: true })],
      [
        'Head cloth',
        '<path d="M76 60 Q74 32 100 30 Q126 32 124 60 L130 84 L118 80 Q116 50 100 46 Q84 50 82 80 L70 84Z" fill="#ecf0f1"/><path d="M73 72 L80 70 M126 70 L120 72 M92 32 Q90 40 88 48 M108 32 Q110 40 112 48" stroke="#5dade2" stroke-width="2.5"/>'
      ],
      ['Headband', '<path d="M78 46 Q100 38 122 46" stroke="#8b5a2b" stroke-width="4" fill="none"/>'],
      [
        'Star',
        `<path d="M34 2 V42 M14 22 H54" stroke="#fdebd0" stroke-width="1.5" opacity=".7"/>${sparkle(34, 22, 13, '#fdebd0')}${sparkle(34, 22, 6, WHITE)}`
      ]
    ]
  },

  puddingCook: {
    name: 'Figgy Pudding Cook',
    emoji: '🍮',
    about: 'Now bring us some figgy pudding!',
    song: 'we-wish-you-a-merry-christmas-traditional-english',
    parts: [
      ['Kitchen floor', `${shadow}<path d="M58 188 h16 M92 190 h16 M126 188 h16" stroke="#a6acaf" stroke-width="2"/>`],
      ['Shoes', shoes('#2c1e14')],
      ['Green dress', gown('#1e6b52', 182, 40)],
      [
        'Apron',
        `<path d="M80 98 H120 L126 176 H74Z" fill="${WHITE}"/><rect x="88" y="78" width="24" height="22" fill="${WHITE}"/><path d="M88 80 L82 76 M112 80 L118 76" stroke="${WHITE}" stroke-width="4"/>${puff(
          [76, 86, 96, 106, 116, 124].map((x) => [x, 177, 4] as [number, number, number]),
          WHITE,
          '#d5dbdb'
        )}`
      ],
      ['Arms', arms('front', 'front', '#1e6b52')],
      ['Head', head()],
      ['Face', faceOf({ mouth: 'grin' })],
      [
        'Curls',
        `<g fill="#a04000">${[
          [79, 52],
          [78, 60],
          [121, 52],
          [122, 60],
          [86, 44],
          [114, 44]
        ]
          .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`)
          .join('')}</g>`
      ],
      [
        'Mob cap',
        `${puff([
          [86, 36, 10],
          [100, 30, 13],
          [114, 36, 10]
        ])}<path d="M78 42 Q100 34 122 42" stroke="#f4d03f" stroke-width="3" fill="none"/><path d="M120 42 l8 -4 v8z" fill="#f4d03f"/>`
      ],
      ['Platter', `<ellipse cx="100" cy="118" rx="31" ry="7" fill="${WHITE}" stroke="#5dade2" stroke-width="2.5"/>`],
      [
        'Figgy pudding',
        `<path d="M78 117 Q76 88 100 88 Q124 88 122 117Z" fill="#5d3a1a"/><g fill="#2e1b0e"><circle cx="88" cy="106" r="2"/><circle cx="104" cy="110" r="2"/><circle cx="114" cy="102" r="2"/><circle cx="96" cy="98" r="1.6"/></g><path d="M84 96 Q100 84 116 96 Q114 102 110 98 Q106 104 102 98 Q96 104 92 98 Q88 102 84 96Z" fill="#fdf2e9"/>`
      ],
      ['Holly', `${leaf(94, 86, -20)}${leaf(106, 86, 20)}${berries(100, 86)}`]
    ]
  },

  bellRinger: {
    name: 'Bell Ringer',
    emoji: '🔔',
    about: 'Rings out joy to the world',
    song: 'joy-to-the-world-lowell-mason-1839-after-handel-isaac-watts-1719',
    parts: [
      ['Snowy step', `${shadow}${sparkle(40, 186, 4, WHITE)}${sparkle(162, 184, 4, WHITE)}`],
      ['Boots', boots('#1c1c22', 168)],
      ['Red coat', tunic('#c0392b', 164, 12)],
      [
        'Fur trim',
        puff([
          [68, 164, 5],
          [80, 166, 5],
          [92, 166, 5],
          [108, 166, 5],
          [120, 166, 5],
          [132, 164, 5],
          [100, 100, 4],
          [100, 112, 4],
          [100, 124, 4],
          [100, 136, 4],
          [100, 148, 4]
        ])
      ],
      [
        'Scarf',
        '<path d="M80 72 Q100 84 120 72 L120 82 Q100 94 80 82Z" fill="#27ae60"/><path d="M110 84 L116 118 L106 118 L104 86Z" fill="#27ae60"/><path d="M90 78 v8 M100 80 v8 M110 78 v8 M107 96 h8 M108 106 h8" stroke="#fdfefe" stroke-width="3"/><path d="M106 118 v4 M110 118 v4 M114 118 v4" stroke="#27ae60" stroke-width="2"/>'
      ],
      ['Arms', `${arm('l', 'up', '#c0392b', WHITE)}${arm('r', 'up', '#c0392b', WHITE)}`],
      ['Head', head()],
      [
        'Hair',
        '<path d="M80 54 Q80 34 100 34 Q120 34 120 54 Q114 44 106 46 Q100 40 94 46 Q86 44 80 54Z" fill="#6e3b1f"/>'
      ],
      ['Face', faceOf({ mouth: 'grin' })],
      [
        'Earmuffs',
        '<path d="M80 54 Q80 30 100 30 Q120 30 120 54" stroke="#8e44ad" stroke-width="4" fill="none"/><circle cx="79" cy="58" r="8" fill="#d2b4de"/><circle cx="121" cy="58" r="8" fill="#d2b4de"/>'
      ],
      ['Handbells', ((l, r) => handbell(l[0], l[1] - 4) + handbell(r[0], r[1] - 4))(hand('l', 'up'), hand('r', 'up'))],
      [
        'Ringing',
        `<path d="M20 18 q-6 6 0 12 M14 14 q-9 10 0 20 M180 18 q6 6 0 12 M186 14 q9 10 0 20" stroke="${GOLD}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
      ]
    ]
  },

  christmasTree: {
    name: 'Christmas Tree',
    emoji: '🎄',
    about: 'How lovely are your branches!',
    song: 'o-christmas-tree-traditional-german-melody-ernst-ansch-tz-1824',
    parts: [
      ['Snow', `<ellipse cx="100" cy="184" rx="80" ry="10" fill="#ecf0f1"/>${sparkle(36, 180, 4, WHITE)}`],
      [
        'Trunk legs',
        '<rect x="86" y="152" width="10" height="26" fill="#6e4420"/><rect x="104" y="152" width="10" height="26" fill="#6e4420"/>'
      ],
      [
        'Boots',
        `<path d="M78 174 H98 V186 H74 Q72 178 78 174Z M102 174 H122 Q128 178 126 186 H102Z" fill="${BERRY}"/>`
      ],
      [
        'Bottom boughs',
        '<path d="M100 96 L152 156 Q140 164 126 158 Q112 166 100 158 Q88 166 74 158 Q60 164 48 156Z" fill="#1e8449"/>'
      ],
      [
        'Middle boughs',
        '<path d="M100 62 L142 122 Q132 130 118 124 Q108 130 100 124 Q92 130 82 124 Q68 130 58 122Z" fill="#239b56"/>'
      ],
      ['Top boughs', '<path d="M100 28 L132 88 Q120 96 108 90 Q100 96 92 90 Q80 96 68 88Z" fill="#27ae60"/>'],
      [
        'Branch arms',
        `<path d="M60 118 L34 98 M44 106 L38 96 M40 102 L30 104 M140 118 L166 94 M156 104 L162 94 M160 100 L170 102" stroke="#1e8449" stroke-width="6" stroke-linecap="round"/>`
      ],
      ['Face', faceOf({ y: 102, mouth: 'grin' })],
      [
        'Garland',
        `<path d="M76 70 Q100 82 122 66 M58 142 Q100 160 144 138" stroke="${GOLD}" stroke-width="4" fill="none" stroke-dasharray="6 3"/>`
      ],
      [
        'Ornaments',
        [
          [82, 80, BERRY],
          [114, 76, '#3498db'],
          [70, 134, '#9b59b6'],
          [130, 132, BERRY],
          [100, 146, '#3498db'],
          [86, 150, GOLD],
          [120, 152, '#9b59b6']
        ]
          .map(
            ([x, y, c]) =>
              `<circle cx="${x}" cy="${y}" r="4.5" fill="${c}"/><circle cx="${Number(x) - 1.5}" cy="${Number(y) - 1.5}" r="1.3" fill="${WHITE}"/>`
          )
          .join('')
      ],
      [
        'Lights',
        [
          [96, 56],
          [106, 48],
          [74, 116],
          [128, 112],
          [62, 150],
          [138, 150],
          [90, 92]
        ]
          .map(
            ([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${['#f9e79f', '#aed6f1', '#f5b7b1'][i % 3]}"/>`
          )
          .join('')
      ],
      [
        'Star',
        `<path d="${starPath(100, 22, 14, 6)}" fill="${GOLD}" stroke="#d4ac0d" stroke-width="2" stroke-linejoin="round"/>`
      ]
    ]
  }
};
