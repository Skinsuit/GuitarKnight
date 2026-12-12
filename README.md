# GuitarKnight

A guitar course for young players that runs entirely in the browser: a quest through eight worlds,
drawn as an atlas of islands and illustrated maps the player's hero walks across (a knight, a rock
star, a civilian pilot, a naval aviator or a Roman legionary), earning his gear and rank by skills on the
way from peasant to champion, from first chords to full barre chords,
one new thing per lesson (watch, play with help, play on your own, then use it in a real song), a
song library with a backing band, sheet music and tab, a tuner, a
rhythm trainer, an ear-training game, practice rooms that build a character for each song mastered
(it joins the hero's party, walks with him on the map, and sits down when its song is due for review),
a 3D trophy hall of cups, statues and toys earned by mastery, and a notation editor for writing songs. Everything stays on the device (a grown-up can save it to a
backup file and restore it from one); it works
offline and installs to a tablet's home screen.

The version is named, not numbered: each big update is a knight's weapon, counted in Roman numerals
(`src/app/version.ts`). The current one is **Lance VII**, the hero update with companions: every song
has one of its own, taken from its words or story, the song quiz asks about what the lessons teach
(chord boxes, strums, parts, the tune in tab, and chords to name by ear), and the grown-ups' page saves
every player's progress to a backup file and restores it.

Underneath is a learning engine: every skill the course teaches is tracked against a clear target,
practice is rated (with microphone checks for timing and melody notes), reviews come back before
skills fade, tempos adapt to keep practice challenging but doable, a daily plan fits each child's
practice into 10–20 minutes, a placement check lets players who already play skip ahead, and a page
for grown-ups shows progress and how to help. A tune-up kit helps fit the course to each child: a pace
per player (gentler or more of a stretch), a one-tap "How was that?" after lessons, and a report of
hard, easy and unclear spots that a grown-up can copy and send back.

## Develop

```
npm install
npm run dev        # local dev server with live reload
npm run build      # builds a single-file app to dist/index.html
npm run check      # type checks, unit tests and formatting
npm run test:e2e   # end-to-end tests in a real browser
npm run docs       # regenerates CURRICULUM.md after content changes
```

Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy.yml`.

## Read next

- [`ARCHITECTURE.md`](ARCHITECTURE.md): how the code is organized and how the main pieces work.
- [`CONTENT_GUIDE.md`](CONTENT_GUIDE.md): adding songs and lessons, no coding needed.
- [`CURRICULUM.md`](CURRICULUM.md): the whole course, lesson by lesson (generated).
