// Built-in songs. All are public domain (traditional, or published before 1929),
// written here as simplified strumming outlines in easy keys. Edit freely.
// "Demons" is the exception: a chord-only practice outline, no lyrics or melody.
// A "level:" line starts a harder arrangement of the same song (see format.js).
// Where a tune starts before bar 1, the first bar of the chart is a pickup bar (mostly rest).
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
~ C4 C4 G4 G4 | A4 A4 G4:2 | F4 F4 E4 E4 | D4 D4 C4:2

level: Colour chords
strum: Folk
notes: Dm7 and G7 add a little colour. C/E is a C chord with the open low E string ringing underneath.
A: C [F C] [Dm7 C] [G7 C]
B: [C F] [C G7] [C/E F] [C G7]
A: C [F C] [Dm7 C] [G7 C]`,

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

`title: Hot Cross Buns
artist: Traditional (English, 18th century)
key: G
tempo: 100
practice: 70
time: 4/4
strum: All downs
tags: kids, first songs, melody
notes: Only three notes: B (open B string), A (G string, 2nd fret) and G (open G string).
Verse x2: G G [G D] G
~ B4 A4 G4:2 | B4 A4 G4:2 | G4:0.5 G4:0.5 G4:0.5 G4:0.5 A4:0.5 A4:0.5 A4:0.5 A4:0.5 | B4 A4 G4:2`,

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

`title: Au Clair de la Lune
artist: Traditional (French, 18th century)
key: C
tempo: 100
practice: 75
time: 4/4
strum: All downs
tags: kids, first songs, melody
notes: The middle part dips down onto the low strings — follow the tab numbers.
A x2: C [C G] [C G] C
~ C4 C4 C4 D4 | E4:2 D4:2 | C4 E4 D4 D4 | C4:4
B: Dm Am D7 G
~ D4 D4 D4 D4 | A3:2 A3:2 | D4 C4 B3 A3 | G3:4
Last A: C [C G] [C G] C
~ C4 C4 C4 D4 | E4:2 D4:2 | C4 E4 D4 D4 | C4:4`,

`title: Jingle Bells
artist: James Lord Pierpont (1857)
key: C
tempo: 110
practice: 80
time: 4/4
strum: Folk
tags: kids, christmas, melody
notes: The verse sits low ("Dashing through the snow" starts on the low E string, 3rd fret); the chorus "Jingle bells" is up on the D string.
Verse: C C C F | F G G7 C | C C C F | F G7 G7 C
~ G3 E4 D4 C4 | G3:3 G3:0.5 G3:0.5 | G3 E4 D4 C4 | A3:4 | A3 F4 E4 D4 | B3:4 | G4 G4 F4 D4 | E4:4 | G3 E4 D4 C4 | G3:4 | G3 E4 D4 C4 | A3:4 | A3 F4 E4 D4 | G4 G4 G4 G4 | A4 G4 F4 D4 | C4:4
Chorus: C C C C | F C D7 G
~ E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:0.5 | E4:4 | F4 F4 F4:1.5 F4:0.5 | F4 E4 E4 E4:0.5 E4:0.5 | E4 D4 D4 E4 | D4:2 G4:2
Chorus ending: C C C C | F C G C
~ E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:0.5 | E4:4 | F4 F4 F4:1.5 F4:0.5 | F4 E4 E4 E4:0.5 E4:0.5 | G4 G4 F4 D4 | C4:4`,

`title: Good King Wenceslas
artist: Traditional (13th-century melody; words 1853)
key: G
tempo: 105
practice: 75
time: 4/4
strum: All downs
tags: christmas, melody
A x2: G G [C D] G
~ G4 G4 G4 A4 | G4 G4 D4:2 | E4 D4 E4 F#4 | G4:2 G4:2
B: G G [C D] G
~ D5 C5 B4 A4 | B4 A4 G4:2 | E4 D4 E4 F#4 | G4:2 G4:2
Ending: [G D] [G D] G [G C] G
~ D4 D4 E4 F#4 | G4 G4 A4:2 | D5 C5 B4 A4 | G4:2 C5:2 | G4:4`,

`title: Deck the Halls
artist: Traditional (Welsh, 16th century)
key: C
tempo: 115
practice: 80
time: 4/4
strum: Folk
tags: christmas, melody
A x2: C C [G C] C
~ G4:1.5 F4:0.5 E4 D4 | C4 D4 E4 C4 | D4:0.5 E4:0.5 F4:0.5 D4:0.5 E4:1.5 D4:0.5 | C4 B3 C4:2
B: G [C G] [C D7] G
~ D4:1.5 E4:0.5 F4 D4 | E4:1.5 F4:0.5 G4 D4 | E4:0.5 F#4:0.5 G4 A4:0.5 B4:0.5 C5 | B4 A4 G4:2
Last A: C C [F C] [G C]
~ G4:1.5 F4:0.5 E4 D4 | C4 D4 E4 C4 | A4:0.5 A4:0.5 A4:0.5 A4:0.5 G4:1.5 F4:0.5 | E4 D4 C4:2`,

