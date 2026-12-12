# How GuitarKnight is built

GuitarKnight is a guitar course for children that runs entirely in the browser. There is no server:
the whole app builds to one self-contained `index.html`, works offline, and keeps each player's
progress in the browser's `localStorage`.

It is written in **TypeScript** with **Svelte 5** components and built with **Vite**. Sound is made
live with the Web Audio API (no audio files), and the microphone is analyzed on the device with the
`pitchy` pitch detector. The trophy hall and the reward toys are drawn in 3D with **three.js**. Nothing
is ever sent anywhere.

## The layers

Code is arranged in layers. A layer may use the layers below it, never the ones above.

```
features/   screens: quest map, lessons, practice tools, songs, editor, trophies, players, placement, grown-ups
ui/         shared drawing pieces: staff notation, chord boxes, reward figures, the barre switch, small charts,
            the heroes and their screens (ui/hero), the world map's layout and scenery (ui/map), the 3D
            stage, toys and trophies (ui/three)
content/    the course, the built-in songs and the course's skill map, as data
learning/   the learning engine: skills, ratings, reviews, adaptive tempo, placement, mic-check scoring,
            the grown-ups' report; plus song workouts, practice-room challenges and the song quiz
rewards/    the heroes' gear and ranks; the song characters (characters/, a file per world), companions, older builds
audio/      the synthesizer, the song player (backing band), the quiz's short clips, microphone listening
storage/    the save file and its upgrades; the player's own songs; backup files
music/      pure music logic: notes, chords, the song format, levels, tab — no screens, no sound
```

`app/` sits on top: the app shell (`App.svelte`: player picker, tab bar, screen fitting). Its
`session.svelte.ts` holds the player who is practicing right now and is the one piece of shared state
any layer may read. Type definitions (`import type ...`) may also be shared across layers.

`music/` is the foundation and has no dependencies on anything else in the app, which is why it can
be unit-tested thoroughly.

## Where to look for…

