# How GuitarKnight is built

GuitarKnight is a guitar course for children that runs entirely in the browser. There is no server:
the whole app builds to one self-contained `index.html`, works offline, and keeps each player's
progress in the browser's `localStorage`.

It is written in **TypeScript** with **Svelte 5** components and built with **Vite**. Sound is made
live with the Web Audio API (no audio files), and the microphone is analysed on the device with the
`pitchy` pitch detector. Nothing is ever sent anywhere.

## The layers

Code is arranged in layers. A layer may use the layers below it, never the ones above.

```
features/   screens: quest map, lessons, practice tools, songs, editor, trophies, players, placement, grown-ups
ui/         shared drawing pieces: staff notation, chord boxes, reward figures, the barre switch, small charts
content/    the course, the built-in songs and the course's skill map, as data
learning/   the learning engine: skills, ratings, reviews, adaptive tempo, placement, mic-check scoring,
            the grown-ups' report; plus song workouts and practice-room challenges
rewards/    the buildable figures (robot, rocket, Herald, Angel, ...)
audio/      the synthesiser, the song player (backing band), microphone listening
storage/    the save file and its upgrades; the player's own songs
music/      pure music logic: notes, chords, the song format, levels, tab — no screens, no sound
```

`app/` sits on top: the app shell (`App.svelte`: player picker, tab bar, screen fitting). Its
`session.svelte.ts` holds the player who is practising right now and is the one piece of shared state
any layer may read. Type definitions (`import type ...`) may also be shared across layers.

`music/` is the foundation and has no dependencies on anything else in the app, which is why it can
be unit-tested thoroughly.

## Where to look for…

| I want to…                          | Look in                                                                        |
| ----------------------------------- | ------------------------------------------------------------------------------ |
| Understand a song's text format     | `src/music/songFormat.ts` (top comment), `src/music/melody.ts`                 |
| See what a lesson step can be       | `src/content/curriculum/types.ts`                                              |
| Add or change a lesson              | `src/content/curriculum/` — see `CONTENT_GUIDE.md`                             |
| Add a song                          | `src/content/songs/` — see `CONTENT_GUIDE.md`                                  |
| Change how a chord is fingered      | `src/music/chords.ts` (`SHAPES`, and the barre sizes)                          |
| Change the backing band             | `src/audio/songPlayer.ts` (timing), `src/audio/synth.ts` (instruments)         |
| Change what's saved, or its format  | `src/storage/saveData.ts` (add a migration step)                               |
| Change practice-room challenges     | `src/learning/mastery.ts`                                                      |
| Change what counts as a skill       | `src/learning/skills.ts` (ids, names, targets)                                 |
| Change review timing or tempo steps | `src/learning/skillState.ts`                                                   |
| Change how the warm-up is picked    | `src/learning/review.ts`                                                       |
| Change the placement check          | `src/learning/placement.ts` (deciding), `src/features/placement/`              |
| Change the microphone checks        | `src/learning/micChecks.ts` (scoring), `src/audio/onsets.ts`, `micListener.ts` |
| Change the grown-ups' page          | `src/learning/report.ts` (the numbers), `src/features/parents/`                |
| Change how a song workout is built  | `src/learning/songWorkout.ts`                                                  |
| Change a screen                     | `src/features/<area>/`                                                         |

## Key ideas

### Songs are text

Every song — built-in or written by a player — is plain text in the GuitarKnight format, parsed by
`textToSong` into a `Song` (types in `src/music/types.ts`). A song can have harder **levels**
(`level: Colour chords`), which build on each other: a level inherits the sections, and each section's
melody, from the level below unless it rewrites them. `arrangement(song, level)` gives the song as
played at one level.

The notation editor never rebuilds the whole text. It locates one section's lines
(`src/music/songTextEdit.ts`) and rewrites just those, so comments and layout survive. Note
placement inside a bar is in `src/music/barEdit.ts`.

### Lessons are lists of steps

A lesson is a list of `Step`s: a tip, the tuner, a strum pattern, a chord-change drill, a song (with
modes such as from-memory, jump-in or performance), a tempo ladder, a quiz, the Echo ear game, or the
barre finger gym. `features/lesson/Lesson.svelte` shows one step at a time and moves on when the
player rates it (see the learning engine, below). Lessons in the course, the warm-up review and every
practice-room challenge all use this same runner.

Some lessons are generated from a song's chart (`songWorkout`): the chord changes that song really
uses are found, scored by how often they happen and how far the fingers move, and drilled easiest
first. Because they are generated, they always match the song.

