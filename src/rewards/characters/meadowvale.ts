// Meadowvale's companions, one for each song the world plays first, taken from the song's words or story.
import { BLUSH, GOLD, INK, SKIN, face, shadow, type Figure } from './kit';

const WOOL = '#fdfefe',
  WOOL_EDGE = '#cfd8dc';

/** A puffy cloud of circles ([cx, cy, r] each) with a soft outline: wool, a chef's hat, a cloud. */
function puff(circles: [number, number, number][], fill = WOOL, edge = WOOL_EDGE): string {
  const ring = circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 2}"/>`).join('');
  const body = circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
  return `<g fill="${edge}">${ring}</g><g fill="${fill}">${body}</g>`;
}

/** A neck and a round head, centered at (100, y). */
const head = (y = 56) =>
  `<rect x="93" y="${y + 14}" width="14" height="8" fill="${SKIN}"/><circle cx="100" cy="${y}" r="20" fill="${SKIN}"/>`;

/** Music notes rising from (x, y). */
const song = (x: number, y: number, color = GOLD) =>
  `<g fill="${color}"><text x="${x}" y="${y}" font-size="22">♪</text><text x="${x + 18}" y="${y - 18}" font-size="18">♫</text><text x="${x - 6}" y="${y - 34}" font-size="16">♪</text></g>`;

