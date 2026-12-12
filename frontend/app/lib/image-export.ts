export const UPLOAD_MAX_SIDE = 1024;
export const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;

/**
 * The size an image is redrawn at before upload: its longest side capped at `max`, ratio kept.
 */
export function fitWithin(width: number, height: number, max = UPLOAD_MAX_SIDE) {
  const scale = Math.min(1, max / Math.max(width, height, 1));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/**
 * Picks the blob to upload: the WebP one when the browser really encoded WebP (some return a PNG
 * for an unsupported type), else the PNG fallback, else `null`.
 */
export function chooseUploadBlob(webp: Blob | null, png: Blob | null): Blob | null {
  if (webp?.type === "image/webp") return webp;
  if (png?.type === "image/png") return png;
  return webp?.type === "image/png" ? webp : null;
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Redraws the cut-out at 1024 px at most and encodes it as WebP with alpha, PNG when the browser
 * cannot encode WebP.
 */
export async function exportCutOut(source: HTMLCanvasElement): Promise<Blob | null> {
  const size = fitWithin(source.width, source.height);
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  canvas.getContext("2d")?.drawImage(source, 0, 0, size.width, size.height);
  const webp = await toBlob(canvas, "image/webp", 0.9);
  const png = webp?.type === "image/webp" ? null : await toBlob(canvas, "image/png");
  return chooseUploadBlob(webp, png);
}
