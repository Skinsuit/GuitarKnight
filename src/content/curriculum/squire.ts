// Squire stage (beginner), units 1–7: open chords, steady strumming, reading melodies.
import type { Unit } from './types';
import { gym, songQuest, tune } from './helpers';

export const SQUIRE_UNITS: Unit[] = [
  {
    id: 'u1',
    stage: 'squire',
    title: 'Warm-up review',
    emoji: '🎸',
    about: 'Steady down-strums, the open chords you know, and reading notes on the top strings.',
    lessons: [
      {
        id: 'u1l1',
        title: 'Tune & time',
        steps: [
          tune,
          {
            type: 'tip',
            title: 'Get comfy',
            text: 'Sit up tall, guitar body resting on your leg, neck pointing slightly up. Strum from the wrist, over the sound hole. Count out loud: "1, 2, 3, 4".'
          },
          {
            type: 'rhythm',
            title: 'All downs',
            pattern: 'All downs',
            bpm: 70,
            chord: 'Em',
            goal: 'Strum 8 bars without stopping.'
          },
          {
            type: 'rhythm',
            title: 'Half time',
            pattern: 'Half time',
            bpm: 70,
            chord: 'G',
            goal: 'Let each strum ring for 2 beats — no early strums!'
          }
        ]
      },
      {
        id: 'u1l2',
        title: 'Chord check',
        steps: [
          {
            type: 'change',
            title: 'Em ↔ G',
            chords: ['Em', 'G'],
            bpm: 60,
            beats: 4,
            goal: 'Switch on beat 1 for a full minute.'
          },
          {
            type: 'change',
            title: 'C ↔ G',
            chords: ['C', 'G'],
            bpm: 60,
            beats: 4,
            goal: 'Switch on beat 1 for a full minute.'
          },
          {
            type: 'change',
            title: 'D ↔ G',
            chords: ['D', 'G'],
            bpm: 60,
            beats: 4,
            goal: 'Switch on beat 1 for a full minute.'
          },
          {
            type: 'song',
            title: 'Play: Mary Had a Little Lamb',
            song: 'Mary Had a Little Lamb',
            mode: 'chords',
            bpm: 80,
            goal: 'Strum along to the whole song.'
          }
        ]
      },
      {
        id: 'u1l3',
        title: 'Notes on the top strings',
        steps: [
          {
            type: 'tip',
            title: 'Open strings',
            text: 'The top three strings are G (3rd), B (2nd) and E (1st). On the staff, G sits on the 2nd line, B on the middle line, and high E on the top space.'
          },
          { type: 'echo', title: 'Echo: open strings', level: 0, goal: 3 },
          {
            type: 'song',
            title: 'Melody: Hot Cross Buns',
            song: 'Hot Cross Buns',
            mode: 'melody',
            bpm: 70,
            goal: 'Just three notes: B, A and G.'
          },
          {
            type: 'song',
            title: 'Play the melody: Twinkle',
            song: 'Twinkle, Twinkle, Little Star',
            mode: 'melody',
            bpm: 70,
            goal: 'Play the tune with the band.'
          }
        ]
      },
      {
        id: 'u1l4',
        title: 'Melody meets chords',
        steps: [
          {
            type: 'song',
            title: 'Melody: Ode to Joy',
            song: 'Ode to Joy',
            mode: 'melody',
            bpm: 75,
            goal: 'Play the melody all the way through.'
          },
          {
            type: 'song',
            title: 'Chords: Ode to Joy',
            song: 'Ode to Joy',
            mode: 'chords',
            bpm: 75,
            goal: 'Strum the chords while the app plays the tune.'
          },
          {
            type: 'song',
            title: 'Duet: Ode to Joy',
            song: 'Ode to Joy',
            mode: 'duet',
            bpm: 75,
            goal: 'One plays chords, one plays melody. Then swap!'
          }
        ]
      },
      songQuest('u1l5', 'Skip to My Lou')
    ],
    test: [
      {
        type: 'song',
        title: 'Melody: Ode to Joy at 100',
        song: 'Ode to Joy',
        mode: 'melody',
        bpm: 100,
        goal: 'Clean melody at full speed.'
      },
      {
        type: 'song',
        title: 'Chords: Skip to My Lou at 100',
        song: 'Skip to My Lou',
        mode: 'chords',
        bpm: 100,
        goal: 'No stops on the chord changes.'
      },
      { type: 'echo', title: 'Echo: high E string', level: 1, goal: 3 }
    ]
  },
  {
    id: 'u2',
    stage: 'squire',
    title: 'Down-up',
    emoji: '↕️',
    about: 'Keep the strumming hand moving like a pendulum. G–C–D changes. Folk songs.',
    lessons: [
      {
        id: 'u2l1',
        title: 'The pendulum',
        steps: [
          {
            type: 'tip',
            title: 'Never stop moving',
            text: 'Your strumming hand goes down on the numbers and up on the "ands" — always moving, like a pendulum, even when it misses the strings.'
          },
          {
            type: 'rhythm',
            title: 'Down-up',
            pattern: 'Down-up',
            bpm: 60,
            chord: 'G',
            goal: 'Even downs and ups — ups a little softer.'
          },
          { type: 'rhythm', title: 'Folk strum', pattern: 'Folk', bpm: 70, chord: 'C', goal: '8 bars of D, DU, D, DU.' }
        ]
      },
      {
        id: 'u2l2',
        title: 'G, C and D',
        steps: [
          {
            type: 'change',
            title: 'G ↔ C',
            chords: ['G', 'C'],
            bpm: 70,
            beats: 2,
            goal: 'Switch every 2 beats for a minute.'
          },
          {
            type: 'change',
            title: 'G ↔ D',
            chords: ['G', 'D'],
            bpm: 70,
            beats: 2,
            goal: 'Switch every 2 beats for a minute.'
          },
          {
            type: 'change',
            title: 'C ↔ D',
            chords: ['C', 'D'],
            bpm: 60,
            beats: 4,
            goal: 'Tricky one! Keep it smooth.'
          },
          {
            type: 'song',
            title: 'Play: Red River Valley',
            song: 'Red River Valley',
            mode: 'chords',
            bpm: 70,
            goal: 'Strum with the Folk pattern.'
          }
        ]
      },
      {
        id: 'u2l3',
        title: 'Ears and melody',
        steps: [
          { type: 'echo', title: 'Echo: high E string', level: 1, goal: 3 },
          {
            type: 'song',
            title: 'Melody: London Bridge',
            song: 'London Bridge Is Falling Down',
            mode: 'melody',
            bpm: 80,
            goal: 'Play the melody along with the band.'
          },
          {
            type: 'song',
            title: 'Melody: Old MacDonald',
            song: 'Old MacDonald Had a Farm',
            mode: 'melody',
            bpm: 85,
            goal: 'Play the melody along with the band.'
          }
        ]
      },
      {
        id: 'u2l4',
        title: 'Campfire songs',
        steps: [
          {
            type: 'song',
            title: 'Play: Oh! Susanna',
            song: 'Oh! Susanna',
            mode: 'chords',
            bpm: 90,
            goal: 'Folk strum all the way through.'
          },
          {
            type: 'song',
            title: 'Play: Yankee Doodle',
            song: 'Yankee Doodle',
            mode: 'chords',
            bpm: 90,
            goal: 'Down-up strum — watch the two-chord bars!'
          },
          {
            type: 'song',
            title: 'Duet: Yankee Doodle',
            song: 'Yankee Doodle',
            mode: 'duet',
            bpm: 90,
            goal: 'Play it together, then swap parts.'
          }
        ]
      },
      songQuest('u2l5', 'Oh! Susanna', 0, [
        {
          type: 'tip',
          title: 'F, the easy way',
          text: 'This song has an F chord. F comes in three sizes, and you choose with the "Barre chords" switch under the chord diagram. Easy: three fingers, high E string open. Small: your 1st finger presses the top two strings at once. Full: the whole barre — that one is for much later. Start on Easy. There is no rush!'
        }
      ])
    ],
    test: [
      {
        type: 'song',
        title: 'Red River Valley at 95',
        song: 'Red River Valley',
        mode: 'chords',
        bpm: 95,
        goal: 'Folk strum, full speed.'
      },
      {
        type: 'song',
        title: 'Melody: Old MacDonald at 110',
        song: 'Old MacDonald Had a Farm',
        mode: 'melody',
        bpm: 110,
        goal: 'Melody at full speed.'
      },
      { type: 'echo', title: 'Echo: two strings', level: 2, goal: 3 }
    ]
  },
  {
    id: 'u3',
    stage: 'squire',
    title: 'Three-four time',
    emoji: '💃',
    about: 'Waltzes count to three. Hymns and old folk songs, and reading melodies with sharps.',
    lessons: [
      {
        id: 'u3l1',
        title: 'ONE two three',
        steps: [
          {
            type: 'tip',
            title: 'Counting in 3',
            text: 'In 3/4 there are three beats in every bar. Lean on beat 1: ONE two three, ONE two three.'
          },
          {
            type: 'rhythm',
            title: 'Waltz',
            pattern: 'Waltz',
            timeSig: 3,
            bpm: 80,
            chord: 'G',
            goal: '8 bars, strong beat 1.'
          },
          {
            type: 'rhythm',
            title: 'Waltz DU',
            pattern: 'Waltz DU',
            timeSig: 3,
            bpm: 80,
            chord: 'C',
            goal: '8 bars without losing the count.'
          }
        ]
      },
      {
        id: 'u3l2',
        title: 'Hymn chords',
        steps: [
          {
            type: 'change',
            title: 'G ↔ D7',
            chords: ['G', 'D7'],
            bpm: 70,
            beats: 3,
            goal: 'D7 is like D with one finger moved.'
          },
          {
            type: 'song',
            title: 'Play: Amazing Grace',
            song: 'Amazing Grace',
            mode: 'chords',
            bpm: 70,
            goal: 'Waltz strum, all the way through.'
          },
          {
            type: 'song',
            title: 'Play: Clementine',
            song: 'Oh My Darling, Clementine',
            mode: 'chords',
            bpm: 85,
            goal: 'Waltz DU strum.'
          }
        ]
      },
      {
        id: 'u3l3',
        title: 'Melody in three',
        steps: [
          {
            type: 'song',
            title: 'Melody: Amazing Grace',
            song: 'Amazing Grace',
            mode: 'melody',
            bpm: 70,
            goal: 'Watch the pickup note at the start!'
          },
          { type: 'echo', title: 'Echo: two strings', level: 2, goal: 3 },
          {
            type: 'song',
            title: 'Melody: Happy Birthday',
            song: 'Happy Birthday to You',
            mode: 'melody',
            bpm: 75,
            goal: 'Ready for the next birthday party?'
          }
        ]
      },
      {
        id: 'u3l4',
        title: 'Greensleeves',
        steps: [
          {
            type: 'change',
            title: 'Am ↔ E',
            chords: ['Am', 'E'],
            bpm: 70,
            beats: 3,
            goal: 'Same shape, moved over one string!'
          },
          {
            type: 'song',
            title: 'Chords: Greensleeves',
            song: 'Greensleeves',
            mode: 'chords',
            bpm: 75,
            goal: 'Waltz strum.'
          },
          {
            type: 'tip',
            title: 'G sharp',
            text: 'A ♯ raises a note by one fret. G♯ is the G string, 1st fret. It gives Greensleeves its spooky sound.'
          },
          {
            type: 'song',
            title: 'Melody: Greensleeves',
            song: 'Greensleeves',
            mode: 'melody',
            bpm: 70,
            loop: 0,
            goal: 'Play the verse melody.'
          }
        ]
      },
      songQuest('u3l5', 'Home on the Range')
    ],
    test: [
      {
        type: 'song',
        title: 'Melody: Amazing Grace at 80',
        song: 'Amazing Grace',
        mode: 'melody',
        bpm: 80,
        goal: 'Full melody.'
      },
      {
        type: 'song',
        title: 'Home on the Range at 100',
        song: 'Home on the Range',
        mode: 'chords',
        bpm: 100,
        goal: 'Waltz DU strum.'
      },
      {
        type: 'song',
        title: 'Duet: Greensleeves',
        song: 'Greensleeves',
        mode: 'duet',
        bpm: 80,
        goal: 'Both parts, then swap.'
      }
    ]
  },
  {
    id: 'u4',
    stage: 'squire',
    title: 'Minor moods & picking',
    emoji: '🌙',
    about: 'Minor chords sound sad or spooky. Picking one string at a time (arpeggios).',
    lessons: [
      {
        id: 'u4l1',
        title: 'Happy or sad?',
        steps: [
          {
            type: 'tip',
            title: 'Major vs. minor',
            text: 'Major chords (C, G, D) sound bright. Minor chords (Am, Em, Dm) sound sad or mysterious. Listen to the difference as you switch.'
          },
          { type: 'change', title: 'C ↔ Am', chords: ['C', 'Am'], bpm: 70, beats: 4, goal: 'Hear the mood change!' },
          { type: 'change', title: 'Am ↔ Dm', chords: ['Am', 'Dm'], bpm: 60, beats: 4, goal: 'Smooth switches.' },
          {
            type: 'rhythm',
            title: '3/4 down-up on Am',
            pattern: '3/4 Down-up',
            timeSig: 3,
            bpm: 80,
            chord: 'Am',
            goal: '8 bars.'
          }
        ]
      },
      {
        id: 'u4l2',
        title: 'Arpeggios',
        steps: [
          {
            type: 'tip',
            title: 'Picking a chord',
            text: 'Hold the chord, then pick one string at a time: the bass note (B), then strings 3, 2, 1, 2, 3. Let every note ring into the next.'
          },
          {
            type: 'rhythm',
            title: 'Arpeggio on Am',
            pattern: 'Arpeggio 3/4',
            timeSig: 3,
            bpm: 60,
            chord: 'Am',
            goal: 'Even, ringing notes.'
          },
          {
            type: 'rhythm',
            title: 'Arpeggio on E',
            pattern: 'Arpeggio 3/4',
            timeSig: 3,
            bpm: 60,
            chord: 'E',
            goal: 'Bass note is the low E string.'
          },
          {
            type: 'rhythm',
            title: 'Arpeggio in 4/4',
            pattern: 'Arpeggio',
            bpm: 70,
            chord: 'C',
            goal: 'B 3 2 3 1 3 2 3.'
          },
          {
            type: 'song',
            title: 'Melody: Für Elise',
            song: 'Für Elise',
            mode: 'melody',
            bpm: 55,
            goal: 'The low notes are an A minor arpeggio, then an E arpeggio. Go slowly!'
          }
        ]
      },
      {
        id: 'u4l3',
        title: 'House of the Rising Sun',
        steps: [
          {
            type: 'tip',
            title: 'One finger, two strings',
            text: 'The small F asks one finger to hold down two strings at once. That is a tiny barre! Fingers learn this slowly, a little each day. Before the song, a one-minute finger gym: we start high up the neck, where the strings are softer and the frets are closer together.'
          },
          gym(5, 2),
          {
            type: 'change',
            title: 'D ↔ F',
            chords: ['D', 'F'],
            bpm: 50,
            beats: 3,
            goal: 'The hardest change in the song — go slow.'
          },
          {
            type: 'song',
            title: 'Play: House of the Rising Sun',
            song: 'House of the Rising Sun',
            mode: 'chords',
            bpm: 60,
            goal: 'Arpeggio picking all the way through.'
          }
        ]
      },
      {
        id: 'u4l4',
        title: 'Sea shanty',
        steps: [
          {
            type: 'song',
            title: 'Melody: Drunken Sailor',
            song: 'What Shall We Do with the Drunken Sailor',
            mode: 'melody',
            bpm: 85,
            goal: 'Play the melody.'
          },
          {
            type: 'song',
            title: 'Chords: Drunken Sailor',
            song: 'What Shall We Do with the Drunken Sailor',
            mode: 'chords',
            bpm: 100,
            goal: 'Down-up strum on Dm and C.'
          },
          { type: 'echo', title: 'Echo: C major scale', level: 3, goal: 2 }
        ]
      },
      songQuest('u4l5', 'Scarborough Fair')
    ],
    test: [
      {
        type: 'song',
        title: 'House of the Rising Sun at 75',
        song: 'House of the Rising Sun',
        mode: 'chords',
        bpm: 75,
        goal: 'Clean arpeggios.'
      },
      {
        type: 'song',
        title: 'Scarborough Fair at 90',
        song: 'Scarborough Fair',
        mode: 'chords',
        bpm: 90,
        goal: 'Waltz strum.'
      },
      { type: 'echo', title: 'Echo: C major scale', level: 3, goal: 3 }
    ]
  },
  {
    id: 'u5',
    stage: 'squire',
    title: 'The pop strum',
    emoji: '🎤',
    about: 'The strum behind thousands of pop songs, and the chord loop behind thousands more. Boss song: Demons!',
    lessons: [
      {
        id: 'u5l1',
        title: 'Old faithful',
        steps: [
          {
            type: 'tip',
            title: 'Ghost strums',
            text: 'D-DU-UDU: your hand keeps moving down-up the whole time. On beat 3 the down-stroke misses the strings — a "ghost strum". Don\'t stop your hand!'
          },
          {
            type: 'rhythm',
            title: 'D-DU-UDU slow',
            pattern: 'D-DU-UDU',
            bpm: 60,
            chord: 'G',
            goal: '8 bars, hand never stops.'
          },
          { type: 'rhythm', title: 'D-DU-UDU faster', pattern: 'D-DU-UDU', bpm: 80, chord: 'C', goal: '8 bars at 80.' }
        ]
      },
      {
        id: 'u5l2',
        title: 'The four-chord loop',
        steps: [
          {
            type: 'tip',
            title: 'I–V–vi–IV',
            text: 'C – G – Am – F. This loop (numbers 1, 5, 6, 4 in the key) is in a huge number of pop songs. Learn it once, play hundreds of songs.'
          },
          gym(1, 2, 'The small F barre, right where F lives. Both strings ringing?'),
          {
            type: 'change',
            title: 'F (easy) ↔ F (small)',
            chords: ['F:easy', 'F:mini'],
            bpm: 50,
            beats: 4,
            goal: 'Same chord, two sizes. Flatten your 1st finger to catch the high E string.'
          },
          {
            type: 'change',
            title: 'Am ↔ F',
            chords: ['Am', 'F'],
            bpm: 60,
            beats: 4,
            goal: 'Keep the 1st finger on the B string, 1st fret!'
          },
          { type: 'change', title: 'G ↔ Am', chords: ['G', 'Am'], bpm: 60, beats: 4, goal: 'Smooth switches.' },
          { type: 'rhythm', title: 'Pop strum on F', pattern: 'D-DU-UDU', bpm: 70, chord: 'F', goal: '4 bars on F.' }
        ]
      },
      {
        id: 'u5l3',
        title: 'Demons — learn it',
        steps: [
          {
            type: 'song',
            title: 'Demons: intro loop',
            song: 'Demons',
            mode: 'chords',
            bpm: 65,
            loop: 0,
            goal: 'Loop the intro until the changes feel easy.'
          },
          {
            type: 'song',
            title: 'Demons: whole song slow',
            song: 'Demons',
            mode: 'chords',
            bpm: 70,
            goal: 'All the way through.'
          }
        ]
      },
      {
        id: 'u5l4',
        title: 'Demons — by ear',
        steps: [
          { type: 'song', title: 'Demons at 80', song: 'Demons', mode: 'chords', bpm: 80, goal: 'Speeding up!' },
          {
            type: 'tip',
            title: 'Play by ear',
            text: 'Turn on 👂 By ear — the chord names disappear. Listen to the bass to know when to change.'
          },
          {
            type: 'song',
            title: 'Demons by ear',
            song: 'Demons',
            mode: 'chords',
            bpm: 80,
            goal: 'With By ear turned on.'
          }
        ]
      },
      songQuest('u5l5', 'Wildwood Flower')
    ],
    test: [
      {
        type: 'song',
        title: '🏆 Demons at full speed',
        song: 'Demons',
        mode: 'chords',
        bpm: 90,
        goal: 'D-DU-UDU, no stopping, at 90.'
      },
      { type: 'echo', title: 'Echo: song phrases', level: 4, goal: 2 }
    ]
  },
  {
    id: 'u6',
    stage: 'squire',
    title: 'Rock rhythm',
    emoji: '🤘',
    about: 'Power chords and palm muting — the sound of rock and metal riffs.',
    lessons: [
      {
        id: 'u6l1',
        title: 'Power chords',
        steps: [
          {
            type: 'tip',
            title: 'Two-finger power',
            text: 'A power chord is just two or three notes on the low strings: the root and the note two frets higher on the next string. E5 and A5 use open strings. No major or minor — just power!'
          },
          {
            type: 'change',
            title: 'E5 ↔ A5',
            chords: ['E5', 'A5'],
            bpm: 80,
            beats: 2,
            goal: 'Strum only the low strings.'
          },
          {
            type: 'change',
            title: 'E5 ↔ G5',
            chords: ['E5', 'G5'],
            bpm: 70,
            beats: 4,
            goal: 'G5 is a moving shape — 3rd fret.'
          },
          {
            type: 'rhythm',
            title: 'Eighth downs on E5',
            pattern: 'Eighth downs',
            bpm: 90,
            chord: 'E5',
            goal: 'All downstrokes, tight and even.'
          },
          gym(5, 3, 'Three strings now. Moving power chords and this gym both build the strength for barre chords.')
        ]
      },
      {
        id: 'u6l2',
        title: 'Palm muting',
        steps: [
          {
            type: 'tip',
            title: 'The chug',
            text: 'Rest the edge of your strumming hand on the strings right by the bridge. Strum and you get a tight "chug" instead of a ring. Lift your hand to let it ring out.'
          },
          {
            type: 'rhythm',
            title: 'Palm-mute chug',
            pattern: 'Palm-mute chug',
            bpm: 90,
            chord: 'E5',
            goal: '8 bars of steady chugs.'
          },
          {
            type: 'rhythm',
            title: 'Rock accent',
            pattern: 'Rock accent',
            bpm: 90,
            chord: 'E5',
            goal: 'Lift your palm on the accents.'
          }
        ]
      },
      {
        id: 'u6l3',
        title: 'Knight Riff',
        steps: [
          {
            type: 'song',
            title: 'Knight Riff: riff',
            song: 'Knight Riff',
            mode: 'chords',
            bpm: 80,
            loop: 0,
            goal: 'Loop the riff.'
          },
          {
            type: 'song',
            title: 'Knight Riff: whole song',
            song: 'Knight Riff',
            mode: 'chords',
            bpm: 90,
            goal: 'All the way through.'
          }
        ]
      },
      {
        id: 'u6l4',
        title: 'Bring your own riff',
        steps: [
          {
            type: 'tip',
            title: 'Rock songs you love',
            text: 'Ask a grown-up to add Enter Sandman or another rock favorite: Songs → Import → Ask an AI. Then come back and play it with the Palm-mute chug or Rock accent strum.'
          },
          { type: 'song', title: 'Knight Riff at 110', song: 'Knight Riff', mode: 'chords', bpm: 110, goal: 'Faster!' },
          {
            type: 'song',
            title: 'Melody: Mountain King',
            song: 'In the Hall of the Mountain King',
            mode: 'melody',
            bpm: 60,
            goal: 'A creepy riff from 1875. Start slow, then speed up a little each time.'
          }
        ]
      },
      songQuest('u6l5', 'Knight Riff', 1, [
        {
          type: 'tip',
          title: 'Level up!',
          text: 'Songs with stars have harder levels. Knight Riff ★★ slides the same two-finger power chord all over the neck — your 1st finger leads and the shape follows. That sliding is exactly how barre chords move.'
        }
      ])
    ],
    test: [
      {
        type: 'song',
        title: '🏆 Knight Riff at 120',
        song: 'Knight Riff',
        mode: 'chords',
        bpm: 120,
        goal: 'Full speed, tight chugs.'
      },
      {
        type: 'change',
        title: 'E5 ↔ A5 every beat',
        chords: ['E5', 'A5'],
        bpm: 100,
        beats: 1,
        goal: 'One change per beat for 30 seconds.'
      }
    ]
  },
  {
    id: 'u7',
    stage: 'squire',
    title: 'Groove',
    emoji: '🕺',
    about: 'Percussive chucks, offbeats, swing, and the 12-bar blues.',
    lessons: [
      {
        id: 'u7l1',
        title: 'The chuck',
        steps: [
          {
            type: 'tip',
            title: 'Be the drummer',
            text: 'For a "chuck" (✕), slap the strings with your strumming palm as you strum down. It sounds like a snare drum on beats 2 and 4.'
          },
          { type: 'rhythm', title: 'Chuck', pattern: 'Chuck', bpm: 75, chord: 'C', goal: 'Crisp chucks on 2 and 4.' },
          {
            type: 'rhythm',
            title: 'Waltz chuck',
            pattern: 'Waltz chuck',
            timeSig: 3,
            bpm: 90,
            chord: 'G',
            goal: 'Oom-pah-pah!'
          }
        ]
      },
      {
        id: 'u7l2',
        title: 'Offbeat',
        steps: [
          {
            type: 'tip',
            title: 'Reggae feel',
            text: 'Strum only on the "ands". Your hand still moves down on the beat — just above the strings — then catches the strings on the way up.'
          },
          {
            type: 'rhythm',
            title: 'Offbeat',
            pattern: 'Offbeat',
            bpm: 80,
            chord: 'Am',
            goal: '8 bars, only the ands.'
          },
          gym(5, 4, 'Four strings. Roll your finger onto its bony edge.'),
          { type: 'echo', title: 'Echo: song phrases', level: 4, goal: 2 }
        ]
      },
      {
        id: 'u7l3',
        title: 'Swing & the blues',
        steps: [
          {
            type: 'tip',
            title: 'Long-short',
            text: 'Swing makes each pair of eighth notes long-short: "DOO-ba DOO-ba". The 12-bar blues uses three chords: I, IV and V (here A7, D7, E7).'
          },
          { type: 'rhythm', title: 'Shuffle', pattern: 'Shuffle', bpm: 80, chord: 'A', goal: 'Feel the swing.' },
          {
            type: 'song',
            title: 'Twelve-Bar Shuffle',
            song: 'Twelve-Bar Shuffle',
            mode: 'chords',
            bpm: 80,
            goal: 'Follow the 12-bar map.'
          }
        ]
      },
      {
        id: 'u7l4',
        title: 'Bluegrass drive',
        steps: [
          {
            type: 'song',
            title: 'Midnight Special',
            song: 'Midnight Special',
            mode: 'chords',
            bpm: 95,
            goal: 'D-DU-UDU groove.'
          },
          {
            type: 'song',
            title: 'Will the Circle Be Unbroken',
            song: 'Will the Circle Be Unbroken',
            mode: 'chords',
            bpm: 100,
            goal: 'Keep it driving.'
          }
        ]
      },
      songQuest('u7l5', 'St. James Infirmary Blues')
    ],
    test: [
      {
        type: 'song',
        title: '🏆 Twelve-Bar Shuffle at 100',
        song: 'Twelve-Bar Shuffle',
        mode: 'chords',
        bpm: 100,
        goal: 'Swing feel, no lost bars.'
      },
      {
        type: 'song',
        title: 'Wabash Cannonball at 120',
        song: 'Wabash Cannonball',
        mode: 'chords',
        bpm: 120,
        goal: 'Full speed.'
      }
    ]
  }
];
