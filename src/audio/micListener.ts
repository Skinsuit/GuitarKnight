// Listens to the microphone and reports each new note played, as a MIDI number (sounding pitch).
// Nothing is recorded or sent anywhere; the sound is analysed on the device and thrown away.
//
// A note counts once its pitch has been steady for a few frames. Playing the same note again counts
// after a short silence or a fresh pluck (a jump in volume).
import { PitchDetector } from 'pitchy';
import { audioContext } from './synth';

const SILENCE_RMS = 0.006; // quieter than this = silence
const STEADY_FRAMES = 4; // frames a pitch must hold to count as a note
const MIN_CLARITY = 0.88; // how sure the pitch detector must be
const NEW_PLUCK_JUMP = 2.2; // a volume jump this big = the same note played again

/** Starts listening. Resolves to a function that stops listening and releases the microphone. */
export async function startNoteListener(onNote: (midi: number) => void): Promise<() => void> {
  const ctx = audioContext(); // the app's one shared context (iPad allows only a few)
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
  });
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  const source = ctx.createMediaStreamSource(stream);
  source.connect(analyser);
  const buffer = new Float32Array(analyser.fftSize);
  const detector = PitchDetector.forFloat32Array(analyser.fftSize);
  detector.minVolumeDecibels = -50;

  let candidate: number | null = null,
    candidateFrames = 0;
  let lastNote: number | null = null,
    armed = true,
    quietest = 1,
    silentFrames = 0;
  let frame = 0;

  const tick = () => {
    analyser.getFloatTimeDomainData(buffer);
    let sum = 0;
    for (const sample of buffer) sum += sample * sample;
    const rms = Math.sqrt(sum / buffer.length);

    if (rms < SILENCE_RMS) {
      if (++silentFrames > 3) {
        armed = true;
        candidate = null;
        candidateFrames = 0;
      }
    } else {
      silentFrames = 0;
      if (rms > quietest * NEW_PLUCK_JUMP) armed = true;
      const [freq, clarity] = detector.findPitch(buffer, ctx.sampleRate);
      if (clarity > MIN_CLARITY && freq > 70 && freq < 1400) {
        const midi = Math.round(69 + 12 * Math.log2(freq / 440));
        if (midi === candidate) candidateFrames++;
        else {
          candidate = midi;
          candidateFrames = 1;
        }
        if (candidateFrames === STEADY_FRAMES && (midi !== lastNote || armed)) {
          lastNote = midi;
          armed = false;
          quietest = rms;
          onNote(midi);
        }
      }
    }
    quietest = Math.min(quietest, Math.max(rms, SILENCE_RMS));
    frame = requestAnimationFrame(tick);
  };
  tick();

  return () => {
    cancelAnimationFrame(frame);
    source.disconnect();
    stream.getTracks().forEach((t) => t.stop());
  };
}
