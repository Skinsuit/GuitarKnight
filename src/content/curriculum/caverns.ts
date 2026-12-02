// World 3 · Echo Caverns 💎: reading tunes, string by string (G and B, then D, high E, A, low E), and
// the Echo game for the ears. Every lesson: listen and hum, play along, play alone, echo it back.
import { check, melodyLesson, tip } from './build';
import type { Unit } from './types';

export const CAVERNS: Unit = {
  id: 'caverns',
  world: 'caverns',
  title: 'Echo Caverns',
  emoji: '💎',
  about: 'Reading tunes, one string at a time, and echo games for your ears.',
  lessons: [
    melodyLesson('ec1', 'Notes on the G and B strings', {
      before: [
        tip(
          'Notes on the staff',
          'Each note sits on a line or in a space. Higher on the staff = higher sound. The open G string sits on the 2nd line from the bottom; the open B string on the middle line.'
        )
      ],
      song: 'Hot Cross Buns',
      tip: 'Three notes: B is the open B string, A is the G string at fret 2, G is the open G string. Listen and hum first.',
      echo: 0
    }),
    melodyLesson('ec2', 'The D string', {
      song: 'Old MacDonald Had a Farm',
      tip: 'Two new notes: D is the open D string, E is the D string at fret 2. G, A and B you know already.',
      echo: 'song'
    }),
    melodyLesson('ec3', 'The high E string', {
      song: 'Minuet in G',
      tip: 'High notes on the thinnest string: E is open, F♯ is fret 2, G is fret 3. A dance from 300 years ago!',
      echo: 1
    }),
    melodyLesson('ec4', 'Two strings at once', {
      song: 'Happy Birthday to You',
      tip: 'C is the B string at fret 1, D is the B string at fret 3. Watch for the big jump up in the third line.',
      echo: 2
    }),
    melodyLesson('ec5', 'The A string', {
      song: 'Twinkle, Twinkle, Little Star',
      tip: 'C is the A string at fret 3: the same place as your 3rd finger in a C chord! Then up the D string: D open, E fret 2, F fret 3.',
      echo: 'song'
    }),
    melodyLesson('ec6', 'Down the steps', {
      song: 'Mary Had a Little Lamb',
      tip: 'E, D, C — three notes walking down, from the D string to the A string. Then up to G.',
      echo: 2
    }),
    melodyLesson('ec7', 'The low E string', {
      song: 'Ode to Joy',
      tip: 'The low G is the low E string at fret 3: the bottom note of your G chord. The tune walks up and down step by step.',
      echo: 3
    }),
    melodyLesson('ec8', 'Low and mysterious', {
      song: 'Au Clair de la Lune',
      tip: 'Moonlight notes down low: A is the open A string, B is fret 2, G is the low E string at fret 3.',
      echo: 4
    })
  ],
  test: [check.song('Hot Cross Buns', 100, 0, 'melody'), check.song('Ode to Joy', 90, 0, 'melody'), check.echo(2)]
};
