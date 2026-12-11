"use client";

import { useCallback, useState } from "react";
import { voice } from "@/content/voice";
import { useScrape } from "@/hooks/use-scrape";
import { normalizePriceInput } from "@/lib/gift-form";
import { readPriceRefresh, type PriceRefresh } from "@/lib/price-refresh";
import type { OwnerGift } from "@/lib/types";

type CurrentPrice = Pick<OwnerGift, "price" | "old_price" | "currency">;

export type PriceRefreshResult =
  Exclude<PriceRefresh, { outcome: "none" }> | { outcome: "error"; message: string };

export type PriceRefreshState =
  { phase: "idle" } | { phase: "loading" } | { phase: "error"; message: string };

/**
 * Re-reads only the price of a product page: HTTPX first, Playwright only when the first pass
 * found no price. Resolves with the outcome, or with a French error (also kept in `state`) when
 * no price came back, so the caller keeps the old one.
 */
export function usePriceRefresh() {
  const { analyse } = useScrape();
  const [state, setState] = useState<PriceRefreshState>({ phase: "idle" });

  const refresh = useCallback(
    async (url: string, current: CurrentPrice): Promise<PriceRefreshResult> => {
      setState({ phase: "loading" });
      let data = await analyse(url, "HTTPX");
      if (normalizePriceInput(data?.price) === null) {
        data = (await analyse(url, "PLAYWRIGHT")) ?? data;
      }
      const result = readPriceRefresh(data, current);
      if (result.outcome === "none") {
        const copy = voice.dashboard.gifts.priceRefresh;
        const message = data ? copy.noPrice : copy.failed;
        setState({ phase: "error", message });
        return { outcome: "error", message };
      }
      setState({ phase: "idle" });
      return result;
    },
    [analyse],
  );

  return { state, refresh };
}
