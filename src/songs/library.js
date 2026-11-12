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
tags: kids, first songs
A: C C F C | F C G C
B x2: C F C G
A: C C F C | F C G C`,

`title: Ode to Joy
artist: Ludwig van Beethoven (1824)
key: C
tempo: 100
practice: 75
time: 4/4
strum: All downs
tags: classical, first songs
A x2: C C G G | C C [G C] C
B: G G C C | G G C G
A: C C G G | C C [G C] C`,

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
tags: hymn
Verse x2: G G C G | G G D D | G G C G | G D G G`,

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
tags: folk
Verse: G D G C | G D [Em C] [D G]
Chorus: G D G C | G D [Em C] [D G]`,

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
strum: Waltz DU
tags: folk, minor
notes: Traditional. Strum slowly and let each chord ring; later try arpeggios (picking one string at a time).
Verse x2: Am C D F | Am C E E | Am C D F | Am E Am E`,

`title: Greensleeves
artist: Traditional (English, 16th century)
key: Am
tempo: 90
practice: 70
time: 3/4
strum: Waltz
tags: classical, minor
Verse: Am Am G G | Am Am E E | Am Am G G | Am E Am Am
Chorus: C C G G | Am Am E E | C C G G | Am E Am Am`,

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
tags: shanty, minor, kids
Verse: Dm Dm C C | Dm Dm [C Dm] Dm
Chorus: Dm Dm C C | Dm Dm [C Dm] Dm`,

`title: Wabash Cannonball
artist: J. A. Roff (1882)
key: G
tempo: 120
practice: 85
time: 4/4
strum: D-DU-UDU
tags: bluegrass, folk
Verse x2: G G C C | D D G G | G G C C | D D G G`,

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
