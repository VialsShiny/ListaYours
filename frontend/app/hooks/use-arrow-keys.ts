"use client";

import { useEffect, useRef } from "react";
import { arrowStep } from "@/lib/wishlist-navigation";

/**
 * Left/Right arrow keys on the document call `onStep` with -1 or 1, unless the reader is typing
 * or inside a dialog. The latest callback is always used.
 */
export function useArrowKeys(onStep: (step: -1 | 1) => void): void {
  const onStepRef = useRef(onStep);
  onStepRef.current = onStep;
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const step = arrowStep(event);
      if (step === null) return;
      event.preventDefault();
      onStepRef.current(step);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);
}