`title: Silent Night
artist: Franz Xaver Gruber (1818)
key: C
tempo: 85
practice: 65
time: 3/4
strum: Waltz
tags: christmas, hymn, melody
Verse: C C C C | G G C C | F F C C | F F C C | G G C C | C G C C
~ G4:1.5 A4:0.5 G4 | E4:3 | G4:1.5 A4:0.5 G4 | E4:3 | D5:2 D5 | B4:3 | C5:2 C5 | G4:3 | A4:2 A4 | C5:1.5 B4:0.5 A4 | G4:1.5 A4:0.5 G4 | E4:3 | A4:2 A4 | C5:1.5 B4:0.5 A4 | G4:1.5 A4:0.5 G4 | E4:3 | D5:2 D5 | F5:1.5 D5:0.5 B4 | C5:3 | E5:3 | C5 G4 E4 | G4:1.5 F4:0.5 D4 | C4:3 | C4:3

level: Fingerpicked
strum: Arpeggio 3/4
notes: Picked one string at a time, with a few sevenths to lead from chord to chord.
Verse: C C C C | G G7 C C7 | F F C C | F F C C | G G7 C Am | C G7 C C`,

`title: We Wish You a Merry Christmas
artist: Traditional (English)
key: G
tempo: 120
practice: 80
time: 3/4
strum: Waltz
tags: christmas, melody
notes: The first bar is a pickup ("We..."). After that, each part ends with the pickup note for the next one.
Verse 1: G | G C Am D | G Em [C D] G
~ r:2 D4 | G4 G4:0.5 A4:0.5 G4:0.5 F#4:0.5 | E4 E4 E4 | A4 A4:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 D4 D4 | B4 B4:0.5 C5:0.5 B4:0.5 A4:0.5 | G4 E4 D4:0.5 D4:0.5 | E4 A4 F#4 | G4:2 D4
Chorus: G D Em D | G D [C D] G
~ G4 G4 G4 | F#4:2 F#4 | G4 F#4 E4 | D4:2 A4 | B4 A4 G4 | D5 D4 D4:0.5 D4:0.5 | E4 A4 F#4 | G4:2 D4
Verse 2: G C Am D | G Em [C D] G
~ G4 G4:0.5 A4:0.5 G4:0.5 F#4:0.5 | E4 E4 E4 | A4 A4:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 D4 D4 | B4 B4:0.5 C5:0.5 B4:0.5 A4:0.5 | G4 E4 D4:0.5 D4:0.5 | E4 A4 F#4 | G4:2 D4
Last chorus: G D Em D | G D [C D] G
~ G4 G4 G4 | F#4:2 F#4 | G4 F#4 E4 | D4:2 A4 | B4 A4 G4 | D5 D4 D4:0.5 D4:0.5 | E4 A4 F#4 | G4:3

level: The real carol chords
strum: Waltz DU
notes: A7 and B7 give the verse its bright, climbing sound.
Verse 1: G | G C A7 D | B7 Em [C D] G
Chorus: G D Em D | G D [C D] G
Verse 2: G C A7 D | B7 Em [C D] G
Last chorus: G D Em D | G D [C D] G`,

`title: Joy to the World
artist: Lowell Mason (1839, after Handel) / Isaac Watts (1719)
key: C
tempo: 110
practice: 80
time: 4/4
strum: Folk
tags: christmas, hymn, melody
notes: The tune walks straight down the C major scale — C B A G F E D C — then climbs back up. It is written with long notes, so count slowly.
Verse x2: C G7 [C G] C | F G C [C F] | [G7 C] C G G | G7 F [F C] [G7 C]
~ C5:2 B4:1.5 A4:0.5 | G4:3 F4 | E4:2 D4:2 | C4:3 G4 | A4:3 A4 | B4:3 B4 | C5:3 C5 | C5 B4 A4 G4 | G4:1.5 F4:0.5 E4 E4 | E4 E4 E4 E4:0.5 F4:0.5 | G4:3 F4 | E4 D4 D4 D4:0.5 E4:0.5 | F4:3 E4 | C5:2 A4 G4 | F4:1.5 E4:0.5 F4 E4 | D4:2 C4:2

level: Bells ringing
strum: D-DU-UDU
notes: Same chords as the hymn book, with Am and Dm for colour and the pop strum to make it ring.
Verse x2: C G7 [C G] C | F G C [Am F] | [G7 C] C G G | G7 [F Dm] [F C] [G7 C]`,

