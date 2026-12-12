import { describe, expect, it } from "vitest";
import { hidesTabBar } from "@/components/layout/MobileTabBar";

describe("hidesTabBar", () => {
  it("hides the tab bar on the gift page only", () => {
    expect(hidesTabBar("/l/noel/c/abc-123")).toBe(true);
    expect(hidesTabBar("/l/noel")).toBe(false);
    expect(hidesTabBar("/tableau-de-bord")).toBe(false);
    expect(hidesTabBar(null)).toBe(false);
  });
});