| I want to…                          | Look in                                                                          |
| ----------------------------------- | -------------------------------------------------------------------------------- |
| Understand a song's text format     | `src/music/songFormat.ts` (top comment), `src/music/melody.ts`                   |
| See what a lesson step can be       | `src/content/curriculum/types.ts`                                                |
| Add or change a lesson              | `src/content/curriculum/` (one file per world) — see `CONTENT_GUIDE.md`          |
| Change the lesson pattern           | `src/content/curriculum/build.ts` (the lesson builders)                          |
| Add a song                          | `src/content/songs/` — see `CONTENT_GUIDE.md`                                    |
| Change how a chord is fingered      | `src/music/chords.ts` (`SHAPES`, the barre sizes, finger numbers `fingering`)    |
| Change how a chord box looks        | `src/ui/ChordDiagram.svelte`                                                     |
| Change the backing band             | `src/audio/songPlayer.ts` (timing), `src/audio/synth.ts` (instruments)           |
| Change what's saved, or its format  | `src/storage/saveData.ts` (add a migration step)                                 |
| Change backup files                 | `src/storage/backup.ts`, saved and restored on the grown-ups' page               |
| Change practice-room challenges     | `src/learning/mastery.ts`                                                        |
| Change the song quiz's questions    | `src/learning/songQuiz.ts`, shown in `src/features/practice/SongQuiz.svelte`     |
| Change what counts as a skill       | `src/learning/skills.ts` (ids, names, targets)                                   |
| Change review timing or tempo steps | `src/learning/skillState.ts`                                                     |
| Change how the warm-up is picked    | `src/learning/review.ts`                                                         |
| Change today's plan                 | `src/learning/dailyPlan.ts`, shown in `src/features/quest/Quest.svelte`          |
| Change when worlds open             | `src/learning/questProgress.ts`                                                  |
| Change the world map                | `src/features/quest/WorldMap.svelte`; positions `src/ui/map/layout.ts`           |
| Change the atlas of worlds          | `src/features/quest/Atlas.svelte`; islands `src/ui/map/atlas.ts`                 |
| Change an island's pictures         | `src/ui/map/atlasArt.ts` (SVG symbols, one per kind of scenery)                  |
| Change a world's scenery or colors  | `src/ui/map/art/<World>.svelte`; path colors and bosses `src/ui/map/themes.ts`   |
| Change song sorting and filters     | `src/learning/songLibrary.ts`, shown in `src/features/songs/Songs.svelte`        |
| Change the placement check          | `src/learning/placement.ts` (deciding), `src/features/placement/`                |
| Change a hero's gear or ranks       | `src/rewards/knight.ts` (lessons), `heroes.ts` (names); pictures `src/ui/hero/`  |
| Change how companions join or ask   | `src/rewards/companions.ts`; on the map `WorldMap.svelte`; home `Party.svelte`   |
| Draw a song's own companion         | `src/rewards/characters/<world>.ts` (2D), `src/ui/three/companions/<world>.ts`   |
| Change the recital date             | `src/learning/countdown.ts` (`RECITAL_DATE`)                                     |
| Change the microphone checks        | `src/learning/micChecks.ts` (scoring), `src/audio/onsets.ts`, `micListener.ts`   |
| Change the grown-ups' page          | `src/learning/report.ts` (the numbers), `src/features/parents/`                  |
| Change how a song workout is built  | `src/learning/songWorkout.ts`                                                    |
| Change which trophies are earned    | `src/learning/trophyCase.ts`                                                     |
| Change what a pace does             | `src/learning/pace.ts`                                                           |
| Change the tune-up report           | `src/learning/tuneUp.ts` (log: `lessonLog.ts`), shown in `src/features/parents/` |
| Change the reading-level check      | `src/content/wording.test.ts`, `src/learning/readability.ts`                     |
| Change the 3D trophy hall           | `src/features/trophies/TrophyHall.svelte`; flat view `Trophies.svelte`           |
| Change a 3D toy, cup or statue      | `src/ui/three/toys.ts`, `trophyModels.ts`; shapes `shapes.ts`                    |
| Change 3D speed checks or fallback  | `src/ui/three/stage.ts`                                                          |
| Change a screen                     | `src/features/<area>/`                                                           |

## Key ideas

### Songs are text

Every song — built-in or written by a player — is plain text in the GuitarKnight format, parsed by
`textToSong` into a `Song` (types in `src/music/types.ts`). A song can have harder **levels**
(`level: Color chords`), which build on each other: a level inherits the sections, and each section's
melody, from the level below unless it rewrites them. `arrangement(song, level)` gives the song as
played at one level.

The notation editor never rebuilds the whole text. It locates one section's lines
(`src/music/songTextEdit.ts`) and rewrites just those, so comments and layout survive. Note
placement inside a bar is in `src/music/barEdit.ts`.

### The quest: worlds, lessons, steps

The quest is eight worlds (`src/content/curriculum/`, one file each), each one unit of lessons ending
in a checkpoint, plus the Christmas Recital (the bonus world). A lesson is a list of `Step`s: a tip, the tuner, a strum
pattern, a chord-change drill, a song (with modes such as from-memory, jump-in or performance), a tempo
ladder, a quiz, the Echo ear game, or the barre finger gym. `features/lesson/Lesson.svelte` shows one
step at a time and moves on when the player rates it (see the learning engine, below). Lessons, the
warm-up, checkpoints and every practice-room challenge all use this same runner.

Every lesson teaches one new thing in the same **pattern**, marked on each step as its `part`:
👀 watch (not rated) → 🤝 with help (the app plays along: `hear` / `help` on) → 🎸 on your own (the help
off) → 🎵 in a real song, sometimes with 🔀 mix-it-up or 👂 by-ear steps. Lessons are written with the
builders in `build.ts` (`changeLesson`, `strumLesson`, `songLesson`, `melodyLesson`, `gymLesson`), so
the pattern is the same everywhere; a content test checks it. Inside a lesson, the practice tools run
in a `simple` view with their extra controls behind "More controls".