`title: Hark! The Herald Angels Sing
artist: Felix Mendelssohn (1840) / Charles Wesley (1739)
key: G
tempo: 100
practice: 70
time: 4/4
strum: All downs
tags: christmas, hymn, melody
notes: Big, bright and steady — one strong strum on every beat, like a brass band. The refrain ("Hark! the herald angels sing, glory to the new-born King") comes back at the end of every verse.
Verse: G [G D] G [D G] | G [G D] D D
~ D4 G4 G4:1.5 F#4:0.5 | G4 B4 B4 A4 | D5 D5 D5:1.5 C5:0.5 | B4 A4 B4:2 | D4 G4 G4:1.5 F#4:0.5 | G4 B4 B4 A4 | D5 A4 A4:1.5 G4:0.5 | F#4 E4 D4:2
Middle: G [C G] G [C D]
~ D5 D5 D5 G4 | C5 B4 B4 A4 | D5 D5 D5 G4 | C5 B4 B4 A4
Refrain: [C Am] C D7 G | [C Am] C D7 G
~ E5 E5 E5 D5 | C5 B4 C5:2 | A4:1.5 B4:0.5 C5 D5 | G4 A4 B4:2 | E5 E5 E5 D5 | C5 B4 C5:2 | A4:1.5 B4:0.5 C5 D5 | G4 A4 G4:2

level: Colour chords
strum: Folk
notes: Em and Am slip in between the big chords, and A7 leads into D.
Verse: G [Em D] G [D7 G] | G [Em D] [D Em] [A7 D]
Middle: G [C G] G [Am D]
Refrain: [C Am] [Am C] D7 G | [C Am] [Am C] D7 G

level: Walking bass
strum: Boom-chick
practice: 65
notes: Boom-chick: pick the bass note on 1 and 3, strum on 2 and 4. Slash chords make the bass walk: G – G/B (B in the bass) – C, and G – G/F# – Em.
Verse: G [G/B D] [G G/F#] [D G] | G [G/B D] [D A7] [A7 D]
Middle: G [C G/B] G [C D]
Refrain: [C Am] [Am C] D7 [G G/B] | [C Am] [Am C] D7 G

level: Music box
strum: Arpeggio
practice: 60
notes: Same walking-bass chords, picked one string at a time: bass note, then 3-2-3-1-3-2-3. Let every note ring like a music box.

level: Concert
strum: Folk
practice: 80
notes: The whole thing, the way you'll play it on stage: a four-bar intro (the last line of the refrain, the way an organist starts a carol), then two verses. Play from memory if you can!
Intro: [C Am] [Am C] D7 G
~ E5 E5 E5 D5 | C5 B4 C5:2 | A4:1.5 B4:0.5 C5 D5 | G4 A4 G4:2
Verse: G [Em D] G [D7 G] | G [Em D] [D Em] [A7 D]
Middle: G [C G] G [Am D]
Refrain: [C Am] [Am C] D7 G | [C Am] [Am C] D7 G
Verse: G [Em D] G [D7 G] | G [Em D] [D Em] [A7 D]
Middle: G [C G] G [Am D]
Refrain: [C Am] [Am C] D7 G | [C Am] [Am C] D7 G`,

`title: Angels We Have Heard on High
artist: Traditional French carol (18th century) / James Chadwick (1862)
key: G
tempo: 95
practice: 70
time: 4/4
strum: All downs
tags: christmas, hymn, melody
notes: ★ is the easy Gloria: just the long notes of the famous "Glo-o-o-o-ria" run. ★★ adds the real runs.
Verse: G [D G] G [D G] | G [D G] G [D G]
~ B4 B4 B4 D5 | D5:1.5 C5:0.5 B4:2 | B4 A4 B4 D5 | B4:1.5 A4:0.5 G4:2 | B4 B4 B4 D5 | D5:1.5 C5:0.5 B4:2 | B4 A4 B4 D5 | B4:1.5 A4:0.5 G4:2
Refrain: G [C D] G [D G] | [G C] [G D] G [C D] | G [D G] [G C] [D G]
~ D5:2 C5 B4 | C5:2 B4 A4 | B4:2 A4 G4 | A4:1.5 D4:0.5 G4:2 | G4 A4 B4 C5 | B4:2 A4:2 | D5:2 C5 B4 | C5:2 B4 A4 | B4:2 A4 G4 | A4:1.5 D4:0.5 G4:2 | G4 A4 B4 C5 | A4:2 G4:2

level: Gloria runs
strum: Folk
notes: The real Gloria! Each run is four quick notes stepping down the scale, and each one starts a step lower than the last: D-E-D-C-B, C-D-C-B-A, B-C-B-A-G. Loop the refrain slowly first.
Verse: G [D G] G [D G] | G [D G] G [D G]
Refrain: G [C D] G [D G] | [G C] [G D] G [C D] | G [D G] [G C] [D G]
~ D5:2 E5:0.5 D5:0.5 C5:0.5 B4:0.5 | C5:2 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4:2 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | A4:1.5 D4:0.5 G4:2 | G4 A4 B4 C5 | B4:2 A4:2 | D5:2 E5:0.5 D5:0.5 C5:0.5 B4:0.5 | C5:2 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4:2 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | A4:1.5 D4:0.5 G4:2 | G4 A4 B4 C5 | A4:2 G4:2

level: Shepherds' colours
strum: D-DU-UDU
practice: 65
notes: Em, Am and D7 under every run, and the pop strum to keep it moving. Two chords in almost every bar of the Gloria — look ahead!
Verse: G [D7 G] [Em G] [D7 G] | G [D7 G] [Em G] [D7 G]
Refrain: [G Em] [Am D7] [G Em] [D7 G] | [G C] [Em D] [G Em] [Am D7] | [G Em] [D7 G] [G C] [D7 G]

level: Picked
strum: Arpeggio
practice: 55
notes: The colour chords picked one string at a time — bass, 3-2-3-1-3-2-3. Keep the picking even while the chords change every two beats.

level: Concert
strum: Folk
practice: 80
notes: The stage version: a six-bar intro (the second "Gloria in excelsis Deo"), then two verses with the Gloria after each. Play from memory if you can!
Intro: [G Em] [Am D7] [G Em] [D7 G] | [G C] [D7 G]
~ D5:2 E5:0.5 D5:0.5 C5:0.5 B4:0.5 | C5:2 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4:2 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | A4:1.5 D4:0.5 G4:2 | G4 A4 B4 C5 | A4:2 G4:2
Verse: G [D7 G] [Em G] [D7 G] | G [D7 G] [Em G] [D7 G]
Refrain: [G Em] [Am D7] [G Em] [D7 G] | [G C] [Em D] [G Em] [Am D7] | [G Em] [D7 G] [G C] [D7 G]
Verse: G [D7 G] [Em G] [D7 G] | G [D7 G] [Em G] [D7 G]
Refrain: [G Em] [Am D7] [G Em] [D7 G] | [G C] [Em D] [G Em] [Am D7] | [G Em] [D7 G] [G C] [D7 G]`,

