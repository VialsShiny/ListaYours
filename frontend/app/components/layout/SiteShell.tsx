"use client";

import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ModalityTracker } from "@/components/layout/ModalityTracker";
import { voice } from "@/content/voice";

/**
 * Page frame: skip link, floating pill navigation, main content and footer.
 */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <ModalityTracker />
      <a href="#contenu" className="btn btn-primary skip-link">
        {voice.nav.skip}
      </a>
      <SiteHeader />
      <main id="contenu" className="flex flex-1 flex-col pb-16">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
