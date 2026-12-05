// Makes sound play on iPad and iPhone, where it is easy to end up silent even though desktops are fine:
//
// - The mute switch / silent mode. Safari treats Web Audio like a game's sound effects ("ambient"),
//   which silent mode turns off. A music app should play like a music player instead, so we ask for
//   the "playback" audio session (Safari 17+), or, on older iPads, keep a silent <audio> element
//   playing, which has the same effect.
// - Unlocking. Sound may only start from a tap. On every tap we wake the audio context if it is
//   asleep, and on the first tap we play a tiny silent sound, which unlocks it for good.
// - Interruptions. After a call, Siri, or the app going to the background the context is left
//   "interrupted" (or "suspended") and stays silent until something resumes it; the next tap does.
// - The microphone. Listening needs the "play-and-record" session, so `openMicrophone` switches to
//   it while a mic is open and back to "playback" when the last one closes.

type SessionType = 'auto' | 'playback' | 'play-and-record' | 'ambient' | 'transient' | 'transient-solo';
interface AudioSessionLike {
  type: SessionType;
}

function session(): AudioSessionLike | null {
  return (navigator as unknown as { audioSession?: AudioSessionLike }).audioSession ?? null;
}

let openMics = 0;

function setSession(type: SessionType): void {
  const s = session();
  if (!s) return;
  try {
    if (s.type !== type) s.type = type;
  } catch {
    /* not allowed here: keep what we have */
  }
}

/** The session to be in when no microphone is open. */
export function preferPlayback(): void {
  if (openMics === 0) setSession('playback');
}

// --- Older iPads (no navigator.audioSession): a silent looping <audio> element ---

let silentElement: HTMLAudioElement | null = null;

/** A tenth of a second of silence as a WAV file. */
function silentWavUrl(): string {
  const rate = 8000,
    samples = rate / 10;
  const bytes = new Uint8Array(44 + samples);
  const view = new DataView(bytes.buffer);
  const text = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples, true);
  text(8, 'WAVE');
  text(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, rate, true);
  view.setUint32(28, rate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true); // 8-bit
  text(36, 'data');
  view.setUint32(40, samples, true);
  bytes.fill(128, 44); // 8-bit silence is the middle value
  return URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
}

function isAppleTouchDevice(): boolean {
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function keepSilentElementPlaying(): void {
  if (session() || !isAppleTouchDevice()) return; // not needed
  if (!silentElement) {
    silentElement = document.createElement('audio');
    silentElement.setAttribute('x-webkit-airplay', 'deny');
    silentElement.preload = 'auto';
    silentElement.loop = true;
    silentElement.src = silentWavUrl();
  }
  if (silentElement.paused) silentElement.play().catch(() => {});
}

// --- Waking the context on taps ---

let getContext: (() => AudioContext | null) | null = null;
let unlocked = false;

function wake(): void {
  const ctx = getContext?.();
  if (!ctx) return;
  preferPlayback();
  keepSilentElementPlaying();
  if (ctx.state !== 'running') void ctx.resume().catch(() => {});
  if (!unlocked) {
    // a one-sample silent sound started inside a tap unlocks the context on iOS
    const source = ctx.createBufferSource();
    source.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    source.connect(ctx.destination);
    source.start(0);
    unlocked = true;
  }
}

/**
 * Called once by the shared context's creator. `peek` returns the context if it exists (it must not
 * create one: a context made outside a tap starts asleep).
 */
export function watchContext(peek: () => AudioContext | null): void {
  if (getContext) return;
  getContext = peek;
  for (const type of ['pointerdown', 'touchend', 'click', 'keydown'])
    window.addEventListener(type, wake, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      const ctx = peek();
      if (ctx && ctx.state !== 'running') void ctx.resume().catch(() => {});
    }
  });
}

/** Called right after the shared context is created or fetched, inside a tap. */
export function onContextUsed(ctx: AudioContext): void {
  preferPlayback();
  keepSilentElementPlaying();
  if (ctx.state !== 'running') void ctx.resume().catch(() => {});
}

// --- The microphone ---

/** Opens the microphone (raw sound, no voice processing), switching the iPad to record-and-play. */
export async function openMicrophone(): Promise<MediaStream> {
  openMics++;
  setSession('play-and-record');
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    });
  } catch (error) {
    closeMicrophone(null);
    throw error;
  }
}

/** Stops the microphone; once none is open the iPad goes back to playing like a music player. */
export function closeMicrophone(stream: MediaStream | null): void {
  stream?.getTracks().forEach((track) => track.stop());
  openMics = Math.max(0, openMics - 1);
  preferPlayback();
}
