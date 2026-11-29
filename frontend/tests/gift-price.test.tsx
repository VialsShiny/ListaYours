import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GiftCard } from "@/components/wishlist/GiftCard";
import { GiftPrice } from "@/components/wishlist/GiftPrice";
import type { PublicGift } from "@/lib/types";

/**
 * Visible text of a static render: the tags are dropped, the apostrophe entity and the
 * no-break spaces of Intl are normalised. An assertion helper, not a sanitizer.
 */
const text = (html: string) =>
  html
    .split(/<[^>]*>/)
    .join("")
    .replace(/&#x27;/g, "'")
    .replace(/[\u00a0\u202f]/g, " ");

const gift: PublicGift = {
  id: "g1",
  category_id: null,
  name: "Lampe",
  description: null,
  image_url: null,
  price: "75.00",
  old_price: "99.90",
  currency: "AUD",
  price_eur: "45.02",
  old_price_eur: "59.96",
  is_price_approximate: true,
  purchase_url: null,
  position: 0,
  is_reserved: false,
  reserved_by_me: false,
};

describe("GiftPrice", () => {
  it("shows the EUR amounts first, the original price in small text, with the tilde", () => {
    const html = renderToStaticMarkup(
      <GiftPrice
        price={gift.price}
        oldPrice={gift.old_price}
        currency={gift.currency}
        priceEur={gift.price_eur}
        oldPriceEur={gift.old_price_eur}
        approximate
      />,
    );
    expect(text(html)).toBe(
      "Prix actuel : ~ 45,02 €Ancien prix : 59,96 €Prix d'origine : (75,00 $AU)Prix réduit",
    );
  });

  it("leaves exact euro prices unchanged", () => {
    const html = renderToStaticMarkup(<GiftPrice price="12.00" currency="EUR" />);
    expect(text(html)).toBe("12,00 €");
    expect(html).not.toContain("~");
  });
});

describe("GiftCard price", () => {
  it("renders the converted approximate price on the card", () => {
    const html = renderToStaticMarkup(
      <GiftCard
        gift={gift}
        viewer="anonymous"
        loginHref="/connexion"
        pending={false}
        onReserve={() => {}}
        onCancel={() => {}}
      />,
    );
    expect(text(html)).toContain("~ 45,02 €");
    expect(text(html)).toContain("(75,00 $AU)");
  });
});