`title: O Christmas Tree
artist: Traditional German melody / Ernst Anschütz (1824)
key: G
tempo: 100
practice: 70
time: 3/4
strum: Waltz
tags: christmas, kids, melody
notes: In German it's "O Tannenbaum". The first bar is a pickup ("O..."). Every "Christ-mas" is a long-short skip — a dotted eighth, then a quick sixteenth.
Start: G | G G D7 G
~ r:2 D4 | G4:0.75 G4:0.25 G4:1.5 A4:0.5 | B4:0.75 B4:0.25 B4:1.5 B4:0.5 | A4:0.5 B4:0.5 C5 F#4 | A4 G4 r:0.5 D5:0.5
Middle: G D7 D7 G
~ D5:0.75 B4:0.25 E5:1.5 D5:0.5 | D5:0.75 C5:0.25 C5:1.5 C5:0.5 | C5:0.75 A4:0.25 D5:1.5 C5:0.5 | C5:0.75 B4:0.25 B4 D4
End: G G D7 G
~ G4:0.75 G4:0.25 G4:1.5 A4:0.5 | B4:0.75 B4:0.25 B4:1.5 B4:0.5 | A4:0.5 B4:0.5 C5 F#4 | A4 G4 r

level: Colour chords
strum: Waltz DU
notes: Em and Am add a little shadow under the long notes.
Start: G | G Em [Am D7] G
Middle: G D7 [Am D7] G
End: G Em [Am D7] G`,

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

`title: Minuet in G
artist: Christian Petzold (c. 1725)
key: G
tempo: 110
practice: 70
time: 3/4
strum: Waltz
tags: classical, melody
notes: From the notebook Bach made for Anna Magdalena. The runs are all next-door notes of the G scale.
First half: G G C G | Am G D D
~ D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 | D5 G4 G4 | E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 | G5 G4 G4 | C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 G4:0.5 A4:0.5 B4:0.5 G4:0.5 | A4:3
Second half: G G C G | Am G D G
~ D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 | D5 G4 G4 | E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 | G5 G4 G4 | C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | A4 B4:0.5 A4:0.5 G4:0.5 F#4:0.5 | G4:3`,

`title: Für Elise
artist: Ludwig van Beethoven (1810)
key: Am
tempo: 110
practice: 60
time: 3/4
strum: Waltz
tags: classical, minor, melody
notes: The famous opening. The first bar is a pickup. D# is on the B string, 4th fret; G# is on the G string, 1st fret.
Theme: Am | E7 Am E Am | E7 Am E Am
~ r:2 E5:0.5 D#5:0.5 | E5:0.5 D#5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 | A4 r:0.5 C4:0.5 E4:0.5 A4:0.5 | B4 r:0.5 E4:0.5 G#4:0.5 B4:0.5 | C5 r:0.5 E4:0.5 E5:0.5 D#5:0.5 | E5:0.5 D#5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 | A4 r:0.5 C4:0.5 E4:0.5 A4:0.5 | B4 r:0.5 E4:0.5 C5:0.5 B4:0.5 | A4:2 E5:0.5 D#5:0.5
Again: E7 Am E Am | E7 Am E Am
~ E5:0.5 D#5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 | A4 r:0.5 C4:0.5 E4:0.5 A4:0.5 | B4 r:0.5 E4:0.5 G#4:0.5 B4:0.5 | C5 r:0.5 E4:0.5 E5:0.5 D#5:0.5 | E5:0.5 D#5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 | A4 r:0.5 C4:0.5 E4:0.5 A4:0.5 | B4 r:0.5 E4:0.5 C5:0.5 B4:0.5 | A4:3`,

`title: In the Hall of the Mountain King
artist: Edvard Grieg (1875)
key: Am
tempo: 110
practice: 60
time: 4/4
strum: Palm-mute chug
tags: classical, minor, melody
notes: Start slow and creepy, then nudge the tempo up every time through. B7 and B♭ only last half a bar each.
Theme x2: Am [B7 Bb] Am C | Am [B7 Bb] Am [C Am]
~ A4:0.5 B4:0.5 C5:0.5 D5:0.5 E5:0.5 C5:0.5 E5 | D#5:0.5 B4:0.5 D#5 D5:0.5 Bb4:0.5 D5 | A4:0.5 B4:0.5 C5:0.5 D5:0.5 E5:0.5 C5:0.5 E5:0.5 A5:0.5 | G5:0.5 E5:0.5 C5:0.5 E5:0.5 G5:2 | A4:0.5 B4:0.5 C5:0.5 D5:0.5 E5:0.5 C5:0.5 E5 | D#5:0.5 B4:0.5 D#5 D5:0.5 Bb4:0.5 D5 | A4:0.5 B4:0.5 C5:0.5 D5:0.5 E5:0.5 C5:0.5 E5:0.5 A5:0.5 | G5:0.5 E5:0.5 C5:0.5 E5:0.5 A4:2`,

