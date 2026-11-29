import { describe, expect, it } from "vitest";
import { voice } from "@/content/voice";
import { siteMetadata } from "@/lib/site-metadata";

describe("site metadata", () => {
  it("tells robots not to index or follow", () => {
    expect(siteMetadata.robots).toEqual({ index: false, follow: false });
  });

  it("gives every page the same title template, description and share cards", () => {
    expect(siteMetadata.title).toEqual({ default: "ListaYours.", template: "%s — ListaYours." });
    expect(siteMetadata.description).toBe(voice.description);
    expect(siteMetadata.openGraph).toMatchObject({ siteName: voice.brand, locale: "fr_FR" });
    expect(siteMetadata.twitter).toMatchObject({ card: "summary_large_image" });
    expect(siteMetadata.metadataBase?.origin).toBe("https://listayours.vercel.app");
  });
});
