// Knight stage (intermediate), units 8–11: colour chords, slash chords, and barre chords in small steps.
import type { Unit } from './types';
import { gym, songQuest } from './helpers';

export const KNIGHT_UNITS: Unit[] = [
  {
    id: 'k1',
    stage: 'knight',
    title: 'Colour chords',
    emoji: '🎨',
    about:
      'Sus and add9 chords: move one finger and a plain chord starts to shimmer. Boss songs: Drawbridge and Stained Glass.',
    lessons: [
      {
        id: 'k1l1',
        title: 'Sus chords',
        steps: [
          {
            type: 'tip',
            title: 'Suspended!',
            text: 'A sus chord swaps one note of the chord for its neighbour, so it sounds like it is hanging in the air, waiting to come home. From D: add your pinky on the high E string, 3rd fret (Dsus4). Take it off again (D). Lift your middle finger so the high E string rings open (Dsus2). One finger moves, the rest stay put.'
          },
          {
            type: 'change',
            title: 'D ↔ Dsus4',
            chords: ['D', 'Dsus4'],
            bpm: 70,
            beats: 2,
            goal: 'Only the pinky moves.'
          },
          {
            type: 'change',
            title: 'D ↔ Dsus2',
            chords: ['D', 'Dsus2'],
            bpm: 70,
            beats: 2,
            goal: 'Only the middle finger lifts.'
          },
          {
            type: 'change',
            title: 'A ↔ Asus4',
            chords: ['A', 'Asus4'],
            bpm: 70,
            beats: 2,
            goal: 'Pinky on the B string, 3rd fret.'
          },
          {
            type: 'change',
            title: 'A ↔ Asus2',
            chords: ['A', 'Asus2'],
            bpm: 70,
            beats: 2,
            goal: 'Lift one finger: the B string rings open.'
          },
          {
            type: 'song',
            title: 'Drawbridge: verse',
            song: 'Drawbridge',
            mode: 'chords',
            bpm: 65,
            loop: 0,
            goal: 'Loop the verse — hear the sus chords wobble.'
          }
        ]
      },
      songQuest('k1l2', 'Drawbridge'),
      {
        id: 'k1l3',
        title: 'Anchor fingers',
        steps: [
          {
            type: 'tip',
            title: 'Drop the anchor',
            text: 'G, Cadd9, Em7 and Dsus4 all keep a finger on the high E string, 3rd fret. Leave it down like an anchor and move the other fingers around it. Your changes get faster, and the chords melt into each other.'
          },
          {
            type: 'change',
            title: 'G ↔ Cadd9',
            chords: ['G', 'Cadd9'],
            bpm: 70,
            beats: 4,
            goal: 'Two fingers hop over one string each. The anchor stays.'
          },
          {
            type: 'change',
            title: 'Cadd9 ↔ Dsus4',
            chords: ['Cadd9', 'Dsus4'],
            bpm: 65,
            beats: 4,
            goal: 'Anchor down the whole time.'
          },
          {
            type: 'change',
            title: 'Em7 ↔ Cadd9',
            chords: ['Em7', 'Cadd9'],
            bpm: 65,
            beats: 4,
            goal: 'Smooth switches.'
          },
          {
            type: 'change',
            title: 'The whole family',
            chords: ['G', 'Cadd9', 'Em7', 'Dsus4'],
            bpm: 70,
            beats: 4,
            goal: 'Round and round without lifting the anchor.'
          },
          gym(3, 4, 'Moving the gym down the neck: fret 3 is a bit stiffer than fret 5.')
        ]
      },
      songQuest('k1l4', 'Stained Glass'),
      {
        id: 'k1l5',
        title: 'Old songs, new colours',
        steps: [
          {
            type: 'tip',
            title: 'Star levels',
            text: 'Songs with ★★ next to their name have a harder level with richer chords. Open a song and tap the stars to switch. You already know how these songs go — now dress them up.'
          },
          {
            type: 'change',
            title: 'G ↔ Gsus4',
            chords: ['G', 'Gsus4'],
            bpm: 65,
            beats: 4,
            goal: 'One finger lands on the B string, 1st fret.'
          },
          {
            type: 'song',
            title: 'Red River Valley ★★',
            song: 'Red River Valley',
            level: 1,
            mode: 'chords',
            bpm: 70,
            goal: 'Sus colours, pop strum.'
          },
          {
            type: 'change',
            title: 'Am ↔ Asus2',
            chords: ['Am', 'Asus2'],
            bpm: 65,
            beats: 3,
            goal: 'Lift your 1st finger and let the B string ring.'
          },
          {
            type: 'song',
            title: 'Scarborough Fair ★★',
            song: 'Scarborough Fair',
            level: 1,
            mode: 'chords',
            bpm: 65,
            goal: 'Picked, with sus and maj7 colours.'
          }
        ]
      }
    ],
    test: [
      {
        type: 'song',
        title: '🏆 Stained Glass at 100',
        song: 'Stained Glass',
        mode: 'chords',
        bpm: 100,
        goal: 'The anchor never lifts.'
      },
      {
        type: 'song',
        title: 'Drawbridge ★★ at 90',
        song: 'Drawbridge',
        level: 1,
        mode: 'chords',
        bpm: 90,
        goal: 'Two chords in a bar.'
      },
      {
        type: 'song',
        title: 'Red River Valley ★★ at 95',
        song: 'Red River Valley',
        level: 1,
        mode: 'chords',
        bpm: 95,
        goal: 'Full speed.'
      }
    ]
  },
  {
    id: 'k2',
    stage: 'knight',
    title: 'Sevenths & walking bass',
    emoji: '🎷',
    about:
      'Dreamy seventh chords, and slash chords that make the bass line walk. Boss songs: Moonlit Moat and Moat Walk.',
    lessons: [
      {
        id: 'k2l1',
        title: 'Dreamy sevenths',
        steps: [
          {
            type: 'tip',
            title: 'Four-note chords',
            text: 'A seventh chord adds one more note to a plain chord. Maj7 chords (Cmaj7, Fmaj7) sound dreamy. Minor 7 chords (Am7, Dm7, Em7) sound soft and jazzy. Plain 7 chords (G7, E7) sound restless — they want to move on to the next chord. Many are EASIER to hold than the plain chord: Cmaj7 is C with a finger lifted.'
          },
          {
            type: 'change',
            title: 'Cmaj7 ↔ Fmaj7',
            chords: ['Cmaj7', 'Fmaj7'],
            bpm: 60,
            beats: 4,
            goal: 'The whole shape slides over one string.'
          },
          {
            type: 'change',
            title: 'Am7 ↔ Dm7',
            chords: ['Am7', 'Dm7'],
            bpm: 60,
            beats: 4,
            goal: 'In Dm7 your 1st finger holds two strings — a tiny barre!'
          },
          {
            type: 'change',
            title: 'Dm7 ↔ G7',
            chords: ['Dm7', 'G7'],
            bpm: 60,
            beats: 4,
            goal: 'Keep the 1st finger on the high E string, 1st fret.'
          },
          {
            type: 'rhythm',
            title: 'Half time on Cmaj7',
            pattern: 'Half time',
            bpm: 60,
            chord: 'Cmaj7',
            goal: 'Let every string ring for two beats.'
          },
          {
            type: 'song',
            title: 'Melody: Minuet in G',
            song: 'Minuet in G',
            mode: 'melody',
            bpm: 65,
            goal: 'Runs up and down the G scale. One half at a time.'
          }
        ]
      },
      songQuest('k2l2', 'Moonlit Moat'),
      {
        id: 'k2l3',
        title: 'Walking bass',
        steps: [
          {
            type: 'tip',
            title: 'Slash chords',
            text: 'C/B means "a C chord with B as the lowest note". The chord stays (mostly) the same while the bass note walks down a step: C, C/B, Am, Am/G, F. Listen to the bass in the band — that is the line you are playing.'
          },
          {
            type: 'change',
            title: 'C ↔ C/B',
            chords: ['C', 'C/B'],
            bpm: 60,
            beats: 4,
            goal: 'Only the finger on the A string moves: 3rd fret to 2nd.'
          },
          {
            type: 'change',
            title: 'Am ↔ Am/G',
            chords: ['Am', 'Am/G'],
            bpm: 60,
            beats: 4,
            goal: 'Add the low E string, 3rd fret, with your pinky or ring finger.'
          },
          {
            type: 'change',
            title: 'G ↔ D/F#',
            chords: ['G', 'D/F#'],
            bpm: 55,
            beats: 4,
            goal: 'D with F# in the bass — low E string, 2nd fret (thumb over the top, or 1st finger).'
          },
          {
            type: 'change',
            title: 'D/F# ↔ Em',
            chords: ['D/F#', 'Em'],
            bpm: 55,
            beats: 4,
            goal: 'The bass steps down from F# to open E.'
          },
          {
            type: 'song',
            title: 'Moat Walk: verse',
            song: 'Moat Walk',
            mode: 'chords',
            bpm: 60,
            loop: 0,
            goal: 'Hear the bass walk down the stairs.'
          }
        ]
      },
      songQuest('k2l4', 'Moat Walk'),
      {
        id: 'k2l5',
        title: 'Old songs, new clothes',
        steps: [
          {
            type: 'song',
            title: 'Amazing Grace ★★',
            song: 'Amazing Grace',
            level: 1,
            mode: 'chords',
            bpm: 65,
            goal: 'G7 leads to C, D7 leads home.'
          },
          {
            type: 'song',
            title: 'Auld Lang Syne ★★',
            song: 'Auld Lang Syne',
            level: 1,
            mode: 'chords',
            bpm: 65,
            goal: 'Walking bass: G – F# – E.'
          },
          {
            type: 'song',
            title: 'House of the Rising Sun ★★★',
            song: 'House of the Rising Sun',
            level: 2,
            mode: 'chords',
            bpm: 55,
            goal: 'The famous bass line, picked.'
          },
          gym(3, 5, 'Five strings at fret 3. You are getting close!')
        ]
      },
      songQuest('k2l6', 'Wayfaring Stranger', 1)
    ],
    test: [
      {
        type: 'song',
        title: '🏆 Moat Walk at 100',
        song: 'Moat Walk',
        mode: 'chords',
        bpm: 100,
        goal: 'Bass line walking, no stops.'
      },
      {
        type: 'song',
        title: 'Greensleeves ★★ at 85',
        song: 'Greensleeves',
        level: 1,
        mode: 'chords',
        bpm: 85,
        goal: 'F slipping down to E.'
      },
      {
        type: 'song',
        title: 'Auld Lang Syne ★★ at 85',
        song: 'Auld Lang Syne',
        level: 1,
        mode: 'chords',
        bpm: 85,
        goal: 'Full speed.'
      }
    ]
  },
  {
    id: 'u8',
    stage: 'knight',
    title: 'Barre bootcamp',
    emoji: '🏋️',
    about:
      'Climb the barre ladder one rung at a time: easy shape, small shape, then full barres high up the neck where they are easiest.',
    lessons: [
      {
        id: 'u8l1',
        title: 'The F ladder',
        steps: [
          {
            type: 'tip',
            title: 'Three sizes of F',
            text: 'Nobody gets a full barre chord in a day — it takes weeks of small steps, and that is normal. So F is a ladder. Rung 1, Easy: three fingers, high E string open. Rung 2, Small: flatten your 1st finger over the top two strings. Rung 3, Full: one finger across all six. The "Barre chords" switch sets which size every song shows you. Move up when a rung feels easy — and move back down any time.'
          },
          {
            type: 'change',
            title: 'C ↔ F (easy)',
            chords: ['C', 'F:easy'],
            bpm: 60,
            beats: 4,
            goal: 'Two fingers each hop over one string.'
          },
          {
            type: 'change',
            title: 'F (easy) ↔ F (small)',
            chords: ['F:easy', 'F:mini'],
            bpm: 50,
            beats: 4,
            goal: 'Flatten the 1st finger to catch both top strings.'
          },
          gym(1, 2, 'The same two strings, on their own. Both ringing?'),
          {
            type: 'change',
            title: 'C ↔ F (small)',
            chords: ['C', 'F:mini'],
            bpm: 50,
            beats: 4,
            goal: 'Land the little barre first, then the other fingers.'
          }
        ]
      },
      {
        id: 'u8l2',
        title: 'The B minor ladder',
        steps: [
          {
            type: 'tip',
            title: 'Three sizes of Bm',
            text: 'Bm has a ladder too. Easy: the Bm7 shape — three fingers and lots of open strings. Small: four strings, four fingers, no barre at all. Full: an A-minor shape with a barre at the 2nd fret.'
          },
          {
            type: 'change',
            title: 'D ↔ Bm (easy)',
            chords: ['D', 'Bm:easy'],
            bpm: 60,
            beats: 4,
            goal: 'Smooth switches.'
          },
          {
            type: 'change',
            title: 'Bm (easy) ↔ Bm (small)',
            chords: ['Bm:easy', 'Bm:mini'],
            bpm: 50,
            beats: 4,
            goal: 'Same chord, the next rung up.'
          },
          gym(2, 3, 'Three strings at fret 2 — right where the Bm barre will go.'),
          {
            type: 'change',
            title: 'G ↔ Bm (small)',
            chords: ['G', 'Bm:mini'],
            bpm: 50,
            beats: 4,
            goal: 'A big jump. Look at where you are going!'
          }
        ]
      },
      {
        id: 'u8l3',
        title: 'Castle Climb',
        steps: [
          {
            type: 'tip',
            title: 'Your size, your song',
            text: 'Castle Climb has F and Bm. Play it at whatever size your Barre switch is on — the band plays the same shapes you do.'
          },
          {
            type: 'song',
            title: 'Castle Climb: verse',
            song: 'Castle Climb',
            mode: 'chords',
            bpm: 65,
            loop: 0,
            goal: 'Loop the verse.'
          },
          {
            type: 'song',
            title: 'Castle Climb: whole song',
            song: 'Castle Climb',
            mode: 'chords',
            bpm: 75,
            goal: 'The bridge has Bm!'
          }
        ]
      },
      {
        id: 'u8l4',
        title: 'Barres are easier up high',
        steps: [
          {
            type: 'tip',
            title: 'Start at fret 5',
            text: 'A secret: F is the HARDEST place on the whole guitar to play a barre, because the 1st fret is right next to the nut where the strings are stiffest. The very same shape at the 5th fret is an A chord, and it takes much less squeeze. So we learn the full barre up there first, then walk it down.'
          },
          gym(5, 5, 'Five strings at fret 5.'),
          gym(5, 6, 'All six! Check them one by one — the G string is usually the last to ring.'),
          {
            type: 'change',
            title: 'E ↔ A (barre, fret 5)',
            chords: ['E', 'A:full'],
            bpm: 50,
            beats: 4,
            goal: 'Play E with fingers 2-3-4, then slide the whole shape up and lay your 1st finger down behind it.'
          }
        ]
      },
      {
        id: 'u8l5',
        title: 'Walk it down',
        steps: [
          {
            type: 'tip',
            title: 'One shape, many chords',
            text: 'Slide the barre shape down two frets and A becomes G. Two more and it is... almost F. Each step toward the nut needs a little more squeeze, so take a rest between tries.'
          },
          {
            type: 'change',
            title: 'A (fret 5) ↔ G (fret 3)',
            chords: ['A:full', 'G:full'],
            bpm: 50,
            beats: 4,
            goal: 'Keep the shape, loosen your grip, slide.'
          },
          gym(3, 6, 'All six strings at fret 3.'),
          {
            type: 'change',
            title: 'G (fret 3) ↔ F (fret 1)',
            chords: ['G:full', 'F:full'],
            bpm: 45,
            beats: 4,
            goal: 'Down to the 1st fret. A few clean strums is a win!'
          },
          {
            type: 'change',
            title: 'F (small) ↔ F (full)',
            chords: ['F:mini', 'F:full'],
            bpm: 45,
            beats: 4,
            goal: 'The last rung of the ladder.'
          }
        ]
      },
      songQuest('u8l6', 'Canon in D', 0, [
        {
          type: 'tip',
          title: 'A barre workout in disguise',
          text: 'Canon in D has Bm and F#m. Set the Barre switch to Small for now: F#m becomes one finger across the top three strings.'
        }
      ])
    ],
    test: [
      {
        type: 'song',
        title: '🏆 Castle Climb at 90',
        song: 'Castle Climb',
        mode: 'chords',
        bpm: 90,
        goal: 'Small shapes are fine — keep it flowing.'
      },
      gym(1, 6, 'The full barre at fret 1. Can you make at least five strings ring?'),
      {
        type: 'change',
        title: 'C ↔ F (small) every 2 beats',
        chords: ['C', 'F:mini'],
        bpm: 70,
        beats: 2,
        goal: 'For one minute.'
      }
    ]
  },
  {
    id: 'k3',
    stage: 'knight',
    title: 'Full barre chords',
    emoji: '🏰',
    about:
      'One finger across all the strings. Unlocks every key — and the big rock songs. Boss song: Castle Climb ★★★.',
    lessons: [
      {
        id: 'k3l1',
        title: 'The big F',
        steps: [
          {
            type: 'tip',
            title: 'Barre basics',
            text: 'Lay your 1st finger flat, close to the fret, on its bony side. Thumb behind the neck. Pull back with your arm instead of pinching. Land the barre first, then add the other fingers. If it buzzes, move the finger a hair closer to the fret before you squeeze harder.'
          },
          gym(1, 6, 'Warm up: all six strings at fret 1.'),
          {
            type: 'change',
            title: 'F (full) ↔ C',
            chords: ['F:full', 'C'],
            bpm: 50,
            beats: 4,
            goal: 'Keep your 3rd finger in mind — it only moves one string.'
          },
          {
            type: 'change',
            title: 'Am ↔ F (full)',
            chords: ['Am', 'F:full'],
            bpm: 50,
            beats: 4,
            goal: 'The change from Demons, full size.'
          },
          {
            type: 'tip',
            title: 'Flip the switch',
            text: 'When the full F rings most of the time, set the Barre switch to Full and every song will show full barres. Tired hand? Flip it back to Small. Knights rest too.'
          },
          {
            type: 'song',
            title: 'Demons with the big F',
            song: 'Demons',
            mode: 'chords',
            bpm: 65,
            loop: 0,
            goal: 'Loop the intro with a full barre F.'
          }
        ]
      },
      {
        id: 'k3l2',
        title: 'Bm and the A shape',
        steps: [
          {
            type: 'tip',
            title: 'The other barre shape',
            text: 'Full Bm is an A-minor shape pushed up two frets, with your 1st finger barring the 2nd fret from the A string down. Skip the low E string. This "A shape" is the second barre family — with these two shapes you can play any chord.'
          },
          gym(2, 5, 'Five strings at fret 2: the Bm barre.'),
          {
            type: 'change',
            title: 'Bm (small) ↔ Bm (full)',
            chords: ['Bm:mini', 'Bm:full'],
            bpm: 50,
            beats: 4,
            goal: 'Add the barre underneath the shape you know.'
          },
          {
            type: 'change',
            title: 'D ↔ Bm (full)',
            chords: ['D', 'Bm:full'],
            bpm: 50,
            beats: 4,
            goal: 'Smooth switches.'
          },
          {
            type: 'change',
            title: 'Bm (full) ↔ G',
            chords: ['Bm:full', 'G'],
            bpm: 50,
            beats: 4,
            goal: 'Smooth switches.'
          },
          {
            type: 'song',
            title: 'Swing Low ★★',
            song: 'Swing Low, Sweet Chariot',
            level: 1,
            mode: 'chords',
            bpm: 65,
            goal: 'One Bm per time through. Make it count.'
          }
        ]
      },
      {
        id: 'k3l3',
        title: 'One shape, every chord',
        steps: [
          {
            type: 'tip',
            title: 'Major to minor',
            text: 'Play the F barre shape and lift your 2nd finger: that is F minor. Slide either one up the neck: fret 2 is F#, fret 3 is G, fret 5 is A. One shape gives you twelve major chords and twelve minor ones.'
          },
          {
            type: 'change',
            title: 'F ↔ Fm',
            chords: ['F:full', 'Fm:full'],
            bpm: 50,
            beats: 4,
            goal: 'Lift one finger, keep the barre.'
          },
          {
            type: 'change',
            title: 'F#m ↔ A',
            chords: ['F#m:full', 'A'],
            bpm: 50,
            beats: 4,
            goal: 'F#m is the minor barre at fret 2.'
          },
          {
            type: 'change',
            title: 'F ↔ G ↔ A',
            chords: ['F:full', 'G:full', 'A:full'],
            bpm: 50,
            beats: 4,
            goal: 'Slide the same shape: frets 1, 3, 5.'
          },
          {
            type: 'song',
            title: 'When the Saints ★★',
            song: 'When the Saints Go Marching In',
            level: 1,
            mode: 'chords',
            bpm: 85,
            goal: 'F turns into Fm — the gospel move.'
          }
        ]
      },
      songQuest('k3l4', 'Castle Climb', 2),
      songQuest('k3l5', 'Canon in D', 1, [
        {
          type: 'tip',
          title: 'Full size',
          text: 'Set the Barre switch to Full for this one: Bm and F#m are both barre chords now, and slash chords make the bass walk down.'
        }
      ]),
      {
        id: 'k3l6',
        title: 'Big rock songs',
        steps: [
          {
            type: 'tip',
            title: 'Your favorites',
            text: "Barre chords unlock songs like Sweet Child O' Mine and You Give Love a Bad Name. Ask a grown-up to import them (Songs → Import → Ask an AI), then open the song and tap 🎯 Learn it — the app builds a lesson from that song's own chord changes."
          },
          {
            type: 'song',
            title: 'Castle Climb ★★★ at 90',
            song: 'Castle Climb',
            level: 2,
            mode: 'chords',
            bpm: 90,
            goal: 'Getting faster!'
          }
        ]
      }
    ],
    test: [
      {
        type: 'song',
        title: '🏆 Castle Climb ★★★ at 100',
        song: 'Castle Climb',
        level: 2,
        mode: 'chords',
        bpm: 100,
        goal: 'All barre chords ringing.'
      },
      {
        type: 'change',
        title: 'F (full) ↔ C every 2 beats',
        chords: ['F:full', 'C'],
        bpm: 70,
        beats: 2,
        goal: 'For one minute.'
      },
      {
        type: 'song',
        title: 'Canon in D ★★ at 90',
        song: 'Canon in D',
        level: 1,
        mode: 'chords',
        bpm: 90,
        goal: 'Round and round, bass line walking.'
      }
    ]
  }
];
