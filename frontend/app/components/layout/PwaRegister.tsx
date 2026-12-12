"use client";

import { useEffect } from "react";

/**
 * Registers public/sw.js in production builds only, so `next dev` never serves stale chunks.
 * A new worker takes over on its own (skipWaiting in sw.js), without a reload prompt.
 */
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => undefined);
  }, []);
  return null;
}
