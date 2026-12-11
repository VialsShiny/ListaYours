"use client";

import { type ComponentProps } from "react";
import { voice } from "@/content/voice";
import { GiftRow } from "@/components/dashboard/GiftRow";
import { usePriceRefresh } from "@/hooks/use-price-refresh";
import { formatPrice } from "@/lib/format";
import type { PricePatch } from "@/lib/price-refresh";
import { notifyRetry, notifySuccess } from "@/lib/toast";

type RefreshableGiftRowProps = ComponentProps<typeof GiftRow> & {
  onSavePrice: (patch: PricePatch) => Promise<boolean>;
};

/**
 * A gift row with « Actualiser le prix »: re-reads the shop page, then PATCHes price, old price
 * and currency only. When no price comes back the old one stays and an error toast offers a retry.
 */
export function RefreshableGiftRow({ onSavePrice, ...props }: RefreshableGiftRowProps) {
  const { gift } = props;
  const { state, refresh } = usePriceRefresh();
  const copy = voice.dashboard.gifts.priceRefresh;

  async function run() {
    if (!gift.purchase_url) return;
    const result = await refresh(gift.purchase_url, gift);
    if (result.outcome === "error") return notifyRetry(result.message, copy.retry, start);
    const shown = formatPrice(result.patch.price, result.patch.currency) ?? result.patch.price;
    if (result.outcome === "unchanged") return notifySuccess(copy.unchanged(shown));
    if (await onSavePrice(result.patch)) notifySuccess(copy.updated(shown));
    else notifyRetry(copy.saveFailed, copy.retry, start);
  }

  const start = () => void run();

  return <GiftRow {...props} refreshing={state.phase === "loading"} onRefreshPrice={start} />;
}
