// World 6 · Cloud Citadel ☁️: colour chords (sus, add9, maj7, slash chords), walking bass, boom-chick
// and the chuck, hymns — and the home of Hark! and Angels (the recital festival comes right after).
import { changeLesson, check, gymLesson, songLesson, strumLesson } from './build';
import type { Unit } from './types';

export const CITADEL: Unit = {
  id: 'citadel',
  world: 'citadel',
  title: 'Cloud Citadel',
  emoji: '☁️',
  about: 'Colour chords, walking bass and hymns — the home of Hark! and Angels.',
  lessons: [
    changeLesson('cc1', 'Sus chords', {
      chords: ['D', 'Dsus4'],
      tip: 'Dsus4 is D with the high E string at fret 3 instead of fret 2: add your little finger there. Put it down, lift it off: the chord leans, then comes home.',
      song: 'Drawbridge'
    }),
    songLesson('cc2', 'Drawbridge', {
      song: 'Drawbridge',
      tip: 'A GuitarKnight original full of sus chords. Listen for the chords that lean and then settle.'
    }),
    changeLesson('cc3', 'Anchor fingers', {
      chords: ['G', 'Cadd9'],
      tip: 'The finger on the high E string at fret 3 is in both chords: keep it planted, like an anchor. The other fingers move across together.',
      song: 'Stained Glass'
    }),
    songLesson('cc4', 'Amazing Grace, with colour', {
      song: 'Amazing Grace',
      level: 1,
      tip: 'The hymn you know, with G7, Em and D7 added. Hear how they make it glow.'
    }),
    changeLesson('cc5', 'Dreamy sevenths', {
      chords: ['Cmaj7', 'Fmaj7'],
      tip: 'Cmaj7 is C without your 1st finger. Fmaj7 is F with the high E string open. Both sound dreamy.',
      song: 'Moonlit Moat'
    }),
    changeLesson('cc6', 'Walking bass', {
      chords: ['C', 'C/B'],
      tip: 'C/B is C with a B in the bass: the finger on the A string steps down from fret 3 to fret 2. Everything else stays. Listen to the bass walk down.',
      song: 'Moat Walk'
    }),
    strumLesson('cc7', 'Boom-chick', {
      strum: 'Boom-chick',
      chord: 'G',
      tip: 'Pick just the bass note on beats 1 and 3 (“boom”), strum on 2 and 4 (“chick”). Boom-chick, boom-chick: the sound of hymns and country songs.',
      song: { title: 'Hark! The Herald Angels Sing', level: 2 }
    }),
    strumLesson('cc8', 'The chuck', {
      strum: 'Chuck',
      chord: 'G',
      tip: 'X means: slap the strings with your palm for a drum-like “chk” on beats 2 and 4.',
      song: { title: 'Will the Circle Be Unbroken', level: 1 },
      bpm: 80
    }),
    songLesson('cc9', "Angels: shepherds' colours", {
      song: 'Angels We Have Heard on High',
      level: 2,
      tip: 'The Gloria with Em and Am, and the pop strum. Ready for the recital festival next!'
    }),
    gymLesson('cc10', 'Finger gym: four strings', {
      fret: 5,
      strings: 4,
      tip: 'Your 1st finger across the top four strings at fret 5. This is the small barre in Bm and F, but higher up where it is easier.'
    })
  ],
  test: [
    check.change('D', 'Dsus4', 60, 2),
    check.change('G', 'Cadd9', 60, 2),
    check.strum('Boom-chick', 'G', 70),
    check.song('Amazing Grace', 80, 1)
  ]
};
