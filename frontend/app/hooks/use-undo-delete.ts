"use client";

import { useState } from "react";
import { voice } from "@/content/voice";
import { notifyUndo } from "@/lib/toast";

/**
 * Deferred deletion: the row disappears at once, a toast offers to undo for a few seconds, and
 * the API call runs only when the toast expires. `perform` resolves `true` when the deletion
 * went through; otherwise the row comes back.
 */
export function useUndoDelete<Id>(perform: (id: Id) => Promise<boolean>) {
  const [pending, setPending] = useState<Id[]>([]);
  const restore = (id: Id) => setPending((ids) => ids.filter((other) => other !== id));

  function schedule(id: Id, message: string) {
    setPending((ids) => [...ids, id]);
    notifyUndo(message, {
      undoLabel: voice.dashboard.rows.undo,
      onUndo: () => restore(id),
      onExpire: () =>
        void perform(id).then((ok) => {
          if (!ok) restore(id);
        }),
    });
  }

  return { pending, schedule };
}
