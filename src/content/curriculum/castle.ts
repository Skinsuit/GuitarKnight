// World 8 · The Knight's Castle 🏰: the barre ladder, one small step at a time, ending with the full
// barre. Each barre chord has three sizes (the Barre switch); the gym lessons build the strength.
import { changeLesson, check, gymLesson, songLesson } from './build';
import type { Unit } from './types';

export const CASTLE: Unit = {
  id: 'castle',
  world: 'castle',
  title: "The Knight's Castle",
  emoji: '🏰',
  about: 'The barre ladder, all the way to the full barre.',
  lessons: [
    gymLesson('kc1', 'The small F', {
      fret: 1,
      strings: 2,
      tip: 'Back down to fret 1, where F lives: your 1st finger flat across the top two strings. It is harder down here — a little every day. Set the Barre switch to Small.',
      song: 'Oh! Susanna'
    }),
    changeLesson('kc2', 'B minor, the small way', {
      chords: ['D', 'Bm'],
      tip: 'The small Bm: 1st finger high E string fret 2, 2nd finger B string fret 3, 3rd and 4th fingers on the G and D strings at fret 4. Strum just the top four strings.',
      song: { title: 'Swing Low, Sweet Chariot', level: 1 }
    }),
    songLesson('kc3', 'Castle Climb', {
      song: 'Castle Climb',
      tip: 'A GuitarKnight original that climbs through seven chords, with F and Bm. Small sizes are fine!'
    }),
    gymLesson('kc4', 'A full barre, up high', {
      fret: 5,
      strings: 6,
      tip: 'All six strings at fret 5. A full barre is easier up here than at fret 1: the strings sit closer to the frets.'
    }),
    changeLesson('kc5', 'F♯ minor', {
      chords: ['Bm', 'F#m'],
      tip: 'The small F♯m: your 1st finger across the top three strings at fret 2, and your 3rd finger on the D string at fret 4.',
      song: 'Canon in D'
    }),
    songLesson('kc6', 'Canon in D', {
      song: 'Canon in D',
      tip: 'The most famous chord loop in classical music: D, A, Bm, F♯m, G, D, G, A. Half-time and slow.'
    }),
    gymLesson('kc7', 'Walking the barre down', {
      fret: 3,
      strings: 6,
      tip: 'The full barre at fret 3: two frets lower, a little harder. Squeeze only as hard as you need to make the strings ring.'
    }),
    gymLesson('kc8', 'The big F', {
      fret: 1,
      strings: 6,
      tip: 'The full F: your 1st finger across all six strings at fret 1, with the E shape on top. Set the Barre switch to Full. Take your time: this is the top of the ladder.',
      song: { title: 'When the Saints Go Marching In', level: 1 }
    }),
    songLesson('kc9', 'Castle Climb: the barre tower', {
      song: 'Castle Climb',
      level: 2,
      tip: 'The same climb, with full barre chords all the way up. You made it to the top of the castle!'
    }),
    songLesson('kc10', 'Canon in D, with the bass line', {
      song: 'Canon in D',
      level: 1,
      tip: 'Slash chords make the bass walk down: D, A/C♯, Bm, F♯m/A… Listen to the bass.'
    })
  ],
  test: [
    check.change('C', 'F:full', 80, 4),
    check.change('D', 'Bm', 80, 4),
    check.song('Castle Climb', 100, 2),
    check.song('Canon in D', 90)
  ]
};
