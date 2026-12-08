// The Cloud Citadel's companions, one for each song the world plays first, taken from the song's words or
// story.
import {
  EDGE,
  GOLD,
  INK,
  SKIN,
  WHITE,
  arm,
  arms,
  belt,
  boots,
  faceOf,
  gown,
  handAt,
  head,
  limb,
  shadow,
  shoes,
  song,
  tunic,
  type Figure
} from './kit';

const DEEP_SKIN = '#8a5434',
  DEEP_BLUSH = '#d4776a',
  GINGER = '#e67e22',
  GINGER_DARK = '#ba4a00';

/** A round window of colored glass around (cx, cy). */
function glass(cx: number, cy: number, r: number): string {
  const colors = ['#e74c3c', '#f1c40f', '#3498db', '#2ecc71', '#9b59b6', '#e67e22', '#1abc9c', '#f39c12'];
  const p = (a: number, rr = r) => `${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`;
  return colors
    .map((c, i) => {
      const a0 = (i * Math.PI) / 4,
        a1 = ((i + 1) * Math.PI) / 4;
      return `<path d="M${cx} ${cy} L${p(a0)} A${r} ${r} 0 0 1 ${p(a1)}Z" fill="${c}"/>`;
    })
    .join('');
}
function lead(cx: number, cy: number, r: number): string {
  const spokes = [0, 1, 2, 3]
    .map((i) => {
      const a = (i * Math.PI) / 4;
      return `M${(cx - r * Math.cos(a)).toFixed(1)} ${(cy - r * Math.sin(a)).toFixed(1)} L${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    })
    .join(' ');
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#2c3e50" stroke-width="4"/><path d="${spokes}" stroke="#2c3e50" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${r / 2.6}" fill="#fdebd0" stroke="#2c3e50" stroke-width="2"/>`;
}

export const CITADEL: Record<string, Figure> = {
  choirSinger: {
    name: 'Choir Singer',
    emoji: '🎼',
    about: 'How sweet the sound!',
    song: 'amazing-grace-john-newton-1779-traditional-melody',
    parts: [
      ['Stage', shadow],
      ['Shoes', shoes('#1c1c22')],
      [
        'Choir robe',
        `${gown('#7b2d3b', 178, 40)}<path d="M92 100 L80 176 M108 100 L120 176" stroke="#641e2e" stroke-width="2" fill="none"/>`
      ],
      ['Collar', `<path d="M84 76 Q90 92 100 82 Q110 92 116 76Z" fill="${WHITE}"/>`],
      [
        'Gold stole',
        `<path d="M90 82 L86 170 M110 82 L114 170" stroke="${GOLD}" stroke-width="8"/><path d="M82 170 h8 M110 170 h8" stroke="#d4ac0d" stroke-width="3"/>`
      ],
      [
        'Hymnal',
        `<path d="M76 106 Q88 101 100 108 Q112 101 124 106 L124 126 Q112 121 100 128 Q88 121 76 126Z" fill="#7b2d3b"/><path d="M78 106 Q89 102 100 108 Q111 102 122 106 L122 123 Q111 118 100 125 Q89 118 78 123Z" fill="${WHITE}"/><path d="M83 110 h12 M83 114 h12 M83 118 h10 M105 110 h12 M105 114 h12 M105 118 h10" stroke="#aab7b8" stroke-width="1.5"/>`
      ],
      [
        'Arms',
        `${limb('M76 84 L66 108 L84 122', '#7b2d3b', '#5a1f2b', 18)}${handAt(86, 122, DEEP_SKIN)}${limb('M124 84 L134 108 L116 122', '#7b2d3b', '#5a1f2b', 18)}${handAt(114, 122, DEEP_SKIN)}`
      ],
      ['Head', head(56, DEEP_SKIN)],
      ['Hair', '<path d="M76 60 Q70 22 100 20 Q130 22 124 60 Q120 44 100 42 Q80 44 76 60Z" fill="#21150f"/>'],
      ['Face', faceOf({ mouth: 'o', closed: true, blush: DEEP_BLUSH })],
      [
        'Earrings',
        `<circle cx="80" cy="68" r="3.5" fill="none" stroke="${GOLD}" stroke-width="2"/><circle cx="120" cy="68" r="3.5" fill="none" stroke="${GOLD}" stroke-width="2"/>`
      ],
      ['Song', song(140, 62)]
    ]
  },

  fiddler: {
    name: 'Fiddler',
    emoji: '🎻',
    about: 'Keeps everyone singing, by and by',
    song: 'will-the-circle-be-unbroken-ada-habershon-charles-gabriel-1907',
    parts: [
      ['Stage', shadow],
      ['Boots', boots('#1c1c22', 172)],
      [
        'Trousers',
        '<rect x="80" y="134" width="16" height="40" fill="#6e4b2a"/><rect x="104" y="134" width="16" height="40" fill="#6e4b2a"/>'
      ],
      ['Shirt', tunic(WHITE, 138, 4)],
      [
        'Vest',
        `<path d="M76 78 L96 96 L96 138 L72 138z M124 78 L104 96 L104 138 L128 138z" fill="#1e8449"/><g fill="${GOLD}"><circle cx="92" cy="108" r="1.8"/><circle cx="92" cy="122" r="1.8"/></g>`
      ],
      [
        'String tie',
        `<path d="M100 78 L96 104 M100 78 L104 104" stroke="${INK}" stroke-width="2"/><circle cx="100" cy="80" r="3.5" fill="#bdc3c7"/>`
      ],
      [
        'Fiddle',
        `<g transform="translate(112 84) rotate(24) scale(1.15)"><ellipse cx="12" cy="0" rx="13" ry="10" fill="#b9601f"/><ellipse cx="33" cy="0" rx="11" ry="8.5" fill="#b9601f"/><rect x="20" y="-4" width="8" height="8" fill="#b9601f"/><path d="M8 -6 q-2 6 0 12 M36 -5 q2 5 0 10" stroke="#5d2e0f" stroke-width="1.5" fill="none"/><rect x="16" y="-1.5" width="50" height="3" fill="#1c1c22"/><rect x="44" y="-2.5" width="24" height="5" fill="#8b4513"/><circle cx="71" cy="0" r="4" fill="#8b4513"/><ellipse cx="2" cy="0" rx="4" ry="5" fill="#1c1c22"/></g>`
      ],
      [
        'Bow',
        `<path d="M98 124 L178 66" stroke="#5d4037" stroke-width="2.5" stroke-linecap="round"/><path d="M100 127 L180 69" stroke="#f4ecd8" stroke-width="1.2"/><rect x="98" y="120" width="7" height="6" rx="1" fill="#1c1c22" transform="rotate(-36 101 123)"/>`
      ],
      [
        'Arms',
        `${limb('M76 84 L70 110 L96 124', WHITE)}${handAt(98, 124)}${limb('M124 84 L150 114 L172 112', WHITE)}${handAt(174, 112)}`
      ],
      ['Head', head()],
      ['Face', faceOf({ mouth: 'grin', closed: true })],
      [
        'Derby hat',
        '<ellipse cx="100" cy="40" rx="28" ry="6" fill="#1c1c22"/><path d="M80 40 Q80 18 100 18 Q120 18 120 40Z" fill="#2c2c34"/><rect x="80" y="34" width="40" height="5" fill="#7b241c"/>'
      ]
    ]
  },

  drawbridgeGuard: {
    name: 'Drawbridge Guard',
    emoji: '🛡️',
    about: 'Lowers the drawbridge for friends',
    song: 'drawbridge-guitarknight-original',
    parts: [
      [
        'Drawbridge',
        '<path d="M20 176 H180 L172 190 H28Z" fill="#8b5a2b"/><path d="M44 176 L42 190 M68 176 L67 190 M92 176 V190 M116 176 V190 M140 176 L141 190 M162 176 L164 190" stroke="#6e4420" stroke-width="2"/><path d="M24 176 L8 110 M176 176 L192 110" stroke="#7f8c8d" stroke-width="3" stroke-dasharray="5 3"/>'
      ],
      ['Boots', boots('#3e2723', 168)],
      [
        'Hose',
        '<rect x="80" y="136" width="16" height="34" fill="#a93226"/><rect x="104" y="136" width="16" height="34" fill="#a93226"/>'
      ],
      [
        'Mail shirt',
        `${tunic('#95a5a6', 146, 8)}<path d="${[90, 104, 118, 132]
          .map((y) => `M74 ${y} ${Array.from({ length: 9 }, () => 'q3 4 6 0').join(' ')}`)
          .join(' ')}" stroke="#7f8c8d" stroke-width="1.5" fill="none"/>`
      ],
      [
        'Tabard',
        `<path d="M84 78 H116 L118 150 H82Z" fill="#1f3a93"/><path d="M92 116 V100 h4 v4 h3 v-4 h2 v4 h3 v-4 h4 V116z" fill="${GOLD}"/><path d="M98 116 v-5 a2 2 0 0 1 4 0 v5z" fill="#1f3a93"/>`
      ],
      [
        'Belt and keys',
        `${belt(124)}<circle cx="122" cy="134" r="5" fill="none" stroke="${GOLD}" stroke-width="2"/><path d="M120 138 v8 h3 M124 138 v6 h3" stroke="${GOLD}" stroke-width="2" fill="none"/>`
      ],
      ['Halberd shaft', '<path d="M150 14 V186" stroke="#8b5a2b" stroke-width="4"/>'],
      ['Arms', `${arm('l', 'hip', '#95a5a6')}${limb('M124 84 L144 104 L148 96', '#95a5a6')}${handAt(150, 94)}`],
      ['Head', head()],
      [
        'Face',
        `${faceOf({ mouth: 'smile' })}<path d="M88 64 Q94 60 100 63 Q106 60 112 64 Q118 62 120 56 Q118 66 110 68 Q104 68 100 66 Q96 68 90 68 Q82 66 80 56 Q82 62 88 64z" fill="#6e3b1f"/>`
      ],
      [
        'Kettle helmet',
        '<path d="M80 44 Q80 20 100 20 Q120 20 120 44Z" fill="#bdc3c7"/><ellipse cx="100" cy="44" rx="32" ry="6" fill="#95a5a6"/><path d="M100 22 V42" stroke="#ecf0f1" stroke-width="3"/>'
      ],
      [
        'Halberd blade',
        '<path d="M150 2 L146 16 H154Z" fill="#bdc3c7"/><path d="M152 18 Q172 18 174 32 Q166 42 152 38Z" fill="#bdc3c7" stroke="#839192" stroke-width="1.5"/><path d="M148 22 L136 18 L148 30Z" fill="#bdc3c7"/>'
      ]
    ]
  },

  glassmaker: {
    name: 'Glassmaker',
    emoji: '🪟',
    about: 'Turns sunlight into colors',
    song: 'stained-glass-guitarknight-original',
    parts: [
      ['Workshop floor', `${shadow}<path d="M40 186 h24 M140 186 h24" stroke="#7f8c8d" stroke-width="2"/>`],
      ['Boots', boots('#4a2f1b', 172)],
      [
        'Trousers',
        '<rect x="80" y="134" width="16" height="40" fill="#566573"/><rect x="104" y="134" width="16" height="40" fill="#566573"/>'
      ],
      ['Shirt', tunic('#a9cce3', 138, 4)],
      [
        'Leather apron',
        '<path d="M82 84 H118 L124 162 H76Z" fill="#8b5a2b"/><path d="M82 84 L78 76 M118 84 L122 76" stroke="#6e4420" stroke-width="3"/><rect x="90" y="146" width="20" height="12" rx="2" fill="#6e4420"/>'
      ],
      [
        'Arms',
        `${limb('M76 84 L62 108 L70 126', '#a9cce3')}${handAt(71, 128)}${limb('M124 84 L138 108 L130 126', '#a9cce3')}${handAt(129, 128)}`
      ],
      ['Head', head()],
      [
        'Curly hair',
        `<g fill="#a04000">${[78, 84, 92, 100, 108, 116, 122].map((x, i) => `<circle cx="${x}" cy="${[50, 42, 37, 35, 37, 42, 50][i]}" r="7"/>`).join('')}</g>`
      ],
      ['Face', faceOf({ mouth: 'grin' })],
      [
        'Goggles',
        '<path d="M78 44 Q100 36 122 44" stroke="#5d4037" stroke-width="4" fill="none"/><circle cx="91" cy="40" r="6.5" fill="#f5b041" stroke="#5d4037" stroke-width="2.5"/><circle cx="109" cy="40" r="6.5" fill="#f5b041" stroke="#5d4037" stroke-width="2.5"/><circle cx="89" cy="38" r="1.6" fill="#fdebd0"/><circle cx="107" cy="38" r="1.6" fill="#fdebd0"/>'
      ],
      ['Colored glass', glass(100, 128, 28)],
      ['Lead lines', lead(100, 128, 28)]
    ]
  },

  moatSwan: {
    name: 'Moat Swan',
    emoji: '🦢',
    about: 'Glides across the moonlit moat',
    song: 'moonlit-moat-guitarknight-original',
    parts: [
      [
        'Moat',
        '<ellipse cx="100" cy="168" rx="92" ry="22" fill="#2e4a7d"/><path d="M30 176 q10 -4 20 0 M140 182 q10 -4 20 0 M90 186 q10 -4 20 0" stroke="#5d7fb5" stroke-width="2" fill="none"/>'
      ],
      [
        'Moon',
        '<circle cx="34" cy="26" r="15" fill="#fdebd0"/><circle cx="29" cy="22" r="3" fill="#f5deb3"/><circle cx="38" cy="31" r="2" fill="#f5deb3"/>'
      ],
      [
        'Moonlight',
        '<path d="M18 160 h30 M22 166 h22 M26 172 h14" stroke="#fdebd0" stroke-width="3" stroke-linecap="round" opacity=".7"/>'
      ],
      [
        'Body',
        `<path d="M48 150 Q42 122 82 120 Q128 116 160 130 Q172 138 166 152 Q110 162 48 150Z" fill="${WHITE}" stroke="#d5dbdb" stroke-width="2"/>`
      ],
      [
        'Tail',
        `<path d="M156 132 Q170 116 178 108 Q176 126 168 142Z" fill="${WHITE}" stroke="#d5dbdb" stroke-width="2" stroke-linejoin="round"/>`
      ],
      [
        'Wing',
        '<ellipse cx="116" cy="134" rx="34" ry="14" transform="rotate(-8 116 134)" fill="#f4f6f7" stroke="#d5dbdb" stroke-width="2"/>'
      ],
      [
        'Wing feathers',
        '<path d="M100 142 q6 -6 12 0 q6 -6 12 0 q6 -6 12 0 M108 132 q6 -5 12 0 q6 -5 12 0" stroke="#d5dbdb" stroke-width="2" fill="none"/>'
      ],
      ['Neck', limb('M70 128 Q56 108 66 90 Q78 72 70 58', WHITE, '#d5dbdb', 13)],
      ['Head', `<circle cx="68" cy="54" r="12" fill="${WHITE}" stroke="#d5dbdb" stroke-width="2"/>`],
      [
        'Beak',
        '<path d="M60 50 Q48 54 40 60 Q50 63 60 62Z" fill="#e67e22"/><path d="M62 48 L57 50 L57 61 L62 60Z" fill="#1c1c22"/>'
      ],
      [
        'Face',
        `<circle cx="68" cy="51" r="2.6" fill="${INK}"/><circle cx="69" cy="50" r=".9" fill="${WHITE}"/><circle cx="72" cy="59" r="3" fill="#f1948a" opacity=".7"/>`
      ],
      [
        'Water lily',
        '<ellipse cx="160" cy="172" rx="14" ry="5" fill="#27ae60"/><path d="M160 172 L172 170" stroke="#2e4a7d" stroke-width="2"/><g fill="#f5b7b1"><ellipse cx="156" cy="166" rx="3" ry="6" transform="rotate(-30 156 166)"/><ellipse cx="164" cy="166" rx="3" ry="6" transform="rotate(30 164 166)"/><ellipse cx="160" cy="164" rx="3" ry="7"/></g>'
      ]
    ]
  },

  castleCat: {
    name: 'Castle Cat',
    emoji: '🐈',
    about: 'Naps on the warmest stone of the wall',
    song: 'moat-walk-guitarknight-original',
    parts: [
      [
        'Castle wall',
        '<path d="M22 132 H178 V188 H22Z M22 112 H52 V132 H22Z M148 112 H178 V132 H148Z" fill="#a6acaf"/>'
      ],
      [
        'Stones',
        '<path d="M22 150 H178 M22 168 H178 M60 132 V150 M100 132 V150 M140 132 V150 M40 150 V168 M80 150 V168 M120 150 V168 M160 150 V168 M60 168 V188 M100 168 V188 M140 168 V188 M37 112 V132 M163 112 V132" stroke="#7f8c8d" stroke-width="2"/>'
      ],
      [
        'Tail',
        `${limb('M122 128 Q146 134 140 156 Q136 172 150 176', GINGER, GINGER_DARK, 10)}<path d="M138 140 l6 -2 M141 152 l6 0 M140 164 l6 2" stroke="${GINGER_DARK}" stroke-width="3"/>`
      ],
      ['Body', `<path d="M72 134 Q68 96 100 88 Q132 96 128 134Z" fill="${GINGER}"/>`],
      [
        'Stripes',
        `<path d="M76 108 q8 2 12 -2 M74 120 q8 2 12 -2 M124 108 q-8 2 -12 -2 M126 120 q-8 2 -12 -2" stroke="${GINGER_DARK}" stroke-width="3" fill="none" stroke-linecap="round"/>`
      ],
      ['White bib', `<path d="M88 92 Q100 100 112 92 L114 128 Q100 136 86 128Z" fill="${WHITE}"/>`],
      [
        'Paws',
        `<g fill="${WHITE}" stroke="#d5dbdb" stroke-width="1.5"><ellipse cx="90" cy="134" rx="9" ry="5"/><ellipse cx="110" cy="134" rx="9" ry="5"/></g><path d="M87 132 v3 M93 132 v3 M107 132 v3 M113 132 v3" stroke="#d5dbdb" stroke-width="1.5"/>`
      ],
      ['Head', `<circle cx="100" cy="68" r="24" fill="${GINGER}"/>`],
      [
        'Ears',
        `<path d="M78 58 L80 32 L98 48Z M122 58 L120 32 L102 48Z" fill="${GINGER}"/><path d="M82 52 L83 38 L93 48Z M118 52 L117 38 L107 48Z" fill="#f5b7b1"/>`
      ],
      [
        'Face',
        `<g fill="#27ae60"><ellipse cx="91" cy="66" rx="4.5" ry="5"/><ellipse cx="109" cy="66" rx="4.5" ry="5"/></g><g fill="${INK}"><ellipse cx="91" cy="66" rx="1.4" ry="4"/><ellipse cx="109" cy="66" rx="1.4" ry="4"/></g><path d="M97 74 h6 l-3 3z" fill="#e8a39b"/><path d="M96 80 q4 4 4 0 q0 4 4 0" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M94 50 l2 6 M100 48 v7 M106 50 l-2 6" stroke="${GINGER_DARK}" stroke-width="2.5" stroke-linecap="round"/><circle cx="84" cy="76" r="3" fill="#f1948a" opacity=".7"/><circle cx="116" cy="76" r="3" fill="#f1948a" opacity=".7"/>`
      ],
      [
        'Whiskers',
        '<path d="M88 78 L66 74 M88 81 L66 84 M112 78 L134 74 M112 81 L134 84" stroke="#fdfefe" stroke-width="1.5" stroke-linecap="round"/>'
      ],
      [
        'Pennant',
        `<path d="M164 112 V48" stroke="#6e4420" stroke-width="3"/><path d="M165 50 L196 60 L165 70Z" fill="#c0392b"/><path d="M165 57 L184 60 L165 63Z" fill="${GOLD}"/>`
      ]
    ]
  }
};
