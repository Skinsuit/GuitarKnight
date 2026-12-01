# Adding songs and lessons

You can add songs and lessons without touching any app code. After any change, run `npm test`: it
checks every song and lesson and tells you exactly what's wrong. Then run `npm run docs` to update
`CURRICULUM.md`.

## Adding a song

Make a new text file in `src/content/songs/`. The number at the start of the name only sets where the
song appears in the list:

```
56-my-song.txt
```

The file uses the GuitarKnight song format:

```
title: Down by the Riverside
artist: Traditional (spiritual)
key: G
tempo: 100          # the real speed, in beats per minute
practice: 75        # a comfortable starting speed
time: 4/4           # 4/4 or 3/4
strum: Folk         # see the list below
tags: folk, spiritual, melody
notes: A line of advice shown above the song.
Verse x2: G G G G | D D G G
~ B4 B4 B4 D5 | D5:2 B4:2 | A4 A4 A4 C5 | B4:4 | ...
Chorus: C C G G | D D G G
```

- **Chords:** one chord is one bar. `[G D]` puts two chords in one bar. `|` is only for readability.
- **Sections:** any name (`Intro`, `Verse`, `Chorus`, `Bridge`, ...). `x2` after the name repeats it.
- **Comments:** `#` after a space starts a comment.
- **Strums:** for 4/4: All downs, Half time, Folk, D-DU-UDU, Down-up, Eighth downs, Offbeat, Chuck,
  Palm-mute chug, Rock accent, Shuffle, Arpeggio, Boom-chick. For 3/4: Waltz, Waltz DU, 3/4 Down-up,
  Waltz chuck, Arpeggio 3/4.
- **Chord names:** anything standard works: `C`, `Am`, `G7`, `F#m`, `Bb`, `Dsus4`, `Cadd9`, `Fmaj7`,
  `Am7`, `D/F#`, `E5` (power chord). Add `:easy`, `:mini` or `:full` to force a barre size.

### The melody (public-domain songs only)

Write it on a line starting with `~` under its section, one bar per `|`, matching the chord bars:

- A note is its letter, an optional `#` or `b`, and an octave, written as guitar music is written:
  `C4` = A string fret 3, `G4` = open G string, `B4` = open B string, `E5` = open high E string.
- `:n` is the length in beats; leave it off for one beat. `0.5` = eighth, `0.25` = sixteenth,
  `0.75` = dotted eighth, `1.5` = dotted quarter, `2` = half, `3` = dotted half, `4` = whole.
- `r` is a rest: `r:2` rests for two beats.
- Every bar must add up to exactly 3 or 4 beats. If the tune starts before beat 1, make the first bar
  a pickup bar that begins with a rest.

The easiest way to write or fix a melody is the notation editor: **Songs → ✏️ Edit → 🎼 Notation**.
It writes this text for you.

### Harder levels

Add a `level:` line after the song to give it a harder arrangement (shown as ★★, ★★★, ...):

```
level: Colour chords
strum: D-DU-UDU
notes: Sus chords wobble away from the chord and back again.
Verse x2: G Gsus4 G D7 | D Dsus4 D7 G
Chorus: Cadd9 C G G | D D G G
```

A level can set its own `strum`, `practice` and `notes`. Levels build on each other:

- A level with no sections plays the level below's chords (handy for "same chords, picked").
- A section with the same name and number of bars as one below keeps that section's melody, so
  you only write a tune once.

## Adding or changing a lesson

The course lives in `src/content/curriculum/`:

| File         | Holds                                                               |
| ------------ | ------------------------------------------------------------------- |
| `squire.ts`  | Beginner units 1–7                                                  |
| `knight.ts`  | Intermediate units 8–11                                             |
| `bonus.ts`   | The recital unit and seasonal songbooks                             |
| `helpers.ts` | `tune`, `gym(...)` and `songQuest(...)`, shortcuts for common steps |
| `types.ts`   | Every kind of step and what it needs                                |

A lesson is an `id` (unique, never changed once released, because players' progress is saved by it),
a `title`, and a list of `steps`:

```ts
{ id: 'u2l3', title: 'Ears and melody', steps: [
  { type: 'tip', title: 'Listen first', text: 'Hum the tune before you play it.' },
  { type: 'echo', title: 'Echo: high E string', level: 1, goal: 3 },
  { type: 'song', title: 'Melody: London Bridge', song: 'London Bridge Is Falling Down', mode: 'melody', bpm: 80, goal: 'Play along with the band.' }
] }
```

Songs are named by their exact title. `level: 1` means the ★★ version. A whole song-based lesson can
be generated from the chart with `songQuest('id', 'Song title', level, [extra steps in front])`.

Your editor will suggest the fields each step type needs (they're all in `types.ts`), and `npm test`
catches any mistakes: a misspelt song title, a section number that doesn't exist, an unknown strum or
chord.

### Skills come for free

You don't list skills anywhere. Each step's skills are read from the step itself
(`src/learning/skills.ts`): a `change` step practises the change between each pair of its chords, a
`rhythm` step its strum, a melody step the tune and the strings its notes are on, and so on. The first
lesson in the course that practises a skill teaches it; `CURRICULUM.md` lists each lesson's new skills.
So when you add a lesson, its drills feed straight into the player's skill records, reviews and the
grown-ups' page. A skill's target (for example 30 clean changes a minute, on 2 different days) is set
by its kind in `describeSkill`.