`title: Largo (Going Home)
artist: Antonín Dvořák (1893)
key: C
tempo: 70
practice: 55
time: 4/4
strum: Half time
tags: classical, melody
notes: From the New World Symphony. Slow and song-like — let every note last its full length.
A: C C G G | C C G C
~ E4:1.5 G4:0.5 G4:2 | E4:1.5 D4:0.5 C4:2 | D4:1.5 E4:0.5 G4:1.5 E4:0.5 | D4:4 | E4:1.5 G4:0.5 G4:2 | E4:1.5 D4:0.5 C4:2 | D4 E4 D4:1.5 C4:0.5 | C4:4
B x2: Am [Em Am] [Am Em] Am
~ A4:1.5 C5:0.5 C5:2 | B4 G4 A4:2 | A4 C5 B4 G4 | A4:4
Last A: C C G G | C C G C
~ E4:1.5 G4:0.5 G4:2 | E4:1.5 D4:0.5 C4:2 | D4:1.5 E4:0.5 G4:1.5 E4:0.5 | D4:4 | E4:1.5 G4:0.5 G4:2 | E4:1.5 D4:0.5 C4:2 | D4 E4 D4:1.5 C4:0.5 | C4:4`,

`title: Skip to My Lou
artist: Traditional (American)
key: C
tempo: 110
practice: 80
time: 4/4
strum: Folk
tags: kids, folk, first songs, melody
Verse x2: C C G G | C C [G C] C
~ E4:2 C4:2 | E4 E4:0.5 E4:0.5 G4:2 | D4:2 B3:2 | D4 D4:0.5 D4:0.5 F4:2 | E4:2 C4:2 | E4 E4:0.5 E4:0.5 G4:2 | D4 E4:0.5 F4:0.5 E4 D4 | C4:2 C4:2`,

`title: Oh! Susanna
artist: Stephen Foster (1848)
key: C
tempo: 110
practice: 80
time: 4/4
strum: Folk
tags: folk, campfire, melody
notes: The first bar is a pickup ("I come...").
Verse x2: C | C C C G | C C [C G] C
~ r:3 C4:0.5 D4:0.5 | E4 G4 G4:1.5 A4:0.5 | G4 E4 C4:1.5 D4:0.5 | E4 E4 D4 C4 | D4:3 C4:0.5 D4:0.5 | E4 G4 G4:1.5 A4:0.5 | G4 E4 C4:1.5 D4:0.5 | E4 E4 D4 D4 | C4:4
Chorus: F F C G | C C [C G] C
~ F4:2 F4:2 | A4 A4:2 A4 | G4 G4 E4 C4 | D4:3 C4:0.5 D4:0.5 | E4 G4 G4:1.5 A4:0.5 | G4 E4 C4:1.5 D4:0.5 | E4 E4 D4 D4 | C4:4

level: Sevenths
strum: D-DU-UDU
notes: G7 pulls you back home to C. Fmaj7 is F with the high E string left open.
Verse x2: C | C C C G7 | C C [C G7] C
Chorus: F Fmaj7 C G7 | C C [C G7] C`,

`title: When the Saints Go Marching In
artist: Traditional (spiritual)
key: C
tempo: 120
practice: 85
time: 4/4
strum: Folk
tags: folk, spiritual, melody
notes: Every line starts with three pickup notes ("Oh, when the..."), so the first bar is mostly rest.
Verse x2: C C C C | C C C G | G C C7 F | F C G C
~ r C4 E4 F4 | G4:4 | r C4 E4 F4 | G4:4 | r C4 E4 F4 | G4:2 E4:2 | C4:2 E4:2 | D4:4 | r E4 E4 D4 | C4:3 C4 | E4:2 G4:2 | G4 F4:3 | r:2 E4 F4 | G4:2 E4:2 | C4:2 D4:2 | C4:4

level: Gospel sevenths
strum: D-DU-UDU
notes: The classic gospel move: F turns into F minor before going home to C. Fm is your first little barre — one finger across the top three strings.
Verse x2: C C C C | C C C G | G7 C C7 [F Fm] | C C G7 C`,

`title: Michael, Row the Boat Ashore
artist: Traditional (spiritual, 1867)
key: C
tempo: 100
practice: 75
time: 4/4
strum: Folk
tags: spiritual, folk, campfire, melody
notes: The first bar is a pickup ("Mi-chael...").
Verse x2: C | C C F C | C G [C G] C
~ r:2 C4 E4 | G4:1.5 E4:0.5 G4 A4 | G4:2 E4 G4 | A4:4 | G4:2 E4 G4 | G4:1.5 E4:0.5 F4 E4 | D4:2 C4 D4 | E4:2 D4:2 | C4:4`,

`title: Happy Birthday to You
artist: Patty & Mildred Hill (1893)
key: G
tempo: 100
practice: 75
time: 3/4
strum: Waltz
tags: kids, melody
notes: The first bar is a pickup ("Hap-py..."). Learn it and you will be needed at every party.
Song x2: G | G D D G | G C [G D] G
~ r:2 D4:0.5 D4:0.5 | E4 D4 G4 | F#4:2 D4:0.5 D4:0.5 | E4 D4 A4 | G4:2 D4:0.5 D4:0.5 | D5 B4 G4 | F#4 E4 C5:0.5 C5:0.5 | B4 G4 A4 | G4:3`,

