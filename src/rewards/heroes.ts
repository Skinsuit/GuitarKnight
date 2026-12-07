// The five heroes a player can be: the knight, the rock star, the civilian pilot, the naval aviator and
// the Roman legionary. They all walk the same quest: the same five slots, the same 25 lessons earning
// one item each (rewards/knight.ts → KNIGHT_GEAR holds the ladder) and nine ranks, one for each world's
// checkpoint. What differs is what the items and ranks are called, how he is named, and his home.
// Data only, so the knight's module can name things for any hero without an import loop.
//
// The drawings are ui/hero/KnightView.svelte (the knight) and ui/hero/heroArt.ts (the other four).
import type { Slot } from './knight';

export type Profession = 'knight' | 'rock' | 'civil' | 'naval' | 'roman';

/** The six names in a slot: what he starts with (0), then the five items in ladder order. */
type Six = [string, string, string, string, string, string];

export interface HeroKind {
  id: Profession;
  /** "Rock star". */
  name: string;
  emoji: string;
  /** One line for the picker. */
  blurb: string;
  /** Every slot's names, from the starting gear (0) to the fifth item. */
  gear: Record<Slot, Six>;
  /** Nine rank titles: the start, then one for each world's checkpoint. */
  ranks: string[];
  /** How a rank is given, where that is part of the story (rank index → note). */
  notes: Partial<Record<number, string>>;
  /** What the hero card says once he has the top rank. */
  top: string;
  /**
   * His home: the trophy hall, named and themed for him. `color` tints his card; `hall` is the 3D hall's
   * background, floor and back wall.
   */
  home: { name: string; emoji: string; color: string; hall: { bg: number; floor: number; wall: number } };
  /**
   * Ride items from this level on are vehicles or animals that stand beside him: drawn only in the
   * full picture, not when he stands alone or in a portrait.
   */
  rideFrom: number;
}

