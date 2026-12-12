"use client";

import { Toaster } from "sonner";

/**
 * Sonner toaster: short enter/exit, stackable, bottom centre, above the mobile action bar and
 * the tab bar (`--tab-bar-h`, 0 from 768px).
 * Movement is dropped by Sonner itself under reduced motion.
 */
export function Toasts() {
  return (
    <Toaster
      position="bottom-center"
      duration={3200}
      gap={10}
      offset={{ top: 16, right: 16, bottom: "calc(16px + var(--tab-bar-h))", left: 16 }}
      mobileOffset={{ bottom: "calc(136px + var(--tab-bar-h))", left: 16, right: 16 }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: "toast",
          icon: "toast-icon",
          title: "toast-title",
          description: "toast-description",
          error: "toast-error",
          success: "toast-success",
          actionButton: "btn btn-secondary btn-sm toast-action",
        },
      }}
    />
  );
}
