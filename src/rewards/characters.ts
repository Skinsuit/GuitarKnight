// Song characters: each song has a character that is built one part at a time as the player
// masters the song (see mastery.js). Same drawing format as builds.js: 12 SVG parts in a
// 200 x 200 box, drawn in order.
export const CHARACTER_PARTS = 12;

/** A buildable figure: a name, and its parts as [part name, SVG markup] in drawing order. */
export interface Figure {
  name: string;
  emoji: string;
  about?: string;
  parts: [string, string][];
}

const SKIN = '#f5cba7',
  INK = '#14161c',
  GOLD = '#f2c14e';
const shadow = '<ellipse cx="100" cy="188" rx="58" ry="8" fill="#000" opacity=".25"/>';
const face = (y = 56): string =>
  `<circle cx="93" cy="${y}" r="2.6" fill="${INK}"/><circle cx="107" cy="${y}" r="2.6" fill="${INK}"/><circle cx="88" cy="${y + 7}" r="3" fill="#f1948a" opacity=".7"/><circle cx="112" cy="${y + 7}" r="3" fill="#f1948a" opacity=".7"/><path d="M93 ${y + 9} q7 6 14 0" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
const notes = `<text x="148" y="56" font-size="24" fill="${GOLD}">♪</text><text x="36" y="50" font-size="20" fill="${GOLD}">♫</text>`;

export const CHARACTERS: Record<string, Figure> = {
  herald: {
    name: 'Herald',
    emoji: '🎺',
    about: 'Trumpets the good news',
    parts: [
      ['Stage', shadow],
      ['Cape', '<path d="M70 78 L56 168 L144 168 L130 78 z" fill="#7d3c98"/>'],
      [
        'Boots',
        '<rect x="76" y="170" width="20" height="16" rx="4" fill="#4a2f1b"/><rect x="104" y="170" width="20" height="16" rx="4" fill="#4a2f1b"/>'
      ],
      [
        'Tights',
        `<rect x="81" y="138" width="12" height="34" fill="${GOLD}"/><rect x="107" y="138" width="12" height="34" fill="#2e86ab"/>`
      ],
      [
        'Tabard',
        `<path d="M74 76 L126 76 L132 144 L68 144 z" fill="#c0392b"/><path d="M74 76 L126 76 L124 84 L76 84 z" fill="${GOLD}"/>`
      ],
      ['Star badge', `<path d="M100 96 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1z" fill="${GOLD}"/>`],
      [
        'Arms',
        `<rect x="56" y="80" width="18" height="44" rx="8" fill="#c0392b"/><circle cx="65" cy="128" r="7" fill="${SKIN}"/><rect x="126" y="80" width="18" height="40" rx="8" fill="#c0392b" transform="rotate(-120 135 84)"/><circle cx="168" cy="64" r="7" fill="${SKIN}"/>`
      ],
      [
        'Head',
        `<rect x="93" y="70" width="14" height="8" fill="${SKIN}"/><circle cx="100" cy="56" r="20" fill="${SKIN}"/>`
      ],
      ['Face', face()],
      [
        'Feathered cap',
        `<path d="M78 46 q22 -26 44 0 z" fill="#2e86ab"/><path d="M116 40 q20 -26 34 -32 q-8 18 -28 36z" fill="${GOLD}"/>`
      ],
      [
        'Trumpet',
        `<path d="M110 64 L170 52" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/><path d="M168 44 L192 32 L194 66 L170 60 z" fill="${GOLD}"/>`
      ],
      [
        'Banner',
        `<path d="M126 61 L160 55 L160 90 L143 82 L126 94 z" fill="#c0392b" stroke="${GOLD}" stroke-width="2"/><circle cx="143" cy="72" r="5" fill="${GOLD}"/>`
      ]
    ]
  },
  angel: {
    name: 'Angel',
    emoji: '😇',
    about: 'Sings Gloria from the clouds',
    parts: [
      [
        'Cloud',
        '<g fill="#ecf0f1"><ellipse cx="100" cy="182" rx="62" ry="12"/><circle cx="62" cy="176" r="14"/><circle cx="138" cy="176" r="14"/><circle cx="100" cy="172" r="16"/></g>'
      ],
      [
        'Left wing',
        '<path d="M86 86 C40 60 18 110 44 142 C58 126 70 112 88 104 z" fill="#fdfefe" stroke="#aed6f1" stroke-width="2"/>'
      ],
      [
        'Right wing',
        '<path d="M114 86 C160 60 182 110 156 142 C142 126 130 112 112 104 z" fill="#fdfefe" stroke="#aed6f1" stroke-width="2"/>'
      ],
      ['Robe', '<path d="M82 80 L118 80 L138 168 L62 168 z" fill="#d6eaf8"/>'],
      [
        'Golden trim',
        `<rect x="84" y="106" width="32" height="6" fill="${GOLD}"/><path d="M62 168 L138 168 L136 161 L64 161 z" fill="${GOLD}"/>`
      ],
      [
        'Sleeves',
        '<path d="M82 84 L64 120 L76 126 L90 96 z" fill="#d6eaf8"/><path d="M118 84 L136 120 L124 126 L110 96 z" fill="#d6eaf8"/>'
      ],
      [
        'Songbook',
        `<rect x="80" y="114" width="40" height="26" rx="3" fill="#c0392b"/><rect x="99" y="114" width="2" height="26" fill="${GOLD}"/><circle cx="78" cy="125" r="6" fill="${SKIN}"/><circle cx="122" cy="125" r="6" fill="${SKIN}"/>`
      ],
      [
        'Head',
        `<rect x="93" y="72" width="14" height="8" fill="${SKIN}"/><circle cx="100" cy="58" r="20" fill="${SKIN}"/>`
      ],
      ['Curls', '<path d="M79 58 q-2 -28 21 -28 q23 0 21 28 q-6 -16 -21 -16 q-15 0 -21 16z" fill="#f4d03f"/>'],
      [
        'Singing face',
        `<path d="M89 58 q3.5 3 7 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M104 58 q3.5 3 7 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="88" cy="65" r="3" fill="#f1948a" opacity=".7"/><circle cx="112" cy="65" r="3" fill="#f1948a" opacity=".7"/><ellipse cx="100" cy="69" rx="4" ry="5" fill="#c0392b"/>`
      ],
      ['Halo', `<ellipse cx="100" cy="27" rx="20" ry="6" fill="none" stroke="${GOLD}" stroke-width="4"/>`],
      ['Glory', `${notes}<path d="M162 96 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="${GOLD}"/>`]
    ]
  },
  minstrel: {
    name: 'Minstrel',
    emoji: '🪕',
    about: 'Plays every song in the kingdom',
    parts: [
      ['Stage', shadow],
      ['Cape', '<path d="M72 78 L60 166 L140 166 L128 78 z" fill="#27ae60"/>'],
      [
        'Boots',
        '<path d="M74 172 h22 v14 h-28 q0 -8 6 -14z" fill="#4a2f1b"/><path d="M104 172 h22 q6 6 6 14 h-28z" fill="#4a2f1b"/>'
      ],
      [
        'Legs',
        '<rect x="82" y="138" width="12" height="36" fill="#5d6d7e"/><rect x="106" y="138" width="12" height="36" fill="#5d6d7e"/>'
      ],
      ['Tunic', '<path d="M76 76 L124 76 L130 144 L70 144 z" fill="#e67e22"/>'],
      [
        'Belt',
        `<rect x="72" y="118" width="56" height="7" fill="#4a2f1b"/><rect x="96" y="117" width="9" height="9" fill="${GOLD}"/>`
      ],
      [
        'Arms',
        `<rect x="58" y="80" width="18" height="42" rx="8" fill="#e67e22" transform="rotate(-25 67 84)"/><rect x="124" y="80" width="18" height="42" rx="8" fill="#e67e22" transform="rotate(30 133 84)"/><circle cx="84" cy="120" r="7" fill="${SKIN}"/><circle cx="114" cy="122" r="7" fill="${SKIN}"/>`
      ],
      [
        'Head',
        `<rect x="93" y="70" width="14" height="8" fill="${SKIN}"/><circle cx="100" cy="56" r="20" fill="${SKIN}"/>`
      ],
      ['Face', face()],
      [
        'Hat',
        '<ellipse cx="100" cy="40" rx="30" ry="8" fill="#8e44ad"/><path d="M80 40 q20 -26 40 0 z" fill="#8e44ad"/><path d="M116 32 q24 -22 32 -12 q-14 6 -30 16z" fill="#e74c3c"/>'
      ],
      [
        'Lute',
        '<g transform="rotate(-35 100 124)"><rect x="96" y="66" width="8" height="40" fill="#8b4513"/><rect x="93" y="60" width="14" height="9" fill="#5d3a1a"/><ellipse cx="100" cy="128" rx="20" ry="26" fill="#a0522d"/><circle cx="100" cy="122" r="6" fill="#4a2f1b"/></g>'
      ],
      ['Music', notes]
    ]
  },
  snowman: {
    name: 'Snowman',
    emoji: '⛄',
    about: 'The coolest carol singer',
    parts: [
      ['Snow', '<ellipse cx="100" cy="186" rx="72" ry="10" fill="#ecf0f1"/>'],
      ['Bottom', '<circle cx="100" cy="150" r="34" fill="#fdfefe" stroke="#d6eaf8" stroke-width="2"/>'],
      ['Middle', '<circle cx="100" cy="100" r="25" fill="#fdfefe" stroke="#d6eaf8" stroke-width="2"/>'],
      ['Head', '<circle cx="100" cy="60" r="19" fill="#fdfefe" stroke="#d6eaf8" stroke-width="2"/>'],
      ['Coal eyes', `<circle cx="93" cy="56" r="3" fill="${INK}"/><circle cx="107" cy="56" r="3" fill="${INK}"/>`],
      ['Carrot nose', '<path d="M100 61 L122 65 L100 68 z" fill="#e67e22"/>'],
      [
        'Smile',
        `<g fill="${INK}"><circle cx="90" cy="69" r="1.8"/><circle cx="95" cy="72" r="1.8"/><circle cx="100" cy="73" r="1.8"/><circle cx="105" cy="72" r="1.8"/><circle cx="110" cy="69" r="1.8"/></g>`
      ],
      [
        'Buttons',
        `<g fill="${INK}"><circle cx="100" cy="92" r="3"/><circle cx="100" cy="104" r="3"/><circle cx="100" cy="140" r="3.5"/></g>`
      ],
      [
        'Scarf',
        '<path d="M80 76 q20 9 40 0 l0 8 q-20 9 -40 0z" fill="#c0392b"/><rect x="106" y="80" width="10" height="28" rx="2" fill="#c0392b"/>'
      ],
      [
        'Top hat',
        `<rect x="78" y="40" width="44" height="5" rx="2" fill="${INK}"/><rect x="87" y="14" width="26" height="28" fill="${INK}"/><rect x="87" y="34" width="26" height="5" fill="#c0392b"/>`
      ],
      [
        'Stick arms',
        '<path d="M76 96 L40 76 M48 80 L40 68 M124 96 L160 76 M152 80 L162 68" stroke="#6e4b2a" stroke-width="4" stroke-linecap="round"/>'
      ],
      [
        'Guitar',
        `<g transform="rotate(-30 100 112)"><rect x="97" y="70" width="6" height="34" fill="#8e5b2f"/><ellipse cx="100" cy="112" rx="14" ry="11" fill="#d35400"/><ellipse cx="100" cy="124" rx="17" ry="12" fill="#d35400"/><circle cx="100" cy="116" r="4" fill="${INK}"/></g>`
      ]
    ]
  }
};
