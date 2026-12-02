// World 1 · Meadowvale 🏡: first chords, a steady beat, holding the guitar, and the first songs.
// Chords: C, G, D. Strums: all downs, the waltz. Every lesson ends in a real song.
import { changeLesson, check, songLesson, strumLesson, tip, tune } from './build';
import type { Unit } from './types';

export const MEADOWVALE: Unit = {
  id: 'meadowvale',
  world: 'meadowvale',
  title: 'Meadowvale',
  emoji: '🏡',
  about: 'Your first chords, a steady beat, and your first songs.',
  lessons: [
    strumLesson('mv1', 'Hello, guitar', {
      before: [
        tune,
        tip(
          'Sit like a guitarist',
          'Sit up tall with the guitar resting on your leg and its neck pointing a little up. Strum from your wrist, over the sound hole.'
        ),
        tip(
          'Your first chord: C',
          'Three fingers. 1st finger: B string, fret 1. 2nd finger: D string, fret 2. 3rd finger: A string, fret 3. Strum from the A string down; skip the thick low E string.'
        )
      ],
      strum: 'All downs',
      chord: 'C',
      tip: 'Press Start and watch the arrows light up: one down-strum on every beat. Tap your knee with each one and count out loud: 1, 2, 3, 4.',
      song: 'Are You Sleeping (Frère Jacques)',
      bpm: 70
    }),
    changeLesson('mv2', 'C to G', {
      chords: ['C', 'G'],
      tip: 'G: 2nd finger on the low E string, fret 3. 1st finger on the A string, fret 2. 3rd finger on the high E string, fret 3. Lift all your fingers together and land them as one shape.',
      song: 'Mary Had a Little Lamb'
    }),
    songLesson('mv3', 'Ode to Joy', {
      song: 'Ode to Joy',
      tip: 'A famous tune by Beethoven, with just C and G. Listen, and notice where the chord changes.'
    }),
    changeLesson('mv4', 'G to D', {
      chords: ['G', 'D'],
      tip: 'D is a little triangle on the top three strings: 1st finger G string fret 2, 3rd finger B string fret 3, 2nd finger high E fret 2. Strum just the top four strings.',
      song: 'Hot Cross Buns'
    }),
    changeLesson('mv5', 'C to D', {
      chords: ['C', 'D'],
      tip: 'C and D share no fingers, so lift everything at once. Keep your fingers close to the strings while they travel.',
      song: 'Good King Wenceslas',
      mix: 'G'
    }),
    strumLesson('mv6', 'Count in three', {
      strum: 'Waltz',
      chord: 'G',
      timeSig: 3,
      tip: 'Some songs have three beats in a bar. Lean on the first: ONE two three, ONE two three. That is a waltz.',
      song: 'Down in the Valley',
      bpm: 80
    }),
    songLesson('mv7', 'Happy Birthday', {
      song: 'Happy Birthday to You',
      tip: 'G, D and C in three-four time. It starts before beat 1 — listen for the pickup!'
    })
  ],
  test: [
    check.strum('All downs', 'C', 80),
    check.change('C', 'G', 60, 2),
    check.change('G', 'D', 60, 2),
    check.song('Mary Had a Little Lamb', 100)
  ]
};
