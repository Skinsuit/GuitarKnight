// "Demons" — Imagine Dragons.
// Practice chart only: a simplified, capo-free chord outline in C for strumming practice.
// (The recording is in E♭; with a capo on fret 3 these shapes match it — a v2 feature.)
// No lyrics or melody are stored. Check it by ear and edit as you like.
export default {
  id: 'demons',
  title: 'Demons',
  artist: 'Imagine Dragons',
  key: 'C major',
  tempo: 90,
  practiceTempo: 70,
  // 8 eighth-note slots per bar: D-DU-UDU
  strum: ['D', '', 'D', 'U', '', 'U', 'D', 'U'],
  strumName: 'D - D U - U D U',
  sections: [
    { name: 'Intro',  bars: ['C', 'G', 'Am', 'F'] },
    { name: 'Verse',  bars: ['C', 'G', 'Am', 'F'], repeat: 2 },
    { name: 'Pre-chorus', bars: ['C', 'G', 'Am', 'F'] },
    { name: 'Chorus', bars: ['C', 'G', 'Am', 'F'], repeat: 2 }
  ]
};
