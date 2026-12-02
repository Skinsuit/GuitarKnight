// The first course (before the worlds), frozen: which skills each of its lessons taught. A player
// who finished those lessons before skills were tracked gets these skills marked as known (see
// learning/skillState.ts → seedFromLessons). Never edit: it describes lessons that no longer exist.
export const LEGACY_LESSON_SKILLS: Record<string, string[]> = {
  u1l1: ['strum:4/All downs', 'strum:4/Half time'],
  u1l2: [
    'change:Em|G',
    'change:C|G',
    'change:D|G',
    'song:mary-had-a-little-lamb-sarah-josepha-hale-1830-traditional-melody@0'
  ],
  u1l3: [
    'ear:0',
    'tune:hot-cross-buns-traditional-english-18th-century',
    'notes:3',
    'notes:2',
    'tune:twinkle-twinkle-little-star-traditional-french-melody-1761',
    'notes:4',
    'notes:5'
  ],
  u1l4: ['tune:ode-to-joy-ludwig-van-beethoven-1824', 'notes:6', 'song:ode-to-joy-ludwig-van-beethoven-1824@0'],
  u1l5: ['strum:4/Folk', 'tune:skip-to-my-lou-traditional-american', 'song:skip-to-my-lou-traditional-american@0'],
  u2l1: ['strum:4/Down-up'],
  u2l2: ['change:C|D', 'song:red-river-valley-traditional-american@0'],
  u2l3: [
    'ear:1',
    'tune:london-bridge-is-falling-down-traditional-english',
    'tune:old-macdonald-had-a-farm-traditional'
  ],
  u2l4: ['song:oh-susanna-stephen-foster-1848@0', 'song:yankee-doodle-traditional-american-18th-century@0'],
  u2l5: ['change:F|G', 'change:C|F', 'tune:oh-susanna-stephen-foster-1848'],
  u3l1: ['strum:3/Waltz', 'strum:3/Waltz DU'],
  u3l2: [
    'change:D7|G',
    'song:amazing-grace-john-newton-1779-traditional-melody@0',
    'song:oh-my-darling-clementine-traditional-1884@0'
  ],
  u3l3: [
    'tune:amazing-grace-john-newton-1779-traditional-melody',
    'ear:2',
    'tune:happy-birthday-to-you-patty-mildred-hill-1893'
  ],
  u3l4: [
    'change:Am|E',
    'song:greensleeves-traditional-english-16th-century@0',
    'tune:greensleeves-traditional-english-16th-century',
    'notes:1'
  ],
  u3l5: [
    'change:A7|C',
    'change:A7|D',
    'change:D|D7',
    'change:A7|G',
    'song:home-on-the-range-brewster-higley-daniel-kelley-1872@0',
    'tune:home-on-the-range-brewster-higley-daniel-kelley-1872'
  ],
  u4l1: ['change:Am|C', 'change:Am|Dm', 'strum:3/3/4 Down-up'],
  u4l2: ['strum:3/Arpeggio 3/4', 'strum:4/Arpeggio', 'tune:f-r-elise-ludwig-van-beethoven-1810'],
  u4l3: ['gym:5x2', 'change:D|F', 'song:house-of-the-rising-sun-traditional-american-folk@0'],
  u4l4: [
    'tune:what-shall-we-do-with-the-drunken-sailor-traditional-sea-shanty',
    'song:what-shall-we-do-with-the-drunken-sailor-traditional-sea-shanty@0',
    'ear:3'
  ],
  u4l5: [
    'change:Am|G',
    'change:Am|D',
    'tune:scarborough-fair-traditional-english',
    'song:scarborough-fair-traditional-english@0'
  ],
  u5l1: ['strum:4/D-DU-UDU'],
  u5l2: ['gym:1x2', 'change:Am|F'],
  u5l3: ['song:demons-imagine-dragons@0'],
  u5l5: ['song:wildwood-flower-joseph-webster-maud-irving-1860@0'],
  u6l1: ['change:A5|E5', 'change:E5|G5', 'strum:4/Eighth downs', 'gym:5x3'],
  u6l2: ['strum:4/Palm-mute chug', 'strum:4/Rock accent'],
  u6l3: ['song:knight-riff-guitarknight-original@0'],
  u6l4: ['tune:in-the-hall-of-the-mountain-king-edvard-grieg-1875'],
  u6l5: [
    'change:A5|G5',
    'change:A5|Bb5',
    'change:Bb5|C5',
    'change:C5|D5',
    'change:B5|D5',
    'change:B5|E5',
    'song:knight-riff-guitarknight-original@1'
  ],
  u7l1: ['strum:4/Chuck', 'strum:3/Waltz chuck'],
  u7l2: ['strum:4/Offbeat', 'gym:5x4', 'ear:4'],
  u7l3: ['strum:4/Shuffle', 'song:twelve-bar-shuffle-guitarknight-original@0'],
  u7l4: [
    'song:midnight-special-traditional-american@0',
    'song:will-the-circle-be-unbroken-ada-habershon-charles-gabriel-1907@0'
  ],
  u7l5: [
    'change:Am|E7',
    'change:Dm|E7',
    'change:Dm|F',
    'change:E7|F',
    'song:st-james-infirmary-blues-traditional-american@0'
  ],
  k1l1: [
    'change:D|Dsus4',
    'change:D|Dsus2',
    'change:A|Asus4',
    'change:A|Asus2',
    'song:drawbridge-guitarknight-original@0'
  ],
  k1l2: ['change:Dsus2|Dsus4', 'change:A|Dsus2', 'change:A7|Asus4', 'change:A|D', 'change:Asus4|G'],
  k1l3: ['change:Cadd9|G', 'change:Cadd9|Dsus4', 'change:Cadd9|Em7', 'change:Dsus4|Em7', 'change:Dsus4|G', 'gym:3x4'],
  k1l4: ['change:D|Em7', 'song:stained-glass-guitarknight-original@0'],
  k1l5: [
    'change:G|Gsus4',
    'song:red-river-valley-traditional-american@1',
    'change:Am|Asus2',
    'song:scarborough-fair-traditional-english@1'
  ],
  k2l1: ['change:Cmaj7|Fmaj7', 'change:Am7|Dm7', 'change:Dm7|G7', 'tune:minuet-in-g-christian-petzold-c-1725'],
  k2l2: [
    'change:Am7|Fmaj7',
    'change:Em7|G7',
    'change:Em7|G7sus4',
    'change:Cmaj7|G7sus4',
    'change:Em7|Fmaj7',
    'change:Dm7|Em7',
    'song:moonlit-moat-guitarknight-original@0'
  ],
  k2l3: ['change:C|C/B', 'change:Am|Am/G', 'change:D/F#|G', 'change:D/F#|Em', 'song:moat-walk-guitarknight-original@0'],
  k2l4: ['change:Am/G|F', 'change:C|G7', 'change:C/E|F'],
  k2l5: [
    'song:amazing-grace-john-newton-1779-traditional-melody@1',
    'song:auld-lang-syne-robert-burns-1788-traditional-melody@1',
    'song:house-of-the-rising-sun-traditional-american-folk@2',
    'gym:3x5'
  ],
  k2l6: [
    'change:Asus2|Dm',
    'change:Dm|Dm7',
    'change:Dm7|E7',
    'change:E7|Fmaj7',
    'change:C|Fmaj7',
    'change:C|Esus4',
    'change:Am|Esus4',
    'change:Am|Dm7',
    'song:wayfaring-stranger-traditional-american-spiritual@1'
  ],
  u8l2: ['change:Bm|D', 'gym:2x3', 'change:Bm|G'],
  u8l3: ['song:castle-climb-guitarknight-original@0'],
  u8l4: ['gym:5x5', 'gym:5x6', 'change:A|E'],
  u8l5: ['change:A|G', 'gym:3x6'],
  u8l6: [
    'change:A|Bm',
    'change:Bm|F#m',
    'change:F#m|G',
    'song:canon-in-d-johann-pachelbel-c-1680@0',
    'tune:canon-in-d-johann-pachelbel-c-1680'
  ],
  k3l1: ['gym:1x6'],
  k3l2: ['gym:2x5', 'song:swing-low-sweet-chariot-wallace-willis-c-1865@1'],
  k3l3: ['change:F|Fm', 'change:A|F#m', 'change:A|F', 'song:when-the-saints-go-marching-in-traditional-spiritual@1'],
  k3l4: ['change:Dm|Em', 'change:Bm|Dm', 'change:Am|Bm', 'song:castle-climb-guitarknight-original@2'],
  k3l5: [
    'change:A/C#|D',
    'change:A/C#|Bm',
    'change:Bm|F#m/A',
    'change:F#m/A|G',
    'change:A|D/F#',
    'song:canon-in-d-johann-pachelbel-c-1680@1'
  ],
  rl1: [
    'song:hark-the-herald-angels-sing-felix-mendelssohn-1840-charles-wesley-1739@0',
    'song:angels-we-have-heard-on-high-traditional-french-carol-18th-century-james-chadwick-1862@0'
  ],
  rl2: ['tune:angels-we-have-heard-on-high-traditional-french-carol-18th-century-james-chadwick-1862'],
  rl3: ['tune:hark-the-herald-angels-sing-felix-mendelssohn-1840-charles-wesley-1739'],
  rl5: [
    'change:Am|D7',
    'song:hark-the-herald-angels-sing-felix-mendelssohn-1840-charles-wesley-1739@1',
    'song:angels-we-have-heard-on-high-traditional-french-carol-18th-century-james-chadwick-1862@2'
  ],
  rl7: [
    'strum:4/Boom-chick',
    'song:hark-the-herald-angels-sing-felix-mendelssohn-1840-charles-wesley-1739@2',
    'song:hark-the-herald-angels-sing-felix-mendelssohn-1840-charles-wesley-1739@3',
    'song:angels-we-have-heard-on-high-traditional-french-carol-18th-century-james-chadwick-1862@3'
  ],
  rl9: [
    'song:hark-the-herald-angels-sing-felix-mendelssohn-1840-charles-wesley-1739@4',
    'song:angels-we-have-heard-on-high-traditional-french-carol-18th-century-james-chadwick-1862@4'
  ],
  xl1: [
    'change:G|G7',
    'change:D7|G7',
    'change:C|D7',
    'song:jingle-bells-james-lord-pierpont-1857@0',
    'tune:jingle-bells-james-lord-pierpont-1857'
  ],
  xl2: [
    'song:o-christmas-tree-traditional-german-melody-ernst-ansch-tz-1824@0',
    'tune:o-christmas-tree-traditional-german-melody-ernst-ansch-tz-1824'
  ],
  xl3: [
    'change:F|G7',
    'tune:joy-to-the-world-lowell-mason-1839-after-handel-isaac-watts-1719',
    'song:joy-to-the-world-lowell-mason-1839-after-handel-isaac-watts-1719@0'
  ],
  xl5: [
    'song:silent-night-franz-xaver-gruber-1818@0',
    'song:deck-the-halls-traditional-welsh-16th-century@0',
    'song:we-wish-you-a-merry-christmas-traditional-english@0',
    'tune:good-king-wenceslas-traditional-13th-century-melody-words-1853'
  ]
};
