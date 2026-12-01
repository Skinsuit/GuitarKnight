// Bringing songs in from outside: ChordPro sheets, JSON, or GuitarKnight text pasted from an AI
// chat, plus the prompt a grown-up can give an AI to write a chart.
import { isChord } from './chords';
import { normalizeSong, textToSong, type RawSong } from './songFormat';
import { STRUMS } from './strums';
import type { Song } from './types';

/**
 * ChordPro: keeps the metadata, section markers and chord order, and drops all lyrics.
 * Each chord becomes one bar (ChordPro has no bar lines), to be tidied up in the editor.
 */
export function chordProToSong(text: string): Song {
  const raw: RawSong = {};
  const sections: { name: string; bars: string[][] }[] = [];
  let current: { name: string; bars: string[][] } | null = null;
  const open = (name: string) => {
    current = { name, bars: [] };
    sections.push(current);
  };
  for (const line of text.split(/\r?\n/)) {
    const directive = /^\s*\{\s*([a-z_]+)\s*(?::\s*(.*?))?\s*\}\s*$/i.exec(line);
    if (directive) {
      const key = directive[1].toLowerCase(),
        value = directive[2];
      if (['title', 't'].includes(key)) raw.title = value;
      else if (['artist', 'subtitle', 'st'].includes(key)) raw.artist ??= value;
      else if (key === 'key') raw.key = value;
      else if (key === 'tempo') raw.tempo = value;
      else if (key === 'time') raw.time = value;
      else if (/^(start_of_|so)(verse|v)$/.test(key)) open(value || 'Verse');
      else if (/^(start_of_|so)(chorus|c)$/.test(key)) open(value || 'Chorus');
      else if (/^(start_of_|so)(bridge|b)$/.test(key)) open(value || 'Bridge');
      else if (['comment', 'c', 'ci'].includes(key) && value) open(value);
      continue;
    }
    const chords = [...line.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1].trim()).filter(isChord);
    if (!chords.length) continue;
    if (!current) open('Song');
    chords.forEach((c) => current!.bars.push([c]));
  }
  raw.sections = sections.filter((s) => s.bars.length);
  return normalizeSong(raw);
}

/** Works out what was pasted (JSON, ChordPro or GuitarKnight text) and reads it. Strips ``` fences. */
export function importSong(input: string): Song {
  const text = input
    .trim()
    .replace(/^```[a-z]*\s*\n?/i, '')
    .replace(/\n?```\s*$/, '')
    .trim();
  if (/^\{\s*(title|t|subtitle|artist|start_of_|so[cvb])\b/im.test(text) || /[a-z]\[[A-G]/i.test(text))
    return chordProToSong(text);
  if (text.startsWith('{')) return normalizeSong(JSON.parse(text));
  return textToSong(text);
}

/** The prompt to paste into an AI chat to get a chart for a song in the GuitarKnight format. */
export function aiPrompt(title: string, artist?: string): string {
  return `Write a simplified guitar chord chart for "${title}"${artist ? ` by ${artist}` : ''} in the GuitarKnight song format below, for young players practicing strumming.

Rules:
- Use capo-free open chord shapes. If the recording's key needs barre chords, transpose to the nearest easy key (C, G, D, A, E, Am, Em, Dm) and say so in "notes".
- Each chord name is one bar. Put two chords in one bar like [G D].
- Use standard chord names. The basic chart should stick to simple ones (C, Am, G7, F#m, Bb).
- Optionally add ONE harder arrangement after the basic chart: a line "level: <short name>", then the same sections again (same names, same number of bars) with richer chords where the song really uses them — sus2/sus4, add9, maj7, m7, 7sus4 and slash chords like D/F# or G/B are all fine there. It may also have its own "strum:" line.
- Section names: Intro, Verse, Pre-chorus, Chorus, Bridge, Outro, etc. Add "x2" after a name to repeat it.
- strum must be one of: ${Object.keys(STRUMS[4]).join(', ')} (for 4/4) or ${Object.keys(STRUMS[3]).join(', ')} (for 3/4). Pick the one that best fits the song's feel.
- Do NOT include any lyrics.
- Only if the song is in the public domain (traditional, or published before 1929), add the melody on a line starting with "~" under each section: one bar per "|" matching the chord bars, notes written as in guitar sheet music (C4 = A string fret 3, G4 = open G string, E5 = open high E), like C4 E4 G4:2 (":2" = 2 beats, default 1 beat, ":0.5" = half a beat, ":0.25" = a quarter beat, "r" = rest). Each bar's lengths must add up to the beats per bar. For any other song, leave the melody out.
- Reply with only the chart inside one code block, nothing else.

Format example:
\`\`\`
title: Example Song
artist: Example Artist
key: G
tempo: 96
practice: 75
time: 4/4
strum: Folk
tags: rock
notes: Original key is A; transposed to G.
Intro: G D Em C
Verse x2: G D Em C | G D C C
Chorus: C G D Em | C G [D C] D
~ E4 D4 C4 D4 | E4 E4 E4:2 | D4 D4 E4 F#4 | G4:4 | E4:2 G4:2 | D4:4 | C4 D4 E4 C4 | D4:4

level: Colour chords
strum: D-DU-UDU
Intro: G D/F# Em7 Cadd9
Verse x2: G D/F# Em7 Cadd9 | G Dsus4 Cadd9 C
Chorus: Cadd9 G Dsus4 Em7 | Cadd9 G [D C] D
\`\`\``;
}
