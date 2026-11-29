export const MAX_TOLERANCE = 60;
export const DEFAULT_TOLERANCE = 24;

/**
 * Returns a copy where near-white pixels turn transparent. The distance from white is how far the
 * darkest channel sits under 255: exact white becomes fully transparent, the alpha then grows
 * linearly up to the tolerance, and anything at or beyond it is left untouched.
 */
export function removeWhiteBackground(source: ImageData, tolerance: number): ImageData {
  const data = new Uint8ClampedArray(source.data);
  for (let i = 0; i < data.length; i += 4) {
    const distance = 255 - Math.min(data[i], data[i + 1], data[i + 2]);
    if (distance < tolerance || distance === 0) {
      data[i + 3] = Math.round((data[i + 3] * distance) / Math.max(tolerance, 1));
    }
  }
  return new ImageData(data, source.width, source.height);
}
