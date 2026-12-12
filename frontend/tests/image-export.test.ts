import { describe, expect, it } from "vitest";
import { chooseUploadBlob, fitWithin } from "@/lib/image-export";

const blob = (type: string) => new Blob(["x"], { type });

describe("chooseUploadBlob", () => {
  it("keeps a real WebP", () => {
    const webp = blob("image/webp");
    expect(chooseUploadBlob(webp, blob("image/png"))).toBe(webp);
  });

  it("falls back to PNG when WebP is not supported", () => {
    const png = blob("image/png");
    expect(chooseUploadBlob(null, png)).toBe(png);
    expect(chooseUploadBlob(blob("image/png"), png)).toBe(png);
  });

  it("uses the PNG a browser returned for the WebP request when nothing else exists", () => {
    const silentPng = blob("image/png");
    expect(chooseUploadBlob(silentPng, null)).toBe(silentPng);
  });

  it("refuses any other type", () => {
    expect(chooseUploadBlob(blob("image/jpeg"), null)).toBeNull();
    expect(chooseUploadBlob(null, null)).toBeNull();
  });
});

describe("fitWithin", () => {
  it("caps the longest side at 1024 px and keeps the ratio", () => {
    expect(fitWithin(2048, 1024)).toEqual({ width: 1024, height: 512 });
    expect(fitWithin(600, 3000)).toEqual({ width: 205, height: 1024 });
  });

  it("never upscales", () => {
    expect(fitWithin(80, 60)).toEqual({ width: 80, height: 60 });
  });
});
