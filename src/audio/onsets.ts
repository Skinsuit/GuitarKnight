// Hears strums: listens to the microphone and reports the moment each strum (or picked note) starts,
// on the shared audio clock, so it can be compared with the beat. Nothing is recorded or sent anywhere.
//
// A strum shows up as a sudden jump in loudness. `OnsetDetector` does the deciding from a stream of
// loudness readings, so it can be tested without a microphone.
import { audioContext } from './synth';

const HOP = 256; // samples per loudness reading (about 6 ms)
const MIN_LEVEL = 0.012; // quieter than this is never a strum
const JUMP = 1.8; // loudness must jump this much above the recent level …
const RECENT = 0.03; // … compared with about this long ago (seconds)
const REFRACTORY = 0.09; // two strums can't be closer than this (seconds)

/** Decides, reading by reading, where strums start. */
export class OnsetDetector {
  private history: { t: number; level: number }[] = [];
  private last = -Infinity;

  /** Feeds one loudness reading (RMS) taken at time `t` (seconds); true if a strum starts here. */
  push(t: number, level: number): boolean {
    this.history.push({ t, level });
    while (this.history.length > 2 && this.history[0].t < t - 0.2) this.history.shift();
    const before = this.history.filter((h) => h.t <= t - RECENT && h.t >= t - RECENT - 0.05);
    if (!before.length) return false; // still warming up
    const recent = Math.min(...before.map((h) => h.level));
    const onset = level >= MIN_LEVEL && level >= recent * JUMP && t - this.last >= REFRACTORY;
    if (onset) this.last = t;
    return onset;
  }
}

/**
 * Starts listening; calls `onOnset` with each strum's time on the shared audio clock
 * (audioContext().currentTime). Resolves to a function that stops listening and frees the microphone.
 */
export async function startOnsetListener(onOnset: (time: number) => void): Promise<() => void> {
  const ctx = audioContext();
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
  });
  const source = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  source.connect(analyser);
  const buffer = new Float32Array(analyser.fftSize);
  const detector = new OnsetDetector();
  const hopTime = HOP / ctx.sampleRate;
  let lastRead = ctx.currentTime;

  const timer = setInterval(() => {
    analyser.getFloatTimeDomainData(buffer);
    const now = ctx.currentTime;
    // read every hop that arrived since last time, oldest first
    const fresh = Math.min(buffer.length, Math.round((now - lastRead) * ctx.sampleRate));
    lastRead = now;
    for (let end = buffer.length - fresh + HOP; end <= buffer.length; end += HOP) {
      let sum = 0;
      for (let k = end - HOP; k < end; k++) sum += buffer[k] * buffer[k];
      const t = now - ((buffer.length - end) / ctx.sampleRate + hopTime / 2);
      if (detector.push(t, Math.sqrt(sum / HOP))) onOnset(t);
    }
  }, 15);

  return () => {
    clearInterval(timer);
    source.disconnect();
    stream.getTracks().forEach((track) => track.stop());
  };
}
