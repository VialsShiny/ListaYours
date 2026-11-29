"use client";

import { useCallback, useRef, useState } from "react";
import { lockAxis, settleSwipe, swipeOffset, type SwipeAxis } from "@/lib/swipe";

type Gesture = { id: number; x: number; y: number; axis: SwipeAxis; from: number };

/**
 * Swipe-left to uncover a row's actions. While the pointer is down the surface follows it 1:1
 * through a direct `transform` write (no render per move); the axis is locked after 8 px so a
 * vertical move stays a scroll; on release the surface snaps open or shut. Pointer capture keeps
 * the gesture on the surface once it is horizontal. Starting on a text field never swipes.
 */
export function useSwipeReveal(revealWidth: number) {
  const surface = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const swiped = useRef(false);
  const [open, setOpen] = useState(false);
  const [revealing, setRevealing] = useState(false);

  const place = useCallback((x: number, animate: boolean) => {
    const el = surface.current;
    if (!el) return;
    el.style.transition = animate ? "" : "none";
    el.style.transform = x === 0 ? "" : `translate3d(${x}px, 0, 0)`;
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setRevealing(false);
    place(0, true);
  }, [place]);

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (
      event.button !== 0 ||
      (event.target as Element).closest("textarea, input:not([type=checkbox])")
    )
      return;
    gesture.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      axis: "none",
      from: open ? -revealWidth : 0,
    };
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const current = gesture.current;
    if (!current || current.id !== event.pointerId) return;
    const dx = event.clientX - current.x;
    if (current.axis === "none") {
      current.axis = lockAxis(dx, event.clientY - current.y);
      if (current.axis === "y") gesture.current = null;
      if (current.axis !== "x") return;
      event.currentTarget.setPointerCapture(event.pointerId);
      setRevealing(true);
    }
    place(swipeOffset(current.from + dx, revealWidth), false);
  }

  function onPointerEnd(event: React.PointerEvent<HTMLDivElement>) {
    const current = gesture.current;
    gesture.current = null;
    if (!current || current.axis !== "x") return;
    const offset = swipeOffset(current.from + event.clientX - current.x, revealWidth);
    const next = settleSwipe(offset, revealWidth);
    swiped.current = true;
    setOpen(next);
    if (!next) setRevealing(false);
    place(next ? -revealWidth : 0, true);
  }

  function onClickCapture(event: React.MouseEvent<HTMLDivElement>) {
    if (!swiped.current) return;
    swiped.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  return {
    open,
    revealing,
    close,
    surfaceProps: {
      ref: surface,
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onClickCapture,
    },
  };
}
