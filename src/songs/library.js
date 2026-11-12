// Built-in songs. All are public domain (traditional, or published before 1929),
// written here as simplified strumming outlines in easy keys. Edit freely.
// "Demons" is the exception: a chord-only practice outline, no lyrics or melody.
import { textToSong } from './format.js';

const TEXT = [
`title: Twinkle, Twinkle, Little Star
artist: Traditional (French melody, 1761)
key: C
tempo: 90
practice: 70
time: 4/4
strum: All downs
tags: kids, first songs, melody
A: C [F C] [F C] [G C]
~ C4 C4 G4 G4 | A4 A4 G4:2 | F4 F4 E4 E4 | D4 D4 C4:2
B: [C F] [C G] [C F] [C G]
~ G4 G4 F4 F4 | E4 E4 D4:2 | G4 G4 F4 F4 | E4 E4 D4:2
A: C [F C] [F C] [G C]
~ C4 C4 G4 G4 | A4 A4 G4:2 | F4 F4 E4 E4 | D4 D4 C4:2`,

`title: Mary Had a Little Lamb
artist: Sarah Josepha Hale (1830) / Traditional melody
key: C
tempo: 100
practice: 75
time: 4/4
strum: All downs
tags: kids, first songs, melody
Verse x2: C C G C | C C G C
~ E4 D4 C4 D4 | E4 E4 E4:2 | D4 D4 D4:2 | E4 G4 G4:2 | E4 D4 C4 D4 | E4 E4 E4 E4 | D4 D4 E4 D4 | C4:4`,

`title: Are You Sleeping (Frère Jacques)
artist: Traditional (French, 18th century)
key: C
tempo: 100
practice: 75
time: 4/4
strum: All downs
tags: kids, first songs, melody
notes: A round — once it's easy, one person starts and the next joins 2 bars later.
Verse x2: C C C C | C C C C
~ C4 D4 E4 C4 | C4 D4 E4 C4 | E4 F4 G4:2 | E4 F4 G4:2 | G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 | G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 | C4 G3 C4:2 | C4 G3 C4:2`,

`title: Jingle Bells
artist: James Lord Pierpont (1857)
key: C
tempo: 110
practice: 80
time: 4/4
strum: Folk
tags: kids, holiday, melody
Chorus: C C C C | F C D7 G
~ E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:0.5 | E4:4 | F4 F4 F4:1.5 F4:0.5 | F4 E4 E4 E4:0.5 E4:0.5 | E4 D4 D4 E4 | D4:2 G4:2
Chorus ending: C C C C | F C G C
~ E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:0.5 | E4:4 | F4 F4 F4:1.5 F4:0.5 | F4 E4 E4 E4:0.5 E4:0.5 | G4 G4 F4 D4 | C4:4`,

`title: Old MacDonald Had a Farm
artist: Traditional
key: G
tempo: 110
practice: 80
time: 4/4
strum: Folk
tags: kids, first songs, melody
Verse x2: G [C G] [G D] G | G [C G] [G D] G
~ G4 G4 G4 D4 | E4 E4 D4:2 | B4 B4 A4 A4 | G4:3 D4 | G4 G4 G4 D4 | E4 E4 D4:2 | B4 B4 A4 A4 | G4:4`,

`title: London Bridge Is Falling Down
artist: Traditional (English)
key: C
tempo: 100
practice: 75
time: 4/4
strum: All downs
tags: kids, first songs, melody
Verse x2: C C G7 C | C C G C
~ G4:1.5 A4:0.5 G4 F4 | E4 F4 G4:2 | D4 E4 F4:2 | E4 F4 G4:2 | G4:1.5 A4:0.5 G4 F4 | E4 F4 G4:2 | D4:2 G4:2 | E4 C4:3`,

`title: Yankee Doodle
artist: Traditional (American, 18th century)
key: C
tempo: 110
practice: 80
time: 4/4
strum: Down-up
tags: kids, folk, melody
Verse x2: C [C G] C [C G] | C [F C] G C
~ C4 C4 D4 E4 | C4 E4 D4 G3 | C4 C4 D4 E4 | C4:2 B3:2 | C4 C4 D4 E4 | F4 E4 D4 C4 | B3 G3 A3 B3 | C4:2 C4:2`,

`title: Ode to Joy
artist: Ludwig van Beethoven (1824)
key: C
tempo: 100
practice: 75
time: 4/4
strum: All downs
tags: classical, first songs, melody
A: C G C [C G]
~ E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4:1.5 D4:0.5 D4:2
A2: C G C [G C]
~ E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:0.5 C4:2
B: [G C] [G C] [G C] [C G]
~ D4 D4 E4 C4 | D4 E4:0.5 F4:0.5 E4 C4 | D4 E4:0.5 F4:0.5 E4 D4 | C4 D4 G3:2
A2: C G C [G C]
~ E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:0.5 C4:2`,

`title: Skip to My Lou
artist: Traditional (American)
key: C
tempo: 110
practice: 80
time: 4/4
strum: Folk
tags: kids, folk, first songs
Verse x2: C C G G | C C [G C] C`,

`title: Oh! Susanna
artist: Stephen Foster (1848)
key: C
tempo: 110
practice: 80
time: 4/4
strum: Folk
tags: folk, campfire
Verse x2: C C C G | C C [G C] C
Chorus: F F C G | C C [G C] C`,

`title: When the Saints Go Marching In
artist: Traditional (spiritual)
key: C
tempo: 120
practice: 85
time: 4/4
strum: Folk
tags: folk, spiritual
Verse x2: C C C C | C C G G | C C7 F F | C G C C`,

`title: Amazing Grace
artist: John Newton (1779) / Traditional melody
key: G
tempo: 80
practice: 65
time: 3/4
strum: Waltz
tags: hymn, melody
notes: The first bar is a pickup ("A-") before the song really starts.
Verse x2: G G G C G G G D G G C G G D G
~ r:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:2 E4 | D4:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | D5:2 B4 | D5:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:2 E4 | D4:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:3`,

`title: Home on the Range
artist: Brewster Higley & Daniel Kelley (1872)
key: G
tempo: 100
practice: 75
time: 3/4
strum: Waltz DU
tags: folk, campfire
Verse: G G C C | G G A7 D | G G C C | G D G G
Chorus: D D G G | G G A7 D | G G C C | G D G G`,

`title: Red River Valley
artist: Traditional (American)
key: G
tempo: 95
practice: 70
time: 4/4
strum: Folk
tags: folk, campfire
Verse x2: G G G D | D D D G | G G C C | G D G G`,

`title: Down in the Valley
artist: Traditional (American)
key: G
tempo: 100
practice: 75
time: 3/4
strum: Waltz
tags: folk, first songs
Verse x2: G G G D | D D D G`,

`title: Oh My Darling, Clementine
artist: Traditional (1884)
key: G
tempo: 105
practice: 80
time: 3/4
strum: Waltz DU
tags: folk, campfire, kids
Verse x2: G G G D | G G [D G] G`,

`title: Swing Low, Sweet Chariot
artist: Wallace Willis (c. 1865)
key: D
tempo: 80
practice: 65
time: 4/4
strum: Folk
tags: spiritual
Chorus x2: D G D D | D D A A | D G D D | D A D D`,

`title: Auld Lang Syne
artist: Robert Burns (1788) / Traditional melody
key: G
tempo: 85
practice: 65
time: 4/4
strum: Folk
tags: folk, melody
notes: The first bar is a pickup ("Should...").
Verse: G G D G C G D [Em D] G
~ r:3 D4 | G4:1.5 G4:0.5 G4 B4 | A4:1.5 G4:0.5 A4 B4 | G4:1.5 G4:0.5 B4 D5 | E5:3 E5 | D5:1.5 B4:0.5 B4 G4 | A4:1.5 G4:0.5 A4 B4 | G4:1.5 E4:0.5 E4 D4 | G4:3 E5
Chorus: G D G C G D [Em D] G
~ D5:1.5 B4:0.5 B4 G4 | A4:1.5 G4:0.5 A4 B4 | G4:1.5 G4:0.5 B4 D5 | E5:3 E5 | D5:1.5 B4:0.5 B4 G4 | A4:1.5 G4:0.5 A4 B4 | G4:1.5 E4:0.5 E4 D4 | G4:4`,

`title: Simple Gifts
artist: Joseph Brackett (1848)
key: G
tempo: 100
practice: 75
time: 4/4
strum: Folk
tags: folk, hymn
A: G G G D | D D G G | G G G D | D D G G
B: G G C G | Am D G G | G G G D | D D G G`,

`title: Will the Circle Be Unbroken
artist: Ada Habershon & Charles Gabriel (1907)
key: G
tempo: 110
practice: 80
time: 4/4
strum: D-DU-UDU
tags: bluegrass, hymn
Verse x2: G G C G | G G D D | G G C G | G D G G`,

`title: Wildwood Flower
artist: Joseph Webster & Maud Irving (1860)
key: C
tempo: 110
practice: 80
time: 4/4
strum: D-DU-UDU
tags: bluegrass
A x2: C C G G | G G C C
B: C C F C | C G C C`,

`title: Midnight Special
artist: Traditional (American)
key: G
tempo: 115
practice: 85
time: 4/4
strum: D-DU-UDU
tags: blues, folk
Verse: G G C C | G G D D | G G C C | G D G G
Chorus: C C G G | D D G G | C C G G | D D G G`,

`title: House of the Rising Sun
artist: Traditional (American folk)
key: Am
tempo: 75
practice: 60
time: 3/4
strum: Arpeggio 3/4
tags: folk, minor
notes: Traditional. Pick it: bass note, then strings 3-2-1-2-3. Let every note ring. (Prefer strumming? Edit a copy and set strum: Waltz DU.)
Verse x2: Am C D F | Am C E E | Am C D F | Am E Am E`,

`title: Greensleeves
artist: Traditional (English, 16th century)
key: Am
tempo: 90
practice: 70
time: 3/4
strum: Waltz
tags: classical, minor, melody
notes: The first bar is a pickup. Watch for G# — it's on the G string, 1st fret.
Verse: Am Am C G Em Am E E E Am C G Em Am E Am Am
~ r:2 A4 | C5:2 D5 | E5:1.5 F5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:2 A4 | A4:1.5 G#4:0.5 A4 | B4:2 G#4 | E4:2 A4 | C5:2 D5 | E5:1.5 F5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:1.5 B4:0.5 A4 | G#4:1.5 F#4:0.5 G#4 | A4:3 | A4:3
Chorus: C G G Em Am E E E C G G Em Am E Am Am
~ G5:3 | G5:1.5 F#5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:2 A4 | A4:1.5 G#4:0.5 A4 | B4:2 G#4 | E4:3 | G5:3 | G5:1.5 F#5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:1.5 B4:0.5 A4 | G#4:1.5 F#4:0.5 G#4 | A4:3 | A4:3`,

`title: Scarborough Fair
artist: Traditional (English)
key: Am
tempo: 90
practice: 70
time: 3/4
strum: Waltz
tags: folk, minor
Verse x2: Am Am G Am | C C D Am | C C G G | Am G Am Am`,

`title: What Shall We Do with the Drunken Sailor
artist: Traditional (sea shanty)
key: Dm
tempo: 120
practice: 85
time: 4/4
strum: Down-up
tags: shanty, minor, kids, melody
Verse: Dm Dm C C | Dm Dm C Dm
~ A4 A4:0.5 A4:0.5 A4 A4:0.5 A4:0.5 | A4 D4 F4 A4 | G4 G4:0.5 G4:0.5 G4 G4:0.5 G4:0.5 | G4 C4 E4 G4 | A4 A4:0.5 A4:0.5 A4 A4:0.5 A4:0.5 | A4 B4 C5 D5 | C5 A4 G4 E4 | D4:2 D4:2
Chorus: Dm Dm C C | Dm Dm C Dm
~ A4:2 A4:2 | A4 D4 F4 A4 | G4:2 G4:2 | G4 C4 E4 G4 | A4:2 A4:2 | A4 B4 C5 D5 | C5 A4 G4 E4 | D4:2 D4:2`,

`title: Wabash Cannonball
artist: J. A. Roff (1882)
key: G
tempo: 120
practice: 85
time: 4/4
strum: D-DU-UDU
tags: bluegrass, folk
Verse x2: G G C C | D D G G | G G C C | D D G G`,

`title: Knight Riff
artist: GuitarKnight original
key: E
tempo: 120
practice: 80
time: 4/4
strum: Palm-mute chug
tags: rock, original
notes: Power chords! Two fingers, low strings only. Rest your palm by the bridge for the chug.
Riff x2: E5 E5 G5 A5 | E5 E5 [G5 A5] E5
Chorus: A5 A5 G5 G5 | A5 A5 [G5 A5] E5
Riff: E5 E5 G5 A5 | E5 E5 [G5 A5] E5`,

`title: Twelve-Bar Shuffle
artist: GuitarKnight original
key: A
tempo: 100
practice: 75
time: 4/4
strum: Shuffle
tags: blues, original
notes: The 12-bar blues: 4 bars of A7, 2 of D7, 2 of A7, then E7 D7 A7 E7. Thousands of songs use this map!
Blues x3: A7 A7 A7 A7 | D7 D7 A7 A7 | E7 D7 A7 E7`,

`title: Castle Climb
artist: GuitarKnight original
key: C
tempo: 100
practice: 65
time: 4/4
strum: D-DU-UDU
tags: rock, original, barre
notes: Barre chord workout. Try F as a full barre (1st fret) once the small F is easy.
Verse x2: Am F C G | Am F G G
Chorus: F G Em Am | F G C C
Bridge: Dm Bm Em Am | F F G G
Chorus: F G Em Am | F G C C`,

`title: Demons
artist: Imagine Dragons
key: C
tempo: 90
practice: 70
time: 4/4
strum: D-DU-UDU
tags: rock
notes: Simplified chord outline in capo-free shapes. The recording is in E♭ — capo 3 matches it (coming later). Check it by ear!
Intro: C G Am F
Verse x2: C G Am F
Pre-chorus: C G Am F
Chorus x2: C G Am F`
];

export const library = TEXT.map((t) => ({ ...textToSong(t), builtIn: true }));
