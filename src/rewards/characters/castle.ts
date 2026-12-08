// The Knight's Castle's companions, one for each song the world plays first, taken from the song's words
// or story.
import {
  GOLD,
  INK,
  SKIN,
  WHITE,
  arm,
  faceOf,
  gown,
  handAt,
  head,
  limb,
  puff,
  shadow,
  shoes,
  song,
  sparkle,
  tunic,
  type Figure
} from './kit';

const BRASS = '#f2c14e',
  BRASS_EDGE = '#c99a2e',
  GOAT = '#f4f1e8',
  GOAT_EDGE = '#cfc9b8';

/** Draws the same thing twice, small: once on the left and once mirrored on the right, like twins copying each other. */
const twin = (s: string) =>
  `<g transform="translate(56 188) scale(.72) translate(-100 -188)">${s}</g><g transform="translate(144 188) scale(-.72 .72) translate(-100 -188)">${s}</g>`;

export const CASTLE: Record<string, Figure> = {
  saint: {
    name: 'Marching Saint',
    emoji: '😇',
    about: 'Oh, when the saints go marching in!',
    song: 'when-the-saints-go-marching-in-traditional-spiritual',
    parts: [
      ['Stage', shadow],
      [
        'Sandals',
        `<rect x="112" y="164" width="9" height="10" fill="${SKIN}"/><ellipse cx="88" cy="182" rx="11" ry="5" fill="${SKIN}"/><ellipse cx="120" cy="174" rx="11" ry="5" transform="rotate(-15 120 174)" fill="${SKIN}"/><path d="M80 180 h16 M112 174 l14 -4 M88 178 v6 M118 170 l1 6" stroke="#8b5a2b" stroke-width="2.5"/>`
      ],
      [
        'Robe',
        `${gown(WHITE, 168, 30)}<path d="M92 90 L84 166 M108 90 L116 166" stroke="#d5dbdb" stroke-width="2" fill="none"/>`
      ],
      [
        'Gold hem',
        `<path d="M70 164 H130 L130 168 H70Z" fill="${GOLD}"/><path d="M76 166 h4 M88 166 h4 M100 166 h4 M112 166 h4 M124 166 h4" stroke="#b9770e" stroke-width="2"/>`
      ],
      [
        'Blue mantle',
        `<path d="M76 76 H124 L132 112 Q100 124 68 112Z" fill="#2e86c1"/><circle cx="100" cy="80" r="4" fill="${GOLD}"/>`
      ],
      [
        'Trombone',
        `<path d="M96 66 L52 62 M96 70 L22 73 Q14 77 22 81 L96 77 M60 63 L60 74 M80 65 L80 76" stroke="${BRASS}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M54 58 L36 50 Q28 62 36 74 L54 66Z" fill="${BRASS}" stroke="${BRASS_EDGE}" stroke-width="1.5"/><ellipse cx="35" cy="62" rx="4" ry="12" fill="${BRASS_EDGE}"/>`
      ],
      [
        'Arms',
        `${limb('M76 84 L56 96 L42 84', WHITE, '#d5dbdb')}${handAt(40, 81)}${limb('M124 84 L120 104 L94 82', WHITE, '#d5dbdb')}${handAt(91, 79)}`
      ],
      ['Head', head()],
      [
        'Face',
        `${faceOf({ mouth: 'o', closed: true })}<circle cx="88" cy="64" r="5" fill="#f1948a" opacity=".5"/><circle cx="112" cy="64" r="5" fill="#f1948a" opacity=".5"/>`
      ],
      [
        'Curly beard',
        `${puff(
          [
            [86, 72, 6],
            [92, 78, 7],
            [108, 78, 7],
            [114, 72, 6],
            [100, 81, 7],
            [80, 52, 5],
            [120, 52, 5]
          ],
          '#e5e7e9',
          '#b3b6b7'
        )}`
      ],
      [
        'Halo',
        `<ellipse cx="100" cy="26" rx="20" ry="6" fill="none" stroke="#fff3b0" stroke-width="8" opacity=".35"/><ellipse cx="100" cy="26" rx="20" ry="6" fill="none" stroke="${GOLD}" stroke-width="4"/>`
      ],
      ['Marching music', song(10, 46)]
    ]
  },

  chariot: {
    name: 'Golden Chariot',
    emoji: '☁️',
    about: 'Coming for to carry me home',
    song: 'swing-low-sweet-chariot-wallace-willis-c-1865',
    parts: [
      [
        'Clouds',
        puff([
          [36, 170, 14],
          [60, 162, 18],
          [90, 160, 18],
          [122, 162, 18],
          [150, 166, 16],
          [170, 172, 12],
          [100, 176, 14]
        ])
      ],
      [
        'Rail',
        `<path d="M54 112 V94 M80 112 V94 M106 112 V94 M132 112 V94" stroke="${GOLD}" stroke-width="3"/><path d="M50 94 H140" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/>`
      ],
      [
        'Chariot',
        '<path d="M48 140 H150 Q172 120 162 80 Q158 72 150 78 Q152 104 136 112 H48Z" fill="#f2c14e" stroke="#b9770e" stroke-width="2"/>'
      ],
      [
        'Gold trim',
        '<path d="M50 134 H148" stroke="#d4ac0d" stroke-width="3"/><path d="M150 84 Q156 100 146 112" stroke="#d4ac0d" stroke-width="3" fill="none"/><g fill="#c0392b"><circle cx="100" cy="134" r="2.5"/><circle cx="140" cy="134" r="2.5"/></g><g fill="#3498db"><circle cx="120" cy="134" r="2.5"/><circle cx="155" cy="96" r="2.5"/></g>'
      ],
      [
        'Wheel',
        '<circle cx="70" cy="148" r="24" fill="none" stroke="#b9770e" stroke-width="6"/><circle cx="70" cy="148" r="20" fill="none" stroke="#f2c14e" stroke-width="2"/>'
      ],
      [
        'Spokes',
        `<path d="${[0, 1, 2, 3]
          .map((i) => {
            const a = (i * Math.PI) / 4,
              c = Math.cos(a) * 20,
              s = Math.sin(a) * 20;
            return `M${(70 - c).toFixed(1)} ${(148 - s).toFixed(1)} L${(70 + c).toFixed(1)} ${(148 + s).toFixed(1)}`;
          })
          .join(' ')}" stroke="#d4ac0d" stroke-width="3"/>`
      ],
      ['Hub', '<circle cx="70" cy="148" r="6" fill="#f2c14e" stroke="#b9770e" stroke-width="2"/>'],
      [
        'Eyes',
        `<g fill="${INK}"><circle cx="112" cy="120" r="4"/><circle cx="134" cy="120" r="4"/></g><g fill="${WHITE}"><circle cx="113.5" cy="118.5" r="1.4"/><circle cx="135.5" cy="118.5" r="1.4"/></g>`
      ],
      [
        'Smile',
        `<path d="M116 127 q7 7 14 0" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="104" cy="127" r="4" fill="#f1948a" opacity=".7"/><circle cx="142" cy="127" r="4" fill="#f1948a" opacity=".7"/>`
      ],
      [
        'Wings',
        '<path d="M54 112 Q30 104 20 76 Q36 86 48 88 Q32 74 30 54 Q46 70 58 74 Q50 60 54 42 Q66 66 74 108Z" fill="#f9e79f" stroke="#d4ac0d" stroke-width="2" stroke-linejoin="round"/><path d="M50 100 Q40 92 34 82 M56 94 Q48 82 44 68 M62 92 Q58 76 58 60" stroke="#d4ac0d" stroke-width="1.5" fill="none"/>'
      ],
      [
        'Sparkles',
        [sparkle(176, 44, 7), sparkle(150, 22, 5), sparkle(24, 30, 5), sparkle(186, 100, 4), sparkle(100, 60, 4)].join(
          ''
        )
      ],
      [
        'Front clouds',
        puff([
          [40, 180, 10],
          [62, 184, 10],
          [140, 182, 10],
          [162, 178, 9]
        ])
      ]
    ]
  },

  canonTwins: {
    name: 'Canon Twins',
    emoji: '👯',
    about: 'Whatever one plays, the other plays next',
    song: 'canon-in-d-johann-pachelbel-c-1680',
    parts: [
      ['Stage', '<ellipse cx="100" cy="188" rx="78" ry="8" fill="#000" opacity=".25"/>'],
      ['Shoes', twin(shoes('#1c2833'))],
      [
        'Stockings',
        twin(
          `<rect x="81" y="148" width="14" height="28" fill="${WHITE}"/><rect x="105" y="148" width="14" height="28" fill="${WHITE}"/>`
        )
      ],
      [
        'Breeches',
        twin(
          '<rect x="79" y="132" width="18" height="20" rx="4" fill="#f4ecd8"/><rect x="103" y="132" width="18" height="20" rx="4" fill="#f4ecd8"/>'
        )
      ],
      [
        'Matching coats',
        twin(
          `${tunic('#5b7fd6', 140, 6)}<g fill="${GOLD}"><circle cx="100" cy="96" r="2.2"/><circle cx="100" cy="110" r="2.2"/><circle cx="100" cy="124" r="2.2"/></g>`
        )
      ],
      [
        'Lace collars',
        twin(
          puff(
            [
              [88, 80, 6],
              [100, 84, 6],
              [112, 80, 6]
            ],
            WHITE,
            '#d5dbdb'
          )
        )
      ],
      ['Arms', twin(`${arm('l', 'hip', '#5b7fd6')}${arm('r', 'up', '#5b7fd6')}`)],
      ['Heads', twin(head())],
      ['Faces', twin(faceOf({ mouth: 'grin' }))],
      [
        'Curly hair',
        twin(
          `<g fill="#d4ac0d">${[78, 86, 94, 102, 110, 118].map((x, i) => `<circle cx="${x + 2}" cy="${[48, 40, 36, 35, 38, 46][i]}" r="7"/>`).join('')}</g>`
        )
      ],
      [
        'Bows',
        twin(
          '<path d="M112 40 l10 -7 v14z M112 40 l-8 -6 v12z" fill="#e74c3c"/><circle cx="112" cy="40" r="3" fill="#c0392b"/>'
        )
      ],
      [
        'Echo notes',
        `<g fill="${GOLD}"><text x="34" y="40" font-size="24">♪</text><text x="56" y="24" font-size="18">♫</text></g><g fill="${GOLD}" opacity=".55"><text x="146" y="40" font-size="24">♪</text><text x="168" y="24" font-size="18">♫</text></g>`
      ]
    ]
  },

  mountainGoat: {
    name: 'Mountain Goat',
    emoji: '🐐',
    about: 'Climbs the castle wall, hoof by hoof',
    song: 'castle-climb-guitarknight-original',
    parts: [
      [
        'Rocky ledge',
        '<path d="M18 180 Q28 158 56 162 L150 160 Q176 160 184 180 Q100 196 18 180Z" fill="#7f8c8d"/><path d="M60 170 l10 4 l6 -3 M130 168 l8 6" stroke="#5d6d7e" stroke-width="2" fill="none"/>'
      ],
      [
        'Back legs',
        `<g fill="${GOAT_EDGE}"><rect x="134" y="132" width="10" height="34" rx="5"/><rect x="148" y="130" width="10" height="34" rx="5"/></g><g fill="#2e2622"><rect x="133" y="162" width="12" height="7" rx="3"/><rect x="147" y="160" width="12" height="7" rx="3"/></g>`
      ],
      [
        'Front legs',
        `<g fill="${GOAT}"><rect x="72" y="132" width="10" height="36" rx="5"/><rect x="86" y="132" width="10" height="36" rx="5"/></g><g fill="#2e2622"><rect x="71" y="164" width="12" height="7" rx="3"/><rect x="85" y="164" width="12" height="7" rx="3"/></g>`
      ],
      ['Body', `<ellipse cx="112" cy="120" rx="46" ry="23" fill="${GOAT}" stroke="${GOAT_EDGE}" stroke-width="2"/>`],
      [
        'Shaggy coat',
        `<path d="M74 132 l4 8 l4 -6 l4 8 l4 -6 l4 8 l4 -6 l4 8 l4 -6 l4 8 l4 -6 l4 8 l4 -6 l4 6" stroke="${GOAT_EDGE}" stroke-width="2.5" fill="none" stroke-linejoin="round"/>`
      ],
      [
        'Tail',
        `<path d="M156 108 Q166 96 164 92 Q172 100 160 112Z" fill="${GOAT}" stroke="${GOAT_EDGE}" stroke-width="2"/>`
      ],
      [
        'Head',
        `<path d="M72 122 Q62 102 60 86 L80 80 Q84 100 94 112Z" fill="${GOAT}"/><ellipse cx="58" cy="80" rx="13" ry="21" transform="rotate(35 58 80)" fill="${GOAT}" stroke="${GOAT_EDGE}" stroke-width="2"/><ellipse cx="47" cy="94" rx="8" ry="7" transform="rotate(35 47 94)" fill="#e8d8d0"/>`
      ],
      [
        'Ears',
        `<ellipse cx="74" cy="76" rx="11" ry="4.5" transform="rotate(20 74 76)" fill="${GOAT}" stroke="${GOAT_EDGE}" stroke-width="2"/><ellipse cx="74" cy="76" rx="6" ry="2" transform="rotate(20 74 76)" fill="#f5b7b1"/>`
      ],
      [
        'Horns',
        '<path d="M62 64 Q62 42 84 44 M68 66 Q70 48 90 52" stroke="#7f7466" stroke-width="6" fill="none" stroke-linecap="round"/>'
      ],
      [
        'Face',
        `<circle cx="60" cy="78" r="2.6" fill="${INK}"/><circle cx="61" cy="77" r=".9" fill="${WHITE}"/><circle cx="41" cy="95" r="2" fill="${INK}"/><path d="M44 101 q4 3 8 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="56" cy="90" r="3" fill="#f1948a" opacity=".7"/>`
      ],
      [
        'Beard',
        `<path d="M48 104 Q44 116 40 122 Q50 120 56 106Z" fill="${WHITE}" stroke="${GOAT_EDGE}" stroke-width="1.5"/>`
      ],
      [
        'Red bandana',
        `<path d="M70 106 Q82 116 96 108 L86 126Z" fill="#c0392b"/><g fill="${WHITE}"><circle cx="80" cy="112" r="1.4"/><circle cx="88" cy="112" r="1.4"/><circle cx="86" cy="119" r="1.4"/></g>`
      ]
    ]
  }
};
