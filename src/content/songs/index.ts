// The songs that ship with the app: one plain-text file per song in this folder, in the GuitarKnight
// song format (see music/songFormat.ts and CONTENT_GUIDE.md). Files load in name order, which is the
// order the Songs list shows; the number at the front of each file name only sets that order.
//
// All built-in songs are public domain (traditional, or published before 1929), written as simplified
// outlines in easy keys — except a few GuitarKnight originals, and "Demons", a chord-only outline.
import { textToSong } from '../../music/songFormat';
import type { Song } from '../../music/types';

const files = import.meta.glob('./*.txt', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

function load(path: string): Song[] {
  try {
    return [{ ...textToSong(files[path]), builtIn: true }];
  } catch (err) {
    // A broken song file should not take the whole app down; the unit tests catch it before release.
    console.error(`Song file ${path} has problems:`, err);
    return [];
  }
}

export const library: Song[] = Object.keys(files).sort().flatMap(load);
