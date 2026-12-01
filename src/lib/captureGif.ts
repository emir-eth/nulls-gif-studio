import { encodeGif, type GifFrame } from "./gifEncode";

function seekTo(video: HTMLVideoElement, time: number) {
  return new Promise<void>((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      video.removeEventListener("seeked", finish);
      resolve();
    };
    video.addEventListener("seeked", finish);
    try {
      video.currentTime = Math.min(time, Math.max(0, (video.duration || time) - 0.05));
    } catch {
      finish();
      return;
    }
    if (Math.abs(video.currentTime - time) < 0.04 && video.readyState >= 2) finish();
    window.setTimeout(finish, 1500);
  });
}

export async function captureVideoLoopAsGif(options: {
  video: HTMLVideoElement;
  width: number;
  height: number;
  onProgress?: (progress: number) => void;
  drawOverlay?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
}) {
  const { video, width, height } = options;
  const raw = video.duration;
  const duration = Math.min(Number.isFinite(raw) && raw > 0.2 ? raw : 2, 2.4);
  const fps = 12;
  const frameCount = Math.max(12, Math.round(duration * fps));
  const delayMs = 1000 / fps;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("No canvas context");

  const wasPaused = video.paused;
  const prevTime = video.currentTime;
  video.pause();

  const frames: GifFrame[] = [];
  try {
    for (let i = 0; i < frameCount; i += 1) {
      await seekTo(video, (i / frameCount) * duration);
      ctx.fillStyle = "#0a0808";
      ctx.fillRect(0, 0, width, height);
      const vw = video.videoWidth || width;
      const vh = video.videoHeight || height;
      const scale = Math.max(width / vw, height / vh);
      const dw = vw * scale;
      const dh = vh * scale;
      ctx.drawImage(video, (width - dw) / 2, (height - dh) / 2, dw, dh);
      options.drawOverlay?.(ctx, width, height);
      const { data } = ctx.getImageData(0, 0, width, height);
      frames.push({ data: new Uint8ClampedArray(data), delayMs });
      options.onProgress?.((i + 1) / frameCount * 0.55);
    }
  } finally {
    try {
      video.currentTime = prevTime;
    } catch {
      /* seek can reject if the element unmounted mid-export */
    }
    if (!wasPaused) void video.play().catch(() => undefined);
  }

  return encodeGif(frames, width, height, options.onProgress);
}

export async function captureDrawAsGif(options: {
  width: number;
  height: number;
  frameCount: number;
  fps: number;
  draw: (ctx: CanvasRenderingContext2D, time: number, w: number, h: number) => void;
  onProgress?: (progress: number) => void;
}) {
  const { width, height, frameCount, fps } = options;
  const delayMs = 1000 / fps;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("No canvas context");

  const frames: GifFrame[] = [];
  for (let i = 0; i < frameCount; i += 1) {
    options.draw(ctx, i / fps, width, height);
    const { data } = ctx.getImageData(0, 0, width, height);
    frames.push({ data: new Uint8ClampedArray(data), delayMs });
    options.onProgress?.((i + 1) / frameCount * 0.55);
    if (i % 3 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
  }

  return encodeGif(frames, width, height, options.onProgress);
}
