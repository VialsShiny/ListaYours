"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";

/**
 * Redirects anonymous users to `/connexion?next=<current path>` once the session is known.
 * `enabled: false` lets a page sign the user out and send them elsewhere itself.
 */
export function useRequireAuth(enabled = true) {
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (enabled && auth.status === "anonymous") {
      router.replace(`/connexion?next=${encodeURIComponent(pathname || "/")}`);
    }
  }, [enabled, auth.status, pathname, router]);

  return auth;
}
