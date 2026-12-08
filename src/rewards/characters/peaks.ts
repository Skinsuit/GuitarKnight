// The Ember Peaks' companions, one for each song the world plays first, taken from the song's words or
// story.
import {
  GOLD,
  INK,
  SKIN,
  WHITE,
  arm,
  faceOf,
  handAt,
  head,
  limb,
  puff,
  shadow,
  song,
  sparkle,
  type Figure
} from './kit';

const TROLL = '#8fa37a',
  TROLL_DARK = '#6b7d5c',
  STEEL = '#bdc3c7',
  STEEL_DARK = '#839192',
  SHADOW = '#5b4a8b',
  SHADOW_LIGHT = '#7d6bb0';

export const PEAKS: Record<string, Figure> = {
  troll: {
    name: 'Mountain Troll',
    emoji: '🪨',
    about: 'Grumbles in the hall of the mountain king',
    song: 'in-the-hall-of-the-mountain-king-edvard-grieg-1875',
    parts: [
      [
        'Rocks',
        `${shadow}<path d="M12 188 Q14 168 32 170 Q46 168 48 188z M156 188 Q160 172 176 174 Q192 176 192 188z" fill="#7f8c8d"/><path d="M24 176 l6 4 M170 180 l6 -2" stroke="#5d6d7e" stroke-width="2"/>`
      ],
      [
        'Big feet',
        `<ellipse cx="80" cy="181" rx="18" ry="8" fill="${TROLL_DARK}"/><ellipse cx="120" cy="181" rx="18" ry="8" fill="${TROLL_DARK}"/><g fill="${TROLL}"><circle cx="66" cy="178" r="4"/><circle cx="74" cy="175" r="4"/><circle cx="134" cy="178" r="4"/><circle cx="126" cy="175" r="4"/></g>`
      ],
      [
        'Legs',
        `<rect x="78" y="156" width="16" height="22" rx="6" fill="${TROLL_DARK}"/><rect x="106" y="156" width="16" height="22" rx="6" fill="${TROLL_DARK}"/>`
      ],
      [
        'Round body',
        `<circle cx="100" cy="130" r="38" fill="${TROLL}"/><ellipse cx="100" cy="138" rx="22" ry="20" fill="#a9ba95"/>`
      ],
      [
        'Fur vest',
        '<path d="M64 120 Q66 98 88 92 L86 152 L80 146 L76 154 L72 146 L67 150 Q62 136 64 120Z M136 120 Q134 98 112 92 L114 152 L120 146 L124 154 L128 146 L133 150 Q138 136 136 120Z" fill="#8b5a2b"/>'
      ],
      [
        'Long arms',
        `${limb('M70 106 Q54 126 52 156', TROLL, TROLL_DARK, 14)}<circle cx="52" cy="162" r="10" fill="${TROLL}"/>${limb('M130 106 Q146 126 148 156', TROLL, TROLL_DARK, 14)}<circle cx="148" cy="162" r="10" fill="${TROLL}"/>`
      ],
      ['Head', `<circle cx="100" cy="70" r="28" fill="${TROLL}"/>`],
      [
        'Ears',
        `<path d="M74 62 L48 52 L72 78z M126 62 L152 52 L128 78z" fill="${TROLL}"/><path d="M70 64 L56 57 L70 72z M130 64 L144 57 L130 72z" fill="#e8a39b"/>`
      ],
      [
        'Big nose',
        `<ellipse cx="100" cy="76" rx="10" ry="9" fill="${TROLL_DARK}"/><circle cx="96" cy="72" r="2.5" fill="#a9ba95"/>`
      ],
      [
        'Grumpy face',
        `<g fill="${INK}"><circle cx="88" cy="64" r="3"/><circle cx="112" cy="64" r="3"/></g><path d="M80 55 L94 59 M120 55 L106 59" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M88 92 Q100 84 112 92" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M93 88 l3 5 l3 -6z" fill="${WHITE}"/><circle cx="78" cy="80" r="5" fill="#f1948a" opacity=".7"/><circle cx="122" cy="80" r="5" fill="#f1948a" opacity=".7"/>`
      ],
      [
        'Mossy hair',
        `${puff(
          [
            [86, 40, 8],
            [100, 36, 10],
            [114, 40, 8]
          ],
          '#58a05a',
          '#3d7a3f'
        )}<circle cx="86" cy="36" r="3" fill="#f9e79f"/><circle cx="86" cy="36" r="1.3" fill="#e67e22"/>`
      ],
      [
        'Tiny crown',
        `<path d="M96 36 L98 22 L104 30 L110 20 L114 30 L120 24 L118 38Z" fill="${GOLD}" stroke="#b9770e" stroke-width="1.5" stroke-linejoin="round" transform="translate(0 -6) rotate(10 108 30)"/><circle cx="110" cy="33" r="2" fill="#c0392b" transform="translate(0 -6) rotate(10 108 30)"/>`
      ]
    ]
  },

  flowerFairy: {
    name: 'Flower Fairy',
    emoji: '🌸',
    about: 'With the roses so red and the lilies so fair',
    song: 'wildwood-flower-joseph-webster-maud-irving-1860',
    parts: [
      [
        'Flower bed',
        `${shadow}<g fill="#f1948a"><circle cx="46" cy="182" r="4"/><circle cx="160" cy="184" r="4"/></g><g fill="${WHITE}"><circle cx="58" cy="186" r="3.5"/><circle cx="146" cy="181" r="3.5"/></g><path d="M46 186 v6 M160 188 v5 M58 189 v5" stroke="#27ae60" stroke-width="2"/>`
      ],
      [
        'Wings',
        '<g fill="#e8daef" opacity=".9" stroke="#c39bd3" stroke-width="2"><ellipse cx="68" cy="74" rx="26" ry="16" transform="rotate(-35 68 74)"/><ellipse cx="132" cy="74" rx="26" ry="16" transform="rotate(35 132 74)"/><ellipse cx="74" cy="106" rx="17" ry="10" transform="rotate(20 74 106)"/><ellipse cx="126" cy="106" rx="17" ry="10" transform="rotate(-20 126 106)"/></g>'
      ],
      [
        'Wing shimmer',
        `<path d="M92 88 L58 62 M92 96 L64 104 M108 88 L142 62 M108 96 L136 104" stroke="#c39bd3" stroke-width="1.5"/>${sparkle(56, 66, 4, WHITE)}${sparkle(144, 66, 4, WHITE)}`
      ],
      [
        'Legs',
        '<rect x="90" y="138" width="8" height="38" rx="4" fill="#f5cba7"/><rect x="102" y="138" width="8" height="38" rx="4" fill="#f5cba7"/><path d="M84 182 Q86 172 98 176 L98 184z M116 182 Q114 172 102 176 L102 184z" fill="#27ae60"/>'
      ],
      [
        'Petal skirt',
        [-60, -30, 0, 30, 60]
          .map((a) => {
            const r = (a * Math.PI) / 180;
            const x = 100 + 20 * Math.sin(r),
              y = 128 + 6 * Math.cos(r);
            return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="11" ry="20" transform="rotate(${-a / 1.5} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#f5b7b1" stroke="#ec7063" stroke-width="1.5"/>`;
          })
          .join('')
      ],
      [
        'Leaf bodice',
        '<path d="M86 78 H114 L112 116 Q100 122 88 116Z" fill="#58d68d"/><path d="M100 80 V118 M100 92 l-8 -6 M100 102 l8 -6" stroke="#27ae60" stroke-width="1.5"/>'
      ],
      ['Arms', `${arm('l', 'hip', SKIN, SKIN, 12)}${arm('r', 'up', SKIN, SKIN, 12)}`],
      ['Head', head()],
      [
        'Black hair',
        '<path d="M78 60 Q76 34 100 34 Q124 34 122 60 Q124 80 130 92 Q118 90 118 72 Q116 50 100 46 Q84 50 82 72 Q82 90 70 92 Q76 80 78 60Z" fill="#1c1c22"/>'
      ],
      ['Face', faceOf({ mouth: 'smile', lashes: true })],
      [
        'Flower crown',
        `<g fill="#c0392b"><circle cx="84" cy="42" r="4"/><circle cx="100" cy="36" r="4.5"/><circle cx="116" cy="42" r="4"/></g><g fill="${WHITE}"><circle cx="92" cy="38" r="3.5"/><circle cx="108" cy="38" r="3.5"/></g><g fill="#f4d03f"><circle cx="92" cy="38" r="1.4"/><circle cx="108" cy="38" r="1.4"/></g><g fill="#27ae60"><ellipse cx="78" cy="46" rx="4" ry="2" transform="rotate(-40 78 46)"/><ellipse cx="122" cy="46" rx="4" ry="2" transform="rotate(40 122 46)"/></g>`
      ],
      [
        'Wildflower',
        `<path d="M157 48 Q160 32 163 18" stroke="#27ae60" stroke-width="2.5" fill="none"/><ellipse cx="166" cy="34" rx="5" ry="2.5" transform="rotate(-30 166 34)" fill="#27ae60"/><g fill="#d2b4de">${[
          0, 72, 144, 216, 288
        ]
          .map((a) => `<ellipse cx="163" cy="10" rx="4" ry="7" transform="rotate(${a} 163 16)"/>`)
          .join('')}</g><circle cx="163" cy="16" r="3.5" fill="#f4d03f"/>`
      ]
    ]
  },

  rockingArmor: {
    name: 'Rocking Armor',
    emoji: '🎸',
    about: 'An empty suit of armor that clanks along to the Knight Riff',
    song: 'knight-riff-guitarknight-original',
    parts: [
      [
        'Amp',
        `${shadow}<rect x="152" y="134" width="42" height="52" rx="4" fill="#2c2c34"/><rect x="157" y="146" width="32" height="34" rx="3" fill="#566573"/><path d="M161 152 H185 M161 158 H185 M161 164 H185 M161 170 H185" stroke="#2c2c34" stroke-width="1.5"/><g fill="${GOLD}"><circle cx="160" cy="140" r="2"/><circle cx="168" cy="140" r="2"/><circle cx="176" cy="140" r="2"/></g>`
      ],
      ['Sabatons', `<path d="M74 176 h22 v10 h-30z M104 176 h22 l8 10 h-30z" fill="${STEEL_DARK}"/>`],
      [
        'Greaves',
        `<rect x="80" y="136" width="16" height="42" fill="${STEEL}"/><rect x="104" y="136" width="16" height="42" fill="${STEEL}"/><circle cx="88" cy="152" r="7" fill="${STEEL_DARK}"/><circle cx="112" cy="152" r="7" fill="${STEEL_DARK}"/>`
      ],
      [
        'Breastplate',
        `<path d="M74 78 H126 Q130 112 120 138 H80 Q70 112 74 78Z" fill="${STEEL}"/><path d="M100 80 V130" stroke="#ecf0f1" stroke-width="3"/><path d="M78 126 H122 M80 132 H120" stroke="${STEEL_DARK}" stroke-width="2"/>`
      ],
      [
        'Pauldrons',
        `<ellipse cx="72" cy="84" rx="14" ry="11" fill="${STEEL_DARK}"/><ellipse cx="128" cy="84" rx="14" ry="11" fill="${STEEL_DARK}"/><g fill="#ecf0f1"><circle cx="66" cy="84" r="1.6"/><circle cx="78" cy="84" r="1.6"/><circle cx="122" cy="84" r="1.6"/><circle cx="134" cy="84" r="1.6"/></g>`
      ],
      [
        'Helmet',
        `<path d="M78 76 Q76 34 100 32 Q124 34 122 76Z" fill="${STEEL}"/><path d="M100 34 V48" stroke="#ecf0f1" stroke-width="3"/>`
      ],
      [
        'Visor eyes',
        `<rect x="82" y="52" width="36" height="14" rx="5" fill="#1c2833"/><g fill="${WHITE}"><circle cx="92" cy="59" r="4"/><circle cx="108" cy="59" r="4"/></g><g fill="${INK}"><circle cx="93" cy="59" r="2"/><circle cx="109" cy="59" r="2"/></g><g fill="#2c3e50"><circle cx="90" cy="72" r="1.5"/><circle cx="96" cy="72" r="1.5"/><circle cx="104" cy="72" r="1.5"/><circle cx="110" cy="72" r="1.5"/></g>`
      ],
      ['Plume', '<path d="M100 34 Q104 10 128 6 Q118 14 122 22 Q112 18 110 26 Q106 26 106 34Z" fill="#c0392b"/>'],
      [
        'Guitar',
        `<circle cx="96" cy="132" r="16" fill="#c0392b"/><circle cx="110" cy="122" r="12" fill="#c0392b"/><path d="M88 128 l12 -6 l-4 8 l10 -4" stroke="${GOLD}" stroke-width="2.5" fill="none" stroke-linejoin="round"/><rect x="96" y="120" width="12" height="4" rx="1" fill="${INK}" transform="rotate(-40 102 122)"/><rect x="88" y="132" width="12" height="4" rx="1" fill="${INK}" transform="rotate(-40 94 134)"/>`
      ],
      [
        'Guitar neck',
        `${limb('M112 118 L166 70', '#6e4420', '#4a2c14', 6)}<rect x="162" y="58" width="12" height="18" rx="3" fill="#1c1c22" transform="rotate(48 168 67)"/><path d="M124 108 l4 4 M136 97 l4 4 M148 87 l4 4" stroke="#d5dbdb" stroke-width="1.5"/>`
      ],
      [
        'Gauntlets',
        `${limb('M72 88 L64 114 L94 130', STEEL, STEEL_DARK, 14)}${handAt(97, 131, STEEL_DARK)}${limb('M128 88 L146 104 L152 90', STEEL, STEEL_DARK, 14)}${handAt(153, 86, STEEL_DARK)}`
      ],
      [
        'Rock waves',
        `<path d="M172 120 l6 -8 l-4 0 l6 -8 M184 124 l6 -8 l-4 0 l6 -8" stroke="${GOLD}" stroke-width="2.5" fill="none" stroke-linejoin="round"/>${song(20, 70, '#f5b041')}`
      ]
    ]
  },

  penguin: {
    name: 'Shuffling Penguin',
    emoji: '🐧',
    about: 'Shuffles along to the twelve-bar blues',
    song: 'twelve-bar-shuffle-guitarknight-original',
    parts: [
      [
        'Ice floe',
        '<path d="M24 186 Q26 176 44 176 H156 Q174 176 176 186 Q100 196 24 186Z" fill="#d6eaf8"/><path d="M34 180 H70 M120 182 H160" stroke="#aed6f1" stroke-width="2"/>'
      ],
      [
        'Feet',
        '<ellipse cx="82" cy="180" rx="12" ry="5" fill="#f39c12"/><ellipse cx="122" cy="170" rx="12" ry="5" fill="#f39c12" transform="rotate(-20 122 170)"/>'
      ],
      ['Body', '<ellipse cx="100" cy="120" rx="40" ry="56" fill="#2c3e50"/>'],
      [
        'White belly',
        `<ellipse cx="100" cy="134" rx="28" ry="38" fill="${WHITE}"/><circle cx="90" cy="88" r="12" fill="${WHITE}"/><circle cx="110" cy="88" r="12" fill="${WHITE}"/>`
      ],
      [
        'Flippers',
        '<ellipse cx="58" cy="104" rx="9" ry="26" transform="rotate(-40 58 104)" fill="#2c3e50"/><ellipse cx="142" cy="124" rx="9" ry="24" transform="rotate(-20 142 124)" fill="#2c3e50"/>'
      ],
      [
        'Eyes',
        `<g fill="${INK}"><circle cx="90" cy="86" r="3.5"/><circle cx="110" cy="86" r="3.5"/></g><g fill="${WHITE}"><circle cx="91" cy="85" r="1.2"/><circle cx="111" cy="85" r="1.2"/></g>`
      ],
      ['Beak', '<path d="M92 94 H108 L100 104Z" fill="#f39c12"/>'],
      [
        'Rosy cheeks',
        '<circle cx="82" cy="98" r="4.5" fill="#f1948a" opacity=".75"/><circle cx="118" cy="98" r="4.5" fill="#f1948a" opacity=".75"/>'
      ],
      [
        'Bow tie',
        '<path d="M100 114 L88 107 V121Z M100 114 L112 107 V121Z" fill="#c0392b"/><circle cx="100" cy="114" r="3" fill="#922b21"/>'
      ],
      [
        'Straw boater',
        '<ellipse cx="100" cy="68" rx="24" ry="5" fill="#e9c46a"/><rect x="86" y="52" width="28" height="16" rx="2" fill="#f4d58d"/><rect x="86" y="60" width="28" height="5" fill="#2e86c1"/><ellipse cx="100" cy="52" rx="14" ry="2.5" fill="#e9c46a"/>'
      ],
      [
        'Cane',
        `<path d="M152 144 L160 186 M152 144 Q150 132 160 132 Q168 134 166 142" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="160" cy="186" r="2.5" fill="${WHITE}"/>`
      ],
      [
        'Shuffle notes',
        `${song(146, 64)}<path d="M60 168 q-6 4 -10 0 M60 176 q-8 4 -14 0" stroke="${WHITE}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>`
      ]
    ]
  },

  shyShadow: {
    name: 'Shy Shadow',
    emoji: '🌑',
    about: 'Hides in the dark, humming along',
    song: 'demons-imagine-dragons',
    parts: [
      ['Soft glow', `${shadow}<ellipse cx="100" cy="118" rx="64" ry="68" fill="#a569bd" opacity=".1"/>`],
      [
        'Wispy tail',
        `<path d="M64 156 Q66 184 84 174 Q94 190 104 174 Q116 190 124 172 Q140 182 136 156Z" fill="${SHADOW}"/>`
      ],
      ['Body', `<path d="M62 162 Q56 70 100 58 Q144 70 138 162 Q100 172 62 162Z" fill="${SHADOW}"/>`],
      ['Tummy glow', `<ellipse cx="100" cy="136" rx="22" ry="20" fill="${SHADOW_LIGHT}" opacity=".7"/>`],
      [
        'Tiny horns',
        `<path d="M80 70 Q78 52 86 48 Q88 58 90 64Z M120 70 Q122 52 114 48 Q112 58 110 64Z" fill="${SHADOW_LIGHT}"/>`
      ],
      [
        'Big eyes',
        `<g fill="${WHITE}"><ellipse cx="87" cy="98" rx="10" ry="12"/><ellipse cx="113" cy="98" rx="10" ry="12"/></g>`
      ],
      [
        'Pupils',
        `<g fill="${INK}"><circle cx="83" cy="102" r="5.5"/><circle cx="109" cy="102" r="5.5"/></g><g fill="${WHITE}"><circle cx="85" cy="100" r="1.8"/><circle cx="111" cy="100" r="1.8"/></g>`
      ],
      [
        'Blush',
        '<ellipse cx="75" cy="116" rx="6" ry="4" fill="#f1948a" opacity=".8"/><ellipse cx="125" cy="116" rx="6" ry="4" fill="#f1948a" opacity=".8"/>'
      ],
      [
        'Shy smile',
        `<path d="M94 120 q3 3 6 0 q3 3 6 0" stroke="${WHITE}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
      ],
      [
        'Little arms',
        `${limb('M66 128 Q58 120 70 112', SHADOW, '#463870', 10)}${limb('M134 126 Q148 128 156 118', SHADOW, '#463870', 10)}`
      ],
      [
        'Lantern',
        `<path d="M158 114 V120" stroke="${INK}" stroke-width="2"/><circle cx="158" cy="132" r="18" fill="#f5b041" opacity=".25"/><rect x="150" y="120" width="16" height="22" rx="7" fill="#f5b041"/><path d="M150 126 H166 M150 136 H166" stroke="#ca6f1e" stroke-width="1.5"/><rect x="153" y="118" width="10" height="3" fill="#ca6f1e"/><rect x="153" y="141" width="10" height="3" fill="#ca6f1e"/>`
      ],
      [
        'Fireflies',
        ['40 60', '164 46', '30 132', '178 88', '50 26']
          .map((p) => {
            const [x, y] = p.split(' ');
            return `<circle cx="${x}" cy="${y}" r="6" fill="#f9e79f" opacity=".3"/><circle cx="${x}" cy="${y}" r="2.5" fill="#f9e79f"/>`;
          })
          .join('')
      ]
    ]
  }
};
