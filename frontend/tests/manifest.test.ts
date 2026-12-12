import { describe, expect, it } from "vitest";
import manifest from "@/manifest";
import { voiceFr } from "@/content/voice.fr";

describe("web app manifest", () => {
  const app = manifest();

  it("opens the home page standalone, in portrait, on the light background", () => {
    expect(app).toMatchObject({
      name: "ListaYours",
      short_name: "ListaYours",
      description: voiceFr.description,
      start_url: "/",
      scope: "/",
      display: "standalone",
      orientation: "portrait",
      background_color: "#fafafa",
      theme_color: "#fafafa",
      lang: "fr",
    });
  });

  it("lists the any-purpose icons and one maskable icon", () => {
    expect(app.icons).toEqual([
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ]);
  });
});