`title: My Country, 'Tis of Thee
artist: Traditional melody ("God Save the King", 1744)
key: G
tempo: 95
practice: 70
time: 3/4
strum: Waltz
tags: hymn, melody
Verse x2: G D G [G D] | D G G G | D7 D7 G G | [C D] G
~ G4 G4 A4 | F#4:1.5 G4:0.5 A4 | B4 B4 C5 | B4:1.5 A4:0.5 G4 | A4 G4 F#4 | G4:3 | D5 D5 D5 | D5:1.5 C5:0.5 B4 | C5 C5 C5 | C5:1.5 B4:0.5 A4 | B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | B4:1.5 C5:0.5 D5 | E5:0.5 C5:0.5 B4 A4 | G4:3`,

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
~ r:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:2 E4 | D4:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | D5:2 B4 | D5:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:2 E4 | D4:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:3

level: Sevenths and a minor
strum: Waltz DU
notes: G7 leads into C, Em adds a shadow, D7 leads home to G.
Verse x2: G G G7 C G G Em D7 G G7 C G Em D7 G

level: Fingerpicked
strum: Arpeggio 3/4
notes: Same chords as level 2, but picked one string at a time: bass note, then strings 3-2-1-2-3.
Verse x2: G G G7 C G G Em D7 G G7 C G Em D7 G`,

`title: Home on the Range
artist: Brewster Higley & Daniel Kelley (1872)
key: G
tempo: 100
practice: 75
time: 3/4
strum: Waltz DU
tags: folk, campfire, melody
notes: The first bar is a pickup ("Oh...").
Verse: G | G G C C | G G A7 D | G G C C | G D G G
~ r:2 D4 | D4 G4 A4 | B4:2 G4:0.5 F#4:0.5 | E4 C5 C5 | C5:2 B4:0.5 C5:0.5 | D5:2 G4:0.5 G4:0.5 | G4 F#4 G4 | A4:3 | A4:2 D4 | D4 G4 A4 | B4:2 G4:0.5 F#4:0.5 | E4 C5 C5 | C5:2 C5:0.5 C5:0.5 | B4 A4 G4 | F#4 G4 A4 | G4:3 | G4:3
Chorus: D D7 G G | G G A7 D | G G C C | G D G G
~ D5:3 | C5:1.5 B4:0.5 A4 | B4:3 | B4:2 B4:0.5 C5:0.5 | D5:2 G4:0.5 G4:0.5 | G4 F#4 G4 | A4:3 | A4:2 D4 | D4 G4 A4 | B4:2 G4:0.5 F#4:0.5 | E4 C5 C5 | C5:2 C5:0.5 C5:0.5 | B4 A4 G4 | F#4 G4 A4 | G4:3 | G4:3`,

`title: Red River Valley
artist: Traditional (American)
key: G
tempo: 95
practice: 70
time: 4/4
strum: Folk
tags: folk, campfire, melody
notes: The first bar is a pickup ("From this...").
Verse x2: G | G G [D G] G | G G D D | G G C C | G [G D] G G
~ r:2 D4 G4 | B4:2 B4 B4 | B4:2 A4 B4 | A4:2 G4:2 | G4:2 D4 G4 | B4:2 G4 B4 | D5:2 C5 B4 | A4:4 | A4:2 D5 C5 | B4:2 B4 A4 | G4:2 A4 B4 | D5:2 C5:2 | C5:2 E4 E4 | D4:2 G4 A4 | B4:2 A4 A4 | G4:4 | G4:4

level: Sus colours
strum: D-DU-UDU
notes: Sus chords wobble away from the chord and back again — one finger on, one finger off. They sit on the long held notes of the tune.
Verse x2: G | G G [D7 G] Gsus4 | G G Dsus4 D7 | G G7 C Cadd9 | G [G D7] G G`,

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
tags: folk, campfire, kids, melody
notes: The first bar is a pickup ("In a...").
Verse x2: G | G G G D | D7 G D G
~ r:2 G4:0.5 G4:0.5 | G4 D4 B4:0.5 B4:0.5 | B4 G4 G4:0.5 B4:0.5 | D5 D5 C5:0.5 B4:0.5 | A4:2 A4:0.5 B4:0.5 | C5 C5 B4:0.5 A4:0.5 | B4 G4 G4:0.5 B4:0.5 | A4 D4 F#4:0.5 A4:0.5 | G4:3`,

`title: Swing Low, Sweet Chariot
artist: Wallace Willis (c. 1865)
key: D
tempo: 80
practice: 65
time: 4/4
strum: Folk
tags: spiritual
Chorus x2: D G D D | D D A A | D G D D | D A D D

level: Gospel
strum: D-DU-UDU
notes: Bm is here! Use whichever size your Barre switch is set to.
Chorus x2: D G D D | D Bm Em A7 | D G D D | D A7 D D`,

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
~ D5:1.5 B4:0.5 B4 G4 | A4:1.5 G4:0.5 A4 B4 | G4:1.5 G4:0.5 B4 D5 | E5:3 E5 | D5:1.5 B4:0.5 B4 G4 | A4:1.5 G4:0.5 A4 B4 | G4:1.5 E4:0.5 E4 D4 | G4:4

level: Walking bass
strum: Folk
notes: D/F# is a D chord with F# in the bass (thumb or 1st finger, low E string, 2nd fret). Listen to the bass walk G – F# – E.
Verse: G G D/F# [G G7] C G D/F# [Em D7] G
Chorus: G D/F# [G G7] C G D/F# [Em D7] G`,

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
Verse x2: G G C G | G G D D | G G C G | G D G G

