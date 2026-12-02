// World 5 · Ember Peaks 🌋: the pop strum, the four-chord loop, power chords, palm muting, the
// shuffle and the blues — and the Knight Riff.
import { changeLesson, check, gymLesson, melodyLesson, songLesson, strumLesson } from './build';
import type { Unit } from './types';

export const PEAKS: Unit = {
  id: 'peaks',
  world: 'peaks',
  title: 'Ember Peaks',
  emoji: '🌋',
  about: 'The pop strum, power chords, palm muting and the blues.',
  lessons: [
    strumLesson('ep1', 'Old faithful', {
      strum: 'D-DU-UDU',
      chord: 'G',
      tip: 'Down, down-up, up-down-up. On beat 3 your hand swings down but misses the strings: a “ghost strum”. Never stop the swing!',
      song: 'Wildwood Flower',
      bpm: 75
    }),
    changeLesson('ep2', 'Four chords, a hundred songs', {
      chords: ['Am', 'F'],
      tip: 'Keep your 1st finger on the B string at fret 1: it is in both Am and F. The other fingers move around it.',
      song: 'Demons'
    }),
    songLesson('ep3', 'Demons', {
      song: 'Demons',
      tip: 'C, G, Am, F: the four-chord loop that is in hundreds of pop songs. With the pop strum.'
    }),
    changeLesson('ep4', 'Power chords', {
      chords: ['E5', 'A5'],
      tip: 'Power chords are just two or three strings. E5: the open low E string plus the A and D strings at fret 2. A5 is the same shape one string over. Mute the rest!',
      song: 'Knight Riff'
    }),
    strumLesson('ep5', 'Palm muting', {
      strum: 'Palm-mute chug',
      chord: 'E5',
      tip: 'Rest the edge of your strumming hand on the strings, right by the bridge, and chug. It should sound tight and crunchy, not ringing.',
      song: 'Knight Riff',
      bpm: 80
    }),
    gymLesson('ep6', 'Finger gym: three strings', {
      fret: 5,
      strings: 3,
      tip: 'One more string: your 1st finger flat across the top three strings at fret 5. Roll it a little onto its bony side.'
    }),
    strumLesson('ep7', 'The shuffle', {
      strum: 'Shuffle',
      chord: 'A7',
      tip: 'Long-short, long-short: say “hump-ty dump-ty” as you strum. That bounce is the swing of the blues.',
      song: 'Twelve-Bar Shuffle'
    }),
    songLesson('ep8', 'Twelve-bar blues', {
      song: 'Twelve-Bar Shuffle',
      tip: 'Twelve bars, three chords: A7, D7, E7. Count the bars as you listen: the pattern comes round again and again.'
    }),
    melodyLesson('ep9', 'The Mountain King', {
      song: 'In the Hall of the Mountain King',
      tip: 'Sneaky notes on the top strings, creeping up and up. Start slow — it gets faster in the real thing!',
      echo: 'song'
    }),
    songLesson('ep10', 'Knight Riff: the climb', {
      song: 'Knight Riff',
      level: 1,
      tip: 'The riff climbs one fret at a time. Palm-mute the chugs and let the big accents ring.'
    })
  ],
  test: [
    check.strum('D-DU-UDU', 'G', 80),
    check.change('E5', 'A5', 60, 2),
    check.strum('Palm-mute chug', 'E5', 80),
    check.song('Knight Riff', 100)
  ]
};
