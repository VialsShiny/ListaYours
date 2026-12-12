import type { MetadataRoute } from "next";
import { voiceFr } from "@/content/voice.fr";
import { THEME_COLORS } from "@/lib/theme";

/**
 * Web app manifest served at /manifest.webmanifest. The dark status bar comes from the viewport
 * `themeColor` media entries; the manifest only carries the light `--bg`.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: voiceFr.brand,
    short_name: voiceFr.brand,
    description: voiceFr.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: THEME_COLORS.light,
    theme_color: THEME_COLORS.light,
    lang: "fr",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
