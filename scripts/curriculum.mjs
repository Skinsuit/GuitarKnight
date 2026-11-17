// Checks the curriculum against the song library, then rewrites CURRICULUM.md from it.
//   node scripts/curriculum.mjs          check + write CURRICULUM.md
//   node scripts/curriculum.mjs --check  check only (exit 1 on problems)
import { writeFileSync } from 'node:fs';
import { UNITS, STAGES, ALL_LESSONS } from '../src/curriculum.js';
import { library } from '../src/songs/library.js';
import { STRUMS, arrangement, levelCount, stars } from '../src/songs/format.js';
import { chord, BARRE_LABEL, parseChordName } from '../src/audio/chords.js';
import { PARTS_PER_BUILD, BUILDS } from '../src/rewards/builds.js';

const problems = [];
const ids = new Set();
function checkStep(step, where) {
  const bad = (msg) => problems.push(`${where} › ${step.title}: ${msg}`);
  if (!step.title) bad('missing title');
  if (step.type === 'song') {
    const song = library.find((s) => s.title === step.song);
    if (!song) return bad(`no song "${step.song}"`);
    if ((step.level ?? 0) >= levelCount(song)) return bad(`"${step.song}" has no level ${step.level}`);
    const arr = arrangement(song, step.level ?? 0);
    if (step.loop != null && !arr.sections[step.loop]) bad(`no section ${step.loop}`);
    if (step.mode !== 'chords' && !arr.sections.some((s) => s.melody)) bad(`mode ${step.mode} but the song has no melody`);
  } else if (step.type === 'rhythm') {
    if (!STRUMS[step.timeSig ?? 4]?.[step.pattern]) bad(`no ${step.timeSig ?? 4}/4 strum "${step.pattern}"`);
    if (step.chord) chord(step.chord);
  } else if (step.type === 'change') {
    if (!(step.chords?.length >= 2)) bad('needs two or more chords');
    step.chords.forEach((c) => { try { chord(c); } catch (e) { bad(e.message); } });
  } else if (step.type === 'echo') {
    if (!(step.level >= 0 && step.level <= 4)) bad(`echo level ${step.level}`);
  } else if (step.type === 'gym') {
    if (!(step.fret >= 1 && step.fret <= 9 && step.strings >= 1 && step.strings <= 6)) bad('gym needs fret 1–9 and 1–6 strings');
  } else if (!['tip', 'tune'].includes(step.type)) bad(`unknown step type "${step.type}"`);
}
UNITS.forEach((u) => {
  if (!STAGES[u.stage]) problems.push(`${u.id}: unknown stage "${u.stage}"`);
  u.lessons.forEach((l) => {
    if (ids.has(l.id)) problems.push(`duplicate lesson id ${l.id}`);
    ids.add(l.id);
    l.steps.forEach((s) => checkStep(s, `${u.title} › ${l.title}`));
  });
  u.test.forEach((s) => checkStep(s, `${u.title} › test`));
});
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`Curriculum OK: ${UNITS.length} units, ${ALL_LESSONS.length} lessons, ${library.length} songs.`);
if (process.argv.includes('--check')) process.exit(0);

// ---- CURRICULUM.md
const chordLabel = (c) => { const p = parseChordName(c); return p.voicing ? `${p.display} (${BARRE_LABEL[p.voicing]})` : p.display; };
function line(s) {
  const goal = s.goal != null && s.type !== 'echo' ? ` — 🎯 ${s.goal}` : '';
  switch (s.type) {
    case 'tune': return 'Tune up';
    case 'tip': return `Tip — ${s.title}: ${s.text}`;
    case 'rhythm': return `Strum: ${s.pattern} on ${s.chord ?? 'Em'} @ ${s.bpm} BPM${s.timeSig === 3 ? ' (3/4)' : ''}${goal}`;
    case 'change': return `Chord changes: ${s.chords.map(chordLabel).join(' ↔ ')} every ${s.beats} beats @ ${s.bpm}${goal}`;
    case 'echo': return `Echo level ${s.level + 1} — ${s.goal} perfect rounds`;
    case 'gym': return `Finger gym: one finger across ${s.strings} string${s.strings === 1 ? '' : 's'} at fret ${s.fret} — ring check, then squeeze & rest${goal}`;
    case 'song': return `Song: ${s.song}${s.level ? ` ${stars(s.level)}` : ''} (${s.mode}) @ ${s.bpm}${s.loop != null ? ` (loop section ${s.loop + 1})` : ''}${goal}`;
  }
}
const out = ['# GuitarKnight Curriculum', ''];
out.push(`_${UNITS.length} units, ${ALL_LESSONS.length} lessons (10–15 min each), each unit ending in a test. Nothing is locked: any lesson can be skipped, and passing a unit test completes the whole unit. Each finished lesson adds one part to the player's chosen build (${Object.values(BUILDS).map((b) => b.name.toLowerCase()).join(', ')}; ${PARTS_PER_BUILD} parts each). Skipped lessons earn no part; passing a test awards parts for every lesson it completes._`, '');
out.push('Three threads run through it:', '',
  '- **Song quests** — lessons built around one song: the chord changes that song really uses are drilled first (easiest to hardest), then its strum, each part on a loop, and the whole song. The same generator powers **🎯 Learn it** on every song in the Songs tab, including imported ones.',
  '- **Song levels** — many songs have ★★ / ★★★ arrangements with richer chords (sevenths, sus, add9, slash chords) or picking. The Knight stage returns to songs from the Squire stage at a higher level.',
  '- **Finger gym & the barre ladder** — barre strength is built a minute at a time from unit 4: two strings high up the neck, then more strings, then lower frets. Every barre chord comes in three sizes (easy shape → small shape → full barre) chosen with the player\'s Barre switch, so the full barre in the last unit is one more small step.',
  '',
  'A **warm-up review** on the Quest screen mixes chord changes, strums and songs from finished lessons, least-recently-practised first.', '',
  'Source of truth: `src/curriculum.js`. This file is generated — run `npm run curriculum` after editing.', '');
let stage = null;
UNITS.forEach((u, ui) => {
  if (u.stage !== stage) { stage = u.stage; out.push(`# ${STAGES[stage].emoji} ${STAGES[stage].title} stage`, '', `_${STAGES[stage].about}_`, ''); }
  out.push(`## Unit ${ui + 1}: ${u.title} ${u.emoji}`, '', u.about, '');
  u.lessons.forEach((l, li) => { out.push(`### ${ui + 1}.${li + 1} ${l.title}`, ...l.steps.map((s) => `- ${line(s)}`), ''); });
  out.push('**Unit test**', ...u.test.map((s) => `- ${line(s)}`), '');
});
out.push('# Song levels', '', '| Song | ★ | ★★ | ★★★ |', '|---|---|---|---|');
library.filter((s) => s.levels.length).forEach((s) => {
  const cell = (n) => { if (n >= levelCount(s)) return ''; const a = arrangement(s, n); return `${a.levelName} — ${a.strumName}; ${[...new Set(a.sections.flatMap((x) => x.bars.flat()).map(chordLabel))].join(' ')}`; };
  out.push(`| ${s.title} | ${cell(0)} | ${cell(1)} | ${cell(2)} |`);
});
writeFileSync(new URL('../CURRICULUM.md', import.meta.url), out.join('\n') + '\n');
console.log('Wrote CURRICULUM.md');