Song lessons and the practice room are built from the song's own chart (`learning/songWorkout.ts`):
its chord changes are scored by how often they happen and how far the fingers move, the hardest are
drilled, and `hardestBars` finds the two bars where the hand moves most, which the song player loops
on their own (bar-range loops in `audio/songPlayer.ts`).

### The atlas of worlds

The Quest tab opens on an atlas (`features/quest/Atlas.svelte`): every world at once, each a small toy
island in its world's own style, seen from above at a slant. Labels show each world's progress, the
sea route runs gold as far as the world up next, and the player's avatar stands on the stone up next.
The islands (ground, scenery, path and boss) are data in `ui/map/atlas.ts`, pure and tested: lesson
stones are spread along each island's path and scenery is scattered with a seeded generator, kept on
the island and off the stones. Their pictures are SVG symbols in `ui/map/atlasArt.ts`.

No 3D engine: the sea and the islands are flat pictures tilted by CSS perspective, and the scenery is
flat cut-outs placed by a small projection (`proj`), worked out only while the camera moves. Tapping a
world flies the camera over it (it grows, its neighbors shrink), then the Quest tab switches to that
world on the illustrated map below. The way back is a big 🏝️ All worlds button that floats at the
bottom of the screen while the map is in view (and a small one on each world's banner): the atlas then
starts over the world in view and flies out to show them all. On a narrow screen
(a phone, a folding phone opened up, a tablet held upright) the atlas fills its height, starts at the
world you're in, and swipes sideways.

Flat or tilted is decided by `atlasTilts()` in `ui/three/stage.ts`: the grown-ups' graphics setting
(3D, Flat, or Auto), and on Auto the trophy hall's 3D check plus the atlas's own watchdog, which times
every fly-in and lays the atlas flat for a week if it ran under 24 frames a second. Flat means no
tilt, no animation and no flight; reduced motion skips the flight too.

Keeping it smooth on phones (measured with Chrome's tracing at a Galaxy Fold's sizes):

- Moving parts are CSS animations of `transform` and `opacity` only, turning about a point given in
  pixels, so the graphics chip runs them without the page. The pictures in `atlasArt.ts` hold still
  (a test checks there is no SVG `<animate>`, which redraws on every frame).
- Scenery out of view is hidden and paused, and the whole atlas pauses while scrolled out of sight.
- The open sea is one plain color, which costs the graphics chip almost nothing at any size; the
  wave texture covers only the worlds and fades out at its edges.
- During a fly-in the pictures are moved and scaled as they are (`will-change: transform`), not
  redrawn on every frame, and labels and hidden scenery are left alone.
- Locked scenery is dimmed on the picture inside, once when drawn, not with a filter on the moving
  layer (which would be an extra drawing pass on every frame).

### The world map

Inside a world, the Quest tab draws the quest as an illustrated map (`features/quest/WorldMap.svelte`), one tall
region per world, top to bottom. Each region has:

- **Scenery** drawn in code in the world's own style (`ui/map/art/`): a watercolor village, a firefly
  forest, crystal caverns, a misty marsh, a comic-book volcano, a cloud citadel, a papercut fjord, a
  heraldic castle, and the Christmas Recital's snowy town with its Nativity scene. Scenery is 1000 units wide; decorations are placed with a
  seeded random generator (`scatter.ts`) so a world looks the same every time, and they keep to the
  sides so the path stays readable. Light animations (fireflies, ripples, snow) pause off screen and
  stop for players who ask their device for reduced motion.
- **The path** on top, laid out at the screen's real width by `ui/map/layout.ts` (pure and tested):
  lesson stones down a winding path, the checkpoint gate with the world's friendly boss
  (`ui/map/themes.ts`), side-quest signposts for the songs the world plays first (they open the song's
  practice room), and a review stone that glows when skills first taught in that world are due (it
  opens a review of just those).
- **Fog** over worlds that are not open yet. Worlds open in order (`learning/questProgress.ts`): when
  the one before is passed or all its lessons are dealt with. The Christmas Recital is always open, Frostfjord
  opens to everyone in winter, and a grown-up can open every world.

The player's knight (or, before he is set up, the player's emoji) stands on the stone up next, with
his name and rank under him; after a lesson he walks there stone by stone (it remembers where he
stood in `sessionStorage`). The Christmas Recital's banner shows the days left until the recital
(`learning/countdown.ts`), as does the Quest screen. Tapping anything opens a sheet with what it is and what
to do. The Quest tab's views are 🏝️ Worlds (the atlas), 🗺️ Map and 📜 List (the same quest as a plain
list).

