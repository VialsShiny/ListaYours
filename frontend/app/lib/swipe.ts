export type SwipeAxis = "none" | "x" | "y";

/**
 * A row swipe and a vertical scroll share the same finger: nothing is decided before 8 px, then
 * the dominant direction wins for the rest of the gesture.
 */
export const AXIS_LOCK_PX = 8;

export function lockAxis(dx: number, dy: number): SwipeAxis {
  if (Math.abs(dx) < AXIS_LOCK_PX && Math.abs(dy) < AXIS_LOCK_PX) return "none";
  return Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
}

/**
 * Position of the swiped surface: never past the revealed actions, never to the right of rest.
 */
export function swipeOffset(x: number, revealWidth: number): number {
  return Math.min(0, Math.max(-revealWidth, x));
}

/**
 * On release the surface snaps open when more than half of the actions are uncovered.
 */
export function settleSwipe(offset: number, revealWidth: number): boolean {
  return -offset > revealWidth / 2;
}
