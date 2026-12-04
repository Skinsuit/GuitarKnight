// The 3D stage the trophy hall and the toy view draw on: a WebGL renderer with soft reflections (so
// metal shines), a drawing loop that pauses when the canvas is off screen or the app is hidden, and a
// speed watchdog. If a device can't keep up (the "auto" setting), the stage says so and the screen
// switches to its 2D view, and the device is remembered as slow for a week.
//
// A grown-up can pick 3D, 2D or Auto for this device on the grown-ups' page. The same setting decides
// whether the quest's atlas of worlds tilts and flies or lies flat (`atlasTilts`), and the atlas has
// its own watchdog: a fly-in that runs too slowly remembers the atlas as slow here, for a week.
import {
  ACESFilmicToneMapping,
  CanvasTexture,
  HemisphereLight,
  DirectionalLight,
  Mesh,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
  type Object3D
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type GraphicsMode = 'auto' | '3d' | '2d';
const SETTING_KEY = 'guitarknight.graphics';
const SLOW_KEY = 'guitarknight.slow3d';
const SPEED_KEY = 'guitarknight.speed3d';
const ATLAS_SLOW_KEY = 'guitarknight.slowAtlas';
const WEEK = 7 * 86_400_000;

/** The device's graphics setting. */
export function graphicsMode(): GraphicsMode {
  try {
    const v = localStorage.getItem(SETTING_KEY);
    return v === '3d' || v === '2d' ? v : 'auto';
  } catch {
    return 'auto';
  }
}

export function setGraphicsMode(mode: GraphicsMode): void {
  try {
    localStorage.setItem(SETTING_KEY, mode);
    if (mode !== 'auto') {
      localStorage.removeItem(SLOW_KEY);
      localStorage.removeItem(ATLAS_SLOW_KEY);
    }
  } catch {
    /* storage blocked */
  }
}

function webglWorks(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function markedSlow(key = SLOW_KEY): boolean {
  try {
    return Date.now() - Number(localStorage.getItem(key) ?? 0) < WEEK;
  } catch {
    return false;
  }
}

/** Should this device draw in 3D? (2D when the setting says so, when WebGL is missing, or when auto found it slow.) */
export function use3D(): boolean {
  if (typeof document === 'undefined') return false;
  const mode = graphicsMode();
  if (mode === '2d' || !webglWorks()) return false;
  return mode === '3d' || !markedSlow();
}

/**
 * Should the atlas of worlds tilt and fly, or lie flat? Flat when the setting says 2D, and on Auto
 * when the 3D check or the atlas's own watchdog found this device slow.
 */
export function atlasTilts(): boolean {
  if (typeof document === 'undefined') return false;
  const mode = graphicsMode();
  if (mode !== 'auto') return mode === '3d';
  return webglWorks() && !markedSlow() && !markedSlow(ATLAS_SLOW_KEY);
}

/** Frame times (seconds) from a fly-in: too slow, and the atlas lies flat from now on (on Auto). */
export function judgeAtlasFlight(frames: number[]): boolean {
  if (frames.length < 8 || graphicsMode() !== 'auto') return false;
  const sorted = frames.slice(2).sort((a, b) => a - b); // the first frames set the flight up
  const slow = sorted[Math.floor(sorted.length / 2)] > 1 / 24;
  if (slow)
    try {
      localStorage.setItem(ATLAS_SLOW_KEY, String(Date.now()));
    } catch {
      /* storage blocked */
    }
  return slow;
}

let glowTex: CanvasTexture | null = null;
/** A soft round glow (for sprites behind gold trophies and for sparkles). */
export function glowTexture(): CanvasTexture {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,240,180,0.8)');
  grad.addColorStop(1, 'rgba(255,220,120,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  glowTex = new CanvasTexture(c);
  glowTex.colorSpace = SRGBColorSpace;
  return glowTex;
}

/** The last 3D speed measured on this device: frames a second, and when. */
export function lastSpeed(): { fps: number; at: number } | null {
  try {
    const v = JSON.parse(localStorage.getItem(SPEED_KEY) ?? 'null');
    return v && typeof v.fps === 'number' ? v : null;
  } catch {
    return null;
  }
}

/** How a speed feels, in words for grown-ups. */
export function speedWords(fps: number): string {
  if (fps >= 50) return 'smooth';
  if (fps >= 30) return 'fine';
  if (fps >= 24) return 'a little slow';
  return 'too slow (Auto uses flat pictures)';
}

export interface StageOptions {
  /** Called once if the device turns out too slow (auto mode only). */
  onTooSlow?: () => void;
  /** Field of view in degrees. */
  fov?: number;
}

/** A renderer, scene and camera on a canvas, with a paused-when-unseen drawing loop. */
export class Stage {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera: PerspectiveCamera;
  private frame = 0;
  private running = false;
  private visible = true;
  private observer: IntersectionObserver | null = null;
  /** The drawing loop's clock: the last frame's time and the total running time, in seconds. */
  private last = 0;
  private elapsed = 0;
  private update: (dt: number, t: number) => void = () => {};
  private times: number[] = [];
  private judged = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly opts: StageOptions = {}
  ) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer = new WebGLRenderer({ canvas, antialias: dpr < 2, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(dpr);
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.camera = new PerspectiveCamera(opts.fov ?? 40, 1, 0.1, 100);

    // reflections from a soft, studio-like room, so metal shines without real-time lights
    const pmrem = new PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.add(new HemisphereLight(0xfff4e0, 0x302040, 0.9));
    const key = new DirectionalLight(0xffffff, 1.6);
    key.position.set(3, 6, 5);
    this.scene.add(key);

    if (typeof IntersectionObserver !== 'undefined') {
      this.observer = new IntersectionObserver((entries) => {
        this.visible = entries.some((e) => e.isIntersecting);
      });
      this.observer.observe(canvas);
    }
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  private onVisibility = () => (this.last = performance.now() / 1000);

  /** Matches the drawing size to the canvas's size on screen. */
  resize(): void {
    const w = this.canvas.clientWidth,
      h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /** Starts the loop; `update` moves things each frame (dt and total time in seconds). */
  start(update: (dt: number, t: number) => void): void {
    this.update = update;
    this.running = true;
    this.last = performance.now() / 1000;
    const loop = () => {
      if (!this.running) return;
      this.frame = requestAnimationFrame(loop);
      const now = performance.now() / 1000;
      const dt = Math.min(now - this.last, 0.1);
      this.last = now; // time doesn't pile up while paused
      if (!this.visible || document.hidden) return;
      this.elapsed += dt;
      this.watch(dt);
      this.update(dt, this.elapsed);
      this.renderer.render(this.scene, this.camera);
    };
    this.resize();
    loop();
  }

  /**
   * The speed watchdog: after a short warm-up, the frame time is measured and remembered for the
   * grown-ups' page; if frames take too long, give up on 3D (auto mode only).
   */
  private watch(dt: number): void {
    if (this.judged) return;
    this.times.push(dt);
    if (this.times.length < 100) return;
    this.judged = true;
    const settled = this.times.slice(20).sort((a, b) => a - b);
    const median = settled[Math.floor(settled.length / 2)];
    try {
      localStorage.setItem(SPEED_KEY, JSON.stringify({ fps: Math.round(1 / median), at: Date.now() }));
    } catch {
      /* storage blocked */
    }
    if (median > 1 / 24 && graphicsMode() === 'auto') {
      try {
        localStorage.setItem(SLOW_KEY, String(Date.now()));
      } catch {
        /* storage blocked */
      }
      this.opts.onTooSlow?.();
    }
  }

  /** Stops the loop and frees the GPU (geometries and the renderer; shared materials stay cached). */
  dispose(): void {
    this.running = false;
    cancelAnimationFrame(this.frame);
    this.observer?.disconnect();
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.scene.traverse((o: Object3D) => {
      if (o instanceof Mesh) o.geometry.dispose();
    });
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }
}
