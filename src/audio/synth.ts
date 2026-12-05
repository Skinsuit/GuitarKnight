// The app's instruments, built from Web Audio oscillators and noise (no sound files):
// drums, bass, strummed and picked guitar, a melody voice, a metronome click and applause.
// Every function schedules a sound at time `t` (in AudioContext seconds) into `out`.
import { midiToHz } from '../music/chords';
import type { StrumSlot } from '../music/types';
import { onContextUsed, preferPlayback, watchContext } from './session';

let shared: AudioContext | null = null;

/**
 * The one AudioContext the app plays through. Sharing one matters on iPad, where Safari allows only a
 * few at a time. Call it from a tap or click so the browser lets sound start. See session.ts for the
 * rest of what it takes to be heard on iPad (silent mode, interruptions, the microphone).
 */
export function audioContext(): AudioContext {
  const Ctor =
    window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!shared) {
    preferPlayback(); // before creating, so the context starts in the music-player session
    shared = new Ctor();
    watchContext(() => shared);
  }
  onContextUsed(shared);
  return shared;
}

let noiseBuffer: AudioBuffer | null = null;
function noise(ctx: AudioContext): AudioBufferSourceNode {
  if (!noiseBuffer) {
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer;
  return source;
}

/** A gain node that rises fast to `peak` and fades out over `decay` seconds. */
function envelope(ctx: AudioContext, t: number, peak: number, decay: number): GainNode {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.001, t + decay);
  return g;
}

export function kick(ctx: AudioContext, out: AudioNode, t: number): void {
  const osc = ctx.createOscillator(),
    g = envelope(ctx, t, 0.9, 0.35);
  osc.frequency.setValueAtTime(140, t);
  osc.frequency.exponentialRampToValueAtTime(45, t + 0.15);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + 0.4);
}

export function snare(ctx: AudioContext, out: AudioNode, t: number): void {
  const src = noise(ctx),
    hp = ctx.createBiquadFilter(),
    g = envelope(ctx, t, 0.4, 0.18);
  hp.type = 'highpass';
  hp.frequency.value = 1500;
  src.connect(hp).connect(g).connect(out);
  src.start(t);
  src.stop(t + 0.2);
}

export function hat(ctx: AudioContext, out: AudioNode, t: number, open = false): void {
  const src = noise(ctx),
    hp = ctx.createBiquadFilter(),
    g = envelope(ctx, t, 0.12, open ? 0.2 : 0.05);
  hp.type = 'highpass';
  hp.frequency.value = 7000;
  src.connect(hp).connect(g).connect(out);
  src.start(t);
  src.stop(t + 0.25);
}

