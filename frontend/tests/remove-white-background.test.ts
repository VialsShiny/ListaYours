import { beforeAll, describe, expect, it } from "vitest";
import { removeWhiteBackground } from "@/lib/remove-white-background";

class FakeImageData {
  constructor(
    public data: Uint8ClampedArray,
    public width: number,
    public height: number,
  ) {}
}

const pixels = (...rows: number[][]) =>
  new FakeImageData(new Uint8ClampedArray(rows.flat()), rows.length, 1) as unknown as ImageData;

beforeAll(() => {
  (globalThis as { ImageData?: unknown }).ImageData = FakeImageData;
});

describe("removeWhiteBackground", () => {
  it("makes pure white fully transparent", () => {
    expect(Array.from(removeWhiteBackground(pixels([255, 255, 255, 255]), 24).data)).toEqual([
      255, 255, 255, 0,
    ]);
  });

  it("leaves a pixel beyond the tolerance untouched", () => {
    expect(Array.from(removeWhiteBackground(pixels([200, 30, 30, 255]), 24).data)).toEqual([
      200, 30, 30, 255,
    ]);
  });

  it("gives a pixel inside the band a partial alpha proportional to its distance", () => {
    const out = removeWhiteBackground(pixels([245, 245, 245, 255]), 20);
    expect(out.data[3]).toBe(128);
    expect(Array.from(out.data.slice(0, 3))).toEqual([245, 245, 245]);
  });

  it("with tolerance 0 only exact white goes away", () => {
    const out = removeWhiteBackground(pixels([255, 255, 255, 255], [254, 255, 255, 255]), 0);
    expect(Array.from(out.data)).toEqual([255, 255, 255, 0, 254, 255, 255, 255]);
  });

  it("does not mutate the source", () => {
    const source = pixels([255, 255, 255, 255]);
    removeWhiteBackground(source, 24);
    expect(source.data[3]).toBe(255);
  });
});