### The heroes

Each player has a hero, picked, named and colored the first time the Quest tab opens
(`ui/hero/HeroSetup.svelte`): the knight, the rock star, the civilian pilot, the naval aviator or the
Roman legionary (`rewards/heroes.ts`: their item and rank names, homes and how each is called, such as
"Sir Leo", "Captain Leo" or Leo "Strum"). They share everything else (`rewards/knight.ts`, pure and
tested). The knight starts as a peasant with a patched tunic and a stick-and-string guitar, and every
hero earns everything by skills:

- **Gear**: 25 items in five slots (head, body, hands, ride, guitar), five a slot, each earned by one
  lesson the first time its 🎸 on-your-own part is played clean at its tempo (`soloPassed`, from the
  lesson's `missed` steps; for the dress rehearsal, its concert songs). A checkpoint earns every item
  in its unit, and lessons the placement check passed over count. Players who had finished lessons
  before the knight arrived get that gear once (`seedGear`); `progress.gear` records when each came.
- **Ranks**: nine, from Peasant to Champion, one for each world cleared (checkpoint passed, or every
  lesson done or known). The Christmas Recital gives gear but no rank.

`ui/hero/Hero.svelte` draws any hero as an SVG paper doll in the same 240 × 240 frame: one layer per
slot, with his ride beside him, and his rank badge, which he wears whatever else he has on. The knight
is a Svelte component (`KnightView.svelte`); the other four are SVG markup strings (`heroArt.ts`,
ported from the Lance hero gallery and kept out of Prettier, one layer per line), shown with one
`{@html}`. Each also draws a single item (cropped to it: `heroBoxes.ts`, measured by
`node scripts/heroBoxes.mjs` after a drawing changes), or its silhouette for one still to earn, a
picture without his ride (standing), and a head-and-shoulders portrait for the map and atlas. Only the
patterns and gradients a picture uses are drawn (the armory shows 31 at once). The call sign is the
only text from a player that reaches the markup, and it is escaped.

The Quest screen's hero card shows him with his rank, gear count, the next rank and the next three
items with the lessons that earn them. The armory (`ui/hero/Armory.svelte`) shows all 25 and what he
started with, and is where he **dresses up**: any item he has earned can be worn instead of his best
(`progress.wear`, `wornLook`); new gear goes on by itself and "Wear my best" puts everything back. The
reward screen after a lesson or checkpoint shows what it brought, or the item still waiting when the
on-your-own part had slips; the naval aviator is asked for his call sign when he gets his wings.

**Switching heroes.** Each hero keeps his own quest: lessons, checkpoints, gear, what he wears and his
companions (`HERO_FIELDS`). The active hero's live in the progress record itself, so nothing else needs to know
about heroes; the others wait in `progress.heroes` (`switchHero`, `heroProgress`). Skills, reviews, the
lesson log and the grown-ups' page belong to the player and carry over, so a new hero's lessons whose
skills are already learned run as **quick replays**: only the on-your-own part, logged as
`replay:<lesson>`, still earning the item, and counting as a review. The trophy hall becomes the active
hero's home (castle hall, green room, hangar, ready room or barracks), in his colors.

**Companions** (`rewards/companions.ts`, pure and tested). Mastering a song in its practice room
completes its character, which joins the active hero's party (`joinHero`; into the party when there is
room, like new gear, or else to his home). Up to three follow him on the map, beside his stone; the rest
wait at his home, where the Trophies tab's party panel (`features/trophies/Party.svelte`) swaps them.
Each song's spot on the map shows its character waiting, as far as the practice room has built it, and
waving once the song is mastered. When one of a party member's song skills (`song:<id>@<level>`,
`tune:<id>`) falls due, it sits down with a ♪ bubble, and the Quest screen asks too; playing it
(`songReview` in `learning/review.ts`, logged as `companion:<song>`) moves the review date on, so it
stands back up. Mastery belongs to the player, companions to the hero (`companions` and `party` are
hero fields): another hero recruits a mastered song's companion in its practice room with one clean
play-through at the practice tempo (logged as `room:<song>/recruit`). At a checkpoint the party
cheers. A companion is whichever character its song's practice room builds, kept by song id.