export function bass(ctx: AudioContext, out: AudioNode, t: number, midi: number, dur: number): void {
  const osc = ctx.createOscillator(),
    lp = ctx.createBiquadFilter(),
    g = envelope(ctx, t, 0.35, dur);
  osc.type = 'sawtooth';
  osc.frequency.value = midiToHz(midi);
  lp.type = 'lowpass';
  lp.frequency.value = 500;
  osc.connect(lp).connect(g).connect(out);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

/**
 * A strum or a picked note. `dir` is one strum-pattern slot: D = down (low → high strings),
 * U = up (top strings, softer), M = palm-muted down, X = chuck (percussive slap),
 * B = the chord's bass note, '1'–'6' = that string. `strings` = the chord's note per string (for '1'–'6').
 */
export function strum(
  ctx: AudioContext,
  out: AudioNode,
  t: number,
  midiNotes: number[],
  dir: StrumSlot = 'D',
  strings: (number | null)[] | null = null
): void {
  if (dir === 'B' || /^[1-6]$/.test(dir)) {
    const note = dir === 'B' ? midiNotes[0] : strings?.[6 - Number(dir)];
    if (note == null) return;
    const osc = ctx.createOscillator(),
      lp = ctx.createBiquadFilter(),
      g = envelope(ctx, t, 0.16, 1.3);
    osc.type = 'sawtooth';
    osc.frequency.value = midiToHz(note);
    lp.type = 'lowpass';
    lp.frequency.value = 1800;
    osc.connect(lp).connect(g).connect(out);
    osc.start(t);
    osc.stop(t + 1.35);
    return;
  }
  if (dir === 'X') {
    const src = noise(ctx),
      bp = ctx.createBiquadFilter(),
      g = envelope(ctx, t, 0.35, 0.06);
    bp.type = 'bandpass';
    bp.frequency.value = 1800;
    bp.Q.value = 0.8;
    src.connect(bp).connect(g).connect(out);
    src.start(t);
    src.stop(t + 0.08);
    return;
  }
  const muted = dir === 'M';
  const notes = dir === 'U' ? [...midiNotes].reverse().slice(0, 4) : muted ? midiNotes.slice(0, 3) : midiNotes;
  const volume = dir === 'U' ? 0.065 : muted ? 0.13 : 0.1;
  const decay = muted ? 0.13 : 1.0;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = muted ? 900 : 2400;
  lp.connect(out);
  notes.forEach((note, i) => {
    const start = t + i * (muted ? 0.006 : 0.012); // strings sound one after another, like a real strum
    const osc = ctx.createOscillator(),
      g = envelope(ctx, start, volume, decay);
    osc.type = 'sawtooth';
    osc.frequency.value = midiToHz(note);
    osc.connect(g).connect(lp);
    osc.start(start);
    osc.stop(start + decay + 0.05);
  });
}

/** Metronome tick; `accent` = the higher tick on beat 1. */
export function click(ctx: AudioContext, out: AudioNode, t: number, accent: boolean): void {
  const osc = ctx.createOscillator(),
    g = envelope(ctx, t, 0.5, 0.05);
  osc.frequency.value = accent ? 1500 : 1000;
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + 0.06);
}

/** The melody voice: a soft flute-like tone with a little vibrato, sitting above the band. */
export function lead(ctx: AudioContext, out: AudioNode, t: number, midi: number, dur: number): void {
  const osc = ctx.createOscillator(),
    octave = ctx.createOscillator(),
    g = ctx.createGain();
  const vibrato = ctx.createOscillator(),
    vibratoDepth = ctx.createGain();
  osc.type = 'triangle';
  octave.type = 'sine';
  osc.frequency.value = midiToHz(midi);
  octave.frequency.value = midiToHz(midi + 12);
  vibrato.frequency.value = 5.5;
  vibratoDepth.gain.value = 3;
  vibrato.connect(vibratoDepth);
  vibratoDepth.connect(osc.frequency);
  const end = t + Math.max(0.08, dur * 0.92);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.26, t + 0.02);
  g.gain.setValueAtTime(0.22, end - 0.04);
  g.gain.linearRampToValueAtTime(0, end);
  const octaveLevel = ctx.createGain();
  octaveLevel.gain.value = 0.15;
  osc.connect(g);
  octave.connect(octaveLevel).connect(g);
  g.connect(out);
  for (const node of [osc, octave, vibrato]) {
    node.start(t);
    node.stop(end + 0.02);
  }
}

/** Applause: lots of little hand-claps, swelling and fading over `secs` seconds. */
export function applause(ctx: AudioContext, out: AudioNode, t: number, secs = 3.5): void {
  const claps = Math.round(secs * 38);
  for (let i = 0; i < claps; i++) {
    const at = t + Math.random() * secs;
    const swell = Math.sin(Math.PI * Math.min(1, (at - t) / secs));
    const src = noise(ctx),
      bp = ctx.createBiquadFilter();
    const g = envelope(ctx, at, 0.05 + 0.2 * swell * Math.random(), 0.05 + Math.random() * 0.04);
    bp.type = 'bandpass';
    bp.frequency.value = 900 + Math.random() * 1600;
    bp.Q.value = 1.2;
    src.connect(bp).connect(g).connect(out);
    src.start(at);
    src.stop(at + 0.12);
  }
}
