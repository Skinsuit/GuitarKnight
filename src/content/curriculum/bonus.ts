// Bonus units: recital prep and seasonal songbooks. They sit after the main quest and can be opened any time.
import type { Unit } from './types';
import { songQuest, tune } from './helpers';

export const BONUS_UNITS: Unit[] = [
  {
    id: 'recital',
    stage: 'bonus',
    title: 'Recital: Heralds & Angels',
    emoji: '🎺',
    about:
      'Hark! The Herald Angels Sing and Angels We Have Heard on High, from the first chords to the concert — with quizzes, tempo ladders, memory games, duets and a dress rehearsal.',
    lessons: [
      {
        id: 'rl1',
        title: 'Meet the songs',
        steps: [
          {
            type: 'tip',
            title: 'Two songs, one concert',
            text: 'A few weeks to the recital — plenty of time if you play a little every day. Each lesson here mixes both songs and something different: chords, tunes, quizzes, games. Open each song in the Songs tab too: its 🏅 Practice room builds a Herald and an Angel as you master them.'
          },
          {
            type: 'song',
            title: 'Listen: Hark!',
            song: 'Hark! The Herald Angels Sing',
            mode: 'chords',
            bpm: 70,
            goal: 'Keep 🎼 Melody on and listen once, then strum along with one down-strum per beat.'
          },
          {
            type: 'change',
            title: 'G ↔ D',
            chords: ['G', 'D'],
            bpm: 70,
            beats: 2,
            goal: 'The most common change in both songs.'
          },
          {
            type: 'song',
            title: 'Listen: Angels',
            song: 'Angels We Have Heard on High',
            mode: 'chords',
            bpm: 70,
            goal: 'Listen, then strum along. The ★ version has the easy Gloria.'
          },
          {
            type: 'quiz',
            title: 'Quiz: Angels',
            song: 'Angels We Have Heard on High',
            pass: 4,
            goal: 'Get 4 right — guessing is fine the first time!'
          }
        ]
      },
      {
        id: 'rl2',
        title: 'Angels: verse and easy Gloria',
        steps: [
          {
            type: 'song',
            title: 'Verse tune',
            song: 'Angels We Have Heard on High',
            mode: 'melody',
            bpm: 60,
            loop: 0,
            goal: 'B B B D — the verse starts on the open B string.'
          },
          {
            type: 'song',
            title: 'Easy Gloria',
            song: 'Angels We Have Heard on High',
            mode: 'melody',
            bpm: 60,
            loop: 1,
            goal: 'Long note, two short ones, each group a step lower.'
          },
          { type: 'echo', title: 'Echo: Angels', song: 'Angels We Have Heard on High', level: 4, goal: 2 },
          {
            type: 'ladder',
            title: 'Chord ladder',
            song: 'Angels We Have Heard on High',
            mode: 'chords',
            rungs: [60, 70, 80, 95],
            goal: 'Clean at every speed.'
          }
        ]
      },
      {
        id: 'rl3',
        title: 'Hark: the brass band',
        steps: [
          {
            type: 'rhythm',
            title: 'All downs, strong',
            pattern: 'All downs',
            bpm: 90,
            chord: 'G',
            goal: 'Every strum the same size — like a marching band.'
          },
          { type: 'change', title: 'C ↔ Am', chords: ['C', 'Am'], bpm: 70, beats: 2, goal: 'Only one finger moves!' },
          {
            type: 'change',
            title: 'D7 ↔ G',
            chords: ['D7', 'G'],
            bpm: 70,
            beats: 2,
            goal: 'The refrain ends with this.'
          },
          {
            type: 'song',
            title: 'Verse tune',
            song: 'Hark! The Herald Angels Sing',
            mode: 'melody',
            bpm: 60,
            loop: 0,
            goal: 'Loop the verse until it sings.'
          },
          {
            type: 'quiz',
            title: 'Quiz: Hark!',
            song: 'Hark! The Herald Angels Sing',
            pass: 5,
            goal: 'Get 5 out of 6 right.'
          }
        ]
      },
      {
        id: 'rl4',
        title: 'The real Gloria',
        steps: [
          {
            type: 'tip',
            title: 'Runs',
            text: 'The Gloria is three runs: D-E-D-C-B, then C-D-C-B-A, then B-C-B-A-G. Each one is the same shape, one step lower. Say it first: "long — da-da-da-da". Go slowly; speed comes later.'
          },
          {
            type: 'song',
            title: 'Gloria, slow',
            song: 'Angels We Have Heard on High',
            level: 1,
            mode: 'melody',
            bpm: 50,
            loop: 1,
            goal: 'Loop the refrain at 50. Every note clear.'
          },
          {
            type: 'ladder',
            title: 'Gloria ladder',
            song: 'Angels We Have Heard on High',
            level: 1,
            mode: 'melody',
            loop: 1,
            rungs: [50, 60, 70, 80],
            goal: 'Climb only when the runs are even.'
          },
          {
            type: 'echo',
            title: 'Echo: Gloria bits',
            song: 'Angels We Have Heard on High',
            songLevel: 1,
            level: 4,
            goal: 2
          }
        ]
      },
      {
        id: 'rl5',
        title: 'Colour chords',
        steps: [
          { type: 'change', title: 'G ↔ Em', chords: ['G', 'Em'], bpm: 70, beats: 2, goal: 'Lift and land together.' },
          {
            type: 'change',
            title: 'Am ↔ D7',
            chords: ['Am', 'D7'],
            bpm: 65,
            beats: 2,
            goal: 'Both songs use this one.'
          },
          {
            type: 'song',
            title: 'Hark! ★★',
            song: 'Hark! The Herald Angels Sing',
            level: 1,
            mode: 'chords',
            bpm: 75,
            goal: 'Folk strum with Em and Am.'
          },
          {
            type: 'song',
            title: 'Angels ★★★',
            song: 'Angels We Have Heard on High',
            level: 2,
            mode: 'chords',
            bpm: 70,
            goal: 'Two chords in almost every Gloria bar — look ahead!'
          }
        ]
      },
      {
        id: 'rl6',
        title: 'Jump in!',
        steps: [
          {
            type: 'tip',
            title: 'If you slip',
            text: 'Everyone slips sometimes, even on stage. The trick is to never stop: keep strumming the beat, find where the song is, and jump back in at the next chord. These games practise exactly that.'
          },
          {
            type: 'song',
            title: 'Jump in: Hark!',
            song: 'Hark! The Herald Angels Sing',
            mode: 'chords',
            bpm: 85,
            jump: true,
            goal: 'Start from wherever the dice say. Try three spots.'
          },
          {
            type: 'song',
            title: 'Jump in: Angels',
            song: 'Angels We Have Heard on High',
            mode: 'chords',
            bpm: 85,
            jump: true,
            goal: 'Find your place, come in on beat 1.'
          },
          {
            type: 'song',
            title: 'Hark! from memory',
            song: 'Hark! The Herald Angels Sing',
            mode: 'chords',
            bpm: 80,
            memory: true,
            goal: 'No chord names. Peek only if you must.'
          },
          {
            type: 'song',
            title: 'Angels tune from memory',
            song: 'Angels We Have Heard on High',
            mode: 'melody',
            bpm: 70,
            memory: true,
            goal: 'The notes are hidden — play it by heart.'
          }
        ]
      },
      {
        id: 'rl7',
        title: 'Walking bass and music box',
        steps: [
          {
            type: 'rhythm',
            title: 'Boom-chick',
            pattern: 'Boom-chick',
            bpm: 70,
            chord: 'G',
            goal: 'Bass note on 1 and 3, strum on 2 and 4.'
          },
          {
            type: 'song',
            title: 'Hark! ★★★',
            song: 'Hark! The Herald Angels Sing',
            level: 2,
            mode: 'chords',
            bpm: 65,
            goal: 'Hear the bass walk: G – G/B – C.'
          },
          {
            type: 'song',
            title: 'Hark! ★★★★',
            song: 'Hark! The Herald Angels Sing',
            level: 3,
            mode: 'chords',
            bpm: 60,
            goal: 'Pick it like a music box.'
          },
          {
            type: 'song',
            title: 'Angels ★★★★',
            song: 'Angels We Have Heard on High',
            level: 3,
            mode: 'chords',
            bpm: 55,
            goal: 'Even picking while the chords change.'
          }
        ]
      },
      {
        id: 'rl8',
        title: 'Duet rehearsal',
        steps: [
          {
            type: 'song',
            title: 'Duet: Hark!',
            song: 'Hark! The Herald Angels Sing',
            mode: 'duet',
            bpm: 80,
            goal: 'One on chords, one on the tune.'
          },
          {
            type: 'song',
            title: 'Duet: Angels',
            song: 'Angels We Have Heard on High',
            level: 1,
            mode: 'duet',
            bpm: 75,
            goal: 'Chords and the real Gloria together.'
          },
          {
            type: 'tip',
            title: 'Swap!',
            text: 'Now swap parts. Knowing both parts means you can help each other on the day.'
          },
          {
            type: 'song',
            title: 'Duet swapped: Angels',
            song: 'Angels We Have Heard on High',
            level: 1,
            mode: 'duet',
            bpm: 75,
            goal: 'Swapped parts, all the way through.'
          },
          {
            type: 'ladder',
            title: 'Hark! ladder',
            song: 'Hark! The Herald Angels Sing',
            level: 1,
            mode: 'chords',
            rungs: [75, 85, 95, 100],
            goal: 'Up to full speed.'
          }
        ]
      },
      {
        id: 'rl9',
        title: 'Dress rehearsal',
        steps: [
          {
            type: 'tip',
            title: 'On stage',
            text: 'Walk on, sit, check your tuning. Look at your partner, count "1, 2, 3, 4" together, and start. If you slip: keep the beat and jump back in. At the end: hold the last chord, then smile and bow. Practise the bow too!'
          },
          tune,
          {
            type: 'song',
            title: 'Concert: Hark!',
            song: 'Hark! The Herald Angels Sing',
            level: 4,
            mode: 'chords',
            bpm: 95,
            stage: true,
            goal: 'Intro and two verses, no stopping.'
          },
          {
            type: 'song',
            title: 'Concert: Angels',
            song: 'Angels We Have Heard on High',
            level: 4,
            mode: 'chords',
            bpm: 90,
            stage: true,
            goal: 'Intro and two verses, no stopping.'
          }
        ]
      }
    ],
    test: [
      {
        type: 'quiz',
        title: 'Quiz: Hark!',
        song: 'Hark! The Herald Angels Sing',
        pass: 5,
        goal: 'Get 5 out of 6 right.'
      },
      {
        type: 'quiz',
        title: 'Quiz: Angels',
        song: 'Angels We Have Heard on High',
        pass: 5,
        goal: 'Get 5 out of 6 right.'
      },
      {
        type: 'song',
        title: '🎤 Recital: Hark!',
        song: 'Hark! The Herald Angels Sing',
        level: 4,
        mode: 'chords',
        bpm: 100,
        stage: true,
        goal: 'Full speed, from memory if you can.'
      },
      {
        type: 'song',
        title: '🎤 Recital: Angels',
        song: 'Angels We Have Heard on High',
        level: 4,
        mode: 'chords',
        bpm: 95,
        stage: true,
        goal: 'Full speed — take a bow!'
      }
    ]
  },
  {
    id: 'xmas',
    stage: 'bonus',
    title: 'Christmas carols',
    emoji: '🎄',
    about:
      'Carols to play for the family: Jingle Bells, O Christmas Tree, Joy to the World, Hark! The Herald Angels Sing — and a Christmas concert to finish.',
    lessons: [
      songQuest('xl1', 'Jingle Bells', 0, [
        {
          type: 'tip',
          title: 'Carol season',
          text: 'Each carol lesson works the same way: first the chord changes the song really uses, then its strum, then each part on a loop, then the whole song. Try the melody too — and then play it as a duet, one on chords and one on the tune.'
        }
      ]),
      songQuest('xl2', 'O Christmas Tree', 0, [
        {
          type: 'tip',
          title: 'Long-short',
          text: 'Every "Christ-mas" in this carol is a skip: a long note, then a very quick one. Say it before you play it: "O CHRIST-mas tree". The strum is a waltz — ONE two three.'
        }
      ]),
      songQuest('xl3', 'Joy to the World'),
      songQuest('xl4', 'Hark! The Herald Angels Sing'),
      {
        id: 'xl5',
        title: 'Carol sing-along',
        steps: [
          {
            type: 'tip',
            title: 'Play for a singer',
            text: 'Carols are for singing! Play the chords while someone sings (or while the app plays the tune). Keep strumming even if you miss a chord — a singer needs the beat more than perfect chords.'
          },
          {
            type: 'song',
            title: 'Silent Night',
            song: 'Silent Night',
            mode: 'chords',
            bpm: 70,
            goal: 'Gentle waltz strum. Let it ring.'
          },
          {
            type: 'song',
            title: 'Deck the Halls',
            song: 'Deck the Halls',
            mode: 'chords',
            bpm: 90,
            goal: 'Fa-la-la! Bouncy folk strum.'
          },
          {
            type: 'song',
            title: 'We Wish You a Merry Christmas',
            song: 'We Wish You a Merry Christmas',
            mode: 'chords',
            bpm: 95,
            goal: 'Fast waltz — watch the two-chord bars.'
          },
          {
            type: 'song',
            title: 'Good King Wenceslas',
            song: 'Good King Wenceslas',
            mode: 'melody',
            bpm: 85,
            goal: 'Now play a tune: steady quarter notes.'
          }
        ]
      }
    ],
    test: [
      {
        type: 'song',
        title: '🎄 Jingle Bells, full speed',
        song: 'Jingle Bells',
        mode: 'chords',
        bpm: 110,
        goal: 'Verse and chorus, no stopping.'
      },
      {
        type: 'song',
        title: 'Joy to the World',
        song: 'Joy to the World',
        mode: 'chords',
        bpm: 110,
        goal: 'Strong and steady.'
      },
      {
        type: 'song',
        title: 'O Christmas Tree duet',
        song: 'O Christmas Tree',
        mode: 'duet',
        bpm: 90,
        goal: 'One on chords, one on the tune. Then swap!'
      },
      {
        type: 'song',
        title: 'Silent Night duet',
        song: 'Silent Night',
        mode: 'duet',
        bpm: 80,
        goal: 'The concert finale. Take a bow!'
      }
    ]
  }
];
