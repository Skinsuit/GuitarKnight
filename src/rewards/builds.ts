// Reward builds: each finished quest lesson adds one part to the player's chosen build (robot,
// airplane, rocket, silly monster). 12 parts per build. Each part is a small piece of SVG (in a
// 200 x 200 box), drawn in order.
import type { Progress } from '../storage/saveData';
import type { Figure } from './characters';

export const PARTS_PER_BUILD = 12;

export const BUILDS: Record<string, Figure> = {
  robot: {
    name: 'Robot',
    emoji: '🤖',
    parts: [
      ['Left foot', '<rect x="58" y="172" width="34" height="14" rx="5" fill="#5d6d7e"/>'],
      ['Right foot', '<rect x="108" y="172" width="34" height="14" rx="5" fill="#5d6d7e"/>'],
      [
        'Legs',
        '<rect x="68" y="140" width="16" height="34" rx="4" fill="#aab7b8"/><rect x="116" y="140" width="16" height="34" rx="4" fill="#aab7b8"/>'
      ],
      ['Body', '<rect x="52" y="80" width="96" height="64" rx="12" fill="#2e86ab"/>'],
      [
        'Control panel',
        '<rect x="70" y="94" width="60" height="34" rx="6" fill="#1b4f72"/><circle cx="84" cy="111" r="6" fill="#f2c14e"/><circle cx="100" cy="111" r="6" fill="#e4572e"/><circle cx="116" cy="111" r="6" fill="#3bb273"/>'
      ],
      ['Left arm', '<rect x="26" y="84" width="24" height="52" rx="10" fill="#aab7b8"/>'],
      ['Right arm', '<rect x="150" y="84" width="24" height="52" rx="10" fill="#aab7b8"/>'],
      [
        'Claws',
        '<path d="M28 136 l-6 14 M38 138 v14 M48 136 l6 14 M152 136 l-6 14 M162 138 v14 M172 136 l6 14" stroke="#5d6d7e" stroke-width="5" stroke-linecap="round"/>'
      ],
      [
        'Head',
        '<rect x="92" y="68" width="16" height="14" fill="#5d6d7e"/><rect x="62" y="24" width="76" height="48" rx="12" fill="#3bb273"/>'
      ],
      [
        'Face',
        '<circle cx="85" cy="44" r="10" fill="#fff"/><circle cx="115" cy="44" r="10" fill="#fff"/><circle cx="87" cy="46" r="4.5" fill="#14161c"/><circle cx="113" cy="46" r="4.5" fill="#14161c"/><rect x="80" y="60" width="40" height="5" rx="2.5" fill="#14161c"/>'
      ],
      [
        'Antenna',
        '<line x1="100" y1="24" x2="100" y2="8" stroke="#5d6d7e" stroke-width="4"/><circle cx="100" cy="7" r="6" fill="#e4572e"/>'
      ],
      [
        'Guitar!',
        '<g transform="rotate(-30 100 150)"><rect x="96" y="96" width="8" height="46" fill="#8e5b2f"/><ellipse cx="100" cy="152" rx="20" ry="16" fill="#d35400"/><ellipse cx="100" cy="166" rx="24" ry="16" fill="#d35400"/><circle cx="100" cy="156" r="5" fill="#14161c"/></g>'
      ]
    ]
  },
  airplane: {
    name: 'Airplane',
    emoji: '✈️',
    parts: [
      [
        'Clouds',
        '<ellipse cx="40" cy="170" rx="30" ry="12" fill="#ecf0f1" opacity=".5"/><ellipse cx="165" cy="40" rx="26" ry="10" fill="#ecf0f1" opacity=".5"/>'
      ],
      ['Body', '<ellipse cx="100" cy="100" rx="78" ry="20" fill="#ecf0f1"/>'],
      ['Nose', '<path d="M170 92 q20 8 0 16 z" fill="#e4572e"/>'],
      ['Tail fin', '<path d="M26 98 L14 56 L40 56 L56 92 z" fill="#2e86ab"/>'],
      ['Tail wing', '<path d="M22 100 L4 114 L36 112 z" fill="#2e86ab"/>'],
      ['Main wing', '<path d="M86 104 L64 160 L94 160 L122 106 z" fill="#2e86ab"/>'],
      ['Cockpit', '<path d="M142 88 q18 0 26 10 l-26 0 z" fill="#5dade2"/>'],
      [
        'Windows',
        '<circle cx="66" cy="96" r="5" fill="#5dade2"/><circle cx="84" cy="96" r="5" fill="#5dade2"/><circle cx="102" cy="96" r="5" fill="#5dade2"/><circle cx="120" cy="96" r="5" fill="#5dade2"/>'
      ],
      ['Stripe', '<rect x="30" y="106" width="140" height="5" fill="#e4572e"/>'],
      [
        'Propeller',
        '<rect x="186" y="74" width="5" height="52" rx="2" fill="#5d6d7e"/><circle cx="188" cy="100" r="5" fill="#f2c14e"/>'
      ],
      [
        'Wheels',
        '<line x1="120" y1="118" x2="120" y2="134" stroke="#5d6d7e" stroke-width="4"/><circle cx="120" cy="138" r="7" fill="#14161c"/><line x1="70" y1="118" x2="70" y2="134" stroke="#5d6d7e" stroke-width="4"/><circle cx="70" cy="138" r="7" fill="#14161c"/>'
      ],
      [
        'Banner',
        '<line x1="4" y1="104" x2="-8" y2="104" stroke="#aaa"/><rect x="-58" y="94" width="50" height="20" fill="#f2c14e"/><text x="-33" y="108" font-size="10" text-anchor="middle" font-weight="800" fill="#14161c">ROCK!</text>'
      ]
    ]
  },
  rocket: {
    name: 'Rocket',
    emoji: '🚀',
    parts: [
      [
        'Stars',
        '<circle cx="30" cy="30" r="2" fill="#f2c14e"/><circle cx="170" cy="50" r="2" fill="#f2c14e"/><circle cx="40" cy="120" r="1.5" fill="#f2c14e"/><circle cx="165" cy="140" r="2" fill="#f2c14e"/>'
      ],
      ['Body', '<rect x="75" y="60" width="50" height="100" rx="8" fill="#ecf0f1"/>'],
      ['Nose cone', '<path d="M75 62 Q100 0 125 62 z" fill="#e4572e"/>'],
      ['Left fin', '<path d="M75 120 L50 168 L75 158 z" fill="#e4572e"/>'],
      ['Right fin', '<path d="M125 120 L150 168 L125 158 z" fill="#e4572e"/>'],
      ['Window', '<circle cx="100" cy="92" r="15" fill="#5d6d7e"/><circle cx="100" cy="92" r="11" fill="#5dade2"/>'],
      [
        'Astronaut',
        '<circle cx="100" cy="94" r="6" fill="#fdebd0"/><circle cx="98" cy="93" r="1" fill="#14161c"/><circle cx="102" cy="93" r="1" fill="#14161c"/>'
      ],
      [
        'Stripes',
        '<rect x="75" y="122" width="50" height="6" fill="#2e86ab"/><rect x="75" y="134" width="50" height="6" fill="#2e86ab"/>'
      ],
      ['Engine', '<rect x="85" y="158" width="30" height="10" fill="#5d6d7e"/>'],
      [
        'Flames',
        '<path d="M88 168 Q100 205 112 168 z" fill="#f2c14e"/><path d="M93 168 Q100 192 107 168 z" fill="#e4572e"/>'
      ],
      ['Middle fin', '<rect x="97" y="138" width="6" height="30" fill="#c0392b"/>'],
      [
        'Flag',
        '<line x1="125" y1="70" x2="145" y2="56" stroke="#5d6d7e" stroke-width="2"/><path d="M145 56 l14 2 l-10 10 z" fill="#3bb273"/>'
      ]
    ]
  },
  monster: {
    name: 'Silly monster',
    emoji: '👾',
    parts: [
      ['Body', '<ellipse cx="100" cy="115" rx="56" ry="58" fill="#8e44ad"/>'],
      [
        'Feet',
        '<ellipse cx="74" cy="176" rx="18" ry="9" fill="#6c3483"/><ellipse cx="126" cy="176" rx="18" ry="9" fill="#6c3483"/>'
      ],
      ['Belly', '<ellipse cx="100" cy="130" rx="32" ry="30" fill="#d2b4de"/>'],
      ['Eye one', '<circle cx="80" cy="84" r="14" fill="#fff"/><circle cx="82" cy="86" r="6" fill="#14161c"/>'],
      ['Eye two', '<circle cx="120" cy="84" r="14" fill="#fff"/><circle cx="118" cy="86" r="6" fill="#14161c"/>'],
      ['Eye three!', '<circle cx="100" cy="64" r="10" fill="#fff"/><circle cx="100" cy="66" r="4" fill="#14161c"/>'],
      ['Mouth', '<path d="M76 108 Q100 128 124 108 z" fill="#14161c"/>'],
      ['Teeth', '<path d="M84 110 l4 7 l4 -7 z M108 110 l4 7 l4 -7 z" fill="#fff"/>'],
      ['Horns', '<path d="M62 70 L52 36 L76 62 z M138 70 L148 36 L124 62 z" fill="#f2c14e"/>'],
      [
        'Arms',
        '<path d="M46 110 q-26 -10 -30 -30" stroke="#8e44ad" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M154 110 q26 -10 30 -30" stroke="#8e44ad" stroke-width="12" fill="none" stroke-linecap="round"/>'
      ],
      [
        'Spots',
        '<circle cx="62" cy="130" r="5" fill="#a569bd"/><circle cx="140" cy="140" r="6" fill="#a569bd"/><circle cx="136" cy="112" r="4" fill="#a569bd"/>'
      ],
      [
        'Party hat',
        '<path d="M86 52 L100 14 L114 52 z" fill="#3bb273"/><circle cx="100" cy="14" r="5" fill="#e4572e"/>'
      ]
    ]
  }
};

/** Adds one part: 'part', 'finished' (a build was just completed) or 'banked' (no build chosen yet). */
export function awardPart(progress: Progress): 'part' | 'finished' | 'banked' {
  if (progress.build && progress.build.parts < PARTS_PER_BUILD) {
    progress.build.parts++;
    if (progress.build.parts === PARTS_PER_BUILD) {
      progress.gallery.push(progress.build.kind);
      progress.lastFinished = progress.build.kind;
      progress.build = null;
      return 'finished';
    }
    return 'part';
  }
  progress.bank++;
  return 'banked';
}

/** Starts a new build; parts saved in the bank go into it straight away. */
export function chooseBuild(progress: Progress, kind: string): void {
  const start = Math.min(PARTS_PER_BUILD - 1, progress.bank);
  progress.bank -= start;
  progress.build = { kind, parts: start };
}