export const HERO_KINDS: Record<Profession, HeroKind> = {
  knight: {
    id: 'knight',
    top: '👑 Champion of the realm!',
    name: 'Knight',
    emoji: '🛡️',
    blurb: 'From peasant to Champion of the Knight King, with a dragon to ride.',
    gear: {
      head: ['Bare head', 'Leather hood', 'Chainmail hood', 'Nasal helm', 'Great helm', 'Plumed armet'],
      body: [
        'Patched tunic and rope belt',
        'Wool cloak',
        'Leather jerkin',
        'Chainmail',
        'Brigandine with fur-lined cape',
        'Full plate armor'
      ],
      hands: [
        'Empty hands',
        'Wooden shield',
        'Lantern',
        'Sword and dragon-scale shield',
        'Banner with his own crest',
        'Plate gauntlets'
      ],
      ride: ['Barefoot', 'Leather boots', 'A pony', 'A warhorse', 'Golden spurs', 'A flying dragon'],
      guitar: [
        'Stick-and-string guitar',
        'Cigar-box guitar',
        'Acoustic guitar',
        'Acoustic painted with his crest',
        'The shining lute-guitar',
        'Gold-and-silver magic lute-guitar'
      ]
    },
    ranks: [
      'Peasant',
      'Stable boy',
      'Page',
      'Sword-apprentice',
      'Armor-apprentice',
      'Squire',
      'Knight',
      'Master of Horse',
      'Champion'
    ],
    notes: { 6: 'dubbed by the Herald', 8: 'crowned by the Knight King' },
    home: {
      name: 'Castle hall',
      emoji: '🏰',
      color: '#c9a227',
      hall: { bg: 0x1a1226, floor: 0x2a1c34, wall: 0x3a2444 }
    },
    rideFrom: 2
  },
  rock: {
    id: 'rock',
    top: '🌟 A Rock Legend!',
    name: 'Rock star',
    emoji: '🎤',
    blurb: 'From busking for coins to a stadium show, with a private jet.',
    gear: {
      head: ['Beanie', 'Sunglasses', 'Bandana', 'Headphones', 'Rock-star hairdo', 'Headset microphone'],
      body: [
        'Thrift-shop T-shirt',
        'Denim jacket',
        'Band T-shirt',
        'Leather jacket',
        "Long coat with the band's logo",
        'Sequined stage jacket'
      ],
      hands: ['Hat for coins', 'Guitar picks', 'Microphone', 'Effects pedals', 'Band banner', 'Gold microphone'],
      ride: ['Sneakers', 'Skateboard', 'An old van', 'Motorbike', 'Tour bus', 'Private jet'],
      guitar: [
        'Thrift-shop guitar',
        'Practice amp',
        'First electric guitar',
        'Stack of amps',
        'Sparkly stage guitar and stage lights',
        'Signature guitar and pyrotechnics'
      ]
    },
    ranks: [
      'Busker',
      'Roadie',
      'Garage band',
      'Opening act',
      'Backup guitar',
      'Lead guitarist',
      'Headliner',
      'World Tour',
      'Rock Legend'
    ],
    notes: { 8: 'after a stadium show' },
    home: {
      name: 'Green room',
      emoji: '🎸',
      color: '#8338ec',
      hall: { bg: 0x0f1d16, floor: 0x1d2b23, wall: 0x24432f }
    },
    rideFrom: 2
  },
  civil: {
    id: 'civil',
    top: '✈️ Captain of the skies!',
    name: 'Civilian pilot',
    emoji: '✈️',
    blurb: 'From hangar helper to Captain of a 747.',
    gear: {
      head: [
        'Cap',
        'Headset',
        'Aviator sunglasses',
        'Noise-canceling headset',
        'Air show helmet',
        "First officer's hat"
      ],
      body: [
        'Overalls',
        'Airfield polo shirt',
        'Leather flight jacket',
        'Instrument rating patch',
        'Two-stripe epaulettes',
        'Four-stripe epaulettes'
      ],
      hands: [
        'Empty hands',
        'Kneeboard',
        'Logbook',
        'Night-flying flashlight',
        'Air show smoke canisters',
        'Crew gear bag'
      ],
      ride: [
        'Bicycle to the airfield',
        'A glider ride',
        'A bush plane with big tires',
        'A cargo twin',
        'An aerobatic biplane',
        'A 747 jet'
      ],
      guitar: [
        'Plastic guitar',
        'Ukulele',
        'Travel guitar',
        'Acoustic in a flight case',
        'Electric guitar with wing decals',
        "Captain's guitar with gold wings"
      ]
    },
    ranks: [
      'Hangar helper',
      'Student pilot',
      'Sport pilot',
      'Private pilot',
      'Bush pilot',
      'Cargo pilot',
      'Air show aerobat',
      'First officer',
      'Captain'
    ],
    notes: { 1: 'after a first solo flight (and the shirt-tail cut)' },
    home: { name: 'Hangar', emoji: '🛩️', color: '#4ea8de', hall: { bg: 0x161d26, floor: 0x3a3f46, wall: 0x2f4a5f } },
    rideFrom: 0
  },
  naval: {
    id: 'naval',
    top: '⚓ Admiral of the fleet!',
    name: 'Naval aviator',
    emoji: '🛫',
    blurb: 'From cadet to Admiral, landing jets on an aircraft carrier.',
    gear: {
      head: [
        'Cap',
        'Oxygen mask',
        'Helmet with visor',
        'His call sign on the helmet',
        'Night-vision goggles',
        'F-35 style pilot helmet'
      ],
      body: [
        'Plain flight suit',
        'Name tape on the flight suit',
        'G-suit',
        'Squadron patch',
        'Survival vest',
        'Squadron scarf'
      ],
      hands: [
        'Empty hands',
        'Flight gloves',
        'Kneeboard with checklists',
        "Pilot's watch",
        'Green night-vision penlight',
        'Pickle switch'
      ],
      ride: [
        'On foot',
        'A ride in a propeller trainer',
        'A jet trainer',
        'A fighter jet',
        'Carrier landing (tailhook)',
        'The flypast'
      ],
      guitar: [
        'Plastic guitar',
        'Guitar case with a squadron sticker',
        'Steel-string guitar',
        'Acoustic with his call sign',
        'Electric guitar',
        'Electric guitar with squadron markings'
      ]
    },
    ranks: ['Cadet', 'Ensign', 'LTJG', 'Lieutenant', 'LCDR', 'CDR', 'CAPT', 'Rear Admiral', 'Admiral'],
    notes: { 1: 'after a first solo flight', 3: 'pinned with his wings of gold' },
    home: {
      name: 'Ready room',
      emoji: '⚓',
      color: '#2f6f9f',
      hall: { bg: 0x101827, floor: 0x2a3442, wall: 0x1e3350 }
    },
    rideFrom: 1
  },
  roman: {
    id: 'roman',
    top: '🏛️ General of Rome!',
    name: 'Roman legionary',
    emoji: '🏛️',
    blurb: 'From recruit to General, crowned with laurel in a Roman triumph.',
    gear: {
      head: [
        'Bare head',
        'Montefortino helmet',
        'Galea helmet',
        'Galea with a horsehair plume',
        'Polished cavalry face mask',
        'Tall-crested eques helmet'
      ],
      body: [
        'Wool tunic',
        'Belt with apron',
        'Mail armor (lorica hamata)',
        'Segmented armor (lorica segmentata) and red cloak',
        'Bronze scale armor and fur cloak',
        'Bronze muscle cuirass'
      ],
      hands: [
        'Pack on a pole',
        'Curved scutum shield',
        'Gladius',
        'Pilum',
        'Cohort standard (signum)',
        'The eagle standard'
      ],
      ride: ['Sandals', 'Hobnailed caligae', 'A mule', 'A horse', 'A two-horse chariot', 'A four-horse chariot'],
      guitar: [
        'Lyre-guitar',
        'Seven-string lyre',
        'Cithara',
        'Tortoise-shell lyre',
        'Ivory-inlaid lyre-guitar',
        'Golden triumph lyre-guitar'
      ]
    },
    ranks: [
      'Recruit',
      'Legionary',
      'Veteranus',
      'Optio',
      'Centurio',
      'Primus Pilus',
      'Praefectus',
      'Tribunus',
      'General'
    ],
    notes: { 8: 'in a Roman triumph, crowned with the laurel wreath' },
    home: { name: 'Barracks', emoji: '⚔️', color: '#a4161a', hall: { bg: 0x22160f, floor: 0x5a4030, wall: 0x6b3a2a } },
    rideFrom: 2
  }
};

