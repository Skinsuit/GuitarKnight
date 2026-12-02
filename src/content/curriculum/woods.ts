// World 2 · Whispering Woods 🌲: down-up strumming and campfire songs. New chords: Em, F (easy or
// small), D7. New strums: down-up, Folk, the waltz with up-strums.
import { changeLesson, check, songLesson, strumLesson } from './build';
import type { Unit } from './types';

export const WOODS: Unit = {
  id: 'woods',
  world: 'woods',
  title: 'Whispering Woods',
  emoji: '🌲',
  about: 'Down-up strumming, campfire songs, and F the easy way.',
  lessons: [
    strumLesson('ww1', 'The pendulum', {
      strum: 'Down-up',
      chord: 'G',
      tip: 'Your strumming hand swings like a pendulum: down on the numbers, up on the “ands”. It never stops swinging. Up-strums are a little softer.',
      song: 'Skip to My Lou'
    }),
    strumLesson('ww2', 'The Folk strum', {
      strum: 'Folk',
      chord: 'C',
      tip: 'Down, down-up, down, down-up. Your hand keeps swinging; on beats 1 and 3 it just misses the strings on the way up.',
      song: 'Skip to My Lou',
      bpm: 75
    }),
    changeLesson('ww3', 'Em to G', {
      chords: ['Em', 'G'],
      tip: 'Em is the easiest chord of all: 2nd and 3rd fingers on the A and D strings, fret 2. To reach G, keep your hand loose and land all three G fingers together.',
      song: 'Auld Lang Syne'
    }),
    songLesson('ww4', 'Red River Valley', {
      song: 'Red River Valley',
      tip: 'A cowboy song with G, D and C and the Folk strum. Listen for the long notes at the end of each line.'
    }),
    changeLesson('ww5', 'F, the easy way', {
      chords: ['C', 'F'],
      tip: 'F comes in three sizes; the Barre switch picks one. Easy is three fingers with the high E string left open. Small adds your 1st finger flat across two strings. Pick Easy or Small for now.',
      song: 'Michael, Row the Boat Ashore'
    }),
    songLesson('ww6', 'Oh! Susanna', {
      song: 'Oh! Susanna',
      tip: 'C, G and F with the Folk strum. The trickiest moment is C to F: you have just practised it!'
    }),
    changeLesson('ww7', 'D7', {
      chords: ['D7', 'G'],
      tip: 'D7 looks like D upside down: 2nd finger G string fret 2, 1st finger B string fret 1, 3rd finger high E fret 2. It wants to go home to G.',
      song: "My Country, 'Tis of Thee",
      beats: 3
    }),
    strumLesson('ww8', 'Waltz with up-strums', {
      strum: 'Waltz DU',
      chord: 'G',
      timeSig: 3,
      tip: 'ONE, two, three-and: down, down, down-up. A waltz that skips along.',
      song: 'Oh My Darling, Clementine',
      bpm: 80
    }),
    songLesson('ww9', 'Yankee Doodle', {
      song: 'Yankee Doodle',
      tip: 'Some bars have two chords: change half-way through the bar. Down-up all the way.'
    })
  ],
  test: [
    check.strum('Folk', 'C', 80),
    check.change('Em', 'G', 60, 2),
    check.change('C', 'F', 80, 4),
    check.song('Oh! Susanna', 100)
  ]
};
