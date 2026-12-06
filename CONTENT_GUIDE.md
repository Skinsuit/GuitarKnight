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
level: Color chords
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

The quest lives in `src/content/curriculum/`: one file per world, each one unit of lessons ending in
a checkpoint.

| File            | Holds                                                          |
| --------------- | -------------------------------------------------------------- |
| `meadowvale.ts` | World 1: first chords and songs                                |
| `woods.ts`      | World 2: down-up strumming, campfire songs                     |
| `caverns.ts`    | World 3: reading tunes string by string, ear games             |
| `marsh.ts`      | World 4: minor chords, picking, the first barre gym            |
| `peaks.ts`      | World 5: the pop strum, power chords, palm muting, the blues   |
| `citadel.ts`    | World 6: color chords, walking bass, hymns                     |
| `recital.ts`    | The Christmas Recital (Hark! and Angels), written step by step |
| `frostfjord.ts` | World 7: winter carols                                         |
| `castle.ts`     | World 8: the barre ladder to the full barre                    |
| `index.ts`      | The worlds' names and the quest order                          |
| `build.ts`      | The lesson builders (below)                                    |
| `types.ts`      | Every kind of step and what it needs                           |

Every lesson teaches **one new thing** in the same pattern: 👀 watch and listen → 🤝 play with help
(the app plays along) → 🎸 play on your own → 🎵 use it straight away in a real song. You don't write
those steps by hand: you describe the lesson in a few lines and a builder from `build.ts` makes them.

```ts
(changeLesson('mv2', 'C to G', {
  chords: ['C', 'G'],
  tip: 'G: 2nd finger on the low E string, fret 3 … Lift all your fingers together and land them as one shape.',
  song: 'Mary Had a Little Lamb'
}),
  strumLesson('ww2', 'The Folk strum', { strum: 'Folk', chord: 'C', tip: 'Down, down-up, …', song: 'Skip to My Lou' }),
  songLesson('ww4', 'Red River Valley', { song: 'Red River Valley', tip: 'Listen for the long notes …' }),
  melodyLesson('ec1', 'Notes on the G and B strings', {
    song: 'Hot Cross Buns',
    tip: 'B is the open B string …',
    echo: 0
  }),
  gymLesson('mm5', 'Finger gym: two strings', { fret: 5, strings: 2, tip: 'Lay your 1st finger flat …' }));
```

| Builder        | For                        | Makes                                                                                    |
| -------------- | -------------------------- | ---------------------------------------------------------------------------------------- |
| `changeLesson` | a new chord change         | watch the change, with the chord sound, without it, then the song (`mix` adds a chord)   |
| `strumLesson`  | a new strum pattern        | watch the arrows, with the strums, with just the click, then the song                    |
| `songLesson`   | learning a whole song      | listen, its two hardest changes, its hardest two bars on a loop, the whole song, perform |
| `melodyLesson` | reading and playing a tune | listen and hum, play along with the tune, play it alone, then the Echo game              |
| `gymLesson`    | a step up the barre ladder | how, a ring check, the full finger gym, then an optional song                            |

`before: [tune, tip('Title', 'Text')]` adds steps in front. Write tips short, for a 9-year-old to
read: `npm test` checks every tip, goal and blurb (and every song's practice-room notes) and fails on a
sentence over 20 words or a text above a 6th-grade reading level (`content/wording.test.ts`). Short
sentences and plain words fix it. A checkpoint is a list of `check.change(...)`, `check.strum(...)`, `check.song(...)` and
`check.echo(...)`: each is played on your own and must be rated clean at its tempo to pass.

A lesson's `id` must be unique and never change once released, because players' progress is saved by
it. Songs are named by their exact title; `level: 1` means the ★★ version. `npm test` catches mistakes:
a misspelled song title, an unknown strum or chord, a lesson that breaks the pattern, or one that brings
in more than two new techniques at once. The recital is written step by step, the older way: a list of
steps of any type from `types.ts`.

### Skills come for free

You don't list skills anywhere. Each step's skills are read from the step itself
(`src/learning/skills.ts`): a `change` step practices the change between each pair of its chords, a
`rhythm` step its strum, a melody step the tune and the strings its notes are on, and so on. The first
lesson in the course that practices a skill teaches it; `CURRICULUM.md` lists each lesson's new skills.
So when you add a lesson, its drills feed straight into the player's skill records, reviews, the
daily plan, the song list's "ready for you" and the grown-ups' page. A skill's target (for example 30 clean changes a minute, on 2 different days) is set
by its kind in `describeSkill`.

### On the map

Lessons appear on the world map automatically, as stones in their world's region, in the order they
are written. The world's side quests are the songs its lessons play that no earlier world played (up
to six), and its checkpoint is the gate at the end. To change a world's name or one-line description,
edit `WORLDS` in `src/content/curriculum/index.ts`; its boss and path colors are in
`src/ui/map/themes.ts`, and its scenery in `src/ui/map/art/`.

### The knight's gear

25 lessons each earn the knight one item, listed by lesson id in `src/rewards/knight.ts` (and marked
🛡️ in `CURRICULUM.md`). The item is earned when the lesson's on-your-own part is played clean, so a
lesson that earns gear needs an `alone` step (the lesson builders make one). If you rename, move or
remove one of those lessons, update its line in `knight.ts`: a test checks that every item still
points at a real lesson with something to play on its own.
