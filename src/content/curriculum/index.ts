// The GuitarKnight quest: eight worlds, each one unit of lessons ending in a checkpoint, plus the
// Christmas Recital. Every lesson teaches one new thing in the same pattern (see build.ts):
// watch → play with help → play on your own → use it in a real song.
//
//   1 Meadowvale 🏡        first chords and songs           meadowvale.ts
//   2 Whispering Woods 🌲  down-up strumming, campfire songs woods.ts
//   3 Echo Caverns 💎      reading tunes, ear games         caverns.ts
//   4 Moonlit Marsh 🌙     minor chords, picking            marsh.ts
//   5 Ember Peaks 🌋       pop strum, power chords, blues   peaks.ts
//   6 Cloud Citadel ☁️     colour chords, hymns             citadel.ts
//     🎄 Christmas Recital Hark! and Angels                 recital.ts
//   7 Frostfjord ❄️        winter carols                    frostfjord.ts
//   8 The Knight's Castle 🏰 the barre ladder                castle.ts
//
// Nothing is locked: any lesson can be opened or skipped, and passing a checkpoint completes its
// whole unit. Barre strength is built a minute at a time from world 4 (the finger gym lessons), so
// the full barre in the castle is one more small step.
import { CASTLE } from './castle';
import { CAVERNS } from './caverns';
import { CITADEL } from './citadel';
import { FROSTFJORD } from './frostfjord';
import { MARSH } from './marsh';
import { MEADOWVALE } from './meadowvale';
import { PEAKS } from './peaks';
import { RECITAL } from './recital';
import type { Lesson, Unit, World, WorldId } from './types';
import { WOODS } from './woods';

export type { Lesson, Step, Unit, World, WorldId } from './types';

export const WORLDS: Record<WorldId, World> = {
  meadowvale: {
    name: 'Meadowvale',
    emoji: '🏡',
    about: 'First chords, a steady beat, and your first songs.',
    art: 'Sunny storybook watercolour, thatched cottages, hedgerows'
  },
  woods: {
    name: 'Whispering Woods',
    emoji: '🌲',
    about: 'Down-up strumming and campfire songs.',
    art: 'Deep greens, dappled light, fireflies, a campfire glade'
  },
  caverns: {
    name: 'Echo Caverns',
    emoji: '💎',
    about: 'Reading tunes, ear training and Echo games.',
    art: 'Glowing crystals in blues and purples, sound rings rippling'
  },
  marsh: {
    name: 'Moonlit Marsh',
    emoji: '🌙',
    about: 'Minor chords that sound sad. Picking with your fingers. House of the Rising Sun.',
    art: "Misty night palette, moon on still water, will-o'-wisps"
  },
  peaks: {
    name: 'Ember Peaks',
    emoji: '🌋',
    about: 'Power chords, rock riffs, palm muting and the blues.',
    art: 'Bold comic-book volcano, lava glow, a friendly dragon'
  },
  citadel: {
    name: 'Cloud Citadel',
    emoji: '☁️',
    about: 'Colour chords, hymns and carols — home of Hark! and Angels.',
    art: "Gold and white cloud towers, banners, heralds' trumpets"
  },
  frostfjord: {
    name: 'Frostfjord',
    emoji: '❄️',
    about: 'Winter carols and the Snowman.',
    art: 'Crisp papercut snowscape, northern lights, ice blues'
  },
  castle: {
    name: "The Knight's Castle",
    emoji: '🏰',
    about: 'The barre ladder, ending with the full barre.',
    art: 'Heraldic tapestry style, stone, pennants, a throne room'
  },
  bonus: {
    name: 'Christmas Recital',
    emoji: '🎄',
    about: 'Get ready for the Christmas recital. Open any time.',
    art: 'A snowy town at dusk: a Nativity scene, a lit Christmas tree, presents and falling snow'
  }
};

/** Every unit, in quest order. */
export const UNITS: Unit[] = [MEADOWVALE, WOODS, CAVERNS, MARSH, PEAKS, CITADEL, ...RECITAL, FROSTFJORD, CASTLE];

/** Every lesson in quest order, each with a link back to its unit. */
export const ALL_LESSONS: (Lesson & { unit: Unit })[] = UNITS.flatMap((u) => u.lessons.map((l) => ({ ...l, unit: u })));

/** The worlds in quest order (the eight, plus the Christmas Recital where it falls). */
export const WORLD_ORDER: WorldId[] = [...new Set(UNITS.map((u) => u.world))];
