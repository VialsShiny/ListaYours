import { toast } from "sonner";

/**
 * Thin wrappers around Sonner so components never import the library directly.
 * They only ever report the viewer's own actions: nothing here is derived from other users.
 */
export function notifySuccess(message: string) {
  toast.success(message);
}

export function notifyError(message: string) {
  toast.error(message);
}

export const UNDO_MS = 5000;

type UndoOptions = { undoLabel: string; onUndo: () => void; onExpire: () => void };

/**
 * A toast with an undo action: `onExpire` runs once, when the toast times out or is swiped away
 * without the action having been taken.
 */
export function notifyUndo(message: string, { undoLabel, onUndo, onExpire }: UndoOptions) {
  let settled = false;
  const expire = () => {
    if (settled) return;
    settled = true;
    onExpire();
  };
  toast(message, {
    duration: UNDO_MS,
    action: {
      label: undoLabel,
      onClick: () => {
        settled = true;
        onUndo();
      },
    },
    onAutoClose: expire,
    onDismiss: expire,
  });
}

/**
 * An error toast whose action runs the failed step again.
 */
export function notifyRetry(message: string, retryLabel: string, onRetry: () => void) {
  toast.error(message, { action: { label: retryLabel, onClick: onRetry } });
}
