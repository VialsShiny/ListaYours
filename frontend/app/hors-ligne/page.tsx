"use client";

import Link from "next/link";
import { voice } from "@/content/voice";
import { DisplayTitle } from "@/components/layout/DisplayTitle";

/**
 * Fallback the service worker serves when a navigation fails without a network. A client page,
 * like not-found, so the copy follows the reader's language.
 */
export default function OfflinePage() {
  return (
    <section className="title-column container flex flex-1 flex-col gap-6 pt-8 md:gap-7 md:pt-16">
      <DisplayTitle size="hero">{voice.offline.title}</DisplayTitle>
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-8">
        <p className="text-body max-w-[34ch] text-soft md:text-lead">{voice.offline.text}</p>
        <Link href="/" className="btn btn-primary btn-hero self-start">
          {voice.errors.retry}
        </Link>
      </div>
    </section>
  );
}
