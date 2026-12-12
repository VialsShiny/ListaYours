export const MAX_TOLERANCE = 60;
export const DEFAULT_TOLERANCE = 24;

const channelMedian = (values: Uint32Array, count: number) => {
  let seen = 0;
  for (let v = 0; v < 256; v++) {
    seen += values[v];
    if (seen > count / 2) return v;
  }
  return 255;
};

function borderColour(data: Uint8ClampedArray, width: number, height: number): number[] {
  const histograms = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)];
  let count = 0;
  for (let y = 0; y < height; y++) {
    const step = y === 0 || y === height - 1 ? 1 : Math.max(width - 1, 1);
    for (let x = 0; x < width; x += step) {
      const i = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) histograms[c][data[i + c]]++;
      count++;
    }
  }
  const median = histograms.map((h) => channelMedian(h, count));
  return 255 - Math.min(...median) > MAX_TOLERANCE ? [255, 255, 255] : median;
}

/**
 * Returns a copy where the background around the product turns transparent, in three steps:
 * 1. Background colour: per-channel median of the border pixels, so an off-white backdrop counts,
 *    falling back to pure white when the border is clearly not a light backdrop.
 * 2. Edge-connected flood fill (ImageMagick `-fuzz` + `-floodfill`, GIMP fuzzy select): from every
 *    border pixel, grow through 4-neighbours whose largest channel gap to that colour is within
 *    the tolerance, with an explicit typed-array queue. White enclosed by the product stays opaque.
 * 3. Soft matte on the 1 px boundary ring (GIMP "feather edges"): alpha ramps with the distance
 *    past the threshold, then the background is unmixed from the colour (GIMP "Color to Alpha"
 *    de-spill), which removes the grey halo.
 */
export function removeWhiteBackground(source: ImageData, tolerance: number): ImageData {
  const { width, height } = source;
  const data = new Uint8ClampedArray(source.data);
  const total = width * height;
  if (total === 0) return new ImageData(data, width, height);
  const bg = borderColour(data, width, height);
  const distance = (p: number) =>
    Math.max(
      Math.abs(data[p * 4] - bg[0]),
      Math.abs(data[p * 4 + 1] - bg[1]),
      Math.abs(data[p * 4 + 2] - bg[2]),
    );

  const background = new Uint8Array(total);
  const queue = new Uint32Array(total);
  let head = 0;
  let tail = 0;
  const visit = (p: number) => {
    if (background[p] || distance(p) > tolerance) return;
    background[p] = 1;
    queue[tail++] = p;
  };
  for (let x = 0; x < width; x++) {
    visit(x);
    visit((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    visit(y * width);
    visit(y * width + width - 1);
  }
  while (head < tail) {
    const p = queue[head++];
    const x = p % width;
    if (x > 0) visit(p - 1);
    if (x < width - 1) visit(p + 1);
    if (p >= width) visit(p - width);
    if (p < total - width) visit(p + width);
  }

  const feather = Math.max(tolerance, 1);
  for (let p = 0; p < total; p++) {
    const i = p * 4;
    if (background[p]) {
      data[i + 3] = 0;
      continue;
    }
    const x = p % width;
    const edge =
      (x > 0 && background[p - 1]) ||
      (x < width - 1 && background[p + 1]) ||
      (p >= width && background[p - width]) ||
      (p < total - width && background[p + width]);
    if (!edge) continue;
    const alpha = Math.min((distance(p) - tolerance) / feather, 1);
    if (alpha >= 1) continue;
    for (let c = 0; c < 3; c++) data[i + c] = (data[i + c] - (1 - alpha) * bg[c]) / alpha;
    data[i + 3] = Math.round(data[i + 3] * alpha);
  }
  return new ImageData(data, width, height);
}
