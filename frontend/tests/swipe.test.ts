import { describe, expect, it } from "vitest";
import { AXIS_LOCK_PX, lockAxis, settleSwipe, swipeOffset } from "@/lib/swipe";

describe("lockAxis", () => {
  it("decides nothing under the 8 px threshold", () => {
    expect(lockAxis(0, 0)).toBe("none");
    expect(lockAxis(7, -7)).toBe("none");
    expect(lockAxis(-AXIS_LOCK_PX + 1, AXIS_LOCK_PX - 1)).toBe("none");
  });

  it("locks to the dominant axis once past the threshold", () => {
    expect(lockAxis(-AXIS_LOCK_PX, 0)).toBe("x");
    expect(lockAxis(3, 12)).toBe("y");
    expect(lockAxis(-20, 19)).toBe("x");
    expect(lockAxis(2, -9)).toBe("y");
  });
});

describe("swipeOffset", () => {
  it("clamps between the revealed width and rest", () => {
    expect(swipeOffset(40, 104)).toBe(0);
    expect(swipeOffset(-50, 104)).toBe(-50);
    expect(swipeOffset(-300, 104)).toBe(-104);
  });
});

describe("settleSwipe", () => {
  it("opens past half of the actions, closes otherwise", () => {
    expect(settleSwipe(-53, 104)).toBe(true);
    expect(settleSwipe(-52, 104)).toBe(false);
    expect(settleSwipe(0, 104)).toBe(false);
  });
});
