import { PitchDetector } from 'pitchy';

// Listens to the mic and reports each new note played (as a MIDI number, sounding pitch).
// A note counts once its pitch is steady for a few frames; the same note again counts
// after a short silence or a fresh pluck (volume jump).
export async function startNoteListener(onNote) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
  });
  const src = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  src.connect(analyser);
  const buf = new Float32Array(analyser.fftSize);
  const detector = PitchDetector.forFloat32Array(analyser.fftSize);
  detector.minVolumeDecibels = -50;

  const THR = 0.006;
  let cand = null, candCount = 0, last = null, armed = true, rmsMin = 1, silent = 0, raf;

  const tick = () => {
    analyser.getFloatTimeDomainData(buf);
    let sum = 0; for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
    const rms = Math.sqrt(sum / buf.length);
    if (rms < THR) {
      if (++silent > 3) { armed = true; cand = null; candCount = 0; }
    } else {
      silent = 0;
      if (rms > rmsMin * 2.2) armed = true;
      const [f, clarity] = detector.findPitch(buf, ctx.sampleRate);
      if (clarity > 0.88 && f > 70 && f < 1400) {
        const midi = Math.round(69 + 12 * Math.log2(f / 440));
        if (midi === cand) candCount++; else { cand = midi; candCount = 1; }
        if (candCount === 4 && (midi !== last || armed)) {
          last = midi; armed = false; rmsMin = rms;
          onNote(midi);
        }
      }
    }
    rmsMin = Math.min(rmsMin, Math.max(rms, THR));
    raf = requestAnimationFrame(tick);
  };
  tick();

  return () => {
    cancelAnimationFrame(raf);
    stream.getTracks().forEach((t) => t.stop());
    ctx.close();
  };
}
