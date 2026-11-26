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
//
// Levels: a "level: Name" line starts a harder arrangement of the same song. It can set its
// own strum / notes / practice tempo and rewrite the sections. Levels build on each other:
// a level that writes no sections plays the previous level's, and a rewritten section with
// the same name and bar count as one in the previous level keeps that section's melody:
//
//   level: Colour chords
//   strum: D-DU-UDU
//   Verse x2: G Gsus4 C G | G G7 D D | G G C Cadd9 | G D7 G G
import { isChord } from '../audio/chords.js';

// Strum patterns: one slot per eighth note.
// D = down, U = up, M = palm-muted down, X = "chuck" (percussive muted slap), '' = miss the strings,
// B = pick the chord's bass note, 1–6 = pick that string (1 = high E).
export const STRUMS = {
  4: {
    'All downs': ['D', '', 'D', '', 'D', '', 'D', ''],
    'Half time': ['D', '', '', '', 'D', '', '', ''],
    'Folk': ['D', '', 'D', 'U', 'D', '', 'D', 'U'],
    'D-DU-UDU': ['D', '', 'D', 'U', '', 'U', 'D', 'U'],
    'Down-up': ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'],
    'Eighth downs': ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D'],
    'Offbeat': ['', 'U', '', 'U', '', 'U', '', 'U'],
    'Chuck': ['D', '', 'X', 'U', '', 'U', 'X', 'U'],
    'Palm-mute chug': ['M', 'M', 'M', 'M', 'M', 'M', 'M', 'M'],
    'Rock accent': ['D', 'M', 'M', 'D', 'M', 'M', 'D', 'M'],
    'Shuffle': ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'],
    'Arpeggio': ['B', '3', '2', '3', '1', '3', '2', '3'],
    'Boom-chick': ['B', '', 'D', '', 'B', '', 'D', 'U']
  },
  3: {
    'Waltz': ['D', '', 'D', '', 'D', ''],
    'Waltz DU': ['D', '', 'D', 'U', 'D', 'U'],
    '3/4 Down-up': ['D', 'U', 'D', 'U', 'D', 'U'],
    'Waltz chuck': ['D', '', 'X', '', 'X', ''],
    'Arpeggio 3/4': ['B', '3', '2', '1', '2', '3']
  }
};

export const STRUM_INFO = {
  'All downs': { level: 1, tip: 'One steady down-strum per beat. Start here.' },
  'Half time': { level: 1, tip: 'Strum on beats 1 and 3 and let it ring. Slow ballads.' },
  'Folk': { level: 2, tip: 'Down, down-up, down, down-up. Campfire classic.' },
  'D-DU-UDU': { level: 3, tip: '"Old faithful" pop strum. Keep your hand moving; miss the strings on beat 3.' },
  'Down-up': { level: 2, tip: 'Every eighth note: down on the beat, up on the "and".' },
  'Eighth downs': { level: 2, tip: 'All downstrokes, twice per beat. Driving rock and punk.' },
  'Offbeat': { level: 3, tip: 'Only the "ands" — reggae and ska. Your hand still moves down on the beat, just above the strings.' },
  'Chuck': { level: 4, tip: 'X = slap the strings with your palm for a drum-like "chk" on 2 and 4.' },
  'Palm-mute chug': { level: 3, tip: 'Rest your picking-hand edge on the strings by the bridge and chug. Metal riff feel.' },
  'Rock accent': { level: 4, tip: 'Muted chugs with open accents — lift your palm on the big strums.' },
  'Shuffle': { level: 3, swing: true, tip: 'Long-short, long-short. Blues and swing feel.' },
  'Waltz': { level: 1, tip: 'Three downs per bar: ONE two three.' },
  'Waltz DU': { level: 2, tip: 'Down, down, down-up... wait, down, down-up, down-up!' },
  '3/4 Down-up': { level: 2, tip: 'Down-up on every beat, three beats per bar.' },
  'Arpeggio': { level: 3, tip: 'Pick one string at a time: B = the chord\'s bass note, then strings 3, 2, 1. Let every note ring.' },
  'Arpeggio 3/4': { level: 3, tip: 'Bass note, then strings 3-2-1-2-3. The classic "Rising Sun" picking. Let it ring!' },
  'Waltz chuck': { level: 3, tip: 'Bass strum on 1, palm slaps on 2 and 3. Oom-pah-pah.' },
  'Boom-chick': { level: 3, tip: 'B = pick just the bass note on 1 and 3, strum on 2 and 4. The "boom-chick" of hymns and country songs.' }
};


