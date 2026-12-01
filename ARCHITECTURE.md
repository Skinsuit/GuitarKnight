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
features/   screens: quest map, lessons, practice tools, songs, editor, trophies, players
ui/         shared drawing pieces: staff notation, chord boxes, reward figures, the barre switch
content/    the course and the built-in songs, as data
learning/   song workouts, practice-room challenges, the warm-up review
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

| I want to…                         | Look in                                                                |
| ---------------------------------- | ---------------------------------------------------------------------- |
| Understand a song's text format    | `src/music/songFormat.ts` (top comment), `src/music/melody.ts`         |
| See what a lesson step can be      | `src/content/curriculum/types.ts`                                      |
| Add or change a lesson             | `src/content/curriculum/` — see `CONTENT_GUIDE.md`                     |
| Add a song                         | `src/content/songs/` — see `CONTENT_GUIDE.md`                          |
| Change how a chord is fingered     | `src/music/chords.ts` (`SHAPES`, and the barre sizes)                  |
| Change the backing band            | `src/audio/songPlayer.ts` (timing), `src/audio/synth.ts` (instruments) |
| Change what's saved, or its format | `src/storage/saveData.ts` (add a migration step)                       |
| Change practice-room challenges    | `src/learning/mastery.ts`                                              |
| Change how a song workout is built | `src/learning/songWorkout.ts`                                          |
| Change a screen                    | `src/features/<area>/`                                                 |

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
player checks it off. Lessons in the course, the warm-up review and every practice-room challenge all
use this same runner.

Some lessons are generated from a song's chart (`songWorkout`): the chord changes that song really
uses are found, scored by how often they happen and how far the fingers move, and drilled easiest
first. Because they are generated, they always match the song.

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

`src/storage/saveData.ts` defines everything saved (`Profile`, `Progress`, `SongMastery`) and stores
it as `{ version, profiles }`. When the shape changes, bump `SAVE_VERSION` and add a step to
`MIGRATIONS`; `loadProfiles` upgrades older saves automatically. The very first format is still read
and upgraded, and left in place as a backup.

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
