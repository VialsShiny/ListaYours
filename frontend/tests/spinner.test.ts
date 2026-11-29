import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(`../app/${path}`, import.meta.url), "utf8");

describe("spinner", () => {
  const css = read("styles/feedback.css");

  it("stops rotating under reduced motion", () => {
    const reduced = css.slice(css.indexOf("prefers-reduced-motion: reduce"));
    expect(reduced).toMatch(/\.spinner\s*\{\s*animation: spinner-pulse/);
  });

  it("is centred in its container when asked", () => {
    expect(css).toMatch(/\.spinner-wrap\s*\{[^}]*justify-content: center/);
  });
});

describe("segmented control", () => {
  it("gives every segment the same width and centres its label", () => {
    const css = read("styles/motion.css");
    expect(css).toMatch(/grid-auto-columns: 1fr/);
    expect(read("theme/navigation.css")).toMatch(
      /\.segmented button\s*\{[^}]*justify-content: center/,
    );
  });

  it("slides under the active item for links and buttons alike", () => {
    expect(read("styles/motion.css")).toContain('.segmented-sliding > [aria-pressed="true"]');
  });
});