**Each song's own companion** (Companions II), from the song's words or story, has a file per world
in `rewards/characters/` (12 SVG parts, `free.ts` for the songs no world plays) and the same 12 parts
as a 3D toy in `ui/three/companions/` (the model tests check the names match and the triangles stay
under 2,500). Every built-in song has one: Meadowvale's came in Lance III, the Whispering Woods' in
Lance IV, the Echo Caverns' in Lance V and the rest in Lance VI. People share one body: the 2D kit
(`rewards/characters/kit.ts`) has its arm poses, shoes, tunics, gowns and faces, and the toys' body
(`ui/three/companions/body.ts`, with `rod` and `arm` from `ui/three/toyKit.ts`) builds limbs and poles
as rods between points, with the same arm poses, so a pose drawn in 2D can be copied into the toy. A
figure names its song (`song`, the song id), and `SONG_COMPANIONS` maps songs to their companions.
That is looked up whenever a song's character is needed (`characterOf` in `learning/mastery.ts`), so a
song's own companion takes over from whatever a player picked before, keeping the parts built, and a
song added to the library later gets its companion with no save migration. A song without one (a
player's own) builds one of the `SPARE_CHARACTERS` (Minstrel, Herald, Angel, Snowman),
which the practice room lets the player pick; it offers no choice for a song with its own. Where
many figures stand still (the map, the party, the home, the flat trophy room's statues), each character is one picture
(`ui/figureImage.ts`: its parts as an SVG data URL, decoded once), not a few dozen shapes; only the
parts built so far are drawn as shapes, over the faint picture. Each different character is a picture
the browser builds as a little SVG document of its own, so the map draws a world's waiting characters
only once that world first comes near the screen. On the map, the hero's hop and the
ring around the stone up next animate in their own layers (`translate`, an HTML ring), since animating
anything inside the map's drawing, or its layout, repaints the whole map every frame.

A **checkpoint** passes only when every part is rated clean at its own tempo; otherwise the player sees
"not yet" and what to practice. When the course is rewritten, `placeFromSkills` carries players'
progress over through their skills (old lessons' skills come from the frozen `content/legacy.ts`).

### The 3D trophy hall and toys

The Trophies tab is a hall of spotlit shelves (`features/trophies/TrophyHall.svelte`), one per world,
then free play and the workshop. What stands on them is decided by `learning/trophyCase.ts` (pure and
tested), and only mastery earns it:

- a **cup** per world: gold when its checkpoint is passed, silver when every lesson is dealt with,
  bronze at half;
- a **statue** of each song's character, on the shelf of the world that plays the song first: gold when
  the song is mastered, silver at two thirds of its practice-room challenges, bronze at a third;
- the **workshop**: builds made before the knight replaced them, and song characters still short of a
  statue.

Everything is a chunky low-poly toy made from simple shapes in code (`ui/three/`), no model files. Each
build and song character is 12 parts named as in `rewards/`, so the 3D toy (`toys.ts`) and the 2D figure
(`ui/BuildView.svelte`) always agree (a new build or character needs a toy in both; a test checks);
a statue is the same toy merged into one metal mesh. Metal shines
from a soft studio reflection rather than real-time lights. `ui/three/ToyView.svelte` shows one toy
turning, with new parts flying in and snapping on; it is used for rewards and in the practice rooms.
Kids swipe or tap the arrows to walk along the shelves, tap a trophy (or its name) to step up to it,
and drag to spin it.

To keep iPads cool, `ui/three/stage.ts` caps the drawing resolution, stops drawing when the canvas is
off screen or the app is hidden, and watches the frame time for the first hundred frames: if a device
on "Auto" can't keep up, the screen switches to its 2D view and the device is remembered as slow for a
week. Devices without WebGL get 2D straight away. A grown-up can choose Auto, 3D or Flat for each
device on the grown-ups' page (stored in `localStorage`, not in the save file); the Trophies tab has
the same switch. three.js adds about 150 KB (compressed) to the app.

### The learning engine

The course knows which skills each player has, measures them where it can, schedules reviews before
they fade, and counts a skill as learned only when it meets a real target.

- **Skills** (`learning/skills.ts`) are read off the course, not listed by hand: `stepSkills(step)`
  says which skills a step practices, by id: `change:C|G`, `strum:4/Folk`, `notes:2` (the B string),
  `ear:1`, `gym:5x2`, `song:<id>@<level>`, `tune:<id>`. `buildSkillMap` walks the course in order, so
  each lesson knows the skills it teaches first and the older ones it needs; `content/skillMap.ts`
  holds the course's map. Each skill has a **target**: a measure (changes a minute, BPM, or just
  clean) to reach cleanly on a number of different days.
- **Ratings.** After a step the player taps Clean, A few slips or Had to stop. The lesson runner
  records the run (with the tempo actually played, reported by the practice tool) against every skill
  the step practices.
- **Skill records** (`learning/skillState.ts`, saved in `progress.skills`) keep recent runs and drive
  three things: mastery (target met on enough days), **spaced review** (the review gap doubles after a
  clean run, grows a little after slips, and returns to one day after a stop), and **adaptive tempo**
  (up a step after 3 clean runs in a row, down a step after a stop: a "3 up, 1 down" rule that settles
  around 80% clean runs). A lesson step starts slower only if the player struggled with that skill last
  time.
- **The warm-up** (`learning/review.ts`) is built from skills that are due or shaky, at most five,
  mixed by kind, each at the player's working tempo and on their own, plus a minute of barre gym.
- **Today's plan** (`learning/dailyPlan.ts`) fits the warm-up, "keep going" practice on new skills not
  yet at their target, the next lesson and a song the player is ready for into their daily minutes
  (15 by default; a grown-up can choose 10 or 20). Items tick off as they are done; streaks are
  celebrated and missed days never mentioned.
- **The song list** (`learning/songLibrary.ts`) knows each song's skills, a 1–5 star difficulty (how
  far into the quest its hardest skill is taught), the world that first uses it (or the "Free play"
  songbook), its themes, and whether a player is ready for it. It sorts A–Z, by world, by difficulty
  or recently played, and filters by theme, "ready for you", or a skill being learned now.
- **Placement** (`learning/placement.ts`): a new player who already plays answers four quick screens.
  Lessons whose technique skills they know are marked `placed` (📍) and those skills get early reviews,
  which show whether they really are known.
- **Microphone checks** give the rating buttons a hint. The metronome's steady-beat check plays one
  bar of click, then goes quiet while `audio/onsets.ts` hears each strum; the song player's note check
  uses `audio/micListener.ts`. The scoring is pure and tested (`learning/micChecks.ts`); it measures
  the mic's delay first, so it judges steadiness rather than the device.
- **The grown-ups' page** (`features/parents/`, numbers from `learning/report.ts`): minutes per day,
  skills by status, what is getting faster, and what to help with. It has no PIN, by request.
- **Pace** (`learning/pace.ts`, `profile.pace`): Gentle, Standard or Stretch per player. It scales every
  tempo the course asks for (strums, chord changes, songs, tempo ladders, checkpoints) and the skill
  targets by about 15%, so one course fits a 9- and an 11-year-old. Whoever starts a lesson passes its
  steps through `pacedSteps`; the lesson runner and reviews measure against `pacedSkill` targets.

### The tune-up kit

The course is tuned by watching how the players actually get on. Every lesson, checkpoint, warm-up and
practice-room challenge writes a line to the **lesson log** (`learning/lessonLog.ts`, `progress.log`,
the latest 200): minutes, each rating, tries again, and how it ended (done, skipped, left part-way,
passed or not yet). Quest lessons, checkpoints and a challenge's first finish end with a one-tap
**"How was that?"**: too easy, just right or too hard, plus "I wasn't sure what to do" (a grown-up can
turn the question off per player).

The **tune-up report** (`learning/tuneUp.ts`, pure and tested) reads the last two weeks of the log:
hard spots (felt too hard, two stops, three tries again, a checkpoint not yet), too-easy spots (said so,
and clean first time), unclear ones (not sure, skipped, left part-way), and a pace to try when most
recent lessons were a struggle or a breeze. The grown-ups' page shows it per player, with the 3D
speed measured on this device (`ui/three/stage.ts` remembers it), and **Copy tune-up report** puts
every player's report and log on the clipboard as plain text, to send back for the course to be tuned.

Wording is checked too: `content/wording.test.ts` measures every text the course asks children to read
(`learning/readability.ts`: Flesch–Kincaid grade and sentence length) and fails above a 6th-grade level
or a 20-word sentence.

### Barre chords come in three sizes

Each barre chord has an easy stand-in, a small (top-four-string) shape and the full barre. The
player's barre stage (0, 1, 2) picks the size everywhere: chord boxes, drills and the band. A chord
name can force a size, e.g. `F:full`. See `src/music/chords.ts`.

### Chord shapes are pictures

Every chord carries finger numbers (`fingering` in `music/chords.ts`: the barre is finger 1, then the
other notes in fret order, with a few taught shapes written out in `TAUGHT`), and `ChordDiagram`
draws them in the dots, with ✕ and ○ over muted and open strings and a barre as one bar. Lessons show
the picture instead of describing it: a tip carries the `chords` (or `barre`) it teaches, and a strum
step shows the chord it strums. `content/wording.test.ts` fails on any sentence that places fingers on
strings or frets without a picture beside it.

### Timing

The song player and the metronome use the standard Web Audio look-ahead pattern: a timer runs every
25 ms and schedules every eighth-note step that falls within the next ~0.1 s on the audio clock.
Screen updates are sent with a `setTimeout` timed to the moment each step sounds. This keeps time
steady even when the screen is busy. All sound goes through one shared `AudioContext`
(`audioContext()` in `synth.ts`), which matters on iPad.

### The save file

`src/storage/saveData.ts` defines everything saved (`Profile`, `Progress`, `SongMastery`,
`SkillRecord`, `LessonLogEntry`) and stores it as `{ version, profiles }`. When the shape of existing
data changes, bump `SAVE_VERSION` and add a step to `MIGRATIONS`; `loadProfiles` upgrades older saves
automatically. The very first format is still read and upgraded, and left in place as a backup. A new
optional field needs no version bump: `skills`, `days` (minutes per day), `placement`, `log`, `pace`,
`wear` and `heroes` were added that way (version 3, Lance I, only made the existing hero a knight;
version 4, Lance II, sent songs already mastered to every hero as companions), and a player who finished lessons before skills existed gets their skills
seeded from those lessons (`seedFromLessons`).

Svelte's reactive state wraps the profiles, and `App.svelte` saves after every change.

**Backup files** (`src/storage/backup.ts`) hold the save as written, with its version, and the
player's own songs, as one JSON file (`{ kind: "guitarknight-backup", savedAt, app, save, songs }`).
The grown-ups' page saves one as a download and restores one from a file: reading it checks it is a
backup, refuses one from a newer app, and upgrades an older one through the same `MIGRATIONS`. After a
confirmation naming its date and players, a restore writes the save and songs, keeps what they
replaced under `guitarknight.beforeRestore`, and reloads the app.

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