### The learning engine

The course knows which skills each player has, measures them where it can, schedules reviews before
they fade, and counts a skill as learned only when it meets a real target.

- **Skills** (`learning/skills.ts`) are read off the course, not listed by hand: `stepSkills(step)`
  says which skills a step practises, by id: `change:C|G`, `strum:4/Folk`, `notes:2` (the B string),
  `ear:1`, `gym:5x2`, `song:<id>@<level>`, `tune:<id>`. `buildSkillMap` walks the course in order, so
  each lesson knows the skills it teaches first and the older ones it needs; `content/skillMap.ts`
  holds the course's map. Each skill has a **target**: a measure (changes a minute, BPM, or just
  clean) to reach cleanly on a number of different days.
- **Ratings.** After a step the player taps Clean, A few slips or Had to stop. The lesson runner
  records the run (with the tempo actually played, reported by the practice tool) against every skill
  the step practises.
- **Skill records** (`learning/skillState.ts`, saved in `progress.skills`) keep recent runs and drive
  three things: mastery (target met on enough days), **spaced review** (the review gap doubles after a
  clean run, grows a little after slips, and returns to one day after a stop), and **adaptive tempo**
  (up a step after 3 clean runs in a row, down a step after a stop: a "3 up, 1 down" rule that settles
  around 80% clean runs). A lesson step starts slower only if the player struggled with that skill last
  time.
- **The warm-up** (`learning/review.ts`) is built from skills that are due or shaky, at most five,
  mixed by kind, each at the player's working tempo, plus a minute of barre gym.
- **Placement** (`learning/placement.ts`): a new player who already plays answers four quick screens.
  Lessons whose technique skills they know are marked `placed` (📍) and those skills get early reviews,
  which show whether they really are known.
- **Microphone checks** give the rating buttons a hint. The metronome's steady-beat check plays one
  bar of click, then goes quiet while `audio/onsets.ts` hears each strum; the song player's note check
  uses `audio/micListener.ts`. The scoring is pure and tested (`learning/micChecks.ts`); it measures
  the mic's delay first, so it judges steadiness rather than the device.
- **The grown-ups' page** (`features/parents/`, numbers from `learning/report.ts`): minutes per day,
  skills by status, what is getting faster, and what to help with. It has no PIN, by request.

### Barre chords come in three sizes

Each barre chord has an easy stand-in, a small (top-four-string) shape and the full barre. The
player's barre stage (0, 1, 2) picks the size everywhere: chord boxes, drills and the band. A chord
name can force a size, e.g. `F:full`. See `src/music/chords.ts`.

### Timing

The song player and the metronome use the standard Web Audio look-ahead pattern: a timer runs every
25 ms and schedules every eighth-note step that falls within the next ~0.1 s on the audio clock.
Screen updates are sent with a `setTimeout` timed to the moment each step sounds. This keeps time
steady even when the screen is busy. All sound goes through one shared `AudioContext`
(`audioContext()` in `synth.ts`), which matters on iPad.

### The save file

`src/storage/saveData.ts` defines everything saved (`Profile`, `Progress`, `SongMastery`,
`SkillRecord`) and stores it as `{ version, profiles }`. When the shape of existing data changes, bump
`SAVE_VERSION` and add a step to `MIGRATIONS`; `loadProfiles` upgrades older saves automatically. The
very first format is still read and upgraded, and left in place as a backup. A new optional field
needs no version bump: `skills`, `days` (minutes per day) and `placement` were added that way, and a
player who finished lessons before skills existed gets their skills seeded from those lessons
(`seedFromLessons`).

Svelte's reactive state wraps the profiles, and `App.svelte` saves after every change.

## Checks

| Command                | What it does                                                                             |
| ---------------------- | ---------------------------------------------------------------------------------------- |
| `npm run typecheck`    | TypeScript and Svelte checks, with warnings treated as errors                            |
| `npm test`             | Unit tests (Vitest): music logic, learning logic, saves, and every song and lesson       |
| `npm run test:e2e`     | End-to-end tests (Playwright): drives the built app in Chromium at tablet and phone size |
| `npm run format:check` | Formatting (Prettier)                                                                    |
| `npm run check`        | Typecheck, unit tests and formatting together                                            |
| `npm run docs`         | Regenerates `CURRICULUM.md` (a test fails if it is out of date)                          |

CI runs `check`, the build and the end-to-end tests on every pull request (`.github/workflows/test.yml`),
and `check` plus the build before every deploy (`.github/workflows/deploy.yml`).
