import { GIFEncoder, applyPalette, quantize } from "gifenc";

export interface GifFrame {
  data: Uint8ClampedArray;
  delayMs: number;
}

export async function encodeGif(
  frames: GifFrame[],
  width: number,
  height: number,
  onProgress?: (progress: number) => void,
): Promise<Blob> {
  const gif = GIFEncoder();
  for (let i = 0; i < frames.length; i += 1) {
    const frame = frames[i];
    const palette = quantize(frame.data, 256);
    const index = applyPalette(frame.data, palette);
    gif.writeFrame(index, width, height, {
      palette,
      delay: Math.max(2, Math.round(frame.delayMs / 10)),
      first: i === 0,
    });
    onProgress?.(0.55 + (0.45 * (i + 1)) / frames.length);
    if (i % 2 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
  }
  gif.finish();
  const bytes = gif.bytes();
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy], { type: "image/gif" });
}

export function downloadUrl(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
}
