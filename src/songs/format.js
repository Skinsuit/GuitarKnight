// GuitarKnight song format.
//
// Text form (what the library, the editor, and the AI prompt use):
//
//   title: Amazing Grace
//   artist: Traditional
//   key: G
//   tempo: 80
//   time: 3/4
//   strum: Waltz
//   Verse x2: G G C G | G G D D | G G C G | G D G G
//
// Each chord is one bar. [G D] puts two chords in one bar. "|" is optional.
import { isChord } from '../audio/chords.js';

export const STRUMS = {
  4: {
    'All downs': ['D', '', 'D', '', 'D', '', 'D', ''],
    'Folk': ['D', '', 'D', 'U', 'D', '', 'D', 'U'],
    'D-DU-UDU': ['D', '', 'D', 'U', '', 'U', 'D', 'U'],
    'Down-up': ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U']
  },
  3: {
    'Waltz': ['D', '', 'D', '', 'D', ''],
    'Waltz DU': ['D', '', 'D', 'U', 'D', 'U']
  }
};

// Melody line, written under its section with "~":
//   Verse: C F C G
//   ~ C4 E4 G4 E4 | F4:2 A4:2 | G4 E4 C4:2 | D4:4
// One bar per "|" (must match the chord bars). Note = name+octave, ":n" = length in beats
// (default 1, halves allowed), "r" = rest.
const NOTE_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function parseMelody(text, beatsPerBar, sectionName, barCount) {
  const errors = [];
  const bars = text.split('|').map((b) => b.trim()).filter((b, i, a) => b || i < a.length - 1);
  if (bars.length !== barCount) errors.push(`${sectionName}: melody has ${bars.length} bars but the chords have ${barCount}.`);
  const parsed = bars.map((bar, bi) => {
    let total = 0;
    const notes = bar.split(/\s+/).filter(Boolean).map((tok) => {
      const m = /^(r|([A-G])([#b]?)(\d))(?::(\d+(?:\.5)?))?$/i.exec(tok);
      if (!m) { errors.push(`${sectionName}, bar ${bi + 1}: can't read note "${tok}".`); return null; }
      const beats = m[5] ? Number(m[5]) : 1;
      const midi = m[1].toLowerCase() === 'r' ? null
        : 12 * (Number(m[4]) + 1) + NOTE_PC[m[2].toUpperCase()] + (m[3] === '#' ? 1 : m[3] === 'b' ? -1 : 0);
      const n = { midi, start: total, beats };
      total += beats;
      return n;
    }).filter(Boolean);
    if (Math.abs(total - beatsPerBar) > 1e-6) errors.push(`${sectionName}, bar ${bi + 1}: melody adds up to ${total} beats, needs ${beatsPerBar}.`);
    return notes;
  });
  return { bars: parsed, errors };
}

const META = ['title', 'artist', 'key', 'tempo', 'practice', 'time', 'strum', 'tags', 'notes'];

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Validate and fill defaults. Throws Error with a list of human-readable problems.
export function normalizeSong(raw) {
  const errors = [];
  const title = String(raw.title ?? '').trim();
  if (!title) errors.push('Missing title.');
  const beats = Number(String(raw.time ?? raw.timeSig ?? 4).split('/')[0]);
  if (![3, 4].includes(beats)) errors.push(`Time signature must be 3/4 or 4/4 (got "${raw.time}").`);
  const tempo = Math.round(Number(raw.tempo ?? 90));
  if (!(tempo >= 40 && tempo <= 220)) errors.push(`Tempo should be 40–220 BPM (got "${raw.tempo}").`);

  let strum = raw.strum;
  let strumName = typeof strum === 'string' ? strum : 'Custom';
  if (typeof strum === 'string') strum = STRUMS[beats]?.[strum];
  if (!strum) strum = Object.values(STRUMS[beats] ?? STRUMS[4])[beats === 3 ? 0 : 1], strumName = beats === 3 ? 'Waltz' : 'Folk';
  if (strum.length !== beats * 2) errors.push(`Strum pattern needs ${beats * 2} slots for ${beats}/4.`);

  const sections = (raw.sections ?? []).map((s, i) => {
    const bars = (s.bars ?? []).map((b) => (Array.isArray(b) ? b : [b]).map(String));
    bars.flat().forEach((c) => { if (!isChord(c)) errors.push(`Unknown chord "${c}" in ${s.name ?? `section ${i + 1}`}.`); });
    if (!bars.length) errors.push(`Section "${s.name}" has no bars.`);
    const out = { name: String(s.name ?? `Part ${i + 1}`), bars, repeat: Math.max(1, Number(s.repeat ?? 1) || 1) };
    if (s.melody && String(s.melody).trim()) {
      out.melody = String(s.melody).trim();
      if ([3, 4].includes(beats)) errors.push(...parseMelody(out.melody, beats, out.name, bars.length).errors);
    }
    return out;
  });
  if (!sections.length) errors.push('No sections with chords found.');

  if (errors.length) { const e = new Error(errors.join('\n')); e.list = errors; throw e; }
  return {
    id: raw.id ?? slug(`${title}-${raw.artist ?? ''}`),
    title, artist: String(raw.artist ?? '').trim(), key: String(raw.key ?? '').trim(),
    tempo, practiceTempo: Math.round(Number(raw.practice ?? raw.practiceTempo ?? Math.max(50, tempo - 20))),
    timeSig: beats, strum, strumName,
    tags: Array.isArray(raw.tags) ? raw.tags : String(raw.tags ?? '').split(',').map((t) => t.trim()).filter(Boolean),
    notes: String(raw.notes ?? ''),
    sections
  };
}

function parseBars(str) {
  const bars = [];
  const re = /\[([^\]]+)\]|([^\s|\[\]]+)/g;
  let m;
  while ((m = re.exec(str))) bars.push(m[1] ? m[1].trim().split(/\s+/) : [m[2]]);
  return bars;
}

export function textToSong(text) {
  const raw = { sections: [] };
  text.split(/\r?\n/).forEach((line) => {
    line = line.replace(/(^|\s)#.*$/, '').trim();
    if (!line) return;
    if (line.startsWith('~')) {
      const last = raw.sections.at(-1);
      if (last) last.melody = ((last.melody ?? '') + ' | ' + line.slice(1)).replace(/^\s*\|\s*/, '');
      return;
    }
    const m = /^([^:]+):\s*(.*)$/.exec(line);
    if (!m) return;
    const key = m[1].trim(), val = m[2].trim();
    if (META.includes(key.toLowerCase())) { raw[key.toLowerCase()] = val; return; }
    const r = /^(.*?)\s*[x×](\d+)$/i.exec(key);
    raw.sections.push({ name: r ? r[1] : key, repeat: r ? Number(r[2]) : 1, bars: parseBars(val) });
  });
  return normalizeSong(raw);
}

export function songToText(s) {
  const strumName = Object.entries(STRUMS[s.timeSig]).find(([, p]) => p.join() === s.strum.join())?.[0];
  const lines = [`title: ${s.title}`];
  if (s.artist) lines.push(`artist: ${s.artist}`);
  if (s.key) lines.push(`key: ${s.key}`);
  lines.push(`tempo: ${s.tempo}`, `practice: ${s.practiceTempo}`, `time: ${s.timeSig}/4`, `strum: ${strumName ?? 'Folk'}`);
  if (s.tags.length) lines.push(`tags: ${s.tags.join(', ')}`);
  if (s.notes) lines.push(`notes: ${s.notes}`);
  lines.push('');
  s.sections.forEach((sec) => {
    const bars = sec.bars.map((b) => (b.length > 1 ? `[${b.join(' ')}]` : b[0]));
    const groups = [];
    for (let i = 0; i < bars.length; i += 4) groups.push(bars.slice(i, i + 4).join(' '));
    lines.push(`${sec.name}${sec.repeat > 1 ? ` x${sec.repeat}` : ''}: ${groups.join(' | ')}`);
    if (sec.melody) lines.push(`~ ${sec.melody}`);
  });
  return lines.join('\n');
}

// ChordPro: keep metadata, section markers and chord order; drop all lyrics.
// Each chord becomes one bar (ChordPro has no bar lines) — tidy up in the editor after.
export function chordProToSong(text) {
  const raw = { sections: [] };
  let cur = null;
  const open = (name) => { cur = { name, bars: [] }; raw.sections.push(cur); };
  text.split(/\r?\n/).forEach((line) => {
    const d = /^\s*\{\s*([a-z_]+)\s*(?::\s*(.*?))?\s*\}\s*$/i.exec(line);
    if (d) {
      const [, k, v] = d; const key = k.toLowerCase();
      if (['title', 't'].includes(key)) raw.title = v;
      else if (['artist', 'subtitle', 'st'].includes(key)) raw.artist ??= v;
      else if (key === 'key') raw.key = v;
      else if (key === 'tempo') raw.tempo = v;
      else if (key === 'time') raw.time = v;
      else if (/^(start_of_|so)(verse|v)$/.test(key)) open(v || 'Verse');
      else if (/^(start_of_|so)(chorus|c)$/.test(key)) open(v || 'Chorus');
      else if (/^(start_of_|so)(bridge|b)$/.test(key)) open(v || 'Bridge');
      else if (['comment', 'c', 'ci'].includes(key) && v) open(v);
      return;
    }
    const chords = [...line.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1].trim()).filter(isChord);
    if (!chords.length) return;
    if (!cur) open('Song');
    chords.forEach((c) => cur.bars.push([c]));
  });
  raw.sections = raw.sections.filter((s) => s.bars.length);
  return normalizeSong(raw);
}

// Auto-detect: JSON, ChordPro, or GuitarKnight text. Strips ``` fences from AI replies.
export function importSong(input) {
  let t = input.trim().replace(/^```[a-z]*\s*\n?/i, '').replace(/\n?```\s*$/, '').trim();
  if (/^\{\s*(title|t|subtitle|artist|start_of_|so[cvb])\b/im.test(t) || /[a-z]\[[A-G]/i.test(t)) return chordProToSong(t);
  if (t.startsWith('{')) return normalizeSong(JSON.parse(t));
  return textToSong(t);
}

export function aiPrompt(title, artist) {
  return `Write a simplified guitar chord chart for "${title}"${artist ? ` by ${artist}` : ''} in the GuitarKnight song format below, for young players practicing strumming.

Rules:
- Use capo-free open chord shapes. If the recording's key needs barre chords, transpose to the nearest easy key (C, G, D, A, E, Am, Em, Dm) and say so in "notes".
- Each chord name is one bar. Put two chords in one bar like [G D].
- Use only standard chord names (C, Am, G7, F#m, Bb, Dsus is NOT allowed — simplify to D).
- Section names: Intro, Verse, Pre-chorus, Chorus, Bridge, Outro, etc. Add "x2" after a name to repeat it.
- strum must be one of: All downs, Folk, D-DU-UDU, Down-up (for 4/4) or Waltz, Waltz DU (for 3/4).
- Do NOT include any lyrics.
- Only if the song is in the public domain (traditional, or published before 1929), add the melody on a line starting with "~" under each section: one bar per "|" matching the chord bars, notes like C4 E4 G4:2 (":2" = 2 beats, default 1 beat, ":0.5" = half a beat, "r" = rest). Each bar's lengths must add up to the beats per bar. For any other song, leave the melody out.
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
\`\`\``;
}
