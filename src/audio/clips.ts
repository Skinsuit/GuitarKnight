// Short sounds for the song quiz's "Hear it": one chord strummed, a couple of bars of a strum pattern
// over a click (beat 1 louder, so the beats can be counted), or a few notes of the tune. Playing a new
// clip, or calling stopClip, silences the one before.
import { chord } from '../music/chords';
import type { StrumSlot } from '../music/types';
import { audioContext, click, lead, strum } from './synth';

/** A short sound to play. */
export type Clip =
  /** One chord, strummed down once. */
  | { type: 'chord'; chord: string }
  /** A strum pattern over a click, one chord a bar. */
  | { type: 'strum'; chords: string[]; pattern: StrumSlot[]; swing: boolean; bpm: number }
  /** A few notes of a tune (written pitch, as songs are written), one beat each. */
  | { type: 'notes'; midi: number[]; bpm: number };

let playing: GainNode | null = null;

/** Silences the clip that is playing, if any. */
export function stopClip(): void {
  try {
    playing?.disconnect();
  } catch {
    /* already disconnected */
  }
  playing = null;
}

/** Plays a clip now. Call it from a tap or click, so the browser lets sound start. */
export function playClip(sound: Clip): void {
  stopClip();
  const ctx = audioContext();
  const out = ctx.createGain();
  out.connect(ctx.destination);
  playing = out;
  let t = ctx.currentTime + 0.05;
  if (sound.type === 'chord') {
    const c = chord(sound.chord);
    strum(ctx, out, t, c.midi, 'D', c.strings);
  } else if (sound.type === 'notes') {
    const beat = 60 / sound.bpm;
    for (const midi of sound.midi) {
      lead(ctx, out, t, midi, beat);
      t += beat;
    }
  } else {
    const beat = 60 / sound.bpm;
    const step = (s: number) => (sound.swing ? (s % 2 === 0 ? (beat * 2) / 3 : beat / 3) : beat / 2);
    for (const name of sound.chords) {
      const c = chord(name);
      sound.pattern.forEach((slot, s) => {
        if (s % 2 === 0) click(ctx, out, t, s === 0);
        if (slot) strum(ctx, out, t, c.midi, slot, c.strings);
        t += step(s);
      });
    }
  }
}