level: Bluegrass sevenths
strum: Chuck
notes: A7 to D7 is a favourite bluegrass turnaround.
Verse x2: G G7 C G | G Em A7 D7 | G G7 C G | G D7 G G`,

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
Verse x2: Am C D F | Am C E E | Am C D F | Am E Am E

level: Sevenths
notes: E7 makes the pull back to A minor even stronger.
Verse x2: Am C D F | Am C E E7 | Am C D F | Am E7 Am E7

level: The famous bass line
notes: Slash chords! The bass walks down A – G – F# – F while your picking hand keeps the same pattern.
Verse x2: Am C/G D/F# F | Am C/G E E7 | Am C/G D/F# F | Am E7 Am E7`,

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
~ G5:3 | G5:1.5 F#5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:2 A4 | A4:1.5 G#4:0.5 A4 | B4:2 G#4 | E4:3 | G5:3 | G5:1.5 F#5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:1.5 B4:0.5 A4 | G#4:1.5 F#4:0.5 G#4 | A4:3 | A4:3

level: F and E7
strum: Waltz DU
notes: F slips down to E — the sound of old Spanish and English music.
Verse: Am Am C G Em Am F E E7 Am C G Em Am E7 Am Am
Chorus: C G G Em Am F E E7 C G G Em Am E7 Am Am

level: Fingerpicked
strum: Arpeggio 3/4
notes: Pick it like a lute: bass note, then strings 3-2-1-2-3. Fmaj7 lets the high E string ring.
Verse: Am Am C G Em Am Fmaj7 E E7 Am C G Em Am E7 Am Am
Chorus: C G G Em Am Fmaj7 E E7 C G G Em Am E7 Am Am`,

`title: Scarborough Fair
artist: Traditional (English)
key: Am
tempo: 90
practice: 70
time: 3/4
strum: Waltz
tags: folk, minor, melody
notes: The F# in the tune (high E string, 2nd fret) gives this song its old, misty sound.
Verse x2: Am Am G Am | C Am D Am | Am C C G | Am G G Am
~ A4:2 A4 | E5 E5 E5 | B4:1.5 C5:0.5 B4 | A4:3 | r E5 G5 | A5:2 G5 | E5 F#5 D5 | E5:3 | A5:2 A5 | G5:2 E5 | E5 D5 C5 | B4:2 G4 | A4:2 E5 | D5:2 C5 | B4 A4 G4 | A4:3

level: Sus colours
strum: Arpeggio 3/4
notes: Picked, with sus and maj7 colours: lift or add one finger and let it ring.
Verse x2: Am Asus2 G Am | Cmaj7 Am D Am | Am C Cmaj7 G | Am G G6 Am`,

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

`title: Wayfaring Stranger
artist: Traditional (American spiritual)
key: Am
tempo: 90
practice: 70
time: 4/4
strum: Folk
tags: folk, spiritual, minor
Verse: Am Am Am Am | Dm Dm Am Am | Am Am Am Am | Dm E7 Am Am
Chorus: F F C C | F F E E7 | Am Am Am Am | Dm E7 Am Am

level: Sus colours
strum: D-DU-UDU
notes: Esus4 to E7 is a classic "hold your breath... and let go" move.
Verse: Am Asus2 Am Am | Dm Dm7 Am Am | Am Asus2 Am Am | Dm7 E7 Am Am
Chorus: Fmaj7 Fmaj7 C C | Fmaj7 Fmaj7 Esus4 E7 | Am Asus2 Am Am | Dm7 E7 Am Am`,

`title: St. James Infirmary Blues
artist: Traditional (American)
key: Am
tempo: 95
practice: 70
time: 4/4
strum: Shuffle
tags: blues, minor
notes: A slow, spooky minor blues. Swing the strum: long-short, long-short.
Verse x2: Am E7 Am Am | Am Dm E7 E7 | Am E7 Am Am | F E7 Am Am

level: Bass walk
notes: Am/G walks the bass down to F7, a bluesy barre chord (one finger across the top strings at the 1st fret).
Verse x2: Am E7 Am Am | Am Dm7 E7 E7 | Am E7 Am Am/G | F7 E7 Am Am`,

`title: Canon in D
artist: Johann Pachelbel (c. 1680)
key: D
tempo: 90
practice: 60
time: 4/4
strum: Half time
tags: classical, barre, melody
notes: Eight chords that go round and round — a famous loop, and a friendly barre workout: Bm and F#m follow your Barre switch. The tune starts with long notes, then starts to walk.
Round 1 x2: D A Bm F#m | G D G A
~ F#5:4 | E5:4 | D5:4 | C#5:4 | B4:4 | A4:4 | B4:4 | C#5:4
Round 2 x2: D A Bm F#m | G D G A
~ D5:2 F#5:2 | A5:2 G5:2 | F#5:2 D5:2 | F#5:2 E5:2 | D5:2 B4:2 | D5:2 A4:2 | G4:2 B4:2 | A4:2 G4:2

level: Bass line
strum: Folk
notes: Slash chords make the bass walk down step by step: D – C# – B – A – G – F# – G – A.
Round 1 x2: D A/C# Bm F#m/A | G D/F# G A
Round 2 x2: D A/C# Bm F#m/A | G D/F# G A`,

