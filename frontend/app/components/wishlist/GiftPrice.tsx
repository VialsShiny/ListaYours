"use client";

import { eurAmount, formatPrice, hasDiscount } from "@/lib/format";
import { voice } from "@/content/voice";
import { cn } from "@/lib/utils";

type GiftPriceProps = {
  price: string | number | null | undefined;
  oldPrice?: string | number | null;
  currency?: string | null;
  priceEur?: string | null;
  oldPriceEur?: string | null;
  approximate?: boolean;
  muted?: boolean;
  withNote?: boolean;
  className?: string;
};

/**
 * Price line. A reduced price turns accent, followed by the old price and a "Prix réduit" note.
 * Long currencies ("100,00 $AU") wrap inside the line rather than past the card.
 * A price converted from a foreign currency shows the EUR amounts, the original one in small text.
 */
export function GiftPrice({
  price,
  oldPrice,
  currency,
  priceEur,
  oldPriceEur,
  approximate = false,
  muted = false,
  withNote = true,
  className,
}: GiftPriceProps) {
  const eur = eurAmount({ price, currency, price_eur: priceEur });
  const shownCurrency = eur === null ? currency : "EUR";
  const shownOld = eur === null ? oldPrice : oldPriceEur;
  const discounted = hasDiscount(eur ?? price, shownOld);
  const current = formatPrice(eur ?? price, shownCurrency, approximate) ?? voice.list.noPrice;
  return (
    <p
      className={cn(
        "price flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1 wrap-anywhere",
        className,
      )}
    >
      <span className={cn(discounted && !muted && "price-reduced", muted && "text-soft")}>
        {discounted ? <span className="sr-only">Prix actuel : </span> : null}
        {current}
      </span>
      {discounted ? (
        <s className="price-old text-small">
          <span className="sr-only">Ancien prix : </span>
          {formatPrice(shownOld, shownCurrency)}
        </s>
      ) : null}
      {eur !== null ? (
        <span className="text-small text-soft">
          <span className="sr-only">Prix d&apos;origine : </span>({formatPrice(price, currency)})
        </span>
      ) : null}
      {discounted && withNote ? (
        <span className="text-small font-semibold text-accent">{voice.list.reduced}</span>
      ) : null}
    </p>
  );
}
