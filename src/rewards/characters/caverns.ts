// The Echo Caverns' companions, one for each song the world plays first, taken from the song's words or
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
  handAt,
  head,
  limb,
  move,
  puff,
  shadow,
  shoes,
  song,
  sparkle,
  starPath,
  tunic,
  type Figure
} from './kit';

export const CAVERNS: Record<string, Figure> = {
  littleStar: {
    name: 'Little Star',
    emoji: '⭐',
    about: 'How I wonder what you are',
    song: 'twinkle-twinkle-little-star-traditional-french-melody-1761',
    parts: [
      ['Stage', shadow],
      [
        'Cloud',
        puff([
          [58, 170, 15],
          [78, 160, 19],
          [102, 156, 21],
          [126, 160, 19],
          [146, 170, 15],
          [100, 174, 18],
          [76, 176, 13],
          [124, 176, 13]
        ])
      ],
      [
        'Glow',
        `<g stroke="#f9e79f" stroke-width="3" stroke-linecap="round" opacity=".8">${[0, 1, 2, 3, 4]
          .map((i) => {
            const a = ((i * 72 + 126) * Math.PI) / 180,
              p = (r: number) => `${(100 + r * Math.cos(a)).toFixed(1)} ${(98 + r * Math.sin(a)).toFixed(1)}`;
            return `<path d="M${p(42)} L${p(58)}"/>`;
          })
          .join('')}</g>`
      ],
      [
        'Star',
        `<path d="${starPath(100, 98, 62, 31)}" fill="#f7d354" stroke="#e0a82e" stroke-width="5" stroke-linejoin="round"/>`
      ],
      [
        'Shine',
        '<ellipse cx="80" cy="82" rx="9" ry="5" transform="rotate(-35 80 82)" fill="#fff8d6" opacity=".9"/><circle cx="72" cy="94" r="2.5" fill="#fff8d6"/>'
      ],
      [
        'Little legs',
        `<path d="M92 132 L90 156 M108 132 L112 156" stroke="#e0a82e" stroke-width="5" stroke-linecap="round"/><ellipse cx="88" cy="158" rx="7" ry="4.5" fill="#5b7fd6"/><ellipse cx="114" cy="158" rx="7" ry="4.5" fill="#5b7fd6"/>`
      ],
      [
        'Eyes',
        `<g fill="${INK}"><circle cx="88" cy="94" r="5"/><circle cx="112" cy="94" r="5"/></g><g fill="${WHITE}"><circle cx="90" cy="92" r="1.8"/><circle cx="114" cy="92" r="1.8"/></g>`
      ],
      [
        'Cheeks',
        '<circle cx="78" cy="106" r="5" fill="#f1948a" opacity=".75"/><circle cx="122" cy="106" r="5" fill="#f1948a" opacity=".75"/>'
      ],
      [
        'Smile',
        `<path d="M92 104 q8 10 16 0z" fill="#8e3b46" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`
      ],
      [
        'Nightcap',
        `<path d="M86 58 Q88 30 104 22 Q124 14 142 30 Q126 26 116 36 Q113 46 114 58 Z" fill="#5b7fd6"/><rect x="83" y="54" width="34" height="9" rx="4.5" fill="${WHITE}"/><circle cx="144" cy="32" r="6" fill="${WHITE}"/>`
      ],
      [
        'Twinkles',
        [
          sparkle(32, 44, 7),
          sparkle(170, 64, 6),
          sparkle(36, 124, 5),
          sparkle(174, 126, 6),
          sparkle(160, 12, 5),
          sparkle(52, 16, 4)
        ].join('')
      ],
      ['Lullaby', song(152, 104, '#aed6f1')]
    ]
  },

  pierrot: {
    name: 'Pierrot',
    emoji: '🕯️',
    about: 'By the light of the moon',
    song: 'au-clair-de-la-lune-traditional-french-18th-century',
    parts: [
      ['Moonlight', `${shadow}<path d="M40 12 a20 20 0 1 0 16 34 a16 16 0 1 1 -16 -34z" fill="#fdebd0"/>`],
      [
        'Slippers',
        `<ellipse cx="84" cy="182" rx="13" ry="5" fill="#1c1c22"/><ellipse cx="116" cy="182" rx="13" ry="5" fill="#1c1c22"/><circle cx="76" cy="179" r="3" fill="#1c1c22"/><circle cx="124" cy="179" r="3" fill="#1c1c22"/>`
      ],
      [
        'Baggy trousers',
        `<path d="M72 132 H98 L96 178 H70Z M102 132 H128 L130 178 H104Z" fill="${WHITE}" stroke="#d5dbdb" stroke-width="2"/>`
      ],
      ['Blouse', `<path d="M74 76 H126 L140 140 H60Z" fill="${WHITE}" stroke="#d5dbdb" stroke-width="2"/>`],
      [
        'Pompom buttons',
        '<g fill="#1c1c22"><circle cx="100" cy="98" r="5"/><circle cx="100" cy="114" r="5"/><circle cx="100" cy="130" r="5"/></g>'
      ],
      [
        'Ruff',
        puff(
          [
            [80, 80, 6],
            [87, 84, 6],
            [94, 86, 6],
            [100, 87, 6],
            [106, 86, 6],
            [113, 84, 6],
            [120, 80, 6]
          ],
          WHITE,
          '#d5dbdb'
        )
      ],
      ['Long sleeves', `${arm('l', 'down', WHITE, '#fbeee6')}${arm('r', 'up', WHITE, '#fbeee6')}`],
      ['Head', head(56, '#fbeee6')],
      [
        'Face',
        `${faceOf({ mouth: 'small' })}<path d="M89 49 q4 -4 8 0 M103 49 q4 -4 8 0" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
      ],
      ['Skullcap', '<path d="M80 52 Q80 34 100 34 Q120 34 120 52 Q110 42 100 42 Q90 42 80 52z" fill="#1c1c22"/>'],
      [
        'Candlestick',
        `<rect x="152" y="24" width="10" height="21" rx="2" fill="${WHITE}" stroke="#d5dbdb" stroke-width="1.5"/><path d="M154 24 q0 5 2 6 q1 -3 1 -6" fill="#d5dbdb"/><ellipse cx="157" cy="45" rx="11" ry="3.5" fill="${GOLD}" stroke="#b9770e" stroke-width="1.5"/><path d="M167 45 q8 0 6 8" stroke="${GOLD}" stroke-width="2.5" fill="none"/>`
      ],
      [
        'Flame',
        '<circle cx="157" cy="15" r="10" fill="#fff3b0" opacity=".35"/><path d="M157 5 Q164 15 157 22 Q150 15 157 5z" fill="#f5b041"/><path d="M157 12 Q160 17 157 20 Q154 17 157 12z" fill="#fdebd0"/>'
      ]
    ]
  },

  farmer: {
    name: 'Farmer',
    emoji: '🐓',
    about: 'E-I-E-I-O!',
    song: 'old-macdonald-had-a-farm-traditional',
    parts: [
      [
        'Farmyard',
        '<ellipse cx="100" cy="184" rx="86" ry="10" fill="#c49a6c"/><path d="M24 184 l4 -8 2 8 M30 186 l6 -7 1 7 M170 186 l3 -8 3 8" stroke="#e9c46a" stroke-width="2.5" fill="none" stroke-linecap="round"/>'
      ],
      ['Boots', move(-14, boots('#2e4d3a', 170))],
      [
        'Overall legs',
        move(
          -14,
          '<rect x="80" y="132" width="16" height="40" fill="#3b5b8c"/><rect x="104" y="132" width="16" height="40" fill="#3b5b8c"/>'
        )
      ],
      [
        'Plaid shirt',
        move(
          -14,
          `${tunic('#82c99a', 138, 4)}<path d="M86 76 V138 M114 76 V138 M76 92 H124 M75 112 H125" stroke="#1e8449" stroke-width="2.5"/>`
        )
      ],
      [
        'Overall bib',
        move(
          -14,
          `<rect x="76" y="118" width="48" height="20" fill="#3b5b8c"/><rect x="84" y="92" width="32" height="30" fill="#3b5b8c"/><rect x="92" y="98" width="16" height="10" fill="#2e4a7d"/><path d="M84 94 L80 76 M116 94 L120 76" stroke="#3b5b8c" stroke-width="6"/><g fill="${GOLD}"><circle cx="87" cy="95" r="2.5"/><circle cx="113" cy="95" r="2.5"/></g>`
        )
      ],
      [
        'Pitchfork',
        move(
          -14,
          '<path d="M56 28 V184" stroke="#a0522d" stroke-width="4"/><path d="M46 30 Q56 36 66 30 M46 30 V12 M52 32 V8 M60 32 V8 M66 30 V12" stroke="#7f8c8d" stroke-width="3" fill="none" stroke-linecap="round"/>'
        )
      ],
      [
        'Arms',
        move(-14, `${limb('M76 84 L64 108 L58 104', '#82c99a')}${handAt(56, 103)}${arm('r', 'hip', '#82c99a')}`)
      ],
      ['Head', move(-14, head())],
      [
        'Face',
        move(
          -14,
          `${faceOf({ mouth: 'smile' })}<g stroke="${INK}" stroke-width="1.6" fill="none"><circle cx="93" cy="56" r="5.5"/><circle cx="107" cy="56" r="5.5"/><path d="M98.5 56 h3"/></g><path d="M86 66 Q92 58 100 63 Q108 58 114 66 Q108 64 100 69 Q92 64 86 66z" fill="#ecf0f1"/>`
        )
      ],
      [
        'Straw hat',
        move(
          -14,
          '<ellipse cx="100" cy="40" rx="36" ry="8" fill="#f4d03f"/><path d="M80 40 Q80 18 100 18 Q120 18 120 40z" fill="#f7dc6f"/><rect x="80" y="32" width="40" height="6" fill="#c0392b"/><path d="M70 42 l-4 2 M130 42 l4 2 M86 24 l4 4" stroke="#d4ac0d" stroke-width="1.5"/>'
        )
      ],
      [
        'Rooster’s tail',
        '<path d="M168 146 Q184 128 178 104 M170 148 Q190 138 192 116 M166 150 Q180 150 190 140" stroke="#1e5631" stroke-width="6" fill="none" stroke-linecap="round"/>'
      ],
      [
        'Rooster',
        `<path d="M152 164 L150 182 M162 164 L164 182" stroke="#f1c40f" stroke-width="3" stroke-linecap="round"/><ellipse cx="158" cy="150" rx="18" ry="15" fill="#c0582b"/><ellipse cx="162" cy="152" rx="10" ry="7" fill="#922b21"/><path d="M142 150 Q138 132 146 122 L156 128 Q152 138 156 148z" fill="#e59866"/><circle cx="147" cy="122" r="9" fill="#e59866"/><path d="M140 116 q2 -8 6 -4 q2 -8 6 -2 q4 -6 6 2 q-8 2 -18 4z" fill="#e74c3c"/><path d="M138 122 L130 125 L138 128z" fill="#f1c40f"/><ellipse cx="140" cy="132" rx="3" ry="4.5" fill="#e74c3c"/><circle cx="145" cy="120" r="2" fill="${INK}"/>`
      ]
    ]
  },

  minuetDancer: {
    name: 'Minuet Dancer',
    emoji: '💃',
    about: 'Bows, then glides across the ballroom',
    song: 'minuet-in-g-christian-petzold-c-1725',
    parts: [
      [
        'Ballroom floor',
        `${shadow}<path d="M60 188 L80 182 L100 188 L80 194z M100 188 L120 182 L140 188 L120 194z" fill="#c8a165" opacity=".5"/>`
      ],
      [
        'Buckled shoes',
        `<path d="M74 174 h22 v10 h-28 q0 -6 6 -10z M104 174 h22 q6 4 6 10 h-28z" fill="#5b2c6f"/><rect x="90" y="182" width="5" height="5" fill="#c0392b"/><rect x="105" y="182" width="5" height="5" fill="#c0392b"/><rect x="80" y="175" width="8" height="5" fill="${GOLD}"/><rect x="112" y="175" width="8" height="5" fill="${GOLD}"/>`
      ],
      [
        'Stockings',
        `<rect x="81" y="150" width="14" height="26" fill="${WHITE}"/><rect x="105" y="150" width="14" height="26" fill="${WHITE}"/>`
      ],
      [
        'Breeches',
        '<rect x="79" y="134" width="18" height="20" rx="4" fill="#c39bd3"/><rect x="103" y="134" width="18" height="20" rx="4" fill="#c39bd3"/>'
      ],
      [
        'Frock coat',
        `<path d="M76 76 H124 L136 148 H64Z" fill="#f5b7b1"/><path d="M90 78 L84 148 M110 78 L116 148" stroke="${GOLD}" stroke-width="2"/>`
      ],
      [
        'Waistcoat',
        `<path d="M90 78 H110 L112 132 H88Z" fill="#fdf2e9"/><g fill="${GOLD}"><circle cx="100" cy="98" r="1.8"/><circle cx="100" cy="108" r="1.8"/><circle cx="100" cy="118" r="1.8"/></g><path d="M92 86 q4 4 0 8 M108 86 q-4 4 0 8" stroke="#e59866" stroke-width="1.5" fill="none"/>`
      ],
      [
        'Lace jabot',
        puff(
          [
            [100, 80, 6],
            [96, 88, 5],
            [104, 88, 5],
            [100, 95, 5]
          ],
          WHITE,
          '#d5dbdb'
        )
      ],
      [
        'Arms',
        `${arm('l', 'chest', '#f5b7b1')}${arm('r', 'out', '#f5b7b1')}${puff(
          [
            [163, 92, 4],
            [161, 99, 4],
            [83, 103, 4],
            [79, 98, 4]
          ],
          WHITE,
          '#d5dbdb'
        )}`
      ],
      ['Head', head()],
      ['Face', `${faceOf({ mouth: 'small', lashes: true })}<circle cx="112" cy="62" r="1.3" fill="${INK}"/>`],
      [
        'Powdered wig',
        puff(
          [
            [86, 40, 9],
            [100, 35, 11],
            [114, 40, 9],
            [79, 54, 7],
            [121, 54, 7],
            [78, 66, 6.5],
            [122, 66, 6.5]
          ],
          '#f4f6f7',
          '#c5cacc'
        )
      ],
      [
        'Hair bow',
        '<path d="M124 76 l10 -7 v14z M124 76 l-6 -6 v12z" fill="#1c1c22"/><circle cx="124" cy="76" r="3" fill="#1c1c22"/><path d="M124 78 l4 10 M124 78 l-1 11" stroke="#1c1c22" stroke-width="2.5"/>'
      ]
    ]
  }
};
