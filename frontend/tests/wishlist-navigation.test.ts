import { describe, expect, it } from "vitest";
import {
  activeSection,
  arrowStep,
  firstIndexOfGroup,
  flattenGroups,
  formatIndex,
  formatPosition,
  stepIndex,
} from "@/lib/wishlist-navigation";
import { parseViewMode } from "@/hooks/use-view-mode";

const groups = [
  { key: "a", anchor: "cat-a", name: "A", gifts: [{ id: 1 }, { id: 2 }] },
  { key: "b", anchor: "cat-b", name: "B", gifts: [{ id: 3 }] },
];

describe("wishlist navigation helpers", () => {
  it("formats indexes and positions on two digits", () => {
    expect(formatIndex(0)).toBe("#01");
    expect(formatPosition(22)).toBe("23");
  });

  it("flattens groups in reading order and finds a category's first gift", () => {
    const flat = flattenGroups(groups);
    expect(flat.map((item) => item.gift.id)).toEqual([1, 2, 3]);
    expect(flat[2].groupName).toBe("B");
    expect(firstIndexOfGroup(flat, "b")).toBe(2);
    expect(firstIndexOfGroup(flat, "zz")).toBe(-1);
  });

  it("steps without wrapping around", () => {
    expect(stepIndex(0, -1, 3)).toBe(0);
    expect(stepIndex(2, 1, 3)).toBe(2);
    expect(stepIndex(1, 1, 3)).toBe(2);
    expect(stepIndex(5, 1, 0)).toBe(0);
  });

  it("defaults the view mode to naviguer", () => {
    expect(parseViewMode("grille")).toBe("grille");
    expect(parseViewMode("autre")).toBe("naviguer");
    expect(parseViewMode(null)).toBe("naviguer");
  });

  it("reads arrow keys unless modified, handled or typed in a field", () => {
    const key = (overrides: Partial<Parameters<typeof arrowStep>[0]>) =>
      arrowStep({
        key: "ArrowRight",
        altKey: false,
        ctrlKey: false,
        metaKey: false,
        defaultPrevented: false,
        target: null,
        ...overrides,
      });
    expect(key({})).toBe(1);
    expect(key({ key: "ArrowLeft" })).toBe(-1);
    expect(key({ key: "ArrowUp" })).toBeNull();
    expect(key({ metaKey: true })).toBeNull();
    expect(key({ defaultPrevented: true })).toBeNull();
  });

  it("picks the last section scrolled past the offset, else the first", () => {
    const tops = (...values: number[]) => values.map((top, i) => ({ id: `s${i}`, top }));
    expect(activeSection(tops(400, 900), 120)).toBe("s0");
    expect(activeSection(tops(-300, 100, 700), 120)).toBe("s1");
    expect(activeSection(tops(-900, -300), 120)).toBe("s1");
    expect(activeSection([], 120)).toBeNull();
  });
});
