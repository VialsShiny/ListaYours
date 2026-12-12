import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { OWNER_EDIT_LINKS, OwnerEditSheet } from "@/components/wishlist/OwnerEditSheet";

describe("owner edit sheet", () => {
  it("renders the Modifier button for the owner", () => {
    const html = renderToStaticMarkup(<OwnerEditSheet viewer="owner" />);
    expect(html).toContain("Modifier");
    expect(html).toContain('aria-label="Modifier ma liste"');
  });

  it("renders nothing for a visitor or an anonymous reader", () => {
    expect(renderToStaticMarkup(<OwnerEditSheet viewer="visitor" />)).toBe("");
    expect(renderToStaticMarkup(<OwnerEditSheet viewer="anonymous" />)).toBe("");
  });

  it("links only to real dashboard sections and the account page", () => {
    for (const { href } of OWNER_EDIT_LINKS) {
      expect(href).toMatch(
        /^\/(tableau-de-bord#(parametres|categories|cadeaux)|parametres\/compte)$/,
      );
    }
  });
});