// Melody line, written under its section with "~":
//   Verse: C F C G
//   ~ C4 E4 G4 E4 | F4:2 A4:2 | G4 E4 C4:2 | D4:4
// One bar per "|" (must match the chord bars). Note = name+octave, ":n" = length in beats
// (default 1; halves and quarters allowed: 0.5 = eighth, 0.25 = sixteenth, 0.75 = dotted eighth), "r" = rest.
const NOTE_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function parseMelody(text, beatsPerBar, sectionName, barCount) {
  const errors = [];
  const bars = text.split('|').map((b) => b.trim()).filter((b, i, a) => b || i < a.length - 1);
  if (bars.length !== barCount) errors.push(`${sectionName}: melody has ${bars.length} bars but the chords have ${barCount}.`);
  const parsed = bars.map((bar, bi) => {
    let total = 0;
    const notes = bar.split(/\s+/).filter(Boolean).map((tok) => {
      const m = /^(r|([A-G])([#b]?)(\d))(?::(\d*(?:\.(?:5|25|75))?))?$/i.exec(tok);
      if (!m) { errors.push(`${sectionName}, bar ${bi + 1}: can't read note "${tok}".`); return null; }
      const beats = m[5] ? Number(m[5]) : 1;
      if (!(beats > 0)) { errors.push(`${sectionName}, bar ${bi + 1}: note "${tok}" has no length.`); return null; }
      const midi = m[1].toLowerCase() === 'r' ? null
        : 12 * (Number(m[4]) + 1) + NOTE_PC[m[2].toUpperCase()] + (m[3] === '#' ? 1 : m[3] === 'b' ? -1 : 0);
      const n = { midi, start: total, beats };
      if (midi !== null) Object.assign(n, { letter: m[2].toUpperCase(), acc: m[3], oct: Number(m[4]) });
      total += beats;
      return n;
    }).filter(Boolean);
    if (Math.abs(total - beatsPerBar) > 1e-6) errors.push(`${sectionName}, bar ${bi + 1}: melody adds up to ${total} beats, needs ${beatsPerBar}.`);
    return notes;
  });
  return { bars: parsed, errors };
}

const META = ['title', 'artist', 'key', 'tempo', 'practice', 'time', 'strum', 'tags', 'notes'];
const LEVEL_META = ['strum', 'notes', 'practice'];

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const strumNameOf = (pattern, beats, name) => (STRUMS[beats]?.[name]?.join() === pattern.join() ? name
  : Object.entries(STRUMS[beats] ?? {}).find(([, p]) => p.join() === pattern.join())?.[0]);

function normStrum(strum, beats, errors) {
  let strumName = typeof strum === 'string' ? strum : 'Custom';
  if (typeof strum === 'string' && !STRUMS[beats]?.[strum]) errors.push(`Unknown strum "${strum}" for ${beats}/4. Try: ${Object.keys(STRUMS[beats] ?? STRUMS[4]).join(', ')}.`);
  if (typeof strum === 'string') strum = STRUMS[beats]?.[strum];
  if (!strum) strum = Object.values(STRUMS[beats] ?? STRUMS[4])[beats === 3 ? 0 : 1], strumName = beats === 3 ? 'Waltz' : 'Folk';
  if (strum.length !== beats * 2) errors.push(`Strum pattern needs ${beats * 2} slots for ${beats}/4.`);
  if (strumName === 'Custom') strumName = strumNameOf(strum, beats) ?? 'Custom';
  return { strum, strumName, swing: !!STRUM_INFO[strumName]?.swing };
}

// base: the previous level's sections, so a level's rewritten section can keep its melody.
// block: where the section is written (0 = the basic song, n = level n). Each section remembers
// its own place (block, index) and where its melody is written (melodySrc), so the notation
// editor can change the right lines of the text.
function normSections(list, beats, errors, where = '', base = [], block = 0) {
  return (list ?? []).map((s, i) => {
    const bars = (s.bars ?? []).map((b) => (Array.isArray(b) ? b : [b]).map(String));
    const label = where + (s.name ?? `section ${i + 1}`);
    bars.flat().forEach((c) => { if (!isChord(c)) errors.push(`Unknown chord "${c}" in ${label}.`); });
    if (!bars.length) errors.push(`Section "${label}" has no bars.`);
    const out = { name: String(s.name ?? `Part ${i + 1}`), bars, repeat: Math.max(1, Number(s.repeat ?? 1) || 1), block, index: i };
    const own = String(s.melody ?? '').trim();
    const from = own ? null : base.find((b) => b.melody && b.name === out.name && b.bars.length === bars.length);
    const melody = own || from?.melody;
    if (melody) {
      out.melody = melody;
      out.melodySrc = own ? { block, index: i } : from.melodySrc;
      if ([3, 4].includes(beats)) errors.push(...parseMelody(melody, beats, label, bars.length).errors);
    }
    return out;
  });
}

// Validate and fill defaults. Throws Error with a list of human-readable problems.
export function normalizeSong(raw) {
  const errors = [];
  const title = String(raw.title ?? '').trim();
  if (!title) errors.push('Missing title.');
  const beats = Number(String(raw.time ?? raw.timeSig ?? 4).split('/')[0]);
  if (![3, 4].includes(beats)) errors.push(`Time signature must be 3/4 or 4/4 (got "${raw.time}").`);
  const tempo = Math.round(Number(raw.tempo ?? 90));
  if (!(tempo >= 40 && tempo <= 220)) errors.push(`Tempo should be 40–220 BPM (got "${raw.tempo}").`);

  const strum = normStrum(raw.strum, beats, errors);
  const sections = normSections(raw.sections, beats, errors);
  if (!sections.length) errors.push('No sections with chords found.');

  let prev = sections;
  const levels = (raw.levels ?? []).map((lv, i) => {
    const name = String(lv.name ?? '').trim() || `Level ${i + 2}`;
    const out = { name };
    if (lv.strum != null && lv.strum !== '') Object.assign(out, normStrum(lv.strum, beats, errors));
    if (lv.notes) out.notes = String(lv.notes);
    const practice = Math.round(Number(lv.practice ?? lv.practiceTempo));
    if (practice > 0) out.practiceTempo = practice;
    if (lv.sections?.length) prev = out.sections = normSections(lv.sections, beats, errors, `${name} › `, prev, i + 1);
    return out;
  });

  if (errors.length) { const e = new Error(errors.join('\n')); e.list = errors; throw e; }
  return {
    id: raw.id ?? slug(`${title}-${raw.artist ?? ''}`),
    title, artist: String(raw.artist ?? '').trim(), key: String(raw.key ?? '').trim(),
    tempo, practiceTempo: Math.round(Number(raw.practice ?? raw.practiceTempo ?? Math.max(50, tempo - 20))),
    timeSig: beats, ...strum,
    tags: Array.isArray(raw.tags) ? raw.tags : String(raw.tags ?? '').split(',').map((t) => t.trim()).filter(Boolean),
    notes: String(raw.notes ?? ''),
    sections,
    levels
  };
}

// The song as played at one level: 0 = the basic song, 1+ = song.levels[level - 1] laid over it.
// A level without sections of its own plays the nearest lower level's sections.
export function arrangement(song, level = 0) {
  const lv = level > 0 ? song.levels?.[level - 1] : null;
  if (!lv) return { ...song, level: 0, levelName: 'Basic' };
  let sections = song.sections;
  for (let i = 0; i < level; i++) if (song.levels[i].sections) sections = song.levels[i].sections;
  return { ...song, ...lv, sections, level, levelName: lv.name };
}
export const levelCount = (song) => 1 + (song.levels?.length ?? 0);
export const stars = (level) => '★'.repeat(level + 1);

function parseBars(str) {
  const bars = [];
  const re = /\[([^\]]+)\]|([^\s|\[\]]+)/g;
  let m;
  while ((m = re.exec(str))) bars.push(m[1] ? m[1].trim().split(/\s+/) : [m[2]]);
  return bars;
}

export function textToSong(text) {
  const raw = { sections: [], levels: [] };
  let cur = raw; // the basic song, or the level being read
  text.split(/\r?\n/).forEach((line) => {
    line = line.replace(/(^|\s)#.*$/, '').trim();
    if (!line) return;
    if (line.startsWith('~')) {
      const last = cur.sections.at(-1);
      if (last) last.melody = ((last.melody ?? '') + ' | ' + line.slice(1)).replace(/^\s*\|\s*/, '');
      return;
    }
    const m = /^([^:]+):\s*(.*)$/.exec(line);
    if (!m) return;
    const key = m[1].trim(), val = m[2].trim(), k = key.toLowerCase();
    if (k === 'level') { cur = { name: val, sections: [] }; raw.levels.push(cur); return; }
    if (META.includes(k)) { (cur !== raw && LEVEL_META.includes(k) ? cur : raw)[k] = val; return; }
    const r = /^(.*?)\s*[x×](\d+)$/i.exec(key);
    cur.sections.push({ name: r ? r[1] : key, repeat: r ? Number(r[2]) : 1, bars: parseBars(val) });
  });
  return normalizeSong(raw);
}

export function barsToText(bars) {
  const cells = bars.map((b) => (b.length > 1 ? `[${b.join(' ')}]` : b[0]));
  const groups = [];
  for (let i = 0; i < cells.length; i += 4) groups.push(cells.slice(i, i + 4).join(' '));
  return groups.join(' | ');
}

// One melody note (or rest) back to text: "F#4:0.5", "r:2".
export function noteToken(n) {
  const len = n.beats === 1 ? '' : `:${n.beats}`;
  return n.midi === null ? `r${len}` : `${n.letter}${n.acc ?? ''}${n.oct}${len}`;
}
export const melodyToText = (bars) => bars.map((b) => b.map(noteToken).join(' ')).join(' | ');

function sectionLines(sections, block) {
  const lines = [];
  sections.forEach((sec) => {
    lines.push(`${sec.name}${sec.repeat > 1 ? ` x${sec.repeat}` : ''}: ${barsToText(sec.bars)}`);
    // write the melody only where it belongs; inherited melodies come from the level below
    if (sec.melody && (!sec.melodySrc || sec.melodySrc.block === block)) lines.push(`~ ${sec.melody}`);
  });
  return lines;
}

// Where each section is written in a song's text: blocks[0] = the basic song, blocks[n] = level n.
// Follows the same rules as textToSong.
export function songBlocks(text) {
  const lines = text.split(/\r?\n/);
  const blocks = [[]];
  lines.forEach((raw, idx) => {
    const line = raw.replace(/(^|\s)#.*$/, '').trim();
    if (!line) return;
    const cur = blocks.at(-1);
    if (line.startsWith('~')) { cur.at(-1)?.melodyLines.push(idx); return; }
    const m = /^([^:]+):\s*(.*)$/.exec(line);
    if (!m) return;
    const k = m[1].trim().toLowerCase();
    if (k === 'level') { blocks.push([]); return; }
    if (META.includes(k)) return;
    cur.push({ header: idx, melodyLines: [] });
  });
  return { lines, blocks };
}

// Rewrites one section's chords and/or melody in the text, leaving every other line alone.
// bars: new chord bars (or undefined to keep); melody: new melody text, '' to remove, undefined to keep.
export function rewriteSection(text, block, index, { bars, melody } = {}) {
  const { lines, blocks } = songBlocks(text);
  const sec = blocks[block]?.[index];
  if (!sec) return text;
  if (bars) {
    const m = /^(\s*)([^:]+):/.exec(lines[sec.header]);
    lines[sec.header] = `${m[1]}${m[2].trim()}: ${barsToText(bars)}`;
  }
  if (melody === undefined) return lines.join('\n');
  const drop = new Set(sec.melodyLines);
  const out = [];
  lines.forEach((l, i) => {
    if (!drop.has(i)) out.push(l);
    if (i === sec.header && melody) out.push(`~ ${melody}`);
  });
  return out.join('\n');
}

export function songToText(s) {
  const lines = [`title: ${s.title}`];
  if (s.artist) lines.push(`artist: ${s.artist}`);
  if (s.key) lines.push(`key: ${s.key}`);
  lines.push(`tempo: ${s.tempo}`, `practice: ${s.practiceTempo}`, `time: ${s.timeSig}/4`, `strum: ${strumNameOf(s.strum, s.timeSig, s.strumName) ?? 'Folk'}`);
  if (s.tags.length) lines.push(`tags: ${s.tags.join(', ')}`);
  if (s.notes) lines.push(`notes: ${s.notes}`);
  lines.push('', ...sectionLines(s.sections, 0));
  (s.levels ?? []).forEach((lv, i) => {
    lines.push('', `level: ${lv.name}`);
    if (lv.strum) lines.push(`strum: ${strumNameOf(lv.strum, s.timeSig, lv.strumName) ?? 'Folk'}`);
    if (lv.practiceTempo) lines.push(`practice: ${lv.practiceTempo}`);
    if (lv.notes) lines.push(`notes: ${lv.notes}`);
    if (lv.sections) lines.push(...sectionLines(lv.sections, i + 1));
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
