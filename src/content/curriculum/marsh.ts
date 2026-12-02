// World 4 · Moonlit Marsh 🌙: minor chords (Am, Dm, E), half-time and picked chords, the first step
// of the barre ladder, and moody songs — House of the Rising Sun, Scarborough Fair, Für Elise.
import { changeLesson, check, gymLesson, melodyLesson, songLesson, strumLesson } from './build';
import type { Unit } from './types';

export const MARSH: Unit = {
  id: 'marsh',
  world: 'marsh',
  title: 'Moonlit Marsh',
  emoji: '🌙',
  about: 'Minor chords, picking, and songs that sound like moonlight.',
  lessons: [
    changeLesson('mm1', 'A minor', {
      chords: ['C', 'Am'],
      tip: 'Am and C share two fingers! Only your 3rd finger moves: from the A string at fret 3 to the G string at fret 2. Hear how Am sounds sad?',
      song: 'Simple Gifts'
    }),
    changeLesson('mm2', 'D minor', {
      chords: ['C', 'Dm'],
      tip: 'Dm is a small triangle on the top three strings, like D with the high E string at fret 1. Strum just the top four strings.',
      song: 'What Shall We Do with the Drunken Sailor'
    }),
    changeLesson('mm3', 'Am to E', {
      chords: ['Am', 'E'],
      tip: 'E is the Am shape moved over one string, towards the ceiling. Keep the shape and slide it across!',
      song: 'Greensleeves',
      beats: 3
    }),
    strumLesson('mm4', 'Half time', {
      strum: 'Half time',
      chord: 'Am',
      tip: 'One strum on beats 1 and 3, and let each one ring for two beats. Slow songs need room to breathe.',
      song: 'Largo (Going Home)',
      bpm: 60
    }),
    gymLesson('mm5', 'Finger gym: two strings', {
      fret: 5,
      strings: 2,
      tip: 'Lay your 1st finger flat across the top two strings at fret 5, right behind the fret. Up here the strings are softer, so it is a good place to start building barre strength.'
    }),
    strumLesson('mm6', 'Picking a chord', {
      strum: 'Arpeggio 3/4',
      chord: 'Am',
      timeSig: 3,
      tip: 'Hold the chord, then pick one string at a time: the bass note, then strings 3, 2, 1, 2, 3. Let every note ring into the next.',
      song: 'House of the Rising Sun',
      bpm: 60
    }),
    songLesson('mm7', 'House of the Rising Sun', {
      song: 'House of the Rising Sun',
      tip: 'Five chords, all picked. The tricky bit is D to F: F can be easy or small (Barre switch).'
    }),
    changeLesson('mm8', 'Am to G', {
      chords: ['Am', 'G'],
      tip: 'Am to G is a big move: lift all three fingers and land the G shape in one go. Look at where your 2nd finger is going.',
      song: 'Scarborough Fair',
      beats: 3
    }),
    melodyLesson('mm9', 'Für Elise', {
      song: 'Für Elise',
      tip: 'The famous start: E, D♯, E, D♯… D♯ is the B string at fret 4: stretch your little finger. Then down to A.',
      echo: 'song'
    }),
    songLesson('mm10', 'Wayfaring Stranger', {
      song: 'Wayfaring Stranger',
      tip: 'A slow, sad song in A minor. Listen for E7: it leans back towards Am.'
    })
  ],
  test: [
    check.change('Am', 'E', 60, 2),
    check.strum('Arpeggio 3/4', 'Am', 70, 3),
    check.song('House of the Rising Sun', 75)
  ]
};
