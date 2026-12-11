import { normalizeCurrency } from "@/lib/format";
import { normalizePriceInput } from "@/lib/gift-form";
import type { OwnerGift, ProductData } from "@/lib/types";

export type PricePatch = { price: string; old_price: string | null; currency: string };

export type PriceRefresh =
  { outcome: "none" } | { outcome: "unchanged" | "updated"; patch: PricePatch };

type CurrentPrice = Pick<OwnerGift, "price" | "old_price" | "currency">;

/**
 * Reads the price, old price and currency of a scrape result and compares them with the gift's
 * current ones: `none` when the shop shows no usable price (the old one must then be kept),
 * `unchanged` when all three already match, `updated` otherwise. The patch carries those three
 * fields only.
 */
export function readPriceRefresh(
  data: Pick<ProductData, "price" | "old_price" | "currency"> | null | undefined,
  current: CurrentPrice,
): PriceRefresh {
  const price = normalizePriceInput(data?.price);
  if (!data || price === null) return { outcome: "none" };
  const patch: PricePatch = {
    price,
    old_price: normalizePriceInput(data.old_price),
    currency: normalizeCurrency(data.currency ?? current.currency),
  };
  const same =
    patch.price === normalizePriceInput(current.price) &&
    patch.old_price === normalizePriceInput(current.old_price) &&
    patch.currency === normalizeCurrency(current.currency);
  return { outcome: same ? "unchanged" : "updated", patch };
}
