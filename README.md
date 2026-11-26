# GuitarKnight

A guitar practice app for young players: tuner, rhythm/strum trainer, song practice, an ear game, and a
quest curriculum that runs from first open chords to full barre chords (see `CURRICULUM.md`).
Built with Svelte + Vite. Everything runs in the browser and stays on the device.

## Develop
```
npm install
npm run dev     # local dev server
npm run build   # outputs a single-file app to dist/index.html
npm run check   # checks the curriculum against the song library
npm run curriculum   # same check, then regenerates CURRICULUM.md
```

## Where things live
- `src/curriculum.js` — units, lessons and tests. Song-quest lessons are generated from the song charts by `src/songs/workout.js`.
- `src/songs/library.js` — built-in songs. A `level:` line starts a harder arrangement (★★, ★★★) of the same song.
- `src/audio/chords.js` — chord shapes, including the easy / small / full sizes of every barre chord.
- `src/rewards/mastery.js` — each song's practice-room challenges; finishing them builds the song's character (`src/rewards/characters.js`). Builds from Quest lessons are in `src/rewards/builds.js`.
- `src/MelodyEditor.svelte` — the notation editor (Songs → Edit → 🎼 Notation). It edits the song text in place, one part at a time.

Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy.yml`.
