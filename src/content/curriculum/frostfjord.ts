// World 7 · Frostfjord ❄️: winter carols, from Jingle Bells to Silent Night (fingerpicked), plus the
// next barre step. Open any time — carols are welcome all December, whatever world you're in.
import { changeLesson, check, gymLesson, melodyLesson, songLesson } from './build';
import type { Unit } from './types';

export const FROSTFJORD: Unit = {
  id: 'frostfjord',
  world: 'frostfjord',
  title: 'Frostfjord',
  emoji: '❄️',
  about: 'Winter carols, from Jingle Bells to Silent Night picked with your fingers.',
  lessons: [
    changeLesson('ff1', 'G to G7', {
      chords: ['G', 'G7'],
      tip: 'G7 is G with one finger moved. Take your finger off the high E string at fret 3. Press the high E string at fret 1 with your 1st finger instead. G7 wants to move on to C.',
      song: 'Jingle Bells'
    }),
    songLesson('ff2', 'Jingle Bells', {
      song: 'Jingle Bells',
      tip: 'Five chords and the Folk strum. Dashing through the snow!'
    }),
    melodyLesson('ff3', 'Jingle Bells, the tune', {
      song: 'Jingle Bells',
      tip: 'The chorus starts on E, three times: the D string at fret 2. Then the verse starts down low on the low E string.',
      echo: 'song'
    }),
    songLesson('ff4', 'O Christmas Tree', {
      song: 'O Christmas Tree',
      tip: 'A gentle waltz with just G and D7. Count ONE two three.'
    }),
    songLesson('ff5', 'Joy to the World', {
      song: 'Joy to the World',
      tip: 'The tune walks all the way down a scale in the first line. Listen for it!'
    }),
    songLesson('ff6', 'Silent Night, fingerpicked', {
      song: 'Silent Night',
      level: 1,
      tip: 'A calm carol, picked one string at a time like a music box. Let every note ring.'
    }),
    songLesson('ff7', 'Deck the Halls', {
      song: 'Deck the Halls',
      tip: 'Fa-la-la-la-la! Quick changes in the last line: C, G, D7.'
    }),
    songLesson('ff8', 'We Wish You a Merry Christmas', {
      song: 'We Wish You a Merry Christmas',
      level: 1,
      tip: 'The real carol chords, with A7 and B7. A bouncy waltz.'
    }),
    melodyLesson('ff9', 'Good King Wenceslas', {
      song: 'Good King Wenceslas',
      tip: 'A marching tune on the G, D and B strings. F♯ is the D string at fret 4.',
      echo: 'song'
    }),
    gymLesson('ff10', 'Finger gym: five strings', {
      fret: 5,
      strings: 5,
      tip: 'Five strings at fret 5: everything except the low E string. Keep your thumb low behind the neck and pull back gently with your arm, not just your fingers.'
    })
  ],
  test: [check.change('G', 'G7', 60, 2), check.song('Jingle Bells', 110), check.song('Silent Night', 85, 1)]
};