/** A thick stroked path with a darker outline (a sleeve, a strap). */
const limb = (d: string, color: string, edge: string, w = 16) =>
  `<path d="${d}" stroke="${edge}" stroke-width="${w + 4}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

export const MEADOWVALE: Record<string, Figure> = {
  lamb: {
    name: 'Lamb',
    emoji: '🐑',
    about: 'Its fleece was white as snow',
    song: 'mary-had-a-little-lamb-sarah-josepha-hale-1830-traditional-melody',
    parts: [
      [
        'Meadow',
        '<ellipse cx="100" cy="182" rx="72" ry="11" fill="#7dbb5a"/><path d="M42 180 l4 -8 3 8 M150 182 l3 -9 4 9 M118 188 l3 -7 3 7" stroke="#4e8a35" stroke-width="2.5" fill="none" stroke-linecap="round"/>'
      ],
      [
        'Back legs',
        '<rect x="118" y="138" width="11" height="40" rx="5" fill="#5f5450"/><rect x="138" y="136" width="11" height="40" rx="5" fill="#5f5450"/><rect x="117" y="172" width="13" height="7" rx="3" fill="#2e2622"/><rect x="137" y="170" width="13" height="7" rx="3" fill="#2e2622"/>'
      ],
      [
        'Front legs',
        '<rect x="68" y="140" width="11" height="42" rx="5" fill="#6d615c"/><rect x="88" y="140" width="11" height="42" rx="5" fill="#6d615c"/><rect x="67" y="176" width="13" height="7" rx="3" fill="#2e2622"/><rect x="87" y="176" width="13" height="7" rx="3" fill="#2e2622"/>'
      ],
      [
        'Fleece',
        puff([
          [74, 112, 17],
          [90, 98, 18],
          [110, 94, 19],
          [130, 98, 18],
          [146, 110, 17],
          [150, 128, 16],
          [134, 142, 17],
          [112, 146, 18],
          [90, 144, 17],
          [72, 130, 17],
          [110, 120, 30]
        ])
      ],
      [
        'Curls',
        `<g stroke="${WOOL_EDGE}" stroke-width="2.5" fill="none" stroke-linecap="round"><path d="M98 112 a5 5 0 1 1 8 4"/><path d="M122 104 a5 5 0 1 1 8 4"/><path d="M134 126 a5 5 0 1 1 8 4"/><path d="M110 132 a5 5 0 1 1 8 4"/><path d="M86 128 a5 5 0 1 1 8 4"/></g>`
      ],
      ['Tail', puff([[160, 108, 9]])],
      ['Head', '<ellipse cx="66" cy="88" rx="19" ry="21" fill="#f2d7c0"/>'],
      [
        'Ears',
        `<ellipse cx="42" cy="82" rx="13" ry="6" fill="#e2bea0" transform="rotate(-18 42 82)"/><ellipse cx="43" cy="82" rx="8" ry="3" fill="${BLUSH}" transform="rotate(-18 43 82)"/><ellipse cx="90" cy="80" rx="13" ry="6" fill="#e2bea0" transform="rotate(18 90 80)"/><ellipse cx="89" cy="80" rx="8" ry="3" fill="${BLUSH}" transform="rotate(18 89 80)"/>`
      ],
      [
        'Wool cap',
        puff([
          [56, 70, 8],
          [66, 64, 9],
          [76, 70, 8]
        ])
      ],
      [
        'Face',
        `<circle cx="59" cy="88" r="2.8" fill="${INK}"/><circle cx="73" cy="88" r="2.8" fill="${INK}"/><circle cx="54" cy="96" r="3" fill="${BLUSH}" opacity=".8"/><circle cx="78" cy="96" r="3" fill="${BLUSH}" opacity=".8"/><path d="M62 96 h8 l-4 4z" fill="#b0605a"/><path d="M60 102 q3 3 6 0 q3 3 6 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`
      ],
      [
        'Bell collar',
        `<path d="M50 106 q16 9 32 0" stroke="#c0392b" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="66" cy="116" r="7" fill="${GOLD}"/><rect x="62" y="117" width="8" height="2" rx="1" fill="#a67c00"/>`
      ],
      [
        'School bag',
        `${limb('M98 100 Q122 88 144 102', '#8e5b2f', '#6e4420', 5)}<rect x="126" y="104" width="34" height="26" rx="5" fill="#c0392b"/><path d="M126 110 h34 v6 q-17 8 -34 0z" fill="#a93226"/><rect x="139" y="114" width="8" height="7" rx="1" fill="${GOLD}"/>`
      ]
    ]
  },

  baker: {
    name: 'Baker',
    emoji: '🍞',
    about: 'One a penny, two a penny, hot cross buns!',
    song: 'hot-cross-buns-traditional-english-18th-century',
    parts: [
      ['Stage', shadow],
      [
        'Clogs',
        '<path d="M74 172 h22 v14 h-28 q0 -10 6 -14z" fill="#6e4b2a"/><path d="M104 172 h22 q6 4 6 14 h-28z" fill="#6e4b2a"/>'
      ],
      [
        'Checked trousers',
        '<rect x="80" y="138" width="16" height="36" fill="#5d6d7e"/><rect x="104" y="138" width="16" height="36" fill="#5d6d7e"/><path d="M80 148 h16 M80 160 h16 M104 148 h16 M104 160 h16 M88 138 v36 M112 138 v36" stroke="#34495e" stroke-width="2"/>'
      ],
      [
        'Baker’s whites',
        `<path d="M74 76 L126 76 L132 146 L68 146 z" fill="${WOOL}" stroke="${WOOL_EDGE}" stroke-width="2"/>`
      ],
      [
        'Apron',
        '<path d="M80 108 L120 108 L126 162 L74 162 z" fill="#aed6f1"/><path d="M86 108 l-3 54 M96 108 l-1 54 M104 108 l1 54 M114 108 l3 54" stroke="#5dade2" stroke-width="3"/><rect x="74" y="104" width="52" height="6" rx="3" fill="#5dade2"/>'
      ],
      [
        'Neckerchief',
        `<path d="M88 76 L112 76 L100 92 z" fill="#c0392b"/><g fill="${WOOL_EDGE}"><circle cx="90" cy="96" r="2.5"/><circle cx="110" cy="96" r="2.5"/></g>`
      ],
      [
        'Arms',
        `${limb('M76 84 L60 104 L74 120', WOOL, WOOL_EDGE)}<circle cx="76" cy="121" r="7" fill="${SKIN}"/>${limb('M126 84 L146 74 L156 54', WOOL, WOOL_EDGE)}<circle cx="157" cy="50" r="7" fill="${SKIN}"/>`
      ],
      ['Head', head()],
      ['Face', `${face()}<path d="M88 66 q6 -6 12 -1 q6 -5 12 1 q-6 5 -12 1 q-6 4 -12 -1z" fill="#6e4b2a"/>`],
      [
        'Chef’s hat',
        `<rect x="80" y="34" width="40" height="11" rx="2" fill="${WOOL}" stroke="${WOOL_EDGE}" stroke-width="2"/>${puff(
          [
            [86, 26, 11],
            [100, 18, 14],
            [114, 26, 11]
          ]
        )}`
      ],
      ['Baking tray', '<rect x="124" y="40" width="66" height="7" rx="3" fill="#a0522d"/>'],
      [
        'Hot cross buns',
        `<g fill="#d68a3c"><ellipse cx="136" cy="33" rx="11" ry="8"/><ellipse cx="157" cy="31" rx="11" ry="9"/><ellipse cx="178" cy="33" rx="11" ry="8"/></g><g stroke="#fdf2e9" stroke-width="2.5" stroke-linecap="round"><path d="M130 32 h12 M136 27 v10 M151 30 h12 M157 25 v11 M172 32 h12 M178 27 v10"/></g><g stroke="#fdfefe" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"><path d="M144 20 q-4 -5 0 -10 q4 -5 0 -10"/><path d="M168 20 q-4 -5 0 -10 q4 -5 0 -10"/></g>`
      ]
    ]
  },

  brotherJohn: {
    name: 'Brother John',
    emoji: '🔔',
    about: 'Are you sleeping? Morning bells are ringing!',
    song: 'are-you-sleeping-fr-re-jacques-traditional-french-18th-century',
    parts: [
      ['Stage', shadow],
      [
        'Sandals',
        `<ellipse cx="84" cy="183" rx="13" ry="5" fill="#6e4b2a"/><ellipse cx="116" cy="183" rx="13" ry="5" fill="#6e4b2a"/><g fill="${SKIN}"><ellipse cx="84" cy="179" rx="10" ry="5"/><ellipse cx="116" cy="179" rx="10" ry="5"/></g><path d="M76 180 h16 M108 180 h16" stroke="#6e4b2a" stroke-width="3"/>`
      ],
      ['Habit', '<path d="M76 76 L124 76 L142 180 L58 180 z" fill="#7b4a2a"/>'],
      ['Cowl', '<ellipse cx="100" cy="80" rx="30" ry="11" fill="#5e3720"/>'],
      [
        'Rope belt',
        '<rect x="70" y="122" width="60" height="6" rx="3" fill="#f0e6d2"/><path d="M90 128 q-2 14 -4 30 M96 128 q0 12 0 24" stroke="#f0e6d2" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#f0e6d2"><circle cx="88" cy="144" r="3.5"/><circle cx="86" cy="158" r="3.5"/><circle cx="96" cy="152" r="3.5"/></g>'
      ],
      [
        'Sleeves',
        `<path d="M76 84 L62 116 L98 114 z" fill="#8d5a36"/><path d="M124 84 L138 116 L102 114 z" fill="#8d5a36"/><circle cx="94" cy="112" r="7" fill="${SKIN}"/><circle cx="106" cy="112" r="7" fill="${SKIN}"/>`
      ],
      ['Head', head()],
      [
        'Fringe',
        '<path d="M81 48 q19 -12 38 0" stroke="#8b5a2b" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="81" cy="54" rx="5" ry="9" fill="#8b5a2b"/><ellipse cx="119" cy="54" rx="5" ry="9" fill="#8b5a2b"/><ellipse cx="94" cy="40" rx="6" ry="3" fill="#fff" opacity=".45"/>'
      ],
      [
        'Sleepy face',
        `<g stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M89 56 q4 3 8 0"/><path d="M103 56 q4 3 8 0"/></g><circle cx="88" cy="64" r="3" fill="${BLUSH}" opacity=".7"/><circle cx="112" cy="64" r="3" fill="${BLUSH}" opacity=".7"/><ellipse cx="100" cy="67" rx="3.5" ry="4" fill="#922b21"/>`
      ],
      [
        'Zzz',
        '<g fill="#85c1e9" font-weight="bold" font-family="sans-serif"><text x="60" y="46" font-size="13">z</text><text x="48" y="33" font-size="17">z</text><text x="32" y="20" font-size="22">Z</text></g>'
      ],
      [
        'Bell post',
        '<rect x="168" y="14" width="9" height="172" rx="2" fill="#8b5a2b"/><rect x="128" y="10" width="52" height="9" rx="2" fill="#a0522d"/><path d="M168 40 L150 19" stroke="#8b5a2b" stroke-width="5"/>'
      ],
      [
        'Morning bell',
        `<g transform="rotate(16 146 19)"><rect x="144" y="19" width="4" height="8" fill="${INK}"/><path d="M130 54 q0 -26 16 -28 q16 2 16 28 l5 5 h-42z" fill="${GOLD}"/><circle cx="146" cy="63" r="4.5" fill="#a67c00"/></g><g stroke="${GOLD}" stroke-width="2.5" fill="none" stroke-linecap="round"><path d="M186 30 q6 10 0 20"/><path d="M194 24 q9 16 0 32"/></g>`
      ]
    ]
  },

  page: {
    name: 'Page',
    emoji: '🪵',
    about: 'Treads in good King Wenceslas’s footsteps',
    song: 'good-king-wenceslas-traditional-13th-century-melody-words-1853',
    parts: [
      ['Snow', '<ellipse cx="100" cy="184" rx="74" ry="11" fill="#ecf0f1"/>'],
      [
        'Cloak',
        '<path d="M72 78 L58 166 L142 166 L128 78 z" fill="#a93226"/><path d="M58 166 L142 166" stroke="#fdfefe" stroke-width="8" stroke-linecap="round"/>'
      ],
      [
        'Fur boots',
        '<rect x="76" y="170" width="20" height="16" rx="4" fill="#6e4b2a"/><rect x="104" y="170" width="20" height="16" rx="4" fill="#6e4b2a"/><rect x="74" y="166" width="24" height="7" rx="3" fill="#fdfefe"/><rect x="102" y="166" width="24" height="7" rx="3" fill="#fdfefe"/>'
      ],
      [
        'Hose',
        '<rect x="82" y="138" width="12" height="30" fill="#1e8449"/><rect x="106" y="138" width="12" height="30" fill="#1e8449"/>'
      ],
      [
        'Tunic',
        `<path d="M76 76 L124 76 L130 146 L70 146 z" fill="#2e86ab"/><path d="M70 140 L130 140 L130 146 L70 146 z" fill="${GOLD}"/>`
      ],
      [
        'Belt and pouch',
        `<rect x="72" y="116" width="56" height="7" fill="#4a2f1b"/><rect x="96" y="115" width="9" height="9" fill="${GOLD}"/><rect x="110" y="122" width="12" height="13" rx="3" fill="#8b5a2b"/>`
      ],
      [
        'Arms',
        `${limb('M78 84 L62 104 L72 118', '#2e86ab', '#21618c')}<circle cx="74" cy="119" r="7" fill="${SKIN}"/>${limb('M122 84 L136 106 L130 124', '#2e86ab', '#21618c')}<circle cx="129" cy="126" r="7" fill="${SKIN}"/>`
      ],
      ['Head', head()],
      ['Face', face()],
      [
        'Fur hat',
        '<path d="M80 42 q20 -34 40 0 z" fill="#a93226"/><circle cx="112" cy="16" r="5" fill="#fdfefe"/><path d="M108 22 q4 -4 4 -6" stroke="#a93226" stroke-width="3"/><rect x="76" y="38" width="48" height="10" rx="5" fill="#fdfefe"/>'
      ],
      [
        'Pine logs',
        '<g fill="#8b5a2b"><rect x="36" y="102" width="56" height="12" rx="6"/><rect x="32" y="114" width="56" height="12" rx="6"/><rect x="40" y="126" width="52" height="12" rx="6"/></g><g fill="#e5c49a" stroke="#a0522d" stroke-width="1.5"><circle cx="41" cy="108" r="6"/><circle cx="37" cy="120" r="6"/><circle cx="45" cy="132" r="6"/></g><path d="M66 100 v40" stroke="#c0392b" stroke-width="3"/>'
      ],
      [
        'Snowfall',
        '<g fill="#aab7b8"><ellipse cx="52" cy="188" rx="5" ry="2.5"/><ellipse cx="38" cy="183" rx="5" ry="2.5"/><ellipse cx="148" cy="188" rx="5" ry="2.5"/><ellipse cx="162" cy="183" rx="5" ry="2.5"/></g><g fill="#fdfefe"><circle cx="30" cy="40" r="4"/><circle cx="160" cy="30" r="3.5"/><circle cx="176" cy="80" r="4"/><circle cx="20" cy="90" r="3"/><circle cx="150" cy="120" r="3"/><circle cx="56" cy="16" r="3"/><circle cx="184" cy="140" r="3"/></g>'
      ]
    ]
  },

  beethoven: {
    name: 'Beethoven',
    emoji: '🎼',
    about: 'Wrote the Ode to Joy, and conducts it with gusto',
    song: 'ode-to-joy-ludwig-van-beethoven-1824',
    parts: [
      ['Stage', shadow],
      ['Tailcoat', '<path d="M72 78 L60 162 L86 150 L100 156 L114 150 L140 162 L128 78 z" fill="#1a5276"/>'],
      [
        'Buckled shoes',
        `<path d="M74 174 h22 v12 h-28 q0 -8 6 -12z" fill="${INK}"/><path d="M104 174 h22 q6 4 6 12 h-28z" fill="${INK}"/><rect x="82" y="174" width="8" height="6" fill="${GOLD}"/><rect x="110" y="174" width="8" height="6" fill="${GOLD}"/>`
      ],
      [
        'Breeches',
        '<rect x="82" y="134" width="12" height="42" fill="#f3e5ab"/><rect x="106" y="134" width="12" height="42" fill="#f3e5ab"/>'
      ],
      [
        'Waistcoat',
        `<path d="M84 78 L116 78 L120 138 L80 138 z" fill="#d4ac0d"/><g fill="#7d6608"><circle cx="100" cy="100" r="2.5"/><circle cx="100" cy="112" r="2.5"/><circle cx="100" cy="124" r="2.5"/></g><path d="M84 78 L80 138 L72 138 L74 78z M116 78 L120 138 L128 138 L126 78z" fill="#1a5276"/>`
      ],
      [
        'Cravat',
        `${puff(
          [
            [94, 82, 7],
            [106, 82, 7],
            [100, 90, 8]
          ],
          '#fdfefe',
          '#d5dbdb'
        )}`
      ],
      [
        'Arms',
        `${limb('M76 84 L62 106 L76 116', '#1a5276', '#154360')}<circle cx="78" cy="116" r="7" fill="${SKIN}"/>${limb('M124 84 L144 74 L156 50', '#1a5276', '#154360')}<circle cx="157" cy="47" r="7" fill="${SKIN}"/>`
      ],
      ['Head', head()],
      [
        'Face',
        `${face()}<path d="M86 47 l11 2 M114 47 l-11 2" stroke="#4d5656" stroke-width="3.5" stroke-linecap="round"/>`
      ],
      [
        'Wild hair',
        '<g fill="#7b7d7d"><circle cx="78" cy="58" r="10"/><circle cx="74" cy="44" r="11"/><circle cx="82" cy="30" r="12"/><circle cx="98" cy="24" r="13"/><circle cx="116" cy="28" r="12"/><circle cx="126" cy="42" r="11"/><circle cx="122" cy="58" r="10"/><path d="M68 40 l-12 -8 10 14z M132 36 l12 -10 -6 16z M90 16 l-4 -14 10 10z M110 16 l6 -14 2 16z M70 62 l-12 6 14 2z M130 62 l12 6 -14 2z"/></g><g stroke="#aab7b8" stroke-width="2" fill="none" stroke-linecap="round"><path d="M84 28 q6 -6 12 -4"/><path d="M106 24 q8 0 12 6"/><path d="M74 46 q-2 6 2 10"/></g>'
      ],
      [
        'Score',
        `<g transform="rotate(-12 64 116)"><rect x="40" y="100" width="44" height="32" rx="2" fill="#fdfefe" stroke="#d5dbdb" stroke-width="2"/><path d="M46 108 h32 M46 114 h32 M46 120 h32 M46 126 h32" stroke="#7f8c8d" stroke-width="1"/><g fill="${INK}"><circle cx="52" cy="120" r="2.5"/><circle cx="62" cy="114" r="2.5"/><circle cx="72" cy="117" r="2.5"/></g></g>`
      ],
      ['Baton', `<path d="M158 46 L184 20" stroke="#fdfefe" stroke-width="3" stroke-linecap="round"/>${song(168, 74)}`]
    ]
  },

  cake: {
    name: 'Birthday Cake',
    emoji: '🎂',
    about: 'Happy birthday to you!',
    song: 'happy-birthday-to-you-patty-mildred-hill-1893',
    parts: [
      [
        'Cake stand',
        '<ellipse cx="100" cy="186" rx="30" ry="6" fill="#aed6f1"/><rect x="92" y="176" width="16" height="10" fill="#aed6f1"/><ellipse cx="100" cy="174" rx="66" ry="10" fill="#d6eaf8"/>'
      ],
      [
        'Bottom layer',
        '<rect x="50" y="120" width="100" height="52" fill="#f1948a"/><ellipse cx="100" cy="172" rx="50" ry="8" fill="#f1948a"/><ellipse cx="100" cy="120" rx="50" ry="10" fill="#f5b7b1"/>'
      ],
      [
        'Frosting',
        '<path d="M50 120 q0 -10 50 -10 q50 0 50 10 v8 q-5 6 -9 0 q-4 10 -9 0 q-5 8 -10 0 q-4 12 -10 0 q-5 8 -10 0 q-4 10 -10 0 q-5 8 -10 0 q-4 12 -10 0 q-5 8 -10 0 q-4 6 -8 0z" fill="#fdfefe"/>'
      ],
      [
        'Top layer',
        '<rect x="66" y="84" width="68" height="36" fill="#f1948a"/><ellipse cx="100" cy="84" rx="34" ry="8" fill="#f5b7b1"/>'
      ],
      [
        'Icing',
        '<path d="M66 84 q0 -8 34 -8 q34 0 34 8 v6 q-4 6 -8 0 q-4 9 -9 0 q-4 6 -8 0 q-5 10 -9 0 q-4 6 -8 0 q-4 9 -9 0 q-4 6 -8 0 q-3 5 -6 0z" fill="#fdfefe"/>'
      ],
      [
        'Sprinkles',
        `<g stroke-width="3" stroke-linecap="round"><path d="M74 100 l4 -3" stroke="${GOLD}"/><path d="M92 104 l4 2" stroke="#5dade2"/><path d="M112 98 l3 4" stroke="#58d68d"/><path d="M124 106 l4 -2" stroke="#af7ac5"/><path d="M60 150 l4 -3" stroke="#5dade2"/><path d="M136 146 l4 2" stroke="${GOLD}"/><path d="M70 164 l3 3" stroke="#af7ac5"/><path d="M130 162 l4 -2" stroke="#58d68d"/></g>`
      ],
      [
        'Strawberries',
        '<g fill="#e74c3c"><path d="M58 112 q-6 -10 2 -12 q8 2 2 12z"/><path d="M140 112 q-6 -10 2 -12 q8 2 2 12z"/><path d="M100 72 q-7 -12 2 -14 q9 2 2 14z" transform="translate(-1 0)"/></g><g fill="#27ae60"><path d="M55 101 l5 -4 5 4z"/><path d="M137 101 l5 -4 5 4z"/><path d="M96 59 l5 -4 5 4z"/></g>'
      ],
      [
        'Arms',
        `<path d="M50 142 L30 124" stroke="#f1948a" stroke-width="6" stroke-linecap="round"/><path d="M150 142 L170 120" stroke="#f1948a" stroke-width="6" stroke-linecap="round"/>${puff(
          [
            [28, 120, 7],
            [172, 116, 7]
          ],
          '#fdfefe',
          '#d5dbdb'
        )}`
      ],
      [
        'Face',
        `<circle cx="88" cy="140" r="3.5" fill="${INK}"/><circle cx="112" cy="140" r="3.5" fill="${INK}"/><circle cx="80" cy="150" r="4" fill="${BLUSH}"/><circle cx="120" cy="150" r="4" fill="${BLUSH}"/><path d="M90 150 q10 12 20 0z" fill="#922b21"/>`
      ],
      [
        'Candles',
        '<g fill="#fdfefe"><rect x="76" y="56" width="8" height="24"/><rect x="116" y="56" width="8" height="24"/></g><g stroke="#5dade2" stroke-width="2.5"><path d="M76 62 l8 -4 M76 70 l8 -4 M76 78 l8 -4"/></g><g stroke="#e74c3c" stroke-width="2.5"><path d="M116 62 l8 -4 M116 70 l8 -4 M116 78 l8 -4"/></g>'
      ],
      [
        'Flames',
        `<g fill="${GOLD}"><path d="M80 54 q-7 -8 0 -18 q7 10 0 18z"/><path d="M120 54 q-7 -8 0 -18 q7 10 0 18z"/></g><g fill="#e67e22"><path d="M80 52 q-3 -4 0 -9 q3 5 0 9z"/><path d="M120 52 q-3 -4 0 -9 q3 5 0 9z"/></g>`
      ],
      [
        'Confetti',
        '<g><rect x="34" y="60" width="6" height="10" fill="#5dade2" transform="rotate(20 37 65)"/><rect x="160" y="64" width="6" height="10" fill="#f4d03f" transform="rotate(-25 163 69)"/><rect x="48" y="30" width="6" height="10" fill="#af7ac5" transform="rotate(-15 51 35)"/><rect x="146" y="30" width="6" height="10" fill="#58d68d" transform="rotate(30 149 35)"/><circle cx="24" cy="92" r="4" fill="#e74c3c"/><circle cx="178" cy="92" r="4" fill="#5dade2"/><circle cx="100" cy="24" r="4" fill="#f4d03f"/></g>'
      ]
    ]
  },

  mockingbird: {
    name: 'Mockingbird',
    emoji: '🐦',
    about: 'Sings down in the valley, so low',
    song: 'down-in-the-valley-traditional-american',
    parts: [
      [
        'Valley',
        '<path d="M26 186 q30 -22 64 -6 q36 -18 84 6z" fill="#7dbb5a"/><ellipse cx="100" cy="186" rx="76" ry="7" fill="#58a046"/>'
      ],
      [
        'Fence post',
        '<rect x="86" y="118" width="28" height="68" rx="2" fill="#a0522d"/><path d="M86 116 l14 -6 14 6z" fill="#8b5a2b"/><path d="M94 130 v16 M106 150 v20" stroke="#6e4420" stroke-width="2" stroke-linecap="round"/>'
      ],
      [
        'Tail',
        '<path d="M118 98 L172 130 L166 142 L112 112z" fill="#4d5656"/><path d="M168 132 L166 142 L158 137z" fill="#fdfefe"/>'
      ],
      [
        'Feet',
        '<path d="M92 112 v8 M98 112 v8 M104 112 v8 M110 112 v8" stroke="#4d5656" stroke-width="3" stroke-linecap="round"/>'
      ],
      ['Body', '<ellipse cx="104" cy="92" rx="32" ry="26" fill="#95a5a6"/>'],
      ['Belly', '<ellipse cx="96" cy="100" rx="20" ry="16" fill="#f2f3f4"/>'],
      [
        'Wings',
        '<path d="M106 76 q30 -4 34 22 q-12 14 -34 8z" fill="#5d6d7e"/><path d="M114 86 h18 M114 94 h20" stroke="#fdfefe" stroke-width="4" stroke-linecap="round"/>'
      ],
      [
        'Head',
        '<circle cx="84" cy="60" r="20" fill="#95a5a6"/><ellipse cx="80" cy="70" rx="11" ry="8" fill="#f2f3f4"/>'
      ],
      [
        'Face',
        `<path d="M66 54 l24 4" stroke="#4d5656" stroke-width="5" stroke-linecap="round"/><circle cx="78" cy="56" r="4.5" fill="#f4d03f"/><circle cx="78" cy="56" r="2.5" fill="${INK}"/><circle cx="90" cy="66" r="3" fill="${BLUSH}" opacity=".7"/>`
      ],
      ['Beak', `<path d="M66 58 L44 50 L64 56z" fill="${INK}"/><path d="M66 62 L46 66 L64 64z" fill="${INK}"/>`],
      [
        'Wildflowers',
        '<path d="M36 182 v-16 M50 184 v-22 M156 182 v-18 M168 184 v-12" stroke="#27ae60" stroke-width="2.5"/><g fill="#f4d03f"><circle cx="36" cy="164" r="5"/><circle cx="156" cy="162" r="5"/></g><g fill="#af7ac5"><circle cx="50" cy="160" r="5"/><circle cx="168" cy="170" r="5"/></g><g fill="#fdfefe"><circle cx="36" cy="164" r="2"/><circle cx="50" cy="160" r="2"/><circle cx="156" cy="162" r="2"/><circle cx="168" cy="170" r="2"/></g>'
      ],
      [
        'Song',
        `${song(22, 52)}<g stroke="#d6eaf8" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".8"><path d="M140 30 q14 -6 28 0 q8 4 14 -2"/><path d="M130 46 q16 -6 32 0"/></g>`
      ]
    ]
  }
};
