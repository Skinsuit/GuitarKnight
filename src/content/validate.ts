// Checks the course for mistakes a person could easily make while editing content: a lesson that
// names a song that doesn't exist, a loop on a section the song doesn't have, an unknown strum or
// chord, a melody step on a song without a tune, and so on. Run by the unit tests before every release.
import { songChallenges } from '../learning/mastery';
import { chord } from '../music/chords';
import { arrangement, levelCount } from '../music/songFormat';
import { STRUMS } from '../music/strums';
import type { Song } from '../music/types';
import { UNITS, WORLDS } from './curriculum';
import type { Step } from './curriculum/types';
import { library } from './songs';

/** Problems with one step, as readable messages (empty = fine). */
export function validateStep(step: Step, where: string, songs: Song[] = library): string[] {
  const problems: string[] = [];
  const bad = (msg: string) => problems.push(`${where} › ${step.title}: ${msg}`);
  if (!step.title) bad('missing title');

  const songTitle = 'song' in step ? step.song : undefined;
  const song = songTitle
    ? (songs.find((s) => s.title === songTitle) ?? ('songObj' in step ? step.songObj : undefined))
    : undefined;
  if (songTitle && !song) {
    bad(`no song "${songTitle}"`);
    return problems;
  }
  const songLevel = step.type === 'echo' ? (step.songLevel ?? 0) : 'level' in step ? (step.level ?? 0) : 0;
  if (song && songLevel >= levelCount(song)) {
    bad(`"${songTitle}" has no level ${songLevel}`);
    return problems;
  }

  switch (step.type) {
    case 'song':
    case 'ladder': {
      const arr = arrangement(song!, step.level ?? 0);
      if (step.loop != null && !arr.sections[step.loop]) bad(`no section ${step.loop}`);
      if ((step.mode ?? 'chords') !== 'chords' && !arr.sections.some((s) => s.melody))
        bad(`mode ${step.mode} but the song has no melody`);
      if (step.type === 'song' && !(step.bpm >= 40)) bad('song step needs a bpm of at least 40');
      if (
        step.type === 'ladder' &&
        !(step.rungs.length >= 2 && step.rungs.every((b, i) => b >= 40 && (i === 0 || b > step.rungs[i - 1])))
      ) {
        bad('ladder needs two or more rising tempos');
      }
      break;
    }
    case 'rhythm':
      if (!STRUMS[step.timeSig ?? 4]?.[step.pattern]) bad(`no ${step.timeSig ?? 4}/4 strum "${step.pattern}"`);
      if (step.chord) checkChord(step.chord, bad);
      break;
    case 'change':
      if (step.chords.length < 2) bad('needs two or more chords');
      step.chords.forEach((c) => checkChord(c, bad));
      break;
    case 'echo':
      if (!(step.level >= 0 && step.level <= 4)) bad(`echo level ${step.level}`);
      if (song && !arrangement(song, songLevel).sections.some((s) => s.melody)) bad('echo song has no melody');
      break;
    case 'gym':
      if (!(step.fret >= 1 && step.fret <= 9 && step.strings >= 1 && step.strings <= 6))
        bad('gym needs fret 1–9 and 1–6 strings');
      break;
    case 'quiz':
    case 'tip':
    case 'tune':
      break;
    default:
      bad(`unknown step type "${(step as { type: string }).type}"`);
  }
  return problems;
}

function checkChord(name: string, bad: (msg: string) => void) {
  try {
    chord(name);
  } catch (err) {
    bad((err as Error).message);
  }
}

/** Every problem in the course and in every song's practice room (empty = all good). */
export function validateCourse(): string[] {
  const problems: string[] = [];
  const lessonIds = new Set<string>();
  for (const unit of UNITS) {
    if (!WORLDS[unit.world]) problems.push(`${unit.id}: unknown world "${unit.world}"`);
    for (const lesson of unit.lessons) {
      if (lessonIds.has(lesson.id)) problems.push(`duplicate lesson id ${lesson.id}`);
      lessonIds.add(lesson.id);
      lesson.steps.forEach((s) => problems.push(...validateStep(s, `${unit.title} › ${lesson.title}`)));
    }
    unit.test.forEach((s) => problems.push(...validateStep(s, `${unit.title} › test`)));
  }
  for (const song of library) {
    for (const c of songChallenges(song))
      c.steps.forEach((s) => problems.push(...validateStep(s, `${song.title} › practice room › ${c.title}`)));
  }
  return problems;
}