/** The heroes in picker order. */
export const PROFESSIONS: Profession[] = ['knight', 'rock', 'civil', 'naval', 'roman'];

export const isProfession = (x: unknown): x is Profession => typeof x === 'string' && x in HERO_KINDS;

/** The naval aviator gets his call sign with his wings, at this rank (Lieutenant). */
export const CALL_SIGN_RANK = 3;
/** A call sign: up to this many letters. */
export const CALL_SIGN_MAX = 8;

/** A call sign as typed: letters only, upper case, at most CALL_SIGN_MAX of them. */
export const cleanCallSign = (s: string): string =>
  s
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, CALL_SIGN_MAX);

/**
 * The hero's name as he is called at his rank: "Sir Leo" (knight), "Captain Leo" (civilian pilot, at Captain),
 * Leo "Strum" (naval aviator, from Lieutenant on, once he has a call sign), or just "Leo".
 */
export function heroTitle(kind: Profession, name: string, rank: number, callSign?: string): string {
  const n = name.trim() || HERO_KINDS[kind].name;
  if (kind === 'knight') return `Sir ${name.trim() || 'Knight'}`;
  if (kind === 'civil' && rank >= 8) return `Captain ${n}`;
  if (kind === 'naval' && rank >= CALL_SIGN_RANK && callSign) {
    const cs = callSign.charAt(0) + callSign.slice(1).toLowerCase();
    return `${n} “${cs}”`;
  }
  return n;
}
