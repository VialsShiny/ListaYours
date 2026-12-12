import { beforeAll, describe, expect, it } from "vitest";
import { removeWhiteBackground } from "@/lib/remove-white-background";

class FakeImageData {
  constructor(
    public data: Uint8ClampedArray,
    public width: number,
    public height: number,
  ) {}
}

const pixels = (...row: number[][]) =>
  new FakeImageData(new Uint8ClampedArray(row.flat()), row.length, 1) as unknown as ImageData;

const W = [255, 255, 255, 255];
const R = [200, 30, 30, 255];

const grid = (rows: number[][][]) =>
  new FakeImageData(
    new Uint8ClampedArray(rows.flat(2)),
    rows[0].length,
    rows.length,
  ) as unknown as ImageData;

const alphaAt = (image: ImageData, x: number, y: number) =>
  image.data[(y * image.width + x) * 4 + 3];

beforeAll(() => {
  (globalThis as { ImageData?: unknown }).ImageData = FakeImageData;
});

describe("removeWhiteBackground", () => {
  it("makes pure white fully transparent", () => {
    expect(Array.from(removeWhiteBackground(pixels(W), 24).data)).toEqual([255, 255, 255, 0]);
  });

  it("leaves a pixel beyond the tolerance untouched", () => {
    expect(Array.from(removeWhiteBackground(pixels(R), 24).data)).toEqual(R);
  });

  it("with tolerance 0 only the exact background colour goes away", () => {
    const out = removeWhiteBackground(pixels(W, [254, 255, 255, 255]), 0);
    expect(Array.from(out.data)).toEqual([255, 255, 255, 0, 254, 255, 255, 255]);
  });

  it("keeps white enclosed by the product opaque and clears border-connected white", () => {
    const out = removeWhiteBackground(
      grid([
        [W, W, W, W, W],
        [W, R, R, R, W],
        [W, R, W, R, W],
        [W, R, R, R, W],
        [W, W, W, W, W],
      ]),
      24,
    );
    expect(alphaAt(out, 2, 2)).toBe(255);
    expect(alphaAt(out, 0, 0)).toBe(0);
    expect(alphaAt(out, 4, 2)).toBe(0);
    expect(alphaAt(out, 1, 1)).toBe(255);
  });

  it("removes an off-white backdrop by sampling the median border colour", () => {
    const O = [250, 250, 248, 255];
    const out = removeWhiteBackground(
      grid([
        [O, O, O],
        [O, R, O],
        [O, O, O],
      ]),
      4,
    );
    expect(alphaAt(out, 0, 0)).toBe(0);
    expect(alphaAt(out, 2, 1)).toBe(0);
    expect(alphaAt(out, 1, 1)).toBe(255);
  });

  it("gives the 1 px boundary a partial alpha and pulls the background out of its colour", () => {
    const out = removeWhiteBackground(pixels(W, W, [220, 220, 220, 255], R, R, W, W), 24);
    expect(out.data[11]).toBeGreaterThan(0);
    expect(out.data[11]).toBeLessThan(255);
    expect(out.data[8]).toBeLessThan(220);
    expect(out.data[15]).toBe(255);
  });

  it("does not mutate the source", () => {
    const source = pixels(W);
    removeWhiteBackground(source, 24);
    expect(source.data[3]).toBe(255);
  });

  it("processes a 1024 x 1024 image in under 500 ms", () => {
    const size = 1024;
    const data = new Uint8ClampedArray(size * size * 4).fill(255);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if ((x - 512) ** 2 + (y - 512) ** 2 < 300 ** 2) data.set(R, (y * size + x) * 4);
      }
    }
    const source = new FakeImageData(data, size, size) as unknown as ImageData;
    const start = performance.now();
    const out = removeWhiteBackground(source, 24);
    expect(performance.now() - start).toBeLessThan(500);
    expect(alphaAt(out, 0, 0)).toBe(0);
    expect(alphaAt(out, 512, 512)).toBe(255);
  });
});
