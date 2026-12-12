import type { Metadata } from "next";
import { voice } from "@/content/voice";

export const SITE_URL = "https://listayours.vercel.app";
export const ROBOTS_DIRECTIVE = "noindex, nofollow";

/**
 * Metadata inherited by every page. The list is private: robots are told not to index it here,
 * in the `X-Robots-Tag` header (next.config.mjs) and never in robots.txt, which must let them
 * read the directive.
 */
export const siteMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${voice.brand}.`, template: `%s — ${voice.brand}.` },
  description: voice.description,
  robots: { index: false, follow: false },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: voice.brand },
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }], apple: "/apple-touch-icon.png" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: voice.brand,
    title: `${voice.brand}.`,
    description: voice.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${voice.brand}.`,
    description: voice.description,
  },
};