`title: Drawbridge
artist: GuitarKnight original
key: D
tempo: 100
practice: 70
time: 4/4
strum: Folk
tags: original, colour chords
notes: Sus chords! From D: add your pinky (Dsus4), take it off, lift your middle finger (Dsus2). The drawbridge goes up and down.
Verse x2: D Dsus4 D Dsus2 | A Asus4 A A7
Chorus: G D A Asus4 | G D [A A7] D

level: Double time
strum: D-DU-UDU
notes: Two chords in a bar — the sus chord flicks on and off twice as fast.
Verse x2: [D Dsus4] [D Dsus2] [D Dsus4] D | [A Asus4] [A Asus2] [A Asus4] A7
Chorus: G [D Dsus4] A [Asus4 A] | G [D Dsus2] [A7sus4 A7] D`,

`title: Stained Glass
artist: GuitarKnight original
key: G
tempo: 100
practice: 70
time: 4/4
strum: D-DU-UDU
tags: original, colour chords
notes: Anchor fingers: the finger on the high E string, 3rd fret, never lifts for the whole song. Everything else moves around it.
Verse x2: G Cadd9 G Dsus4 | Em7 Cadd9 Dsus4 D
Chorus: Cadd9 G Dsus4 Em7 | Cadd9 G Dsus4 D

level: With bass walks
strum: Chuck
Verse x2: G Cadd9 G/B Dsus4 | Em7 Cadd9 Dsus4 D/F#
Chorus: Cadd9 G/B Dsus4 Em7 | Cadd9 G/B [Dsus4 D] G`,

`title: Moonlit Moat
artist: GuitarKnight original
key: C
tempo: 80
practice: 60
time: 4/4
strum: Half time
tags: original, colour chords
notes: Dreamy seventh chords. Cmaj7 is C with one finger lifted; Fmaj7 is the easy F. Let them ring.
Verse x2: Cmaj7 Fmaj7 Cmaj7 Fmaj7 | Am7 Dm7 G7 Cmaj7
Bridge: Fmaj7 Em7 Dm7 G7 | Fmaj7 Em7 Dm7 G7sus4

level: Offbeat sway
strum: Offbeat
Verse x2: Cmaj7 Fmaj7 Cmaj7 Fmaj7 | Am7 Dm7 G7sus4 [G7 Cmaj7]
Bridge: Fmaj7 Em7 Dm7 G7 | Fmaj7 E7 Am7 [Dm7 G7]`,

`title: Moat Walk
artist: GuitarKnight original
key: C
tempo: 100
practice: 70
time: 4/4
strum: Folk
tags: original, colour chords
notes: Walking bass! Hold the chord and move just the lowest note: C – B – A – G – F.
Verse x2: C C/B Am Am/G | F C/E Dm7 G7
Chorus: F G Em7 Am | Dm7 G7 C [C G/B]`,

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
Riff: E5 E5 G5 A5 | E5 E5 [G5 A5] E5

level: Chromatic climb
strum: Rock accent
notes: Moving power chords — the same two-finger shape slides up and down the neck. Great training for barre chords!
Riff x2: E5 [E5 G5] A5 [A5 Bb5] | E5 [E5 G5] [A5 G5] E5
Chorus: C5 C5 D5 D5 | C5 C5 [D5 B5] E5
Riff: E5 [E5 G5] A5 [A5 Bb5] | E5 [E5 G5] [A5 G5] E5`,

`title: Twelve-Bar Shuffle
artist: GuitarKnight original
key: A
tempo: 100
practice: 75
time: 4/4
strum: Shuffle
tags: blues, original
notes: The 12-bar blues: 4 bars of A7, 2 of D7, 2 of A7, then E7 D7 A7 E7. Thousands of songs use this map!
Blues x3: A7 A7 A7 A7 | D7 D7 A7 A7 | E7 D7 A7 E7

level: Quick change
notes: The "quick change" jumps to D7 in bar 2, and the last two bars are a turnaround.
Blues x3: A7 D7 A7 A7 | D7 D7 A7 A7 | E7 D7 [A7 D7] [A7 E7]

level: Blues in E
notes: Same map in the key of E — meet B7, the trickiest open chord.
Blues x3: E7 A7 E7 E7 | A7 A7 E7 E7 | B7 A7 [E7 A7] [E7 B7]`,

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
Chorus: F G Em Am | F G C C

level: Colour climb
notes: Sevenths and sus chords on the same climb.
Verse x2: Am7 Fmaj7 C G | Am7 Fmaj7 Gsus4 G
Chorus: Fmaj7 G Em7 Am | Fmaj7 G Csus4 C
Bridge: Dm7 Bm7 Em7 Am | Fmaj7 Fmaj7 Gsus4 G
Chorus: Fmaj7 G Em7 Am | Fmaj7 G Csus4 C

level: Barre tower
notes: Every F, G and Bm is a full barre. Squeeze only as hard as you need, and shake out your hand between tries.
Verse x2: Am F:full C G:full | Am F:full G:full G:full
Chorus: F:full G:full Em Am | F:full G:full C C
Bridge: Dm Bm:full Em Am | F:full F:full G:full G:full
Chorus: F:full G:full Em Am | F:full G:full C C`,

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
Chorus x2: C G Am F

level: Smooth bass
strum: Chuck
notes: G/B keeps the bass walking down C – B – A, and the chuck strum adds a snare-drum snap.
Intro: C G/B Am F
Verse x2: C G/B Am F
Pre-chorus: C G/B Am F
Chorus x2: Cadd9 G Am7 Fmaj7`
];

export const library = TEXT.map((t) => ({ ...textToSong(t), builtIn: true }));
