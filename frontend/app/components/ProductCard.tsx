"use client";

import { GiftPhoto } from "@/components/wishlist/GiftPhoto";
import { GiftPrice } from "@/components/wishlist/GiftPrice";
import { firstImage } from "@/lib/gift-prefill";
import type { ProductData } from "@/lib/types";
import { cn } from "@/lib/utils";
import { voice } from "@/content/voice";

type ProductCardProps = {
  product: ProductData;
  className?: string;
};

/**
 * Preview of a scraped product shown next to the owner's add-gift form.
 */
export default function ProductCard({ product, className }: ProductCardProps) {
  const t = voice.dashboard.gifts.preview;
  const image = firstImage(product);
  const availability =
    product.availability === null || product.availability === undefined
      ? t.unknownAvailability
      : product.availability
        ? t.inStock
        : t.unavailable;

  return (
    <article
      aria-label={t.label}
      className={cn("panel grid gap-4 p-4 sm:grid-cols-[7rem_1fr]", className)}
    >
      <div className="w-28 overflow-hidden rounded-field">
        <GiftPhoto src={image || null} alt={product.title ?? t.product} />
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <p className="eyebrow">{product.brand ?? t.unknownBrand}</p>
        <h4 className="display-card">{product.title ?? t.untitled}</h4>
        <GiftPrice
          price={product.price}
          oldPrice={product.old_price}
          currency={product.currency ?? "EUR"}
        />
        <dl className="text-small mt-1 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-soft">
          <dt className="font-semibold">{t.availability}</dt>
          <dd>
            {availability}
            {product.stock ? ` · ${product.stock}` : ""}
          </dd>
          {product.category ? (
            <>
              <dt className="font-semibold">{t.category}</dt>
              <dd className="truncate">{product.category}</dd>
            </>
          ) : null}
          {product.sku ? (
            <>
              <dt className="font-semibold">{t.sku}</dt>
              <dd className="truncate">{product.sku}</dd>
            </>
          ) : null}
        </dl>
      </div>
    </article>
  );
}
